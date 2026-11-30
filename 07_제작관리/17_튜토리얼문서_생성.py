#!/usr/bin/env python3
"""화면형 안내의 단일 콘텐츠에서 두 기본 튜토리얼을 만든다.

python 07_제작관리/17_튜토리얼문서_생성.py
python 07_제작관리/17_튜토리얼문서_생성.py --check

Python 표준 라이브러리만 사용한다. 명령·프롬프트를 실행하지 않는다.
선택 IT/Git/R 부록은 00_강의안내/08_선택설정과재현.md에서 별도 관리한다.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import sys


ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "09_실습가이드/04_단계콘텐츠.js"
SETUP = "00_강의안내/07_Windows_환경설정.md"
PRACTICE = "00_강의안내/06_Clone후_단계별실습.md"
SURFACES = {
    "windows": "Windows 화면",
    "browser": "웹브라우저",
    "powershell": "PowerShell 명령",
    "codex": "AI 대화 · Codex CLI",
    "editor": "VS Code 화면",
}

LOCATIONS = """## 화면과 입력칸 구분

| 화면 | 여기서 하는 행동 | 구분할 표시 |
|---|---|---|
| 웹브라우저 | 이 안내 읽기, 공식 설치 파일 받기, 실습 HTML 조작 | 주소창·다운로드 목록 |
| VS Code 화면 | 메뉴 선택, 결과 파일 열기, 본문 읽기·수정 | 명령 팔레트·파일 탭·탐색기 |
| 명령 실행 터미널 | 짧은 PowerShell 명령 실행 | 입력줄의 `PS …>` |
| AI 대화 터미널 | Codex에 자연어 요청, `/status`, `/exit` 입력 | 실행 중인 Codex 화면 |

명령의 **복사** 버튼은 글자를 복사한다. 실제 입력은 지정한 창에 붙여넣고 Enter를 눌러 수행한다. `PS …>`와 출력 예시는 입력하지 않는다. 화면이 다르면 다음 행동으로 넘어가기 전에 그 행동의 **막혔을 때** 안내를 읽는다.

두 터미널의 이름은 준비 단계에서 **명령 실행**과 **AI 대화**로 정한다. Codex가 실행 중인 터미널에는 PowerShell 명령을 넣지 않는다. 각 ADDIE 단계는 새 Codex 대화로 시작한다.
"""


def load_content():
    raw = CONTENT.read_text(encoding="utf-8")
    match = re.fullmatch(r"\s*window\.HRD_GUIDE\s*=\s*(\{[\s\S]*\})\s*;?\s*", raw)
    if not match:
        raise ValueError("단계 콘텐츠는 window.HRD_GUIDE = JSON; 형식이어야 합니다.")
    guide = json.loads(match.group(1))
    if [step["id"] for step in guide["steps"]] != ["setup", "analysis", "design", "development", "operations", "evaluation", "finish"]:
        raise ValueError("기본 7단계 순서가 다릅니다.")
    return guide


def relative_link(path):
    return "../" + path


def clean_title(value):
    return re.sub(r"^\d+[.)]\s*", "", value)


def action_lines(action, index, step):
    title = clean_title(action["title"])
    output = [f"### {index + 1}. {title}", ""]
    if action.get("group"):
        output += [f"**묶음:** {action['group']}", ""]
    if action.get("optional"):
        output += ["**선택 행동:** 이 상황에 해당할 때 진행한다.", ""]
        if action.get("skipTo"):
            target = next((item for item in step["actions"] if item["id"] == action["skipTo"]), None)
            if target is None:
                raise ValueError("건너뛸 행동이 없습니다: " + action["skipTo"])
            number = step["actions"].index(target) + 1
            output += [f"**{action.get('skipLabel', '필요하지 않으면 건너뛰기')}:** {number}. {clean_title(target['title'])} 행동으로 이동한다.", ""]
    output += [f"**사용할 화면:** {SURFACES[action['surface']]} · {action['location']}", "",
               f"**시작 화면:** {action['before']}", "", action["body"], "",
               f"**이 행동의 의미:** {action['why']}", ""]
    visual = action.get("visual")
    if visual:
        image_path = relative_link("09_실습가이드/" + visual["path"])
        output += [f"![{visual['alt']}]({image_path})", "", f"> {visual['caption']}", ""]
        if visual.get("sourceUrl"):
            output += [f"[공식 화면 출처]({visual['sourceUrl']})", ""]
    for link in action.get("links", []):
        output += [f"[{link['label']}]({link['url']})", ""]
    for command in action.get("commands", []):
        output += [f"**{command['label']}**", "", "```" + command["language"], command["code"], "```", ""]
    if action.get("outputExample"):
        output += ["**출력 예시 · 입력하거나 복사하지 마세요**", ""]
        output += ["> " + line for line in action["outputExample"].splitlines()]
        output += [""]
    output += [f"**다음으로 가기 전에 확인:** {action['expected']}", ""]
    if action.get("recovery"):
        output += ["<details>", "<summary>막혔을 때 · 화면이 다르거나 이미 완료한 경우</summary>", ""]
        by_id = {item["id"]: item for item in step["actions"]}
        for recovery in action["recovery"]:
            output += [f"**{recovery['symptom']}**", "", recovery["instruction"], ""]
            target = recovery.get("target")
            if target:
                destination = by_id[target]
                number = step["actions"].index(destination) + 1
                output += [f"돌아갈 행동: 이 단계의 {number}. **{clean_title(destination['title'])}**.", ""]
        output += ["</details>", ""]
    return output


def step_lines(step):
    output = [f"## {step['number']} {step['title']}", "", f"**시간:** {step['duration']}", "",
              f"**목표:** {step['goal']}", "", "<details>", "<summary>사례와 진행 기준 보기</summary>", "",
              step["context"], "", "</details>", ""]
    if step.get("output", {}).get("path"):
        output += [f"**남길 실제 파일:** `{step['output']['path']}`", ""]
    for index, action in enumerate(step["actions"]):
        output += action_lines(action, index, step)
    inputs = step.get("inputs", [])
    if inputs:
        output += ["### 이 단계에서 사용하는 자료", ""]
        for item in inputs:
            if item["role"] != "answer":
                output += [f"- [{item['label']}]({relative_link(item['path'])}) — {item['description']}"]
        output += [""]
        answers = [item for item in inputs if item["role"] == "answer"]
        if answers:
            output += ["<details>", "<summary>내 초안 작성 후 비교할 예시답안</summary>", ""]
            for item in answers:
                output += [f"- [{item['label']}]({relative_link(item['path'])}) — {item['description']}"]
            output += ["", "</details>", ""]
    output += ["### 완료 전 자기점검", "", "실제로 수행한 항목만 직접 확인한다. 안내를 넘기거나 파일이 존재한다는 사실만으로 완료 처리하지 않는다.", ""]
    output += [f"- [ ] {item['label']}" for item in step["checks"]]
    output += ["", "### 기억할 점", ""]
    output += ["- " + note for note in step["notes"]]
    output += [""]
    return output


def render_setup(guide):
    intro = """# Windows 환경설정 · 한 화면, 한 행동

Windows 11 x64에서 설치 화면의 버튼을 누르는 과정부터 VS Code에서 Codex의 읽기·쓰기를 확인하는 과정까지 따라간다. 준비는 수업 전에 마친다. 회사 PC의 설치·로그인 조건은 미리 확인한다.

각 행동의 시작 화면 → 실행 내용 → 결과를 순서대로 확인한다. 이미 설치한 도구는 해당 버전 확인 행동에서 확인한 뒤 다음 도구로 이동한다. 설치 성공·로그인·샌드박스 권한은 각각 별도로 확인한다.

| 기준 | 수업에서 사용할 값 |
|---|---|
| 운영체제·셸 | Windows 11 x64 · Windows PowerShell 5.1 |
| Python | 정확히 3.11.9 · `py -3.11` |
| Node.js | 정확히 26.13.1 |
| Codex CLI | 정확히 0.166.0 · `codex.cmd` |
| Git·편집기 | Git for Windows · VS Code Stable |

기본 Python 실습은 표준 라이브러리를 사용한다. R 설치·통계 재실행은 준비 조건에 포함되지 않는다.
"""
    output = [intro.strip(), "", LOCATIONS.strip(), ""] + step_lines(guide["steps"][0])
    output += ["## 이어서 진행", "",
               "준비를 마치면 [Clone 후 단계별 실습](06_Clone후_단계별실습.md)의 01 요구분석으로 이동한다.", "",
               "[선택 설정·문제 해결·수업 밖 재현](08_선택설정과재현.md)은 IT 지원이나 별도 재현이 필요한 경우에 사용한다.", "",
               "## 화면 자료의 출처와 확인 범위", "",
               "생성한 그림은 **설명용 재현 화면**, VS Code 공식 문서의 이미지는 **공식 문서의 참고 화면**으로 표시한다. 수업 PC에서 직접 캡처한 설치 성공 화면으로 보지 않는다. Python 공식 문서의 설치 그림은 3.8.0 예시여서 3.11.9 안내에 사용하지 않았다.", "",
               "[화면 출처 목록](../09_실습가이드/15_화면출처.json)에는 원본 URL·확인일·사용 범위를 기록했다. 실제 회사 Windows에서 설치·SSO·Codex 권한을 확인하는 리허설은 별도 수행한다.", ""]
    return "\n".join(output).rstrip() + "\n"


def render_practice(guide):
    intro = """# Clone 후 단계별 실습 · 한 화면, 한 행동

[Windows 환경설정](07_Windows_환경설정.md)을 마치고 VS Code에서 `HRDLecture` 폴더를 연 상태에서 시작한다. **명령 실행** 터미널과 **AI 대화** 터미널을 구분한다. 각 행동을 마친 뒤 실제 결과를 읽고 다음으로 이동한다.

실제 특강은 HRD 학습자 6명·180분이다. 가상 사례의 리더 240명·4차시·12시간 과정과 구분한다.

| 구간 | 시간 | 남길 실제 결과 |
|---|---|---|
| 도입 | 10분 | 사례와 두 입력 위치 이해 |
| 요구분석 | 25분 | 01 요구분석 |
| 설계 | 20분 | 02 과정기획 |
| 개발 | 35분 | 개인 HTML·03 기능수정 기록 |
| 휴식 | 10분 | 개발 이후 휴식 |
| 운영 | 20분 | 04 운영일지 |
| 평가 | 45분 | 05 평가보고 |
| 적용 | 15분 | 06 적용계획 |

요구분석·설계의 **가상 명부·교육 요청 기준일은 2026-07-27**이다. 공개 사업 배경은 2026-11-30에 확인한 시나리오 설명으로, 7월 27일 당시 실제 조직을 진단하는 근거가 아니다. 개발에서는 화면 검사를 위해 운영 종료 상태의 가상 데이터를 사용한다. 운영·평가에서 알게 된 실제 참석·수료·POST 결과를 사전 판단으로 되돌려 쓰지 않는다.

Codex가 저장한 실제 결과 파일은 VS Code에서 확인한다. 가이드의 **웹 메모**는 브라우저에 별도로 보관되며 결과 파일과 자동 연결되지 않는다. 내 문장과 판단을 보존하면서 초안을 검토한다.
"""
    output = [intro.strip(), "", LOCATIONS.strip(), ""]
    for step in guide["steps"][1:]:
        output += step_lines(step)
    output += ["## 중단했다가 이어가기", "",
               "VS Code에서 같은 HRDLecture 폴더를 열고 마지막으로 작업하던 단계로 이동한다. 그 단계의 실제 결과 파일을 열어 본문을 확인한다. 결과가 없거나 빈 파일이면 저장 행동으로 돌아간다.", "",
               "브라우저를 바꾸거나 웹 주소와 로컬 파일 사이를 이동하면 진도·메모 저장공간이 달라진다. 계속 같은 가이드를 사용하거나 전체 기록을 내려받아 보관한다. 이전 버전의 같은 브라우저 기록은 메모·자기점검을 보존하면서 새 행동의 시작 위치로 연결한다.", "",
               "선택 Git 커밋·R 재현·IT 지원 절차는 [선택 설정·문제 해결·수업 밖 재현](08_선택설정과재현.md)을 참고한다. 기본 평가 실습은 제공된 결과표를 읽어 해석하는 과정이다.", ""]
    return "\n".join(output).rstrip() + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="파일을 쓰지 않고 콘텐츠와 문서의 일치를 검사한다.")
    args = parser.parse_args()
    try:
        guide = load_content()
        files = {SETUP: render_setup(guide), PRACTICE: render_practice(guide)}
        mismatches = []
        for relative, expected in files.items():
            target = ROOT / relative
            if args.check:
                if not target.is_file() or target.read_text(encoding="utf-8") != expected:
                    mismatches.append(relative)
            else:
                target.write_text(expected, encoding="utf-8", newline="\n")
        if mismatches:
            print("[불일치] 화면 안내와 문서가 다릅니다: " + ", ".join(mismatches), file=sys.stderr)
            print("python 07_제작관리/17_튜토리얼문서_생성.py 를 실행해 기본 문서를 갱신하세요.", file=sys.stderr)
            return 1
        print("PASS 기본 튜토리얼 2개와 화면 콘텐츠 일치" if args.check else "기본 튜토리얼 2개를 화면 콘텐츠에서 생성했습니다.")
        return 0
    except (OSError, ValueError, KeyError, TypeError) as error:
        print(f"[중단] 튜토리얼 문서 생성: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
