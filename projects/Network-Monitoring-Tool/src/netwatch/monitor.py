import json
import socket
import time
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Callable, Iterable


@dataclass(frozen=True)
class Target:
    host: str
    port: int


def parse_target(value: str) -> Target:
    """Parse HOST:PORT or [IPv6]:PORT without accepting URL paths or credentials."""
    from urllib.parse import urlsplit

    parsed = urlsplit(f"//{value}")
    if not parsed.hostname or parsed.port is None:
        raise ValueError("target must use HOST:PORT or [IPv6]:PORT")
    if parsed.path or parsed.query or parsed.fragment or parsed.username or parsed.password:
        raise ValueError("target must contain only a host and port")
    if not 1 <= parsed.port <= 65535:
        raise ValueError("port must be between 1 and 65535")
    return Target(parsed.hostname, parsed.port)


def probe_target(target: Target, timeout: float = 2.0) -> dict:
    if timeout <= 0:
        raise ValueError("timeout must be positive")
    started = time.perf_counter()
    timestamp = datetime.now(timezone.utc).isoformat()
    try:
        with socket.create_connection((target.host, target.port), timeout=timeout):
            latency_ms = (time.perf_counter() - started) * 1000
        return {
            "timestamp": timestamp,
            "host": target.host,
            "port": target.port,
            "status": "reachable",
            "latency_ms": round(latency_ms, 3),
            "error": None,
        }
    except OSError as exc:
        return {
            "timestamp": timestamp,
            "host": target.host,
            "port": target.port,
            "status": "unreachable",
            "latency_ms": None,
            "error": type(exc).__name__,
        }


def run_monitor(
    targets: Iterable[Target],
    count: int = 3,
    interval: float = 1.0,
    timeout: float = 2.0,
    output_path: str | Path | None = None,
    probe: Callable[[Target, float], dict] = probe_target,
    sleep: Callable[[float], None] = time.sleep,
) -> list[dict]:
    target_list = list(targets)
    if not target_list:
        raise ValueError("at least one target is required")
    if count < 1:
        raise ValueError("count must be at least 1")
    if interval < 0:
        raise ValueError("interval cannot be negative")
    if timeout <= 0:
        raise ValueError("timeout must be positive")

    output = Path(output_path) if output_path is not None else None
    if output is not None:
        output.parent.mkdir(parents=True, exist_ok=True)

    results = []
    for iteration in range(count):
        for target in target_list:
            record = probe(target, timeout)
            results.append(record)
            if output is not None:
                with output.open("a", encoding="utf-8") as stream:
                    stream.write(json.dumps(record, sort_keys=True) + "\n")
        if iteration + 1 < count and interval:
            sleep(interval)
    return results


def summarize(records: list[dict]) -> dict:
    total = len(records)
    reachable = sum(record["status"] == "reachable" for record in records)
    latencies = [record["latency_ms"] for record in records if record["latency_ms"] is not None]
    return {
        "checks": total,
        "reachable": reachable,
        "unreachable": total - reachable,
        "availability_percent": round((reachable / total) * 100, 2) if total else 0.0,
        "average_latency_ms": round(sum(latencies) / len(latencies), 3) if latencies else None,
    }
