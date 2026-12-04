import html
import re
from datetime import datetime
from typing import Optional

import feedparser
import httpx

from app.knowledge_base.relevance import looks_quantum

# "filter": the feed covers more than quantum, so keep only items that look quantum.
# "parser": the source has no working feed, so its HTML listing page is read instead.
# Category "Government" marks US agency sources; the Policy page also lists them.
RSS_FEEDS = [
    {
        "url": "https://export.arxiv.org/rss/quant-ph",
        "source": "arXiv quant-ph",
        "category": "Research",
    },
    {
        "url": "https://quantumcomputingreport.com/feed/",
        "source": "Quantum Computing Report",
        "category": "Industry",
    },
    {
        "url": "https://thequantuminsider.com/feed/",
        "source": "The Quantum Insider",
        "category": "Industry",
    },
    {
        "url": "https://www.sciencedaily.com/rss/computers_math/quantum_computers.xml",
        "source": "ScienceDaily",
        "category": "Research",
        "filter": True,
    },
    # US government agencies. Their feeds cover everything they publish, so all are
    # filtered to quantum and post-quantum cryptography items.
    {
        # NSA's own RSS feed is empty, so its press release list is read instead.
        "url": "https://www.nsa.gov/Press-Room/Press-Releases-Statements/",
        "source": "NSA",
        "category": "Government",
        "filter": True,
        "parser": "nsa_press",
    },
    {
        "url": "https://www.cisa.gov/news.xml",
        "source": "CISA",
        "category": "Government",
        "filter": True,
    },
    {
        "url": "https://www.nist.gov/news-events/news/rss.xml",
        "source": "NIST",
        "category": "Government",
        "filter": True,
    },
    {
        "url": "https://www.whitehouse.gov/feed/",
        "source": "White House",
        "category": "Government",
        "filter": True,
    },
    {
        "url": "https://www.nsf.gov/rss/rss_www_news.xml",
        "source": "NSF",
        "category": "Government",
        "filter": True,
    },
    {
        "url": "https://www.darpa.mil/rss.xml",
        "source": "DARPA",
        "category": "Government",
        "filter": True,
    },
]

# Entries read per feed. Filtered feeds are read further, since few of their items are quantum.
MAX_ENTRIES = 30
MAX_FILTERED_ENTRIES = 100

HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; QuantumEverything/1.0; +https://github.com/yijiang1/QuantumEverything)",
    "Accept": "application/rss+xml, application/atom+xml, application/xml;q=0.9, */*;q=0.8",
}

_news_cache: list[dict] = []
_last_refresh: Optional[datetime] = None
# Per-feed result of the last refresh: item count, or the error that stopped it.
last_status: dict[str, int | str] = {}


_NSA_ARTICLE = re.compile(
    r"""<a[^>]+href=["'](?P<href>(?:https://www\.nsa\.gov)?/Press-Room/Press-Releases-Statements/"""
    r"""Press-Release-View/Article/(?P<id>\d+)/[^"']*)["'][^>]*>(?P<title>.*?)</a>""",
    re.IGNORECASE | re.DOTALL,
)
_LISTING_DATE = re.compile(
    r"\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.? (\d{1,2}), (\d{4})\b"
)


def _clean(text: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", text))).strip()


def _nearest_date(page: str, start: int, end: int, reach: int = 800) -> str:
    """RFC 822 date of the listing date closest to page[start:end], before or after it."""
    best = None
    for m in _LISTING_DATE.finditer(page, max(0, start - reach), end + reach):
        dist = start - m.end() if m.end() <= start else max(0, m.start() - end)
        if best is None or dist < best[0]:
            best = (dist, m)
    if not best:
        return ""
    m = best[1]
    try:
        day = datetime.strptime(f"{m.group(1)[:3]} {m.group(2)} {m.group(3)}", "%b %d %Y")
    except ValueError:
        return ""
    return day.strftime("%a, %d %b %Y 12:00:00 +0000")


def parse_nsa_press(page: str) -> list[dict]:
    """Press releases from NSA's listing page: title, link and the date shown beside each.

    A release can be linked more than once (picture, title, "Read more"), so the
    longest link text is taken as its title.
    """
    items: dict[str, dict] = {}
    for m in _NSA_ARTICLE.finditer(page):
        title = _clean(m.group("title"))
        if len(title) < 12:
            continue
        old = items.get(m.group("id"))
        if old and len(old["title"]) >= len(title):
            continue
        link = m.group("href")
        if link.startswith("/"):
            link = "https://www.nsa.gov" + link
        items[m.group("id")] = {
            "title": title,
            "summary": "",
            "link": link,
            "published": _nearest_date(page, m.start(), m.end()),
        }
    return list(items.values())


def _parse_feed(text: str) -> list[dict]:
    feed = feedparser.parse(text)
    if not feed.entries and not feed.feed.get("title"):
        raise ValueError("response is not a feed")
    return [{
        "title": _clean(e.get("title", "")),
        "summary": _clean(e.get("summary", ""))[:500],
        "link": e.get("link", ""),
        "published": e.get("published", "") or e.get("updated", ""),
    } for e in feed.entries]


PARSERS = {"nsa_press": parse_nsa_press}


def get_news(limit: int = 30) -> list[dict]:
    return _news_cache[:limit]


async def refresh_news() -> int:
    global _news_cache, _last_refresh, last_status

    all_items: list[dict] = []
    status: dict[str, int | str] = {}

    # Redirects are followed because feeds move (arXiv's export host forwards to rss.arxiv.org).
    async with httpx.AsyncClient(timeout=20.0, headers=HEADERS, follow_redirects=True) as client:
        for feed_info in RSS_FEEDS:
            try:
                response = await client.get(feed_info["url"])
                response.raise_for_status()
                parser = PARSERS.get(feed_info.get("parser", ""))
                entries = parser(response.text) if parser else _parse_feed(response.text)
                if parser and not entries:
                    raise ValueError("no items found on the page (its layout may have changed)")
                limit = MAX_FILTERED_ENTRIES if feed_info.get("filter") else MAX_ENTRIES
                count = 0
                for entry in entries[:limit]:
                    if feed_info.get("filter") and not looks_quantum(entry["title"], entry["summary"]):
                        continue
                    all_items.append({
                        **entry,
                        "source": feed_info["source"],
                        "category": feed_info["category"],
                    })
                    count += 1
                status[feed_info["source"]] = count
            except httpx.HTTPStatusError as e:
                status[feed_info["source"]] = f"HTTP {e.response.status_code}"
            except Exception as e:
                status[feed_info["source"]] = f"{type(e).__name__}: {e}"[:200]

    _news_cache = all_items
    _last_refresh = datetime.now()
    last_status = status
    return len(all_items)
