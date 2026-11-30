#!/usr/bin/env python3
"""Independent checks of CSV relationships, scoring and potential outcomes.

Run: python3 tests/validate_synthetic.py [repo_root] [--reproduce]
Only Python standard library. Temporary reproducibility outputs self-clean.
"""
import argparse
import csv
import hashlib
import importlib.util
import json
import math
import statistics as st
import subprocess
import sys
import tempfile
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path


def read(root, file):
    with (root / file).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def close(a, b):
    if a == "" or b is None:
        assert a == "" and b is None, (a, b)
    else:
        assert math.isclose(float(a), b, abs_tol=2e-6), (a, b)


def independent_score(rows, same=False):
    roles = defaultdict(list)
    for row in rows:
        if same and row["same_rater_as_pre3"] != "1":
            continue
        values = [float(row["q%02d" % i]) if row["q%02d" % i] else None for i in range(1, 9)]
        parts = [[x for x in values[i:i+2] if x is not None] for i in (0, 2, 4, 6)]
        valid = sum(x is not None for x in values) >= 6 and all(parts)
        assert int(valid) == int(row["valid_form"]), row["form_id"]
        if valid:
            # Independent oracle: flatten equal-domain person score, then role mean.
            roles[row["rater_role"]].append(st.mean(st.mean(p) for p in parts))
    if len(roles["manager"]) < 1 or len(roles["peer"]) < 1 or len(roles["report"]) < 3:
        return None
    return 25 * (.25 * st.mean(roles["manager"]) + .25 * st.mean(roles["peer"]) + .5 * st.mean(roles["report"]) - 1)


def validate(root, reproduce=False):
    manifest = json.loads((root / "data/synthetic/manifest.json").read_text())
    tables = {name: read(root, name) for name in manifest["files"]}
    for name, rows in tables.items():
        info = manifest["files"][name]
        assert len(rows) == info["rows"]
        assert len(rows[0]) == info["columns"]
        assert hashlib.sha256((root / name).read_bytes()).hexdigest() == info["sha256"]
        assert all(r["is_synthetic"] == "1" and r["scenario_id"] == manifest["scenario_id"] for r in rows)
    leaders = tables["data/synthetic/leaders.csv"]
    ids = {x["leader_id"] for x in leaders}
    assert len(ids) == len(leaders) == 240
    assert Counter(x["early_assignment"] for x in leaders) == {"1": 96, "0": 144}
    assert set(Counter(x["business_context_code"] for x in leaders).values()) == {30}
    unit_rows = defaultdict(list)
    for r in leaders:
        unit_rows[r["unit_id"]].append(r)
    assert len(unit_rows) == 24
    assert all(Counter(r["early_assignment"] for r in rs) == {"1": 4, "0": 6} for rs in unit_rows.values())
    orgs = tables["data/synthetic/org_units.csv"]
    org_ids = {x["org_id"] for x in orgs}
    assert len(org_ids) == len(orgs) == 273
    assert all(x["org_name"].startswith("가상_") for x in orgs)
    assert all(not x["parent_org_id"] or x["parent_org_id"] in org_ids for x in orgs)
    assert all(x["unit_id"] in org_ids and x["team_id"] in org_ids for x in leaders)
    waves = tables["data/synthetic/measurement_waves.csv"]
    wave_ids = {w["wave_id"] for w in waves}
    for w in waves:
        assert (date.fromisoformat(w["measurement_date"]) - date(2026, 8, 3)).days == 7 * int(w["relative_week"])
    training = tables["data/synthetic/training_participation.csv"]
    lookup = {r["leader_id"]: r for r in leaders}
    for t in training:
        l = lookup[t["leader_id"]]
        assert date.fromisoformat(l["baseline_date"]) < date.fromisoformat(l["assignment_date"]) < date.fromisoformat(t["planned_start_date"])
        assert t["early_assignment"] == l["early_assignment"]
        if t["early_assignment"] == "0":
            assert t["completion_status"] == "not_yet_offered" and t["attendance_hours"] == ""
            assert t["planned_start_date"] > max(w["measurement_date"] for w in waves)
        else:
            assert (float(t["attendance_hours"]) >= 9.6) == (t["completion_status"] == "completed")
    forms = tables["data/synthetic/ratings_360.csv"]
    assert len(forms) == 10800 and len({r["form_id"] for r in forms}) == 10800
    grouped, rater_units = defaultdict(list), defaultdict(set)
    for f in forms:
        assert f["leader_id"] in ids and f["wave_id"] in wave_ids
        assert f["unit_id"] == lookup[f["leader_id"]]["unit_id"]
        rater_units[f["rater_id"]].add(f["unit_id"])
        grouped[(f["leader_id"], f["wave_id"])].append(f)
        vals = [f["q%02d" % i] for i in range(1, 9)]
        assert all(v in ("", "1", "2", "3", "4", "5") for v in vals)
        if f["response_status"] != "submitted":
            assert all(v == "" for v in vals)
    assert all(len(units) == 1 for units in rater_units.values()), "Cross-unit shared raters invalidate cluster design"
    assert len(grouped) == 1200
    for rows in grouped.values():
        assert Counter(r["rater_role"] for r in rows) == {"manager": 1, "peer": 2, "report": 5, "self": 1}
        assert len({r["rater_id"] for r in rows}) == 9
    panel = tables["data/synthetic/leader_wave_panel.csv"]
    assert len(panel) == 1200 and len({(r["leader_id"], r["wave_id"]) for r in panel}) == 1200
    for row in panel:
        raw = grouped[(row["leader_id"], row["wave_id"])]
        close(row["score_external_100"], independent_score(raw))
        close(row["score_stable_raters_100"], independent_score(raw, same=True))
        assert bool(row["score_external_100"]) == bool(int(row["valid_external_score"]))
        for k in ("score_external_100", "score_self_100", "score_stable_raters_100"):
            assert row[k] == "" or 0 <= float(row[k]) <= 100
    panel_map = {(r["leader_id"], r["wave_id"]): r for r in panel}
    truth = tables["analysis/instructor/simulation_truth.csv"]
    for r in truth:
        if r["wave_id"].startswith("PRE"):
            assert r["score_y0_observed_mask_100"] == r["score_y1_observed_mask_100"]
        actual = r["score_y1_observed_mask_100"] if r["early_assignment"] == "1" else r["score_y0_observed_mask_100"]
        assert actual == panel_map[(r["leader_id"], r["wave_id"])]["score_external_100"]
        if r["true_effect_observed_mask_100"]:
            close(r["true_effect_observed_mask_100"], float(r["score_y1_observed_mask_100"]) - float(r["score_y0_observed_mask_100"]))
    form_lookup = {r["form_id"]: r for r in forms}
    comments = tables["data/synthetic/feedback_comments.csv"]
    for c in comments:
        r = form_lookup[c["form_id"]]
        assert r["response_status"] == "submitted" and c["leader_id"] == r["leader_id"] and c["wave_id"] == r["wave_id"]
        assert c["comment_text"].startswith("[가상 응답]")
    dictionary = tables["data/synthetic/data_dictionary.csv"]
    expected = {(file, field) for file, rows in tables.items() if file.startswith("data/synthetic/") and not file.endswith("data_dictionary.csv") for field in rows[0]}
    assert {(d["file"], d["field"]) for d in dictionary} == expected
    instructor_dictionary = tables["analysis/instructor/truth_dictionary.csv"]
    assert {(d["file"], d["field"]) for d in instructor_dictionary} == {(file, field) for file, rows in tables.items() if file == "analysis/instructor/simulation_truth.csv" for field in rows[0]}
    assert all(d["file"].endswith("leaders.csv") for d in dictionary if d["ps_use"] in ("predictor", "treatment", "exact_stratum"))
    # Known-score fixtures test the generator's scoring function independently.
    spec = importlib.util.spec_from_file_location("synthetic_generator", root / "scripts/generate_synthetic.py")
    gen = importlib.util.module_from_spec(spec); spec.loader.exec_module(gen)
    fixture = [{"role": role, "stable": 1, "values": [1, None, 5, 5, 5, 5, 5, 5]} for role in ("manager", "peer", "report", "report", "report")]
    fixture.append({"role": "self", "stable": 1, "values": [1] * 8})
    assert gen.score(fixture)[0] == 75 and gen.score(fixture)[2] == 0
    assert gen.score(fixture[1:])[0] is None
    assert gen.form_domains([None, None, 5, 5, 5, 5, 5, 5]) is None
    assert gen.form_domains([None, 5, None, 5, None, 5, 5, 5]) is None
    if reproduce:
        with tempfile.TemporaryDirectory(prefix="hrd-reproduce-") as tmp:
            target = Path(tmp)
            subprocess.run([sys.executable, str(root / "scripts/generate_synthetic.py"), "--output-root", str(target)], check=True, stdout=subprocess.DEVNULL)
            for name in manifest["files"]:
                assert (root / name).read_bytes() == (target / name).read_bytes(), "Non-reproducible " + name
            null_dir = target / "null"
            subprocess.run([sys.executable, str(root / "scripts/generate_synthetic.py"), "--output-root", str(null_dir), "--effect-scale", "0"], check=True, stdout=subprocess.DEVNULL)
            null_truth = read(null_dir, "analysis/instructor/simulation_truth.csv")
            for observed, null in zip(truth, null_truth):
                assert null["score_y0_observed_mask_100"] == null["score_y1_observed_mask_100"]
                assert null["score_y0_complete_forms_100"] == null["score_y1_complete_forms_100"]
                assert observed["score_y0_observed_mask_100"] == null["score_y0_observed_mask_100"]
            for file in ("leaders.csv", "training_participation.csv", "feedback_comments.csv"):
                assert (root / "data/synthetic" / file).read_bytes() == (null_dir / "data/synthetic" / file).read_bytes()
    return {"result": "PASS", "leaders": 240, "leader_waves": 1200, "rating_opportunities": 10800, "comments": len(comments), "reproduced_and_null_effect_checked": reproduce}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, nargs="?", default=Path(__file__).resolve().parents[1])
    parser.add_argument("--reproduce", action="store_true")
    args = parser.parse_args()
    print(json.dumps(validate(args.root, args.reproduce), ensure_ascii=False))
