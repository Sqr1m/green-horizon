"""Verify the deck's interactive exhibits and the demo and final-screen links."""

import argparse
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


GAME = "https://green-horizon-e8vd.onrender.com"
REPOSITORY = "https://github.com/Sqr1m/green-horizon"


def open_slide(page, number):
    page.locator(f'#deck-progress [data-jump-to="{number}"]').click()
    slide = page.locator('section.slide[data-active]')
    expect(slide).to_have_attribute("data-slide", str(number))
    return slide


def open_external(page, slide, url):
    with page.expect_popup() as waiting:
        slide.locator(f'a[href="{url}"]').click()
    popup = waiting.value
    popup.wait_for_url(lambda address: address.rstrip("/") == url, wait_until="commit", timeout=60_000)
    popup.close()


def verify_exhibits(page, base_url, online):
    page.goto(base_url)
    page.locator("#start-without-intro").click()

    slide = open_slide(page, 2)
    slider = slide.locator("[data-compare-range]")
    slider.fill("72")
    assert slide.locator("[data-compare]").evaluate("node => node.style.getPropertyValue('--compare-at')") == "72%"

    slide = open_slide(page, 5)
    for step in range(5):
        button = slide.locator(f'[data-loop-stage="{step}"]')
        button.click()
        expect(button).to_have_attribute("aria-pressed", "true")
        assert slide.locator(".loop-detail").inner_text().strip()

    slide = open_slide(page, 6)
    solar = slide.locator("[data-solar-example]")
    solar.locator("[data-solar-build]").click()
    expect(solar.locator("[data-solar-from='10000'] .solar-value")).to_have_text("7,650")
    for value in (53, 68, 44):
        expect(solar.locator(f"[data-solar-to='{value}'] .solar-value")).to_have_text(str(value))
    expect(slide.locator("[data-solar-status]")).to_contain_text("approved")
    solar.locator("[data-solar-reset]").click()
    expect(solar.locator("[data-solar-from='10000'] .solar-value")).to_have_text("10,000")

    slide = open_slide(page, 7)
    for button in slide.locator("[data-exhibit-image]").all():
        name = button.get_attribute("data-exhibit-image")
        button.click()
        preview = slide.locator(".exhibit-main")
        expect(preview).to_have_attribute("src", f"./assets/screenshots/{name}.webp")
        assert preview.evaluate("async node => { await node.decode(); return node.naturalWidth > 0; }")

    slide = open_slide(page, 9)
    for node in range(6):
        button = slide.locator(f'[data-architecture-node="{node}"]')
        button.click()
        expect(button).to_have_attribute("aria-pressed", "true")
    slide.locator("[data-architecture-replay]").click()
    expect(slide.locator('[data-architecture-node="0"]')).to_have_attribute("aria-pressed", "true")

    slide = open_slide(page, 10)
    response = slide.locator(".result-code")
    expect(response).to_have_attribute("inert", "")
    page.keyboard.press("ArrowDown")
    expect(response).to_have_attribute("data-fragment-visible", "")
    expect(response).to_contain_text("7650")

    slide = open_slide(page, 11)
    before = slide.locator("[data-before]").all_text_contents()
    slide.locator('[data-state-view="after"]').click()
    assert slide.locator("[data-before]").all_text_contents() != before
    expect(slide.locator(".changed-value").first).to_be_visible()
    slide.locator('[data-state-view="before"]').click()
    assert slide.locator("[data-before]").all_text_contents() == before

    slide = open_slide(page, 14)
    assert slide.locator(f'a[href="{GAME}"]').get_attribute("target") == "_blank"
    assert slide.locator('a[href^="http://127.0.0.1:3000"]').count() == 1
    if online:
        open_external(page, slide, GAME)
    button = slide.locator('[data-exhibit-image="victory"]')
    button.click()
    expect(slide.locator(".exhibit-main")).to_have_attribute("src", "./assets/screenshots/victory.webp")

    slide = open_slide(page, 15)
    hosts = {urlparse(link.get_attribute("href")).hostname for link in slide.locator('a[href^="https://"]').all()}
    assert {urlparse(GAME).hostname, urlparse(REPOSITORY).hostname} <= hosts
    if online:
        open_external(page, slide, REPOSITORY)


def verify_packet_motion(browser, base_url):
    page = browser.new_page(viewport={"width": 1366, "height": 768}, reduced_motion="no-preference")
    page.goto(base_url)
    page.locator("#start-without-intro").click()
    slide = open_slide(page, 9)
    slide.locator("[data-architecture-replay]").click()
    page.wait_for_function("""() => [...document.querySelectorAll('section[data-active] .packet')]
        .some(packet => packet.getAnimations().some(animation => animation.playState === 'running'))""")
    open_slide(page, 10)
    assert page.locator('section[data-slide="9"] .packet').evaluate_all(
        "packets => packets.every(packet => packet.getAnimations().length === 0)"
    )
    page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8080/")
    parser.add_argument("--channel", default="msedge")
    parser.add_argument("--online", action="store_true", help="Open the public game and repository in new tabs.")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel or None)
        try:
            page = browser.new_page(viewport={"width": 1920, "height": 1080}, reduced_motion="reduce")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            verify_exhibits(page, args.url, args.online)
            assert not errors, errors
            print("PASS comparison, gameplay loop, solar, gallery, architecture, API fragment, storage and demo links")
            verify_packet_motion(browser, args.url)
            print("PASS architecture motion replay and animation cleanup after navigation")
        finally:
            browser.close()


if __name__ == "__main__":
    main()
