# Mica · AI video cost per usable shot

[How much did each usable clip actually cost? Try the batch review](https://chloehungdev.github.io/mica-video-cost-calculator/#actual-cost). Enter credits spent, takes generated and clips kept. For example, spending 600 credits on ten takes and keeping four means 150 credits per kept clip and a 40% keep rate. Zero usable clips is a valid result. The review works with your own figures from any single provider.

[Download the offline calculator](https://github.com/chloehungdev/mica-video-cost-calculator/archive/refs/heads/main.zip), unzip it, and open **index.html**. It runs locally without an account or API key.

Estimate how much you spend to deliver a finished AI video shot. The calculator lets you give each model its own paid take count. Results separate the first take from retakes, sort the models by estimated total cost and show the price per usable shot.

For four 6-second shots, Gen-4 Turbo at 5 credits per second costs $1.20 for one take per shot. Four takes per shot raise it to $4.80. Gen-4.5 at 12 credits per second and one take per shot costs $2.88. These are example take counts. Measure your own acceptance rate.

Prices use [Runway’s standard API pricing](https://docs.dev.runwayml.com/guides/pricing/), checked 28 November 2026. Credits and rates vary by provider and purchase channel. See the [Mica tool lab](https://mica-agent-lab.publicantelope5.chatgpt.site/) for related tools.

[Open the live calculator](https://chloehungdev.github.io/mica-video-cost-calculator/).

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

## Development

Edit the assumptions in video.mjs or the interface in template.html, then run `node build.mjs` to regenerate the standalone page. Run `node --test video.test.mjs` to verify the examples. No installation step is required.
