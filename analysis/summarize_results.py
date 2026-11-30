#!/usr/bin/env python3
"""Create a traceable teaching summary; never reads simulation truth."""
import csv
import math
import statistics as st
from collections import Counter
from pathlib import Path
import sys


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def main():
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
    out = root / "analysis/results"
    leaders = {r["leader_id"]: r for r in read(root / "data/synthetic/leaders.csv")}
    results = read(out / "did_results.csv")
    primary = next(x for x in results if x["comparison_id"] == "primary_post2")
    pairs = read(out / "matched_pairs.csv")
    panel = read(out / "analysis_panel.csv")
    retained = {x["pair_id"] for x in panel if x["primary_post2_complete_pair"].upper() == "TRUE"}
    used = [x for x in pairs if x["pair_id"] in retained]
    balance = [x for x in read(out / "balance_diagnostics.csv") if x["variable_type"] == "continuous"]
    comparison = []
    for b in balance:
        v = b["variable"]
        mean_t = st.mean(float(leaders[x["early_leader_id"]][v]) for x in used) if used else None
        mean_c = st.mean(float(leaders[x["waitlist_leader_id"]][v]) for x in used) if used else None
        denom = float(b["original_pooled_sd_fixed"])
        smd = (mean_t - mean_c) / denom if used else None
        comparison.append({"is_synthetic": 1, "scenario_id": primary["scenario_id"], "variable": v, "original_pooled_sd_fixed": denom, "smd_original": float(b["smd_before"]), "smd_matched_fixed": float(b["smd_after"]), "n_primary_complete_pairs": len(used), "mean_early_primary": mean_t, "mean_waitlist_primary": mean_c, "smd_primary_complete": smd, "abs_smd_primary_gt_0_10": int(abs(smd) > .10) if smd is not None else ""})
    with (out / "complete_sample_balance.csv").open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(comparison[0]), lineterminator="\n")
        writer.writeheader(); writer.writerows(comparison)
    # A second computation directly from the delivered panel checks the main DID.
    key = {(x["leader_id"], x["wave_id"]): x for x in panel}
    deltas = []
    for pair in used:
        t, c = pair["early_leader_id"], pair["waitlist_leader_id"]
        value = (float(key[t, "POST2"]["score_external_100"]) - float(key[t, "PRE3"]["score_external_100"])) - (float(key[c, "POST2"]["score_external_100"]) - float(key[c, "PRE3"]["score_external_100"]))
        deltas.append(value)
    if used:
        assert math.isclose(st.mean(deltas), float(primary["did_points"]), abs_tol=1e-7)
    matched_flags = sum(abs(float(b["smd_after"])) > .10 for b in balance)
    complete_flags = sum(x["abs_smd_primary_gt_0_10"] == 1 for x in comparison)
    m = read(out / "matching_summary.csv")[0]
    training = read(root / "data/synthetic/training_participation.csv")
    forms = read(root / "data/synthetic/ratings_360.csv")
    comments = read(root / "data/synthetic/feedback_comments.csv")
    status = Counter(x["response_status"] for x in forms)
    completed = sum(x["completion_status"] == "completed" for x in training)
    labels = {"primary_post2": "주 분석 PRE3→POST2", "secondary_post1": "보조 PRE3→POST1", "placebo_pre1_pre2": "사전 PRE1→PRE2", "placebo_pre2_pre3": "사전 PRE2→PRE3", "sensitivity_stable_post2": "동일 평가자·공통 리더 표본", "sensitivity_all_same_sample_post2": "전체 평가자·같은 공통 리더 표본"}
    def fmt(value, places=2):
        return f"{float(value):.{places}f}" if value != "" else "산출 불가"
    lines = ["# PSM-DID 첫 실행 결과 — 교육용 가상 자료", "", "기준일: 2026-11-30. seed20261130, 사전 지정 모형·매칭 규칙. `summarize_results.py`로 재생성한다.", "", "**이 결과는 실제 교원그룹의 성과가 아니다. 잔여 불균형과 표본 감소가 있어 확정적인 인과효과 보고의 통과 사례로 제시하지 않는다.** 계산 결과를 진단하고 보고 표현을 수정하는 시연 재료다.", "", "## 1. 대상과 관측", "", f"- 가상 리더240명: 조기배정96명·후속144명. 조기집단 수료{completed}명, 미수료{96-completed}명도 원배정에 포함.", f"- 다면평가 기회10,800건: 제출{status['submitted']:,}건, 폼 미응답{status['no_response']:,}건, 리더 추적 불가{status['leader_unavailable']:,}건. 제출폼도 문항·역할 요건에 따라 점수 유효성이 달라진다.", f"- 주관식{len(comments):,}건, 고유 텍스트{len({x['comment_text'] for x in comments}):,}종. 템플릿 조합이며 실제 직원 인용이나 텍스트모형 성능검증 자료가 아니다.", "", "## 2. 매칭과 표본 감소", "", f"원본96명 조기배정자 중 **{m['n_matched_pairs']}명**을 같은unit의 후속집단 리더와 매칭했다. 제외된{m['n_unmatched_early']}명은 공통지지 밖 {m['n_early_outside_global_support']}명, unit/caliper 안 상대 없음 {m['n_early_no_feasible_counterpart']}명, 순차 매칭 중 상대 소진 {m['n_early_control_already_used']}명이다.", "", f"고정된{m['n_matched_pairs']}쌍 가운데 주 비교의 양군·양시점 점수가 모두 있는 **{primary['n_complete_pairs']}쌍({primary['n_leaders_analyzed']}명), {primary['n_unit_clusters']}개 가상 운영단위**를 분석한다. 결측 때문에{primary['n_excluded_pairs']}쌍이 빠졌으며 다른 리더로 재매칭하지 않았다. 실제 조기배정96명 전체의 효과로 일반화하지 않는다.", "", "## 3. 균형 진단", "", f"사전 공변량7개 중 매칭 직후 |SMD|>.10인 변수는 **{matched_flags}개**, 주 분석 완전관측 표본에서는 **{complete_flags}개**다. .10은 점검 기준이며 인과 타당성의 보증선이 아니다. 변수별로 좋아진 항목과 악화된 항목을 함께 확인한다.", "", "| 변수 | 원본 SMD | 고정 매칭 SMD | 주 분석 표본 SMD |", "|---|---:|---:|---:|"]
    for x in comparison:
        lines.append(f"| {x['variable']} | {x['smd_original']:.3f} | {x['smd_matched_fixed']:.3f} | {x['smd_primary_complete']:.3f} |")
    lines += ["", "SMD 분모는 원본 조기·후속집단의 자유도 가중 pooled SD로 고정했다. 사업맥락과 unit은 exact matching으로 구성비가 같지만 연속형 특성은 자동으로 같아지지 않는다. 상세는 `balance_diagnostics.csv`, `complete_sample_balance.csv`를 본다.", "", "## 4. 변화 차이", "", "| 분석 | 완전쌍 | unit 수 | DID(점) | 조건부 95% 구간 |", "|---|---:|---:|---:|---|"]
    for x in results:
        lines.append(f"| {labels[x['comparison_id']]} | {x['n_complete_pairs']} | {x['n_unit_clusters']} | {fmt(x['did_points'])} | {fmt(x['ci95_low'])} ~ {fmt(x['ci95_high'])} |")
    lines += ["", f"주 비교에서 조기배정자 변화는 {fmt(primary['mean_change_early'])}점, 후속집단 변화는 {fmt(primary['mean_change_waitlist'])}점이며 그 차이는 **{fmt(primary['did_points'])}점**이다. 점수 차이를 백분율 향상으로 표현하지 않는다.", "", "구간은 unit CR1 군집표준오차와 t(G−1)를 사용한 근사치다. 추정 PS·매칭 선택의 불확실성은 포함하지 않고, 완전관측·고정매칭 표본에 조건부이다. 군집 수가 작고 공변량 불균형·차별적 결측 가능성이 남으므로 구간이 0을 넘는다는 이유만으로 교육의 실제 인과효과가 확정됐다고 결론짓지 않는다.", "", "두 사전 비교는 각각의 완전관측 쌍을 사용하므로 표본이 동일하지 않다. 유의하지 않은 사전 차이는 평행추세 입증이 아니다. 동일 평가자 민감도와 전체 평가자 공통표본 행은 정확히 같은 리더 쌍을 사용해, 리더 표본 제한과 평가자 구성 차이를 나눠 살펴본다.", "", "## 5. 강의에서 수정할 보고 문장", "", f"> 교육용 가상자료에서 사전 특성으로 {m['n_matched_pairs']}쌍을 매칭했다. 두 시점 자료가 있는 {primary['n_complete_pairs']}쌍의 다면점수 변화 차이는 {fmt(primary['did_points'])}점이었다. 다만 매칭 후 공변량 불균형과 표본 감소가 남아, 이 수치만으로 전체 리더에 대한 교육효과를 확정하지 않는다. 다음 운영에서는 비교대상 확보·추적응답·평가자 유지와 분석 설계를 보완한다.", "", "후속 설계 개선은 효과·p값을 보지 않고 사전 특성의 균형·비교가능성·운영상 제약을 기준으로 검토한다. 이 첫 결과의 seed·caliper·표본을 유의성에 맞춰 바꾸지 않았다.", "", "## 6. 근거 파일과 재현", "", "`matched_pairs.csv`, `propensity_scores.csv`, `balance_diagnostics.csv`, `analysis_panel.csv`, `did_results.csv`, `wave_summary.csv`, `attrition_diagnostics.csv`, `matching_summary.csv`, `complete_sample_balance.csv`가 근거다. 분석 가정·문헌은 [평가 사례 명세](../../planning/evaluation-case.md)에 있다.", "", "```bash", "Rscript analysis/run_psm_did.R", "python3 analysis/summarize_results.py", "```", ""]
    (out / "summary.md").write_text("\n".join(lines), encoding="utf-8")
    print(f"Summary verified: {len(used)} primary pairs; {matched_flags}/7 matched SMD flags; {complete_flags}/7 complete-sample SMD flags.")


if __name__ == "__main__":
    main()
