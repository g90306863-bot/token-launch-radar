# token-launch-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/g90306863-bot/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/g90306863-bot/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Launch Radar ranks protocols with TVL but no reported token market cap or symbol in the supplied snapshot. Its implied-value estimate begins with TVL multiplied by a category-specific FDV-to-TVL multiple, then adjusts for capped seven-day momentum, listing age, chain breadth, and a gradual scale taper. The dashboard makes the full ranked field searchable and filterable by category, TVL, momentum, and watchlist membership; each protocol has its model inputs, component scores, and a tailored, cost-aware activity plan. Estimates are directional comparisons from a static dataset, not token prices or launch promises.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=5jpa7t59&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
