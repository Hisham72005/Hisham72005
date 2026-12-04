import json
import socket

import pytest

from netwatch.monitor import Target, parse_target, probe_target, run_monitor, summarize


def test_parse_host_port_and_ipv6():
    assert parse_target("example.com:443") == Target("example.com", 443)
    assert parse_target("[::1]:8080") == Target("::1", 8080)


@pytest.mark.parametrize("value", ["", "example.com", "host:0", "host:65536", "host:80/path", "user@host:80"])
def test_rejects_invalid_targets(value):
    with pytest.raises(ValueError):
        parse_target(value)


def test_probe_reports_reachable(monkeypatch):
    class FakeSocket:
        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, traceback):
            return False

    monkeypatch.setattr(socket, "create_connection", lambda address, timeout: FakeSocket())
    result = probe_target(Target("localhost", 80), timeout=0.5)
    assert result["status"] == "reachable"
    assert result["host"] == "localhost"
    assert result["latency_ms"] >= 0
    assert result["error"] is None


def test_probe_reports_unreachable(monkeypatch):
    def fail_connection(address, timeout):
        raise socket.timeout()

    monkeypatch.setattr(socket, "create_connection", fail_connection)
    result = probe_target(Target("127.0.0.1", 9), timeout=0.01)
    assert result["status"] == "unreachable"
    assert result["error"] == "TimeoutError"
    assert result["latency_ms"] is None


def test_monitor_writes_jsonl_and_summarizes(tmp_path):
    calls = []

    def fake_probe(target, timeout):
        calls.append((target, timeout))
        return {
            "timestamp": "2026-01-01T00:00:00+00:00",
            "host": target.host,
            "port": target.port,
            "status": "reachable" if target.port == 443 else "unreachable",
            "latency_ms": 12.5 if target.port == 443 else None,
            "error": None if target.port == 443 else "ConnectionRefusedError",
        }

    output = tmp_path / "logs" / "monitor.jsonl"
    records = run_monitor(
        [Target("example.com", 443), Target("localhost", 5432)],
        count=2,
        interval=0,
        timeout=1,
        output_path=output,
        probe=fake_probe,
    )
    assert len(calls) == 4
    assert len(records) == 4
    lines = output.read_text(encoding="utf-8").splitlines()
    assert len(lines) == 4
    assert all(isinstance(json.loads(line), dict) for line in lines)
    assert summarize(records) == {
        "checks": 4,
        "reachable": 2,
        "unreachable": 2,
        "availability_percent": 50.0,
        "average_latency_ms": 12.5,
    }


def test_monitor_validates_configuration():
    with pytest.raises(ValueError, match="at least one"):
        run_monitor([])
    with pytest.raises(ValueError, match="count"):
        run_monitor([Target("localhost", 80)], count=0)
    with pytest.raises(ValueError, match="timeout"):
        run_monitor([Target("localhost", 80)], timeout=0)
