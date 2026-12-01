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
SCENES = {
    "terminal": "터미널에서 살펴볼 곳",
    "workspace": "작업 화면 살펴보기",
    "files": "파일 위치 살펴보기",
    "result": "결과 함께 읽기",
    "installer": "설치 화면 살펴보기",
    "comparison": "비교할 내용",
    "flow": "진행 순서",
}

LOCATIONS = """## 화면과 입력칸 구분

| 화면 | 여기서 하는 행동 | 구분할 표시 |
|---|---|---|
| 웹브라우저 | 이 안내 읽기, 공식 설치 파일 받기, 실습 HTML 조작 | 주소창·다운로드 목록 |
| VS Code 화면 | 메뉴 선택, 결과 파일 열기, 본문 읽기·수정 | 명령 팔레트·파일 탭·탐색기 |
| 명령 실행 터미널 | 짧은 PowerShell 명령 실행 | 입력줄의 `PS …>` |
| AI 대화 터미널 | Codex에 자연어 요청, `/status`, `/exit` 입력 | 실행 중인 Codex 화면 |

먼저 지금 사용할 창과 입력칸을 확인해 주세요. **복사** 버튼을 누르면 글자가 복사됩니다. 지정한 창에 붙여넣고 Enter를 눌러야 실제로 실행됩니다. `PS …>`와 출력 예시는 입력하지 마세요. 화면이 다르면 다음 행동으로 넘어가기 전에 해당 행동의 **막혔을 때** 안내를 살펴보세요.

두 터미널의 이름은 준비 단계에서 **명령 실행**과 **AI 대화**로 정합니다. Codex가 실행 중인 터미널에는 PowerShell 명령을 넣지 마세요. 각 ADDIE 단계는 새 Codex 대화로 시작합니다.

**내 판단을 적는 행동**에서는 채택·보류·수정 중 하나를 고르고, 근거와 이유를 먼저 적어 주세요. 화면형 가이드는 이 내용을 채운 뒤에 완성된 요청을 복사할 수 있습니다. 이 문서의 작성용 틀을 이용한다면 `{{decision}}`, `{{evidence}}`, `{{reason}}`을 직접 쓴 내용으로 바꾼 뒤 보내세요. `{{question}}`이 있으면 추가 질문을 넣고, 질문이 없으면 그 표시를 지워 주세요.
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


def destination_text(step, action_id):
    for index, action in enumerate(step["actions"]):
        if action["id"] == action_id:
            return f"이 단계의 {index + 1}. **{clean_title(action['title'])}**"
    raise ValueError("이동할 행동이 없습니다: " + action_id)


def quote_lines(value):
    return ["> " + line if line else ">" for line in value.splitlines()]


def scene_lines(scene):
    kind = scene["kind"]
    if kind not in SCENES:
        raise ValueError("지원하지 않는 화면 설명 종류입니다: " + str(kind))
    output = [f"#### {SCENES[kind]} · {scene['title']}", "",
              "화면을 이해하기 위한 설명도입니다. 실제 프로그램을 캡처한 화면은 아닙니다.", ""]
    output += quote_lines(scene["caption"]) + [""]
    for item in scene["items"]:
        active = " · **지금 살펴볼 곳**" if item["active"] else ""
        description = item["text"].replace("\n", "\n  ")
        output.append(f"- **{item['label']}**{active} — {description}")
    return output + [""]


def reflection_lines(action):
    reflection = action["reflection"]
    commands = action.get("commands", [])
    if len(commands) != 1 or commands[0]["language"] != "text":
        raise ValueError("판단을 담는 행동에는 AI 요청 템플릿 하나가 필요합니다: " + action["id"])
    template = commands[0]["code"]
    for field in ("decision", "evidence", "reason"):
        if "{{" + field + "}}" not in template:
            raise ValueError("판단 요청 템플릿의 작성 표시가 없습니다: " + action["id"] + " / " + field)
    output = ["#### 잠깐, 내 판단을 정해 볼까요?", "", reflection["question"], "",
              "먼저 아래 칸을 자신의 말로 적어 주세요. 근거는 어떤 자료나 문장을 보았는지, 이유는 그것을 어떻게 판단했는지 적는 칸입니다.", "",
              "- **내 판단:** [채택 / 보류 / 수정 중 하나]",
              f"- **{reflection['evidenceLabel']}:** [{reflection['evidencePlaceholder']}]",
              f"- **{reflection['reasonLabel']}:** [{reflection['reasonPlaceholder']}]",
              ]
    if reflection.get("questionLabel") or "{{question}}" in template:
        output.append(f"- **{reflection.get('questionLabel', '더 확인하고 싶은 점')} · 선택:** [{reflection.get('questionPlaceholder', '궁금한 점이 없으면 비워 두셔도 됩니다.')}]")
    output += ["", "화면형 가이드에서는 위 내용을 채운 뒤 완성된 요청을 복사해 주세요. 문서로 진행하신다면 아래 작성 표시를 내 문장으로 바꾼 뒤 AI 대화에 보내 주세요. 표시가 남아 있는 틀을 그대로 보내지 마세요.", "",
               "<details>", "<summary>내 판단을 넣어 완성할 요청문 · 작성용 틀</summary>", "",
               f"**보낼 곳:** {commands[0]['label']}", "",
               "`{{decision}}`에는 내 판단, `{{evidence}}`에는 근거, `{{reason}}`에는 이유를 넣어 주세요. `{{question}}`이 있으면 추가 질문을 넣고, 질문이 없으면 그 표시만 지워 주세요.", ""]
    # 미완성 요청문을 실행용 코드 블록으로 내보내지 않는다. 원문은 인용문에 온전히 남긴다.
    output += quote_lines(template) + ["", "</details>", ""]
    return output


def action_lines(action, index, step):
    title = clean_title(action["title"])
    output = [f"### {index + 1}. {title}", ""]
    if action.get("group"):
        output += [f"**지금 하는 일:** {action['group']}", ""]
    if action.get("optional"):
        output += ["**선택 행동:** 지금 이 상황에 해당할 때 진행해 주세요.", ""]
        if action.get("skipTo"):
            output += [f"**{action.get('skipLabel', '필요하지 않으면 건너뛰기')}:** {destination_text(step, action['skipTo'])} 행동으로 이동해 주세요.", ""]
    surface = "이 웹 가이드의 판단 입력칸" if action.get("reflection") else SURFACES[action["surface"]]
    output += [f"**사용할 화면:** {surface} · {action['location']}", "",
               f"**시작 화면:** {action['before']}", "", action["body"], "",
               f"**이 행동의 의미:** {action['why']}", ""]
    if action.get("scene"):
        output += scene_lines(action["scene"])
    visual = action.get("visual")
    if visual:
        image_path = relative_link("09_실습가이드/" + visual["path"])
        output += [f"![{visual['alt']}]({image_path})", "", f"> {visual['caption']}", ""]
        if visual.get("sourceUrl"):
            output += [f"[공식 화면 출처]({visual['sourceUrl']})", ""]
    for link in action.get("links", []):
        output += [f"[{link['label']}]({link['url']})", ""]
    if action.get("requestSummary"):
        summary = action["requestSummary"]
        output += ["**AI에게 부탁할 범위를 먼저 살펴볼게요.**", ""]
        if summary.get("inputs"):
            output += ["읽을 자료:", ""]
            output += ["- " + item for item in summary["inputs"]]
            output += [""]
        if summary.get("outputs"):
            output += ["확인하거나 저장할 결과:", ""]
            output += [f"- **{item['label']}:** `{item['path']}`" for item in summary["outputs"]]
            output += [""]
    if action.get("reflection"):
        output += reflection_lines(action)
    else:
        for command in action.get("commands", []):
            output += [f"**{command['label']}**", "", "```" + command["language"], command["code"], "```", ""]
    if action.get("outputExample"):
        output += ["**출력 예시 · 입력하거나 복사하지 마세요**", ""]
        output += quote_lines(action["outputExample"])
        output += [""]
    output += [f"**다음으로 가기 전에 확인:** {action['expected']}", ""]
    if action.get("choices"):
        output += ["#### 지금 보이는 결과에 맞춰 골라 주세요", "",
                   "아래에서 내 상황에 맞는 안내 하나를 골라 진행해 주세요.", ""]
        for choice in action["choices"]:
            if ("target" in choice) == ("message" in choice):
                raise ValueError("선택 경로에는 이동 대상 또는 안내 중 하나만 필요합니다: " + action["id"])
            if "target" in choice:
                output += [f"- **{choice['label']}** → {destination_text(step, choice['target'])} 행동으로 이동해 주세요."]
            else:
                output += [f"- **{choice['label']}** — {choice['message']}"]
        output += [""]
    if action.get("recovery"):
        output += ["<details>", "<summary>막혔을 때 · 화면이 다르거나 이미 완료한 경우</summary>", ""]
        for recovery in action["recovery"]:
            output += [f"**{recovery['symptom']}**", "", recovery["instruction"], ""]
            target = recovery.get("target")
            if target:
                output += [f"돌아가실 곳: {destination_text(step, target)} 행동입니다.", ""]
        output += ["</details>", ""]
    return output


def step_lines(step):
    output = [f"## {step['number']} {step['title']}", "", f"**시간:** {step['duration']}", "",
              f"**목표:** {step['goal']}", "", "<details>", "<summary>사례와 진행 기준 보기</summary>", "",
              step["context"], "", "</details>", ""]
    if step.get("decisionQuestion"):
        output += ["**이번 단계에서 함께 생각할 질문**", "", step["decisionQuestion"], ""]
    if step.get("output", {}).get("path"):
        output += [f"**남길 실제 파일:** `{step['output']['path']}`", ""]
    if step.get("milestones"):
        output += ["### 이 단계는 이렇게 진행해 볼게요", ""]
        for milestone in step["milestones"]:
            output += [f"- **{milestone['title']}** — {milestone['description']} 시작하실 곳은 {destination_text(step, milestone['startAction'])} 행동입니다."]
        output += [""]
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
    output += ["### 완료 전 자기점검", "", "실제로 수행한 항목만 직접 확인해 주세요. 안내를 넘겼거나 파일이 있다는 사실만으로 완료한 것은 아닙니다. 실제 파일의 본문과 내가 내린 판단을 함께 확인해 주세요.", ""]
    output += [f"- [ ] {item['label']}" for item in step["checks"]]
    output += ["", "### 기억할 점", ""]
    output += ["- " + note for note in step["notes"]]
    output += [""]
    return output


def render_setup(guide):
    intro = """# Windows 환경설정 · 한 화면, 한 행동

Windows 11 x64에서 설치 화면의 버튼을 누르는 과정부터 VS Code에서 Codex로 파일을 읽고 쓰는 과정까지 함께 확인해 볼게요. 준비는 수업 전에 진행해 주세요. 회사 PC의 설치·로그인 조건도 미리 확인하시면 좋습니다.

각 행동에서 시작 화면을 확인하고, 안내한 내용을 실행한 뒤, 실제 결과를 읽어 주세요. 이미 설치한 도구는 버전 확인 결과에 맞는 선택지를 골라 다음 도구로 이동하시면 됩니다. 설치 성공·로그인·샌드박스 권한은 각각 따로 확인해 주세요.

| 기준 | 수업에서 사용할 값 |
|---|---|
| 운영체제·셸 | Windows 11 x64 · Windows PowerShell 5.1 |
| Python | 정확히 3.11.9 · `py -3.11` |
| Node.js | 정확히 26.13.1 |
| Codex CLI | 정확히 0.166.0 · `codex.cmd` |
| Git·편집기 | Git for Windows · VS Code Stable |

기본 Python 실습은 표준 라이브러리를 사용합니다. R 설치·통계 재실행은 준비 조건에 포함되지 않습니다.
"""
    output = [intro.strip(), "", LOCATIONS.strip(), ""] + step_lines(guide["steps"][0])
    output += ["## 이어서 진행", "",
               "준비를 마치면 [Clone 후 단계별 실습](06_Clone후_단계별실습.md)의 01 요구분석으로 이동해 주세요.", "",
               "[선택 설정·문제 해결·수업 밖 재현](08_선택설정과재현.md)은 IT 지원이나 별도 재현이 필요할 때 참고해 주세요.", "",
               "## 화면 자료의 출처와 확인 범위", "",
               "생성한 그림은 **설명용 재현 화면**, VS Code 공식 문서의 이미지는 **공식 문서의 참고 화면**으로 표시했습니다. 새로 그린 화면 설명도는 실제 프로그램을 캡처한 화면이 아닙니다. 수업 PC의 설치 성공 여부는 직접 확인해 주세요. Python 공식 문서의 설치 그림은 3.8.0 예시여서 3.11.9 안내에 사용하지 않았습니다.", "",
               "[화면 출처 목록](../09_실습가이드/15_화면출처.json)에서 원본 URL·확인일·사용 범위를 확인하실 수 있습니다. 실제 회사 Windows의 설치·SSO·Codex 권한은 별도 리허설에서 확인해 주세요.", ""]
    return "\n".join(output).rstrip() + "\n"


def render_practice(guide):
    intro = """# Clone 후 단계별 실습 · 한 화면, 한 행동

[Windows 환경설정](07_Windows_환경설정.md)을 마치셨다면 VS Code에서 `HRDLecture` 폴더를 열어 주세요. **명령 실행** 터미널과 **AI 대화** 터미널을 구분하면서 시작해 볼게요. 각 행동을 마친 뒤 실제 결과를 읽고 다음으로 이동해 주세요.

실제 특강은 HRD 학습자 6명·180분입니다. 가상 사례의 리더 240명·4차시·12시간 과정과 구분해 주세요.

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

요구분석·설계의 **가상 명부·교육 요청 기준일은 2026-07-27**입니다. 공개 사업 배경은 2026-11-30에 확인한 시나리오 설명으로, 7월 27일 당시 실제 조직을 진단하는 근거가 아닙니다. 개발에서는 화면 검사를 위해 운영 종료 상태의 가상 데이터를 사용합니다. 운영·평가에서 알게 된 실제 참석·수료·POST 결과를 사전 판단의 근거로 되돌려 쓰지 마세요.

Codex가 저장한 실제 결과 파일은 VS Code에서 확인해 주세요. 가이드의 **웹 메모와 판단 메모**는 브라우저에 별도로 보관되며 결과 파일과 자동 연결되지 않습니다. 작성한 판단을 Codex에 보내고, 실제 파일에 반영된 문장을 다시 읽어 보세요.
"""
    output = [intro.strip(), "", LOCATIONS.strip(), ""]
    for step in guide["steps"][1:]:
        output += step_lines(step)
    output += ["## 중단했다가 이어가기", "",
               "VS Code에서 같은 HRDLecture 폴더를 열고 마지막으로 작업하던 단계로 이동해 주세요. 그 단계의 실제 결과 파일을 열어 본문을 확인해 보세요. 결과가 없거나 빈 파일이면 저장 행동으로 돌아가시면 됩니다.", "",
               "브라우저를 바꾸거나 웹 주소와 로컬 파일 사이를 이동하면 진도·메모 저장공간이 달라질 수 있습니다. 계속 같은 주소의 가이드를 사용하고, 옮겨야 한다면 먼저 전체 기록을 내려받아 보관해 주세요. 이전 버전의 같은 저장공간에 있는 메모·자기점검은 보존하면서 새 행동의 시작 위치로 연결합니다. 내려받은 기록이 실제 결과 파일을 대신 저장하거나 새 주소에 자동으로 들어가는 것은 아닙니다.", "",
               "선택 Git 커밋·R 재현·IT 지원 절차는 [선택 설정·문제 해결·수업 밖 재현](08_선택설정과재현.md)을 참고해 주세요. 기본 평가 실습에서는 제공된 결과표를 함께 읽고 해석합니다.", ""]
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
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")
    raise SystemExit(main())
