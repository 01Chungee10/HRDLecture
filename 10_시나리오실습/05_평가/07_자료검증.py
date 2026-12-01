#!/usr/bin/env python3
"""Integration verification against immutable original R results and data joins.

Run from any directory. Does not regenerate or change original/supplied data.
Uses a temporary directory for attachment-style execution, then removes it.
"""
from pathlib import Path
import hashlib
from html.parser import HTMLParser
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


class ChartDocument(HTMLParser):
    def __init__(self):
        super().__init__()
        self.marks, self.payload, self.scripts, self.tables, self.images = [], [], [], 0, []
        self.external, self.reading_payload = [], False

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if "data-mark" in attrs:
            self.marks.append((tag, attrs))
        if tag == "script":
            self.scripts.append(attrs)
            self.reading_payload = attrs.get("id") == "chart-data"
        if tag == "table":
            self.tables += 1
        if tag == "svg":
            self.images.append(attrs)
        for attribute in ["src", "href"]:
            if attribute in attrs:
                self.external.append(attrs[attribute])

    def handle_endtag(self, tag):
        if tag == "script":
            self.reading_payload = False

    def handle_data(self, data):
        if self.reading_payload:
            self.payload.append(data)


def chart(path):
    source = path.read_text(encoding="utf-8")
    document = ChartDocument()
    document.feed(source)
    check(document.scripts == [{"id": "chart-data", "type": "application/json"}], "chart contains executable or extra script")
    check(not document.external and "url(" not in source.lower(), "chart depends on external assets")
    check(document.tables >= 1 and 'scope="col"' in source and 'scope="row"' in source, "accessible chart data table missing")
    check('lang="ko"' in source and "가상 자료" in source and "출처:" in source, "chart provenance/language missing")
    for image in document.images:
        check(image.get("role") == "img" and image.get("aria-labelledby"), "SVG accessible name missing")
    payload = json.loads(''.join(document.payload))
    check(payload["is_synthetic"] is True and all(name in source for name in payload["sources"]), "chart source metadata missing")
    return document, payload


def verify_charts(output, survey):
    reaction_doc, reaction = chart(output / "18_반응분포_시각화.html")
    check(reaction["eligible_attendees"] == 90 and reaction["respondents"] == 72 and reaction["nonrespondents"] == 18, "chart response frame")
    expected_items = ["relevance_1to5", "practice_1to5", "pace_1to5", "clarity_1to5", "transfer_intent_1to5"]
    check([item["item"] for item in reaction["items"]] == expected_items, "five reaction items/order")
    segments = [attributes for _, attributes in reaction_doc.marks if attributes["data-mark"] == "reaction-segment"]
    check(len(segments) == 25, "all five scores must appear for all five items")
    for item in reaction["items"]:
        values = survey[item["item"]].dropna()
        counts = [int(values.eq(score).sum()) for score in range(1, 6)]
        expected_percentages = [100 * count / len(values) for count in counts]
        check(item["n_valid"] == len(values) and item["n_item_missing"] == len(survey) - len(values), "chart valid/missing denominator")
        check(item["counts_1to5"] == counts and np.allclose(item["percentages_1to5"], expected_percentages, rtol=0, atol=1e-10), "chart distribution differs from raw survey")
        for score, count, percentage in zip(range(1, 6), counts, expected_percentages):
            selected = [mark for mark in segments if mark["data-item"] == item["item"] and int(mark["data-score"]) == score]
            check(len(selected) == 1, "duplicate/missing reaction mark")
            mark = selected[0]
            check(int(mark["data-count"]) == count and int(mark["data-valid"]) == len(values), "bar data differs from raw responses")
            check(abs(float(mark["style"].removeprefix("width:").removesuffix("%")) - percentage) < 1e-8, "rendered bar width differs from actual distribution")

    did_doc, did_chart = chart(output / "19_DID변화_시각화.html")
    detail = frame(output / "11_주비교_쌍별변화.csv")
    valid = detail[detail.complete_pair]
    primary = frame(output / "08_DID결과.csv").set_index("comparison_id").loc["primary_post2"]
    check(did_chart["n_matched_pairs"] == len(detail) == 33, "DID chart matched sample")
    check(did_chart["n_complete_pairs"] == len(valid) == 26 and did_chart["n_leaders_analyzed"] == 52, "DID chart must use same 26 complete pairs")
    check(did_chart["n_unit_clusters"] == valid.unit_id.nunique() == 19, "DID chart unit count")
    check(did_chart["from_wave"] == primary.from_wave and did_chart["to_wave"] == primary.to_wave, "DID chart endpoint waves")
    check(len(did_chart["series"]) == 2 and len(did_doc.images) == 2 and did_doc.tables == 2, "DID plots/data tables missing")
    points = [(tag, attrs) for tag, attrs in did_doc.marks if attrs["data-mark"] == "mean-point"]
    check(len(points) == 4, "DID chart must plot exactly the two endpoints for each arm")
    for series in did_chart["series"]:
        arm = series["arm"]
        expected = [valid[f"{arm}_{endpoint}"].mean() for endpoint in ["from", "to"]]
        check(series["n_each_wave"] == len(valid) and np.allclose(series["means"], expected, rtol=0, atol=1e-10), "DID chart mixed endpoint samples")
        check(abs(series["mean_change"] - valid[f"{arm}_change"].mean()) < 1e-10, "DID chart mean change")
        for wave, value in zip([primary.from_wave, primary.to_wave], expected):
            selected = [(tag, mark) for tag, mark in points if mark["data-arm"] == arm and mark["data-wave"] == wave]
            check(len(selected) == 1, "DID endpoint mark missing")
            tag, mark = selected[0]
            rendered_y = float(mark["cy"]) if tag == "circle" else float(mark["y"]) + 6
            check(int(mark["data-n"]) == len(valid) and abs(float(mark["data-value"]) - value) < 1e-8, "DID point value/sample differs")
            check(abs(rendered_y - (390 - value * 3.2)) < 1e-8, "DID plotted coordinate differs from 0–100 score")
    for key in ["did_points", "ci95_low", "ci95_high"]:
        check(abs(did_chart[key] - primary[key]) < 1e-10, "DID chart estimate/CI differs from primary result")
    xmin, xmax = did_chart["ci_axis_limits"]
    check(xmin <= 0 <= xmax, "DID CI axis omits zero")
    position = lambda value: 100 + (value - xmin) / (xmax - xmin) * 660
    ci = [attrs for _, attrs in did_doc.marks if attrs["data-mark"] == "did-ci"]
    estimate = [attrs for _, attrs in did_doc.marks if attrs["data-mark"] == "did-estimate"]
    check(len(ci) == len(estimate) == 1, "DID CI/estimate mark missing")
    for key, expected in [("data-low", primary.ci95_low), ("data-high", primary.ci95_high), ("x1", position(primary.ci95_low)), ("x2", position(primary.ci95_high))]:
        check(abs(float(ci[0][key]) - expected) < 1e-8, "DID rendered CI differs from primary CR1 interval")
    check(abs(float(estimate[0]["cx"]) - position(primary.did_points)) < 1e-8, "DID estimate coordinate")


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
        uploaded_script = upload / "06_분석실행.py"
        shutil.copy2(HERE / "06_분석실행.py", uploaded_script)
        process = subprocess.run([sys.executable, str(uploaded_script), "--mode", "all", "--input-dir", str(upload), "--output-dir", str(output)], text=True, encoding="utf-8", capture_output=True)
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
        verify_charts(output, survey)
        for path in output.glob("*.html"):
            check(sha(path) == sha(HERE / "08_분석결과" / path.name), "committed chart drift: " + path.name)
        checks.append("2 deterministic self-contained HTML charts reproduce; all 25 Likert widths,4 complete-sample means and primary CR1 interval match source CSVs")

        all_names = {path.name for path in output.iterdir()}
        reaction_names = {"01_반응기술통계.csv", "02_반응응답현황.csv", "03_반응텍스트코딩.csv", "04_반응텍스트빈도.csv",
                          "15_분석요약.json", "16_반응결과_읽기.md", "18_반응분포_시각화.html"}
        psm_names = all_names - reaction_names | {"15_분석요약.json"}
        check(len(all_names) == 19 and len(psm_names) == 13, "all/psm output counts")
        for mode, expected in [("reaction", reaction_names), ("psm-did", psm_names),
                               ("psm-did-no-comments", psm_names - {"13_다면주관식_코딩.csv", "14_다면주관식_빈도.csv"})]:
            mode_upload, mode_output = temporary / (mode + "-uploaded"), temporary / (mode + "-results")
            mode_upload.mkdir()
            mode_script = mode_upload / uploaded_script.name
            shutil.copy2(uploaded_script, mode_script)
            selected = [source for source in inputs if source.name in {"01_전체리더_참석현황.csv", "01_반응설문.csv"}] if mode == "reaction" else [source for source in inputs if source.name != "01_반응설문.csv"]
            if mode.endswith("-no-comments"):
                selected = [source for source in selected if source.name != "04_주관식의견.csv"]
            for source in selected:
                shutil.copy2(source, mode_upload / source.name)
            process = subprocess.run([sys.executable, str(mode_script), "--mode", "reaction" if mode == "reaction" else "psm-did", "--input-dir", str(mode_upload), "--output-dir", str(mode_output)], text=True, encoding="utf-8", capture_output=True)
            check(process.returncode == 0, process.stderr + process.stdout)
            check({path.name for path in mode_output.iterdir()} == expected, "standalone mode result files: " + mode)
            for name in expected - {"15_분석요약.json"}:
                check(sha(mode_output / name) == sha(output / name), "standalone mode numerical/chart drift: " + mode + "/" + name)
        checks.append("single-script flat uploads: all19,reaction7,psm-did13 and optional-comment-free psm-did11 files; CSV/MD/HTML bytes agree across modes")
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
