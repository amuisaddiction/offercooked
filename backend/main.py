import json
import os
import sqlite3
from contextlib import closing
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import Field

from . import ai, responses
from .analysis import simulate
from .ledger import Candidate, Rule, Strict, journeys, replay

load_dotenv()
app = FastAPI(title="OfferCooked")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


def db():
    conn = sqlite3.connect(
        os.getenv("DATABASE_URL", "sqlite:///./offercooked.db").removeprefix(
            "sqlite:///"
        )
    )
    conn.execute(
        "CREATE TABLE IF NOT EXISTS offers(id INTEGER PRIMARY KEY, body TEXT NOT NULL)"
    )
    return closing(conn)


@app.get("/api/health", response_model=responses.Health)
def health():
    try:
        with db() as c:
            c.execute("SELECT 1")
        ready = True
    except sqlite3.Error:
        ready = False
    return {"api": True, "database": ready, "model": ai.discover()}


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
    with db() as c, c:
        key = c.execute(
            "INSERT INTO offers(body) VALUES (?)", (json.dumps(body),)
        ).lastrowid
    return dict(id=key, **body)


@app.get("/api/offers", response_model=list[responses.History])
def history():
    with db() as c:
        result = []
        for key, raw in c.execute("SELECT id,body FROM offers ORDER BY id DESC"):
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


def read(c, key):
    row = c.execute("SELECT body FROM offers WHERE id=?", (key,)).fetchone()
    if not row:
        raise HTTPException(404, "Offer not found")
    return {**json.loads(row[0]), "id": key}


@app.get("/api/offers/{key}", response_model=responses.Offer)
def detail(key: int):
    with db() as c:
        return read(c, key)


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
    with db() as c, c:
        c.execute("BEGIN IMMEDIATE")
        body = read(c, key)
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
            dict(
                rules=rule.model_dump(), seed=26, fix=isinstance(request, Fix), **result
            )
        )
        c.execute("UPDATE offers SET body=? WHERE id=?", (json.dumps(body), key))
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
