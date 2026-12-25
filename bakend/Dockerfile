FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# libpq (psycopg), jpeg/zlib (Pillow), tzdata (Asia/Tehran timezone)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential libpq-dev libjpeg-dev zlib1g-dev tzdata \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt requirements.prod.txt ./
RUN pip install --upgrade pip && pip install -r requirements.prod.txt

COPY . .
RUN chmod +x docker-entrypoint.sh \
    && useradd -m appuser \
    && mkdir -p /app/staticfiles /app/media /data \
    && chown -R appuser:appuser /app /data

USER appuser

EXPOSE 8000

ENTRYPOINT ["./docker-entrypoint.sh"]
