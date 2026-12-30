import React from "react";
export const money = (n) =>
  "₹" +
  Math.floor(n / 100).toLocaleString("en-IN") +
  (n % 100 ? "." + String(n % 100).padStart(2, "0") : "");
const origin = (import.meta.env.VITE_API_ORIGIN || "").trim().replace(/\/+$/, "");
export async function api(path, data) {
  const res = await fetch(
    origin + "/api/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const body = await res.json().catch(() => null);
  if (!res.ok || !body)
    throw Error(
      typeof body?.detail === "string"
        ? body.detail
        : body?.detail?.[0]?.msg ||
            "Could not reach the API. Check the server and retry.",
    );
  return body;
}
export function Stats({ values }) {
  return (
    <div className="stats">
      {Object.entries(values).map(([key, value]) => (
        <div key={key}>
          <small>{key}</small>
          <h3>{value}</h3>
        </div>
      ))}
    </div>
  );
}
export const demo = {
  name: "Demo data · Weekend cashback",
  description:
    "Spend ₹999 or more and get ₹100 cashback. Keep the reward after returns or cancellations.",
  rules: {
    minimum: 99900,
    reward: 10000,
    category: "",
    returns: "keep",
    cancellation: "keep",
  },
};
