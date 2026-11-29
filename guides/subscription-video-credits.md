# How many clips can I make with 625 Runway credits?

On Runway Standard, a full 625-credit balance buys **25 five-second Gen-4 Turbo generations** at 5 credits per second. What you can deliver depends on how many attempts each finished shot needs. [Runway credit allowances](https://help.runwayml.com/hc/en-us/articles/15124877443219-How-do-credits-work) · [Gen-4 and Gen-4 Turbo rates](https://help.runwayml.com/hc/en-us/articles/37327109429011-Creating-with-Gen-4-Video)

| Budget per finished clip | Credits per finished clip | Whole clips you can budget for | Credits left |
|---|---:|---:|---:|
| First take only | 25 | 25 | 0 |
| First take + one retake | 50 | 12 | 25 |
| First take + two retakes | 75 | 8 | 25 |

[Try your balance and retake count in the subscription planner](https://chloehungdev.github.io/mica-video-cost-calculator/#subscriptions). Enter your remaining balance if you have already spent credits. For a conservative retake budget, divide billed attempts by clips kept, round up, then subtract the first take. If ten billed attempts produced four keepers, budget three attempts per keeper and enter **two retakes**. A batch with no keepers gives you no measured cost per keeper yet.

## What if I use Seedance through Higgsfield?

On November 29, 2026, the signed-out Higgsfield Generate button showed these two whole-take quotes for Seedance 2.5. Both were text-only, five seconds, 16:9, High bitrate, audio setting unverified. Eight ads with four shots per ad and three charged attempts per shot require **96 paid generations**. [Higgsfield video generator](https://higgsfield.ai/ai/video?model=seedance_2_5)

| Resolution | Displayed credits per 5s take | Credits for 96 takes | Whole usable clips from 3,000 credits at 3 takes each |
|---|---:|---:|---:|
| 720p | 35 | 3,360 | 28 |
| 1080p | 80 | 7,680 | 12 |

At 720p the 3,000-credit balance falls 360 credits short of the eight-ad plan. At 1080p the shortfall rises to 4,680 credits. Set the exact model, resolution, sound and duration in your own account. Use the displayed quote if it differs. These observations establish the advertised cost for those two settings. A billed generation and an accepted client clip are separate measurements. [Higgsfield plan and eligibility details](https://higgsfield.ai/pricing.md)

## Will Higgsfield Ultra cover eight short client ads per month?

A creator who already uses Runway and Kling asked how to budget eight monthly ads after retries. Start with the shots each client actually approves. Suppose each ad needs four finished shots. You need 32 keepers. On the 3,000-credit Ultra tier, your break-even quote per generation depends on how many attempts it takes to get one keeper. [Creator’s original question](https://www.reddit.com/r/HiggsfieldAI/comments/1y4jpu9/anyone_on_the_higgsfield_ultra_plan_is_it_worth/) · [Higgsfield plan allowances](https://higgsfield.ai/pricing.md)

| Charged attempts per keeper | Monthly attempts | Maximum average credits per attempt |
|---|---:|---:|
| 1 | 32 | 93.75 |
| 2 | 64 | 46.875 |
| 3 | 96 | 31.25 |
| 4 | 128 | 23.4375 |

For the three-attempt case, a 30-credit Generate quote would use 2,880 credits and leave 120. A 35-credit quote would require 3,360, putting you 360 credits over budget. These are examples. Read the quote at your actual model, length and resolution, then enter it with **two retakes** in the [free planner](https://chloehungdev.github.io/mica-video-cost-calculator/#subscriptions). If your ads mix inexpensive drafts and expensive final takes, budget the two batches separately and add the spend. A wallet that covers generation can still leave too little time for revisions in a slow queue.

## How many clips does unlimited cover?

A credit balance can give a precise attempt budget. A queue with limited concurrency gives a different planning problem. Check whether today's model and settings qualify, then time a small batch from submission to completion under your normal workload. Record the number of clips you actually kept during that period before promising a delivery date. The next batch may run slower. [Runway Unlimited Mode](https://help.runwayml.com/hc/en-us/articles/54428296933011-Generating-in-Unlimited-Mode) · [Higgsfield plan terms](https://higgsfield.ai/pricing.md)

## Why does the same model show a different price on another service?

A five-second 720p Seedance 2.0 generation with text or a still uses **180 Runway web credits** at 36 per second. Runway Dev lists **150 API credits** at 30 per second, or US$1.50 at standard API pricing. For the same resolution, the web/API rates for Fast are 29/24 credits per second and for Mini they are 16/15. The web subscription and developer account have separate balances. [Runway web model rates](https://academy.runwayml.com/models-pricing) · [Runway API pricing](https://docs.dev.runwayml.com/guides/pricing/) · [Runway API billing FAQ](https://help.runwayml.com/hc/en-us/articles/21668552945171-Runway-API-FAQs)

At fal, Seedance 2.5 uses output tokens. For a 1280 × 720 five-second take at 24 fps, its formula estimates 108,000 tokens. At US$0.0214 per 1,000, that is about **US$2.31**. On the same page, the broad 720p per-second approximation gives a slightly different result. This planner uses the stated frame dimensions and the endpoint token price, and marks fal results as estimates. [fal Seedance 2.5 pricing and worked example](https://fal.ai/models/bytedance/seedance-2.5/image-to-video)

For strict silent-output comparisons we exclude Grok Imagine Video 1.5. Its direct Runway text and image endpoints expose no audio toggle. For native audio, a five-second 720p text generation is 80 API credits. Using a start image raises it to 81. [Runway direct request schema](https://docs.dev.runwayml.com/api/) · [Grok generation pricing and controls](https://dev.runwayml.com/endpoints/text_to_video?modelId=grok_imagine_1_5)

## Does sound change the credit quote?

In Higgsfield’s connected credit-mode estimator, a five-second Kling 3 Standard request returned **6.25 credits silent and 8.75 with audio**. For five-second Seedance 2.5 at 720p, both settings returned 35. Switching Seedance resolution made a larger difference: 15 credits at 480p, 35 at 720p, 80 at 1080p and 140 at 4K. These are dated pre-generation responses. Model eligibility, web offers, input requirements and your actual account can differ.

[Inspect the 105 requests and their results (CSV)](data/higgsfield-credit-quotes-2026-11-29.csv). On 29 November 2026, 78 requests returned numeric estimates across 42 of the 66 model IDs checked. The remaining 24 model IDs had no numeric result in this audit. An empty price means unresolved. Some workflows need source media or other inputs; a numeric estimate alone does not establish that an asset-free job could run. Resolution and audio settings describe the request. Visual quality and keeper rates require reviewing actual output.
