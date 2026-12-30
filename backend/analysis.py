import pandas as pd
from sklearn.ensemble import IsolationForest

from .ledger import replay


def flags(features):
    frame = pd.DataFrame(features)
    if len(frame) < 12 or len(frame.drop_duplicates()) < 3:
        return [None] * len(frame)
    return (
        IsolationForest(random_state=26, contamination=0.1).fit_predict(frame) == -1
    ).tolist()


def simulate(rule, cases):
    results, features = [], []
    for case in cases:
        rows = replay(rule, case["actions"])
        last = rows[-1]
        ops = [row["action"] for row in rows]
        features.append(
            [
                len(rows),
                ops.count("return"),
                last["refund"] / last["gross"],
                last["granted"] / max(1, last["net"]),
                ops.count("cancel"),
                ops.count("spend"),
            ]
        )
        results.append(dict(**case, rows=rows, loss=last["exposure"]))
    for case, unusual in zip(results, flags(features)):
        case["unusual"] = unusual
    return {
        "cases": results,
        "total": sum(x["loss"] for x in results),
        "maximum": max(x["loss"] for x in results),
        "leaks": sum(bool(x["loss"]) for x in results),
    }
