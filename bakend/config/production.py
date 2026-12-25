"""Production settings.

Used via ``DJANGO_SETTINGS_MODULE=config.production`` (set in docker-compose.yml).
Everything secret / host-specific comes from environment variables — see
the root ``.env.example``. Safe defaults work for a first deploy.
"""

import os
from pathlib import Path

from .settings import *  # noqa: F401,F403

try:
    from dotenv import load_dotenv

    load_dotenv(BASE_DIR / ".env")  # local prod-test override; compose env wins
except ImportError:
    pass


def _split(name, default=""):
    return [v.strip() for v in os.environ.get(name, default).split(",") if v.strip()]


def _as_bool(name, default):
    return os.environ.get(name, default).lower() in ("1", "true", "yes", "on")


SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", SECRET_KEY)
DEBUG = _as_bool("DJANGO_DEBUG", "False")
ALLOWED_HOSTS = _split("DJANGO_ALLOWED_HOSTS")

# --- Database: SQLite on the persistent /data volume by default.
# --- Set DATABASE_URL=postgres://user:pass@host:5432/db to use Postgres.
DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
SQLITE_PATH = os.environ.get("SQLITE_PATH", str(BASE_DIR / "db.sqlite3"))
if DATABASE_URL:
    import dj_database_url

    DATABASES = {
        "default": dj_database_url.parse(DATABASE_URL, conn_max_age=600),
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": SQLITE_PATH,
        }
    }

# --- Static & media (collected to /data, served directly by Nginx) ---
STATIC_URL = "/static/"
STATIC_ROOT = Path(os.environ.get("STATIC_ROOT", str(BASE_DIR / "staticfiles")))
MEDIA_URL = "/media/"
MEDIA_ROOT = Path(os.environ.get("MEDIA_ROOT", str(BASE_DIR / "media")))

# --- CORS / CSRF (comma-separated origins, no trailing slash) ---
CORS_ALLOWED_ORIGINS = _split("CORS_ALLOWED_ORIGINS")
CSRF_TRUSTED_ORIGINS = _split("CSRF_TRUSTED_ORIGINS")

# --- Running behind the Nginx reverse proxy ---
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
USE_X_FORWARDED_HOST = True
SESSION_COOKIE_SECURE = _as_bool("SESSION_COOKIE_SECURE", "True")
CSRF_COOKIE_SECURE = _as_bool("CSRF_COOKIE_SECURE", "True")
# Keep False while Nginx terminates TLS (avoids redirect loops); Nginx forces https.
SECURE_SSL_REDIRECT = _as_bool("SECURE_SSL_REDIRECT", "False")
SECURE_HSTS_SECONDS = int(os.environ.get("SECURE_HSTS_SECONDS", "0"))
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"


# --- Email settings (Django 6.1)
MAILERS = {
    "default": {
        "BACKEND": os.environ.get(
            "EMAIL_BACKEND",
            "django.core.mail.backends.console.EmailBackend",
        ),
    },
}
DEFAULT_FROM_EMAIL = os.environ.get("DEFAULT_FROM_EMAIL", "noreply@localhost")


# --- API throttle: dev default (30/hour) is tight for a public product page.
# --- Overridable via DRF_ANON_THROTTLE_RATE, e.g. "1000/day".
REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"] = {
    "anon": os.environ.get("DRF_ANON_THROTTLE_RATE", "100/hour"),
}
