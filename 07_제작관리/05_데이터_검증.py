#!/usr/bin/env python3
"""Independent checks of CSV relationships, scoring and potential outcomes.

Run: python3 07_제작관리/05_데이터_검증.py [repo_root] [--reproduce]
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
    manifest = json.loads((root / "06_공통자료/04_생성기록.json").read_text())
    tables = {name: read(root, name) for name in manifest["files"]}
    for name, rows in tables.items():
        info = manifest["files"][name]
        assert len(rows) == info["rows"]
        assert len(rows[0]) == info["columns"]
        assert hashlib.sha256((root / name).read_bytes()).hexdigest() == info["sha256"]
        assert all(r["is_synthetic"] == "1" and r["scenario_id"] == manifest["scenario_id"] and r["course_id"] == manifest["course_id"] for r in rows)
    leaders = tables["04_운영/01_전체리더_참석현황.csv"]
    ids = {x["leader_id"] for x in leaders}
    assert len(ids) == len(leaders) == 240
    assert Counter(x["invited_to_course"] for x in leaders) == {"1": 96, "0": 144}
    assert set(Counter(x["business_context_code"] for x in leaders).values()) == {30}
    unit_rows = defaultdict(list)
    for r in leaders:
        unit_rows[r["unit_id"]].append(r)
    assert len(unit_rows) == 24
    assert all(Counter(r["invited_to_course"] for r in rs) == {"1": 4, "0": 6} for rs in unit_rows.values())
    orgs = tables["06_공통자료/02_가상조직.csv"]
    org_ids = {x["org_id"] for x in orgs}
    assert len(org_ids) == len(orgs) == 273
    assert all(x["org_name"].startswith("가상_") for x in orgs)
    assert all(not x["parent_org_id"] or x["parent_org_id"] in org_ids for x in orgs)
    assert all(x["unit_id"] in org_ids and x["team_id"] in org_ids for x in leaders)
    waves = tables["02_설계/04_측정시점_계획.csv"]
    wave_ids = {w["wave_id"] for w in waves}
    for w in waves:
        assert (date.fromisoformat(w["measurement_date"]) - date(2026, 8, 3)).days == 7 * int(w["relative_week"])
    training = tables["04_운영/04_출결수료_기록.csv"]
    lookup = {r["leader_id"]: r for r in leaders}
    baseline = tables["01_요구분석/02_전체리더_사전명부.csv"]
    forbidden = {"attended", "attendance_status", "attendance_hours", "completed", "completion_status", "invited_to_course", "invitation_date"}
    assert not forbidden.intersection(baseline[0]), "Pre-course roster leaked subsequent attendance"
    assert {r["leader_id"] for r in baseline} == ids
    for b in baseline:
        assert b["baseline_date"] == "2026-07-27"
        assert all(b[k] == lookup[b["leader_id"]][k] for k in b)
    assert Counter(x["attended"] for x in leaders) == {"1": 90, "0": 150}
    assert Counter(x["completion_status"] for x in leaders) == {"completed": 74, "not_completed": 16, "not_attended": 150}
    assert sum(x["invited_to_course"] == "1" and x["attended"] == "0" for x in leaders) == 6
    assert sum(x["invited_to_course"] == "0" for x in leaders) == 144
    assert len(training) == len({t["leader_id"] for t in training}) == 240
    for t in training:
        l = lookup[t["leader_id"]]
        assert all(t[k] == l[k] for k in t)
        assert t["planned_start_date"] == "2026-08-03" and t["planned_end_date"] == "2026-08-07"
        if t["invited_to_course"] == "1":
            assert l["baseline_date"] < t["invitation_date"] < t["planned_start_date"]
        else:
            assert not t["invitation_date"]
        hours = float(t["attendance_hours"])
        assert 0 <= hours <= 12
        assert int(t["attended"]) == int(hours > 0)
        assert int(t["completed"]) == int(hours >= 9.6)
        assert t["attendance_status"] == ("참석" if hours > 0 else "불참")
        assert t["completion_status"] == ("completed" if hours >= 9.6 else "not_completed" if hours > 0 else "not_attended")
        if hours == 0:
            assert t["post_quiz_score"] == "" and t["post1_ai_use_days_per_week"] == ""
        assert int(t["attended"]) <= int(t["invited_to_course"])
    present = tables["04_운영/02_교육참석자_명부.csv"]
    absent = tables["04_운영/03_교육불참자_명부.csv"]
    pids, aids = {x["leader_id"] for x in present}, {x["leader_id"] for x in absent}
    assert len(present) == len(pids) == 90 and len(absent) == len(aids) == 150
    assert pids.isdisjoint(aids) and pids | aids == ids
    assert all(x == lookup[x["leader_id"]] and x["attended"] == "1" for x in present)
    assert all(x == lookup[x["leader_id"]] and x["attended"] == "0" for x in absent)
    sessions = tables["04_운영/05_차시별출결_기록.csv"]
    by_leader = defaultdict(list)
    assert len(sessions) == len({(x["leader_id"], x["session_id"]) for x in sessions}) == 960
    for x in sessions:
        assert x["leader_id"] in ids
        assert 0 <= float(x["session_attendance_hours"]) <= 3
        assert int(x["session_attended"]) == int(float(x["session_attendance_hours"]) > 0)
        by_leader[x["leader_id"]].append(x)
    for lid, records in by_leader.items():
        assert len(records) == 4
        assert {r["session_date"] for r in records} == {"2026-08-03", "2026-08-04", "2026-08-06", "2026-08-07"}
        assert math.isclose(sum(float(r["session_attendance_hours"]) for r in records), float(lookup[lid]["attendance_hours"]))
    course = tables["06_공통자료/05_가상교육과정.csv"]
    assert len(course) == 1 and course[0]["scheduled_hours"] == "12"
    posts = tables["04_운영/09_질문과과제_운영기록.csv"]
    assert len(posts) == len({r["post_id"] for r in posts}) == 6
    assert sum(r["type"] == "question" for r in posts) == 5
    assert sum(r["type"] == "question" and r["answered"] == "0" for r in posts) == 3
    assert all(r["leader_id"] in pids for r in posts)
    app_path = root / "03_개발/06_실습화면_데이터.js"
    assert hashlib.sha256(app_path.read_bytes()).hexdigest() == manifest["app_data_sha256"]
    app = json.loads(app_path.read_text().split("window.HRD_DATA = ", 1)[1].rsplit(";", 1)[0])
    assert app["course"]["course_id"] == manifest["course_id"]
    assert len(app["leaders"]) == 240 and sum(r["attended"] for r in app["leaders"]) == 90
    assert sum(r["completed"] for r in app["leaders"]) == 74
    for r in app["leaders"]:
        assert r["attendance_hours"] == float(lookup[r["leader_id"]]["attendance_hours"])
    forms = tables["05_평가/05_원자료/00_다면평가_원자료.csv"]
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
    panel = tables["05_평가/05_원자료/02_리더시점_패널.csv"]
    assert len(panel) == 1200 and len({(r["leader_id"], r["wave_id"]) for r in panel}) == 1200
    for row in panel:
        assert row["attended"] == lookup[row["leader_id"]]["attended"]
        assert row["invited_to_course"] == lookup[row["leader_id"]]["invited_to_course"]
        raw = grouped[(row["leader_id"], row["wave_id"])]
        close(row["score_external_100"], independent_score(raw))
        close(row["score_stable_raters_100"], independent_score(raw, same=True))
        assert bool(row["score_external_100"]) == bool(int(row["valid_external_score"]))
        for k in ("score_external_100", "score_self_100", "score_stable_raters_100"):
            assert row[k] == "" or 0 <= float(row[k]) <= 100
    panel_map = {(r["leader_id"], r["wave_id"]): r for r in panel}
    truth = tables["07_제작관리/09_교수자자료/01_잠재결과.csv"]
    for r in truth:
        if r["wave_id"].startswith("PRE"):
            assert r["score_without_course_observed_mask_100"] == r["score_with_individual_dose_observed_mask_100"]
        actual = r["score_with_individual_dose_observed_mask_100"] if r["attended"] == "1" else r["score_without_course_observed_mask_100"]
        assert actual == panel_map[(r["leader_id"], r["wave_id"])]["score_external_100"]
        if r["true_dose_effect_observed_mask_100"]:
            close(r["true_dose_effect_observed_mask_100"], float(r["score_with_individual_dose_observed_mask_100"]) - float(r["score_without_course_observed_mask_100"]))
    form_lookup = {r["form_id"]: r for r in forms}
    comments = tables["05_평가/05_원자료/01_주관식의견.csv"]
    for c in comments:
        r = form_lookup[c["form_id"]]
        assert r["response_status"] == "submitted" and c["leader_id"] == r["leader_id"] and c["wave_id"] == r["wave_id"]
        assert c["comment_text"].startswith("[가상 응답]")
    dictionary = tables["06_공통자료/01_변수사전.csv"]
    expected = {(file, field) for file, rows in tables.items() if not file.startswith("07_제작관리/") and file != "06_공통자료/01_변수사전.csv" for field in rows[0]}
    assert {(d["file"], d["field"]) for d in dictionary} == expected
    instructor_dictionary = tables["07_제작관리/09_교수자자료/02_정답변수사전.csv"]
    assert {(d["file"], d["field"]) for d in instructor_dictionary} == {(file, field) for file, rows in tables.items() if file == "07_제작관리/09_교수자자료/01_잠재결과.csv" for field in rows[0]}
    assert all(d["file"] == "04_운영/01_전체리더_참석현황.csv" for d in dictionary if d["ps_use"] in ("predictor", "treatment", "exact_stratum"))
    # Known-score fixtures test the generator's scoring function independently.
    spec = importlib.util.spec_from_file_location("synthetic_generator", root / "07_제작관리/04_전체데이터_생성.py")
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
            subprocess.run([sys.executable, str(root / "07_제작관리/04_전체데이터_생성.py"), "--output-root", str(target)], check=True, stdout=subprocess.DEVNULL)
            for name in manifest["files"]:
                assert (root / name).read_bytes() == (target / name).read_bytes(), "Non-reproducible " + name
            null_dir = target / "null"
            subprocess.run([sys.executable, str(root / "07_제작관리/04_전체데이터_생성.py"), "--output-root", str(null_dir), "--effect-scale", "0"], check=True, stdout=subprocess.DEVNULL)
            null_truth = read(null_dir, "07_제작관리/09_교수자자료/01_잠재결과.csv")
            for observed, null in zip(truth, null_truth):
                assert null["score_without_course_observed_mask_100"] == null["score_with_individual_dose_observed_mask_100"]
                assert null["score_without_course_complete_forms_100"] == null["score_with_individual_dose_complete_forms_100"]
                assert observed["score_without_course_observed_mask_100"] == null["score_without_course_observed_mask_100"]
            for file in ("01_요구분석/02_전체리더_사전명부.csv", "04_운영/04_출결수료_기록.csv", "04_운영/01_전체리더_참석현황.csv", "05_평가/05_원자료/01_주관식의견.csv", "03_개발/06_실습화면_데이터.js"):
                assert (root / file).read_bytes() == (null_dir / file).read_bytes()
    return {"result": "PASS", "leaders": 240, "attended": 90, "nonattended": 150, "completed": 74, "sessions": 960, "leader_waves": 1200, "rating_opportunities": 10800, "comments": len(comments), "reproduced_and_null_effect_checked": reproduce}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, nargs="?", default=Path(__file__).resolve().parents[1])
    parser.add_argument("--reproduce", action="store_true")
    args = parser.parse_args()
    print(json.dumps(validate(args.root, args.reproduce), ensure_ascii=False))
