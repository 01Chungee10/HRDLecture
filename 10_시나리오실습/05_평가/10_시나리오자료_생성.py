#!/usr/bin/env python3
"""Create explicit 2027 teaching derivatives; never change 2026 originals.

Only run when intentionally rebuilding the supplied fictional scenario. Normal
learners attach the already committed files; generating data is not a class step.
Uses Python's standard library. No hidden truth or potential-outcome file is read.
"""
from pathlib import Path
import csv
import hashlib
import json
import random
import re

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parent
COURSE = "SYN_COURSE_AI_LEADER_2027_01"
SCENARIO = "FAKE_HRD_LEADER_AI_2027_V1"
SEED = 20261201
BASE = {"is_synthetic": 1, "scenario_id": SCENARIO, "course_id": COURSE}


def read_csv(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def write_csv(path, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def convert(value):
    value = value.replace("SYN_COURSE_AI_LEADER_2026_01", COURSE)
    value = value.replace("FAKE_KYOWON_LEADER_AI_2026_V2", SCENARIO)
    return re.sub(r"\b2026-(\d\d-\d\d)\b", r"2027-\1", value)


def main():
    mapping = {
        "01_요구분석/02_전체리더_사전명부.csv": "02_가상니즈/01_전체리더_사전명부.csv",
        "01_요구분석/03_교육요구_요청.csv": "02_가상니즈/02_교육요구_요청.csv",
        "04_운영/01_전체리더_참석현황.csv": "04_운영데이터/01_전체리더_참석현황.csv",
        "04_운영/02_교육참석자_명부.csv": "04_운영데이터/02_교육참석자_명부.csv",
        "04_운영/03_교육불참자_명부.csv": "04_운영데이터/03_교육불참자_명부.csv",
        "04_운영/04_출결수료_기록.csv": "04_운영데이터/04_출결수료_기록.csv",
        "04_운영/05_차시별출결_기록.csv": "04_운영데이터/05_차시별출결_기록.csv",
        "04_운영/09_질문과과제_운영기록.csv": "04_운영데이터/06_질문과과제_운영기록.csv",
        "05_평가/05_원자료/00_다면평가_원자료.csv": "05_평가/02_다면평가_원자료.csv",
        "05_평가/05_원자료/02_리더시점_패널.csv": "05_평가/03_리더시점_패널.csv",
        "05_평가/05_원자료/01_주관식의견.csv": "05_평가/04_주관식의견.csv",
        "02_설계/03_다면평가_문항.csv": "05_평가/11_다면평가_문항.csv",
        "02_설계/04_측정시점_계획.csv": "05_평가/12_측정시점_계획.csv",
    }
    # Keep all values except scenario/course identifiers and explicit calendar years.
    records = []
    for original, destination in mapping.items():
        src, dest = REPO / original, ROOT / destination
        rows = read_csv(src)
        converted = [{key: convert(value) for key, value in row.items()} for row in rows]
        write_csv(dest, converted)
        records.append({"source": original, "source_sha256": sha(src),
                        "destination": "10_시나리오실습/" + destination,
                        "sha256": sha(dest), "rows": len(rows),
                        "transforms": ["course_id to 2027", "scenario_id to FAKE_HRD_LEADER_AI_2027_V1",
                                       "explicit 2026 calendar dates +1 year; all other cells preserved"]})

    # An operation-stage attachment must not reveal November follow-up fields.
    attendance = read_csv(ROOT / "04_운영데이터/01_전체리더_참석현황.csv")
    operational_columns = ["is_synthetic", "scenario_id", "course_id", "leader_id", "leader_label",
                           "business_context_code", "unit_id", "invited_to_course", "invitation_date",
                           "planned_start_date", "planned_end_date", "scheduled_hours", "attendance_hours",
                           "attended", "attendance_status", "completed", "completion_status",
                           "absence_category", "absence_reason"]
    snapshot = [{**{key: row[key] for key in operational_columns}, "snapshot_date": "2027-08-07"} for row in attendance]
    write_csv(ROOT / "04_운영데이터/07_운영종료_스냅샷.csv", snapshot)

    rng = random.Random(SEED)
    roster = read_csv(ROOT / "02_가상니즈/01_전체리더_사전명부.csv")
    contexts = sorted({x["business_context_code"] for x in roster})
    sampled = []
    for context in contexts:
        sampled.extend(rng.sample([r for r in roster if r["business_context_code"] == context], 15))
    domains = ["decision", "coaching", "collaboration", "responsible_ai"]
    barriers = ["검토 기준이 모호해 다시 확인하는 시간이 길어요.",
                "다른 부서의 자료를 볼 수 없어 업무를 멈추게 돼요.",
                "실제 대화를 연습할 시간이 필요해요.",
                "담당자마다 완료 기준을 다르게 이해해요.",
                "허용되는 입력자료와 승인 담당자를 모르겠어요.",
                "업무량 때문에 적용할 시간을 확보하기 어려워요."]
    tasks = {"decision": "대안별 근거와 불확실성을 비교하는 연습을 하고 싶어요.",
             "coaching": "AI가 쓴 피드백을 제 말로 고치고 상대의 반응까지 연습하고 싶어요.",
             "collaboration": "누가 무엇을 언제까지 하는지 보이는 업무 안내를 만들고 싶어요.",
             "responsible_ai": "업로드 가능한 자료를 고르고 결과를 확인하는 기준을 익히고 싶어요."}
    needs = []
    for index, row in enumerate(sorted(sampled, key=lambda r: r["leader_id"]), 1):
        domain = domains[rng.randrange(4)]
        confidence = max(1, min(5, round(float(row["digital_readiness"]) / 22 + rng.uniform(-1, 1))))
        needs.append({**BASE, "need_id": f"SYN_NEED_{index:03d}", "leader_id": row["leader_id"],
                      "baseline_date": "2027-07-27", "business_context_code": row["business_context_code"],
                      "priority_domain": domain, "importance_1to5": rng.choice([3, 4, 4, 5, 5]),
                      "current_confidence_1to5": rng.choice([1, 2, 2, 3, 3, 4]),
                      "digital_confidence_1to5": confidence,
                      "weekly_time_minutes": rng.choice([20, 30, 45, 60, 90]),
                      "main_barrier": barriers[rng.randrange(len(barriers))], "request_text": tasks[domain]})
    write_csv(ROOT / "02_가상니즈/03_학습자니즈_설문.csv", needs)
    interviews = []
    details = [
        ("대안 보고서 검토", "AI가 만든 비교표를 읽어도 어떤 근거가 빠졌는지 설명하기 어려워요.", "최근 검토 장면을 말로 회상한 가상 진술이에요. 실제 작업 로그는 없어요.", "검토 기준과 근거 확인의 연습 부족일 수 있어요.", "최신 원문을 찾을 수 있는 자료 목록과 검토 책임자를 정해야 해요."),
        ("코칭 면담 준비", "피드백 초안은 빨리 나오는데 구성원이 방어적으로 반응하면 대화를 잇기 어려워요.", "면담 상황에 대한 가상 자기보고예요. 관찰평가는 아직 없어요.", "질문하기와 구체적 행동 피드백 연습이 필요할 수 있어요.", "면담 시간을 일정에 보장하고 상위 리더가 후속 점검을 지원해야 해요."),
        ("협업 과제 위임", "담당자는 정했지만 완료 기준을 서로 다르게 이해해 재작업이 생겨요.", "재작업 사례에 관한 가상 진술이에요. 발생 비율은 알 수 없어요.", "완료 기준을 표현하고 이해를 확인하는 기능이 부족할 수 있어요.", "부서 간 승인 권한과 인계 절차를 먼저 합의해야 해요."),
        ("AI 입력자료 준비", "문서를 올려도 되는지 몰라 도구를 사용하지 못한 적이 있어요.", "자료 접근에 관한 가상 진술이에요. 실제 보안정책 판정은 아니에요.", "정보 분류와 산출물 검토 연습이 필요할 수 있어요.", "회사에서 허용하는 자료와 문의 창구를 명시해야 해요."),
    ]
    for index, context in enumerate(contexts, 1):
        row = next(r for r in sampled if r["business_context_code"] == context)
        task, problem, evidence, cause, nontraining = details[(index - 1) % 4]
        interviews.append({**BASE, "interview_id": f"SYN_INT_{index:02d}", "leader_id": row["leader_id"],
                           "interview_date": "2027-07-27", "business_context_code": context,
                           "observed_task": task, "problem_statement": problem, "evidence_status": evidence,
                           "hypothesized_cause": cause, "nontraining_support": nontraining})
    write_csv(ROOT / "02_가상니즈/04_인터뷰.csv", interviews)

    attendees = read_csv(ROOT / "04_운영데이터/02_교육참석자_명부.csv")
    rng_reaction = random.Random(SEED + 1)
    responders = rng_reaction.sample([r for r in attendees if r["completed"] == "1"], 60)
    responders += rng_reaction.sample([r for r in attendees if r["completed"] == "0"], 12)
    texts = ["사례를 함께 고쳐 보니 검토 기준이 명확해졌어요. 업무에 유용하겠어요.",
             "연습은 도움이 됐지만 진행 속도가 빨라서 마지막 과제를 마치기 어려웠어요.",
             "자료 첨부 과정이 어려웠고 따라 할 시간이 부족했어요.",
             "다음 업무 회의에서 한 번 적용해 보려고 해요.",
             "아직 현업에 적용하지 않아 도움이 되는지 판단하기 어려워요.",
             "코칭 대화를 직접 연습한 부분이 유용했고 설명도 명확했어요.",
             "과제는 유용했지만 실습 시간이 부족했어요. 짧은 복습 자료가 있으면 좋겠어요.",
             "승인 절차와 자료 접근 문제가 남아 있어 적용하기 어려워요.",
             "수업 자료를 내려받아 보관했어요.",
             "동료의 질문을 함께 보니 검토할 근거를 찾는 데 도움이 됐어요.",
             "코칭 예시는 도움이 됐지만 업무 사례가 우리 팀과 달라 적용하기 어려웠어요.",
             "아직 잘 모르겠어요. 다음 업무에서 확인하고 싶어요."]
    reactions = []
    for index, row in enumerate(sorted(responders, key=lambda r: r["leader_id"]), 1):
        score = lambda: rng_reaction.choices([1, 2, 3, 4, 5], [1, 2, 4, 7, 4])[0]
        reactions.append({**BASE, "response_id": f"SYN_REACTION_{index:03d}", "leader_id": row["leader_id"],
                          "response_date": "2027-08-08", "content_version": "SCENARIO_V1",
                          "completed": row["completed"], "relevance_1to5": score(), "practice_1to5": score(),
                          "pace_1to5": "" if index % 13 == 0 else score(), "clarity_1to5": score(),
                          "transfer_intent_1to5": "" if index % 17 == 0 else score(),
                          "open_comment": "" if index % 18 == 0 else texts[(index - 1) % len(texts)]})
    write_csv(ROOT / "05_평가/01_반응설문.csv", reactions)
    new_paths = ["02_가상니즈/03_학습자니즈_설문.csv", "02_가상니즈/04_인터뷰.csv", "05_평가/01_반응설문.csv",
                 "04_운영데이터/07_운영종료_스냅샷.csv"]
    manifest = {"course_id": COURSE, "scenario_id": SCENARIO, "is_synthetic": True,
                "created_for": "2026-12-01 Enterprise workflow revision", "seed": SEED,
                "original_files_modified": False, "original_hidden_truth_read": False,
                "derivatives": records,
                "new_files": [{"path": "10_시나리오실습/" + p, "sha256": sha(ROOT / p),
                               "rows": len(read_csv(ROOT / p))} for p in new_paths],
                "operation_snapshot": {"source": "04_운영데이터/01_전체리더_참석현황.csv",
                                       "included_columns": operational_columns,
                                       "added_column": "snapshot_date=2027-08-07",
                                       "excluded": "November follow-up, post quiz and post-course use variables"},
                "synthetic_needs": {"frame": 240, "responses": 120, "nonresponses": 120,
                                    "selection": "seeded stratified sample:15 percontext; whollyfictional"},
                "synthetic_reaction": {"frame_actual_attendees": 90, "responses": 72, "nonresponses": 18,
                                       "responding_completed": 60, "responding_partial": 12,
                                       "selection": "seeded fictional stratum sample; not a representative real survey",
                                       "content_version": "SCENARIO_V1"},
                "interpretation": "Future dates are a preconstructed teaching story, not predictions. The fixed fictional evaluation data are not caused by the learner's newly created content or live board."}
    (ROOT / "05_평가/09_생성기록.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Created {len(records)} dated derivatives and {len(new_paths)} new synthetic files; originals unchanged.")


if __name__ == "__main__":
    main()
