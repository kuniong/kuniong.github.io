"""Verify the deployed HTML contract with only Python's standard library."""
from html.parser import HTMLParser
from pathlib import Path
import unittest
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


class Elements(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


class NoTracking(unittest.TestCase):
    def test_retired_files_and_route(self):
        for path in ("privacy/index.html", "assets/js/analytics.js", "templates/privacy.html"):
            self.assertFalse((ROOT / path).exists(), path)
        self.assertNotIn("/privacy/", (ROOT / "sitemap.xml").read_text(encoding="utf-8"))

    def test_pages_have_no_collector_or_controls(self):
        pages = [p for p in ROOT.rglob("*.html") if "templates" not in p.relative_to(ROOT).parts]
        self.assertIn(ROOT / "404.html", pages)
        self.assertIn(ROOT / "index.html", pages)
        for page in pages:
            with self.subTest(page=page.relative_to(ROOT)):
                tags = Elements(page).tags
                scripts = [urlsplit(a.get("src", "")) for t, a in tags if t == "script"]
                self.assertEqual([(s.scheme, s.netloc, s.path) for s in scripts], [("", "", "/assets/js/main.js")])
                self.assertFalse(any("data-choice" in a or "ping" in a or
                                     a.get("href", "").startswith("/privacy/") for _, a in tags))
                self.assertTrue(any("connect-src 'none'" in a.get("content", "") for t, a in tags if t == "meta"))

    def test_publication_links_remain_direct(self):
        links = [urlsplit(a["href"]) for t, a in Elements(ROOT / "publications/index.html").tags if t == "a" and "href" in a]
        self.assertTrue(any(u.hostname == "doi.org" for u in links))
        self.assertTrue(any(u.path.lower().endswith(".pdf") for u in links))
