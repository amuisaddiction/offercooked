from pathlib import Path

from backend.analysis import simulate
from backend.ledger import Rule, journeys

lines = [
    "# Cashback benchmark",
    "",
    "Eight planted policies and four controls. Each row uses the same baskets before and after reversal. Amounts in paise.",
    "",
    "Minimum | Reward | Return | Cancel | Exposure | Fixed",
    "---|---|---|---|---|---",
]
hits = alarms = resolved = 0
for i in range(12):
    a, b = (
        [("keep", "keep"), ("reverse", "keep"), ("keep", "reverse")][i % 3]
        if i < 8
        else ("reverse", "reverse")
    )
    rule = Rule(
        minimum=[99900, 20000, 50001, 100][i % 4],
        reward=10000 // (i + 1),
        category="",
        returns=a,
        cancellation=b,
    )
    cases = journeys(rule)
    loss = simulate(rule, cases)["total"]
    after = simulate(
        rule.model_copy(update={"returns": "reverse", "cancellation": "reverse"}), cases
    )["total"]
    hits += i < 8 and loss > 0
    alarms += i >= 8 and loss > 0
    resolved += loss > 0 and after == 0
    lines.append(f"{rule.minimum}|{rule.reward}|{a}|{b}|{loss}|{after}")
lines.append(
    f"\nDetected {hits}/8. False alarms {alarms}/4. Resolved {resolved}/8. Synthetic only, assuming full recovery even after spending."
)
Path("docs/EVALUATION.md").write_text("\n".join(lines), encoding="utf8")
print(lines[-1])
