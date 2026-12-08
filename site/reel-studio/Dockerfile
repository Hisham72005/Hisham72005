FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir yt-dlp
WORKDIR /app
COPY server.py index.html ./
RUN useradd -m appuser
USER appuser
ENV PORT=10000
EXPOSE 10000
CMD ["python", "server.py"]
