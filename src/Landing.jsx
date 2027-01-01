import React, { useState, useEffect } from "react";
import { api, money } from "./common";

function Artwork() {
  return (
    <div className="art" aria-hidden="true">
      <svg
        viewBox="0 0 520 460"
        fill="none"
        stroke="#392347"
        strokeWidth="3"
        strokeLinejoin="round"
      >
        <ellipse
          cx="260"
          cy="414"
          rx="171"
          ry="14"
          fill="#e9d8de"
          stroke="none"
        />
        <g className="float">
          <g transform="rotate(-11 244 207)">
            <path
              id="ticket"
              d="M65 87H425Q445 87 445 107V161a20 20 0 0 0 0 40V255Q445 275 425 275H65Q45 275 45 255V201a20 20 0 0 0 0-40V107Q45 87 65 87Z"
              fill="#835db1"
              transform="translate(0 10)"
            />
            <use
              href="#ticket"
              transform="translate(0 -10)"
              style={{ fill: "#d9ccf5" }}
            />
            <path
              d="M65 87H425Q445 87 445 107V161a20 20 0 0 0 0 40V255Q445 275 425 275H65Q45 275 45 255V201a20 20 0 0 0 0-40V107Q45 87 65 87Z"
              fill="#d9ccf5"
            />
            <path d="M343 89V274" strokeDasharray="8 7" />
            <g stroke="none" fill="#352046">
              <text x="90" y="132" fontWeight="800" letterSpacing="4">
                CASHBACK
              </text>
              <text
                x="85"
                y="215"
                fontFamily="Fraunces Variable"
                fontWeight="700"
                fontSize="93"
              >
                ₹100
              </text>
              <text x="95" y="249" fontWeight="700" fontSize="18">
                ₹999+ spend
              </text>
            </g>
            {Array.from({ length: 19 }, (_, i) => (
              <path
                key={i}
                d={"M367 " + (119 + i * 7) + "h47"}
                strokeWidth={(i % 3) + 2}
              />
            ))}
          </g>
        </g>
        <g transform="translate(36 34) rotate(9 345 315)">
          <g className="paper">
            <path
              d="M219 211H461V393l-11 -9 -11 9 -11 -9 -11 9 -11 -9 -11 9 -11 -9 -11 9 -11 -9 -11 9 -11 -9 -11 9 -11 -9 -11 9 -11 -9 -11 9 -11 -9 -11 9 -11 -9 -11 9 -11 -9 -11 9Z"
              fill="#fffdf9"
            />
            <path d="M308 198h65v26h-65Z" fill="#f9cbdd" stroke="none" />
            <g stroke="none" fill="#392347" fontSize="16" fontWeight="700">
              <text x="240" y="259">
                Order total
              </text>
              <text x="385" y="259">
                ₹999
              </text>
              <text x="240" y="290">
                Returned
              </text>
              <text x="375" y="290">
                −₹300
              </text>
              <path stroke="#947f98" strokeDasharray="5 4" d="M240 306h200" />
              <g fill="#a61e4d" className="stamp">
                <text x="240" y="343">
                  Cashback kept
                </text>
                <text x="375" y="344" fontSize="23">
                  ₹100
                </text>
              </g>
            </g>
          </g>
        </g>
        <g className="coin">
          <circle cx="117" cy="339" r="51" fill="#ec984d" />
          <circle cx="111" cy="333" r="50" fill="#ffda81" />
          <circle cx="111" cy="333" r="39" stroke="#c07b39" />
          <text
            x="93"
            y="353"
            fontSize="56"
            stroke="none"
            fill="#432649"
            fontWeight="800"
          >
            ₹
          </text>
        </g>
        <path
          fill="#c9efdd"
          d="M61 31Q61 64 29 65Q61 66 61 99Q62 66 94 65Q62 64 61 31Z"
        />
        <path
          fill="#ffb5cb"
          d="M473 106Q473 135 446 136Q473 137 473 166Q474 137 502 136Q474 135 473 106Z"
        />
        <path d="M162 389h30m-15 -15v30M285 19v22m-11 -11h22" />
      </svg>
    </div>
  );
}

function Example() {
  const [returned, setReturn] = useState(true),
    [reverse, setReverse] = useState(false),
    [row, set] = useState(null);
  useEffect(() => {
    let live = true;
    set(null);
    api("example?returned=" + returned + "&reverse=" + reverse)
      .then((x) => live && set(x))
      .catch(() => live && set(false));
    return () => {
      live = false;
    };
  }, [returned, reverse]);
  return (
    <section id="example" className="panel split bg-lavender">
      <div>
        <small>01 / Interactive lab preview · Demo data</small>
        <h2>Where did the ₹100 go?</h2>
        <p>
          A shopper buys a ₹699 shirt and a ₹300 cap. At ₹999, the order earns
          cashback.
        </p>
        <label>
          <input
            type="checkbox"
            checked={returned}
            onChange={() => setReturn(!returned)}
          />{" "}
          Return the ₹300 cap
        </label>
        <label>
          <input
            type="checkbox"
            checked={reverse}
            onChange={() => setReverse(!reverse)}
          />{" "}
          Reverse ineligible cashback
        </label>
      </div>
      <div className="receipt" aria-live="polite">
        <small>Order 001 · Demo data</small>
        {row ? (
          <>
            {Object.entries({
              "Original order": row.gross,
              Refund: row.refund,
              "Eligible spend": row.net,
              "Cashback kept": row.granted - row.recovered,
            }).map(([k, v]) => (
              <div className="line" key={k}>
                {k}
                <b>{money(v)}</b>
              </div>
            ))}
            <strong className={row.exposure ? "bad" : "good"}>
              Simulated leakage {money(row.exposure)}
            </strong>
          </>
        ) : row === false ? (
          "Ledger offline. Start the API to try this example."
        ) : (
          "Calculating…"
        )}
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <>
      <section className="split hero">
        <div>
          <small className="pill">✦ &nbsp; Promotion stress testing</small>
          <h1>
            Break your offers <em>before</em> customers do.
          </h1>
          <p>
            Catch cashback loopholes before launch. Replay a shopper’s steps,
            see the cost and test a fix.
          </p>
          <div className="actions">
            <a className="btn" href="/studio">
              Start testing your offer &nbsp; ↗
            </a>
            <a href="#how">See how it works ↓</a>
          </div>
        </div>
        <Artwork />
      </section>
      <Example />
      <section id="how">
        <small>02 / How it works</small>
        <h2>From fine print to proof.</h2>
        <div className="steps">
          {["Write", "Confirm", "Attack", "Fix", "Retest"].map((s, i) => (
            <b key={s}>
              <i>{i + 1}</i>
              {s}
            </b>
          ))}
        </div>
        <div className="split">
          <article className="panel bg-peach">
            <h3>Optional AI for local use</h3>
            <p>
              When you run OfferCooked locally with LM Studio, AI can suggest
              rules and flag missing terms. The hosted demo uses manual entry.
            </p>
          </article>
          <article className="panel bg-mint">
            <h3>Python checks the receipt</h3>
            <p>
              Every refund and reward is counted in paise. Compare fixes on
              identical orders and check who might have to wait.
            </p>
          </article>
        </div>
      </section>
      <section className="split">
        <h2>
          Protect your margin.
          <br />
          <em>Keep the perk.</em>
        </h2>
        <div>
          <p>
            A cap comes back. A whole order gets cancelled. A reward gets spent
            before the refund. See which journeys leave you paying twice.
          </p>
          <a className="btn" href="/studio">
            Test a promotion →
          </a>
        </div>
      </section>
    </>
  );
}
