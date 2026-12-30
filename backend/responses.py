"""Public receipt and history contracts."""

from typing import Literal

from pydantic import BaseModel

from .ledger import Candidate, Kind, Rule


class Health(BaseModel):
    api: bool
    database: bool
    model: str | None


class Interpretation(BaseModel):
    source: Literal["manual", "llm"]
    rules: Candidate
    questions: list[str]
    model: str | None
    latency_ms: int
    scenarios: list[Kind] = []
    explanation: str = ""
    improvement: str = ""


class Step(BaseModel):
    action: Literal[
        "item",
        "excluded",
        "order",
        "credit",
        "spend",
        "spend blocked",
        "return",
        "cancel",
        "close",
    ]
    amount: int
    gross: int
    net: int
    granted: int
    entitled: int
    refund: int
    recovered: int
    exposure: int


class Journey(BaseModel):
    name: str
    actions: list[tuple[str, int]]
    rows: list[Step]
    honest: bool
    unusual: bool | None
    loss: int


class Summary(BaseModel):
    total: int
    maximum: int
    leaks: int


class Version(Summary):
    seed: int
    rules: Rule
    fix: bool
    cases: list[Journey]


class Offer(BaseModel):
    id: int
    name: str
    description: str
    advice: Interpretation
    versions: list[Version]


class History(BaseModel):
    id: int
    name: str
    versions: list[Summary]
