#!/usr/bin/env python3
"""Reproducible fictional HRD analysis. No network, installation, or hidden truth.

Attach this file plus the named CSV inputs to ChatGPT Enterprise. Examples:
  python 06_분석실행.py --mode reaction --input-dir /mnt/data --output-dir /mnt/data/reaction_results
  python 06_분석실행.py --mode psm-did --input-dir /mnt/data --output-dir /mnt/data/psm_results
The default input is the containing 10_시나리오실습 folder. Output defaults to a
new ./실습분석결과 folder; --replace is required before overwriting any result.
Dependencies: numpy, pandas, scipy (no automatic installation).
"""
import argparse
import hashlib
from html import escape
import json
from pathlib import Path
import sys

try:
    import numpy as np
    import pandas as pd
    import scipy
    from scipy.special import expit
    from scipy.stats import t as student_t
except ImportError as error:
    raise SystemExit("필요한 Python 라이브러리가 없어요. numpy, pandas, scipy 사용 가능 여부를 확인해 주세요. 자동 설치하지 않습니다. " + str(error))

COURSE = "SYN_COURSE_AI_LEADER_2027_01"
SCENARIO = "FAKE_HRD_LEADER_AI_2027_V1"
COVARIATES = ["pre_ai_score", "leader_tenure_years", "team_size", "digital_readiness",
              "prior_ai_hours", "manager_support", "workload_index"]
WAVES = ["PRE1", "PRE2", "PRE3", "POST1", "POST2"]
ITEMS = [f"q{i:02}" for i in range(1, 9)]
REACTION_ITEMS = ["relevance_1to5", "practice_1to5", "pace_1to5", "clarity_1to5", "transfer_intent_1to5"]
REACTION_LABELS = dict(zip(REACTION_ITEMS, ["업무 관련성", "실습의 도움", "진행 속도의 적절성", "설명의 이해 용이성", "현업 적용 의향"]))
PLAN = [
    ("primary_post2", "primary", "score_external_100", "PRE3", "POST2"),
    ("secondary_post1", "secondary", "score_external_100", "PRE3", "POST1"),
    ("placebo_pre1_pre2", "placebo", "score_external_100", "PRE1", "PRE2"),
    ("placebo_pre2_pre3", "placebo", "score_external_100", "PRE2", "PRE3"),
    ("sensitivity_stable_post2", "sensitivity", "score_stable_raters_100", "PRE3", "POST2"),
    ("sensitivity_all_same_sample_post2", "sensitivity", "score_external_100", "PRE3", "POST2"),
]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def find_input(root, name, optional=False):
    matches = sorted(p for p in root.rglob(name) if p.is_file() and not p.is_symlink())
    if optional and not matches:
        return None
    require(len(matches) == 1, f"{name}: 파일이 하나 필요해요. 실제 발견: {len(matches)}개")
    return matches[0]


def read(root, name, inputs, optional=False):
    path = find_input(root, name, optional)
    if path is None:
        return None
    frame = pd.read_csv(path, encoding="utf-8-sig")
    require(len(frame) > 0 and not frame.columns.duplicated().any(), f"비어 있거나 중복 열: {name}")
    for col, value in [("course_id", COURSE), ("scenario_id", SCENARIO)]:
        require(col in frame and frame[col].eq(value).all(), f"다른 사례가 섞였어요: {name}/{col}")
    require("is_synthetic" in frame and frame.is_synthetic.astype(str).str.lower().isin(["1", "true"]).all(), f"가상 표시가 없어요: {name}")
    inputs[name] = {"sha256": hashlib.sha256(path.read_bytes()).hexdigest(), "rows": len(frame)}
    return frame


def write(frame, path):
    frame = frame.copy()
    if "course_id" not in frame:
        frame["course_id"] = COURSE
    if "is_synthetic" not in frame:
        frame["is_synthetic"] = True
    frame.to_csv(path, index=False, encoding="utf-8-sig", lineterminator="\n", float_format="%.10f")


def write_chart(output, name, title, introduction, body, data):
    """One portable, deterministic HTML file; no JavaScript or external assets."""
    payload = json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False).replace("<", "\\u003c")
    page = f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}</title><style>
*{{box-sizing:border-box}}body{{margin:0;background:#f3f5f8;color:#17283c;font:16px/1.65 system-ui,sans-serif}}
main{{max-width:1040px;margin:auto;padding:32px 24px 64px}}h1{{font-size:clamp(1.7rem,4vw,2.5rem);line-height:1.3;margin:12px 0}}h2{{font-size:1.25rem;margin:0 0 16px}}h3{{font-size:1rem;margin:0}}
.badge{{display:inline-block;background:#dce9ef;padding:4px 12px;border-radius:16px;font-size:.85rem;font-weight:700}}
section,figure{{margin:24px 0;background:white;padding:24px;border:1px solid #d9e0e8;border-radius:16px}}figure section{{padding:0;border:0;margin:24px 0}}
p{{margin:12px 0}}.muted,figcaption{{color:#46596b;font-size:.9rem}}.legend{{display:flex;flex-wrap:wrap;gap:10px 20px;margin:16px 0}}.key{{display:inline-block;width:14px;height:14px;vertical-align:middle;margin-right:6px}}
.score-1{{background:#8b3038;color:white}}.score-2{{background:#b65a29;color:white}}.score-3{{background:#e2dbc5;color:#17283c}}.score-4{{background:#236d91;color:white}}.score-5{{background:#173c65;color:white}}
.stack{{display:flex;height:36px;width:100%;background:#edf1f5}}.stack-segment{{display:flex;justify-content:center;align-items:center;overflow:hidden;font-size:13px;flex:none}}
.axis{{display:flex;justify-content:space-between;font-size:12px;color:#46596b}}.row-heading{{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 6px}}.row-heading p{{margin:0}}code{{font-size:.8rem;overflow-wrap:anywhere}}
.table-scroll{{overflow-x:auto}}table{{border-collapse:collapse;width:100%;font-size:.9rem}}caption{{text-align:left;font-weight:700;margin-bottom:12px}}th,td{{padding:10px;border-bottom:1px solid #d9e0e8;text-align:right;white-space:nowrap}}th:first-child,td:first-child{{text-align:left}}thead{{background:#f3f5f8}}
.question{{border-left:5px solid #236d91}}.question p:last-child{{margin-bottom:0}}svg{{display:block;width:100%;height:auto}}svg text{{font-family:system-ui,sans-serif;fill:#17283c}}.plot-scroll{{overflow-x:auto}}.plot-scroll svg{{min-width:620px}}.plot-scroll:focus-visible,.table-scroll:focus-visible{{outline:3px solid #236d91;outline-offset:4px}}.metrics{{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px}}.metric{{padding:16px;background:#f3f5f8;border-radius:10px}}.metric strong{{display:block;font-size:1.5rem}}
@media(max-width:520px){{main{{padding:20px 14px 40px}}section,figure{{padding:16px}}.stack-segment{{font-size:0}}}}
@media print{{body{{background:white}}main{{max-width:none;padding:0}}section,figure{{break-inside:avoid}}}}
</style></head><body><main>
<span class="badge">가상 자료 · SCENARIO_V1</span><h1>{escape(title)}</h1><p>{introduction}</p>
{body}
<footer class="muted"><p>{COURSE} · 실제 교육 성과나 미래 예측이 아닌 실습용 가상 자료입니다. 도표·표의 표시값은 반올림되며, 계산값은 아래 HTML의 chart-data와 출처 CSV에서 대조할 수 있습니다.</p></footer>
<script id="chart-data" type="application/json">{payload}</script>
</main></body></html>
'''
    (output / name).write_text(page, encoding="utf-8")


def reaction_visualization(output):
    """Plot the same saved item statistics used by the text report."""
    statistics = pd.read_csv(output / "01_반응기술통계.csv", encoding="utf-8-sig")
    status = pd.read_csv(output / "02_반응응답현황.csv", encoding="utf-8-sig")
    all_response = status.loc[status.group.eq("all_attendees")].iloc[0]
    eligible, responses, nonresponses = (int(all_response[c]) for c in ["n_eligible", "n_respondents", "n_nonrespondents"])
    data = {"chart": "reaction_distribution", "is_synthetic": True,
            "sources": ["01_반응기술통계.csv", "02_반응응답현황.csv"],
            "eligible_attendees": eligible, "respondents": responses, "nonrespondents": nonresponses,
            "x_unit": "percent_of_valid_item_responses", "items": []}
    legend = ''.join(f'<span><i class="key score-{score}" aria-hidden="true"></i>{score}점</span>' for score in range(1, 6))
    bars, table_rows = [], []
    for item in REACTION_ITEMS:
        row = statistics.loc[statistics.item.eq(item)].iloc[0]
        valid, missing = int(row.n_valid), int(row.n_item_missing)
        counts = [int(row[f"n_score_{score}"]) for score in range(1, 6)]
        require(valid > 0 and sum(counts) == valid and valid + missing == responses, "시각화의 문항 분모가 달라요.")
        percentages = [100 * count / valid for count in counts]
        data["items"].append({"item": item, "label": REACTION_LABELS[item], "n_valid": valid,
                              "n_item_missing": missing, "counts_1to5": counts, "percentages_1to5": percentages})
        segments = ''.join(f'<span class="stack-segment score-{score}" data-mark="reaction-segment" data-item="{item}" data-score="{score}" data-count="{count}" data-valid="{valid}" style="width:{percent:.10f}%" aria-label="{score}점: {count}명, 유효 응답의 {percent:.1f}%">{count}</span>'
                           for score, (count, percent) in enumerate(zip(counts, percentages), 1))
        bars.append(f'<section aria-labelledby="{item}"><div class="row-heading"><div><h3 id="{item}">{REACTION_LABELS[item]}</h3><code>{item}</code></div><p>유효 N={valid}명 · 문항 결측 {missing}명</p></div><div class="stack">{segments}</div><div class="axis" aria-hidden="true"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div></section>')
        cells = ''.join(f'<td>{count}명 ({percent:.1f}%)</td>' for count, percent in zip(counts, percentages))
        table_rows.append(f'<tr><th scope="row">{REACTION_LABELS[item]}<br><code>{item}</code></th>{cells}<td>{valid}</td><td>{missing}</td></tr>')
    body = f'''<section><h2>응답 범위를 먼저 확인해요</h2><p>참석 {eligible}명 중 {responses}명 응답 · 설문 미응답 {nonresponses}명 · 응답률 {100 * responses / eligible:.1f}%</p><p class="muted">막대는 각 문항의 유효 응답만 100%로 놓았습니다. 문항 결측은 별도로 세며, 설문 미응답자와 구분합니다.</p></section>
<figure aria-labelledby="distribution-title"><h2 id="distribution-title">다섯 문항의 1~5점 분포</h2><p>가로축: 문항별 유효 응답 중 비율(%) · 구간 안 숫자: 응답자 수(명)</p><div class="legend" aria-label="점수 범례">{legend}</div><p class="muted">1점 = 전혀 그렇지 않다 · 5점 = 매우 그렇다</p><p id="reaction-scroll-help" class="muted">좁은 화면에서는 막대 안 숫자가 생략돼요. 정확한 인원과 비율은 아래 표에서 확인해 주세요. 표가 잘리면 좌우로 움직이거나, Tab으로 선택한 뒤 ←·→ 키를 눌러 보세요.</p>{''.join(bars)}<figcaption>출처: 01_반응기술통계.csv, 02_반응응답현황.csv (원자료: 01_반응설문.csv). 실습용 가상 자료이며 색과 함께 점수·인원·분모를 표시합니다.</figcaption></figure>
<section><div class="table-scroll" tabindex="0" role="region" aria-label="반응 문항별 점수 분포 표" aria-describedby="reaction-scroll-help"><table><caption>도표와 같은 데이터 — 점수별 인원과 유효 응답 대비 비율</caption><thead><tr><th scope="col">문항</th>{''.join(f'<th scope="col">{score}점</th>' for score in range(1, 6))}<th scope="col">유효 N(명)</th><th scope="col">문항 결측(명)</th></tr></thead><tbody>{''.join(table_rows)}</tbody></table></div></section>
<section class="question"><h2>읽고 판단해 볼까요?</h2><p>진행 속도의 1~2점 분포와 문항 결측을 함께 보면 어떤 추가 질문이 필요할까요? 속도 문항은 ‘빠르다’의 정도가 아니라 ‘적절했다’는 동의 정도입니다.</p><p>현업 적용 의향을 실제 적용 행동으로 해석할 수 있을까요? 미응답자의 반응이 응답자와 같다고 가정하지 말고, 콘텐츠 개선과 업무 지원을 나누어 적어 보세요. 만족도만으로 행동 변화나 인과효과를 판단하지 않습니다.</p></section>'''
    write_chart(output, "18_반응분포_시각화.html", "반응을 평균과 분포로 읽기", "점수마다 몇 명이 응답했는지 살펴보고, 다음 운영에서 확인할 질문을 정해 보세요.", body, data)


def did_visualization(output):
    """Use endpoint-complete pairs only, consistently for both arms and waves."""
    detail = pd.read_csv(output / "11_주비교_쌍별변화.csv", encoding="utf-8-sig")
    results = pd.read_csv(output / "08_DID결과.csv", encoding="utf-8-sig")
    primary = results.loc[results.comparison_id.eq("primary_post2")].iloc[0]
    complete = detail[detail.complete_pair.astype(str).str.lower().eq("true")]
    n, units = len(complete), int(complete.unit_id.nunique())
    require(n == primary.n_complete_pairs and units == primary.n_unit_clusters, "시각화의 주 비교 표본이 결과표와 달라요.")
    require(complete[["attendee_from", "attendee_to", "nonattendee_from", "nonattendee_to"]].notna().all().all(), "시각화의 완전쌍에 결측이 있어요.")
    before, after = str(primary.from_wave), str(primary.to_wave)
    estimate, low, high = (float(primary[c]) for c in ["did_points", "ci95_low", "ci95_high"])
    data = {"chart": "primary_complete_did", "is_synthetic": True,
            "sources": ["11_주비교_쌍별변화.csv", "08_DID결과.csv"],
            "comparison_id": "primary_post2", "outcome": str(primary.outcome),
            "from_wave": before, "to_wave": after, "n_matched_pairs": len(detail), "n_complete_pairs": n,
            "n_leaders_analyzed": 2 * n, "n_unit_clusters": units, "score_unit": "points_0_to_100",
            "series": [], "did_points": estimate, "ci95_low": low, "ci95_high": high,
            "uncertainty_scope": str(primary.uncertainty_scope)}
    # A fixed 0–100 outcome axis prevents visual exaggeration of the changes.
    grid = ''.join(f'<line x1="100" x2="760" y1="{390 - score * 3.2:.2f}" y2="{390 - score * 3.2:.2f}" stroke="#d9e0e8"/><text x="85" y="{395 - score * 3.2:.2f}" text-anchor="end" font-size="14">{score}</text>' for score in range(0, 101, 20))
    marks, table_rows, metrics = [], [], []
    for arm, label, color in [("attendee", "참석", "#174e86"), ("nonattendee", "불참", "#a74622")]:
        values = [float(complete[f"{arm}_{endpoint}"].mean()) for endpoint in ["from", "to"]]
        change = float(complete[f"{arm}_change"].mean())
        require(np.isclose(values[1] - values[0], change, atol=1e-8), "시각화의 전후 변화가 원자료와 달라요.")
        data["series"].append({"arm": arm, "label": label, "n_each_wave": n, "means": values, "mean_change": change})
        ys = [390 - value * 3.2 for value in values]
        dash = ' stroke-dasharray="8 5"' if arm == "nonattendee" else ''
        marks.append(f'<line x1="200" x2="660" y1="{ys[0]:.10f}" y2="{ys[1]:.10f}" stroke="{color}" stroke-width="3"{dash}/>')
        for x, y, wave, value in zip([200, 660], ys, [before, after], values):
            attrs = f'data-mark="mean-point" data-arm="{arm}" data-wave="{escape(wave)}" data-value="{value:.10f}" data-n="{n}"'
            shape = f'<circle {attrs} cx="{x}" cy="{y:.10f}" r="6" fill="{color}"/>' if arm == "attendee" else f'<rect {attrs} x="{x - 6}" y="{y - 6:.10f}" width="12" height="12" fill="{color}"/>'
            label_y = y - 18 if arm == "attendee" else y + 29
            marks.append(shape + f'<text x="{x}" y="{label_y:.2f}" text-anchor="middle" font-size="16">{label} {value:.2f}</text>')
        table_rows.append(f'<tr><th scope="row">{label}</th><td>{n}</td><td>{values[0]:.6f}</td><td>{values[1]:.6f}</td><td>{change:+.6f}</td></tr>')
        metrics.append(f'<div class="metric">{label} 평균 변화<strong>{change:+.2f}점</strong></div>')
    require(np.isclose(data["series"][0]["mean_change"] - data["series"][1]["mean_change"], estimate, atol=1e-8), "시각화의 DID가 결과표와 달라요.")
    xmin, xmax = min(-1, int(np.floor(low)) - 1), max(1, int(np.ceil(high)) + 1)
    position = lambda value: 100 + (value - xmin) / (xmax - xmin) * 660
    data["ci_axis_limits"] = [xmin, xmax]
    step = max(1, int(np.ceil((xmax - xmin) / 8)))
    ticks = sorted(set(range(xmin, xmax + 1, step)) | {0, xmax})
    ci_ticks = ''.join(f'<line x1="{position(value):.10f}" x2="{position(value):.10f}" y1="120" y2="126" stroke="#46596b"/><text x="{position(value):.10f}" y="148" text-anchor="middle" font-size="14">{value}</text>' for value in ticks)
    body = f'''<section><h2>전후 모두 같은 사람을 비교해요</h2><p>매칭 {len(detail)}쌍 중 {escape(before)}·{escape(after)}가 양쪽 리더에게 모두 있는 <strong>{n}쌍·{2 * n}명·{units}개 운영단위</strong>만 사용했습니다. 각 군 {n}명으로 두 시점의 분모가 같습니다.</p><p class="muted">끝 시점 결측으로 제외된 {len(detail) - n}쌍은 전후 평균과 DID 모두에서 제외했습니다. 재매칭·결측 대체는 하지 않았습니다.</p></section>
<figure aria-labelledby="means-title"><h2 id="means-title">동일 완전쌍 표본의 전후 평균</h2><p>세로축: 다면평가 평균(0~100점) · 가로축: 주 비교 시점 · 분모: 매 시점 각 군 {n}명</p><p>● 파란 실선 = 참석 · ■ 주황 점선 = 불참</p><p id="means-scroll-help" class="muted">좁은 화면에서는 그림과 표를 좌우로 움직여 보세요. Tab으로 선택한 뒤 ←·→ 키로도 이동할 수 있어요. 정확한 값은 바로 아래 표에서 확인해 주세요.</p><div class="plot-scroll" tabindex="0" role="region" aria-label="동일 완전쌍의 전후 평균 그림" aria-describedby="means-scroll-help"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 460" role="img" aria-labelledby="mean-svg-title mean-svg-desc"><title id="mean-svg-title">같은 완전쌍의 참석·불참 집단 평균</title><desc id="mean-svg-desc">{n}쌍에서 {escape(before)}와 {escape(after)}를 비교합니다. 정확한 값은 바로 아래 데이터 표에 있습니다.</desc>{grid}{''.join(marks)}<text x="40" y="35" font-size="15">평균 점수(점)</text><text x="200" y="425" text-anchor="middle" font-size="16">{escape(before)} · 사전</text><text x="660" y="425" text-anchor="middle" font-size="16">{escape(after)} · 사후</text></svg></div><figcaption>출처: 11_주비교_쌍별변화.csv의 complete_pair=True 행. 시점마다 표본이 달라지는 평균을 연결하지 않았습니다. 실습용 가상 자료입니다.</figcaption></figure>
<section><div class="table-scroll" tabindex="0" role="region" aria-label="동일 완전쌍의 전후 평균 표" aria-describedby="means-scroll-help"><table><caption>도표와 같은 데이터 — 동일 완전쌍의 집단 평균</caption><thead><tr><th scope="col">집단</th><th scope="col">매 시점 N(명)</th><th scope="col">{escape(before)} 평균(점)</th><th scope="col">{escape(after)} 평균(점)</th><th scope="col">평균 변화(점)</th></tr></thead><tbody>{''.join(table_rows)}</tbody></table></div></section>
<figure aria-labelledby="did-title"><h2 id="did-title">두 집단의 변화량 차이(DID)</h2><div class="metrics">{''.join(metrics)}<div class="metric">참석 변화 − 불참 변화<strong>{estimate:+.2f}점</strong></div></div><p>가로축: DID(점) · 점: 추정치 · 선: 조건부 95% 구간 · 점선: 차이 0점</p><p id="did-scroll-help" class="muted">좁은 화면에서는 그림과 표를 좌우로 움직여 보세요. Tab으로 선택한 뒤 ←·→ 키로도 이동할 수 있어요. 정확한 값은 바로 아래 표에서 확인해 주세요.</p><div class="plot-scroll" tabindex="0" role="region" aria-label="DID 추정치와 조건부 95% 구간 그림" aria-describedby="did-scroll-help"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 190" role="img" aria-labelledby="ci-svg-title ci-svg-desc"><title id="ci-svg-title">DID 추정치와 조건부 95% 구간</title><desc id="ci-svg-desc">DID {estimate:.6f}점, 조건부 95% 구간 {low:.6f}~{high:.6f}점. {n}쌍, {units}개 운영단위.</desc><line x1="100" x2="760" y1="120" y2="120" stroke="#46596b"/>{ci_ticks}<line x1="{position(0):.10f}" x2="{position(0):.10f}" y1="40" y2="120" stroke="#46596b" stroke-dasharray="4 4"/><line data-mark="did-ci" data-low="{low:.10f}" data-high="{high:.10f}" x1="{position(low):.10f}" x2="{position(high):.10f}" y1="80" y2="80" stroke="#174e86" stroke-width="4"/><circle data-mark="did-estimate" data-value="{estimate:.10f}" cx="{position(estimate):.10f}" cy="80" r="7" fill="#174e86"/><text x="{position(estimate):.10f}" y="48" text-anchor="middle" font-size="16">{estimate:+.2f}점 · 95% 구간 {low:.2f}~{high:.2f}점</text><text x="430" y="178" text-anchor="middle" font-size="14">변화의 차이(점; 퍼센트 아님)</text></svg></div><figcaption>출처: 08_DID결과.csv의 primary_post2 행, 11_주비교_쌍별변화.csv. 분모: 동일 {n}쌍·{2 * n}명, 군집: {units}개 운영단위. 실습용 가상 자료입니다.</figcaption><div class="table-scroll" tabindex="0" role="region" aria-label="DID와 조건부 95% 구간 표" aria-describedby="did-scroll-help"><table><caption>조건부 구간의 수치</caption><thead><tr><th scope="col">비교</th><th scope="col">DID(점)</th><th scope="col">95% 하한(점)</th><th scope="col">95% 상한(점)</th></tr></thead><tbody><tr><th scope="row">{escape(before)} → {escape(after)}</th><td>{estimate:.6f}</td><td>{low:.6f}</td><td>{high:.6f}</td></tr></tbody></table></div></figure>
<section class="question"><h2>어디까지 말할 수 있을까요?</h2><p>이 구간은 운영단위 CR1과 t(G−1)을 사용하며, 추정된 성향점수·고정 매칭·완전 관측 표본에 조건부입니다. 성향점수 추정과 매칭 선택 전체의 불확실성을 포함하지 않습니다.</p><p>참석은 무작위가 아닙니다. 잔여 불균형·결측·미측정 시간변화 요인·다른 교육·학습 공유·평가자 변화가 남을 수 있습니다. 전체 240명의 확정적 인과효과나 오늘 만든 콘텐츠의 실제 효과로 해석하지 않습니다.</p><p>이 그림만으로 평행추세가 확인됐다고 할 수 있을까요? 07_공변량균형.csv, 09_결측탈락.csv와 08_DID결과.csv의 사전 비교·동일 평가자 민감도를 확인한 뒤 결론에 남길 한계를 적어 보세요.</p></section>'''
    write_chart(output, "19_DID변화_시각화.html", "같은 표본의 전후 변화를 비교하기", "참석·불참 집단의 변화를 먼저 읽고, 그 차이를 어떤 범위까지 해석할지 판단해 보세요.", body, data)


def validate_leaders(leaders):
    require(len(leaders) == 240 and leaders.leader_id.nunique() == 240, "전체 리더는 중복 없는 240명이어야 해요.")
    require(leaders.attended.isin([0, 1]).all() and leaders.attended.sum() == 90, "참석 기준을 확인해 주세요.")
    require(leaders.attended.eq((leaders.attendance_hours > 0).astype(int)).all(), "출석시간과 참석 여부가 달라요.")
    require(leaders.completed.eq((leaders.attendance_hours >= 9.6).astype(int)).all(), "수료 기준은 9.6시간 이상이에요.")
    require(leaders.completed.sum() == 74 and leaders.invited_to_course.sum() == 96, "초대·수료 집계를 확인해 주세요.")
    require(leaders.unit_id.nunique() == 24 and leaders.business_context_code.nunique() == 8, "조직 단위를 확인해 주세요.")
    require(not leaders[COVARIATES].isna().any().any() and np.isfinite(leaders[COVARIATES]).all().all(), "PS 사전변수에 결측이 있어요.")


def code_text(text):
    """Transparent lexical draft, not human labels or a validated classifier."""
    text = "" if pd.isna(text) else str(text).strip()
    if not text:
        return {"draft_sentiment": "missing", "draft_topics": "", "evidence_terms": "", "requires_review": True}
    if text.startswith("[가상 응답] 업무 맥락:"):
        text = text.split(". ", 1)[-1]  # Do not count the repeated scenario prefix as learner evidence.
    uncertain_terms = [s for s in ["아직", "판단하기 어렵", "관찰하지 못", "더 관찰", "같은 조건", "같은 기준으로"] if s in text]
    positive = [s for s in ["도움", "유용", "명확", "수월", "구체적", "잘된", "함께 정해", "근거를 공유"] if s in text]
    negative = [s for s in ["어려", "부족", "불명확", "빨라", "늦었", "못했", "미뤄", "문제", "더 필요"] if s in text]
    label = "uncertain" if uncertain_terms else "mixed" if positive and negative else "positive" if positive else "negative" if negative else "neutral"
    terms = uncertain_terms if uncertain_terms else positive + negative
    topic_terms = {"pace_practice": ["속도", "시간", "연습", "실습", "복습"],
                   "evidence_review": ["근거", "검토", "확인", "기준"],
                   "coaching": ["코칭", "피드백", "면담", "질문"],
                   "work_transfer_support": ["업무", "현업", "적용", "승인", "접근", "역할", "협업"]}
    topics = [k for k, values in topic_terms.items() if any(v in text for v in values)]
    return {"draft_sentiment": label, "draft_topics": "|".join(topics),
            "evidence_terms": "|".join(terms), "requires_review": True}


def text_tables(frame, text_col):
    coded = pd.concat([frame.reset_index(drop=True), pd.DataFrame([code_text(v) for v in frame[text_col]])], axis=1)
    rows = []
    n_text = int(coded.draft_sentiment.ne("missing").sum())
    for label in ["positive", "negative", "mixed", "neutral", "uncertain", "missing"]:
        count = int(coded.draft_sentiment.eq(label).sum())
        rows.append({"kind": "draft_sentiment", "code": label, "count": count,
                     "n_all_records": len(frame), "n_nonempty_text": n_text,
                     "percent_of_all_records": 100 * count / len(frame),
                     "note": "키워드 규칙의 검토 전 초안; 사람이 판정한 정답이나 효과 증거가 아님"})
    for topic in ["pace_practice", "evidence_review", "coaching", "work_transfer_support"]:
        count = int(coded.draft_topics.str.split("|").map(lambda x: topic in x).sum())
        rows.append({"kind": "draft_topic_multiple_allowed", "code": topic, "count": count,
                     "n_all_records": len(frame), "n_nonempty_text": n_text,
                     "percent_of_all_records": 100 * count / len(frame),
                     "note": "복수 코드 허용; 주제 비율의 합은 100%를 넘을 수 있음"})
    return coded, pd.DataFrame(rows)


def reaction_analysis(leaders, survey, output):
    require(len(survey) == 72 and survey.response_id.nunique() == 72 and survey.leader_id.nunique() == 72, "반응 설문 응답은 중복 없는 72명이에요.")
    attendees = leaders[leaders.attended == 1].set_index("leader_id")
    require(survey.leader_id.isin(attendees.index).all(), "불참자가 수강 반응에 섞였어요.")
    require(survey.completed.eq(survey.leader_id.map(attendees.completed)).all(), "반응 설문의 수료 여부가 출결과 달라요.")
    require(survey.content_version.eq("SCENARIO_V1").all(), "공통 모의 운영 버전을 확인해 주세요.")
    rows = []
    for item in REACTION_ITEMS:
        value = pd.to_numeric(survey[item], errors="raise").dropna()
        require(value.between(1, 5).all() and value.eq(value.round()).all(), "설문 점수는 1~5 정수예요.")
        rows.append({"item": item, "n_response_rows": len(survey), "n_valid": len(value),
                     "n_item_missing": int(survey[item].isna().sum()), "mean_1to5": value.mean(),
                     "median_1to5": value.median(), "sd_1to5": value.std(ddof=1),
                     "n_positive_4or5": int((value >= 4).sum()), "positive_percent_valid": 100 * (value >= 4).mean(),
                     **{f"n_score_{score}": int(value.eq(score).sum()) for score in range(1, 6)}})
    status = []
    for group in ["all_attendees", "completed", "partial"]:
        target = attendees if group == "all_attendees" else attendees[attendees.completed == (1 if group == "completed" else 0)]
        n_response = int(survey.leader_id.isin(target.index).sum())
        status.append({"group": group, "n_eligible": len(target), "n_respondents": n_response,
                       "n_nonrespondents": len(target) - n_response, "response_percent": 100 * n_response / len(target)})
    coded, counts = text_tables(survey, "open_comment")
    write(pd.DataFrame(rows), output / "01_반응기술통계.csv")
    write(pd.DataFrame(status), output / "02_반응응답현황.csv")
    write(coded, output / "03_반응텍스트코딩.csv")
    write(counts, output / "04_반응텍스트빈도.csv")
    reaction_visualization(output)
    result = {"eligible_attendees": 90, "responses": 72, "nonresponses": 18,
              "response_rate_percent": 80.0, "nonempty_comments": int(coded.draft_sentiment.ne("missing").sum()),
              "item_statistics": rows, "response_groups": status,
              "draft_sentiment_counts": coded.draft_sentiment.value_counts().sort_index().to_dict(),
              "interpretation": "SCENARIO_V1의 가상 반응; 키워드 감정분류는 전부 사람 검토 필요; 만족도는 행동 변화나 인과효과가 아님"}
    report = ["# 반응 평가 결과를 읽어 볼까요?", "", "이 자료는 공통 모의 운영 버전 SCENARIO_V1에 대한 가상 설문이에요. 여러분이 만든 콘텐츠의 실제 성과가 아니에요.",
              "", "참석한 90명 중 72명이 응답했고, 18명은 응답하지 않았어요. 응답률은 80%예요. 수료자 74명을 전체 분모로 쓰면 안 돼요.", "",
              "| 문항 | 유효 응답 | 문항 결측 | 평균(1~5) | 4~5점 비율 |", "|---|---:|---:|---:|---:|"]
    for row in rows:
        report.append(f"| {row['item']} | {row['n_valid']} | {row['n_item_missing']} | {row['mean_1to5']:.2f} | {row['positive_percent_valid']:.1f}% |")
    report += ["", "평균과 함께 점수별 분포도 확인해 주세요. 빈칸은 0점이 아니며, 문항마다 분모가 달라요.",
               "", f"자유의견은 {result['nonempty_comments']}건이 있어요. 자동 코딩은 키워드 규칙의 초안이에요. 긍정·부정·혼합·중립·판단 유보를 구분하고, 원문과 근거 표현을 직접 대조해 수정해 주세요. 모든 행의 requires_review는 True로 남겨 뒀어요.",
               "", "응답자와 미응답자의 만족도가 같다고 가정하지 마세요. 콘텐츠의 개선 사항과 자료 접근·업무 시간 같은 비교육 지원을 나눠 적어 주세요."]
    (output / "16_반응결과_읽기.md").write_text("\n".join(report) + "\n", encoding="utf-8")
    return result


def aggregate_multirater(raw, panel):
    require(len(raw) == 10800 and raw.form_id.nunique() == 10800, "다면평가 폼의 수나 ID를 확인해 주세요.")
    require(len(panel) == 1200 and not panel.duplicated(["leader_id", "wave_id"]).any(), "패널은 리더×5시점 1,200행이에요.")
    values = raw[ITEMS].apply(pd.to_numeric, errors="raise")
    require(((values.isna()) | (values.between(1, 5) if hasattr(values, 'between') else ((values >= 1) & (values <= 5)))).all().all(), "다면 문항 범위 오류")
    domains = pd.DataFrame({str(i): values.iloc[:, i * 2:i * 2 + 2].mean(axis=1) for i in range(4)})
    valid = values.notna().sum(axis=1).ge(6) & domains.notna().all(axis=1)
    require(valid.astype(int).eq(raw.valid_form).all(), "유효폼 표시와 재계산이 달라요.")
    forms = pd.concat([raw[["leader_id", "wave_id", "rater_role", "same_rater_as_pre3"]], domains], axis=1)[valid]
    results = panel[["leader_id", "wave_id"]].copy()
    for target, stable in [("score_external_100", False), ("score_stable_raters_100", True)]:
        selected = forms[(forms.rater_role != "self") & ((forms.same_rater_as_pre3 == 1) if stable else True)]
        means = selected.groupby(["leader_id", "wave_id", "rater_role"])[["0", "1", "2", "3"]].mean()
        counts = selected.groupby(["leader_id", "wave_id", "rater_role"]).size()
        scores = []
        for leader, wave in zip(panel.leader_id, panel.wave_id):
            required = [("manager", 1, .25), ("peer", 1, .25), ("report", 3, .50)]
            good = all(counts.get((leader, wave, role), 0) >= minimum for role, minimum, _ in required)
            score = (sum(weight * means.loc[(leader, wave, role)].mean() for role, _, weight in required) - 1) * 25 if good else np.nan
            scores.append(score)
        results[target] = scores
        require(np.allclose(results[target], panel[target], rtol=0, atol=0.000001, equal_nan=True), f"원문 재채점과 패널의 {target}이 달라요.")
    return results


def pooled_sd(a, b):
    return np.sqrt(((len(a) - 1) * np.var(a, ddof=1) + (len(b) - 1) * np.var(b, ddof=1)) / (len(a) + len(b) - 2))


def fit_propensity(leaders):
    """Unpenalized binomial logit, explicit Newton/IRLS with convergence check."""
    cov = leaders[COVARIATES].to_numpy(float)
    standardized = (cov - cov.mean(axis=0)) / cov.std(axis=0, ddof=1)
    dummies = pd.get_dummies(leaders.business_context_code, drop_first=True).to_numpy(float)
    matrix = np.column_stack([np.ones(len(leaders)), standardized, dummies])
    response = leaders.attended.to_numpy(float)
    require(np.linalg.matrix_rank(matrix) == matrix.shape[1], "PS 설계행렬의 열이 서로 겹쳐요.")
    beta = np.zeros(matrix.shape[1])
    for iteration in range(100):
        mu = expit(matrix @ beta)
        weight = mu * (1 - mu)
        require(weight.min() > 1e-12, "PS 분리 또는 수치 불안정이에요. 대체 모형으로 자동 변경하지 않습니다.")
        step = np.linalg.solve(matrix.T @ (weight[:, None] * matrix), matrix.T @ (response - mu))
        beta += step
        if np.max(np.abs(step)) < 1e-10:
            break
    else:
        raise ValueError("PS가 수렴하지 않았어요. 결과에 맞춰 모형을 바꾸지 않습니다.")
    logit = matrix @ beta
    treatment = response.astype(bool)
    spread = pooled_sd(logit[treatment], logit[~treatment])
    lower = max(logit[treatment].min(), logit[~treatment].min())
    upper = min(logit[treatment].max(), logit[~treatment].max())
    require(lower <= upper, "두 집단의 공통지지영역이 없어요.")
    return logit, expit(logit), 0.2 * spread, lower, upper, iteration + 1


def match(leaders, logit, score, caliper, lower, upper):
    treated = leaders.attended.to_numpy(bool)
    eligible = (logit >= lower) & (logit <= upper)
    available = set(np.flatnonzero(~treated & eligible))
    pairs = []
    for i in sorted(np.flatnonzero(treated & eligible), key=lambda i: (-logit[i], leaders.iloc[i].leader_id)):
        candidates = [j for j in available if leaders.iloc[j].unit_id == leaders.iloc[i].unit_id and abs(logit[i] - logit[j]) <= caliper + 1e-12]
        if not candidates:
            continue
        j = min(candidates, key=lambda j: (abs(logit[i] - logit[j]), leaders.iloc[j].leader_id))
        available.remove(j)
        pairs.append({"pair_id": f"PAIR{len(pairs)+1:03d}", "unit_id": leaders.iloc[i].unit_id,
                      "business_context_code": leaders.iloc[i].business_context_code,
                      "attendee_leader_id": leaders.iloc[i].leader_id, "nonattendee_leader_id": leaders.iloc[j].leader_id,
                      "attendee_propensity_score": score[i], "nonattendee_propensity_score": score[j],
                      "attendee_logit_propensity": logit[i], "nonattendee_logit_propensity": logit[j],
                      "absolute_logit_distance": abs(logit[i] - logit[j]), "caliper_logit": caliper})
    require(len(pairs) > 0, "고정 규칙 안에서 매칭쌍을 찾지 못했어요.")
    return pd.DataFrame(pairs), eligible


def pair_changes(pairs, panel, outcome, start, end):
    lookup = panel.set_index(["leader_id", "wave_id"])[outcome]
    detail = pairs[["pair_id", "unit_id", "attendee_leader_id", "nonattendee_leader_id"]].copy()
    for arm in ["attendee", "nonattendee"]:
        for label, wave in [("from", start), ("to", end)]:
            detail[f"{arm}_{label}"] = [lookup.get((leader, wave), np.nan) for leader in detail[f"{arm}_leader_id"]]
        detail[f"{arm}_change"] = detail[f"{arm}_to"] - detail[f"{arm}_from"]
    detail["pair_did"] = detail.attendee_change - detail.nonattendee_change
    detail["own_outcome_complete_pair"] = detail[["attendee_from", "attendee_to", "nonattendee_from", "nonattendee_to"]].notna().all(axis=1)
    detail["complete_pair"] = detail.own_outcome_complete_pair
    return detail


def cluster_mean(detail):
    n, groups = len(detail), detail.unit_id.nunique()
    require(n >= 2 and groups >= 2, "구간 추정에 필요한 완전쌍·운영단위가 부족해요.")
    estimate = detail.pair_did.mean()
    scores = (detail.pair_did - estimate).groupby(detail.unit_id).sum()
    se = np.sqrt(groups / (groups - 1) * np.sum(scores ** 2) / n ** 2)
    critical = student_t.ppf(.975, df=groups - 1)
    return {"n_complete_pairs": n, "n_leaders_analyzed": 2 * n, "n_unit_clusters": groups,
            "mean_change_attendee": detail.attendee_change.mean(), "mean_change_nonattendee": detail.nonattendee_change.mean(),
            "did_points": estimate, "unit_cluster_se_cr1": se, "t_df": groups - 1,
            "ci95_low": estimate - critical * se, "ci95_high": estimate + critical * se,
            "p_value_two_sided": 2 * student_t.sf(abs(estimate / se), groups - 1) if se else float(estimate == 0)}


def balance(leaders, pairs, complete_pairs):
    treated = leaders.attended.eq(1)
    variables = {c: leaders[c].astype(float) for c in COVARIATES}
    for field in ["business_context_code", "unit_id"]:
        variables.update({f"{field}={level}": leaders[field].eq(level).astype(float) for level in sorted(leaders[field].unique())})
    subsets = {"before": (treated, ~treated),
               "matched": (leaders.leader_id.isin(pairs.attendee_leader_id), leaders.leader_id.isin(pairs.nonattendee_leader_id)),
               "primary_complete": (leaders.leader_id.isin(complete_pairs.attendee_leader_id), leaders.leader_id.isin(complete_pairs.nonattendee_leader_id))}
    rows = []
    for variable, values in variables.items():
        denominator = pooled_sd(values[treated], values[~treated])
        for stage, (a, b) in subsets.items():
            difference = values[a].mean() - values[b].mean()
            smd = difference / denominator if denominator else (0.0 if difference == 0 else np.nan)
            rows.append({"stage": stage, "variable": variable, "n_attendee": int(a.sum()), "n_nonattendee": int(b.sum()),
                         "mean_attendee": values[a].mean(), "mean_nonattendee": values[b].mean(),
                         "original_pooled_sd_fixed": denominator, "smd": smd, "abs_smd": abs(smd),
                         "flag_abs_smd_gt_0_10": abs(smd) > .1})
    return pd.DataFrame(rows)


def psm_analysis(leaders, roster, raw, panel, comments, output):
    require(set(roster.leader_id) == set(leaders.leader_id), "사전명부의 대상이 달라요.")
    require(not any(c in roster for c in ["attended", "completed", "post_quiz_score", "attendance_hours"]), "사전명부에 사후 정보가 섞였어요.")
    left = leaders.sort_values("leader_id").reset_index(drop=True)
    right = roster.sort_values("leader_id").reset_index(drop=True)
    require(left[COVARIATES].equals(right[COVARIATES]), "PS 사전값이 사전명부와 달라요.")
    require(right.baseline_date.eq("2027-07-27").all(), "사전 기준일을 확인해 주세요.")
    require(panel.leader_id.isin(left.leader_id).all() and set(panel.wave_id) == set(WAVES), "패널의 리더·시점이 달라요.")
    require(panel.attended.eq(panel.leader_id.map(left.set_index("leader_id").attended)).all(), "패널의 참석 구분이 출결과 달라요.")
    require(raw.leader_id.isin(left.leader_id).all(), "다면 원자료에 다른 리더가 있어요.")
    recalc = aggregate_multirater(raw, panel)
    write(recalc, output / "12_다면점수_재집계.csv")
    logit, score, caliper, lower, upper, iterations = fit_propensity(left)
    pairs, eligible = match(left, logit, score, caliper, lower, upper)
    scores = left[["leader_id", "unit_id", "business_context_code", "attended"]].copy()
    scores["propensity_score"] = score
    scores["logit_propensity"] = logit
    scores["within_global_support"] = eligible
    scores["global_support_lower_logit"] = lower
    scores["global_support_upper_logit"] = upper
    scores["caliper_logit"] = caliper
    pair_map = {row.attendee_leader_id: row.pair_id for row in pairs.itertuples()}
    pair_map.update({row.nonattendee_leader_id: row.pair_id for row in pairs.itertuples()})
    scores["pair_id"] = scores.leader_id.map(pair_map)
    scores["matched"] = scores.pair_id.notna()
    details = {comparison: pair_changes(pairs, panel, outcome, start, end) for comparison, _, outcome, start, end in PLAN}
    common = details["primary_post2"].own_outcome_complete_pair & details["sensitivity_stable_post2"].own_outcome_complete_pair
    for comparison in ["sensitivity_stable_post2", "sensitivity_all_same_sample_post2"]:
        details[comparison]["complete_pair"] = common
    rows, attrition = [], []
    for comparison, role, outcome, start, end in PLAN:
        detail = details[comparison]
        valid = detail[detail.complete_pair]
        fit = cluster_mean(valid)
        rows.append({"comparison_id": comparison, "role": role, "outcome": outcome, "from_wave": start, "to_wave": end,
                     "n_matched_pairs_fixed": len(pairs), "n_own_outcome_complete_pairs": int(detail.own_outcome_complete_pair.sum()),
                     "n_excluded_pairs": len(pairs) - len(valid), **fit,
                     "uncertainty_scope": "conditional on fitted PS, selected matches and endpoint-complete pairs",
                     "interpretation": "observational matched complete-sample comparison; no causal certainty for all240"})
        for arm in ["attendee", "nonattendee"]:
            own = detail[[f"{arm}_from", f"{arm}_to"]].notna().all(axis=1)
            attrition.append({"comparison_id": comparison, "arm": arm, "n_fixed_matched_leaders": len(pairs),
                              "n_own_endpoints_complete": int(own.sum()),
                              "n_own_endpoint_missing": int((~own).sum()),
                              "n_lost_only_partner_missing": int(own.sum() - detail.own_outcome_complete_pair.sum()),
                              "n_lost_for_common_outcome_sample": int(detail.own_outcome_complete_pair.sum() - len(valid)),
                              "n_retained_in_complete_pairs": len(valid), "imputation_or_rematching": "none"})
    primary = details["primary_post2"]
    complete_pairs = primary[primary.complete_pair]
    diagnostics = balance(left, pairs, complete_pairs)
    wave_rows = []
    for population, ids in [("full_population", set(left.leader_id)),
                            ("matched_fixed", set(pairs.attendee_leader_id) | set(pairs.nonattendee_leader_id)),
                            ("primary_complete", set(complete_pairs.attendee_leader_id) | set(complete_pairs.nonattendee_leader_id))]:
        for wave in WAVES:
            for arm in [1, 0]:
                select_ids = set(left.loc[left.attended.eq(arm) & left.leader_id.isin(ids), "leader_id"])
                values = panel.loc[panel.leader_id.isin(select_ids) & panel.wave_id.eq(wave), "score_external_100"]
                wave_rows.append({"population": population, "wave_id": wave, "attended": arm,
                                  "n_target_leaders": len(select_ids), "n_valid_scores": int(values.notna().sum()),
                                  "n_missing_scores": len(select_ids) - int(values.notna().sum()),
                                  "mean_score": values.mean(), "sd_score": values.std(ddof=1)})
    for frame, name in [(scores, "05_성향점수.csv"), (pairs, "06_매칭쌍.csv"), (diagnostics, "07_공변량균형.csv"),
                        (pd.DataFrame(rows), "08_DID결과.csv"), (pd.DataFrame(attrition), "09_결측탈락.csv"),
                        (pd.DataFrame(wave_rows), "10_시점별요약.csv"), (primary, "11_주비교_쌍별변화.csv")]:
        write(frame, output / name)
    if comments is not None:
        require(comments.comment_id.is_unique and comments.form_id.isin(raw.form_id).all(), "주관식 원문 ID 연결을 확인해 주세요.")
        coded, counts = text_tables(comments, "comment_text")
        coded["attended"] = coded.leader_id.map(left.set_index("leader_id").attended)
        write(coded, output / "13_다면주관식_코딩.csv")
        write(counts, output / "14_다면주관식_빈도.csv")
    primary_row = rows[0]
    did_visualization(output)
    flagged = diagnostics[(diagnostics.stage == "primary_complete") & diagnostics.flag_abs_smd_gt_0_10]
    result = {"n_leaders": 240, "n_attendees": 90, "n_nonattendees": 150, "n_matched_pairs": len(pairs),
              "n_attendees_in_support": int((eligible & left.attended.eq(1)).sum()),
              "n_nonattendees_in_support": int((eligible & left.attended.eq(0)).sum()),
              "ps_iterations": iterations, "caliper_logit": caliper, "global_support_logit": [lower, upper],
              "raw_forms_rescored": len(raw), "panel_rows_verified": len(panel),
              "primary": primary_row, "comparisons": rows,
              "primary_balance_flagged_variables": flagged.variable.tolist(),
              "max_abs_smd_primary": float(diagnostics.loc[diagnostics.stage.eq("primary_complete"), "abs_smd"].max()),
              "text_coding": "all supplied multi-rater comments receive review-required lexical draft labels; optional input"}
    report = ["# 비슷한 사람끼리 전후 변화를 비교해 볼까요?", "",
              "이 결과는 원자료로 성향점수를 새로 추정하고, 미리 정한 규칙으로 매칭한 뒤 DID를 계산한 값이에요. 제공된 매칭쌍을 그대로 읽은 계산이 아니에요.", "",
              f"전체 240명 중 참석 90명과 불참 150명을 비교했어요. 공통지지영역 안에서 같은 운영단위의 리더를 짝지어 {len(pairs)}쌍을 만들었어요. PRE3와 POST2 점수가 양쪽에 모두 남은 주 비교는 {primary_row['n_complete_pairs']}쌍·{primary_row['n_leaders_analyzed']}명·{primary_row['n_unit_clusters']}개 운영단위예요.", "",
              f"참석자의 평균 변화는 {primary_row['mean_change_attendee']:.2f}점, 불참자는 {primary_row['mean_change_nonattendee']:.2f}점이에요. 차이의 차이는 **{primary_row['did_points']:.2f}점**, 운영단위 CR1과 t(G−1)을 사용한 조건부 95% 구간은 **{primary_row['ci95_low']:.2f}~{primary_row['ci95_high']:.2f}점**이에요. 0~100점 척도의 점수 차이며 퍼센트가 아니에요.", "",
              "| 비교 | 완전쌍 | DID(점) | 조건부 95% 구간 |", "|---|---:|---:|---:|"]
    for row in rows:
        report.append(f"| {row['comparison_id']} | {row['n_complete_pairs']} | {row['did_points']:.2f} | {row['ci95_low']:.2f}~{row['ci95_high']:.2f} |")
    report += ["", "## 결론을 쓰기 전에 확인해 주세요", "",
               f"최종표본의 |SMD|>0.10 점검 대상은 {', '.join(flagged.variable)}예요. 최대 |SMD|는 {result['max_abs_smd_primary']:.3f}이에요. 매칭이 모든 차이를 없애지는 않았어요.",
               "", "매칭 33쌍에서 주 비교 26쌍으로 줄어든 결측 경로를 확인해 주세요. 사전 변화가 유의하지 않다고 평행추세가 증명되지는 않아요. 동일 평가자 민감도 두 행은 같은 리더 표본끼리 비교해 주세요.",
               "", "이 구간은 추정 PS·고정 매칭·완전관측 표본에 조건부예요. PS 추정·매칭 선택 전체의 불확실성을 반영하지 않아요. 참석은 무작위가 아니며 미측정 시간변화 요인, 다른 교육, 학습 공유, 평가자 변화가 남을 수 있어요. 240명 전체의 확정적 인과효과로 쓰지 마세요.",
               "", "공통 모의 운영 자료를 사용했으므로, 여러분이 오늘 만든 콘텐츠와 운영 페이지가 이 점수 변화를 만들었다고 해석하지 않아요."]
    (output / "17_PSM_DID_결과읽기.md").write_text("\n".join(report) + "\n", encoding="utf-8")
    return result


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mode", choices=["reaction", "psm-did", "all"], default="all")
    parser.add_argument("--input-dir", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--output-dir", type=Path, default=Path.cwd() / "실습분석결과")
    parser.add_argument("--replace", action="store_true", help="explicitly replace generated result files only")
    args = parser.parse_args(argv)
    inputs, summary = {}, {"course_id": COURSE, "scenario_id": SCENARIO, "is_synthetic": True,
                           "mode": args.mode, "dependencies": {"numpy": np.__version__, "pandas": pd.__version__, "scipy": scipy.__version__}}
    require(args.input_dir.is_dir(), "입력 폴더가 없어요.")
    require(not args.output_dir.exists() or (args.output_dir.is_dir() and (args.replace or not any(args.output_dir.iterdir()))), "결과 폴더가 비어 있지 않아요. 새 폴더를 지정하거나 --replace를 명시해 주세요.")
    # Never let output replace inputs, regardless of --replace.
    require(args.output_dir.resolve() != args.input_dir.resolve(), "입력과 결과 폴더를 분리해 주세요.")
    leaders = read(args.input_dir, "01_전체리더_참석현황.csv", inputs)
    validate_leaders(leaders)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    if args.mode in ["reaction", "all"]:
        survey = read(args.input_dir, "01_반응설문.csv", inputs)
        summary["reaction"] = reaction_analysis(leaders, survey, args.output_dir)
    if args.mode in ["psm-did", "all"]:
        roster = read(args.input_dir, "01_전체리더_사전명부.csv", inputs)
        raw = read(args.input_dir, "02_다면평가_원자료.csv", inputs)
        panel = read(args.input_dir, "03_리더시점_패널.csv", inputs)
        comments = read(args.input_dir, "04_주관식의견.csv", inputs, optional=True)
        summary["psm_did"] = psm_analysis(leaders, roster, raw, panel, comments, args.output_dir)
    summary["inputs"] = inputs
    (args.output_dir / "15_분석요약.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2, allow_nan=False, default=lambda x: x.item() if isinstance(x, np.generic) else str(x)) + "\n", encoding="utf-8")
    print("분석 완료. 결과 폴더:", args.output_dir)
    if "reaction" in summary:
        print("반응 평가: 72/90명 응답, 자동 텍스트 분류는 검토 전 초안이에요.")
    if "psm_did" in summary:
        value = summary["psm_did"]["primary"]
        print(f"PSM→DID: {summary['psm_did']['n_matched_pairs']}쌍 매칭; {value['n_complete_pairs']}완전쌍; {value['n_unit_clusters']}개 단위; {value['did_points']:.8f}점")
        print("가상 관찰자료의 조건부 비교이며, 전체 대상자의 확정적 인과효과는 아니에요.")
    return summary


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError) as error:
        raise SystemExit("분석을 멈췄어요: " + str(error))
