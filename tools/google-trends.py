#!/usr/bin/env python3
import argparse
import json
import sys

from pytrends.request import TrendReq


def dataframe_records(df):
    if df is None or df.empty:
        return []
    data = df.reset_index()
    for column in data.columns:
        if str(data[column].dtype).startswith("datetime"):
            data[column] = data[column].astype(str)
    return json.loads(data.to_json(orient="records", force_ascii=False))


def main():
    parser = argparse.ArgumentParser(description="Google Trends helper for opportunity research")
    sub = parser.add_subparsers(dest="command", required=True)

    interest = sub.add_parser("interest", help="Fetch interest over time")
    interest.add_argument("keywords", help="Comma-separated keywords, max 5")
    interest.add_argument("--timeframe", default="today 12-m")
    interest.add_argument("--geo", default="US")
    interest.add_argument("--hl", default="en-US")
    interest.add_argument("--tz", type=int, default=360)

    related = sub.add_parser("related", help="Fetch related queries")
    related.add_argument("keywords", help="Comma-separated keywords, max 5")
    related.add_argument("--timeframe", default="today 12-m")
    related.add_argument("--geo", default="US")
    related.add_argument("--hl", default="en-US")
    related.add_argument("--tz", type=int, default=360)

    args = parser.parse_args()
    keywords = [item.strip() for item in args.keywords.split(",") if item.strip()]
    if not keywords or len(keywords) > 5:
        print(json.dumps({
            "status": "error",
            "channel": "google_trends",
            "error": "Provide 1-5 comma-separated keywords",
        }, ensure_ascii=False, indent=2))
        return 2

    try:
        pytrends = TrendReq(hl=args.hl, tz=args.tz, timeout=(10, 25))
        pytrends.build_payload(keywords, timeframe=args.timeframe, geo=args.geo)

        if args.command == "interest":
            df = pytrends.interest_over_time()
            print(json.dumps({
                "status": "ok",
                "channel": "google_trends",
                "command": args.command,
                "keywords": keywords,
                "timeframe": args.timeframe,
                "geo": args.geo,
                "records": dataframe_records(df),
            }, ensure_ascii=False, indent=2))
            return 0

        if args.command == "related":
            related_queries = pytrends.related_queries()
            normalized = {}
            for keyword, payload in related_queries.items():
                normalized[keyword] = {
                    "top": dataframe_records(payload.get("top")),
                    "rising": dataframe_records(payload.get("rising")),
                }
            print(json.dumps({
                "status": "ok",
                "channel": "google_trends",
                "command": args.command,
                "keywords": keywords,
                "timeframe": args.timeframe,
                "geo": args.geo,
                "related": normalized,
            }, ensure_ascii=False, indent=2))
            return 0

        return 2
    except Exception as exc:
        print(json.dumps({
            "status": "error",
            "channel": "google_trends",
            "command": args.command,
            "keywords": keywords,
            "timeframe": args.timeframe,
            "geo": args.geo,
            "error": str(exc),
        }, ensure_ascii=False, indent=2))
        return 1


if __name__ == "__main__":
    sys.exit(main())
