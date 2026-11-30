#!/usr/bin/env python3
"""공개 학습용 Clone 배포본을 로컬 폴더에 준비한다. Python 3.9+ 표준 라이브러리.

python3 07_제작관리/14_학습배포본_준비.py
  --output-dir _learner
  --repository-url https://github.com/01chungee10/HRDLecture-Lab
  --source-revision <원본 커밋 SHA 또는 unknown>

네트워크, Git 명령, 저장소 생성, 게시를 실행하지 않는다. 원본 폴더는 읽기만
하며 기존 출력은 이 도구의 출처 목록과 모든 해시가 일치할 때만 교체한다.
"""
from __future__ import annotations

import argparse
import ast
import hashlib
import importlib.util
import json
import os
from pathlib import Path, PurePosixPath
import re
import sys
import tempfile
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
GUIDE = "09_실습가이드"
COURSE_ID = "SYN_COURSE_AI_LEADER_2026_01"
MANIFEST = "00_배포출처.json"
ARTIFACT_TYPE = "hrd-learner-clone"
BUILDER = "07_제작관리/12_Pages_빌드.py"
VALIDATOR = "07_제작관리/13_Pages_검증.py"
CONTENT = f"{GUIDE}/04_단계콘텐츠.js"
DEFAULT_REPOSITORY = "https://github.com/01chungee10/HRDLecture-Lab"
SUPPORT_FILES = {
    f"{GUIDE}/01_실습페이지.html",
    f"{GUIDE}/02_화면.css",
    f"{GUIDE}/03_실습진행.js",
    CONTENT,
    f"{GUIDE}/05_로컬실행.py",
    f"{GUIDE}/06_공개자료_목록.json",
    f"{GUIDE}/07_가이드기능_검증.mjs",
    BUILDER,
    VALIDATOR,
    ".github/workflows/01_pages.yml",
}
GENERATED_FILES = {
    "00_시작하기.md",
    "00_강의안내/06_Clone후_단계별실습.md",
    "08_실습산출물/00_저장안내.md",
    f"{GUIDE}/00_Pages와Clone_사용안내.md",
    ".gitignore",
}
STEP_IDS = ["setup", "analysis", "design", "development", "operations", "evaluation", "finish"]
PRIVATE_MARKERS = ("SYN_REDACTED_01", "SYN_REDACTED_02", "SYN_REDACTED_03", "SYN_REDACTED_04", "SYN_REDACTED_05", "SYN_REDACTED_06", "SYN_REDACTED_07")


def digest(value):
    return hashlib.sha256(value).hexdigest()


def safe_relative(value):
    if not isinstance(value, str) or not value or any(char in value for char in "\\\x00\r\n?#:%"):
        return False
    return not PurePosixPath(value).is_absolute() and all(part not in ("", ".", "..") for part in value.split("/"))


def source_file(relative):
    if not safe_relative(relative):
        raise ValueError(f"잘못된 원본 상대 경로: {relative!r}")
    path = ROOT / relative
    if not path.resolve().is_relative_to(ROOT) or not path.is_file():
        raise ValueError(f"원본 파일을 찾을 수 없습니다: {relative}")
    for part in (path, *path.parents):
        if part == ROOT:
            break
        if part.is_symlink():
            raise ValueError(f"심볼릭 링크는 복사하지 않습니다: {relative}")
    return path


def load_builder():
    """검토된 allowlist/public_text를 재사용하며 .pyc를 원본에 쓰지 않는다."""
    spec = importlib.util.spec_from_file_location("hrd_learner_pages_source", source_file(BUILDER))
    if spec is None or spec.loader is None:
        raise ValueError("Pages 빌더를 읽을 수 없습니다.")
    module = importlib.util.module_from_spec(spec)
    previous = sys.dont_write_bytecode
    try:
        sys.dont_write_bytecode = True
        spec.loader.exec_module(module)
    finally:
        sys.dont_write_bytecode = previous
    # build()/revision()은 호출하지 않는다. 특히 Git 실행을 하지 않는다.
    return module


def repository_url(value):
    value = value.rstrip("/")
    parsed = urlsplit(value)
    parts = parsed.path.strip("/").split("/")
    if (parsed.scheme != "https" or parsed.netloc != "github.com" or parsed.query or parsed.fragment
            or len(parts) != 2 or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]{0,38}", parts[0])
            or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,99}", parts[1])):
        raise ValueError("repository-url은 인증정보·쿼리 없는 https://github.com/소유자/저장소 주소여야 합니다.")
    if parts[0].lower() != "01chungee10":
        raise ValueError("학습 배포 저장소의 소유자는 승인된 01chungee10 계정이어야 합니다.")
    parts[0] = "01chungee10"
    if parts[1].endswith(".git"):
        parts[1] = parts[1][:-4]
    if not parts[1] or parts[1] in (".", ".."):
        raise ValueError("저장소 이름이 올바르지 않습니다.")
    return "https://github.com/" + "/".join(parts)


def read_guide():
    text = source_file(CONTENT).read_text(encoding="utf-8-sig")
    match = re.fullmatch(r"\s*window\.HRD_GUIDE\s*=\s*(\{.*\})\s*;?\s*", text, re.S)
    if not match:
        raise ValueError("콘텐츠는 window.HRD_GUIDE에 JSON 객체를 대입하는 형식이어야 합니다.")
    guide = json.loads(match.group(1))
    if guide.get("version") != 1 or guide.get("course", {}).get("id") != COURSE_ID:
        raise ValueError("예상한 교육과정 콘텐츠가 아닙니다.")
    if [step.get("id") for step in guide.get("steps", [])] != STEP_IDS:
        raise ValueError("00~06의 7단계 순서를 확인하세요.")
    return guide


def learner_guide(guide, target):
    """이미 파싱한 별도 객체만 수정한다. 원본 콘텐츠 파일은 바꾸지 않는다."""
    guide["repository"] = {"url": target, "cloneUrl": target + ".git", "private": False}
    setup = guide["steps"][0]
    setup["goal"] = "공개 학습용 저장소를 Clone하고 개인 작업 브랜치에서 실습 가이드를 연다."
    setup["context"] = (
        "이 가이드는 HRD 업무를 ADDIE 순서로 연습하는 공개 교육용 배포본이다. "
        "공개 사업 맥락을 참고했으며 개인·조직·요청·출결·평가는 모두 가상이다. "
        "실습 참여자와 사례 속 가상 리더 240명은 다른 대상이다. "
        "실제 실습 안내는 180분이며 가상 과정은 8월의 4차시×3시간=12시간이다."
    )
    actions = setup.get("actions", [])
    if len(actions) < 5:
        raise ValueError("준비 단계의 행동 구조가 바뀌어 공개 안내를 안전하게 변환할 수 없습니다.")
    actions[0]["title"] = "1. 공개 학습 자료와 준비물을 확인한다"
    actions[0]["body"] = (
        "공유받은 공개 학습용 저장소 주소에서 교육 파일을 확인한다. 공개 게시가 완료된 저장소의 "
        "파일 읽기와 HTTPS Clone에는 별도의 참여자 초대가 필요 없다. Git·브라우저·텍스트 편집기는 필수다. "
        "Python은 선택형 로컬 서버와 검증, Node.js는 선택형 개발 코드 검사, R은 선택형 평가 재현에만 사용한다."
    )
    actions[0]["expected"] = "git --version에 버전이 나오고 공유받은 공개 학습용 저장소에서 교육 파일을 볼 수 있다."
    actions[1]["body"] = (
        "터미널에서 작업 폴더를 정하고 아래 명령을 실행한다. 마지막 HRDLecture는 이 컴퓨터에 만들 폴더 이름이다. "
        "Repository not found 또는 403이 나오면 주소의 오타·공개 게시 상태·네트워크 접근 제한을 확인하고 "
        "배포 담당자에게 현재 학습용 주소를 확인한다. 오류가 해결된 뒤 다음 행동으로 넘어간다. "
        "계정 비밀번호나 토큰을 명령·채팅에 붙이지 않는다."
    )
    commands = actions[1].get("commands", [])
    if {command.get("language") for command in commands} != {"bash", "powershell"}:
        raise ValueError("Clone 명령의 운영체제별 구성을 확인하세요.")
    for command in commands:
        command["code"] = "git clone " + target + ".git HRDLecture"
    setup["prompt"] = (
        "공개 교육용 HRD 실습 환경 점검을 도와 주세요.\n"
        "먼저 내가 사용하는 운영체제, 현재 폴더, git --version의 결과, 이미 성공한 단계를 확인해 주세요.\n"
        "Clone URL은 " + target + ".git 입니다.\n"
        "명령은 git clone " + target + ".git HRDLecture 이며 로컬 폴더 이름은 HRDLecture입니다.\n"
        "공개 게시가 완료된 학습용 저장소의 읽기와 HTTPS Clone에는 참여자 초대가 필요 없습니다.\n"
        "Repository not found가 나오면 주소·공개 게시 상태·네트워크 제한을 확인하도록 안내해 주세요.\n"
        "성공한 Clone 폴더에서 practice/my-hrd 브랜치를 사용하고,\n"
        "09_실습가이드/01_실습페이지.html을 브라우저로 직접 엽니다.\n"
        "실제 오류 메시지를 근거로 다음 행동을 하나씩 설명해 주세요.\n"
        "계정 비밀번호나 토큰을 요청하지 말고, 기존 파일·브랜치를 삭제하거나 저장소 공개 범위를 바꾸지 마세요.\n"
        "Git은 Clone에 필요하고, Python·Node·R은 선택 기능임을 구분해 주세요.\n"
        "실제로 실행한 검사와 아직 확인하지 못한 항목을 나누어 알려 주세요."
    )
    for check in setup.get("checks", []):
        if check["id"] == "setup-access":
            check["label"] = "공개 학습용 저장소의 교육 파일과 Git 실행을 확인했다."
        elif check["id"] == "setup-scope":
            check["label"] = "실습 참여자와 가상 리더 240명, 실제 180분과 가상 12시간을 구분했다."
    setup["notes"] = [
        note for note in setup.get("notes", []) if "비공개" not in note and "Pages 게시 설정" not in note
    ] + [
        "이 배포본은 공개 교육용 저장소에 게시할 수 있도록 준비한 자료다. 주소의 실제 공개 여부와 Pages 게시 상태는 별도로 확인한다. 준비 도구는 저장소를 만들거나 게시하지 않는다.",
        "개인 작업 브랜치에 산출물과 수정본을 로컬 커밋해 이력을 남긴다. 이 안내에서 push는 수행하지 않으며 개인정보 없이 가상 자료만 작성한다."
    ]
    return guide


def replace_function(text, name, replacement):
    tree = ast.parse(text)
    matches = [node for node in tree.body if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) and node.name == name]
    if len(matches) != 1:
        raise ValueError(f"지원 스크립트의 {name} 함수가 예상한 구조가 아닙니다.")
    node = matches[0]
    lines = text.splitlines(keepends=True)
    result = "".join(lines[:node.lineno - 1]) + replacement.rstrip() + "\n" + "".join(lines[node.end_lineno:])
    compile(result, "learner-support.py", "exec")
    return result


PUBLIC_TEXT_FUNCTION = '''def public_text(text, origin, allowed):
    # 이미 검토·정제된 학습 파일의 링크와 안내문만 정리한다.
    def public_link(match):
        label, href = match.groups()
        return match.group(0) if link_target(origin, href, allowed) else label + " (제작자용 참고자료)"

    text = LINK.sub(public_link, text)
    if text.startswith(NOTICE):
        text = text[len(NOTICE):]
    return NOTICE + text
'''

PUBLIC_VERIFY_FUNCTION = r'''def verify_public_text(site, inventory):
    patterns = {
        "연락처 이메일": re.compile(r"(?<![\w.+-])[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}(?![\w.-])"),
        "휴대전화 연락처": re.compile(r"(?<![\w.])(?:\+82[-. ]?1[016789]|01[016789])[-. ]?\d{3,4}[-. ]?\d{4}(?![\w.])"),
        "GitHub 인증 토큰": re.compile(r"(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]{12,}"),
        "비공개 키": re.compile(r"-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----"),
    }
    scanned = 0
    for relative in inventory:
        if Path(relative).suffix.lower() not in {".html", ".md", ".js", ".mjs", ".json", ".csv", ".r"}:
            continue
        content = (site / relative).read_text(encoding="utf-8-sig")
        for label, pattern in patterns.items():
            require(not pattern.search(content), f"공개 배포에서 제외할 {label} 발견: {relative}")
        scanned += 1
    return scanned
'''


def generated_documents(guide, target):
    rows = []
    for step in guide["steps"]:
        output = step.get("output", {}).get("path") or "준비 메모 · 개인 브랜치"
        rows.append(f"| {step['number']} | {step['title']} | {step['duration']} | {output} |")
    table = "\n".join(["| 단계 | 실습 | 시간 | 남길 기록 |", "| --- | --- | --- | --- |", *rows])
    clone = "git clone " + target + ".git HRDLecture"
    start = f'''# HRD AI 실습실 시작하기

이 자료는 공개 교육용 Clone 배포본이다. 하나의 가상 교육과정으로 요구분석·설계·개발·운영·평가와 적용계획을 연습한다.
사례의 교육대상은 240명이며 참석 90명·미참석 150명이다. 이 숫자는 실습 참여자 수가 아니다.
개인·조직·요청·출결·평가 데이터와 효과 수치는 모두 가상이며 실제 조직의 결과로 해석하지 않는다.

## 먼저 할 일

공유받은 저장소 주소: [{target}]({target})

```bash
{clone}
cd HRDLecture
git switch -c practice/my-hrd
```

Windows PowerShell에서는 `cd HRDLecture` 또는 `Set-Location -LiteralPath HRDLecture`를 사용할 수 있다.
같은 폴더나 브랜치가 이미 있으면 삭제하지 말고 기존 작업을 확인한다. 브랜치가 있으면 `git switch practice/my-hrd`로 이어간다.

파일 탐색기에서 [09_실습가이드/01_실습페이지.html](09_실습가이드/01_실습페이지.html)을 브라우저로 연다.
첫 실행에는 서버·추가 패키지가 필요 없다. Git·브라우저·텍스트 편집기를 준비하고 Python·Node.js·R은 선택 기능에 필요할 때 사용한다.

## 실습 진행

{table}

00 준비는 수업 전 작업이다. 01~06은 160분이며 도입 10분과 휴식 10분을 더하면 180분이다.
단계의 자료를 읽고, 명령을 직접 실행하고, 판단과 근거를 내 말로 적는다. AI 답변은 자료와 대조하며 예시답안은 작성 후 비교한다.

## 기록 보관

가이드의 메모·자기점검은 해당 브라우저에 저장된다. 자동 채점이나 명령 자동 실행 결과가 아니다.
‘내 산출물 내려받기’로 Markdown을 저장한 뒤 `08_실습산출물`의 안내된 파일명으로 옮긴다.
실습 화면 수정은 `03_개발/02_기본화면_내수정.html`에서 수행하고 원본·완성 예시는 보존한다.

상세 안내: [Clone 후 단계별 실습](00_강의안내/06_Clone후_단계별실습.md) · [저장 안내](08_실습산출물/00_저장안내.md) · [가이드 사용 안내](09_실습가이드/00_Pages와Clone_사용안내.md)

이 배포본 준비 도구는 저장소 생성·공개 게시·GitHub 계정 설정을 수행하지 않는다. 위 주소의 실제 공개 상태와 Pages 게시 여부는 배포 담당자가 별도로 확인한다.
'''
    sequence = f'''# Clone 후 단계별 실습

[실습 가이드 열기](../09_실습가이드/01_실습페이지.html) · [처음으로](../00_시작하기.md)

## 작업 위치

`{target}`에서 공유한 학습용 저장소를 `{clone}` 명령으로 받는다.
복사된 로컬 폴더 이름은 `HRDLecture`다. 이후 명령은 그 폴더의 최상위 위치에서 실행한다.
개인 브랜치 `practice/my-hrd`를 사용한다. 브랜치를 새로 만들었는지는 `git status --short --branch`로 확인한다.

## 7단계

{table}

준비 자료 → 실습 순서 → AI 요청 → 나의 산출물 → 자기점검 순서로 진행한다.
체크박스는 직접 수행한 사실을 기록하는 기능이다. 파일 존재·정답·코드 실행을 자동 확인하지 않는다.
실제로 실행한 검사, 눈으로 관찰한 동작, 아직 확인하지 못한 항목을 구분해서 기록한다.

개발 단계에서는 기본 화면을 같은 폴더의 `02_기본화면_내수정.html`로 복사해 수정한다.
데이터 JavaScript는 같은 폴더의 `06_실습화면_데이터.js`를 사용한다.
완성 예시 파일을 덮어쓰지 않는다. Node가 있으면 아래 검사를 실행할 수 있다.

```bash
node "03_개발/07_기능검증.mjs" --candidate "03_개발/02_기본화면_내수정.html"
```

평가 단계에서는 제공된 결과 파일과 분석의 한계를 먼저 읽는다. 이 안내를 사용하는 데 통계 재분석은 필요 없다.
R 재현을 선택한 경우 가이드가 제시하는 별도 개인 출력 경로를 사용한다.

## 중단과 재개

같은 브라우저·주소에서 다시 열면 현재 단계·메모·자기점검을 복원한다. 저장을 차단하는 브라우저에서는 안내에 따라 파일을 내려받아 보관한다.
주소·브라우저·파일 위치가 바뀌면 저장공간이 달라질 수 있다. 마칠 때 ‘전체 기록 내려받기’도 사용한다.

## 오류가 날 때

`Repository not found` 또는 403이면 학습용 주소의 오타, 실제 공개 게시 상태, 네트워크 제한을 확인하고 배포 담당자에게 현재 주소를 확인한다.
이 공개 학습용 배포본의 읽기·HTTPS Clone을 위해 별도 참여자 초대를 요구하지 않는다. 계정 비밀번호나 토큰을 명령·채팅에 입력하지 않는다.
'''
    outputs = "\n".join("- `" + step["output"]["path"].split("/", 1)[1] + "`" for step in guide["steps"] if step.get("output", {}).get("path"))
    saving = f'''# 실습 산출물 저장 안내

이 폴더에는 나의 판단과 근거를 기록한 Markdown을 저장한다.

{outputs}

가이드의 브라우저 자동 저장은 저장소 파일을 수정하지 않는다. ‘내 산출물 내려받기’를 누른 뒤 다운로드 폴더에서 파일을 찾아 이 폴더로 옮긴다.
같은 이름의 파일이 이미 있으면 먼저 내용을 비교하고 보존할 파일을 결정한다. 빈 작성양식 다운로드는 별도로 제공된다.

전체 실습 기록도 Markdown으로 내려받을 수 있다. 브라우저나 주소를 바꾸기 전에는 파일로 보관한다.
이 폴더의 개인 결과와 `03_개발/02_기본화면_내수정.html`은 개인 작업 브랜치에 로컬 커밋해 이력을 남길 수 있다.
이 안내에서 push는 수행하지 않는다. 개인정보 없이 가상 자료만 작성하고 공유할 내용은 별도로 검토한다.
원본 데이터, 예시답안, 완성 화면은 편집하지 않는다.
'''
    usage = f'''# 실습 가이드 사용 안내

[실습 화면 열기](01_실습페이지.html) · [처음으로](../00_시작하기.md)

## 로컬에서 사용

학습용 저장소 주소: [{target}]({target})

Clone 뒤 `01_실습페이지.html`을 브라우저로 직접 연다. 같은 폴더의 CSS와 두 JavaScript 파일이 함께 있어야 한다.
직접 파일 열기에 제한이 있을 때만 저장소 최상위 위치에서 아래 명령을 실행한다.

```bash
python3 "09_실습가이드/05_로컬실행.py"
```

Windows에서는 `py -3 "09_실습가이드/05_로컬실행.py"`를 사용한다.
터미널의 `http://127.0.0.1:8765/` 주소를 같은 컴퓨터의 브라우저에 입력한다. 종료는 Ctrl+C다.
서버는 이 컴퓨터의 Clone 파일을 읽기 전용으로 제공하고 브라우저를 자동 실행하지 않는다.

## 복사와 기록

명령·프롬프트·파일 경로의 복사 버튼을 사용할 수 있다. 자동 복사가 막히면 표시되는 창에서 전체 선택 후 Ctrl+C 또는 ⌘C로 복사한다.
체크박스는 자기점검이며 명령 실행이나 자동 채점을 수행하지 않는다.
메모와 진행 기록은 브라우저에만 저장되고 서버나 AI 서비스로 전송되지 않는다. 저장이 제한되면 Markdown 다운로드를 사용한다.
초기화는 확인 후 브라우저 기록만 지운다. 이미 내려받은 파일은 삭제하지 않는다.

## Pages용 파일 만들기와 검사

아래 명령은 로컬 `_site` 폴더에 공개 허용 목록의 자료만 묶는다. 원본 파일이나 개인 결과를 게시하지 않는다.

```bash
python3 "07_제작관리/12_Pages_빌드.py" --source-revision unknown
python3 "07_제작관리/13_Pages_검증.py" --site-dir _site
node "09_실습가이드/07_가이드기능_검증.mjs" --site-dir _site
```

Python 검사는 파일 범위·출처 해시·내부 링크를, Node 검사는 단계 콘텐츠와 순수 로직을 확인한다.
실제 브라우저의 클릭·다운로드·클립보드·저장 정책·화면 배치는 별도로 관찰해야 한다.

저장소의 Actions 워크플로는 push/PR 때 빌드와 검사를 수행한다. Pages 게시 작업은 배포 담당자가 Settings → Pages → GitHub Actions를 설정한 뒤 수동 실행에서 `publish`를 선택해야 한다.
배포본의 존재나 검사 성공만으로 GitHub 저장소·Pages가 공개되었다고 판단하지 않는다.
'''
    ignore = """# 생성물과 이 컴퓨터의 임시 파일
.DS_Store
__pycache__/
*.py[cod]
_site/
_learner/
"""
    return {
        "00_시작하기.md": start,
        "00_강의안내/06_Clone후_단계별실습.md": sequence,
        "08_실습산출물/00_저장안내.md": saving,
        f"{GUIDE}/00_Pages와Clone_사용안내.md": usage,
        ".gitignore": ignore,
    }


def inventory(directory):
    files, directories = {}, set()
    for current, names, filenames in os.walk(directory, followlinks=False):
        current = Path(current)
        for name in names:
            path = current / name
            if path.is_symlink():
                raise ValueError(f"기존 출력의 심볼릭 링크를 보존했습니다: {path}")
            directories.add(path.relative_to(directory).as_posix())
        for name in filenames:
            path = current / name
            if path.is_symlink() or not path.is_file():
                raise ValueError(f"일반 파일이 아닌 출력을 보존했습니다: {path}")
            files[path.relative_to(directory).as_posix()] = digest(path.read_bytes())
    return files, directories


def verify_replaceable(directory):
    if directory.is_symlink():
        raise ValueError("심볼릭 링크인 출력 폴더를 교체하지 않습니다.")
    if not directory.exists():
        return
    if not directory.is_dir():
        raise ValueError("출력 경로는 폴더여야 합니다.")
    if not any(directory.iterdir()):
        return
    manifest = directory / MANIFEST
    if not manifest.is_file() or manifest.is_symlink():
        raise ValueError("기존 출력에 배포 출처 목록이 없어 보존했습니다. 새 출력 폴더를 지정하세요.")
    data = json.loads(manifest.read_text(encoding="utf-8"))
    if data.get("version") != 1 or data.get("course_id") != COURSE_ID or data.get("artifact_type") != ARTIFACT_TYPE:
        raise ValueError("이 도구가 만든 학습 배포본만 교체할 수 있습니다.")
    records = data.get("files")
    if not isinstance(records, list) or not records:
        raise ValueError("기존 배포 출처의 파일 목록이 올바르지 않습니다.")
    expected = {}
    expected_directories = set()
    for record in records:
        if not isinstance(record, dict) or not safe_relative(record.get("path")):
            raise ValueError("기존 배포 출처에 잘못된 경로가 있습니다.")
        path = record["path"]
        if path == MANIFEST or path in expected or not re.fullmatch(r"[a-f0-9]{64}", str(record.get("sha256", ""))):
            raise ValueError("기존 배포 출처의 중복 경로 또는 해시가 올바르지 않습니다.")
        expected[path] = record["sha256"]
        expected_directories.update(str(parent) for parent in PurePosixPath(path).parents if str(parent) != ".")
    actual, actual_directories = inventory(directory)
    actual.pop(MANIFEST, None)
    if actual != expected or actual_directories != expected_directories:
        raise ValueError("기존 출력에 수정·추가·삭제된 파일 또는 폴더가 있어 보존했습니다. 새 출력 폴더를 지정하세요.")


def verify_stage(stage, allowed, guide):
    files, _ = inventory(stage)
    expected = allowed | SUPPORT_FILES | GENERATED_FILES
    if set(files) != expected:
        raise ValueError("학습 배포본의 파일 범위가 명시한 목록과 다릅니다.")
    for relative in files:
        path = stage / relative
        if path.suffix.lower() in {".md", ".js", ".mjs", ".html", ".css", ".json", ".py", ".csv", ".r", ".yml"}:
            text = path.read_text(encoding="utf-8-sig")
            if any(marker in text for marker in PRIVATE_MARKERS):
                raise ValueError(f"학습 배포본에 실제 담당자 정보가 남아 있습니다: {relative}")
    for relative in allowed:
        if not relative.endswith(".md") and files[relative] != digest(source_file(relative).read_bytes()):
            raise ValueError(f"그대로 제공해야 할 교육 원자료가 변경되었습니다: {relative}")
    check_ids = set()
    for step in guide["steps"]:
        for item in step.get("inputs", []):
            if item.get("path") not in allowed:
                raise ValueError(f"7단계 가이드가 배포하지 않는 파일을 참조합니다: {item.get('path')}")
        for check in step.get("checks", []):
            if check.get("id") in check_ids:
                raise ValueError("자기점검 항목 ID가 중복됩니다.")
            check_ids.add(check.get("id"))
    if guide["repository"]["private"] is not False:
        raise ValueError("공개 학습용 저장소 메타데이터가 올바르지 않습니다.")
    setup_text = json.dumps(guide["steps"][0], ensure_ascii=False)
    if "비공개" in setup_text or "접근 권한이 필요" in setup_text or "초대 수락" in setup_text:
        raise ValueError("준비 단계에 원본 비공개 저장소 안내가 남아 있습니다.")
    for relative in (BUILDER, VALIDATOR, f"{GUIDE}/05_로컬실행.py"):
        compile((stage / relative).read_text(encoding="utf-8"), relative, "exec")


def prepare(output, target, source_revision="unknown"):
    target = repository_url(target)
    if not re.fullmatch(r"(?:unknown|[a-fA-F0-9]{40}|[a-fA-F0-9]{64})", source_revision):
        raise ValueError("source-revision은 40/64자리 커밋 해시 또는 unknown이어야 합니다.")
    output = output.absolute()
    resolved = output.resolve()
    if resolved == ROOT or ROOT.is_relative_to(resolved) or (resolved.is_relative_to(ROOT) and resolved != ROOT / "_learner"):
        raise ValueError("원본 저장소 내부 출력은 _learner만 허용합니다. 원본 폴더를 출력으로 지정하지 마세요.")
    if any(part.is_symlink() for part in (output, *output.parents)):
        raise ValueError("심볼릭 링크를 포함한 출력 경로는 사용하지 않습니다.")
    verify_replaceable(output)
    builder = load_builder()
    allowed = builder.load_allowlist()
    if len(allowed) != 61:
        raise ValueError("검토한 61개 교육자료 목록이 바뀌었습니다. 공개 범위를 다시 확인하세요.")
    original_guide = read_guide()
    old_repository = original_guide["repository"]["url"]
    guide = learner_guide(original_guide, target)
    records = []
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="hrd-learner-prepare-", dir=output.parent) as temporary:
        temporary = Path(temporary)
        stage = temporary / "learner"
        stage.mkdir()

        def emit(relative, value, source=None, transforms=None, category="support"):
            if not safe_relative(relative):
                raise ValueError(f"잘못된 출력 상대 경로: {relative}")
            value = value.encode("utf-8") if isinstance(value, str) else value
            destination = stage / relative
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(value)
            records.append({"path": relative, "sha256": digest(value), "category": category,
                            "source": source, "source_sha256": digest(source_file(source).read_bytes()) if source else None,
                            "transforms": transforms or []})

        for relative in sorted(allowed):
            original = source_file(relative).read_bytes()
            if relative.endswith(".md"):
                emit(relative, builder.public_text(original.decode("utf-8-sig"), relative, allowed), relative,
                     ["public_text"], "education")
            else:
                emit(relative, original, relative, category="education")

        for relative in sorted(SUPPORT_FILES):
            original = source_file(relative).read_bytes()
            value, transforms = original, []
            if relative == CONTENT:
                value = "window.HRD_GUIDE = " + json.dumps(guide, ensure_ascii=False, indent=2) + ";\n"
                transforms = ["public_learner_repository", "public_setup_instructions", "explicit_clone_destination"]
            elif relative == f"{GUIDE}/01_실습페이지.html":
                text = original.decode("utf-8")
                if old_repository not in text:
                    raise ValueError("실습 HTML의 저장소 링크를 찾을 수 없습니다.")
                value = text.replace(old_repository, target)
                transforms = ["public_repository_fallback_link"]
            elif relative == BUILDER:
                value = replace_function(original.decode("utf-8"), "public_text", PUBLIC_TEXT_FUNCTION)
                transforms = ["pre_sanitized_public_materials", "remove_private_redaction_literals"]
            elif relative == VALIDATOR:
                value = replace_function(original.decode("utf-8"), "verify_public_text", PUBLIC_VERIFY_FUNCTION)
                transforms = ["generic_public_data_checks", "remove_private_redaction_literals"]
            emit(relative, value, relative, transforms)

        for relative, text in generated_documents(guide, target).items():
            emit(relative, text, transforms=["generated_learner_instructions"], category="generated")
        verify_stage(stage, allowed, guide)
        manifest = {
            "version": 1, "artifact_type": ARTIFACT_TYPE, "course_id": COURSE_ID,
            "source_revision": source_revision, "target_repository": target,
            "generator_sha256": digest(Path(__file__).read_bytes()),
            "preparation_only": True, "educational_source_files": len(allowed),
            "files": sorted(records, key=lambda item: item["path"]),
        }
        (stage / MANIFEST).write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        verify_replaceable(stage)
        verify_replaceable(output)
        previous = temporary / "previous"
        if output.exists():
            os.replace(output, previous)
        try:
            os.replace(stage, output)
        except OSError:
            if previous.exists() and not output.exists():
                os.replace(previous, output)
            raise
    return {"result": "PASS", "output": str(output), "repository_url": target,
            "source_revision": source_revision, "educational_files": len(allowed),
            "total_files": len(records) + 1, "steps": len(guide["steps"]),
            "published": False, "network_or_git_commands_executed": False}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--output-dir", type=Path, default=ROOT / "_learner")
    parser.add_argument("--repository-url", default=DEFAULT_REPOSITORY)
    parser.add_argument("--source-revision", default="unknown")
    args = parser.parse_args()
    try:
        print(json.dumps(prepare(args.output_dir, args.repository_url, args.source_revision), ensure_ascii=False))
    except (OSError, ValueError, KeyError, TypeError, SyntaxError) as error:
        parser.exit(1, "FAIL " + str(error) + "\n")


if __name__ == "__main__":
    main()
