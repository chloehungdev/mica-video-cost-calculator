# Mica · AI video cost per usable shot

[**Open the interactive video cost comparison →**](https://chloehungdev.github.io/mica-video-cost-calculator/)

**How much should I budget for one clip my client actually keeps?** Choose your input, clip length and audio needs. Compare eligible routes in dollars, then change the paid takes per finished shot to match your own production experience.

### How many usable clips will my Runway or Higgsfield plan cover?

[**Choose your subscription and check your remaining credits →**](https://chloehungdev.github.io/mica-video-cost-calculator/#subscriptions)

A Runway Standard balance of 625 credits covers 25 five-second Gen-4 Turbo attempts. Budget one retake per finished clip and you can plan for **12 finished clips**, with 25 credits left for one more attempt. Change the retake budget or enter the balance you actually have. On Higgsfield, use the price shown beside Generate for your exact settings. [Runway credit allowances](https://help.runwayml.com/hc/en-us/articles/15124877443219-How-do-credits-work) · [Runway Gen-4 rates](https://help.runwayml.com/hc/en-us/articles/37327109429011-Creating-with-Gen-4-Video) · [Higgsfield subscription terms](https://higgsfield.ai/pricing.md)

[See the retake budget table and Higgsfield example](guides/subscription-video-credits.md).

![Seedance 2.0 at 720p on Runway Dev. One six-second Standard take costs $1.80. Two Fast takes cost $2.88.](assets/seedance-retakes.svg)

### [Reproduce the Seedance example](https://chloehungdev.github.io/mica-video-cost-calculator/?example=seedance#compare)

Use one finished six-second shot at 720p. On Runway Dev, Seedance 2.0 Standard uses 30 credits per second and Fast uses 24. At $0.01 per API credit, one Standard take costs **$1.80** and one Fast take costs **$1.44**. If you pay for a second Fast take, the total becomes **$2.88**. These take counts are fictional. They illustrate the budget impact of retries and make no prediction about model quality. [Runway API rate card](https://docs.dev.runwayml.com/guides/pricing/)

**How to read the comparisons.** A route is a model purchased through a particular provider at the stated settings. Wallets, rate units and available durations can differ. Use the linked provider source for the underlying price. Enter the results of a real generation batch below the planner to measure your own cost per kept clip.

### Another worked example

**When does the cheaper video model cost more?** Say you need four usable six-second shots. On the example Runway API rates, here is what happens if the cheaper model needs more takes.

| Model | Cost of one 6s take | Paid takes per finished shot | Whole project |
|---|---:|---:|---:|
| Gen-4 Turbo | $0.30 | 4 | **$4.80** |
| Gen-4.5 | $0.72 | 1 | **$2.88** |

**[Run this exact comparison](https://chloehungdev.github.io/mica-video-cost-calculator/?example=retakes)** and change Turbo from four takes to two. Its total drops to **$2.40** and the ranking flips. The take counts are hypothetical. Use your own production records to make a buying decision.

[Review a completed batch](https://chloehungdev.github.io/mica-video-cost-calculator/#actual-cost) using your credits spent, takes generated and clips kept. Or [download the offline calculator](https://github.com/chloehungdev/mica-video-cost-calculator/archive/refs/heads/main.zip), unzip it and open **index.html**. No account or API key is required.

Prices use [Runway’s standard API pricing](https://docs.dev.runwayml.com/guides/pricing/), checked 28 November 2026. Credits and rates vary by provider and purchase channel. See the [Mica tool lab](https://mica-agent-lab.publicantelope5.chatgpt.site/) for related tools.

[Open the live calculator](https://chloehungdev.github.io/mica-video-cost-calculator/).

[A video generation failed. Where did the credits go?](guides/failed-video-generation-credits.md) Follow a charge through usage history and reproduce a 140-credit project that appears to spend 220.

## Did the right project files reach your editor?

[Find the wrong take in two folders with the same file count and size](guides/verify-editor-delivery.md). Download the fictional delivery, compare it, and check your result against the expected receipt.

[Try a sample delivery in Mica Project History](https://chloehungdev.github.io/mica-video-cost-calculator/project-history/?utm_source=github&utm_medium=readme). Compare approved files with a receiving folder, see what changed or went missing, and restore a saved version. The free tool runs locally in your browser. No account or API key.

## Where did my Runway API credits go?

[Open the usage report](https://chloehungdev.github.io/mica-video-cost-calculator/runway-usage.html) and load a Runway organization usage JSON response. It ranks models by credits and shows the daily totals. The example works without a file or an API key. Reporting is based on the daily model rows. Optional tag groupings can overlap, so they are excluded from the sum. [Runway reporting documentation](https://docs.dev.runwayml.com/usage/request-tags/).

## What if a rejected video take gets refunded?

Try these two fictional receipts in the [free take ledger](https://mica-agent-lab.publicantelope5.chatgpt.site/tools/video-take-ledger/). The [offline download](https://github.com/chloehungdev/mica-video-cost-calculator/archive/refs/heads/main.zip) includes both files in the **examples** folder.

1. Import **sample-takes.json**. Two takes cost 30 credits each. One was kept, so that usable clip cost 60 credits.
2. Import **sample-refund.json**. It updates the rejected take to a confirmed net charge of zero using the same request ID. The dashboard now shows 30 credits per kept clip. The keep rate is still one in two.
3. Save the merged log and reopen it for your next review. For real jobs, record refunds only when the provider confirms them. Use a separate wallet label per billing account.

For Runway API projects, tags can help reconcile credits across a billing period. Daily project totals alone cannot identify which particular take received a refund. [Runway request tags and usage reporting](https://docs.dev.runwayml.com/usage/request-tags/)

## How much should I charge for another video revision?

With $129.60 in costs, a 25% margin requires $172.80 in fees. A $116.27 quote plus a $50 extra leaves $6.53 to recover. [Try your own numbers in the free revision-fee calculator](https://chloehungdev.github.io/mica-video-cost-calculator/revision-fee.html). The figures are a worked example.

## How do I fix one word in a finished video?

[Change SALE to DEAL and check that TODAY stays intact](guides/replace-one-word-in-video.md). Download the original and exported MP4s to compare the same shot.

## Development

Edit the assumptions in video.mjs or the interface in template.html, then run `node build.mjs` to regenerate the standalone page. Run `node --test *.test.mjs` to verify the examples. No installation step is required.

## Check a shot before submission

[**Use Shot Preflight in Chrome**](https://chloehungdev.github.io/mica-video-cost-calculator/preflight/chrome/). Set a credit cap and required frame shape without writing code. See the intercepted Higgsfield and Runway workflows before installing.

The experimental, free [shot preflight CLI](preflight/) runs offline with Node.js. Feed it an approved aspect ratio, per-take credit limit, wallet name and quoted request. An adapter can use its exit code to block a mismatched shot before submitting it. The example works without an API key.
