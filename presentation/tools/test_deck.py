"""Verify the cinematic presentation in Chromium with the local server running."""

import argparse
import re
import time
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


VIEWPORTS = [(1366, 768), (1920, 1080), (2560, 1440), (3840, 2160)]
SLIDE_COUNT = 15
ACTIVE_SLIDE = "#slides > .slide[data-active]"
GAME_SHOTS = [
    "menu", "gameplay", "actions", "development", "event",
    "victory", "defeat", "mobile", "city-art", "industry",
]


class DeckTest:
    def __init__(self, browser, url):
        self.browser = browser
        self.url = url
        self.origin = urlparse(url).netloc

    def context(self, width=1920, height=1080, reduced=True, touch=False):
        return self.browser.new_context(
            viewport={"width": width, "height": height},
            reduced_motion="reduce" if reduced else "no-preference",
            has_touch=touch,
        )

    def show(self, page, cinematic=False):
        response = page.goto(self.url, wait_until="load")
        assert response.ok, f"Presentation returned HTTP {response.status}"
        expect(page.locator("#welcome")).to_be_visible()
        selector = "#start-presentation" if cinematic else "#start-without-intro"
        page.locator(selector).click()

    @staticmethod
    def slide(page, number):
        expect(page.locator("#slide-current")).to_have_text(f"{number:02d}")
        return page.locator(ACTIVE_SLIDE)

    @staticmethod
    def jump(page, number):
        page.keyboard.press("o")
        expect(page.locator("#overview")).to_be_visible()
        page.locator("#jump-input").fill(str(number))
        page.locator("#jump-form button").click()
        expect(page.locator("#overview")).to_be_hidden()

    def opening(self):
        with self.context(reduced=False) as context:
            page = context.new_page()
            started = time.monotonic()
            self.show(page, cinematic=True)
            expect(page.locator("#opening-sequence")).to_be_visible()
            expect(page.locator("#opening-sequence")).to_be_hidden(timeout=12000)
            assert 5.5 <= time.monotonic() - started <= 12, "Opening did not complete on its expected timeline"
            self.slide(page, 1)

            self.show(page, cinematic=True)
            expect(page.locator("#opening-sequence")).to_be_visible()
            page.locator("#skip-intro").click()
            expect(page.locator("#opening-sequence")).to_be_hidden(timeout=2000)
            self.slide(page, 1)

            self.show(page)
            expect(page.locator("#opening-sequence")).to_be_hidden()
            self.slide(page, 1)

    def keyboard(self):
        with self.context() as context:
            page = context.new_page()
            self.show(page)
            for key, number in [
                ("ArrowRight", 2), ("PageDown", 3), ("ArrowLeft", 2),
                ("PageUp", 1), ("End", 15), ("ArrowRight", 15), ("Home", 1),
                ("ArrowLeft", 1), ("Space", 2),
            ]:
                page.keyboard.press(key)
                self.slide(page, number)
            page.locator("#previous-slide").click()
            self.slide(page, 1)
            page.locator("#next-slide").click()
            self.slide(page, 2)

    def overview(self):
        with self.context() as context:
            page = context.new_page()
            self.show(page)
            page.keyboard.press("o")
            expect(page.locator("#overview")).to_be_visible()
            expect(page.locator("#overview-grid button")).to_have_count(SLIDE_COUNT)
            page.locator("#overview-grid button").nth(6).click()
            self.slide(page, 7)
            expect(page.locator("#overview")).to_be_hidden()
            self.jump(page, 13)
            self.slide(page, 13)
            progress = page.locator("#deck-progress button")
            expect(progress).to_have_count(SLIDE_COUNT)
            progress.nth(3).click()
            self.slide(page, 4)
            page.keyboard.press("o")
            page.keyboard.press("Escape")
            expect(page.locator("#overview")).to_be_hidden()
            self.slide(page, 4)

    def fragments(self):
        with self.context() as context:
            page = context.new_page()
            self.show(page)
            for number in [10, 12, 13]:
                self.jump(page, number)
                slide = self.slide(page, number)
                fragment = slide.locator("[data-fragment]").first
                expect(fragment).not_to_have_attribute("data-fragment-visible", re.compile(".*"))
                page.keyboard.press("ArrowDown")
                expect(fragment).to_have_attribute("data-fragment-visible", re.compile(".*"))
                self.slide(page, number)
                page.keyboard.press("ArrowUp")
                expect(fragment).not_to_have_attribute("data-fragment-visible", re.compile(".*"))
                page.keyboard.press("Space")
                expect(fragment).to_have_attribute("data-fragment-visible", re.compile(".*"))
                page.keyboard.press("r")
                self.slide(page, number)
                expect(fragment).not_to_have_attribute("data-fragment-visible", re.compile(".*"))
                page.keyboard.press("Space")
                page.keyboard.press("Space")
                self.slide(page, number + 1)

    def overlays(self):
        with self.context() as context:
            page = context.new_page()
            self.show(page)
            page.keyboard.press("h")
            expect(page.locator("#help")).to_be_visible()
            expect(page.locator("#help-title")).to_have_text("Keyboard shortcuts")
            toggle = page.locator("#toggle-motion")
            old = toggle.get_attribute("aria-pressed")
            toggle.click()
            expect(toggle).to_have_attribute("aria-pressed", "true" if old == "false" else "false")
            page.keyboard.press("Escape")
            expect(page.locator("#help")).to_be_hidden()
            page.keyboard.press("b")
            expect(page.locator("#black-screen")).to_be_visible()
            page.keyboard.press("Escape")
            expect(page.locator("#black-screen")).to_be_hidden()
            self.slide(page, 1)

    def fullscreen(self):
        with self.context(reduced=False) as context:
            page = context.new_page()
            self.show(page)
            page.keyboard.press("f")
            page.wait_for_function("document.fullscreenElement !== null")
            expect(page.locator("#toggle-fullscreen")).to_have_attribute("aria-pressed", "true")
            page.mouse.move(600, 540)
            page.wait_for_function(
                "Number(getComputedStyle(document.querySelector('.top-controls')).opacity) < 0.1",
                timeout=6500,
            )
            page.mouse.move(620, 560)
            page.wait_for_function("Number(getComputedStyle(document.querySelector('.top-controls')).opacity) > 0.9")
            page.keyboard.press("Escape")
            page.wait_for_function("document.fullscreenElement === null")
            expect(page.locator("#toggle-fullscreen")).to_have_attribute("aria-pressed", "false")

    def presenter(self):
        with self.context() as context:
            audience = context.new_page()
            requested = []
            audience.on("request", lambda request: requested.append(request.url))
            self.show(audience)
            assert not any(url.endswith("/notes.js") for url in requested)
            expect(audience.locator("[data-presenter-notes]")).to_have_count(0)
            with context.expect_page() as opened:
                audience.keyboard.press("p")
            presenter = opened.value
            expect(presenter.locator("#presenter-window")).to_be_visible()
            expect(presenter.locator("[data-presenter-current]")).to_contain_text("Green Horizon")
            expect(presenter.locator("[data-presenter-next]")).to_contain_text("The Challenge")
            expect(presenter.locator("[data-presenter-notes]")).to_contain_text("let the opening")
            expect(presenter.locator("[data-current-preview]")).to_have_attribute("src", re.compile("snapshot=1"))
            expect(presenter.locator("[data-next-preview]")).to_have_attribute("src", re.compile("snapshot=2"))
            expect(presenter.locator("[data-elapsed]")).not_to_have_text("0:00")
            expect(presenter.locator("[data-remaining]")).to_have_text(re.compile(r"12:\d\d"))
            expect(audience.locator("[data-presenter-notes]")).to_have_count(0)

            presenter.locator('[data-presenter-command="next"]').click()
            self.slide(audience, 2)
            expect(presenter.locator("[data-presenter-current]")).to_contain_text("The Challenge")
            audience.keyboard.press("ArrowRight")
            expect(presenter.locator("[data-presenter-current]")).to_contain_text("The Game Concept")
            expect(presenter.locator("[data-presenter-next]")).to_contain_text("Sustainable Development")
            presenter.locator('[data-presenter-command="black"]').click()
            expect(audience.locator("#black-screen")).to_be_visible()
            expect(presenter.locator("[data-presenter-status]")).to_contain_text("black")
            presenter.locator('[data-presenter-command="black"]').click()
            expect(audience.locator("#black-screen")).to_be_hidden()
            presenter.close()

            audience.keyboard.press("h")
            audience.locator("#inline-presenter").click()
            expect(audience.locator("#presenter-inline-dialog")).to_be_visible()
            expect(audience.locator("#inline-presenter-body [data-presenter-notes]")).to_contain_text("12 turns")
            audience.keyboard.press("Escape")
            expect(audience.locator("#presenter-inline-dialog")).to_be_hidden()

    def rapid(self):
        with self.context(reduced=False) as context:
            page = context.new_page()
            self.show(page)
            for _ in range(12):
                page.keyboard.press("ArrowRight")
                page.keyboard.press("ArrowLeft")
                page.keyboard.press("ArrowRight")
            active = self.slide(page, 13)
            expect(active).to_have_count(1)
            page.wait_for_function("!document.querySelector('.slide[data-departing]')")
            page.keyboard.press("Home")
            self.slide(page, 1)
            page.keyboard.press("End")
            self.slide(page, SLIDE_COUNT)

    def offline(self):
        with self.context() as context:
            external_requests, errors, bad_responses, failed_requests = [], [], [], []

            def local_only(route):
                destination = urlparse(route.request.url).netloc
                if destination == self.origin:
                    route.continue_()
                else:
                    external_requests.append(route.request.url)
                    route.abort()

            context.route("**/*", local_only)
            page = context.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
            page.on("response", lambda response: bad_responses.append(f"{response.status} {response.url}") if response.status >= 400 else None)
            page.on("requestfailed", lambda request: failed_requests.append(f"{request.failure} {request.url}"))
            self.show(page)
            for number in range(1, SLIDE_COUNT + 1):
                active = self.slide(page, number)
                expect(active).to_be_visible()
                for image in active.locator("img").all():
                    if image.get_attribute("loading") == "lazy" and not image.is_visible():
                        continue
                    assert image.evaluate("async image => { await image.decode(); return image.naturalWidth > 0; }")
                if number < SLIDE_COUNT:
                    page.keyboard.press("ArrowRight")
            decoded = page.evaluate("""async paths => {
              return Promise.all(paths.map(async path => {
                const image = new Image();
                image.src = path;
                await image.decode();
                return image.naturalWidth;
              }));
            }""", [f"assets/screenshots/{name}.webp" for name in GAME_SHOTS])
            assert all(width > 0 for width in decoded), decoded
            assert external_requests == [], external_requests
            assert errors == [], errors
            assert bad_responses == [], bad_responses
            assert failed_requests == [], failed_requests

            # Reopen the presentation over loopback while external requests remain blocked.
            second = context.new_page()
            self.show(second)
            self.slide(second, 1)
            assert external_requests == [], external_requests

    def reduced_motion(self):
        with self.context() as context:
            page = context.new_page()
            self.show(page, cinematic=True)
            expect(page.locator("#opening-sequence")).to_be_hidden(timeout=2000)
            self.slide(page, 1)
            assert page.evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches')
            page.keyboard.press("ArrowRight")
            self.slide(page, 2)
            assert page.locator("html").get_attribute("data-motion") == "reduced"
            assert page.locator(".slide[data-departing]").count() == 0

    def viewports(self):
        for width, height in VIEWPORTS:
            with self.context(width, height) as context:
                page = context.new_page()
                self.show(page)
                expect(page.locator("#frame")).to_be_visible()
                for number in range(1, SLIDE_COUNT + 1):
                    self.slide(page, number)
                    layout = page.evaluate("""() => {
                      const frame = document.querySelector('#frame').getBoundingClientRect();
                      const root = document.scrollingElement;
                      return {
                        width: frame.width, height: frame.height,
                        left: frame.left, top: frame.top, right: frame.right, bottom: frame.bottom,
                        scrollWidth: root.scrollWidth, scrollHeight: root.scrollHeight,
                      };
                    }""")
                    assert layout["scrollWidth"] <= width + 1 and layout["scrollHeight"] <= height + 1, (width, height, number, layout)
                    assert layout["left"] >= -1 and layout["top"] >= -1 and layout["right"] <= width + 1 and layout["bottom"] <= height + 1, (width, height, number, layout)
                    assert abs(layout["width"] / layout["height"] - 16 / 9) < 0.015, layout
                    if number < SLIDE_COUNT:
                        page.keyboard.press("ArrowRight")

    def touch(self):
        with self.context(width=844, height=390, touch=True) as context:
            page = context.new_page()
            self.show(page)
            client = context.new_cdp_session(page)
            frame = page.locator("#frame").bounding_box()

            def swipe(start, end):
                for kind, x in [("touchStart", start), ("touchMove", (start + end) / 2), ("touchMove", end)]:
                    client.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": x, "y": frame["y"] + 16}]})
                client.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

            self.slide(page, 1)
            left = frame["x"] + 30
            right = frame["x"] + frame["width"] - 30
            swipe(right, left)
            self.slide(page, 2)
            swipe(left, right)
            self.slide(page, 1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8080/")
    parser.add_argument("--channel", default="msedge", help="Chromium channel. Use an empty string for bundled Chromium.")
    tests = [
        "opening", "keyboard", "overview", "fragments", "overlays", "fullscreen",
        "presenter", "rapid", "offline", "reduced_motion", "viewports", "touch",
    ]
    parser.add_argument("--group", choices=tests, action="append", help="Run selected check groups.")
    args = parser.parse_args()
    tests = args.group or tests
    failures = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel or None)
        try:
            deck = DeckTest(browser, args.url)
            for name in tests:
                try:
                    getattr(deck, name)()
                    print(f"PASS {name}")
                except Exception as error:
                    failures.append(name)
                    print(f"FAIL {name}: {error}")
        finally:
            browser.close()
    print(f"{len(tests) - len(failures)} of {len(tests)} browser check groups passed.")
    return bool(failures)


if __name__ == "__main__":
    raise SystemExit(main())
