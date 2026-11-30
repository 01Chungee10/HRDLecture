#!/usr/bin/env python3
"""Reproducible, entirely fictional leader-AI/360 teaching data (stdlib only).

No real employee observations or personnel identifiers are used. Public business
labels provide context only. Run from any directory; outputs default to repo root.
"""
import argparse
import csv
import hashlib
import json
import math
import random
import statistics as st
from collections import defaultdict
from pathlib import Path

SEED = 20261130
SCENARIO = "FAKE_KYOWON_LEADER_AI_2026_V2"
COURSE_ID = "SYN_COURSE_AI_LEADER_2026_01"
COURSE_TITLE = "AI로 판단·코칭·협업을 개선하는 리더 업무활용 과정"
SESSION_DATES = ["2026-08-03", "2026-08-04", "2026-08-06", "2026-08-07"]
META = {"is_synthetic": 1, "scenario_id": SCENARIO, "course_id": COURSE_ID}
CONTEXTS = [
    ("EDU", "교육문화", "교육콘텐츠·플랫폼", "㈜교원", "SRC-ORG-01|SRC-ORG-04|SRC-ORG-05", "콘텐츠 개발 요구를 구조화하고 검토 기준을 합의한다", ["학습콘텐츠기획", "디지털학습운영", "교육플랫폼지원"]),
    ("KUMON", "교육문화", "학습서비스 운영", "㈜교원구몬", "SRC-ORG-01|SRC-ORG-04|SRC-ORG-05", "현장 피드백을 정리하고 구성원 코칭 질문을 만든다", ["학습서비스기획", "현장지원", "교육운영지원"]),
    ("WELLS", "생활문화", "건강가전·렌탈", "㈜교원프라퍼티", "SRC-ORG-02|SRC-ORG-04|SRC-ORG-05", "서비스 이슈를 분류하고 부문 간 개선안을 비교한다", ["렌탈서비스기획", "고객경험지원", "상품운영지원"]),
    ("LIFE", "생활문화", "라이프서비스", "㈜교원라이프", "SRC-ORG-02|SRC-ORG-04|SRC-ORG-05", "고객 안내와 제휴 제안의 근거·표현을 검토한다", ["라이프서비스기획", "제휴운영지원", "서비스품질지원"]),
    ("HOTEL", "호텔레저", "호텔·연수운영", "㈜교원프라퍼티", "SRC-ORG-03|SRC-ORG-04|SRC-ORG-06", "행사·인수인계 정보를 구조화하고 예외 대응을 분담한다", ["숙박운영지원", "연수행사기획", "시설서비스지원"]),
    ("TOUR", "호텔레저", "여행상품·운영", "㈜교원투어", "SRC-ORG-03|SRC-ORG-04|SRC-ORG-05", "여행상품 대안을 비교하고 변경 안내를 검토한다", ["여행상품기획", "여행운영지원", "고객안내지원"]),
    ("LOGISTICS", "생활문화", "물류운영·영업", "㈜교원스타트원", "SRC-ORG-02|SRC-ORG-04|SRC-ORG-05", "업무 지연 요인과 고객 요구를 묶어 개선 과제를 정한다", ["물류서비스기획", "고객운영지원", "물류개선지원"]),
    ("SHARED", "교육용 공통직무 묶음", "경영지원·디지털", "", "SRC-ORG-05", "보고서·회의 자료를 검토하고 자동화 후보를 비교한다", ["경영업무지원", "업무프로세스지원", "디지털활용지원"]),
]
WAVES = [
    ("PRE1", "2026-06-01", -9, "pre", 0.0),
    ("PRE2", "2026-06-29", -5, "pre", 0.0),
    ("PRE3", "2026-07-27", -1, "pre", 0.0),
    ("POST1", "2026-09-07", 5, "post", 0.75),
    ("POST2", "2026-11-02", 13, "post", 1.0),
]
ITEMS = [
    ("q01", "decision", "의사결정", "여러 대안을 비교하고 선택 근거를 설명한다"),
    ("q02", "decision", "의사결정", "AI가 제시한 정보의 근거와 누락을 확인한다"),
    ("q03", "coaching", "코칭·피드백", "구성원이 스스로 생각하도록 구체적인 질문을 한다"),
    ("q04", "coaching", "코칭·피드백", "관찰한 행동과 개선 방법을 연결해 피드백한다"),
    ("q05", "collaboration", "협업·위임", "목표와 완료 기준을 명확하게 공유한다"),
    ("q06", "collaboration", "협업·위임", "다른 의견을 듣고 역할과 후속 조치를 조정한다"),
    ("q07", "responsible_ai", "책임 있는 AI 활용", "업무에 AI를 사용할 때 입력자료의 허용 범위를 확인한다"),
    ("q08", "responsible_ai", "책임 있는 AI 활용", "AI 산출물을 검토하고 최종 판단의 책임을 명확히 한다"),
]
DOMAINS = ["decision", "coaching", "collaboration", "responsible_ai"]
ROLES = {"manager": 1, "peer": 2, "report": 5, "self": 1}
ROLE_WEIGHTS = {"manager": .25, "peer": .25, "report": .50}
MIN_RATERS = {"manager": 1, "peer": 1, "report": 3}


def rng(label):
    # Independent streams: changing the effect never changes selection/missingness.
    digest = hashlib.sha256((str(SEED) + ":" + label).encode()).digest()
    return random.Random(int.from_bytes(digest[:8], "big"))


def clip(x, lo, hi):
    return max(lo, min(hi, x))


def number(x):
    return "" if x is None else round(x, 6)


def write_csv(path, rows):
    if not rows:
        raise ValueError("Empty output: " + str(path))
    path.parent.mkdir(parents=True, exist_ok=True)
    keys = list(rows[0])
    assert all(set(row) == set(keys) for row in rows), str(path)
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=keys, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def form_domains(values):
    if sum(v is not None for v in values) < 6:
        return None
    result = []
    for start in (0, 2, 4, 6):
        available = [v for v in values[start:start + 2] if v is not None]
        if not available:
            return None
        result.append(st.mean(available))
    return result


def score(forms, stable_only=False):
    by_role = defaultdict(list)
    for form in forms:
        if stable_only and not form["stable"]:
            continue
        vals = form_domains(form["values"])
        if vals is not None:
            by_role[form["role"]].append(vals)
    counts = {role: len(by_role[role]) for role in ROLES}
    valid = all(counts[role] >= n for role, n in MIN_RATERS.items())
    domains = [None] * 4
    if valid:
        domains = [sum(ROLE_WEIGHTS[role] * st.mean(x[d] for x in by_role[role])
                       for role in ROLE_WEIGHTS) for d in range(4)]
        total = (st.mean(domains) - 1) * 25
    else:
        total = None
    self_score = (st.mean(by_role["self"][0]) - 1) * 25 if counts["self"] else None
    return total, domains, self_score, counts


def build(effect_scale):
    leaders, orgs, training = [], [], []
    latent, context_rows, unit_members = {}, [], defaultdict(list)
    orgs.append({**META, "org_id": "SYN_ROOT", "parent_org_id": "", "org_level": "root", "org_name": "가상_교원사업맥락_교육용조직", "business_context_code": ""})
    for code, domain, name, entity, src, task, units in CONTEXTS:
        context_rows.append({**META, "business_context_code": code, "public_business_domain": domain, "context_label": name, "public_legal_entity_context": entity, "context_source_ids": src, "fictional_ai_task": task, "organization_basis": "public_business_context_plus_fictional_structure"})
        orgs.append({**META, "org_id": "SYN_DIV_" + code, "parent_org_id": "SYN_ROOT", "org_level": "division", "org_name": "가상_" + name, "business_context_code": code})
        for u, unit_name in enumerate(units, 1):
            uid = "SYN_UNIT_%s_%02d" % (code, u)
            orgs.append({**META, "org_id": uid, "parent_org_id": "SYN_DIV_" + code, "org_level": "unit", "org_name": "가상_" + unit_name + "운영단위", "business_context_code": code})
            for i in range(10):
                lid = "SYN_L%03d" % (len(leaders) + 1)
                r = rng("leader:" + lid)
                ability = r.gauss(0, 1)
                readiness = clip(57 + 10 * ability + r.gauss(0, 10), 12, 95)
                ai = clip(49 + 9 * ability + r.gauss(0, 13), 8, 93)
                tenure = clip(r.gammavariate(2.6, 1.8), .3, 16)
                support = clip(3.4 + r.gauss(0, .65), 1.1, 4.9)
                workload = clip(62 + r.gauss(0, 14), 20, 96)
                row = {**META, "leader_id": lid, "leader_label": "가상리더%03d" % (len(leaders) + 1), "business_context_code": code, "unit_id": uid, "team_id": "SYN_TEAM_" + lid, "baseline_date": "2026-07-27", "invitation_date": "2026-07-30", "leader_tenure_years": round(tenure, 1), "team_size": r.randint(6, 18), "pre_ai_score": round(ai, 1), "digital_readiness": round(readiness, 1), "prior_ai_hours": round(clip(r.gammavariate(1.8, 3) + ability, 0, 28), 1), "manager_support": round(support, 2), "workload_index": round(workload, 1), "invited_to_course": 0}
                # Selection uses observed, pre-treatment fields only; fixed quota.
                selection_log_weight = (.48 * (row["pre_ai_score"] - 50) / 15
                    + .32 * (row["digital_readiness"] - 55) / 15
                    + .26 * (row["manager_support"] - 3.4) / .65
                    + .10 * (row["prior_ai_hours"] - 5) / 5
                    - .25 * (row["workload_index"] - 60) / 15
                    + .08 * (row["leader_tenure_years"] - 4) / 3
                    + .05 * (row["team_size"] - 12) / 4)
                latent[lid] = {"ability": ability, "selection_weight": math.exp(selection_log_weight), "base": 3.30 + .17 * ability + .055 * (support - 3.4) + r.gauss(0, .24), "domain_offsets": [r.gauss(0, .13) for _ in range(4)], "tau": clip(.18 + .045 * (55 - ai) / 15 + r.gauss(0, .075), -.09, .40)}
                leaders.append(row)
                unit_members[uid].append(row)
                orgs.append({**META, "org_id": row["team_id"], "parent_org_id": uid, "org_level": "team", "org_name": "가상_" + unit_name + "%02d팀" % (i + 1), "business_context_code": code})
    for uid, members in unit_members.items():
        rs = rng("selection:" + uid)
        # Exponential race gives weighted sampling without replacement, four slots.
        priority = [( -math.log(max(rs.random(), 1e-12)) / latent[x["leader_id"]]["selection_weight"], x) for x in members]
        for _, row in sorted(priority, key=lambda pair: pair[0])[:4]:
            row["invited_to_course"] = 1
    for row in leaders:
        lid = row["leader_id"]
        r = rng("training:" + lid)
        hypothetical_dose = 0 if r.random() < .06 else clip(r.gauss(.91, .13), .35, 1)
        latent[lid]["dose"] = hypothetical_dose
        dropout_draw = rng("dropout:" + lid).random()
        latent[lid]["dropout_wave"] = 3 if dropout_draw < .025 else (4 if dropout_draw < .055 else 99)
        invited = row["invited_to_course"]
        hours = round(hypothetical_dose * 12, 1) if invited else 0.0
        attended = int(hours > 0)
        # Quiz/usage are downstream descriptors; never inputs to propensity scores.
        training.append({**META, "leader_id": lid, "invited_to_course": invited,
            "invitation_date": "2026-07-30" if invited else "", "planned_start_date": SESSION_DATES[0],
            "planned_end_date": SESSION_DATES[-1], "observed_through_date": "2026-11-02",
            "scheduled_hours": 12, "attendance_hours": number(hours), "attended": attended,
            "attendance_status": "참석" if attended else "불참", "completed": int(hours >= 9.6),
            "completion_status": "completed" if hours >= 9.6 else ("not_completed" if attended else "not_attended"),
            "absence_category": "" if attended else ("invited_no_show" if invited else "not_invited"),
            "absence_reason": "" if attended else (rng("absence:" + lid).choice(["가상 사유: 긴급 현업 일정", "가상 사유: 고객 대응 일정", "가상 사유: 개인 일정"]) if invited else "이번 과정 미선정"),
            "post_quiz_score": number(clip(row["pre_ai_score"] + 15 * hypothetical_dose + r.gauss(0, 6), 0, 100)) if invited and hours > 0 else "",
            "post1_ai_use_days_per_week": r.randint(1, 5) if invited and hours > 0 else "",
            "external_ai_training_during_followup": 0})
    participation = {x["leader_id"]: x for x in training}
    forms, panel, comments, truth = [], [], [], []
    rater_bias = {}
    for row in leaders:
        lid, uid = row["leader_id"], row["unit_id"]
        members = unit_members[uid]
        position = next(i for i, x in enumerate(members) if x["leader_id"] == lid)
        baseline_raters = {
            "manager": ["SYN_M_" + uid],
            "peer": [members[(position + 1) % 10]["leader_id"], members[(position + 2) % 10]["leader_id"]],
            "report": ["SYN_R_%s_%d" % (lid, n) for n in range(1, 6)],
            "self": [lid],
        }
        followup_raters = {k: list(v) for k, v in baseline_raters.items()}
        if rng("manager-turnover:" + uid).random() < .10:
            followup_raters["manager"] = ["SYN_M_NEW_" + uid]
        rt = rng("turnover:" + lid)
        for role in ("peer", "report"):
            for slot in range(len(followup_raters[role])):
                if rt.random() < .12:
                    if role == "peer":
                        options = [x["leader_id"] for x in members if x["leader_id"] != lid and x["leader_id"] not in baseline_raters["peer"] + followup_raters["peer"]]
                        followup_raters[role][slot] = rt.choice(options)
                    else:
                        followup_raters[role][slot] = "SYN_R_NEW_%s_%d" % (lid, slot + 1)
        for wave_index, (wid, date, week, phase, effect_fraction) in enumerate(WAVES):
            observed_forms, zero_forms, one_forms, full_zero, full_one = [], [], [], [], []
            leader_available = wave_index < latent[lid]["dropout_wave"]
            raters = baseline_raters if phase == "pre" else followup_raters
            unit_shock = rng("unit-wave:%s:%s" % (uid, wid)).gauss(0, .07)
            own_shock = rng("leader-wave:%s:%s" % (lid, wid)).gauss(0, .075)
            # Common calendar improvement; no programmed treatment-specific pretrend.
            common_trend = .0035 * (week + 9)
            for role, identities in raters.items():
                for slot, rid in enumerate(identities, 1):
                    fid = "SYN_FORM_%s_%s_%s_%d" % (lid, wid, role.upper(), slot)
                    response_rng = rng("response:" + fid)
                    no_response = response_rng.random() < {"manager": .025, "peer": .04, "report": .06, "self": .04}[role]
                    status = "leader_unavailable" if not leader_available else ("no_response" if no_response else "submitted")
                    if rid not in rater_bias:
                        rater_bias[rid] = rng("rater:" + rid).gauss(0, .16)
                    stable = int(rid == baseline_raters[role][slot - 1])
                    values0, values1, mask = [], [], []
                    item_rng = rng("items:" + fid)
                    for j, (qid, domain, _, _) in enumerate(ITEMS):
                        d = j // 2
                        baseline = (latent[lid]["base"] + latent[lid]["domain_offsets"][d]
                            + common_trend + unit_shock + own_shock + rater_bias[rid]
                            + {"manager": .02, "peer": .00, "report": -.035, "self": .25}[role]
                            + item_rng.gauss(0, .38) + (.035 if j % 2 else -.035))
                        tau = latent[lid]["tau"] * latent[lid]["dose"] * effect_fraction * effect_scale * [1.0, .8, .75, 1.45][d]
                        values0.append(int(clip(math.floor(baseline + .5), 1, 5)))
                        values1.append(int(clip(math.floor(baseline + tau + .5), 1, 5)))
                        mask.append(status != "submitted" or response_rng.random() < .015)
                    obs0 = [None if miss else value for miss, value in zip(mask, values0)]
                    obs1 = [None if miss else value for miss, value in zip(mask, values1)]
                    observed = obs1 if participation[lid]["attended"] else obs0
                    def f(vals):
                        return {"role": role, "stable": stable, "values": vals}
                    observed_forms.append(f(observed)); zero_forms.append(f(obs0)); one_forms.append(f(obs1))
                    full_zero.append(f(values0)); full_one.append(f(values1))
                    record = {**META, "form_id": fid, "leader_id": lid, "unit_id": uid, "wave_id": wid, "rater_id": rid, "rater_role": role, "rater_slot": slot, "same_rater_as_pre3": stable, "response_status": status, "item_missing_reason": "not_observed" if status == "submitted" and any(mask) else ("" if status == "submitted" else status)}
                    record.update({item[0]: "" if value is None else value for item, value in zip(ITEMS, observed)})
                    record["valid_form"] = int(form_domains(observed) is not None)
                    forms.append(record)
                    comment_rng = rng("comment:" + fid)
                    if status == "submitted" and comment_rng.random() < .16:
                        tone = comment_rng.choice(["positive", "mixed", "needs_support", "insufficient_observation"])
                        task = next(c[5] for c in CONTEXTS if c[0] == row["business_context_code"])
                        phrases = {
                            "positive": ["선택한 안의 이유를 구체적으로 설명해 도움이 되었습니다.", "서로 다른 의견을 정리하고 확인할 사항을 명확하게 남겼습니다.", "담당자와 완료 기준을 함께 정해 이후 협업이 수월했습니다.", "초안의 사실관계를 다시 확인하고 수정 근거를 공유했습니다.", "정답을 바로 말하기보다 생각할 수 있는 질문을 해주었습니다.", "잘된 점과 바꿀 행동을 구분한 피드백이 유용했습니다."],
                            "mixed": ["초안 정리는 빨라졌지만 팀원 의견을 듣는 시간은 더 필요합니다.", "개별 피드백은 구체적이었으나 다음 점검 시점이 불명확했습니다.", "새로운 방법을 제안했지만 기존 업무와 병행할 여유가 부족했습니다.", "대안을 비교하는 것은 도움이 됐지만 검토 기준이 상황마다 달랐습니다.", "회의에서는 의견을 잘 들었지만 실행 단계의 역할 조정이 늦었습니다.", "결과물을 수정한 이유까지 공유하면 학습에 더 도움이 되겠습니다."],
                            "needs_support": ["결과를 검토할 공통 기준이 더 필요합니다.", "AI에 입력해도 되는 자료의 구체적인 예시가 필요합니다.", "위임한 업무의 범위와 의사결정 권한을 다시 확인하고 싶습니다.", "바쁜 시기에도 적용할 수 있는 짧은 업무 예시가 있으면 좋겠습니다.", "다른 팀과 공유할 때 누가 최종 확인하는지 분명히 정하면 좋겠습니다.", "코칭 대화를 이어갈 후속 질문과 점검 기회를 더 마련해 주세요."],
                            "insufficient_observation": ["직접 함께한 업무가 적어 변화 여부를 판단하기 어렵습니다.", "이번에는 결과물만 보아 검토 과정까지 관찰하지 못했습니다.", "업무가 바뀌어 이전 시점과 같은 조건으로 비교하기 어렵습니다.", "최근 협업을 시작했으므로 몇 차례 더 관찰하고 답변하고 싶습니다."],
                        }
                        scene = comment_rng.choice(["최근 업무 협의에서", "자료를 함께 검토하면서", "팀의 실행계획을 논의할 때", "관련 업무를 인계받으며", "주간 점검 과정에서", "협업 과제를 진행하면서"])
                        request = comment_rng.choice(["다음에도 구체적인 사례를 함께 살펴보고 싶습니다.", "후속 실행 여부를 다시 확인하면 좋겠습니다.", "업무별로 참고할 수 있는 양식이 있으면 좋겠습니다.", "서로의 판단 근거를 나누는 시간을 유지하면 좋겠습니다.", "현장 상황을 반영해 우선순위를 함께 정했으면 합니다.", ""])
                        if role == "self":
                            phrases = {
                                "positive": ["판단 근거를 팀에 설명하고 의견을 더 확인하려고 노력했습니다.", "완료 기준과 역할을 구체적으로 정리해 공유했습니다.", "AI 초안의 근거를 다시 점검하고 수정 이유를 남겼습니다.", "바로 답을 주기보다 구성원에게 생각할 질문을 해보았습니다."],
                                "mixed": ["초안 작성은 수월했지만 팀원 의견을 충분히 듣지는 못했습니다.", "피드백을 구체화했으나 후속 점검은 미뤄졌습니다.", "여러 대안을 비교했지만 판단 기준을 일관되게 적용하기 어려웠습니다.", "AI 결과를 수정한 이유를 팀에 더 잘 설명해야겠다고 느꼈습니다."],
                                "needs_support": ["검토 기준을 구체화할 수 있는 동료 리더의 예시가 필요합니다.", "입력 가능한 자료의 경계를 사례로 더 확인하고 싶습니다.", "코칭 질문을 실제 면담에 연결할 연습이 더 필요합니다.", "적용 시간을 확보하고 역할을 조정하는 데 도움이 필요합니다."],
                                "insufficient_observation": ["직접 시도한 횟수가 적어 제 행동 변화를 판단하기 어렵습니다.", "아직 결과를 충분히 점검하지 못해 다음 평가에서 확인하려 합니다.", "업무 조건이 달라 이전과 같은 기준으로 제 행동을 비교하기 어렵습니다."],
                            }
                        body = scene + " " + comment_rng.choice(phrases[tone])
                        comments.append({**META, "comment_id": "SYN_COMMENT_%05d" % (len(comments) + 1), "form_id": fid, "leader_id": lid, "wave_id": wid, "rater_role": role, "comment_text": "[가상 응답] 업무 맥락: " + task + ". " + body + (" " + request if request else "")})
            total, domains, self_total, counts = score(observed_forms)
            stable_total = score(observed_forms, stable_only=True)[0]
            valid_external_forms = [x for x in observed_forms if x["role"] != "self" and form_domains(x["values"]) is not None]
            missing_roles = [role for role, minimum in MIN_RATERS.items() if counts[role] < minimum]
            record = {**META, "leader_id": lid, "business_context_code": row["business_context_code"], "unit_id": uid, "invited_to_course": row["invited_to_course"], "attended": participation[lid]["attended"], "wave_id": wid, "measurement_date": date, "relative_week": week, "leader_available": int(leader_available), "score_external_100": number(total), "score_self_100": number(self_total), "score_stable_raters_100": number(stable_total), "valid_external_score": int(total is not None), "invalid_reason": "|".join("insufficient_" + role for role in missing_roles), "manager_n": counts["manager"], "peer_n": counts["peer"], "report_n": counts["report"], "self_n": counts["self"], "external_valid_forms": len(valid_external_forms), "retained_rater_share": number(st.mean(x["stable"] for x in valid_external_forms)) if valid_external_forms else ""}
            record.update({domain + "_score_100": number((value - 1) * 25) if value is not None else "" for domain, value in zip(DOMAINS, domains)})
            panel.append(record)
            y0, y1 = score(zero_forms)[0], score(one_forms)[0]
            truth.append({**META, "leader_id": lid, "wave_id": wid, "invited_to_course": row["invited_to_course"], "attended": participation[lid]["attended"], "selection_weight_not_propensity": number(latent[lid]["selection_weight"]), "latent_full_dose_tau_likert": number(latent[lid]["tau"] * effect_scale), "individual_course_dose": number(latent[lid]["dose"]), "score_without_course_observed_mask_100": number(y0), "score_with_individual_dose_observed_mask_100": number(y1), "true_dose_effect_observed_mask_100": number(y1 - y0) if y0 is not None else "", "score_without_course_complete_forms_100": number(score(full_zero)[0]), "score_with_individual_dose_complete_forms_100": number(score(full_one)[0])})
    waves = [{**META, "wave_id": wid, "measurement_date": date, "relative_week": week, "phase": phase} for wid, date, week, phase, frac in WAVES]
    items = [{**META, "item_id": qid, "domain_id": domain, "domain_label": label, "item_text": text, "minimum": 1, "maximum": 5, "anchors": "1=거의 관찰되지 않음;2=드물게;3=때때로;4=자주;5=일관되게", "scale_status": "fictional_teaching_scale_not_validated"} for qid, domain, label, text in ITEMS]
    requests = [{**META, "request_id": "SYN_REQ_%02d" % (i + 1), "business_context_code": c[0], "fictional_request": "리더가 AI를 활용해 다음 업무를 개선할 수 있도록 지원해 주세요: " + c[5], "hrd_followup_question": "교육으로 바꿀 행동과 업무 절차·자료 접근·검토 기준의 개선을 구분했는가?"} for i, c in enumerate(CONTEXTS)]
    return {
        "06_공통자료/03_사업맥락.csv": context_rows,
        "06_공통자료/02_가상조직.csv": orgs,
        "01_요구분석/02_전체리더_사전명부.csv": leaders,
        "04_운영/04_출결수료_기록.csv": training,
        "02_설계/04_측정시점_계획.csv": waves,
        "02_설계/03_다면평가_문항.csv": items,
        "05_평가/05_원자료/00_다면평가_원자료.csv": forms,
        "05_평가/05_원자료/01_주관식의견.csv": comments,
        "05_평가/05_원자료/02_리더시점_패널.csv": panel,
        "01_요구분석/03_교육요구_요청.csv": requests,
        "07_제작관리/09_교수자자료/01_잠재결과.csv": truth,
    }


def prepare_sequence_tables(tables):
    original = tables["01_요구분석/02_전체리더_사전명부.csv"]
    baseline = [{k: v for k, v in r.items() if k not in ("invited_to_course", "invitation_date")} for r in original]
    tables["01_요구분석/02_전체리더_사전명부.csv"] = baseline
    training = {r["leader_id"]: r for r in tables["04_운영/04_출결수료_기록.csv"]}
    status = [{**r, **training[r["leader_id"]]} for r in baseline]
    tables["04_운영/01_전체리더_참석현황.csv"] = status
    tables["04_운영/02_교육참석자_명부.csv"] = [r.copy() for r in status if r["attended"]]
    tables["04_운영/03_교육불참자_명부.csv"] = [r.copy() for r in status if not r["attended"]]
    sessions = []
    for leader in status:
        total_tenths = round(leader["attendance_hours"] * 10)
        amounts = [total_tenths // 4 + int(i < total_tenths % 4) for i in range(4)]
        rng("session:" + leader["leader_id"]).shuffle(amounts)
        for i, (date, amount) in enumerate(zip(SESSION_DATES, amounts), 1):
            sessions.append({**META, "leader_id": leader["leader_id"], "session_id": "SYN_SESSION_%02d" % i,
                "session_no": i, "session_date": date, "scheduled_start": "09:00", "scheduled_end": "12:00",
                "session_scheduled_hours": 3, "session_attendance_hours": amount / 10,
                "session_attended": int(amount > 0), "session_record_basis": "synthetic_allocation_of_total_hours"})
    tables["04_운영/05_차시별출결_기록.csv"] = sessions
    chosen = [r["leader_id"] for r in status if r["attended"]][:6]
    texts = [
        ("question", "AI가 제시한 고객 안내문을 검토할 때 어떤 근거부터 확인하면 좋을까요?", 0, ""),
        ("question", "현장 구성원의 어려움을 AI 코칭 질문으로 바꾸는 예시가 궁금합니다.", 0, ""),
        ("question", "협업 과제를 위임할 때 담당자와 완료 기준을 어떻게 함께 적을까요?", 0, ""),
        ("question", "실습에 실제 고객 정보를 넣어도 되나요?", 1, "이번 실습은 제공된 가상 자료만 사용합니다. 현업 적용 전에는 조직의 자료 입력 기준을 확인하세요."),
        ("question", "출석과 과제 제출 중 어느 것으로 수료를 판단하나요?", 1, "이 가상 사례의 수료는 12시간 중 9.6시간 이상 출석으로 판단합니다. 과제 루브릭은 별도의 학습평가에 사용합니다."),
        ("assignment", "[가상 과제] 회의록을 바탕으로 역할·완료 기준·점검일이 포함된 위임안을 작성했습니다.", 0, "")]
    tables["04_운영/09_질문과과제_운영기록.csv"] = [{**META, "post_id": "SYN_POST_%03d" % (i + 1),
        "type": x[0], "leader_id": chosen[i], "body": x[1], "answered": x[2], "answer": x[3]}
        for i, x in enumerate(texts)]
    tables["06_공통자료/05_가상교육과정.csv"] = [{**META, "course_title": COURSE_TITLE,
        "course_start_date": SESSION_DATES[0], "course_end_date": SESSION_DATES[-1],
        "scheduled_hours": 12, "session_count": 4, "eligible_leaders": len(status),
        "planned_invitees": sum(r["invited_to_course"] for r in status),
        "attendance_rule": "attendance_hours > 0", "completion_rule": "attendance_hours >= 9.6",
        "course_population_note": "가상 전체 리더 대상 단일 과정; 다른 교육기수·후속과정 없음"}]
    return tables


def write_app_data(root, tables):
    status = tables["04_운영/01_전체리더_참석현황.csv"]
    fields = ["leader_id", "leader_label", "business_context_code", "unit_id", "attended", "attendance_status",
              "attendance_hours", "completion_status", "completed", "invited_to_course", "absence_reason"]
    data = {"course": {**META, "title": COURSE_TITLE, "scheduled_hours": 12,
                       "start_date": SESSION_DATES[0], "end_date": SESSION_DATES[-1]},
            "leaders": [{**META, **{k: r[k] for k in fields}} for r in status],
            "posts": [{**r, "answered": bool(r["answered"])} for r in tables["04_운영/09_질문과과제_운영기록.csv"]]}
    path = root / "03_개발/06_실습화면_데이터.js"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("// Generated from numbered CSVs; all records are fictional.\nwindow.HRD_DATA = " +
                    json.dumps(data, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
    return path


DESCRIPTIONS = {
    "is_synthetic": "모든 행 1: 실제 관측·인사자료가 아닌 가상 생성 행",
    "scenario_id": "가상 시나리오 버전 식별자",
    "leader_id": "가상 리더 ID; 분석의 개인 단위",
    "leader_label": "가상 표시명; 실명 아님",
    "business_context_code": "교육용 사업·직무 집단; 실제 조직코드 아님",
    "public_business_domain": "공식 사업 분류 참고; SHARED는 교육용 공통직무 묶음",
    "context_label": "공개 사업맥락을 요약한 교육용 명칭",
    "public_legal_entity_context": "공개 자료의 관련 법인명; 가상조직 소속/보고체계를 뜻하지 않음",
    "context_source_ids": "공개 출처 ID; 01_요구분석/01_사업과조직_배경.md 참조",
    "fictional_ai_task": "공개 사업맥락에서 만든 가상 리더 과제",
    "organization_basis": "공개 사업맥락과 가상 조직계층의 조합이라는 표시",
    "org_id": "가상 조직 노드 ID",
    "parent_org_id": "가상 상위 노드 ID; root는 빈칸",
    "org_level": "root/division/unit/team: 교육용 계층",
    "org_name": "가상_ 접두어 조직명; 실제 조직도 아님",
    "unit_id": "가상 운영단위; exact matching과 군집 추론 단위",
    "team_id": "리더가 담당하는 가상 팀 ID",
    "baseline_date": "선정 이전 특성의 기준일",
    "leader_tenure_years": "리더 역할 경력(년), 사전 변수",
    "team_size": "가상 팀 인원(명), 사전 변수",
    "pre_ai_score": "사전 AI 수행평가(0~100), 리더십 결과변수와 별개",
    "digital_readiness": "사전 디지털업무 준비도(0~100), 교육용 지표",
    "prior_ai_hours": "사전 AI 학습 시간(시간)",
    "manager_support": "사전 상위리더 지원도(1~5), 교육용 지표",
    "workload_index": "사전 업무부담(0~100), 교육용 지표",
    "scheduled_hours": "예정 교육시간:12시간",
    "post_quiz_score": "교육 후 퀴즈(0~100); 교육 미제공/불참은 빈칸, PS 제외",
    "post1_ai_use_days_per_week": "교육 후 1차 시점 자기보고 활용일수(1~5); PS 제외",
    "external_ai_training_during_followup": "관측기간 다른 AI 교육 노출; 기본 생성설정 0",
    "wave_id": "PRE1/PRE2/PRE3/POST1/POST2",
    "measurement_date": "평가 기준일 ISO 날짜",
    "relative_week": "2026-08-03 교육 시작일 기준 주차",
    "phase": "pre/post",
    "treatment_effect_fraction": "교수자용 생성 가정:최종 잠재효과 대비 비율; 분석 공변량 아님",
    "item_id": "가상 행동평가 문항 ID",
    "domain_id": "가상 역량영역 ID",
    "domain_label": "가상 역량영역 한국어명",
    "item_text": "직접 만든 행동문항; 실제 교원 평가도구 아님",
    "minimum": "문항 최솟값",
    "maximum": "문항 최댓값",
    "anchors": "교육용 응답척도 설명",
    "scale_status": "가상·미타당화 척도임을 표시",
    "form_id": "리더-시점-역할-슬롯 평가기회 ID; 미응답도 행 유지",
    "rater_id": "가상 평가자 ID; unit 안에서 상사/동료 평가자가 공유될 수 있음",
    "rater_role": "manager/peer/report/self",
    "rater_slot": "역할 안의 평가기회 순번",
    "same_rater_as_pre3": "PRE3의 같은 역할·슬롯 평가자와 동일하면 1",
    "response_status": "submitted/no_response/leader_unavailable",
    "item_missing_reason": "빈 문항 사유; 제출 내 결측은 not_observed; 그 외 응답상태",
    "valid_form": "8문항 중 6개 이상, 각 영역 1개 이상 응답이면 1",
    "comment_id": "가상 주관식 응답 ID",
    "comment_text": "템플릿 조합으로 생성한 가상 발언; 실제 직원 인용 아님",
    "leader_available": "해당 평가 시점 추적 가능 여부; 후기 탈락 후 0 유지",
    "score_external_100": "역할 가중 외부 다면평가(0~100):상사.25+동료.25+부하.50",
    "score_self_100": "자기평가(0~100); 외부 종합과 분리",
    "score_stable_raters_100": "PRE3와 같은 평가자만 사용한 외부점수; 최소요건 동일",
    "valid_external_score": "상사>=1,동료>=1,부하>=3의 유효폼 확보 시 1",
    "invalid_reason": "점수 산출 최소요건에 미달한 역할 목록",
    "manager_n": "유효 상사 평가폼 수",
    "peer_n": "유효 동료 평가폼 수",
    "report_n": "유효 부하 평가폼 수",
    "self_n": "유효 자기 평가폼 수",
    "external_valid_forms": "유효 상사·동료·부하 평가폼 합계; 독립 표본 수 아님",
    "retained_rater_share": "유효 외부 평가폼 중 PRE3와 동일 평가자의 비율",
    "request_id": "가상 교육요청 ID",
    "fictional_request": "가상 사업별 교육요청 문장",
    "hrd_followup_question": "요구분석에서 점검할 HRD 질문",
    "selection_weight_not_propensity": "고정정원 가중 비복원선정의 가중치; 실제 포함확률/PS 아님",
    "latent_full_dose_tau_likert": "생성한 완전참여 잠재효과; 반올림 전 1~5 척도, 관측점수 효과와 다름",
    "score_without_course_observed_mask_100": "동일 관측·결측 구성에서 미교육 잠재 외부점수",
    "score_without_course_complete_forms_100": "모든 예정폼·문항 응답을 가정한 미교육 잠재점수",
}
DESCRIPTIONS.update({
    "course_id": "전 단계 공통 단일 가상 과정ID; SYN_COURSE_AI_LEADER_2026_01",
    "invitation_date": "이번 단일 과정의 초대일; 미초대자는 빈칸",
    "invited_to_course": "이번 과정 초대 여부:1/0; 실제 참석·수료와 별개; PS 제외",
    "attended": "실제 참석 여부:1=누적 출석시간>0,0=0시간; 주 분석 집단",
    "attendance_status": "attended에 대응하는 참석/불참 표시",
    "attendance_hours": "이번 단일 과정의 실제 누적 출석시간; 불참은 0시간; 결측 아님",
    "completed": "수료 여부:누적 출석시간>=9.6이면1; 학습성취와 별개",
    "completion_status": "completed=수료;not_completed=일부참석 미수료;not_attended=불참",
    "absence_category": "불참사유 유형:invited_no_show/not_invited; 참석자는 해당없음",
    "absence_reason": "교육용 가상 불참사유; 실제 개인 사유 아님",
    "planned_start_date": "동일한 단일 과정 시작일; 참석 여부와 무관",
    "planned_end_date": "동일한 단일 과정 종료일; 참석 여부와 무관",
    "observed_through_date": "교육 후 추적관측 종료일",
    "individual_course_dose": "개인별 생성 참여량0~1; 미참석자에도 교수자용 잠재량이 있음; PS 금지",
    "score_with_individual_dose_observed_mask_100": "고정된 개인별 참여량 적용 시 잠재 외부점수; 무조건 참석 처치의 잠재결과가 아님",
    "true_dose_effect_observed_mask_100": "개인별 생성 참여량의 잠재점수 차이; 0량이면0; 교수자용",
    "score_with_individual_dose_complete_forms_100": "전 예정응답을 가정한 개인별 참여량의 잠재 외부점수",
    "session_id": "단일 과정의 차시ID; 기수나 별도 교육과정 아님",
    "session_no": "동일 과정 안의 차시 순서1~4",
    "session_date": "차시의 가상 운영일",
    "scheduled_start": "가상 차시 시작시각(KST)", "scheduled_end": "가상 차시 종료시각(KST)",
    "session_scheduled_hours": "차시 예정시간3시간", "session_attendance_hours": "누적시간을 차시별로 가상 배분한 출석시간0~3",
    "session_attended": "차시 출석시간>0이면1", "session_record_basis": "차시기록이 누적시간으로부터 합성되었음을 명시",
    "post_id": "교육용 질문·과제 게시물ID", "type": "question/assignment; 과제는 미답변 질문 건수에서 제외",
    "body": "가상 게시글 본문", "answered": "질문 답변완료1/미답변0; 과제는0이며 질문 집계 제외",
    "answer": "가상 질문 답변; 미답변/과제는 빈칸", "course_title": "단일 가상 교육과정명",
    "course_start_date": "단일 가상 과정 시작일", "course_end_date": "단일 가상 과정 종료일",
    "session_count": "단일 과정 차시 수4", "eligible_leaders": "대상 모집단240명",
    "planned_invitees": "이번 과정 초대96명; 실제 참석90명과 구분",
    "attendance_rule": "전체 리더를 참석/불참으로 나누는 판정식", "completion_rule": "참석자 안의 수료 판정식",
    "course_population_note": "동일 단일 과정의 비교라는 범위 설명",
})

for item in ITEMS:
    DESCRIPTIONS[item[0]] = "1~5 정수 행동평가: " + item[3] + "; 빈칸은 미관찰/미응답"
for domain in DOMAINS:
    DESCRIPTIONS[domain + "_score_100"] = "가상 " + domain + " 영역의 고정 역할가중 점수(0~100)"
PS_FIELDS = {"leader_tenure_years", "team_size", "pre_ai_score", "digital_readiness", "prior_ai_hours", "manager_support", "workload_index", "business_context_code"}


def dictionary(tables):
    output = []
    for name, rows in tables.items():
        for field in rows[0]:
            if field not in DESCRIPTIONS:
                raise ValueError("Missing dictionary definition: " + field)
            nonempty = [r[field] for r in rows if r[field] != ""]
            numeric = nonempty and all(isinstance(v, (int, float)) for v in nonempty)
            datatype = "number" if numeric else "string"
            bounds = (str(min(nonempty)) + ".." + str(max(nonempty))) if numeric else ""
            output.append({**META, "file": name, "field": field, "data_type": datatype, "description_ko": DESCRIPTIONS[field], "missing_policy": "blank=missing/not_applicable; see response_status or 06_공통자료/00_가상데이터_설명.md" if any(r[field] == "" for r in rows) else "none in this release", "generated_range_not_population": bounds, "ps_use": "predictor" if name == "04_운영/01_전체리더_참석현황.csv" and field in PS_FIELDS else ("treatment" if name == "04_운영/01_전체리더_참석현황.csv" and field == "attended" else ("exact_stratum" if name == "04_운영/01_전체리더_참석현황.csv" and field == "unit_id" else "no"))})
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--effect-scale", type=float, default=1.0, help="0 generates a null-effect validation scenario with identical random streams")
    args = parser.parse_args()
    if args.effect_scale < 0:
        parser.error("effect-scale must be non-negative")
    tables = prepare_sequence_tables(build(args.effect_scale))
    learner_tables = {name: rows for name, rows in tables.items() if not name.startswith("07_제작관리/")}
    instructor_tables = {name: rows for name, rows in tables.items() if name.startswith("07_제작관리/09_교수자자료/")}
    tables["06_공통자료/01_변수사전.csv"] = dictionary(learner_tables)
    tables["07_제작관리/09_교수자자료/02_정답변수사전.csv"] = dictionary(instructor_tables)
    manifest = {"scenario_id": SCENARIO, "course_id": COURSE_ID, "synthetic": True, "seed": SEED,
        "effect_scale": args.effect_scale, "specification_date": "2026-11-30", "encoding": "UTF-8 with BOM",
        "csv_missing": "empty cell=missing or not applicable; confirmed absence=0 attendance hours",
        "selection": "four invitees per ten leaders in each fictional unit; observed pre-course covariates only",
        "treatment_definition": "actual attendance_hours > 0; invitation and completion are separate",
        "real_employee_records": 0, "actual_workshop_attendees": 6, "fictional_leaders": 240,
        "fictional_invited": 96, "fictional_attended": 90, "fictional_nonattended": 150,
        "fictional_completed": 74, "fictional_partial_attendees": 16, "fictional_invited_no_shows": 6,
        "fictional_not_invited": 144, "units": 24, "raters_per_leader_wave": 9, "item_count": 8,
        "session_record_basis": "synthetic allocation of preserved original total hours, not observed timestamps",
        "score_rule": "valid form >=6/8 items and >=1/domain; equal 4 domain means; manager .25 peer .25 report .50; minima1/1/3; (likert-1)*25; self separate",
        "files": {}}
    for name, rows in tables.items():
        path = args.output_root / name
        write_csv(path, rows)
        manifest["files"][name] = {"rows": len(rows), "columns": len(rows[0]), "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}
    app_path = write_app_data(args.output_root, tables)
    manifest["app_data_sha256"] = hashlib.sha256(app_path.read_bytes()).hexdigest()
    manifest["generator_sha256"] = hashlib.sha256(Path(__file__).read_bytes()).hexdigest()
    manifest_path = args.output_root / "06_공통자료/04_생성기록.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"output_root": str(args.output_root), "seed": SEED, "effect_scale": args.effect_scale, "rows": {name: len(rows) for name, rows in tables.items()}}, ensure_ascii=False))


if __name__ == "__main__":
    main()
