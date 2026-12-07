import psycopg

from app.config import get_settings


def check_database() -> dict:
    """Return whether Postgres is reachable and whether the pgvector extension is installed."""
    try:
        with psycopg.connect(get_settings().database_url, connect_timeout=3) as conn:
            row = conn.execute(
                "SELECT extversion FROM pg_extension WHERE extname = 'vector'"
            ).fetchone()
            return {"ok": True, "pgvector": row[0] if row else None}
    except psycopg.Error as exc:
        return {"ok": False, "error": exc.__class__.__name__}
