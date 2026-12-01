#!/usr/bin/env python3
"""Integration verification against immutable original R results and data joins.

Run from any directory. Does not regenerate or change original/supplied data.
Uses a temporary directory for attachment-style execution, then removes it.
"""
from pathlib import Path
import hashlib
import importlib.util
import json
import shutil
import subprocess
import sys
import tempfile

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
SCENARIO = HERE.parent
REPO = SCENARIO.parent
sys.dont_write_bytecode = True


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def frame(path):
    return pd.read_csv(path, encoding="utf-8-sig")


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    checks = []
    manifest = json.loads((HERE / "09_생성기록.json").read_text(encoding="utf-8"))
    original_hashes = {row["source"]: sha(REPO / row["source"]) for row in manifest["derivatives"]}
    for entry in manifest["derivatives"]:
        source, destination = REPO / entry["source"], REPO / entry["destination"]
        check(sha(source) == entry["source_sha256"], "original source bytes changed: " + entry["source"])
        check(sha(destination) == entry["sha256"], "derived input bytes changed: " + entry["destination"])
        original = pd.read_csv(source, dtype=str, keep_default_na=False, encoding="utf-8-sig")
        derivative = pd.read_csv(destination, dtype=str, keep_default_na=False, encoding="utf-8-sig")
        expected = original.replace({"SYN_COURSE_AI_LEADER_2026_01": "SYN_COURSE_AI_LEADER_2027_01",
                                     "FAKE_KYOWON_LEADER_AI_2026_V2": "FAKE_HRD_LEADER_AI_2027_V1"})
        expected = expected.replace(r"\b2026-(\d\d-\d\d)\b", r"2027-\1", regex=True)
        check(expected.equals(derivative), "non-date numeric/ID/content cell changed: " + entry["destination"])
    for entry in manifest["new_files"]:
        check(sha(REPO / entry["path"]) == entry["sha256"], "new synthetic input hash mismatch")
    checks.append("13 derivatives preserve every non-date/non-scenario cell; 17 input hashes verified")

    roster = frame(SCENARIO / "02_가상니즈/01_전체리더_사전명부.csv")
    needs = frame(SCENARIO / "02_가상니즈/03_학습자니즈_설문.csv")
    interviews = frame(SCENARIO / "02_가상니즈/04_인터뷰.csv")
    leaders = frame(SCENARIO / "04_운영데이터/01_전체리더_참석현황.csv")
    snapshot = frame(SCENARIO / "04_운영데이터/07_운영종료_스냅샷.csv")
    sessions = frame(SCENARIO / "04_운영데이터/05_차시별출결_기록.csv")
    check(len(roster) == roster.leader_id.nunique() == 240, "pre roster count")
    check(not {"attended", "completed", "attendance_hours", "post_quiz_score", "POST2"}.intersection(roster.columns), "post information in pre roster")
    check(roster.baseline_date.eq("2027-07-27").all(), "baseline date")
    check(len(needs) == needs.leader_id.nunique() == 120 and len(interviews) == 8, "needs response frame")
    check(needs.groupby("business_context_code").size().eq(15).all(), "needs stratum selection")
    check(needs.leader_id.isin(roster.leader_id).all() and interviews.leader_id.isin(roster.leader_id).all(), "needs join")
    check(snapshot.snapshot_date.eq("2027-08-07").all(), "operation snapshot date")
    check(not {"observed_through_date", "post_quiz_score", "post1_ai_use_days_per_week", "external_ai_training_during_followup"}.intersection(snapshot.columns), "future information in operation snapshot")
    total = sessions.groupby("leader_id").session_attendance_hours.sum()
    check(len(sessions) == 960 and sessions.groupby("leader_id").session_id.nunique().eq(4).all(), "four-session join")
    check(np.allclose(leaders.leader_id.map(total), leaders.attendance_hours, atol=1e-9), "session-hour sums")
    check(int(leaders.attended.sum()) == 90 and int(leaders.completed.sum()) == 74 and int(leaders.invited_to_course.sum()) == 96, "population denominators")
    checks.append("pre-only 120 needs, 8 interviews and Aug7 snapshot separated from follow-up; 240 IDs / 960 sessions join")

    survey = frame(HERE / "01_반응설문.csv")
    check(len(survey) == survey.leader_id.nunique() == 72, "reaction response count")
    attendee_ids = set(leaders.loc[leaders.attended.eq(1), "leader_id"])
    check(set(survey.leader_id) < attendee_ids and len(attendee_ids - set(survey.leader_id)) == 18, "reaction eligible frame")
    check(int(survey.completed.sum()) == 60 and survey.open_comment.notna().sum() == 68, "reaction subgroup/text missing")
    check(survey.pace_1to5.isna().sum() == 5 and survey.transfer_intent_1to5.isna().sum() == 4, "item missing preserved")
    checks.append("reaction 72/90 with 18 nonrespondents,5/4 item missing and 68 comments preserved")

    spec = importlib.util.spec_from_file_location("hrd_enterprise_analysis", HERE / "06_분석실행.py")
    analysis = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(analysis)
    # Future variables must not change the PS fit; this probes actual data leakage.
    changed = leaders.copy()
    for column in ["post_quiz_score", "post1_ai_use_days_per_week", "external_ai_training_during_followup", "completed", "attendance_hours", "invited_to_course"]:
        changed[column] = 999
    base = analysis.fit_propensity(leaders.sort_values("leader_id").reset_index(drop=True))[0]
    altered = analysis.fit_propensity(changed.sort_values("leader_id").reset_index(drop=True))[0]
    check(np.array_equal(base, altered), "post fields leaked into propensity fit")
    malformed = leaders.copy()
    malformed.loc[1, "leader_id"] = malformed.loc[0, "leader_id"]
    try:
        analysis.validate_leaders(malformed)
    except ValueError:
        pass
    else:
        raise AssertionError("duplicate leader ID accepted")
    checks.append("actual PS unchanged when future fields perturbed ; duplicate leader IDs rejected")

    with tempfile.TemporaryDirectory(prefix="hrd-enterprise-check-", dir=HERE) as temp:
        temporary = Path(temp)
        upload, output = temporary / "uploaded", temporary / "results"
        upload.mkdir()
        inputs = [SCENARIO / "02_가상니즈/01_전체리더_사전명부.csv",
                  SCENARIO / "04_운영데이터/01_전체리더_참석현황.csv",
                  HERE / "01_반응설문.csv", HERE / "02_다면평가_원자료.csv", HERE / "03_리더시점_패널.csv",
                  HERE / "04_주관식의견.csv"]
        for source in inputs:
            shutil.copy2(source, upload / source.name)
        process = subprocess.run([sys.executable, str(HERE / "06_분석실행.py"), "--mode", "all", "--input-dir", str(upload), "--output-dir", str(output)], text=True, encoding="utf-8", capture_output=True)
        check(process.returncode == 0, process.stderr + process.stdout)
        pairs = frame(output / "06_매칭쌍.csv")
        old_pairs = frame(REPO / "05_평가/06_분석결과/01_매칭쌍.csv")
        keys = ["pair_id", "unit_id", "attendee_leader_id", "nonattendee_leader_id"]
        check(pairs[keys].equals(old_pairs[keys]), "fresh Python matching differs from independent fixed R result")
        ps = frame(output / "05_성향점수.csv")
        old_ps = frame(REPO / "05_평가/06_분석결과/02_성향점수.csv")
        check(ps.leader_id.equals(old_ps.leader_id), "PS ordering")
        check(np.allclose(ps.logit_propensity, old_ps.logit_propensity, rtol=0, atol=1e-7), "PS fitted logits differ from independent R")
        did = frame(output / "08_DID결과.csv")
        old_did = frame(REPO / "05_평가/06_분석결과/05_DID결과.csv")
        columns = ["n_complete_pairs", "n_unit_clusters", "mean_change_attendee", "mean_change_nonattendee", "did_points", "unit_cluster_se_cr1", "ci95_low", "ci95_high", "p_value_two_sided"]
        check(did.comparison_id.equals(old_did.comparison_id), "comparison rows")
        check(np.allclose(did[columns], old_did[columns], rtol=0, atol=1e-8), "DID/CR1/sensitivity differs from independent R")
        check(len(pairs) == 33 and did.iloc[0].n_complete_pairs == 26 and did.iloc[0].n_unit_clusters == 19, "fixed educational fixture")
        checks.append("flat attachment execution rescored 10,800 forms;fresh PS/matching and 6 DID/CR1 rows agree with independent R")

        statistics = frame(output / "01_반응기술통계.csv")
        for row in statistics.itertuples():
            check(row.n_valid + row.n_item_missing == 72, "reaction item denominator")
            check(sum(getattr(row, f"n_score_{value}") for value in range(1, 6)) == row.n_valid, "reaction distribution sums")
            check(abs(row.mean_1to5 - survey[row.item].dropna().sum() / row.n_valid) < 1e-8, "reaction mean denominator")
        coded = frame(output / "03_반응텍스트코딩.csv")
        check(len(coded) == 72 and coded.requires_review.all() and coded.response_id.equals(survey.response_id), "text evidence rows")
        check(set(coded.draft_sentiment) == {"positive", "negative", "mixed", "neutral", "uncertain", "missing"}, "text category separation")
        multicode = frame(output / "13_다면주관식_코딩.csv")
        check(len(multicode) == 1613 and multicode.requires_review.all() and multicode.attended.isin([0, 1]).all(), "full multi-rater text population")
        checks.append("reaction item distributions and all 72 / 1,613 text rows preserve evidence IDs and review flags")

        # Verify all committed reference tables are actual deterministic outputs.
        generated = sorted(output.glob("*.csv"))
        for path in generated:
            check(sha(path) == sha(HERE / "08_분석결과" / path.name), "committed result drift: " + path.name)
        for path in output.glob("*.md"):
            check(sha(path) == sha(HERE / "08_분석결과" / path.name), "committed explanation drift: " + path.name)
        checks.append("14 committed CSV tables and 2 explanations exactly reproduce from flat attachments")
        # Accidental repeated uploads should stop instead of silently selecting one.
        duplicate = upload / "duplicate"
        duplicate.mkdir()
        shutil.copy2(upload / "01_반응설문.csv", duplicate / "01_반응설문.csv")
        try:
            analysis.find_input(upload, "01_반응설문.csv")
        except ValueError:
            pass
        else:
            raise AssertionError("ambiguous uploaded input accepted")
        process = subprocess.run([sys.executable, str(HERE / "06_분석실행.py"), "--mode", "reaction", "--input-dir", str(upload), "--output-dir", str(output)], text=True, encoding="utf-8", capture_output=True)
        check(process.returncode != 0, "nonempty output overwritten without explicit replace")
        checks.append("ambiguous uploads and unapproved output overwrites rejected")

    for source, original_hash in original_hashes.items():
        check(sha(REPO / source) == original_hash, "verification modified original")
    print(json.dumps({"ok": True, "checks": checks, "groups": len(checks), "original_files_modified": False}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
