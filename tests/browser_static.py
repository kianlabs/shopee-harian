"""Inspect the built Astro artifact without starting a browser or contacting external services."""

import argparse
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.links = []
        self.ids = set()
        self.h1_count = 0
        self.documents = {}
        self.affiliate_links = []
        self.title = ""
        self.in_title = False
        self.feed(html)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        if tag == "h1":
            self.h1_count += 1
        if tag == "title":
            self.in_title = True
        if tag == "meta":
            key = attrs.get("name") or attrs.get("property") or attrs.get("http-equiv", "").lower()
            if key:
                self.documents[key] = attrs.get("content")
        if tag == "link" and attrs.get("rel") == "canonical":
            self.documents["canonical"] = attrs.get("href")
        if tag == "a" and attrs.get("href"):
            if urlsplit(attrs["href"]).hostname == "s.shopee.co.id":
                self.affiliate_links.append(attrs)
        for key in ("href", "src"):
            if tag in {"a", "link", "img", "script", "source"} and attrs.get(key):
                self.links.append(attrs[key])
        if attrs.get("srcset"):
            self.links.extend(part.strip().split()[0] for part in attrs["srcset"].split(","))

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def route_for(path, dist, base):
    relative = path.relative_to(dist).as_posix()
    if relative.endswith("index.html"):
        relative = relative.removesuffix("index.html")
    return f"{base}/{relative}"


def check_artifact(dist, site, base):
    origin = urlsplit(site)
    html_by_route = {
        route_for(path, dist, base): path.read_text(encoding="utf-8")
        for path in dist.rglob("*.html")
    }
    pages = {route: Page(html) for route, html in html_by_route.items()}
    assert pages, f"No HTML was generated in {dist}"
    issues = []
    titles = {}
    links_checked = 0
    affiliate_clicks = 0

    for route, page in sorted(pages.items()):
        noindex = "noindex" in (page.documents.get("robots") or "")
        if not noindex and route != f"{base}/404.html":
            for key in ("canonical", "description", "og:title", "og:url"):
                if not page.documents.get(key):
                    issues.append(f"{route} missing {key}")
            canonical = page.documents.get("canonical") or ""
            if canonical != site + route:
                issues.append(f"{route} has unexpected canonical {canonical}")
            if page.h1_count != 1:
                issues.append(f"{route} has {page.h1_count} H1s")
            if not page.title:
                issues.append(f"{route} has no title")
            elif page.title in titles:
                issues.append(f"{route} and {titles[page.title]} share title {page.title}")
            titles[page.title] = route
        references = list(page.links)
        if og_image := page.documents.get("og:image"):
            references.append(og_image)
        redirect = page.documents.get("refresh") or ""
        if target := re.search(r"url=(.+)", redirect, re.IGNORECASE):
            references.append(target.group(1).strip(" '\""))
        for href in set(references):
            link = urlsplit(urljoin(site + route, href))
            if link.netloc != origin.netloc or link.scheme not in {"http", "https"}:
                continue
            links_checked += 1
            path = unquote(link.path)
            if not path.startswith(f"{base}/"):
                issues.append(f"{route} uses path outside site base {href}")
                continue
            content = dist / path.removeprefix(base).lstrip("/")
            if not content.is_file() and not (content / "index.html").is_file():
                issues.append(f"{route} references missing {href}")
            if link.fragment and path in pages and unquote(link.fragment) not in pages[path].ids:
                issues.append(f"{route} references missing ID {href}")

        for link in page.affiliate_links:
            affiliate_clicks += 1
            if not {"sponsored", "noopener", "noreferrer"} <= set(link.get("rel", "").split()):
                issues.append(f"{route} contains a sponsored link missing safety attributes")
            if link.get("target") != "_blank":
                issues.append(f"{route} contains a sponsored link without the expected target")

    index = ElementTree.parse(dist / "sitemap-index.xml")
    sitemap_urls = set()
    for sitemap in index.findall(".//{*}loc"):
        file = dist / Path(urlsplit(sitemap.text).path).name
        sitemap_urls.update(element.text for element in ElementTree.parse(file).findall(".//{*}loc"))
    indexable_urls = {site + route for route in titles.values()}
    if sitemap_urls != indexable_urls:
        issues.append(f"Sitemap mismatch. Extra: {sorted(sitemap_urls - indexable_urls)}. Missing: {sorted(indexable_urls - sitemap_urls)}")
    robots = (dist / "robots.txt").read_text(encoding="utf-8")
    if f"Sitemap: {site}{base}/sitemap-index.xml" not in robots:
        issues.append("robots.txt does not advertise sitemap-index.xml")

    snapshot = json.loads(Path("src/data/site.json").read_text(encoding="utf-8"))
    media = [image for product in snapshot["products"] for image in product["images"]]
    media += [entry["hero"] for entry in snapshot["content"] if entry.get("hero")]
    media += [category["image"] for category in snapshot.get("categories", {}).values() if category.get("image")]
    variants = json.loads(Path("src/data/responsive-images.json").read_text(encoding="utf-8"))
    approved = {image["path"] for image in media if image["rights"] == "owned" or (
        image["rights"] == "licensed" and image.get("rightsEvidence")
    )}
    pending = {image["path"] for image in media} - approved
    pending.update(path for source in pending.copy() for path in variants.get(source, {}).values())
    public_images = Path("public/images")
    archived = {"/images/" + file.relative_to(public_images).as_posix() for file in public_images.rglob("*.jpg")}
    covered = approved | {path for source in approved for path in variants.get(source, {}).values()}
    prohibited = pending | (archived - covered)
    for pathname in sorted(prohibited):
        if pathname.startswith("/images/") and (dist / pathname.lstrip("/")).exists():
            issues.append(f"Uncleared image is packaged: {pathname}")
        for route, html in html_by_route.items():
            if pathname in unquote(html):
                issues.append(f"{route} references uncleared image {pathname}")

    for product in snapshot["products"]:
        if product["status"] != "published":
            continue
        route = f"{base}/products/{product['slug']}/"
        if route not in pages:
            issues.append(f"Catalog product has no generated page {route}")
            continue
        offers = {offer["url"] for offer in product["offers"]}
        rendered = {link["href"] for link in pages[route].affiliate_links}
        if offers != rendered:
            issues.append(f"Affiliate URLs differ from catalog data on {route}")

    print(f"{len(pages)} HTML pages, {len(sitemap_urls)} sitemap URLs, {links_checked} internal references, {affiliate_clicks} affiliate occurrences.")
    if issues:
        raise SystemExit("\n".join(issues))


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--dist", default="dist", type=Path)
    args.add_argument("--site", default="https://kianlabs.github.io")
    args.add_argument("--base", default="/shopee-harian")
    config = args.parse_args()
    check_artifact(config.dist, config.site.rstrip("/"), config.base.rstrip("/"))
