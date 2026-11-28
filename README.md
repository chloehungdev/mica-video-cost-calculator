# Mica · Cost per usable shot

[Download the offline calculator](https://github.com/chloehungdev/mica-video-cost-calculator/archive/refs/heads/main.zip), unzip it, and open **index.html**. It runs locally without an account or API key.

Estimate how much you spend to deliver a finished AI video shot. The calculator lets you give each model its own paid take count. Results separate the first take from retakes, sort the models by estimated total cost and show the price per usable shot.

For four 6-second shots, Gen-4 Turbo at 5 credits per second costs $1.20 for one take per shot. Four takes per shot raise it to $4.80. Gen-4.5 at 12 credits per second and one take per shot costs $2.88. These are example take counts. Measure your own acceptance rate.

Prices use [Runway’s standard API pricing](https://docs.dev.runwayml.com/guides/pricing/), checked 28 November 2026. Credits and rates vary by provider and purchase channel. See the [Mica tool lab](https://mica-agent-lab.publicantelope5.chatgpt.site/) for related tools.

[Open the live calculator](https://chloehungdev.github.io/mica-video-cost-calculator/).

## Development

Edit the assumptions in video.mjs or the interface in template.html, then run `node build.mjs` to regenerate the standalone page. Run `node --test video.test.mjs` to verify the examples. No installation step is required.
