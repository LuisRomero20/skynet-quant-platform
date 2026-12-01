"""Generate the deployable website snapshots from the audited World Cup case."""
import json
import math
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
VERIFIED=ROOT/"data"/"verified"
PUBLIC=ROOT/"web"/"public"/"data"
def load(p): return json.loads((VERIFIED/p).read_text(encoding="utf-8"))
def save(name,obj): (PUBLIC/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def fmt_region(region): return "".join(chr(127397+ord(c)) for c in region)
regions=dict(zip("ALG ARG AUS AUT BEL BIH BRA CAN CIV COD COL CPV CRO CUW CZE ECU EGY ESP FRA GER GHA HAI IRN IRQ JOR JPN KOR KSA MAR MEX NED NOR NZL PAN PAR POR QAT RSA SEN SUI SWE TUN TUR URU USA UZB".split(),"DZ AR AU AT BE BA BR CA CI CD CO CV HR CW CZ EC EG ES FR DE GH HT IR IQ JO JP KR SA MA MX NL NO NZ PA PY PT QA ZA SN CH SE TN TR UY US UZ".split(),strict=True))
def flag(code): return fmt_region(regions[code]) if code in regions else {"ENG":"🏴","SCO":"🏴"}.get(code,"")
def outcome(z):return ("AWAY","DRAW","HOME")[z]

case=load("world_cup_2026_reconciled.json")
bench=load("world_cup_2026_benchmark.json")
preds={r["match_id"]:r for r in load("world_cup_2026_retrospective_predictions.json")["matches"]}
ratings=load("world_cup_2026_frozen_elo.json")
rows=case["matches"]
assert len(rows)==104==len(preds)
assert len(ratings)==48
assert set(preds)=={r["match_id"] for r in rows}
assert all(r["home_code"]!=r["away_code"] for r in rows)
assert all(math.isclose(sum(pr[k] for k in ("p_home","p_draw","p_away")),1,rel_tol=1e-12) for pr in preds.values())
rank_rows=[]
for i,r in enumerate(ratings,1): 
    rank_rows.append(dict(r,rank=i,name_es=r["name_en"],flag=flag(r["code"])))
rat={r["code"]:r for r in rank_rows}
feed=[]
for m in reversed(rows):
    p=preds[m["match_id"]]
    assert m["score_90"]==p["score_90"]
    def team(side, idx):
        code=m[f"{side}_code"]
        return dict(code=code,name=m[side],flag=flag(code),score=m["score_90"][idx],elo_before=rat[code]["elo"],prob_win=p[f"p_{side}"])
    feed.append(dict(date=m["date_local"],match_id=m["match_id"],tournament="FIFA World Cup 2026",stage=m["stage"],is_neutral=True,home=team("home",0),away=team("away",1),prob_draw=p["p_draw"],actual_outcome=outcome(p["actual"]),predicted_outcome=outcome(p["predicted"]),was_correct=p["actual"]==p["predicted"],source=m["official_report_hub"],score_after_extra_time=m["score_after_extra_time"],penalties=m["penalties"]))
save("matches_recent.json",feed)
save("teams_rankings.json",rank_rows)
save("world_cup_2026_case_study.json",case)
save("world_cup_2026_benchmark.json",bench)
save("model_benchmarks.json",bench)
save("dashboard_summary.json",{
  "platform_name":"Skynet Quant Intelligence Platform","version":"World Cup 2026 case study",
  "last_data_update":case["verification_date"],"kpis":{"official_world_cup_matches":len(feed),
  "training_rows":bench["training_rows"],"official_world_cup_teams":len(ratings)},
  "scope":"Reconciled World Cup final scores and retrospective evaluation. Not a live data feed.",
})
quality=[
    ("Fixture count and identity",len({m["match_id"] for m in rows})==104,"104 unique fixtures reconciled to FIFA reports."),
    ("Group and knockout split",sum(m["stage"].startswith("Group ") for m in rows)==72,"72 group and 32 knockout matches."),
    ("Teams",len(rat)==48,"48 unique participant codes."),
    ("Goals without shootouts",sum(sum(m["score_after_extra_time"] or m["score_90"]) for m in rows)==308,"308 total goals, matching FIFA."),
    ("Chronological boundary",bench["last_historical_outcome"] < bench["train_cutoff_exclusive"]==rows[0]["date_local"],"Training ends before the tournament."),
    ("Probability mass",all(math.isclose(sum(m[k] for k in ("p_home","p_draw","p_away")),1) for m in preds.values()),"All 104 sets of 1X2 probabilities sum to one."),
]
assert all(c[1] for c in quality)
save("pipeline_monitor.json",{
    "execution_status":"SNAPSHOT_VERIFIED","total_records_processed":len(feed),"checks_passed":sum(c[1] for c in quality),"total_checks":len(quality),
    "checks":[dict(name=name,passed=passed,severity="AUDIT",details=detail) for name,passed,detail in quality],
    "lineage_stages":[
        {"stage":"SOURCE","sources":["FIFA Training Centre", "OpenFootball timing and 90-minute splits"]},
        {"stage":"RECONCILE","operations":["Normalize team identifiers","Match final results and shootouts"],"count":104},
        {"stage":"TRAIN","models":["Logistic regression","Historical Elo and recent form"],"cutoff":bench["last_historical_outcome"]},
        {"stage":"EVALUATE","metrics":["Accuracy","Brier","Log loss"],"count":104},
        {"stage":"SERVE","operations":["Read-only JSON","Next.js portfolio lab"]},
    ]
})
print("6/6 snapshot checks; exported 104 matches and 48 frozen ratings.")

