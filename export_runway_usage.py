"""Download Runway API usage for a UTC date range. Requires Python 3.8+."""
import argparse
from datetime import date
from getpass import getpass
import http.client
import json
import os
from pathlib import Path
import sys


def usage_request(start, end):
    if not 1 <= (end - start).days <= 90:
        raise ValueError("Choose a window of 1 to 90 days. The end date is exclusive.")
    return json.dumps({"startDate": start.isoformat(), "beforeDate": end.isoformat()})


def fetch_usage(body, secret):
    conn = http.client.HTTPSConnection("api.dev.runwayml.com", timeout=30)
    try:
        conn.request("POST", "/v1/organization/usage", body, {
            "Authorization": "Bearer " + secret,
            "X-Runway-Version": "2024-11-06",
            "Content-Type": "application/json",
        })
        response = conn.getresponse()
        if response.status != 200:
            raise ValueError("Runway returned HTTP %s. Check your key, dates and API access." % response.status)
        payload = json.load(response)
        if not isinstance(payload, dict) or not isinstance(payload.get("results"), list):
            raise ValueError("Runway returned an unexpected report format.")
        return payload
    finally:
        conn.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("start", type=date.fromisoformat, help="First UTC date, YYYY-MM-DD")
    parser.add_argument("end", type=date.fromisoformat, help="First excluded UTC date")
    parser.add_argument("output", type=Path, help="New local JSON file")
    args = parser.parse_args()
    try:
        body = usage_request(args.start, args.end)
        if args.output.exists():
            raise ValueError("Choose a new output filename.")
        secret = os.getenv("RUNWAYML_API_SECRET") or getpass("Runway API key (hidden): ")
        if not secret.strip():
            raise ValueError("A Runway API key is required.")
        report = fetch_usage(body, secret.strip())
        with args.output.open("x", encoding="utf-8") as output:
            json.dump(report, output, indent=2)
        print("Saved %s. Open it in Mica’s Runway usage report." % args.output)
    except (ValueError, OSError, http.client.HTTPException, EOFError) as error:
        sys.exit(str(error))


if __name__ == "__main__":
    main()
