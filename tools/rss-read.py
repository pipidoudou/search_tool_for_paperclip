#!/usr/bin/env python3
import json
import sys

import feedparser


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: rss-read.py <feed_url> [limit]", file=sys.stderr)
        return 2

    url = sys.argv[1]
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 10
    feed = feedparser.parse(url)
    entries = []

    for entry in feed.entries[:limit]:
        entries.append(
            {
                "title": entry.get("title"),
                "link": entry.get("link"),
                "published": entry.get("published") or entry.get("updated"),
                "author": entry.get("author"),
                "summary": entry.get("summary"),
            }
        )

    print(
        json.dumps(
            {
                "feedTitle": feed.feed.get("title"),
                "feedUrl": url,
                "entryCount": len(feed.entries),
                "entries": entries,
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
