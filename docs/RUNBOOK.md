# Operating the demo

The API binds to loopback by default. Keep it local. Anyone with access can read and change the shared database. No authentication, tenancy, rate limiting or security review is included.

## Calls

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | API, SQLite and discovered model |
| GET | /api/example | Fixed public illustration with returned and reverse booleans |
| POST | /api/offers | Save a draft. Set interpret to true for optional local extraction |
| GET | /api/offers | Summary of offers and all versions |
| GET | /api/offers/{key} | Original advice, versions and full runs |
| POST | /api/offers/{key}/run | Confirm rules or apply a policy and replay |

Send confirmed=true, version equal to current version count and either rules or policy (reverse or delay). A stale version returns 409. SQLite serializes writes. Rules and actions are stored together so a changed generator cannot alter the original replay. Reconfirming from review builds new baskets. Applying a fix reuses the preceding actions. The demo endpoint uses a fixed published rule and cannot run merchant input.

## Reading a receipt

Values are integer paise. Eligible spend excludes items outside the named category and returned items. One flat credit is earned at or above the inclusive threshold. Final entitlement is zero below it. Exposure equals max(0, credited − recovered − entitled). A spent credit still costs the merchant. Reversal assumes the merchant can recover the full credit independently of the gross refund, even from a spent wallet. Delay defers all grants until close. Timing matters to shoppers, so the comparison counts delayed and missed rewards separately on marked control journeys.

Totals sum synthetic journeys without frequency weighting. They are neither a forecast nor a safety guarantee. Product and category labels designate one eligible group, with synthetic included and excluded items. There is no catalog connection. One order per journey. Coupons, referrals, repeat redemption, multi-order stacking, percentage rewards and expiry are outside this release.

## Trust boundaries

LM Studio receives the description only on opt-in. The model can propose scenario families from a bounded list. Python builds the actions. AI selections can repeat template baskets and count as additional tests. Draft explanations may become stale after edits. Unsupported terms and omissions require manual review. Invalid output gets one retry then manual entry. Discovery does not guarantee generation support.

Pandas builds features for action count, returns, refund fraction, credit divided by net spend (one paise floor), cancellation and spend events. Isolation Forest uses seed 26 and contamination 0.1 per run. Fewer than 12 rows or three distinct feature vectors disables scoring. Labels depend on the synthetic sample and can change between policies. No training on live customers, fraud inference or effect on exposure.
