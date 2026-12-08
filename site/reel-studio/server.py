"""Public Reel import; no account cookies."""
import json, os, re, shutil, subprocess, sys, tempfile, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
ROOT = Path(__file__).resolve().parent
MAX_BYTES = 40 * 1024 * 1024
SLOTS = threading.BoundedSemaphore(1)

def normalize_reel(raw):
    if not isinstance(raw, str) or len(raw) > 2048:
        raise ValueError("Invalid URL")
    u = urlsplit(raw.strip())
    if (u.scheme != "https" or u.netloc.lower() not in ("instagram.com", "www.instagram.com")
            or not re.fullmatch(r"/reel/[A-Za-z0-9_-]{1,64}/?", u.path)):
        raise ValueError("Invalid URL")
    return "https://www.instagram.com" + u.path.rstrip("/") + "/"

def download_reel(url, folder):
    target = Path(folder) / "reference.mp4"
    cmd = [sys.executable, "-m", "yt_dlp", "--ignore-config", "--no-playlist",
           "--no-cache-dir", "--socket-timeout", "10", "--retries", "0",
           "--fragment-retries", "0", "--max-filesize", "40M", "--match-filter",
           "duration <= 60", "-f", "best[ext=mp4][height<=1920]/best[ext=mp4]",
           "-o", str(target), "--", url]
    subprocess.run(cmd, check=True, timeout=75, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if not target.is_file() or not 0 < target.stat().st_size <= MAX_BYTES:
        raise ValueError("Video size limit")
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                            "-of", "json", str(target)], capture_output=True, check=True, timeout=8)
    if not 0 < float(json.loads(probe.stdout)["format"]["duration"]) <= 60:
        raise ValueError("Video duration limit")
    return target

class Handler(BaseHTTPRequestHandler):
    def headers_for(self, code, size, mime):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(size))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
    def respond(self, code, body, mime):
        self.headers_for(code, len(body), mime)
        self.wfile.write(body)
    def error_json(self, code, message):
        self.respond(code, json.dumps({"error": message}).encode(), "application/json")
    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/health":
            self.respond(200, b"ok", "text/plain")
        elif path in ("/", "/index.html"):
            self.respond(200, (ROOT / "index.html").read_bytes(), "text/html; charset=utf-8")
        else:
            self.error_json(404, "Not found.")
    def do_POST(self):
        if self.path != "/api/import":
            self.error_json(404, "Not found.")
            return
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if not 0 < n <= 4096:
                raise ValueError("Invalid request length")
            self.connection.settimeout(15)
            data = json.loads(self.rfile.read(n))
            if not isinstance(data, dict):
                raise ValueError("Invalid request")
            url = normalize_reel(data.get("url"))
        except (ValueError, TypeError, OSError):
            self.error_json(400, "Enter a valid public Instagram Reel link.")
            return
        if not SLOTS.acquire(blocking=False):
            self.error_json(429, "Importer is busy. Try again or upload the video.")
            return
        try:
            with tempfile.TemporaryDirectory(prefix="reel-") as folder:
                try:
                    video = download_reel(url, folder)
                except (ValueError, OSError, subprocess.SubprocessError, KeyError):
                    self.error_json(422, "Instagram did not provide an accessible supported video (max 60 seconds, 40 MB). Upload a permitted copy.")
                    return
                self.headers_for(200, video.stat().st_size, "video/mp4")
                with video.open("rb") as stream:
                    shutil.copyfileobj(stream, self.wfile)
        except (BrokenPipeError, ConnectionResetError):
            pass
        finally:
            SLOTS.release()

if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", int(os.environ.get("PORT", "10000"))), Handler).serve_forever()
