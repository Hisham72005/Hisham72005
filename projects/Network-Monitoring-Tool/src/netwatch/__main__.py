import argparse
import json

from netwatch.monitor import parse_target, run_monitor, summarize


def main():
    parser = argparse.ArgumentParser(
        description="Check TCP reachability for explicitly supplied host:port targets."
    )
    parser.add_argument(
        "--target",
        action="append",
        required=True,
        help="Target in HOST:PORT or [IPv6]:PORT format; may be repeated.",
    )
    parser.add_argument("--count", type=int, default=3, help="Checks per target.")
    parser.add_argument("--interval", type=float, default=1.0, help="Seconds between rounds.")
    parser.add_argument("--timeout", type=float, default=2.0, help="TCP connection timeout.")
    parser.add_argument("--output", default="monitor.jsonl", help="JSON Lines output path.")
    args = parser.parse_args()

    try:
        targets = [parse_target(value) for value in args.target]
        records = run_monitor(
            targets,
            count=args.count,
            interval=args.interval,
            timeout=args.timeout,
            output_path=args.output,
        )
    except ValueError as exc:
        parser.error(str(exc))
    for record in records:
        print(json.dumps(record, sort_keys=True))
    print(json.dumps({"summary": summarize(records)}, sort_keys=True))


if __name__ == "__main__":
    main()
