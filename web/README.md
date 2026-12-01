# Skynet Quant · World Cup 2026 case study

Next.js portfolio application. No database or API credentials are needed to browse the published snapshots.

## Verified scope

- 104 fixtures (72 group-stage and 32 knockout), 48 teams and 308 goals excluding shootouts.
- Team pairs, final scores, and shootouts independently reconciled against both official [group-stage](https://www.fifatrainingcentre.com/en/fifa-world-cup-2026/match-report-hub.php) and [knockout](https://www.fifatrainingcentre.com/en/fifa-world-cup-2026/match-report-hub-knockout-stage.php) reports. Dates and the 90-minute/extra-time split come from [OpenFootball](https://github.com/openfootball/worldcup.json/blob/master/2026/worldcup.json), Git blob a99c2098b1cfaa5d3be08bf1ac60d68612925655.
- This is independent reconciliation, not an official FIFA certification or endorsement.

## Retrospective model

Train through 2026-06-10. Freeze team Elo and recent form before the first tournament match. Use chronological development data from 2022–2024 to choose the model by log loss. The final fit used 25,342 post-1999 historical results; the tournament was not used to select or fit the model. At 90 minutes plus stoppage time, logistic regression returns 61/104 correct (58.65%), multiclass Brier 0.5352 and log loss 0.8958. Historical-outcome frequencies returned 46/104 (44.23%). Extra time and penalties do not determine the model outcome.

The historical training archive was not independently verified match by match. The results are a backtest, not forecasts published before the matches. Interactive scenario tools are not the evaluated logistic model. See the generated data and benchmark for details.

## Run locally

```sh
npm ci
npm run build
npm start
```

To regenerate the snapshots, run from the repository root, with the verified fixture and historical training CSV in their documented paths:

```sh
python scripts/train_worldcup2026_reference.py
python scripts/export_worldcup2026_verified_web.py
```

The benchmark records input SHA-256 hashes and dependency versions. The app can compile and run without regenerating the snapshots. Vercel project root for this version: `web`, framework Next.js.

