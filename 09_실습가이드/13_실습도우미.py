#!/usr/bin/env python3
"""한 번의 명령으로 실제 실습 자료와 개인 결과를 확인한다.

Windows PowerShell / HRDLecture 루트:
  py -3.11 "09_실습가이드/13_실습도우미.py" inspect analysis
  py -3.11 "09_실습가이드/13_실습도우미.py" result analysis
  py -3.11 "09_실습가이드/13_실습도우미.py" prepare-development
  py -3.11 "09_실습가이드/13_실습도우미.py" csv "C:/Users/Student/Downloads/export.csv"

Python 표준 라이브러리만 사용한다. prepare-development만 개인 HTML 사본을
새로 만들며 기존 파일을 덮어쓰지 않는다. 나머지 명령은 읽기 전용이다.
설치·로그인·AI 호출·통계 재분석·브라우저 실행·Git 변경을 수행하지 않는다.
"""
from __future__ import annotations

import argparse
from collections import Counter
import csv
from decimal import Decimal, InvalidOperation
from pathlib import Path
import re
import sys


ROOT = Path(__file__).resolve().parents[1]
COURSE_ID = "SYN_COURSE_AI_LEADER_2026_01"
PYTHON_VERSION = (3, 11, 9)
BASELINE = "01_요구분석/02_전체리더_사전명부.csv"
REQUESTS = "01_요구분석/03_교육요구_요청.csv"
ATTENDANCE = "04_운영/01_전체리더_참석현황.csv"
RESULT_DIR = "05_평가/06_분석결과/"
OUTPUTS = {
    "analysis": "08_실습산출물/01_요구분석_내결과.md",
    "design": "08_실습산출물/02_과정기획_내결과.md",
    "development": "08_실습산출물/03_기능수정_내기록.md",
    "operations": "08_실습산출물/04_운영일지_내결과.md",
    "evaluation": "08_실습산출물/05_평가보고_내결과.md",
    "finish": "08_실습산출물/06_적용계획_내결과.md",
}
CANDIDATE = "03_개발/02_기본화면_내수정.html"
ORIGINAL = "03_개발/02_기본화면.html"


class GuideError(Exception):
    """실제 오류와 복귀할 행동을 학습자에게 알려 주는 오류."""


def require(condition, message):
    if not condition:
        raise GuideError(message)


def local_path(root, relative):
    candidate = root / relative
    require(candidate.resolve().is_relative_to(root.resolve()),
            f"저장소 밖으로 연결된 경로입니다: {relative}. 실습 폴더를 확인하세요.")
    return candidate


def read_text(root, relative):
    candidate = local_path(root, relative)
    require(candidate.is_file(), f"파일이 없습니다: {relative}. 앞 단계의 저장 위치를 확인하세요.")
    try:
        value = candidate.read_text(encoding="utf-8-sig")
    except (OSError, UnicodeError) as error:
        raise GuideError(f"파일을 UTF-8로 읽지 못했습니다: {relative}. 권한·인코딩을 확인하세요. ({type(error).__name__})") from error
    require(value.replace("\ufeff", "").strip(), f"파일 내용이 비어 있습니다: {relative}. 내용을 저장한 뒤 다시 확인하세요.")
    return value


def read_csv_file(path, columns=(), *, synthetic=False):
    require(path.is_file(), f"CSV 파일이 없습니다: {path.name}. 실제 저장 위치를 확인하세요.")
    try:
        with path.open(encoding="utf-8-sig", newline="") as stream:
            reader = csv.DictReader(stream, strict=True)
            headers = reader.fieldnames
            require(headers and all(headers), f"CSV 열 이름을 읽지 못했습니다: {path.name}")
            require(len(headers) == len(set(headers)), f"중복된 CSV 열 이름이 있습니다: {path.name}")
            require(set(columns).issubset(headers),
                    f"필요한 CSV 열이 없습니다: {path.name}: {', '.join(sorted(set(columns) - set(headers)))}")
            rows = list(reader)
    except (OSError, UnicodeError, csv.Error) as error:
        raise GuideError(f"CSV를 UTF-8로 읽지 못했습니다: {path.name}. 파일·인코딩을 확인하세요. ({type(error).__name__})") from error
    require(rows, f"CSV에 자료 행이 없습니다: {path.name}. 다운로드 조건을 확인하세요.")
    for index, row in enumerate(rows, start=2):
        require(None not in row and all(value is not None for value in row.values()),
                f"CSV 열 수가 맞지 않습니다: {path.name}, 자료 레코드 {index - 1}")
        if synthetic:
            require(row.get("course_id") == COURSE_ID and row.get("is_synthetic", "").lower() in ("1", "true"),
                    f"교육용 가상 과정의 행이 아닙니다: {path.name}, 자료 레코드 {index - 1}")
    return rows, headers


def read_csv(root, relative, columns=()):
    rows, _ = read_csv_file(local_path(root, relative), columns, synthetic=True)
    return rows


def number(value, label):
    try:
        result = Decimal(value)
    except (InvalidOperation, TypeError) as error:
        raise GuideError(f"숫자를 읽지 못했습니다: {label}. 원본 값을 확인하세요.") from error
    require(result.is_finite(), f"유효한 숫자가 아닙니다: {label}")
    return result


def integer(value, label):
    require(isinstance(value, str) and re.fullmatch(r"\d+", value), f"정수를 읽지 못했습니다: {label}")
    return int(value)


def flag(value, label):
    require(value.lower() in ("1", "0", "true", "false"), f"참/거짓 값을 읽지 못했습니다: {label}")
    return value.lower() in ("1", "true")


def unique(rows, column, label):
    values = [row[column] for row in rows]
    require(all(values) and len(values) == len(set(values)), f"빈 값 또는 중복 ID가 있습니다: {label} / {column}")


def select_one(rows, column, value, label):
    matches = [row for row in rows if row[column] == value]
    require(len(matches) == 1, f"필요한 행이 정확히 하나가 아닙니다: {label}, {column}={value}")
    return matches[0]


def inspect_analysis(root, emit):
    read_text(root, "01_요구분석/01_사업과조직_배경.md")
    leaders = read_csv(root, BASELINE, ("leader_id", "business_context_code", "baseline_date"))
    requests = read_csv(root, REQUESTS, ("request_id", "business_context_code", "fictional_request"))
    unique(leaders, "leader_id", BASELINE)
    unique(requests, "request_id", REQUESTS)
    contexts = Counter(row["business_context_code"] for row in leaders)
    dates = Counter(row["baseline_date"] for row in leaders)
    require(len(leaders) == 240 and len(contexts) == 8 and set(contexts.values()) == {30},
            "사전명부의 240명·8맥락·맥락별 30명 계약과 다릅니다. 원본을 임의 수정하지 말고 강사와 확인하세요.")
    require(set(dates) == {"2026-07-27"}, "사전명부의 기준일이 2026-07-27과 다릅니다.")
    require(len(requests) == 8 and Counter(row["business_context_code"] for row in requests) == Counter({key: 1 for key in contexts}),
            "맥락별 교육요구가 한 건씩 있는지 확인하세요.")
    emit(f"근거: {BASELINE} / 전체 행 / leader_id, baseline_date, business_context_code")
    emit(f"리더 {len(leaders)}명 | 고유 ID {len({row['leader_id'] for row in leaders})}개 | 중복 0개")
    emit("기준일: " + ", ".join(dates))
    emit("맥락별 인원: " + " · ".join(f"{key} {value}명" for key, value in sorted(contexts.items())))
    emit(f"근거: {REQUESTS} / 전체 {len(requests)}행 / request_id, fictional_request")
    for row in requests:
        emit(f"  {row['request_id']} [{row['business_context_code']}] {row['fictional_request']}")
    emit("읽는 법: 요청은 의뢰자의 표현입니다. 교육으로 바꿀 행동·교육 외 조치·추가 질문을 구분하세요.")
    emit("범위: 사전 자료만 읽었습니다. 운영·평가 결과와 예시답안을 요구분석 근거로 사용하지 않습니다.")


def inspect_design(root, emit):
    previous = read_text(root, OUTPUTS["analysis"])
    for relative in ("02_설계/01_교육과정_설계서.md", "02_설계/02_목표활동평가_정렬표.md"):
        read_text(root, relative)
    rule_path = "02_설계/08_참석과수료_판정기준.md"
    rule_lines = []
    found_boundary = False
    try:
        with local_path(root, rule_path).open(encoding="utf-8-sig") as stream:
            for line in stream:
                if re.match(r"^## 4\.", line):
                    found_boundary = True
                    break
                rule_lines.append(line)
    except (OSError, UnicodeError) as error:
        raise GuideError(f"사전 규칙을 읽지 못했습니다: {rule_path}") from error
    require(found_boundary, "참석과 수료 문서에서 사전 규칙 1~3절의 경계를 찾지 못했습니다.")
    plan_path = "02_설계/04_측정시점_계획.csv"
    waves = read_csv(root, plan_path, ("wave_id", "measurement_date", "phase"))
    unique(waves, "wave_id", plan_path)
    require([row["wave_id"] for row in waves] == ["PRE1", "PRE2", "PRE3", "POST1", "POST2"], "측정시점 계획의 순서가 수업 기준과 다릅니다.")
    emit(f"앞 단계의 실제 파일: {OUTPUTS['analysis']}")
    emit(previous.rstrip())
    emit(f"사전 규칙 근거: {rule_path} / 1~3절만 표시")
    emit("".join(rule_lines).rstrip())
    emit(f"측정 계획 근거: {plan_path} / wave_id, measurement_date, phase")
    for row in waves:
        emit(f"  {row['wave_id']} | {row['measurement_date']} | {row['phase']}")
    emit("읽는 법: POST1·POST2는 앞으로 관찰할 시점의 계획입니다. 사후 측정값이나 실제 참석 인원을 읽은 결과가 아닙니다.")
    emit("사람의 판단: 내 요구분석을 목표·활동·산출물·판정기준으로 연결하고 수정 이유를 남기세요.")


def attendance_counts(root):
    rows = read_csv(root, ATTENDANCE, ("leader_id", "invited_to_course", "attendance_hours", "scheduled_hours", "attended", "completed"))
    unique(rows, "leader_id", ATTENDANCE)
    counts = Counter(total=len(rows))
    for row in rows:
        hours = number(row["attendance_hours"], "attendance_hours")
        scheduled = number(row["scheduled_hours"], "scheduled_hours")
        invited = flag(row["invited_to_course"], "invited_to_course")
        attended = flag(row["attended"], "attended")
        completed = flag(row["completed"], "completed")
        require(scheduled == 12 and 0 <= hours <= scheduled, f"출결시간 범위가 잘못되었습니다: {row['leader_id']}")
        require(attended == (hours > 0) and completed == (hours >= Decimal("9.6")),
                f"참석시간과 참석·수료 판정이 다릅니다: {row['leader_id']}")
        counts["invited"] += invited
        counts["attended"] += attended
        counts["absent"] += not attended
        counts["completed"] += completed
        counts["partial"] += attended and not completed
        counts["invited_absent"] += invited and not attended
        counts["not_invited"] += not invited
        counts["invited_attended"] += invited and attended
    expected = {"total": 240, "invited": 96, "attended": 90, "absent": 150,
                "completed": 74, "partial": 16, "invited_absent": 6, "not_invited": 144, "invited_attended": 90}
    require(dict(counts) == expected, "원본 출결의 실제 집계가 단일 가상 사례 계약과 다릅니다. 값을 맞추어 고치지 말고 강사와 확인하세요.")
    return counts


def inspect_operations(root, emit):
    read_text(root, OUTPUTS["development"])
    counts = attendance_counts(root)
    emit(f"근거: {ATTENDANCE} / 전체 행 / invited_to_course, attendance_hours, attended, completed")
    labels = {"total": "전체", "invited": "초대", "attended": "참석", "absent": "불참", "completed": "수료",
              "partial": "참석자 중 부분참석·미수료", "invited_absent": "초대 후 불참", "not_invited": "미초대"}
    for key, label in labels.items():
        emit(f"  {label}: {counts[key]}명")
    for label, numerator, denominator in (("전체 리더 대비 참석 비율", "attended", "total"),
                                         ("초대자 중 참석률", "invited_attended", "invited"),
                                         ("참석자 중 수료율", "completed", "attended")):
        percentage = Decimal(counts[numerator]) * 100 / counts[denominator]
        emit(f"  {label}: {counts[numerator]} / {counts[denominator]} = {percentage:.2f}%")
    emit("읽는 법: 비율에는 분모를 함께 씁니다. 질문 처리·다운로드 행 수는 본인의 실제 브라우저에서 별도로 관찰하세요.")


def inspect_evaluation(root, emit):
    read_text(root, OUTPUTS["operations"])
    match_path = RESULT_DIR + "08_매칭요약.csv"
    did_path = RESULT_DIR + "05_DID결과.csv"
    match = select_one(read_csv(root, match_path, ("scope", "n_matched_pairs", "n_primary_complete_pairs", "n_primary_unit_clusters")), "scope", "global", match_path)
    did_rows = read_csv(root, did_path, ("comparison_id", "n_matched_pairs_fixed", "n_complete_pairs", "n_leaders_analyzed", "n_unit_clusters", "mean_change_attendee", "mean_change_nonattendee", "did_points", "ci95_low", "ci95_high"))
    did = select_one(did_rows, "comparison_id", "primary_post2", did_path)
    fixed = integer(did["n_matched_pairs_fixed"], "n_matched_pairs_fixed")
    complete = integer(did["n_complete_pairs"], "n_complete_pairs")
    leaders = integer(did["n_leaders_analyzed"], "n_leaders_analyzed")
    units = integer(did["n_unit_clusters"], "n_unit_clusters")
    require(fixed == integer(match["n_matched_pairs"], "n_matched_pairs") and complete == integer(match["n_primary_complete_pairs"], "n_primary_complete_pairs")
            and units == integer(match["n_primary_unit_clusters"], "n_primary_unit_clusters") and leaders == 2 * complete and complete <= fixed,
            "주 분석의 표본 수가 매칭요약과 DID 결과에서 서로 다릅니다.")
    attendee = number(did["mean_change_attendee"], "mean_change_attendee")
    other = number(did["mean_change_nonattendee"], "mean_change_nonattendee")
    difference = number(did["did_points"], "did_points")
    low, high = number(did["ci95_low"], "ci95_low"), number(did["ci95_high"], "ci95_high")
    require(abs(attendee - other - difference) <= Decimal("0.00000001") and low <= difference <= high,
            "변화량 차이 또는 조건부 구간이 결과표와 맞지 않습니다.")
    emit(f"근거: {match_path} / scope=global / n_matched_pairs")
    emit(f"근거: {did_path} / comparison_id=primary_post2")
    emit(f"고정 매칭 {fixed}쌍 → 완전 관측 {complete}쌍·{leaders}명·{units}개 운영단위")
    emit(f"mean_change_attendee: {attendee:.2f}점 | mean_change_nonattendee: {other:.2f}점")
    emit(f"did_points: {difference:.2f}점 | ci95_low~ci95_high: {low:.2f}~{high:.2f}점")
    emit("읽는 법: 0~100 척도의 점수 차이입니다. 백분율 증가나 전체 리더의 확정적 인과효과로 바꾸어 쓰지 않습니다.")

    balance_path = RESULT_DIR + "03_공변량균형.csv"
    final_path = RESULT_DIR + "09_최종표본균형.csv"
    balance = [row for row in read_csv(root, balance_path, ("variable", "variable_type", "smd_after")) if row["variable_type"] == "continuous"]
    final = read_csv(root, final_path, ("variable", "smd_primary_complete"))
    unique(balance, "variable", balance_path)
    unique(final, "variable", final_path)
    require({row['variable'] for row in balance} == {row['variable'] for row in final}, "매칭 직후와 최종표본의 연속형 공변량 목록이 다릅니다.")
    matched_count = sum(abs(number(row["smd_after"], "smd_after")) > Decimal("0.10") for row in balance)
    final_count = sum(abs(number(row["smd_primary_complete"], "smd_primary_complete")) > Decimal("0.10") for row in final)
    emit(f"근거: {balance_path} / variable_type=continuous / smd_after")
    emit(f"근거: {final_path} / 전체 행 / smd_primary_complete")
    emit(f"|SMD| > 0.10인 항목: 매칭 직후 {matched_count}/{len(balance)}개, 최종표본 {final_count}/{len(final)}개")
    emit("  변수 | 매칭 직후 SMD | 최종표본 SMD")
    by_name = {row["variable"]: row for row in final}
    for row in balance:
        emit(f"  {row['variable']} | {number(row['smd_after'], 'smd_after'):.3f} | {number(by_name[row['variable']]['smd_primary_complete'], 'smd_primary_complete'):.3f}")

    missing_path = RESULT_DIR + "07_결측탈락.csv"
    missing = [row for row in read_csv(root, missing_path, ("comparison_id", "population", "attended", "n_target", "n_both_own_endpoints_observed")) if row["comparison_id"] == "primary_post2"]
    require(len(missing) == 4, "주 분석 결측표의 모집단·참석 여부별 네 행을 확인하세요.")
    emit(f"근거: {missing_path} / comparison_id=primary_post2 / n_both_own_endpoints_observed, n_target")
    for row in missing:
        emit(f"  {row['population']} · attended={row['attended']}: 본인 두 시점 관측 {row['n_both_own_endpoints_observed']}/{row['n_target']}")
    emit("주의: 본인의 두 시점 관측 인원과 짝 모두 관측된 최종 분석 인원은 다릅니다.")
    emit(f"민감도 확인 근거: {did_path} / comparison_id별 n_complete_pairs, did_points, ci95_low, ci95_high")
    for row in did_rows:
        emit(f"  {row['comparison_id']}: {integer(row['n_complete_pairs'], 'n_complete_pairs')}쌍 | "
             f"{number(row['did_points'], 'did_points'):.2f}점 | "
             f"{number(row['ci95_low'], 'ci95_low'):.2f}~{number(row['ci95_high'], 'ci95_high'):.2f}점")

    coded_path = RESULT_DIR + "11_주관식_코딩예시.csv"
    raw_path = "05_평가/05_원자료/01_주관식의견.csv"
    coded = read_csv(root, coded_path, ("comment_id", "form_id", "leader_id", "attended", "wave_id", "rater_role", "source_text", "evidence_excerpt", "illustrative_code"))
    raw = read_csv(root, raw_path, ("comment_id", "form_id", "leader_id", "wave_id", "rater_role", "comment_text"))
    attendance = read_csv(root, ATTENDANCE, ("leader_id", "attended"))
    unique(attendance, "leader_id", ATTENDANCE)
    attendance_by_id = {row["leader_id"]: row for row in attendance}
    emit(f"근거: {coded_path} ↔ {raw_path} / comment_id로 대조; 참석 여부는 {ATTENDANCE} / leader_id로 대조")
    for comment_id in ("SYN_COMMENT_00138", "SYN_COMMENT_00014"):
        example = select_one(coded, "comment_id", comment_id, coded_path)
        original = select_one(raw, "comment_id", comment_id, raw_path)
        require(all(example[key] == original[key] for key in ("form_id", "leader_id", "wave_id", "rater_role")) and example["source_text"] == original["comment_text"]
                and example["evidence_excerpt"] in original["comment_text"], f"코딩 예시와 원문 연결이 다릅니다: {comment_id}")
        require(example["leader_id"] in attendance_by_id and example["attended"] == attendance_by_id[example["leader_id"]]["attended"],
                f"의견과 실제 참석 여부의 연결이 다릅니다: {comment_id}")
        emit(f"  {comment_id} | {example['leader_id']} | {example['wave_id']} | attended={example['attended']} | {example['rater_role']}")
        emit(f"  원문: {original['comment_text']}")
        emit(f"  예시 코드: {example['illustrative_code']} (사람이 원문과 해석을 검토)")
    emit("선정 의견은 전체 의견 빈도를 뜻하지 않습니다. 불참 리더에 관한 지원 요구를 참석자의 수강 피드백으로 바꾸지 않습니다.")
    emit("조건부 95% 구간은 추정 성향점수·선택된 매칭·완전관측 표본에 조건부입니다. 결측·잔여 불균형·사전 경로·평가자 민감도를 함께 검토하세요.")


def show_results(root, stages, emit):
    problems = []
    for stage in stages:
        relative = OUTPUTS[stage]
        try:
            body = read_text(root, relative)
        except GuideError as error:
            problems.append(str(error))
            emit(f"[확인 필요] {error}")
            continue
        emit(f"[읽기 확인 · 내용 검토 필요] {relative}")
        emit(body.rstrip())
    emit("읽는 법: 파일을 읽었다는 뜻입니다. 내 판단·근거·미검증 범위가 본문에 있는지 직접 확인하세요.")
    require(not problems, f"개인 결과 {len(problems)}개를 읽지 못했습니다. 해당 단계에서 저장한 뒤 다시 확인하세요.")


def prepare_development(root, emit):
    read_text(root, OUTPUTS["design"])
    original = read_text(root, ORIGINAL)
    read_text(root, "03_개발/06_실습화면_데이터.js")
    require("06_실습화면_데이터.js" in original, "원본 HTML의 데이터 JS 연결을 확인하세요.")
    destination = local_path(root, CANDIDATE)
    if destination.exists():
        read_text(root, CANDIDATE)
        emit(f"[기존 개인 사본 보존] {CANDIDATE}")
        emit("이미 있는 파일을 덮어쓰지 않았습니다. 현재 내용을 열어 확인한 뒤 이어서 수정하세요.")
        return
    try:
        with destination.open("xb") as stream:
            stream.write(local_path(root, ORIGINAL).read_bytes())
    except FileExistsError as error:
        raise GuideError("다른 작업에서 개인 사본을 만들었습니다. 기존 파일을 확인하고 다시 실행하세요.") from error
    emit(f"[개인 사본 생성] {CANDIDATE}")
    emit("원본 HTML은 보존했습니다. 사본은 데이터 JS와 같은 폴더에 있습니다. 생성만으로 기능 구현이 완료되지는 않습니다.")


def inspect_download(path, emit):
    # Windows Explorer's Copy as path puts a balanced quote pair around the path.
    raw_path = str(path).strip()
    if len(raw_path) >= 2 and raw_path.startswith('"') and raw_path.endswith('"'):
        raw_path = raw_path[1:-1]
    require(bool(raw_path), "다운로드한 CSV 경로가 비어 있습니다. 실제 파일 경로를 입력하세요.")
    path = Path(raw_path)
    require(path.suffix.lower() == ".csv", "다운로드한 CSV 파일을 지정하세요. 폴더나 HTML 경로는 사용할 수 없습니다.")
    rows, headers = read_csv_file(path)
    emit(f"실제로 읽은 CSV: {path}")
    emit(f"헤더를 제외한 자료 행 수: {len(rows)}")
    emit("열 이름: " + ", ".join(headers))
    emit("행 수는 파일에서 계산했습니다. 다운로드한 화면·필터 조건·참석자 선택 여부를 본인의 관찰과 대조하세요.")


def check_context(root, cwd, python_version):
    require(tuple(python_version) == PYTHON_VERSION,
            f"Python {'.'.join(map(str, PYTHON_VERSION))}가 필요합니다. 현재 {'.'.join(map(str, python_version))}입니다. 00 준비의 Python 버전 확인으로 돌아가세요.")
    require(cwd.resolve() == root.resolve(), "현재 터미널이 HRDLecture 루트에 있지 않습니다. VS Code에서 HRDLecture 폴더를 열고 새 터미널의 위치를 확인하세요.")
    require((root / ".git").exists() and (root / "00_시작하기.md").is_file(), "Clone한 HRDLecture 저장소 루트를 확인하지 못했습니다. ZIP 사본 또는 다른 폴더인지 확인하세요.")


def make_parser():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    inspect = commands.add_parser("inspect", help="단계별 실제 자료와 읽는 법 표시")
    inspect.add_argument("stage", choices=("analysis", "design", "operations", "evaluation", "finish"))
    result = commands.add_parser("result", help="개인 결과 파일의 실제 본문 확인")
    result.add_argument("stage", choices=(*OUTPUTS, "all"))
    commands.add_parser("prepare-development", help="기존 개인 사본을 보존하며 개발 사본 준비")
    download = commands.add_parser("csv", help="다운로드 CSV의 실제 자료 행 수 확인")
    download.add_argument("path", type=Path)
    return parser


def main(argv=None, *, root=ROOT, cwd=None, python_version=None, emit=print):
    args = make_parser().parse_args(argv)
    try:
        check_context(root, cwd or Path.cwd(), python_version or tuple(sys.version_info[:3]))
        if args.command == "inspect":
            handlers = {"analysis": inspect_analysis, "design": inspect_design,
                        "operations": inspect_operations, "evaluation": inspect_evaluation}
            if args.stage == "finish":
                show_results(root, tuple(OUTPUTS)[:5], emit)
            else:
                handlers[args.stage](root, emit)
        elif args.command == "result":
            show_results(root, tuple(OUTPUTS) if args.stage == "all" else (args.stage,), emit)
        elif args.command == "prepare-development":
            prepare_development(root, emit)
        else:
            inspect_download(args.path, emit)
        emit("[자료 확인 종료] 오류 없이 읽었습니다. 학습 완료·Windows 설치·로그인·브라우저 동작을 자동 판정한 결과는 아닙니다.")
        return 0
    except (GuideError, OSError) as error:
        emit(f"[중단 · 확인 필요] {error}")
        emit("오류를 해결한 뒤 같은 명령을 다시 실행하세요. 오류가 남아 있으면 성공으로 기록하지 않습니다.")
        return 1


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    raise SystemExit(main())
