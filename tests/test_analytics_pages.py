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


class AnalyticsPages(unittest.TestCase):
    def test_shared_consent_controls(self):
        pages = [p for p in ROOT.rglob("*.html") if "templates" not in p.relative_to(ROOT).parts]
        self.assertIn(ROOT / "404.html", pages)
        self.assertIn(ROOT / "privacy/index.html", pages)
        for page in pages:
            with self.subTest(page=page.relative_to(ROOT)):
                tags = Elements(page).tags
                scripts = [urlsplit(a["src"]) for t, a in tags if t == "script" and "src" in a]
                self.assertEqual(sum(s.path == "/assets/js/analytics.js" for s in scripts), 1)
                self.assertTrue(all(not s.netloc for s in scripts), "No third-party script before consent")
                self.assertEqual(sum("data-analytics-settings" in a for _, a in tags), 1)
                self.assertEqual(sorted(a["data-choice"] for _, a in tags if "data-choice" in a), ["denied", "granted"])
                self.assertTrue(any(a.get("href") == "/privacy/" for _, a in tags))

    def test_publication_links_can_be_measured_natively(self):
        links = [urlsplit(a["href"]) for t, a in Elements(ROOT / "publications/index.html").tags if t == "a" and "href" in a]
        self.assertTrue(any(u.hostname == "doi.org" for u in links))
        self.assertTrue(any(u.path.lower().endswith(".pdf") for u in links))
