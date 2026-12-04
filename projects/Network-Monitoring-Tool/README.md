# Network Monitoring Tool

A small Python TCP reachability and latency monitor for explicitly supplied endpoints. It uses only the Python standard library at runtime.

## Features

- Checks only the host/port pairs supplied by the operator
- Supports HOST:PORT and bracketed IPv6 targets
- Configurable check count, interval, and connection timeout
- Records UTC timestamps, reachability, connection latency, and error type
- Writes structured JSON Lines output and an availability/latency summary
- Unit tests mock network connections; CI never scans or contacts external hosts

## Run

Use Python 3.12 or newer.

    python -m venv .venv
    source .venv/bin/activate
    pip install -r requirements-dev.txt
    PYTHONPATH=src python -m netwatch --target example.com:443 --target 127.0.0.1:5432 --count 5 --interval 2 --timeout 1 --output monitor.jsonl

The command prints one JSON object per check followed by a summary. The JSONL file is append-only; choose a new output path for a fresh run.

## Tests and lint

    PYTHONPATH=src pytest
    ruff check src tests

## Safety and limitations

- Only monitor systems you own or are explicitly authorized to test.
- The program does not scan port ranges, enumerate hosts, exploit services, or attempt authentication.
- TCP connection success only proves that a connection was accepted at that moment; it does not prove application health.
- DNS resolution and network conditions affect observed latency. Results are not a service-level availability guarantee.
- Use a suitable firewall and approved target list; do not run high-frequency checks against systems without permission.
