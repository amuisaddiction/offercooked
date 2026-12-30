"""Parameterized SQLite statements locally or via Turso's HTTPS pipeline."""

import os
import re
import sqlite3
from contextlib import closing

import httpx

SCHEMA = "CREATE TABLE IF NOT EXISTS offers(id INTEGER PRIMARY KEY, body TEXT NOT NULL)"


class StorageError(Exception):
    pass


def production():
    return (
        os.getenv("APP_ENV", "").strip().lower() == "production"
        or os.getenv("RENDER") == "true"
    )


def remote(sql, args):
    url = os.getenv("TURSO_DATABASE_URL", "").strip()
    token = os.getenv("TURSO_AUTH_TOKEN", "").strip()
    match = re.fullmatch(r"(?:libsql|https)://([a-zA-Z0-9.-]+\.turso\.io)/?", url)
    if not match or not token:
        raise StorageError
    values = [
        {"type": "integer" if isinstance(x, int) else "text", "value": str(x)}
        for x in args
    ]
    requests = [
        {"type": "execute", "stmt": {"sql": SCHEMA}},
        {"type": "execute", "stmt": {"sql": sql, "args": values}},
        {"type": "close"},
    ]
    try:
        response = httpx.post(
            "https://" + match[1] + "/v2/pipeline",
            headers={"Authorization": "Bearer " + token},
            json={"requests": requests},
            timeout=12,
            trust_env=False,
        )
        results = response.raise_for_status().json()["results"]
        if len(results) != 3 or any(item["type"] != "ok" for item in results):
            raise StorageError
        rows = results[1]["response"]["result"]["rows"]
        return [
            [int(v["value"]) if v["type"] == "integer" else v["value"] for v in row]
            for row in rows
        ]
    except (httpx.HTTPError, LookupError, TypeError, ValueError):
        raise StorageError from None


def query(sql, *args):
    if production():
        return remote(sql, args)
    path = os.getenv("DATABASE_URL", "sqlite:///./offercooked.db").removeprefix(
        "sqlite:///"
    )
    try:
        with closing(sqlite3.connect(path)) as conn, conn:
            conn.execute(SCHEMA)
            return conn.execute(sql, args).fetchall()
    except (sqlite3.Error, OverflowError):
        raise StorageError from None
