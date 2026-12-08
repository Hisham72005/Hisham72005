# Reel Studio: link-to-template

No CapCut lookup. Import a public Instagram Reel, estimate cut timing, replace scenes with your photos and export with reference audio. Timing is editable; original effects are not automatically cloned. If Instagram refuses anonymous access, upload a video you have permission to reuse.

## Run locally
Install Python 3, FFmpeg and `pip install yt-dlp`; run `python server.py` from this directory and open http://localhost:10000. Or run `docker build -t reel-studio .` and `docker run --rm -p 10000:10000 reel-studio`.

## Deploy on Render
New Web Service, connect this repository, main branch, Root Directory `site/reel-studio`, runtime Docker, health check `/health`. Needs a web service, not GitHub Pages. The service URL is assigned after deployment. Imports are limited to 60 seconds / 40 MB and one concurrent import. Add authentication and per-user rate limits before public production use.

## Limitations
Scene detection is approximate; no automatic recognition of exact crop, overlays, transitions or beat mapping. Export format depends on browser MediaRecorder support. No private Reel access or account cookies. Downloaded media is temporary on the server; editing takes place in the browser.
