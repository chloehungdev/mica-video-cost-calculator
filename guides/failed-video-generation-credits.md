# A video generation failed. Where did the credits go?

Mica field note · November 28, 2026

Two creators reported missing footage and fewer Higgsfield credits. Their posts establish the experience. Neither includes a transaction ledger that establishes a missing refund. Here is how to distinguish a charge, a reversal, and a reporting mismatch before buying another batch. [October report](https://www.reddit.com/r/GenAI4all/comments/1xciywn/higgsfield_generations_not_appearing_but_credits/) · [November report](https://www.reddit.com/r/GenAI4all/comments/1xmx5qd/constant_failed_generations_problem/)

## For a Higgsfield generation

1. Open **Manage Account → Usage**. Find the deduction around the failed attempt. Record the time and time zone, model, number of outputs, source (website or connected tool), and credits. Record the job ID if one is visible.
2. Find any corresponding credit return. Check for a renewal or another generation in the same window. Batch size and source matter. A request through a connected agent can spend credits even when the same model qualifies for unlimited use on the website.
3. If the return is missing, send Support the generation status and the two relevant history views, with unrelated account details cropped. A balance screenshot by itself cannot identify which job changed it. [Higgsfield’s credit guide](https://higgsfield.ai/creator-hub/help-center/credits/what-uses-my-credits) · [Support](https://higgsfield.ai/contact)

Copyable support note: “At [time, zone] my [website/API/agent] request for [model, output count] showed [status]. Usage shows [debit] and [matching return or no identifiable return] as of [time]. Job ID [if present]. Can you match this request to the ledger and confirm the net charge?”

## For a Runway API project

Use the project's usage report for the UTC day of the attempt. For November 20 alone, set `startDate` to `2026-11-20` and `beforeDate` to `2026-11-21`. Allow for the documented hourly update. Compare the same project and reporting window. Web workspace usage has a separate export. The standard API total groups by day and model, so proving a particular job needs additional evidence. [Runway reporting semantics](https://docs.dev.runwayml.com/usage/request-tags/) · [Mica’s local report reader](https://chloehungdev.github.io/mica-video-cost-calculator/runway-usage.html)

### Why a 140-credit project can appear to spend 220

Here is a synthetic ledger you can reproduce by hand. Assume each reversal retains the original tags.

| Event | Tags | Credits spent, net |
|---|---|---:|
| Generation A | team:A, campaign:launch | 120 |
| Generation B | team:B | 60 |
| Reversal for A | team:A, campaign:launch | −40 |

Project spend is **140**. With Runway's `groupBy: "tag"` semantics, the three buckets are 80, 60 and 80. Adding them produces **220** because the first generation and reversal belong to two buckets. For a team allocation, use `groupBy: "tag:team"`, include the untagged bucket if present, and compare against the totals for the same filtered requests. An unexplained difference is a reason to inspect the export. It is insufficient evidence of a vendor overcharge. [Runway request tags](https://docs.dev.runwayml.com/usage/request-tags/)

If you have a counterexample, a redacted three-row reproduction in a GitHub issue is enough. Use invented project names and omit API keys, customer prompts and private invoices.
