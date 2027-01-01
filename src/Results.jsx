import React, { useEffect, useState } from "react";
import { money, Stats } from "./common";

const names = {
  item: "Add eligible item",
  excluded: "Add excluded item",
  order: "Place order",
  credit: "Check cashback",
  spend: "Spend cashback",
  return: "Return item",
  cancel: "Cancel order",
  close: "Close return window",
};
function Receipt({ journey }) {
  const rows = journey.rows;
  const [step, set] = useState(rows.length - 1),
    [playing, play] = useState(false);
  const row = rows[step],
    end = step === rows.length - 1;
  useEffect(() => {
    if (!playing) return;
    if (end) {
      play(false);
      return;
    }
    const timer = setTimeout(() => set(step + 1), 950);
    return () => clearTimeout(timer);
  }, [playing, step, end]);
  return (
    <div className="receipt">
      <small>
        Receipt replay · {step + 1} / {rows.length}
      </small>
      <h3>{journey.name}</h3>
      <div className="actions">
        <button
          className="soft"
          onClick={() => {
            play(false);
            set(0);
          }}
        >
          Restart
        </button>
        <button
          onClick={() => {
            if (end) set(0);
            play(!playing);
          }}
        >
          {playing ? "Pause" : "Play"}
        </button>
        <button
          className="soft"
          disabled={end}
          onClick={() => {
            play(false);
            set(step + 1);
          }}
        >
          Next
        </button>
      </div>
      <ol>
        {rows.slice(0, step + 1).map((x, i) => (
          <li className="line" key={i}>
            <span>
              {i + 1}. {names[x.action] || x.action}{" "}
              {x.amount ? money(x.amount) : ""}
            </span>
            <b>{x.entitled ? "Eligible" : "Ineligible"}</b>
          </li>
        ))}
      </ol>
      <hr />
      {Object.entries({
        "Order value": row.gross,
        "Net eligible spend": row.net,
        Granted: row.granted,
        Entitled: row.entitled,
        Refund: row.refund,
        Recovered: row.recovered,
      }).map(([k, v]) => (
        <div className="line" key={k}>
          {k}
          <b>{money(v)}</b>
        </div>
      ))}
      <h3 key={step} className={row.exposure ? "bad" : "good"}>
        Exposure {money(row.exposure)}
      </h3>
      <svg
        viewBox="0 0 300 40"
        role="img"
        aria-label={
          "Exposure per step " + rows.map((x) => money(x.exposure)).join(", ")
        }
      >
        <polyline
          points={rows
            .map((x, i) =>
              [
                4 + (i * 292) / (rows.length - 1),
                35 - (30 * x.exposure) / Math.max(1, journey.loss),
              ].join(","),
            )
            .join(" ")}
          fill="none"
          stroke="#a61e4d"
          strokeWidth="3"
        />
      </svg>
      <small>Exposure across all steps</small>
      {end && (
        <p>
          {row.exposure
            ? "The remaining eligible spend falls below the minimum, but the shopper keeps the reward."
            : "Retained cashback does not exceed entitlement."}
        </p>
      )}
    </div>
  );
}

export function Lab({ offer, index }) {
  const run = offer.versions[index];
  const [filter, change] = useState("All"),
    [selected, select] = useState(0);
  const cases = run.cases.filter(
    (x) => filter === "All" || (filter === "Leaking" ? x.loss : x.unusual),
  );
  const a = offer.advice;
  return (
    <>
      <small>
        {offer.name} / Version {index + 1}
      </small>
      <h1>Attack lab</h1>
      <div className="actions">
        <strong className={"verdict " + (run.leaks ? "bad" : "good")}>
          {run.leaks
            ? "COOKED"
            : "No leak found in " + run.cases.length + " journeys"}
        </strong>
        {index === offer.versions.length - 1 ? (
          <a className="btn" href="fix">
            Fix & retest →
          </a>
        ) : (
          <a href="lab">Open latest version →</a>
        )}
      </div>
      <p>
        {money(run.rules.reward)} on {money(run.rules.minimum)}+ ·{" "}
        {run.rules.category && `Excluded-item test label: ${run.rules.category} · `}
        Returns {run.rules.returns} ·
        Cancellation {run.rules.cancellation}
      </p>
      <Stats
        values={{
          Journeys: run.cases.length,
          Leaking: run.leaks,
          "Maximum leak": money(run.maximum),
          "Total simulated": money(run.total),
        }}
      />
      <div className="split items-start">
        <div className="panel">
          <h3>Customer journeys</h3>
          <div className="actions">
            {["All", "Leaking", "Unusual"].map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                className={filter === f ? "" : "soft"}
                onClick={() => {
                  change(f);
                  select(0);
                }}
              >
                {f}
              </button>
            ))}
          </div>
          <p>
            {run.cases[0].unusual === null
              ? "Not enough data for anomaly scoring."
              : "Unusual journeys stand out statistically. This alone does not indicate abuse."}
          </p>
          <div className="list">
            {cases.map((x, i) => (
              <button
                key={i}
                aria-pressed={selected === i}
                onClick={() => select(i)}
              >
                <span>
                  {x.name}
                  {x.unusual && (
                    <small className="block">Unusual journey</small>
                  )}
                </span>
                <b className={x.loss ? "bad" : "good"}>{money(x.loss)}</b>
              </button>
            ))}
          </div>
          {!cases.length && <p>No matching journeys.</p>}
          {a.source === "llm" && (
            <aside>
              <small>AI notes on original draft</small>
              <p>{a.explanation}</p>
              <p>{a.improvement}</p>
            </aside>
          )}
        </div>
        {cases[selected] && (
          <Receipt key={filter + selected} journey={cases[selected]} />
        )}
      </div>
    </>
  );
}

export function Fix({ offer, submit, busy }) {
  const run = offer.versions.at(-1),
    before = offer.versions.at(-2);
  const [policy, set] = useState("reverse");
  const [i, choose] = useState(0);
  const checks = run.cases.filter((x) => x.honest);
  const denied = checks.filter(
    (x) => x.rows.at(-1).granted < x.rows.at(-1).entitled,
  ).length;
  const delayed = checks.filter((x) =>
    x.rows.some((r) => r.action === "credit" && !r.granted),
  ).length;
  return (
    <>
      <small>
        {offer.name} / Version {offer.versions.length}
      </small>
      <h1>Fix & retest</h1>
      {run.fix && (
        <section className="panel bg-mint">
          <h3>
            {run.total < before.total
              ? "Leakage decreased"
              : run.total === before.total
                ? "Exposure unchanged"
                : "Exposure increased"}{" "}
            · {money(before.total)} → {money(run.total)}
          </h3>
          {run.rules.returns === "reverse" && (
            <p>
              Assumes ineligible cashback is fully recovered, including cashback
              already spent.
            </p>
          )}
          <p>
            {run.cases.length} identical journeys · Seed {run.seed}. Returns{" "}
            {before.rules.returns} → {run.rules.returns}. Cancellation{" "}
            {before.rules.cancellation} → {run.rules.cancellation}.
          </p>
          <label>
            Compare receipts
            <select value={i} onChange={(e) => choose(+e.target.value)}>
              {run.cases.map((x, j) => (
                <option key={j} value={j}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <div className="pair">
            {[before, run].map((v, j) => {
              const r = v.cases[i].rows.at(-1);
              return (
                <div className="receipt" key={j}>
                  <small>{j ? "After" : "Before"}</small>
                  <p>
                    Granted {money(r.granted)}
                    <br />
                    Recovered {money(r.recovered)}
                  </p>
                  <b>Leak {money(r.exposure)}</b>
                </div>
              );
            })}
          </div>
          <strong>Honest customer check · {checks.length} journeys</strong>
          <p>
            {denied} owed rewards missed · {delayed} rewards delayed
          </p>
          <a href="lab">Inspect new run →</a>
        </section>
      )}
      <div className="panel">
        <h3>
          {run.leaks ? "Recover the unearned reward" : "Compare another policy"}
        </h3>
        <p>
          Both returns and cancellations will use the selected policy. Current
          policies are {run.rules.returns} and {run.rules.cancellation}.
        </p>
        <label>
          <input
            type="radio"
            checked={policy === "reverse"}
            onChange={() => set("reverse")}
          />{" "}
          Reverse cashback when eligibility is lost
        </label>
        <p>
          Instant rewards, but customers must repay spent credits. Assumes full
          recovery.
        </p>
        <label>
          <input
            type="radio"
            checked={policy === "delay"}
            onChange={() => set("delay")}
          />{" "}
          Delay credit until the return window closes
        </label>
        <p>Avoids recovery. Eligible customers have to wait.</p>
        <button
          disabled={
            busy ||
            (run.rules.returns === policy && run.rules.cancellation === policy)
          }
          onClick={() =>
            submit({ confirmed: true, version: offer.versions.length, policy })
          }
        >
          Confirm new version & retest
        </button>
      </div>
    </>
  );
}
