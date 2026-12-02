#!/usr/bin/env python3
"""Re-run fictional HRD evaluation and add OLS, matched post means and a separate RD.

No downloads, installations, external calls, seed selection or source-data edits.
Dependencies: numpy, pandas, scipy, matplotlib. Run from any directory.
"""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import platform
import sys
import tempfile
from html import escape

sys.dont_write_bytecode = True

import numpy as np
import pandas as pd
import scipy
from scipy.stats import t as student_t
from scipy.stats import norm
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
INPUT = ROOT / "10_시나리오실습"
BASE_SCRIPT = INPUT / "05_평가/06_분석실행.py"
ACCENT, BROWN, GRAY, INK = "#FF7200", "#A43F00", "#808080", "#333333"


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def save_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False,
                              default=lambda x: x.item() if isinstance(x, np.generic) else str(x)) + "\n", encoding="utf-8")


def csv(frame, path):
    frame = frame.copy()
    if "is_synthetic" not in frame:
        frame["is_synthetic"] = True
    frame.to_csv(path, index=False, encoding="utf-8-sig", lineterminator="\n", float_format="%.10f")


def linear_fit(y, matrix, weights=None, clusters=None):
    """Full-rank LS with unit-cluster CR1 or WLS HC3; no bias-corrected RD claim."""
    y, matrix = np.asarray(y, float), np.asarray(matrix, float)
    n, p = matrix.shape
    if n <= p or not np.isfinite(matrix).all() or not np.isfinite(y).all() or np.linalg.matrix_rank(matrix) != p:
        raise ValueError("유효 표본 또는 독립적인 설명변수가 부족합니다.")
    root_w = np.ones(n) if weights is None else np.sqrt(np.asarray(weights, float))
    if (root_w <= 0).any():
        raise ValueError("가중치는 양수여야 합니다.")
    xw, yw = matrix * root_w[:, None], y * root_w
    bread = np.linalg.inv(xw.T @ xw)
    beta, *_ = np.linalg.lstsq(xw, yw, rcond=None)
    # Independent algebraic check of point estimates for the actual design matrix.
    if not np.allclose(beta, bread @ xw.T @ yw, atol=1e-8, rtol=1e-8):
        raise AssertionError("회귀 계수 계산이 서로 일치하지 않습니다.")
    residual_w = yw - xw @ beta
    if clusters is not None:
        clusters = np.asarray(clusters)
        groups = np.unique(clusters)
        score = np.vstack([(xw[clusters == group] * residual_w[clusters == group, None]).sum(axis=0) for group in groups])
        correction = len(groups) / (len(groups) - 1) * (n - 1) / (n - p)
        variance = correction * bread @ (score.T @ score) @ bread
        critical, df = float(student_t.ppf(.975, len(groups) - 1)), len(groups) - 1
        inference = "unit-cluster CR1; t(G-1); conditional on complete sample and model"
    else:
        leverage = np.einsum("ij,jk,ik->i", xw, bread, xw)
        adjusted = residual_w / (1 - leverage)
        score = xw * adjusted[:, None]
        variance = bread @ (score.T @ score) @ bread
        critical, df = float(norm.ppf(.975)), None
        inference = "HC3 normal approximation; fixed bandwidth; no RD bias correction"
    se = np.sqrt(np.maximum(np.diag(variance), 0))
    return {"coef": beta, "se": se, "low": beta - critical * se, "high": beta + critical * se,
            "n": n, "p": p, "df": df, "inference": inference}


def cluster_average(values, units):
    values, units = np.asarray(values, float), np.asarray(units)
    fit = linear_fit(values, np.ones((len(values), 1)), clusters=units)
    return {"estimate": float(fit["coef"][0]), "se": float(fit["se"][0]),
            "low": float(fit["low"][0]), "high": float(fit["high"][0]),
            "n_pairs": len(values), "n_units": len(np.unique(units))}


def rd_fit(data, bandwidth, outcome="behavior_score_post"):
    centered = data.need_score - 60
    selected = data.loc[centered.abs() < bandwidth].copy()
    x = (selected.need_score - 60).to_numpy()
    d = selected.assigned.to_numpy()
    matrix = np.column_stack([np.ones(len(x)), d, x, d * x])
    fit = linear_fit(selected[outcome], matrix, weights=1 - np.abs(x) / bandwidth)
    return selected, fit


def setup_plots(font_file=None):
    """Register a project font for this process; leave system fonts unchanged."""
    font_scope = None
    family = None
    if font_file is not None:
        from fontTools.ttLib import TTFont
        from fontTools.varLib.instancer import instantiateVariableFont
        source = TTFont(font_file)
        if "fvar" in source and any(axis.axisTag == "wght" for axis in source["fvar"].axes):
            # The verified Noto source defaults to weight 100. Create readable
            # 400/700 instances temporarily, without installing a global font.
            font_scope = tempfile.TemporaryDirectory(prefix="hrd-quant-font-")
            for weight in (400, 700):
                instance = instantiateVariableFont(source, {"wght": weight}, inplace=False, updateFontNames=True)
                target = Path(font_scope.name) / f"NotoSansKR-{weight}.ttf"
                instance.save(target)
                font_manager.fontManager.addfont(target)
                if weight == 400:
                    family = font_manager.FontProperties(fname=target).get_name()
        else:
            font_manager.fontManager.addfont(font_file)
            family = font_manager.FontProperties(fname=font_file).get_name()
    families = {font.name for font in font_manager.fontManager.ttflist}
    family = family or next((x for x in ["Noto Sans KR", "Noto Sans CJK KR", "Noto Sans CJK JP", "Apple SD Gothic Neo", "Malgun Gothic"] if x in families), "DejaVu Sans")
    plt.rcParams.update({"font.family": family, "font.size": 12, "axes.labelsize": 12,
                         "axes.titlesize": 17, "axes.titleweight": "bold", "axes.spines.top": False,
                         "axes.spines.right": False, "axes.labelcolor": INK, "text.color": INK,
                         "xtick.color": INK, "ytick.color": INK, "axes.unicode_minus": False,
                         "svg.fonttype": "path", "svg.hashsalt": "hrd-demo-quant-v1", "figure.facecolor": "white",
                         "axes.facecolor": "white", "axes.edgecolor": GRAY, "grid.color": GRAY})
    return font_scope


def save_plot(fig, out, name):
    fig.savefig(out / f"{name}.svg", bbox_inches="tight", metadata={"Date": None})
    fig.savefig(out / f"{name}.png", dpi=150, bbox_inches="tight")
    plt.close(fig)


def plots(out, source, base, complete, rd, rd_rows, balance, font_file=None):
    font_scope = setup_plots(font_file)  # Keep temporary font files until saving completes.
    items = base["reaction"]["item_statistics"]
    labels = ["업무 관련성", "실습의 도움", "진행 속도의 적절성", "설명의 이해 용이성", "현업 적용 의향"]
    fig, ax = plt.subplots(figsize=(10.7, 4.8))
    left = np.zeros(len(items))
    colors = ["#E5E5E5", "#BDBDBD", "#808080", "#FFB579", ACCENT]
    for score, color in zip(range(1, 6), colors):
        values = [100 * row[f"n_score_{score}"] / row["n_valid"] for row in items]
        ax.barh(np.arange(len(items)), values, left=left, height=.55, color=color, label=f"{score}점")
        left += values
    ax.set_yticks(np.arange(len(items)), [f"{label}  (유효 {row['n_valid']}명 / 결측 {row['n_item_missing']}명)" for label, row in zip(labels, items)])
    ax.invert_yaxis(); ax.set_xlim(0, 100); ax.set_xlabel("각 문항의 유효 응답 중 비율 (%)")
    ax.set_title("반응평가: 문항별 응답 분포와 유효 응답 수", loc="left", pad=20)
    ax.legend(ncol=5, frameon=False, loc="upper center", bbox_to_anchor=(.5, -.16))
    fig.text(.01, -.03, "가상 자료 · 참석 90명 중 72명 응답(80%) · 미응답 18명 · 만족도와 행동 변화 구분", fontsize=11)
    save_plot(fig, out, "10_반응분포")

    covariates = ["pre_ai_score", "leader_tenure_years", "team_size", "digital_readiness", "prior_ai_hours", "manager_support", "workload_index"]
    short = ["사전 AI 점수", "리더 경력", "팀 인원", "디지털 준비도", "이전 AI 학습", "상위리더 지원", "업무 부담"]
    fig, ax = plt.subplots(figsize=(10.7, 5.2))
    for stage, label, marker, color in [("before", "매칭 전 240명", "o", "#BDBDBD"), ("matched", "매칭 33쌍", "s", ACCENT), ("primary_complete", "완전관측 26쌍", "D", INK)]:
        indexed = balance[balance.stage.eq(stage)].set_index("variable")
        ax.scatter([abs(indexed.loc[v, "smd"]) for v in covariates], np.arange(7), label=label, marker=marker, s=50, color=color)
    ax.axvline(.1, color=BROWN, linestyle="--", label="점검 기준 0.10")
    ax.set_yticks(np.arange(7), short); ax.invert_yaxis(); ax.set_xlabel("절대 표준화 차이 |SMD| — 원본 분모 고정")
    ax.set_title("매칭 전후 사전 특성의 균형과 잔여 차이", loc="left", pad=20)
    ax.legend(frameon=False, ncol=2, loc="upper center", bbox_to_anchor=(.5, -.16))
    fig.text(.01, -.03, "가상 자료 · 연속형 사전변수 7개 · 범주형 변수를 포함한 전체 균형: 07_공변량균형.csv", fontsize=10.5)
    save_plot(fig, out, "11_매칭균형")

    primary = base["psm_did"]["primary"]
    fig, ax = plt.subplots(figsize=(10.7, 5.2))
    for arm, label, color, marker in [("attendee", "참석", ACCENT, "o"), ("nonattendee", "불참", INK, "s")]:
        vals = [complete[f"{arm}_{end}"].mean() for end in ["from", "to"]]
        ax.plot([0, 1], vals, marker=marker, color=color, label=f"{label} {len(complete)}명", linewidth=2.8)
        for x, y in enumerate(vals):
            ax.annotate(f"{y:.2f}", (x, y), xytext=(0, 13 if arm == "attendee" else -22), textcoords="offset points", ha="center", color=color, fontsize=14)
    ax.set_xticks([0, 1], ["교육 전 PRE3", "교육 후 POST2"]); ax.set_xlim(-.15, 1.15); ax.set_ylim(0, 100)
    ax.set_ylabel("외부 다면평가 (0~100점)"); ax.grid(axis="y", alpha=.15)
    ax.set_title(f"동일 매칭 표본의 전후 변화 차이: {primary['did_points']:.2f}점", loc="left", pad=20)
    ax.legend(frameon=False, loc="lower right")
    fig.text(.01, -.03, f"가상 자료 · 동일 완전관측 {len(complete)}쌍 · 19개 운영단위 · 조건부 95% 구간 {primary['ci95_low']:.2f}~{primary['ci95_high']:.2f}점", fontsize=11)
    save_plot(fig, out, "12_DID변화")

    fig, ax = plt.subplots(figsize=(10.7, 5.2))
    ax.scatter(rd.need_score, rd.behavior_score_post, color="#BDBDBD", s=8, alpha=.35)
    for treated, color in [(0, INK), (1, ACCENT)]:
        group = rd[rd.assigned.eq(treated)].copy()
        group["bin"] = np.floor((group.need_score - 30) / 3)
        bins = group.groupby("bin")[["need_score", "behavior_score_post"]].mean()
        ax.scatter(bins.need_score, bins.behavior_score_post, color=color, s=32)
    _, fit = rd_fit(rd, 12)
    for treatment, color, xx in [(0, INK, np.linspace(-12, 0, 100)), (1, ACCENT, np.linspace(0, 12, 100))]:
        design = np.column_stack([np.ones(len(xx)), np.full(len(xx), treatment), xx, treatment * xx])
        ax.plot(xx + 60, design @ fit["coef"], color=color, linewidth=3)
    ax.axvline(60, color=INK, linestyle="--"); ax.set_ylim(0, 100); ax.set_xlim(30, 90)
    ax.set_xlabel("사전 지원 필요 점수 — 60점 이상이면 교육 배정"); ax.set_ylabel("사후 행동평가 (0~100점)")
    ax.set_title(f"RDD: 배정 기준점의 국소 점수 차이 {fit['coef'][1]:.2f}점", loc="left", pad=20)
    fig.text(.01, -.03, f"별도 가상 RDD 사례 800명 · 고정 대역폭 ±12점 · 추정 표본 {fit['n']}명 · 선은 국소선형, 큰 점은 구간 평균", fontsize=10.5)
    save_plot(fig, out, "13_RDD기준점")

    fig, ax = plt.subplots(figsize=(10.7, 4.5))
    for i, row in enumerate(rd_rows):
        ax.errorbar(row["estimate"], i, xerr=[[row["estimate"] - row["ci_low"]], [row["ci_high"] - row["estimate"]]], fmt="o", color=ACCENT, capsize=5)
        ax.annotate(f" {row['estimate']:.2f}점 · {row['n']}명", (row["ci_high"], i), va="center", fontsize=11)
    ax.axvline(0, color=GRAY, linestyle="--"); ax.set_yticks(range(3), [f"±{r['bandwidth']}점" for r in rd_rows]); ax.invert_yaxis()
    ax.set_xlabel("기준점에서의 점수 차이와 HC3 근사 95% 구간")
    ax.set_xlim(min(0, min(r['ci_low'] for r in rd_rows)) - 1, max(r['ci_high'] for r in rd_rows) + 4)
    ax.set_title("RDD 대역폭에 따른 추정값과 구간 비교", loc="left", pad=20)
    fig.text(.01, -.04, "가상 자료 · 대역폭 8/12/16 사전 고정 · 교육용 HC3 근사 구간 · rdrobust 편향보정 미적용", fontsize=10.5)
    save_plot(fig, out, "14_RDD대역폭")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=HERE / "08_결과")
    parser.add_argument("--replace", action="store_true")
    parser.add_argument("--font-file", type=Path, help="프로젝트 전용 Noto Sans KR TTF 경로(시스템 설치 없음)")
    args = parser.parse_args()
    out = args.output_dir.resolve()
    if out == INPUT.resolve() or INPUT.resolve() in out.parents or out == HERE or ROOT == out:
        raise SystemExit("분석 결과 저장 위치는 원자료와 분리된 폴더로 지정해야 합니다.")
    if out.exists() and any(out.iterdir()) and not args.replace:
        raise SystemExit("결과 폴더가 비어 있지 않습니다. 새 폴더 또는 --replace 지정이 필요합니다.")
    out.mkdir(parents=True, exist_ok=True)
    spec = importlib.util.spec_from_file_location("hrd_original_analysis", BASE_SCRIPT)
    base_module = importlib.util.module_from_spec(spec); spec.loader.exec_module(base_module)
    replication = out / "09_기존분석_재실행"
    base_module.main(["--mode", "all", "--input-dir", str(INPUT), "--output-dir", str(replication), "--replace"])
    base = json.loads((replication / "15_분석요약.json").read_text(encoding="utf-8"))
    source_paths = [BASE_SCRIPT, INPUT / "05_평가/09_생성기록.json", INPUT / "02_가상니즈/01_전체리더_사전명부.csv", INPUT / "04_운영데이터/01_전체리더_참석현황.csv", INPUT / "05_평가/03_리더시점_패널.csv", HERE / "03_RDD_가상자료.csv"]
    source_hashes = {str(p.relative_to(ROOT)): sha(p) for p in source_paths}
    leaders = pd.read_csv(INPUT / "04_운영데이터/01_전체리더_참석현황.csv", encoding="utf-8-sig")
    panel = pd.read_csv(INPUT / "05_평가/03_리더시점_패널.csv", encoding="utf-8-sig")
    wide = panel.pivot(index="leader_id", columns="wave_id", values="score_external_100").reset_index()
    model_data = leaders[["leader_id", "unit_id", "business_context_code", "attended"] + base_module.COVARIATES].merge(wide[["leader_id", "PRE3", "POST2"]], on="leader_id", validate="one_to_one")
    if len(model_data) != 240:
        raise AssertionError("회귀 분석 전 명부 인원이 달라졌습니다.")
    model_data["analysis_complete"] = model_data[["PRE3", "POST2"] + base_module.COVARIATES].notna().all(axis=1)
    complete_model = model_data[model_data.analysis_complete].copy()
    numerical = complete_model[["PRE3"] + base_module.COVARIATES]
    numeric_z = (numerical - numerical.mean()) / numerical.std(ddof=1)
    dummies = pd.get_dummies(complete_model.business_context_code, drop_first=True)
    matrix = np.column_stack([np.ones(len(complete_model)), complete_model.attended, numeric_z.to_numpy(float), dummies.to_numpy(float)])
    names = ["intercept", "attended"] + [f"z_{c}" for c in numerical.columns] + [f"context_{c}" for c in dummies.columns]
    fit = linear_fit(complete_model.POST2, matrix, clusters=complete_model.unit_id)
    regression = {"estimate": float(fit["coef"][1]), "se": float(fit["se"][1]), "low": float(fit["low"][1]), "high": float(fit["high"][1]),
                  "n": len(complete_model), "n_attended": int(complete_model.attended.sum()), "n_units": int(complete_model.unit_id.nunique()), "excluded": 240 - len(complete_model),
                  "controls": ["PRE3"] + base_module.COVARIATES + ["business_context_code"], "inference": fit["inference"],
                  "estimand": "adjusted POST2 mean association for complete cases; not automatically a causal effect"}
    csv(pd.DataFrame({"term": names, "estimate": fit["coef"], "se": fit["se"], "ci_low": fit["low"], "ci_high": fit["high"]}), out / "05_회귀_계수.csv")
    csv(model_data, out / "06_회귀_분석표본.csv")
    pairs = pd.read_csv(replication / "11_주비교_쌍별변화.csv", encoding="utf-8-sig")
    complete = pairs[pairs.complete_pair.astype(str).str.lower().eq("true")].copy()
    complete["post_difference"] = complete.attendee_to - complete.nonattendee_to
    complete["pre_difference"] = complete.attendee_from - complete.nonattendee_from
    matched_post = cluster_average(complete.post_difference, complete.unit_id)
    pre_gap = cluster_average(complete.pre_difference, complete.unit_id)
    did = base["psm_did"]["primary"]
    if not np.isclose(matched_post["estimate"] - pre_gap["estimate"], did["did_points"], atol=1e-8):
        raise AssertionError("같은 표본의 사후 차이−사전 차이가 DID와 다릅니다.")
    csv(complete, out / "07_동일매칭표본_전후차이.csv")
    balance = pd.read_csv(replication / "07_공변량균형.csv", encoding="utf-8-sig")
    rd_path = HERE / "03_RDD_가상자료.csv"
    rd = pd.read_csv(rd_path, encoding="utf-8-sig")
    if not (len(rd) == 800 and rd.person_id.is_unique and rd.assigned.eq((rd.need_score >= 60).astype(int)).all() and rd.participated.eq(rd.assigned).all() and rd.scenario_id.eq("SYN_RDD_LEADER_2027_DEMO_01").all()):
        raise ValueError("RDD의 별도 시나리오·연속 점수·배정 준수 자료를 확인해 주세요.")
    rd_rows, diagnostics = [], []
    for bandwidth in [8, 12, 16]:
        sample, rd_result = rd_fit(rd, bandwidth)
        rd_rows.append({"bandwidth": bandwidth, "n": len(sample), "n_left": int(sample.assigned.eq(0).sum()), "n_right": int(sample.assigned.eq(1).sum()),
                        "estimate": rd_result["coef"][1], "se_hc3": rd_result["se"][1], "ci_low": rd_result["low"][1], "ci_high": rd_result["high"][1], "inference": rd_result["inference"]})
    for outcome in ["behavior_score_pre", "tenure_years_pre"]:
        sample, check = rd_fit(rd, 12, outcome)
        diagnostics.append({"pre_variable": outcome, "bandwidth": 12, "n": len(sample), "estimated_jump": check["coef"][1], "ci_low": check["low"][1], "ci_high": check["high"][1], "interpretation": "continuity check; non-significance does not establish validity"})
    csv(pd.DataFrame(rd_rows), out / "03_RDD_대역폭비교.csv")
    csv(pd.DataFrame(diagnostics), out / "04_RDD_사전변수점검.csv")
    rd_primary = rd_rows[1]
    rd_summary = {"scenario_id": "SYN_RDD_LEADER_2027_DEMO_01", "cohort_n": len(rd), "cutoff": 60, "primary": rd_primary,
                  "sensitivity": rd_rows, "pre_variable_checks": diagnostics,
                  "near_cutoff_counts_within_5": {"left": int(((rd.need_score >= 55) & (rd.need_score < 60)).sum()), "right": int(((rd.need_score >= 60) & (rd.need_score < 65)).sum())},
                  "density_test_status": "not run; counts are descriptive and are not a manipulation test",
                  "estimand": "local jump at need score 60 under continuity and sharp assignment; separate synthetic cohort",
                  "inference_limit": "fixed-bandwidth local linear WLS with HC3 normal approximation; no robust bias correction or data-driven bandwidth selection"}
    method_rows = [
        {"method": "회귀분석", "question": "사전 점수와 특성을 함께 고려하면 사후 점수 차이가 얼마나 남나요?", "estimate": regression["estimate"], "ci_low": regression["low"], "ci_high": regression["high"], "n": regression["n"], "sample": "기존 240명 중 사전·사후 완전관측", "meaning": "공변량 조정 사후 평균의 조건부 관련성"},
        {"method": "PSM 사후 비교", "question": "비슷한 사전 특성으로 짝지은 사람들의 사후 점수는 얼마나 다른가요?", "estimate": matched_post["estimate"], "ci_low": matched_post["low"], "ci_high": matched_post["high"], "n": len(complete) * 2, "sample": "고정 매칭 33쌍 중 동일 완전관측 26쌍", "meaning": "균형·미측정 교란·완전관측 선택에 조건부인 사후 차이"},
        {"method": "PSM 이후 DID", "question": "같은 두 집단에서 사전 대비 변화의 차이는 얼마인가요?", "estimate": did["did_points"], "ci_low": did["ci95_low"], "ci_high": did["ci95_high"], "n": did["n_leaders_analyzed"], "sample": "PSM 사후 비교와 같은 26쌍·19개 운영단위", "meaning": "평행추세 등 가정을 검토해야 하는 조건부 변화 차이"},
        {"method": "RDD", "question": "교육 배정 기준점 바로 양옆에서 사후 점수가 얼마나 다른가요?", "estimate": rd_primary["estimate"], "ci_low": rd_primary["ci_low"], "ci_high": rd_primary["ci_high"], "n": rd_primary["n"], "sample": "별도 800명 중 60점±12점인 국소 표본", "meaning": "기준점에서의 국소 점프; 기존 240명과 비교·합산하지 않음"},
    ]
    for row in method_rows:
        row["scenario_id"] = "SYN_RDD_LEADER_2027_DEMO_01" if row["method"] == "RDD" else base["scenario_id"]
    csv(pd.DataFrame(method_rows), out / "02_모형별결과.csv")
    summary = {"schema_version": 1, "is_synthetic": True, "execution_status": "executed",
               "main_scenario_id": base["scenario_id"], "main_course_id": base["course_id"], "score_unit": "points_0_to_100",
               "reaction": base["reaction"], "multirater": {"planned_forms": 10800, "leader_waves": 1200, "primary_score": "external: manager25% + peer25% + reports50%; self excluded", "self_rating_role": "separate descriptive result; not part of primary score"},
               "regression": regression, "psm": {**base["psm_did"], "matched_post_difference_same_complete_pairs": matched_post, "baseline_difference_same_complete_pairs": pre_gap},
               "did": did, "rdd": rd_summary, "method_table": method_rows, "source_hashes": source_hashes,
               "dependencies": {"python": platform.python_version(), "numpy": np.__version__, "pandas": pd.__version__, "scipy": scipy.__version__, "matplotlib": matplotlib.__version__},
               "script_sha256": sha(Path(__file__)),
               "limits": ["모든 내부 관측값은 가상 자료이며 새로 제작한 콘텐츠의 실제 효과가 아닙니다.", "네 방법의 표본·질문·가정이 달라 추정값을 효과의 순위로 나열하지 않습니다.", "RDD는 별도 기준점 배정 사례이며 기존 240명 자료와 합치지 않습니다.", "PSM·DID 구간은 PS와 매칭·완전관측 표본에 조건부입니다."]}
    save_json(out / "01_발표용요약.json", summary)
    plots(out, INPUT, base, complete, rd, rd_rows, balance, args.font_file)
    rows = "\n".join(f"| {r['method']} | {r['estimate']:.2f}점 | {r['ci_low']:.2f}~{r['ci_high']:.2f}점 | {r['n']}명 | {r['meaning']} |" for r in method_rows)
    report = f"""# 실제 실행한 계량평가 결과 읽기

모든 결과는 학습용 가상 자료를 실제 코드로 계산한 값입니다. 회사·개인의 실제 성과 또는 방금 제작한 콘텐츠의 효과가 아닙니다.

## 분석 질문별 추정값과 해석 범위

| 방법 | 추정값 | 구간 | 분석 인원 | 읽는 범위 |
|---|---:|---:|---:|---|
{rows}

회귀·PSM·DID는 운영단위 군집을 고려한 조건부 95% 구간, RDD는 고정 대역폭의 HC3 근사 95% 구간입니다. 서로 다른 표본과 분석 질문의 결과를 더 좋은 방법의 순위처럼 읽지 않습니다.

## 동일 표본의 PSM 사후 차이와 DID

매칭 33쌍 가운데 PRE3와 POST2가 양쪽 리더에게 모두 있는 26쌍을 고정합니다. 사후 차이 {matched_post['estimate']:.4f}점에서 같은 표본의 사전 차이 {pre_gap['estimate']:.4f}점을 빼면 DID {did['did_points']:.4f}점이 됩니다. 매칭만으로 사전 차이가 모두 사라지는 것은 아닙니다. |SMD| 최대값은 {base['psm_did']['max_abs_smd_primary']:.4f}이며, 0.10 초과 변수가 남습니다.

회귀는 {regression['n']}명({regression['n_attended']}명 참석)의 사전·사후 완전관측 표본을 사용합니다. 제외된 {regression['excluded']}명을 0점으로 대체하지 않았습니다. 사전 점수와 7개 사전 공변량, 사업맥락을 조정한 참석 계수입니다. 개인의 실제 성장이나 전체 240명의 확정 인과효과로 바꾸어 말하지 않습니다.

## 별도 RDD 사례의 추정과 한계

지원 필요 점수 60점 이상을 모두 교육에 배정하고 모두 참석했다고 설정한 800명 가상 사례입니다. ±12점 표본 {rd_primary['n']}명에서 국소선형 점프 {rd_primary['estimate']:.4f}점을 계산했습니다. 대역폭 8·12·16은 결과를 보기 전 고정했고 실제 수치를 모두 남겼습니다. 사전 점수·경력의 연속성 점검 결과는 04_RDD_사전변수점검.csv에 있습니다. 기준점 근처 좌우 인원은 기술 요약이며 조작 검정은 수행하지 않았습니다.

이 구현은 삼각형 가중치의 국소선형 WLS와 HC3 근사 구간을 보여 주는 교육용 계산입니다. rdrobust의 편향보정 추정·구간이나 최적 대역폭 선택을 실행했다고 설명하지 않습니다. 실제 연구에서는 배정 규칙의 진위, 기준점 조작, 다른 정책의 동시 변화, 함수형태·대역폭, 편향보정 추론을 별도로 검토합니다.

## 반응평가와 다면평가

반응설문은 참석 90명 중 72명 응답, 미응답 18명입니다. 속도 문항 결측 5명과 적용 의향 문항 결측 4명을 설문 미응답자와 구분합니다. 주관식 비공란은 68건입니다. 적용 의향은 실제 적용 행동과 다릅니다.

다면평가는 예정된 10,800폼에서 유효폼을 다시 가려서 1,200 리더·시점 점수를 검증했습니다. 외부 평가는 상사25%·동료25%·부하50%이며 본인평가는 주 결과에 포함하지 않습니다. 동일 평가자 민감도와 같은 표본의 전체 평가자 결과는 09_기존분석_재실행/08_DID결과.csv에서 나란히 확인합니다.

## 자료 추적

입력 해시·라이브러리 버전·분석 범위는 01_발표용요약.json, 방법 출처는 ../05_방법과출처.md에 기록했습니다. 원본 데이터와 기존 분석 규칙은 유지했습니다.
"""
    (out / "16_결과읽기.md").write_text(report, encoding="utf-8")
    table_rows = "".join(f"<tr><th>{escape(r['method'])}</th><td>{r['estimate']:.2f}</td><td>{r['ci_low']:.2f}~{r['ci_high']:.2f}</td><td>{r['n']}</td><td>{escape(r['meaning'])}</td></tr>" for r in method_rows)
    gallery = "".join(f'<section id="{anchor}"><h2>{escape(title)}</h2><img src="{name}.svg" alt="{escape(title)}"><p>{escape(note)}</p></section>' for anchor, name, title, note in [
        ("reaction", "10_반응분포", "반응평가의 응답 분포", "참석 90명 중 응답 72명. 문항별 유효 응답 수와 결측 수를 별도로 표시."),
        ("balance", "11_매칭균형", "매칭 후 사전 특성의 잔여 차이", "완전관측 26쌍에서도 일부 차이 확인. |SMD| 0.10은 균형 점검 기준이며 인과 타당성의 판정선은 아님."),
        ("did", "12_DID변화", "동일 매칭 표본의 전후 변화", "매칭 33쌍 중 동일한 26쌍의 두 시점 비교. 분석에서 제외된 7쌍과 조건부 구간을 함께 검토."),
        ("rdd", "13_RDD기준점", "별도 RDD 사례의 배정 기준점", "기존 240명과 다른 800명 가상 사례. 배정 기준 60점 양쪽의 국소 차이를 추정."),
        ("bandwidth", "14_RDD대역폭", "RDD 대역폭별 민감도", "사전에 정한 세 대역폭의 실제 계산 결과. 고정 대역폭 HC3 근사 구간이며 편향보정은 미적용.")])
    theme_href = Path(os.path.relpath(HERE.parent / "08_디자인/01_교원테마.css", out)).as_posix()
    page = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>교육 평가 결과와 해석 범위 · HRD AI</title><style>
    *{{box-sizing:border-box}}html{{scroll-behavior:smooth}}body{{margin:0;background:#fff;color:#333;font:18px/1.75 var(--font-family-body,sans-serif)}}main{{max-width:1120px;margin:auto;padding:44px 24px}}header{{padding:20px 0 28px}}h1{{font-size:clamp(2rem,4vw,3.3rem);line-height:1.25;letter-spacing:-.04em}}h2{{font-size:clamp(1.35rem,2.5vw,1.75rem);line-height:1.45}}section{{background:#fff;border:1px solid #e5e5e5;border-radius:18px;padding:28px;margin:28px 0;scroll-margin-top:100px}}img{{width:100%;height:auto;display:block}}.table{{overflow-x:auto}}table{{border-collapse:collapse;min-width:720px;width:100%;font-size:16px}}th,td{{border-bottom:1px solid #e5e5e5;text-align:left;padding:12px}}thead{{background:#f7f7f7}}.label{{color:#A43F00;font-weight:700;font-size:15px}}a{{color:#A43F00;text-underline-offset:4px}}.note{{border-left:4px solid #FF7200;padding:12px 18px;background:#fff3e8;font-size:16px}}nav{{position:sticky;top:0;z-index:3;display:flex;flex-wrap:wrap;gap:10px 22px;padding:16px 0;background:#fff;border-bottom:1px solid #e5e5e5;font-size:16px}}nav a{{text-decoration:none}}footer{{font-size:15px;color:#666;padding:20px 0 40px}}.files{{display:flex;flex-wrap:wrap;gap:12px 22px}}:focus-visible{{outline:3px solid #A43F00;outline-offset:4px}}@media(max-width:700px){{main{{padding:22px 16px}}section{{padding:20px}}nav{{gap:8px 16px;font-size:14px}}}}@media(prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}}}@media print{{nav{{position:static}}section{{break-inside:avoid}}}}
    </style><link rel="stylesheet" href="{escape(theme_href, quote=True)}"></head><body><main>
    <header><p class="label">HRD AI · 가상 자료의 실제 계산 결과</p><h1>교육 평가 결과와<br>해석 범위</h1><p>반응·행동 결과를 분석 표본과 가정에 따라 구분한 계량평가</p></header>
    <nav aria-label="평가 결과 목차"><a href="#methods">방법별 비교</a><a href="#reaction">반응 분포</a><a href="#balance">매칭 균형</a><a href="#did">DID</a><a href="#rdd">RDD</a><a href="#bandwidth">대역폭</a></nav>
    <section id="methods"><h2>분석 방법별 추정값과 비교 범위</h2><div class="table"><table><thead><tr><th>방법</th><th>추정값(점)</th><th>구간(점)</th><th>인원</th><th>해석 범위</th></tr></thead><tbody>{table_rows}</tbody></table></div><p class="note">회귀·PSM·DID: 운영단위 군집을 고려한 조건부 95% 구간. RDD: 별도 표본의 고정 대역폭 HC3 근사 구간. 표본·질문·가정이 다르므로 추정값의 크기로 분석 방법의 우열을 판단할 수 없음.</p></section>{gallery}
    <footer><div class="files"><a href="01_발표용요약.json">계산값과 입력 해시</a><a href="02_모형별결과.csv" download>방법별 결과 CSV</a><a href="16_결과읽기.md">상세 결과 설명</a><a href="../05_방법과출처.md">분석 방법과 출처</a></div><p>자료: HRDLecture의 가상 리더 자료 및 별도 생성 RDD 사례. 실제 교육 성과 또는 미래 예측과 구분.</p></footer></main></body></html>'''
    (out / "18_결과둘러보기.html").write_text(page, encoding="utf-8")
    checks = {"original_main_n": 240, "reaction_respondents": 72, "source_data_unchanged": all(sha(ROOT / key) == digest for key, digest in source_hashes.items()),
              "raw_forms_rescored": base["psm_did"]["raw_forms_rescored"], "panel_rows_verified": base["psm_did"]["panel_rows_verified"],
              "psm_pair_count": len(pairs), "did_complete_pairs": len(complete), "matched_post_minus_pre_equals_did": bool(np.isclose(matched_post["estimate"] - pre_gap["estimate"], did["did_points"])),
              "regression_full_rank": bool(np.linalg.matrix_rank(matrix) == matrix.shape[1]), "rdd_assignment_verified": bool(rd.assigned.eq((rd.need_score >= 60).astype(int)).all()),
              "rdd_no_overlap_with_main_ids": not bool(set(rd.person_id) & set(leaders.leader_id)), "confidence_type_explicit": True}
    if not checks["source_data_unchanged"]:
        raise AssertionError("실행 중 원자료가 바뀌었습니다.")
    save_json(out / "17_재현검증.json", checks)
    print(json.dumps({"output": str(out), "models": method_rows, "checks": checks}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
