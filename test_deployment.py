import sqlite3

import httpx
from fastapi.testclient import TestClient

from backend import storage
from backend.main import app


def test_production_fails_closed(monkeypatch, tmp_path):
    monkeypatch.setenv("APP_ENV", "production")
    path = tmp_path / "forbidden.db"
    monkeypatch.setenv("DATABASE_URL", str(path))
    monkeypatch.delenv("TURSO_AUTH_TOKEN", raising=False)
    client = TestClient(app)
    assert client.get("/api/live").status_code == 200
    assert client.get("/api/ready").status_code == 503
    assert client.get("/api/health").json() == {
        "api": True,
        "database": False,
        "model": None,
    }
    assert (
        client.post("/api/offers", json={"name": "Test", "description": ""}).status_code
        == 503
    )
    assert not path.exists()


def test_remote_persistence(monkeypatch, tmp_path):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("TURSO_DATABASE_URL", "libsql://example.turso.io")
    monkeypatch.setenv("TURSO_AUTH_TOKEN", "test-only")

    def pipeline(url, *, headers, json, **kwargs):
        assert url == "https://example.turso.io/v2/pipeline"
        assert headers["Authorization"] == "Bearer test-only"
        requests = json["requests"]
        assert requests[-1] == {"type": "close"}
        results = []
        with sqlite3.connect(tmp_path / "remote.db") as db:
            for request in requests[:-1]:
                stmt = request["stmt"]
                args = [
                    int(x["value"]) if x["type"] == "integer" else x["value"]
                    for x in stmt.get("args", [])
                ]
                rows = db.execute(stmt["sql"], args).fetchall()
                cells = [
                    [
                        {
                            "type": "integer" if isinstance(v, int) else "text",
                            "value": str(v),
                        }
                        for v in row
                    ]
                    for row in rows
                ]
                results.append({"type": "ok", "response": {"result": {"rows": cells}}})
        results.append({"type": "ok"})
        return httpx.Response(
            200, request=httpx.Request("POST", url), json={"results": results}
        )

    monkeypatch.setattr(httpx, "post", pipeline)
    client = TestClient(app)
    assert client.get("/api/ready").status_code == 200
    key = client.post(
        "/api/offers", json={"name": "O'Brien", "description": ""}
    ).json()["id"]
    url = f"/api/offers/{key}"
    rules = {
        "minimum": 99900,
        "reward": 10000,
        "category": "",
        "returns": "keep",
        "cancellation": "keep",
    }
    data = {"confirmed": True, "version": 0, "rules": rules}
    client.post(url + "/run", json=data).raise_for_status()
    assert client.post(url + "/run", json=data).status_code == 409
    client.post(
        url + "/run", json={"confirmed": True, "version": 1, "policy": "reverse"}
    ).raise_for_status()
    a, b = TestClient(app).get(url).json()["versions"]
    assert a["total"] > b["total"] == 0
    assert client.get("/api/offers").json()[0]["name"] == "O'Brien"


def test_provider_errors_are_private(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("TURSO_DATABASE_URL", "https://example.turso.io")
    monkeypatch.setenv("TURSO_AUTH_TOKEN", "private-test")

    def fail(*args, **kwargs):
        raise httpx.ConnectError("private-test")

    monkeypatch.setattr(storage.httpx, "post", fail)
    response = TestClient(app).get("/api/offers")
    assert response.status_code == 503
    assert "private-test" not in response.text


def test_untrusted_origin():
    response = TestClient(app).options(
        "/api/offers",
        headers={
            "Origin": "https://untrusted.invalid",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert "access-control-allow-origin" not in response.headers
