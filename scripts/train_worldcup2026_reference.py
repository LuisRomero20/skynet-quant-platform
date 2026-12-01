"""Reproduce a pre-tournament 1X2 benchmark; never trains on World Cup 2026."""
from pathlib import Path
from collections import defaultdict, deque, Counter
from datetime import date
import csv
import hashlib
import itertools
import json
import platform
import unicodedata

import numpy as np
import sklearn
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, log_loss
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
HISTORY = DATA / "raw" / "historical_international_matches.csv"
VERIFIED = DATA / "verified" / "world_cup_2026_reconciled.json"
CUTOFF = date(2026, 6, 11)
DEV_START = date(2022, 1, 1)
DEV_END = date(2025, 1, 1)
MIN_YEAR = 2000

def key(name):
    name = "".join(x for x in unicodedata.normalize("NFKD", name.casefold()) if not unicodedata.combining(x)).strip()
    return {
        "korea republic": "south korea", "czechia": "czech republic",
        "bosnia & herzegovina": "bosnia and herzegovina",
        "turkiye": "turkey", "ct d'ivoire": "ivory coast", "cote d'ivoire": "ivory coast",
        "ir iran": "iran", "cabo verde": "cape verde", "congo dr": "dr congo",
        "united states": "usa", "united states of america": "usa",
    }.get(name, name)

def mean(xs):
    return sum(xs) / len(xs) if xs else 1.25

def features(home, away, neutral, elo, recent):
    prior_home, prior_away = recent[home], recent[away]
    return [
        (elo[home] - elo[away]) / 400,
        float(neutral),
        mean([x[0] for x in prior_home]), mean([x[1] for x in prior_home]),
        mean([x[0] for x in prior_away]), mean([x[1] for x in prior_away]),
        min(len(prior_home),len(prior_away)) / 5,
    ]

def label(h, a):
    return 2 if h > a else 0 if h < a else 1

def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def main():
    history = []
    by_fixture = defaultdict(set)
    repeated_rows = 0
    with HISTORY.open(encoding="utf-8-sig", newline="") as fh:
        for r in csv.DictReader(fh):
            d = date.fromisoformat(r["date"])
            if not date(1872,1,1) <= d < CUTOFF:
                continue
            try:
                h, a = int(r["home_score"]), int(r["away_score"])
            except ValueError:
                continue
            home, away = key(r["home_team"]), key(r["away_team"])
            # Consolidate identical rows; quarantine collisions that disagree.
            k = d, home, away
            value = h, a, r["neutral"].lower() == "true"
            if value in by_fixture[k]:
                repeated_rows += 1
            by_fixture[k].add(value)
    conflicts = {k for k, values in by_fixture.items() if len(values) != 1}
    history = [(*k, *next(iter(values))) for k, values in by_fixture.items() if k not in conflicts]
    history.sort()
    assert history and history[-1][0] < CUTOFF
    elo = defaultdict(lambda: 1500.0)
    recent = defaultdict(lambda: deque(maxlen=5))
    mat, y, dates = [], [], []
    for d, matches in itertools.groupby(history, key=lambda m:m[0]):
        delta = Counter()
        pending = []
        for _, home, away, h, a, neutral in matches:
            if d.year >= MIN_YEAR:
                mat.append(features(home, away, neutral, elo, recent))
                y.append(label(h, a))
                dates.append(d)
            expect = 1 / (1 + 10 ** (-(elo[home] - elo[away] + (0 if neutral else 70)) / 400))
            actual = 1 if h > a else 0.5 if h == a else 0
            change = 24 * (actual - expect)
            delta[home] += change
            delta[away] -= change
            pending.append((home,away,h,a))
        for team, amount in delta.items():
            elo[team] += amount
        for home,away,h,a in pending:
            recent[home].append((h,a))
            recent[away].append((a,h))
    X, y = np.array(mat), np.array(y)
    dev_train = np.array([d < DEV_START for d in dates])
    dev_test = np.array([DEV_START <= d < DEV_END for d in dates])
    models = {
        "logistic_elo_form": make_pipeline(StandardScaler(), LogisticRegression(max_iter=400,random_state=26)),
        "random_forest_elo_form": RandomForestClassifier(n_estimators=100,max_depth=8,min_samples_leaf=35,random_state=26,n_jobs=2),
    }
    def metrics(y, p):
        assert p.shape == (len(y),3) and np.allclose(p.sum(axis=1),1)
        return {
            "n": len(y), "correct": int((p.argmax(axis=1)==y).sum()),
            "accuracy": float(accuracy_score(y,p.argmax(axis=1))),
            "log_loss": float(log_loss(y,p,labels=[0,1,2])),
            "multiclass_brier": float(np.mean(np.sum((p-np.eye(3)[y])**2,axis=1))),
        }
    dev = {}
    for name, model in models.items():
        model.fit(X[dev_train], y[dev_train])
        dev[name]=metrics(y[dev_test],model.predict_proba(X[dev_test]))
    chosen=min(dev,key=lambda name:dev[name]["log_loss"])
    model=models[chosen].fit(X,y)
    data=json.loads(VERIFIED.read_text(encoding="utf-8"))
    holdout=data["matches"]
    assert len(holdout)==104 and len({r["match_id"] for r in holdout})==104
    assert min(date.fromisoformat(r["date_local"]) for r in holdout)==CUTOFF
    assert all(date.fromisoformat(r["date_local"])>=CUTOFF for r in holdout)
    missing=sorted({r[k] for r in holdout for k in ("home","away") if key(r[k]) not in elo})
    assert not missing, missing
    # Use the same frozen ratings for the entire tournament; no post-kickoff data.
    hX=np.array([features(key(r["home"]),key(r["away"]),True,elo,recent) for r in holdout])
    hy=np.array([label(*r["score_90"]) for r in holdout])
    p=model.predict_proba(hX)
    priors=np.bincount(y,minlength=3)/len(y)
    base=np.tile(priors,(len(hy),1))
    noinfo=np.full((len(hy),3),1/3)
    output={
        "train_cutoff_exclusive":str(CUTOFF),"training_rows":len(y),
        "historical_rows_for_ratings":len(history),"historical_identical_repeats_collapsed":repeated_rows,
        "historical_conflicting_fixture_keys_excluded":len(conflicts),"last_historical_outcome":str(history[-1][0]),
        "label":"full time, after 90 minutes plus added time, excluding extra time and shootouts",
        "feature_policy":"Ratings and form enter each historical date before every match that day. Frozen before the World Cup and not updated during the tournament. All World Cup fixtures are treated as neutral.",
        "selected_model":chosen,"selection_metric":"log loss, prior years only",
        "development":dev,"development_train_rows":int(dev_train.sum()),"development_validation_rows":int(dev_test.sum()),
        "development_validation_dates":["2022-01-01","2024-12-31"],
        "world_cup_holdout":{
            "trained_model":metrics(hy,p), "historical_priors":metrics(hy,base), "uniform":metrics(hy,noinfo),
        },
        "history_sha256":sha(HISTORY),"fixture_sha256":sha(VERIFIED),
        "versions":{"python":platform.python_version(),"scikit_learn":sklearn.__version__,"numpy":np.__version__},
        "limitations":["Historical training archive was not verified match by match.",
            "90-minute score splits and dates come from the corroborating public source.",
            "Retrospective benchmark, not issued before tournament and not approved by FIFA."],
    }
    pdir=DATA/"verified"
    (pdir/"world_cup_2026_benchmark.json").write_text(json.dumps(output,indent=2)+"\n",encoding="utf-8")
    preds=[{"match_id":r["match_id"],"p_home":float(q[2]),"p_draw":float(q[1]),"p_away":float(q[0]),"score_90":r["score_90"],"predicted":int(q.argmax()),"actual":int(z)} for r,q,z in zip(holdout,p,hy,strict=True)]
    (pdir/"world_cup_2026_retrospective_predictions.json").write_text(json.dumps({"label_codes":{"0":"away","1":"draw","2":"home"},"matches":preds},indent=2)+"\n",encoding="utf-8")
    ratings = {}
    for row in holdout:
        for name_key, code_key in (("home","home_code"),("away","away_code")):
            name, code = row[name_key], row[code_key]
            ratings[code] = {"code":code,"name_en":name,"elo":round(elo[key(name)],2)}
    ratings = sorted(ratings.values(),key=lambda r:(-r["elo"],r["code"]))
    (pdir/"world_cup_2026_frozen_elo.json").write_text(json.dumps(ratings,indent=2)+"\n",encoding="utf-8")

    print(json.dumps(output,indent=2))

if __name__=="__main__":
    main()

