#!/usr/bin/env python3
import json
import sys
import urllib.parse
import urllib.request
import statistics


def fetch_json(url: str):
    with urllib.request.urlopen(url, timeout=20) as response:
        return json.load(response)


def usage() -> int:
    print("Usage:", file=sys.stderr)
    print("  app-store-reviews.py search <query> [limit]", file=sys.stderr)
    print("  app-store-reviews.py lookup <app_id>", file=sys.stderr)
    print("  app-store-reviews.py reviews <app_id> [limit]", file=sys.stderr)
    print("  app-store-reviews.py chart <top-free|top-paid> [limit]", file=sys.stderr)
    print("  app-store-reviews.py keyword-scan <query> [limit]", file=sys.stderr)
    print("  app-store-reviews.py keyword-expand <query> [limit]", file=sys.stderr)
    return 2


def normalize_app(item: dict):
    genres = item.get("genres") or []
    return {
        "trackId": item.get("trackId"),
        "trackName": item.get("trackName"),
        "sellerName": item.get("sellerName"),
        "primaryGenreName": item.get("primaryGenreName"),
        "genres": genres,
        "averageUserRating": item.get("averageUserRating"),
        "userRatingCount": item.get("userRatingCount"),
        "price": item.get("price"),
        "formattedPrice": item.get("formattedPrice"),
        "currency": item.get("currency"),
        "trackViewUrl": item.get("trackViewUrl"),
        "bundleId": item.get("bundleId"),
        "currentVersionReleaseDate": item.get("currentVersionReleaseDate"),
        "releaseDate": item.get("releaseDate"),
        "description": item.get("description"),
    }


def search_apps(query: str, limit: int):
    encoded_query = urllib.parse.quote(query)
    url = f"https://itunes.apple.com/search?term={encoded_query}&entity=software&country=us&limit={limit}"
    data = fetch_json(url)
    return [normalize_app(item) for item in data.get("results", [])]


def keyword_score(apps: list[dict]):
    rating_counts = [int(app.get("userRatingCount") or 0) for app in apps]
    prices = [float(app.get("price") or 0) for app in apps]
    top10_rating_sum = sum(rating_counts[:10])
    max_rating_count = max(rating_counts, default=0)
    paid_count = sum(1 for price in prices if price > 0)
    rated_app_count = sum(1 for count in rating_counts if count > 0)
    # Public iTunes data cannot provide true ASO popularity/difficulty.
    # These proxies help rank keywords relative to each other, not predict absolute demand.
    return {
        "result_count_observed": len(apps),
        "rated_app_count": rated_app_count,
        "top10_rating_sum": top10_rating_sum,
        "max_rating_count": max_rating_count,
        "median_top10_rating_count": statistics.median(rating_counts[:10]) if rating_counts[:10] else 0,
        "paid_app_count": paid_count,
        "commercial_signal": "paid_apps_present" if paid_count else "iap_or_subscription_must_be_verified_in_description_or_reviews",
        "difficulty_proxy": "high" if top10_rating_sum > 50000 or max_rating_count > 20000 else "medium" if top10_rating_sum > 5000 else "low",
        "popularity_proxy": "high" if rated_app_count >= 8 and top10_rating_sum > 10000 else "medium" if rated_app_count >= 3 else "low",
    }


def main() -> int:
    if len(sys.argv) < 3:
        return usage()

    mode = sys.argv[1]
    value = sys.argv[2]
    limit = int(sys.argv[3]) if len(sys.argv) > 3 else 10

    if mode == "search":
        print(json.dumps(search_apps(value, limit), ensure_ascii=False, indent=2))
        return 0

    if mode == "lookup":
        url = f"https://itunes.apple.com/lookup?id={urllib.parse.quote(value)}&country=us"
        data = fetch_json(url)
        print(json.dumps([normalize_app(item) for item in data.get("results", [])], ensure_ascii=False, indent=2))
        return 0

    if mode == "reviews":
        url = f"https://itunes.apple.com/rss/customerreviews/id={value}/sortBy=mostRecent/json"
        data = fetch_json(url)
        raw_entries = data.get("feed", {}).get("entry", [])
        if isinstance(raw_entries, dict):
            raw_entries = [raw_entries]
        # First entry is often the app metadata, not a user review.
        reviews = []
        for entry in raw_entries:
            if "im:rating" not in entry:
                continue
            reviews.append(
                {
                    "rating": entry.get("im:rating", {}).get("label"),
                    "title": entry.get("title", {}).get("label"),
                    "author": entry.get("author", {}).get("name", {}).get("label"),
                    "updated": entry.get("updated", {}).get("label"),
                    "content": entry.get("content", {}).get("label"),
                }
            )
            if len(reviews) >= limit:
                break
        print(json.dumps(reviews, ensure_ascii=False, indent=2))
        return 0

    if mode == "chart":
        chart = value
        if chart not in {"top-free", "top-paid"}:
            return usage()
        url = f"https://rss.marketingtools.apple.com/api/v2/us/apps/{chart}/{limit}/apps.json"
        data = fetch_json(url)
        results = [
            {
                "rank": index + 1,
                "id": item.get("id"),
                "name": item.get("name"),
                "artistName": item.get("artistName"),
                "releaseDate": item.get("releaseDate"),
                "url": item.get("url"),
            }
            for index, item in enumerate(data.get("feed", {}).get("results", []))
        ]
        print(json.dumps({
            "chart": chart,
            "updated": data.get("feed", {}).get("updated"),
            "results": results,
        }, ensure_ascii=False, indent=2))
        return 0

    if mode == "keyword-scan":
        apps = search_apps(value, limit)
        print(json.dumps({
            "query": value,
            "country": "us",
            "source": "itunes_search_api",
            "metrics": keyword_score(apps),
            "top_apps": apps[:10],
            "limitations": [
                "No true Apple Search Ads popularity score.",
                "No true Sensor Tower revenue estimate.",
                "Use as public-data proxy only; verify monetization through pricing, in-app purchase text, reviews, or paid ASO tools.",
            ],
        }, ensure_ascii=False, indent=2))
        return 0

    if mode == "keyword-expand":
        apps = search_apps(value, limit)
        tokens: dict[str, int] = {}
        seed_tokens = {token.lower() for token in value.replace("-", " ").split()}
        stop = seed_tokens | {"app", "apps", "free", "pro", "ai", "the", "for", "and", "with"}
        for app in apps:
            text = " ".join(str(app.get(key) or "") for key in ["trackName", "primaryGenreName"])
            for raw in text.replace("-", " ").replace(":", " ").replace(",", " ").split():
                token = raw.strip().lower()
                if len(token) < 3 or token in stop:
                    continue
                tokens[token] = tokens.get(token, 0) + 1
        suggestions = [
            {"keyword": f"{value} {token}", "source": "top_app_name_or_genre_token", "count": count}
            for token, count in sorted(tokens.items(), key=lambda pair: (-pair[1], pair[0]))[:20]
        ]
        print(json.dumps({
            "query": value,
            "source": "itunes_search_result_expansion",
            "suggestions": suggestions,
            "limitations": [
                "This is not Apple autocomplete.",
                "Use keyword-scan on each suggested keyword before treating it as an opportunity.",
            ],
        }, ensure_ascii=False, indent=2))
        return 0

    return usage()


if __name__ == "__main__":
    raise SystemExit(main())
