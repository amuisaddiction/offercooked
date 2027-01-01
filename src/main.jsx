import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
import Landing from "./Landing";
import { api, Stats, money, demo } from "./common";
import { Lab, Fix } from "./Results";

const path = location.pathname;
const match = path.match(/^\/studio\/(\d+)\/(review|lab|fix)$/);
const id = match?.[1],
  page = match?.[2];
const link = (id, p) => "/studio/" + id + "/" + p;
const paise = (s) => {
  const [a, b = ""] = s.split(".");
  return Number(a) * 100 + Number(b.padEnd(2, "0"));
};
const policies = {
  keep: "Keep cashback",
  reverse: "Recover ineligible cashback",
  delay: "Hold until window closes",
};

function Editor({ offer, submit, busy }) {
  const review = !!offer,
    advice = offer?.advice;
  const [ai, setAI] = useState(false),
    [health, setHealth] = useState();
  useEffect(() => {
    if (!review)
      api("health")
        .then(setHealth)
        .catch(() => setHealth(null));
  }, []);
  const [name, setName] = useState(offer?.name || ""),
    [description, setDesc] = useState(offer?.description || "");
  const initial = offer?.versions.at(-1)?.rules || advice?.rules || {};
  const [rules, set] = useState({
    ...initial,
    ...Object.fromEntries(
      ["minimum", "reward"].map((k) => [
        k,
        initial[k] ? String(initial[k] / 100) : "",
      ]),
    ),
  });
  const field = (k) => ({
    value: rules[k] ?? "",
    onChange: (e) => set({ ...rules, [k]: e.target.value }),
  });
  const known = ["minimum", "reward"].every(
    (k) =>
      /^\d{1,9}(\.\d{1,2})?$/.test(rules[k]) &&
      paise(rules[k]) > 0 &&
      paise(rules[k]) <= 1e10,
  );
  const mismatch =
    (rules.returns === "delay") !== (rules.cancellation === "delay");
  function save(e) {
    e.preventDefault();
    const values = {
      ...rules,
      minimum: paise(rules.minimum),
      reward: paise(rules.reward),
      category: rules.category?.trim() || "",
    };
    submit(
      review
        ? { confirmed: true, version: offer.versions.length, rules: values }
        : { name, description, interpret: ai, rules: ai ? {} : values },
    );
  }
  return (
    <>
      <h1>{review ? "Check the fine print." : "Create a cashback offer."}</h1>
      <form onSubmit={save} className="split items-start">
        <fieldset disabled={busy} className="panel min-w-0">
          {!review ? (
            <>
              <div className="actions">
                <button
                  type="button"
                  className="soft"
                  onClick={() => submit(demo)}
                >
                  Load demo offer
                </button>
                <small>
                  {health === undefined
                    ? "Checking AI…"
                    : health?.model
                      ? "Local model available"
                      : health === null
                        ? "API unavailable"
                        : "AI offline · Manual mode"}
                </small>
              </div>
              <label>
                Offer name
                <input
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Weekend rewards"
                />
              </label>
              <label>
                Offer description
                <textarea
                  required={ai}
                  maxLength={3000}
                  value={description}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Spend ₹999 and get ₹100 back…"
                />
              </label>
              {health?.model && (
                <label>
                  <input
                    type="checkbox"
                    checked={ai}
                    onChange={() => setAI(!ai)}
                  />{" "}
                  Interpret with {health.model}
                </label>
              )}
            </>
          ) : (
            <>
              <small>
                {advice.source === "llm"
                  ? "AI draft · " + advice.model
                  : "Manual rules"}
              </small>
              <h3>{name}</h3>
              <p>{description}</p>
              {advice.questions.map((q, i) => (
                <p className="bad" key={i}>
                  {q}
                </p>
              ))}
            </>
          )}
          {!ai && (
            <>
              <div className="pair">
                {["minimum", "reward"].map((k, i) => (
                  <label key={k}>
                    {i ? "Cashback" : "Minimum spend"} (₹)
                    <input
                      inputMode="decimal"
                      placeholder={i ? "100" : "999"}
                      required
                      {...field(k)}
                    />
                  </label>
                ))}
              </div>
              <label>
                Excluded-item test label (optional)
                <input
                  maxLength={80}
                  placeholder="e.g. Gift card"
                  {...field("category")}
                />
              </label>
              {["returns", "cancellation"].map((k, i) => (
                <label key={k}>
                  {i ? "After cancellation" : "After partial or full returns"}
                  <select required {...field(k)}>
                    <option value="">Choose a policy</option>
                    {Object.entries(policies).map(([v, t]) => (
                      <option key={v} value={v}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              {mismatch && (
                <p className="bad">
                  Choose hold for both policies to delay credit.
                </p>
              )}
              {!known && (
                <p>
                  Enter positive amounts up to ₹10 crore with at most two
                  decimal places.
                </p>
              )}
            </>
          )}
          <button
            disabled={
              busy ||
              (!ai &&
                (!known || mismatch || !rules.returns || !rules.cancellation))
            }
          >
            {review
              ? "Confirm rules & run lab"
              : ai
                ? "Interpret & review"
                : "Review rules"}{" "}
            →
          </button>
        </fieldset>
        <aside className="panel bg-lavender ticket">
          <small>Offer ticket / Draft</small>
          <h2>{name || "Your promotion"}</h2>
          {!ai && known ? (
            <>
              <h3>{money(paise(rules.reward))} cashback</h3>
              <p>
                Spend at least {money(paise(rules.minimum))}.
                {rules.category?.trim() &&
                  " Excluded-item test label: " + rules.category.trim()}
              </p>
            </>
          ) : (
            <p>Review the amounts before testing.</p>
          )}
          <hr />
          <p>
            Only the final eligible spend counts. A full cancellation earns
            nothing.
          </p>
          {!ai && [rules.returns, rules.cancellation].includes("keep") && (
            <strong className="bad">
              Check whether a shopper can keep a reward after losing
              eligibility.
            </strong>
          )}
          {review && (
            <p>
              Check all fields before confirming. Confirmation saves a new version.
            </p>
          )}
        </aside>
      </form>
    </>
  );
}

function History({ offers }) {
  const runs = offers.flatMap((o) => o.versions.slice(-1));
  return (
    <>
      <small>Merchant dashboard</small>
      <h1>Offer history</h1>
      <Stats
        values={{
          Offers: offers.length,
          Tested: runs.length,
          "With leaks": runs.filter((r) => r.leaks).length,
          "Max single leak": money(Math.max(0, ...runs.map((r) => r.maximum))),
        }}
      />
      {!offers.length && <p>No offers yet. Start with a cashback rule.</p>}
      {offers.map((o) => (
        <article className="panel mb-4" key={o.id}>
          <h3>
            <a href={link(o.id, o.versions.length ? "lab" : "review")}>
              {o.name} ↗
            </a>
          </h3>
          {!o.versions.length
            ? "Draft · Awaiting confirmation"
            : o.versions.map((v, i) => (
                <a
                  key={i}
                  className="line"
                  href={link(o.id, "lab") + "?v=" + i}
                >
                  Version {i + 1} ·{" "}
                  {v.leaks ? v.leaks + " leaks" : "No leak found"}{" "}
                  <b>{money(v.total)} simulated →</b>
                </a>
              ))}
        </article>
      ))}
      <a className="btn" href="/studio">
        New offer +
      </a>
    </>
  );
}

function App() {
  const [data, set] = useState(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    if (id || path === "/history")
      api(id ? "offers/" + id : "offers")
        .then(set)
        .catch((e) => fail(e.message));
  }, []);
  async function submit(body) {
    if (busy) return;
    wait(true);
    fail("");
    try {
      const x = await api(id ? "offers/" + id + "/run" : "offers", body);
      location.assign(link(x.id, !id ? "review" : body.policy ? "fix" : "lab"));
    } catch (e) {
      fail(e.message);
      wait(false);
    }
  }
  const latest = data?.versions?.length;
  const index = Number(
    new URLSearchParams(location.search).get("v") ?? latest - 1,
  );
  const props = { offer: data, submit, busy, index };
  return (
    <>
      <header>
        <nav>
          <a className="brand" href="/">
            <span>✳</span> OfferCooked
          </a>
          <a href="/history">History</a>
          <a className="btn" href="/studio">
            New offer +
          </a>
        </nav>
      </header>
      <main>
        {import.meta.env.PROD && location.hostname !== "localhost" && location.hostname !== "127.0.0.1" && (
          <p role="note">Public demo. Everyone can view and change saved offers. Use sample data only.</p>
        )}
        {error && (
          <div role="alert" className="panel bad">
            {error} <a href={location.href}>Reload</a>
          </div>
        )}
        {busy && (
          <p role="status" className="busy">
            {id ? "Replaying orders…" : "Saving draft…"}
          </p>
        )}
        {path === "/" ? (
          <Landing />
        ) : path === "/studio" ? (
          <Editor {...props} />
        ) : id || path === "/history" ? (
          data ? (
            !id ? (
              <History offers={data} />
            ) : (
              <>
                <div className="crumb">
                  {["review", "lab", "fix"].map((k, i) =>
                    i && !latest ? (
                      <span key={k}>{k} · Locked</span>
                    ) : (
                      <a
                        key={k}
                        aria-current={page === k ? "step" : undefined}
                        href={link(id, k)}
                      >
                        {i + 1} · {k}
                      </a>
                    ),
                  )}
                </div>
                {page === "review" ? (
                  <Editor {...props} />
                ) : !latest ? (
                  <a href={link(id, "review")}>Confirm rules first →</a>
                ) : page === "fix" ? (
                  <Fix {...props} />
                ) : data.versions[index] ? (
                  <Lab {...props} />
                ) : (
                  <p>Version unavailable.</p>
                )}
              </>
            )
          ) : (
            !error && <p role="status">Opening studio…</p>
          )
        ) : (
          <h1>
            404 · <a href="/">Back home</a>
          </h1>
        )}
      </main>
      <footer>
        OfferCooked · Simulated exposure only{" "}
        <a href="/history">Offer history ↗</a>
      </footer>
    </>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
