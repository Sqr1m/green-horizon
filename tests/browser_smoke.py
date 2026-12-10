"""Exercise the running application in Edge against localhost or the live URL."""

import argparse
import base64
import os
import tempfile
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


WINNING_PROJECTS = {
    1: ("solar", "recycling"), 2: ("transport", "park"), 3: ("efficiency",),
    4: ("park",), 5: ("community",), 6: ("efficiency",), 7: ("recycling",),
    9: ("efficiency",), 12: ("efficiency", "community"),
}


def game(page):
    response = page.request.get("/api/game")
    assert response.ok
    payload = response.json()
    assert payload["success"]
    return payload["game"]


def click_change(page, selector, endpoint, expected_status=200):
    with page.expect_response(
        lambda response: urlparse(response.url).path == endpoint
        and response.request.method == "POST"
    ) as pending:
        page.locator(selector).click()
    response = pending.value
    assert response.status == expected_status, (endpoint, response.status, response.text())
    return response.json()["game"]


def close_turn(page):
    return click_change(page, "#end-turn", "/api/game/end-turn")


def clear_test_save(page, state):
    response = page.request.post(
        "/api/game/reset", data={"revision": state["revision"]},
        headers={"X-Green-Horizon": "1"},
    )
    assert response.ok and response.json()["game"] is None


def open_city(page):
    response = page.goto("/", wait_until="load", timeout=60_000)
    assert response and response.status == 200
    expect(page.locator("#new-game")).to_be_enabled()


def check_desktop(browser, base_url, screenshots):
    with browser.new_context(base_url=base_url, viewport={"width": 1440, "height": 1080}) as ctx:
        page = ctx.new_page()
        page_errors = []
        console_errors = []
        responses = {}
        page.on("pageerror", lambda error: page_errors.append(str(error)))
        page.on("console", lambda message: console_errors.append(message.text) if message.type == "error" else None)
        page.on("response", lambda response: responses.update({urlparse(response.url).path: response.status}))

        open_city(page)
        assert game(page) is None
        assert page.request.get("/api/health").status == 200
        assert any(path.endswith(".css") and code == 200 for path, code in responses.items())
        assert any(path.endswith(".js") and code == 200 for path, code in responses.items())
        if screenshots:
            page.screenshot(path=screenshots / "menu.png", animations="disabled")
            canvas_url = page.locator("#hero-city").evaluate("canvas => canvas.toDataURL('image/png')")
            (screenshots / "city-art.png").write_bytes(base64.b64decode(canvas_url.split(",", 1)[1]))

        start = click_change(page, "#new-game", "/api/game/new", 201)
        expect(page.locator("#game")).to_be_visible()
        expect(page.locator("#turn-number")).to_have_text("1")
        solar = click_change(page, '[data-action="solar"]', "/api/game/action")
        assert solar["budget"] < start["budget"] and solar["energy"] > start["energy"]
        two_projects = click_change(page, '[data-action="park"]', "/api/game/action")
        assert two_projects["happiness"] > solar["happiness"]
        assert two_projects["actions_remaining"] == 0
        expect(page.locator('[data-action="transport"]')).to_be_disabled()
        expect(page.locator("#game-history")).to_contain_text("Build Public Park")
        if screenshots:
            page.screenshot(path=screenshots / "city.png", animations="disabled")

        second_turn = close_turn(page)
        assert second_turn["turn"] == 2
        page.reload(wait_until="load")
        if not page.locator("#game").is_visible():
            try:
                expect(page.locator("#game")).to_be_visible(timeout=2_000)
            except AssertionError:
                page.locator("#continue-game").click()
        expect(page.locator("#turn-number")).to_have_text("2")
        assert game(page) == second_turn

        state = second_turn
        while state["status"] == "playing":
            state = close_turn(page)
        assert state["status"] == "defeat" and isinstance(state["score"], int)
        expect(page.locator("#result-title")).to_have_text("Game Over")
        expect(page.locator("#result-score")).to_contain_text(str(state["score"]))
        if screenshots:
            page.screenshot(path=screenshots / "result.png", animations="disabled")
        replay = click_change(page, "#play-again", "/api/game/new", 201)
        assert replay["turn"] == 1 and replay["budget"] == start["budget"]
        expect(page.locator("#game")).to_be_visible()
        state = replay
        while state["status"] == "playing":
            for project in WINNING_PROJECTS.get(state["turn"], ()):
                click_change(page, f'[data-action="{project}"]', "/api/game/action")
            state = close_turn(page)
        assert state["status"] == "victory", state["reason"]
        expect(page.locator("#result-title")).to_have_text("Victory")
        if screenshots:
            page.screenshot(path=screenshots / "victory.png", animations="disabled")
        clear_test_save(page, state)
        assert not page_errors, page_errors
        assert not console_errors, console_errors
        assert not [path for path, code in responses.items() if code >= 400], responses


def check_mobile(browser, base_url, screenshots):
    with browser.new_context(
        base_url=base_url, viewport={"width": 390, "height": 844},
        is_mobile=True, has_touch=True,
    ) as ctx:
        page = ctx.new_page()
        open_city(page)
        assert game(page) is None
        page.locator("#how-to-play").focus()
        page.keyboard.press("Enter")
        expect(page.locator("dialog[open]")).to_be_visible()
        page.keyboard.press("Escape")
        expect(page.locator("dialog[open]")).to_have_count(0)
        click_change(page, "#new-game", "/api/game/new", 201)
        expect(page.locator("#game")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        assert page.evaluate("window.innerWidth") <= 392
        if screenshots:
            page.screenshot(path=screenshots / "mobile.png", full_page=True, animations="disabled")
        page.locator("#game-menu").click()
        page.locator("#menu-keep-save").click()
        expect(page.locator("#continue-game")).to_be_visible()
        page.locator("#continue-game").click()
        expect(page.locator("#turn-number")).to_have_text("1")
        page.locator("#game-menu").click()
        page.locator("#reset-game").click()
        cleared = click_change(page, "#confirm-reset", "/api/game/reset")
        assert cleared is None and game(page) is None
        expect(page.locator("#continue-game")).to_be_hidden()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:3000")
    parser.add_argument("--channel", default="msedge")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    scratch = Path(__file__).resolve().parents[1] / ".artifacts" / "browser-tmp"
    scratch.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=scratch) as browser_temp, sync_playwright() as playwright:
        environment = dict(os.environ, TEMP=browser_temp, TMP=browser_temp, TMPDIR=browser_temp)
        browser = playwright.chromium.launch(channel=args.channel or None, env=environment)
        try:
            check_desktop(browser, args.url, args.screenshots)
            print(f"PASS desktop game, persistence, outcome, replay, and HTTP/console checks ({browser.version})")
            check_mobile(browser, args.url, args.screenshots)
            print("PASS mobile layout, keyboard help, and separate browser session")
        finally:
            browser.close()


if __name__ == "__main__":
    main()
