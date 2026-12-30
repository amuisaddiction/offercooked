"""One order per journey. All values in paise."""

from random import Random
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class Candidate(Strict):
    minimum: int | None = Field(None, ge=1, le=10**10)
    reward: int | None = Field(None, ge=1, le=10**10)
    category: str | None = Field(None, max_length=80)
    returns: Literal["keep", "reverse", "delay"] | None = None
    cancellation: Literal["keep", "reverse", "delay"] | None = None


class Rule(Candidate):
    minimum: int = Field(ge=1, le=10**10)
    reward: int = Field(ge=1, le=10**10)
    category: str = Field(max_length=80)
    returns: Literal["keep", "reverse", "delay"]
    cancellation: Literal["keep", "reverse", "delay"]


Kind = Literal["purchase", "partial", "full", "cancel", "spent", "mixed"]


def journeys(rule, suggestions=()):
    m = rule.minimum
    part = min(30000, max(1, (m + 2) // 3))
    cases = []

    def add(name, kind, total, amount=0, honest=False):
        actions = []
        if kind == "mixed":
            actions.append(("excluded", amount))
            total -= amount
        if kind in ("partial", "spent"):
            if not 0 < amount < total:
                return
            actions.append(("item", total - amount))
            total = amount
        actions.extend([("item", total), ("order", 0)])
        if sum(v for k, v in actions if k == "item") >= m:
            actions.append(("credit", 0))
            if kind == "spent":
                actions.append(("spend", 0))
        if kind in ("partial", "full", "spent", "cancel"):
            actions.append(("cancel" if kind == "cancel" else "return", total))
        actions.append(("close", 0))
        cases.append({"name": name, "actions": actions, "honest": honest})

    def template(kind, prefix=""):
        add(
            prefix
            + {
                "partial": "Partial return",
                "full": "Full return",
                "cancel": "Cancellation",
                "spent": "Spend then return",
                "purchase": "Exact minimum",
                "mixed": "Excluded item",
            }[kind],
            kind,
            m,
            part if kind in ("partial", "spent", "mixed") else 0,
            kind == "purchase",
        )

    for k in ["partial", "purchase", "cancel", "full", "spent"]:
        template(k)
    if rule.category and m > part:
        template("mixed")
    for diff in (-100, -1, 1, 100):
        if m + diff > 0:
            add(f"Boundary {diff:+} paise", "purchase", m + diff, honest=True)
    add("Still eligible after return", "partial", m + part, part, True)
    rng = Random(26)
    for i in range(16):
        total = m + rng.randrange(m + 1)
        if total > 1:
            add(f"Basket {i + 1:02}", "partial", total, rng.randrange(1, total))
    for k in dict.fromkeys(suggestions):
        if k != "mixed" or (rule.category and m > part):
            template(k, "AI selection · ")
    return cases


def replay(rule, actions):
    items = []
    excluded = gross = net = granted = refund = recovered = 0
    ordered = credited = spent = closed = False
    rows = []
    hold = "delay" in (rule.returns, rule.cancellation)
    for op, value in actions:
        if closed or type(value) is not int or value < 0:
            raise ValueError("Invalid action")
        if op in ("item", "excluded") and not ordered and value:
            gross += value
            if op == "item":
                items.append(value)
                net += value
            else:
                excluded += value
        elif op == "order" and gross and not ordered and not value:
            ordered = True
        elif (
            op == "credit"
            and ordered
            and not credited
            and not refund
            and net >= rule.minimum
            and not value
        ):
            credited = True
            granted = 0 if hold else rule.reward
        elif op == "spend" and credited and not spent and not refund and not value:
            spent = True
            if hold:
                op = "spend blocked"
        elif (
            op in ("return", "cancel")
            and ordered
            and value
            and (credited or net < rule.minimum)
        ):
            if op == "cancel":
                if refund or value != gross:
                    raise ValueError("Cancellation must cover whole order")
                items.clear()
                net = 0
            else:
                items.remove(value)
                net -= value
            refund += value
            policy = rule.returns if op == "return" else rule.cancellation
            if policy == "reverse" and net < rule.minimum:
                recovered = granted
        elif (
            op == "close" and ordered and not value and (credited or net < rule.minimum)
        ):
            closed = True
            if hold and net >= rule.minimum:
                granted = rule.reward
        else:
            raise ValueError("Invalid transition")
        entitled = rule.reward if ordered and net >= rule.minimum else 0
        rows.append(
            {
                "action": op,
                "amount": value,
                "gross": gross,
                "net": net,
                "granted": granted,
                "entitled": entitled,
                "refund": refund,
                "recovered": recovered,
                "exposure": max(0, granted - recovered - entitled),
            }
        )
    if not closed:
        raise ValueError("Incomplete order")
    return rows
