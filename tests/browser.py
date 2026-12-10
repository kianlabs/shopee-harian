"""Exercise the deployed-format site using Chromium and save visual QA evidence."""

import argparse
import json
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


VIEWPORTS = (320, 360, 390, 430, 768, 1024, 1440, 1920)
PAGES = {
    "homepage": "",
    "home-living": "home-living/",
    "fashion": "fashion/",
    "search": "search/?q=rak",
    "product": "products/bostanten-emma-bag/",
    "guide": "guides/stoples-untuk-dapur/",
    "comparison": "compare/?ids=bostanten-emma-bag,hody-ayana-bag",
    "lookbook": "lookbooks/smart-casual-kantor-korean-cardigan/",
    "collection": "collections/dapur-ringkas/",
    "favorites": "favorites/",
}


def visit(page, url, status=200):
    response = page.goto(url, wait_until="domcontentloaded")
    accepted = (status,) if isinstance(status, int) else status
    assert response is not None and response.status in accepted, (
        url, response.status if response else None
    )
    # App code is loaded through Astro's deferred module scripts.
    page.wait_for_load_state("load")
    return response


def save_image(page, output, label, width, full_page=False):
    output.mkdir(parents=True, exist_ok=True)
    page.evaluate("""async () => {
        const visibleImages = [...document.images].filter((image) => {
            const rect = image.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 && rect.top < innerHeight && rect.bottom > 0;
        });
        await Promise.race([
            Promise.allSettled(visibleImages.map(image => image.decode())),
            new Promise(resolve => setTimeout(resolve, 3500)),
        ]);
    }""")
    page.screenshot(
        path=output / f"{label}-{width}.png",
        full_page=full_page,
        animations="disabled",
        timeout=20000,
    )


def capture_baselines(browser, output):
    for label, url in (
        ("home-living", "http://127.0.0.1:4711/"),
        ("fashion", "http://127.0.0.1:4712/shopee-harian/"),
    ):
        for width, height in ((390, 844), (1440, 1000)):
            page = browser.new_page(viewport={"width": width, "height": height})
            visit(page, url)
            page.wait_for_load_state("networkidle")
            expect(page.locator("h1")).to_have_count(1)
            save_image(page, output, label, width)
            page.close()
            print(f"Baseline {label} {width}px verified and captured")


def visual_checks(browser, base, output, axe_file):
    axe_results = {}
    failures = []
    overflows = []
    for width in VIEWPORTS:
        height = 844 if width < 768 else 1000
        page = browser.new_page(
            viewport={"width": width, "height": height}, reduced_motion="reduce"
        )
        page.on("pageerror", lambda error: failures.append(str(error)))
        for label, route in PAGES.items():
            visit(page, base + route)
            expect(page.locator("h1")).to_have_count(1)
            if page.evaluate("document.documentElement.scrollWidth > window.innerWidth"):
                overflows.append(f"{label}@{width}px")
            if width in (390, 1440):
                if label == "favorites":
                    page.goto(base + PAGES["product"], wait_until="load")
                    favorite = page.locator("main [data-favorite]").first
                    if favorite.get_attribute("aria-pressed") == "false":
                        favorite.click()
                    visit(page, base + route)
                if axe_file:
                    page.add_script_tag(path=axe_file)
                    result = page.evaluate("""async () => {
                        const {violations} = await window.axe.run(document, {
                          runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']}
                        });
                        return violations.map(({id, impact, nodes}) => ({
                          id, impact, targets: nodes.map(({target}) => target)
                        }));
                    }""")
                    axe_results[f"{label}@{width}px"] = result
                save_image(page, output, label, width)
        if width == 390:
            visit(page, base)
            page.get_by_text("Menu", exact=True).click()
            expect(page.get_by_role("navigation", name="Navigasi seluler")).to_be_visible()
            save_image(page, output, "mobile-menu", width)
        page.close()
        print(f"Layout checked on {len(PAGES)} routes at {width}px")
    if axe_file:
        (output / "axe.json").write_text(json.dumps(axe_results, indent=2), encoding="utf-8")
    assert not failures, failures
    assert not overflows, overflows
    if axe_file:
        assert all(not violations for violations in axe_results.values()), axe_results


def editorial_flows(page, base):
    visit(page, base + "lookbooks/?occasion=Kantor")
    expect(page.get_by_label("Kesempatan")).to_have_value("Kantor")
    expect(page.get_by_role("link", name="Smart Casual Kantor", exact=False).first).to_be_visible()
    expect(page.get_by_role("link", name="Look Kondangan Elegan", exact=False).first).to_be_hidden()
    page.get_by_role("button", name="Reset filter").click()
    expect(page.get_by_role("link", name="Look Kondangan Elegan", exact=False).first).to_be_visible()
    assert "occasion=" not in page.url

    visit(page, base + PAGES["lookbook"])
    expect(page.get_by_role("heading", name="Shop the Look", exact=True)).to_be_visible()
    expect(page.locator('a[rel~="sponsored"]').first).to_be_visible()
    pinterest = page.get_by_role("link", name="Simpan ke Pinterest")
    assert "pinterest.com/pin/create/button" in pinterest.get_attribute("href")
    expect(page.get_by_text("Ilustrasi AI").first).to_be_visible()

    visit(page, base + PAGES["guide"])
    expect(page.get_by_role("heading", name="Memilih stoples untuk dapur kecil")).to_be_visible()
    visit(page, base + PAGES["collection"])
    expect(page.get_by_role("heading", name="Dapur ringkas", exact=True)).to_be_visible()


def favorites_flow(page, base):
    for label in ("product", "lookbook", "collection"):
        visit(page, base + PAGES[label])
        item = page.locator("main [data-favorite]").first
        expect(item).to_have_attribute("aria-pressed", "false")
        item.click()
        expect(item).to_have_attribute("aria-pressed", "true")
    visit(page, base + PAGES["favorites"])
    for slug in ("bostanten-emma-bag", "smart-casual-kantor-korean-cardigan", "dapur-ringkas"):
        expect(page.locator(f'main a[href$="/{slug}/"]').first).to_be_visible()
    page.reload(wait_until="load")
    removal = page.locator('main [data-favorite="bostanten-emma-bag"]').first
    expect(removal).to_have_attribute("aria-pressed", "true")
    removal.click()
    expect(page.locator('main a[href$="/bostanten-emma-bag/"]').first).to_be_hidden()


def search_flow(page, base):
    visit(page, base)
    page.get_by_role("searchbox").fill("cardigan")
    page.get_by_role("search").get_by_role("button", name="Cari").click()
    expect(page.locator('[data-search] input[name="q"]')).to_have_value("cardigan")
    hits = page.locator("[data-result]:visible")
    assert {"product", "guide", "lookbook"} <= set(hits.evaluate_all(
        "elements => elements.map(element => element.dataset.type)"
    ))
    assert "cardigan" in page.url

    filters = page.locator("[data-search]")
    filters.locator('[name="q"]').fill("")
    filters.locator('[name="category"]').select_option("home-living")
    filters.locator('[name="sub"]').select_option("dapur")
    filters.locator('[name="type"]').select_option("product")
    filters.locator('[name="min"]').fill("20000")
    filters.locator('[name="max"]').fill("60000")
    filters.locator('[name="sort"]').select_option("price-asc")
    filters.get_by_role("button", name="Tampilkan hasil").click()
    prices = hits.evaluate_all("elements => elements.map(element => Number(element.dataset.price))")
    assert len(prices) >= 2
    assert prices == sorted(prices) and all(20000 <= price <= 60000 for price in prices)
    assert hits.evaluate_all("elements => elements.every(el => el.dataset.sub === 'dapur')")
    page.reload(wait_until="load")
    expect(filters.locator('[name="min"]')).to_have_value("20000")
    expect(filters.locator('[name="max"]')).to_have_value("60000")

    filters.locator('[name="q"]').fill("zzzxq pencarian tidak ditemukan")
    filters.get_by_role("button", name="Tampilkan hasil").click()
    expect(page.locator("[data-count]")).to_have_text("0 hasil")
    expect(page.locator("[data-no-results]")).to_be_visible()
    filters.locator("[data-reset]").click()
    expect(filters.locator('[name="q"]')).to_have_value("")
    assert hits.count() >= 58


def category_flow(page, base):
    for category, name, groups, example in (
        ("home-living", "Home Living", {"Dapur": 25, "Penyimpanan": 4, "Organizer": 7, "Kebersihan": 11, "Dekorasi": 3}, "Dekorasi"),
        ("fashion", "Fashion", {"Atasan": 5, "Dress": 1, "Tas": 2}, "Tas"),
    ):
        visit(page, base)
        directory = page.get_by_role("region", name="Jelajahi kategori")
        navigation = directory.get_by_role("navigation", name=f"Subkategori {name}")
        expect(navigation.get_by_role("link")).to_have_count(len(groups))
        for group, count in groups.items():
            link = navigation.get_by_role("link", name=f"{group} {count} produk", exact=True)
            expect(link).to_be_visible()

        directory.get_by_role("link", name=name, exact=True).click()
        page.wait_for_url(base + category + "/")
        group_headings = page.locator("section.category-products h2")
        expect(group_headings).to_have_text(list(groups))
        group_section = page.get_by_role("region", name=example, exact=True)
        count = groups[example]
        group_section.get_by_role("link", name=f"Lihat {count} produk {example}").click()
        expect(page.locator('[data-search] select[name="category"]')).to_have_value(category)
        expect(page.locator('[data-search] select[name="sub"]')).to_have_value(example.lower())
        expect(page.locator("[data-result]:visible")).to_have_count(count)


def comparison_flow(page, base):
    visit(page, base + PAGES["product"])
    page.locator('main [data-compare="bostanten-emma-bag"]').first.click()
    expect(page.locator("[data-compare-count]")).to_have_text("1 produk dipilih")
    page.locator('main [data-compare="hody-ayana-bag"]').first.click()
    expect(page.locator("[data-compare-count]")).to_have_text("2 produk dipilih")
    visit(page, base + "products/midun-asria-cardigan/")
    page.locator('main [data-compare="midun-asria-cardigan"]').first.click()
    expect(page.locator("#interaction-status")).to_contain_text("Pilih produk sejenis")
    expect(page.locator("[data-compare-count]")).to_have_text("2 produk dipilih")
    page.get_by_role("link", name="Buka perbandingan").click()
    comparison = page.locator("[data-comparison-table]")
    expect(comparison).to_contain_text("Bostanten Emma Bag")
    expect(comparison).to_contain_text("Hody AYANA Bag")
    expect(comparison.locator('a[rel~="sponsored"]').first).to_be_visible()
    page.locator('[data-remove="bostanten-emma-bag"]').first.click()
    expect(page.locator('main [data-remove="bostanten-emma-bag"]')).to_have_count(0)
    visit(page, base + PAGES["comparison"])
    expect(comparison).to_contain_text("Bostanten Emma Bag")
    expect(comparison).to_contain_text("Hody AYANA Bag")
    visit(page, base + "compare/?ids=P-773580897-25100926956,P-773580897-22260777906")
    page.get_by_label("Pilih produk").select_option("P-773580897-42972641388")
    page.get_by_role("button", name="Tambahkan").click()
    expect(page.locator("[data-comparison-status]")).to_have_text("3 produk dipilih")
    expect(page.get_by_role("button", name="Tambahkan")).to_be_disabled()
    expect(comparison).to_contain_text("BONBOX Twist Mop BCT3802")
    if page.viewport_size["width"] == 390:
        expect(page.locator("[data-comparison-cue]")).to_be_visible()
        assert comparison.evaluate("(table) => table.scrollWidth > table.clientWidth")
        comparison.evaluate("(table) => table.scrollLeft = table.scrollWidth")
        assert comparison.evaluate("(table) => table.scrollLeft > 0")


def keyboard_flow(page, base, width):
    visit(page, base)
    page.keyboard.press("Tab")
    expect(page.get_by_text("Lewati ke konten utama")).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator("#main-content")).to_be_focused()
    if width == 390:
        menu = page.locator(".mobile-nav summary")
        menu.focus()
        page.keyboard.press("Enter")
        expect(page.get_by_role("navigation", name="Navigasi seluler")).to_be_visible()
        page.keyboard.press("Escape")
        expect(menu).to_be_focused()
        expect(page.get_by_role("navigation", name="Navigasi seluler")).to_be_hidden()


def routing_flow(browser, base):
    page = browser.new_page()
    for old, latest in (
        ("produk/bostanten-emma-bag/", PAGES["product"]),
        ("outfit/smart-casual-kantor-korean-cardigan/", PAGES["lookbook"]),
        ("kategori/tas/", "search/?category=fashion&type=product&sub=tas"),
        ("dapur/", "search/?category=home-living&type=product&sub=dapur"),
        ("organizer/", "search/?category=home-living&type=product&sub=organizer"),
        ("kebersihan/", "search/?category=home-living&type=product&sub=kebersihan"),
    ):
        page.goto(base + old, wait_until="domcontentloaded")
        page.wait_for_url(base + latest)
    visit(page, base + "404.html", status=(200, 404))
    expect(page.get_by_role("heading", name="Halaman tidak ditemukan")).to_be_visible()
    page.close()
    page = browser.new_page(java_script_enabled=False)
    visit(page, base + PAGES["product"])
    expect(page.get_by_role("heading", name="Bostanten Emma Bag")).to_be_visible()
    expect(page.locator('main a[rel~="sponsored"]').first).to_be_visible()
    visit(page, base + "search/")
    expect(page.locator("[data-search]")).to_be_hidden()
    expect(page.locator("[data-result]:visible").first).to_be_visible()
    page.close()

    page = browser.new_page()
    page.route("**/_astro/*.js", lambda route: route.abort())
    visit(page, base + "search/")
    expect(page.get_by_role("search")).to_be_visible()
    page.close()
    print("Legacy routes, custom 404, and search first render verified")


def analytics_flow(browser, base):
    page = browser.new_page()
    page.add_init_script("""
      window.__harianEvents = [];
      window.addEventListener('harian:analytics', event => window.__harianEvents.push(event.detail));
      document.addEventListener('click', event => {
        if (event.target.closest('a[data-track]')) event.preventDefault();
      }, {capture: true});
    """)
    collected = []
    for label, interactions in (
        ("home-living", ()), ("product", ('main [data-track="affiliate_click"]', 'main [data-favorite]')),
        ("search", ()), ("comparison", ()), ("guide", ()), ("collection", ()),
        ("lookbook", ('main [data-track="shop_the_look_click"]', 'main [data-track="pinterest_share"]')),
    ):
        route = PAGES[label]
        if label == "search":
            route += "&category=home-living&utm_source=Pinterest"
        visit(page, base + route)
        for selector in interactions:
            page.locator(selector).first.click()
        collected.extend(page.evaluate("window.__harianEvents"))
    events = {event["name"] for event in collected}
    expected = {
        "page_view", "category_view", "product_view", "search", "filter_applied",
        "affiliate_click", "comparison_view", "lookbook_view", "shop_the_look_click",
        "buying_guide_view", "collection_view", "favorite_added", "pinterest_share",
    }
    assert expected <= events, f"Missing analytics events: {expected - events}"
    assert any(event.get("productId") == "bostanten-emma-bag" and event.get("marketplace") == "Shopee"
               for event in collected if event["name"] == "affiliate_click")
    assert any(event.get("campaignSource") == "pinterest" for event in collected)
    allowed = {"name", "productId", "contentId", "category", "pageType", "ctaPosition", "marketplace", "campaignSource"}
    assert all(event.keys() <= allowed for event in collected), collected
    page.close()
    print(f"Analytics: observed all {len(expected)} required events with allowlisted metadata")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:4321/shopee-harian/")
    parser.add_argument("--chromium", default=os.environ.get("CHROMIUM_BIN", "/usr/bin/chromium"))
    parser.add_argument("--output", type=Path, default=Path(".harian-evidence/qa/after"))
    parser.add_argument("--axe", help="Path to an installed axe.min.js")
    parser.add_argument("--baseline", action="store_true")
    parser.add_argument("--visual-only", action="store_true")
    parser.add_argument("--flow-only", action="store_true")
    options = parser.parse_args()
    base = options.base.rstrip("/") + "/"
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, executable_path=options.chromium)
        if options.baseline:
            capture_baselines(browser, options.output)
        else:
            if not options.flow_only:
                visual_checks(browser, base, options.output, options.axe)
            if not options.visual_only:
                for width in (390, 1440):
                    page = browser.new_page(viewport={"width": width, "height": 900})
                    keyboard_flow(page, base, width)
                    search_flow(page, base)
                    category_flow(page, base)
                    editorial_flows(page, base)
                    favorites_flow(page, base)
                    comparison_flow(page, base)
                    page.close()
                    print(f"Keyboard, search, categories, editorial, favorites, and comparison flows passed at {width}px")
                routing_flow(browser, base)
                analytics_flow(browser, base)
        browser.close()


if __name__ == "__main__":
    main()
