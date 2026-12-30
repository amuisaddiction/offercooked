import json
import os
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import Field

from . import ai, responses
from .analysis import simulate
from .ledger import Candidate, Rule, Strict, journeys, replay
from .storage import StorageError, production, query

load_dotenv()
app = FastAPI(title="OfferCooked")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        x.strip().rstrip("/")
        for x in os.getenv(
            "CORS_ORIGINS", "" if production() else "http://localhost:5173"
        ).split(",")
        if x.strip() and x.strip() != "*"
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(StorageError)
def unavailable(request, exc):
    return JSONResponse(
        {"detail": "Storage unavailable. Check history before retrying a save."},
        status_code=503,
    )


@app.exception_handler(Exception)
def unexpected(request, exc):
    return JSONResponse({"detail": "Unexpected server error."}, status_code=500)


@app.get("/api/live")
def live():
    return {"api": True}


@app.get("/api/ready")
def ready():
    query("SELECT id FROM offers LIMIT 1")
    return {"database": True}


@app.get("/api/health", response_model=responses.Health)
def health():
    try:
        ready()
        available = True
    except StorageError:
        available = False
    return {"api": True, "database": available, "model": ai.discover()}


class Draft(Strict):
    name: str = Field(min_length=1, max_length=100, pattern=r"\S")
    description: str = Field(max_length=3000)
    interpret: bool = False
    rules: Candidate = Field(default_factory=Candidate)


@app.post("/api/offers", response_model=responses.Offer)
def create(draft: Draft):
    advice = (
        ai.interpret(draft.description)
        if draft.interpret
        else {
            "source": "manual",
            "model": None,
            "latency_ms": 0,
            "rules": draft.rules.model_dump(),
            "questions": [],
        }
    )
    body = {
        "name": draft.name,
        "description": draft.description,
        "advice": advice,
        "versions": [],
    }
    key = query("INSERT INTO offers(body) VALUES (?) RETURNING id", json.dumps(body))[
        0
    ][0]
    return dict(id=key, **body)


@app.get("/api/offers", response_model=list[responses.History])
def history():
    result = []
    for key, raw in query("SELECT id,body FROM offers ORDER BY id DESC"):
        body = json.loads(raw)
        result.append(
            {
                "id": key,
                "name": body["name"],
                "versions": [
                    {
                        "total": v["total"],
                        "leaks": v["leaks"],
                        "maximum": v["maximum"],
                    }
                    for v in body["versions"]
                ],
            }
        )
    return result


def read(key):
    rows = query("SELECT body FROM offers WHERE id=?", key)
    if not rows:
        raise HTTPException(404, "Offer not found")
    return {**json.loads(rows[0][0]), "id": key}


@app.get("/api/offers/{key}", response_model=responses.Offer)
def detail(key: int):
    return read(key)


class Confirmation(Strict):
    confirmed: Literal[True]
    version: int = Field(ge=0)
    rules: Rule


class Fix(Strict):
    confirmed: Literal[True]
    version: int = Field(ge=1)
    policy: Literal["reverse", "delay"]


@app.post("/api/offers/{key}/run", response_model=responses.Offer)
def run(key: int, request: Confirmation | Fix):
    body = read(key)
    versions = body["versions"]
    if request.version != len(versions):
        raise HTTPException(409, "Version changed. Reload to review it.")
    if isinstance(request, Fix):
        prev = versions[-1]
        rule = Rule(
            **{
                **prev["rules"],
                "returns": request.policy,
                "cancellation": request.policy,
            }
        )
        cases = [
            {k: x[k] for k in ("name", "actions", "honest")} for x in prev["cases"]
        ]
    else:
        rule = request.rules
        cases = journeys(rule, body["advice"].get("scenarios", []))
    if (
        "delay" in (rule.returns, rule.cancellation)
    ) and rule.returns != rule.cancellation:
        raise HTTPException(422, "Delayed credit must apply to both policies.")
    result = simulate(rule, cases)
    versions.append(
        dict(rules=rule.model_dump(), seed=26, fix=isinstance(request, Fix), **result)
    )
    # A single conditional write prevents simultaneous retests from overwriting a version.
    saved = query(
        "UPDATE offers SET body=? WHERE id=? AND json_array_length(body, '$.versions')=? RETURNING id",
        json.dumps(body),
        key,
        request.version,
    )
    if not saved:
        raise HTTPException(409, "Version changed. Reload to review it.")
    return body


@app.get("/api/example", response_model=responses.Step)
def example(returned: bool = True, reverse: bool = False):
    rule = Rule(
        minimum=99900,
        reward=10000,
        category="",
        returns="reverse" if reverse else "keep",
        cancellation="keep",
    )
    actions = journeys(rule)[0]["actions"]
    return replay(rule, [a for a in actions if returned or a[0] != "return"])[-1]
