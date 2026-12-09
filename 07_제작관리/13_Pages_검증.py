#!/usr/bin/env python3
"""공개 Pages 묶음의 범위·출처·파일 연결을 독립적으로 확인한다.

이미 만든 묶음: python3 07_제작관리/13_Pages_검증.py --site-dir _site
동일 입력 두 번 빌드: python3 07_제작관리/13_Pages_검증.py --build

Python 표준 라이브러리만 사용한다. 실제 배포·브라우저 클릭·통계 재분석은
실행하지 않는다. --build는 임시 폴더에만 쓰고 원본 파일 해시도 대조한다.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import html
from html.parser import HTMLParser
import json
import os
from pathlib import Path, PurePosixPath
import posixpath
import re
import subprocess
import sys
import tempfile
import zipfile
from urllib.parse import quote, unquote, urlsplit


COURSE_ID = "과정01"
ENTERPRISE_COURSE_ID = "SYN_COURSE_AI_LEADER_2027_01"
LEGACY_COURSE_ID = "SYN_COURSE_AI_LEADER_2026_01"
GUIDE_DIR = "09_실습가이드"
ALLOWLIST = f"{GUIDE_DIR}/06_공개자료_목록.json"
BUILDER = "07_제작관리/12_Pages_빌드.py"
MANIFEST = "00_build-manifest.json"
PUBLIC_DIRS = {
    "01_요구분석", "02_설계", "03_개발", "04_운영", "05_평가", "06_공통자료", "10_시나리오실습", "11_시연강의", "12_시연"
}
PUBLIC_SUPPORT = {
    "00_강의안내/07_Windows_환경설정.md", "00_강의안내/06_Clone후_단계별실습.md",
    "00_강의안내/08_선택설정과재현.md", "09_실습가이드/08_환경점검.py",
    "09_실습가이드/13_실습도우미.py", "AGENTS.md",
    "08_실습산출물/01_Enterprise/00_저장안내.md", "00_시작하기.md",
    "00_강의안내/09_이전Codex_작업지침.md", "00_강의안내/10_Enterprise_강의운영.md",
    "00_강의안내/11_Windows_시연준비.ps1", "00_강의안내/12_Windows_시연안내.md",
    "00_강의안내/14_실습자료_확인.py",
    "00_Start_Windows.cmd", "09_실습가이드/05_로컬실행.py",
}
SOURCE_SUFFIXES = {".py", ".ps1", ".js", ".mjs", ".r", ".json", ".html", ".txt", ".sql", ".css"}
ASSETS = {
    "index.html": "12_시연/00_강의안내/02_시연따라보기.html",
    "enterprise.html": f"{GUIDE_DIR}/01_실습페이지.html",
    "16_시나리오콘텐츠.js": f"{GUIDE_DIR}/16_시나리오콘텐츠.js",
    "17_시나리오진행.js": f"{GUIDE_DIR}/17_시나리오진행.js",
    "18_시나리오화면.css": f"{GUIDE_DIR}/18_시나리오화면.css",
    "22_스크롤앱.js": f"{GUIDE_DIR}/22_스크롤앱.js",
    "23_스크롤앱.css": f"{GUIDE_DIR}/23_스크롤앱.css",
    "24_오픈소스_고지.txt": f"{GUIDE_DIR}/24_오픈소스_고지.txt",
    "19_이전실습페이지.html": f"{GUIDE_DIR}/19_이전실습페이지.html",
    "02_화면.css": f"{GUIDE_DIR}/02_화면.css",
    "03_실습진행.js": f"{GUIDE_DIR}/03_실습진행.js",
    "04_단계콘텐츠.js": f"{GUIDE_DIR}/04_단계콘텐츠.js",
    "10_문서복사.js": f"{GUIDE_DIR}/10_문서복사.js",
    "12_설명용이미지/01_PowerShell_실행.png": f"{GUIDE_DIR}/12_설명용이미지/01_PowerShell_실행.png",
    "12_설명용이미지/03_VSCode_터미널선택.png": f"{GUIDE_DIR}/12_설명용이미지/03_VSCode_터미널선택.png",
    "12_설명용이미지/04_VSCode_터미널목록.png": f"{GUIDE_DIR}/12_설명용이미지/04_VSCode_터미널목록.png",
    "15_화면출처.json": f"{GUIDE_DIR}/15_화면출처.json",
}
PYODIDE = json.loads(Path(__file__).with_name("31_Pyodide_배포자산.json").read_text(encoding="utf-8"))
RUNTIME_DIGESTS = {f"{PYODIDE['directory']}/{name}": digest for name, digest in PYODIDE["sha256"].items()}
ASSETS.update({"materials/" + source: source for source in RUNTIME_DIGESTS})
KINDS = {"markdown", "csv", "html", "javascript", "code", "json", "text", "pdf", "image", "font", "presentation", "document", "spreadsheet", "audio", "video"}
AX_ROUTES = {"start", "research", "needs", "design", "content", "operations", "evaluation", "report"}
STEP_ROUTES = {"setup", "analysis", "design", "development", "operations", "evaluation", "finish", "report"}
SKIP_SOURCE_DIRS = {".git", ".dual-brain", "__pycache__", "node_modules", "_site", "_learner", "private"}


class ValidationError(Exception):
    pass


def require(condition, message):
    if not condition:
        raise ValidationError(message)


def sha256(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def read_json(file):
    try:
        return json.loads(file.read_text(encoding="utf-8-sig"))
    except (OSError, ValueError) as error:
        raise ValidationError(f"JSON을 읽을 수 없습니다: {file}: {error}") from error


def safe_relative(value):
    """URL이 아닌 저장소 내부의 정규화된 파일 이름만 허용한다."""
    if not isinstance(value, str) or not value or "\\" in value:
        return False
    if any(char in value for char in "\x00\r\n?#:%"):
        return False
    parts = value.split("/")
    return all(part not in ("", ".", "..") for part in parts) and not PurePosixPath(value).is_absolute()


def source_file(root, relative):
    require(safe_relative(relative), f"허용되지 않는 상대 경로: {relative!r}")
    candidate = root / relative
    require(candidate.resolve().is_relative_to(root), f"저장소를 벗어난 원본: {relative}")
    require(candidate.is_file(), f"원본 파일 없음: {relative}")
    require(not any(part.is_symlink() for part in [candidate, *candidate.parents] if part != root and part.is_relative_to(root)),
            f"공개 원본에 심볼릭 링크 사용 불가: {relative}")
    return candidate


def public_files(root):
    data = read_json(root / ALLOWLIST)
    require(data.get("version") == 1 and isinstance(data.get("files"), list), "공개 목록 version/files 형식 오류")
    entries = data["files"]
    require(entries, "공개 목록이 비어 있습니다.")
    paths = []
    for entry in entries:
        require(isinstance(entry, dict), "공개 목록은 path/kind 객체를 사용해야 합니다.")
        relative = entry.get("path")
        source_file(root, relative)
        require(PurePosixPath(relative).parts[0] in PUBLIC_DIRS or relative in PUBLIC_SUPPORT,
                f"검토된 교육자료·환경설정 밖의 자료가 공개 목록에 포함됨: {relative}")
        require(entry.get("kind") in KINDS, f"공개 자료 kind 오류: {relative}")
        require(not any(part.startswith(".") for part in PurePosixPath(relative).parts),
                f"숨김 경로 공개 금지: {relative}")
        paths.append(relative)
    require(len(paths) == len(set(paths)), "공개 목록에 중복 경로가 있습니다.")
    return set(paths)


def file_inventory(directory):
    files = {}
    for current, directories, names in os.walk(directory, followlinks=False):
        current = Path(current)
        for name in directories:
            require(not (current / name).is_symlink(), f"배포 폴더에 심볼릭 링크: {current / name}")
        for name in names:
            candidate = current / name
            require(not candidate.is_symlink(), f"배포 파일에 심볼릭 링크: {candidate}")
            require(candidate.is_file(), f"일반 파일이 아닌 배포 항목: {candidate}")
            files[candidate.relative_to(directory).as_posix()] = sha256(candidate)
    return files


class Document(HTMLParser):
    def __init__(self, text, relative):
        super().__init__(convert_charrefs=True)
        self.relative = relative
        self.ids = set()
        self.links = []
        self.scripts = []
        self.copy_targets = []
        self.code_elements = {}
        self.active_code = None
        self.feed(text)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get("id"):
            require(attrs["id"] not in self.ids, f"중복 HTML id: {self.relative}: {attrs['id']}")
            self.ids.add(attrs["id"])
        require(tag != "base", f"경로 기준을 바꾸는 base 요소 사용 불가: {self.relative}")
        for key in ("href", "src", "action", "poster"):
            if attrs.get(key):
                self.links.append((tag, key, attrs[key]))
        if attrs.get("srcset"):
            for item in attrs["srcset"].split(","):
                self.links.append((tag, "srcset", item.strip().split()[0]))
        if tag == "script":
            self.scripts.append(attrs)
        if tag == "button" and "data-copy-code" in attrs:
            self.copy_targets.append(attrs["data-copy-code"])
        if tag == "code" and attrs.get("id", "").startswith("code-"):
            self.active_code = attrs["id"]
            self.code_elements[self.active_code] = ""

    def handle_data(self, data):
        if self.active_code is not None:
            self.code_elements[self.active_code] += data

    def handle_endtag(self, tag):
        if tag == "code":
            self.active_code = None


def resolve_link(site, origin, value):
    parsed = urlsplit(value)
    require(not parsed.scheme and not parsed.netloc, f"내부 링크에 외부 주소: {origin}: {value}")
    decoded = unquote(parsed.path)
    require(not decoded.startswith("/") and "\\" not in decoded and "\x00" not in decoded,
            f"절대/비정상 배포 경로: {origin}: {value}")
    destination = ((site / origin).parent / decoded).resolve() if decoded else (site / origin).resolve()
    require(destination.is_relative_to(site), f"배포 폴더를 벗어난 링크: {origin}: {value}")
    if destination.is_dir():
        destination /= "index.html"
    require(destination.is_file(), f"끊어진 배포 링크: {origin}: {value}")
    return destination.relative_to(site).as_posix(), unquote(parsed.fragment)


UNIFIED_DATA = "12_시연/00_강의안내/18_통합강의본문.js"
UNIFIED_PRACTICES = "12_시연/00_강의안내/23_파일과프롬프트_연결.json"
UNIFIED_RENDERER = "12_시연/00_강의안내/09_시연앱.js"
UNIFIED_ENTRY = "12_시연/00_강의안내/02_시연따라보기.html"
LEGACY_DECK = "11_시연강의/01_발표/01_시연슬라이드.html"
UNIFIED_LESSON_IDS = (
    "opening", "instructor", "today", "one-case", "baseline", "research-question",
    "source-cards", "codex-skill", "combine-inputs", "needs-signals", "skills-model",
    "evidence-chain", "intervention-choice", "alignment", "scaffolding", "transfer",
    "content-demo", "media-production", "notebook-audio", "break", "operations-entry",
    "tool-roles", "live-edit", "live-interaction", "operations-handoff",
    "evaluation-cohorts", "reaction", "regression", "matching", "did", "rdd", "kote",
    "stm-topics", "stm-covariates", "stm-content", "joint-reading", "report", "take-home",
)
UNIFIED_OPTIONAL_IDS = {"rdd", "kote", "stm-topics", "stm-covariates", "stm-content"}


def verify_unified_lecture(root, site, allowed, docs):
    """검증한 데이터와 실제 렌더러에서만 동적 앵커를 유도한다."""
    require({UNIFIED_DATA, UNIFIED_RENDERER, UNIFIED_ENTRY, LEGACY_DECK} <= allowed,
            "통합 강의 필수 파일이 공개 목록에 없습니다.")
    data_text = (site / "materials" / UNIFIED_DATA).read_text(encoding="utf-8")
    match = re.fullmatch(r"\s*window\.HRD_UNIFIED_LECTURE\s*=\s*(\{.*\})\s*;\s*", data_text, re.S)
    require(bool(match), "통합 강의 데이터는 JSON 객체 한 개의 classic script여야 합니다.")
    lecture = json.loads(match.group(1))
    require(lecture.get("version") == 1 and lecture.get("course_id") == COURSE_ID,
            "통합 강의 version/course_id 오류")
    require(lecture.get("canonical") == UNIFIED_ENTRY and lecture.get("base") == "11_시연강의/01_발표/",
            "통합 강의 정본/상대경로 기준 오류")
    lessons, prompts = lecture.get("lessons", []), lecture.get("prompts", {})
    require(isinstance(lessons, list) and all(isinstance(item, dict) for item in lessons),
            "통합 강의 lessons 형식 오류")
    ids = [item.get("id") for item in lessons]
    require(ids == list(UNIFIED_LESSON_IDS), "기존 강의 38개 내용의 ID·순서가 누락되거나 변경되었습니다.")
    require(all(item.get("stage") in AX_ROUTES and isinstance(item.get("optional"), bool) for item in lessons),
            "통합 강의 단계 또는 심화 표시 오류")
    require({item["id"] for item in lessons if item["optional"]} == UNIFIED_OPTIONAL_IDS,
            "선택 심화 5개와 본 과정의 구분 오류")
    require(all(item["stage"] == "evaluation" for item in lessons if item["optional"]),
            "선택 심화가 평가 단계 밖에 배치되었습니다.")
    specification = read_json(root / "11_시연강의/01_발표/06_구성명세.json")
    require(specification.get("layout") == "unified-vertical-scroll" and
            specification.get("canonical_entry") == UNIFIED_ENTRY and
            specification.get("unified_data") == UNIFIED_DATA,
            "구성명세의 통합 강의 경로 오류")
    require([item.get("id") for item in specification.get("slides", [])] == ids and
            specification.get("lesson_count") == 38 and specification.get("slide_count") == 38,
            "통합 본문과 구성명세의 내용 개수·ID 불일치")
    require(set(specification.get("optional_extension_ids", [])) == UNIFIED_OPTIONAL_IDS,
            "구성명세의 선택 심화 목록 불일치")
    require(sum(int(item[2]) for item in lecture.get("agenda", [])) == 150,
            "통합 강의 150분 시간표 오류")
    renderer = (site / "materials" / UNIFIED_RENDERER).read_text(encoding="utf-8")
    # These are the renderer's narrow contracts, not a general exemption for JS anchors.
    require("article.id='lesson-'+lesson.id" in renderer and
            "lecture.lessons.filter(l=>l.stage===stage.id)" in renderer,
            "통합 강의 본문 생성 계약이 없어졌습니다.")
    require("return $(id)||$('lesson-'+id)" in renderer and
            "lecture.lessons.some(l=>l.id===id)?'lesson-'+id:id" in renderer,
            "기존 강의 앵커를 실제 본문으로 연결하는 렌더러가 없습니다.")
    require("lessons.filter(l=>!l.optional&&l.id!=='break')" in renderer and
            "optional.forEach(l=>extra.append(renderLesson(l)))" in renderer and
            "lessons.filter(l=>l.id==='break')" in renderer,
            "본 과정·선택 심화·휴식 중 렌더하지 않는 강의 내용이 있습니다.")
    require("target.dataset.copyKey" in renderer and "target.dataset.prompt" in renderer and
            "function showPrompt(" in renderer and "async function copyPrompt(" in renderer,
            "통합 본문 요청문 열기/복사 처리 누락")
    require(isinstance(prompts, dict), "통합 강의 prompts는 객체여야 합니다.")
    declared_prompt_keys = set(specification.get("prompts", {}))
    command_keys = set(specification.get("commands", {}))
    python_keys = set(specification.get("code_snippets", {}))
    require(set(prompts) == declared_prompt_keys | command_keys | python_keys,
            "통합 강의 복사 항목과 구성명세 불일치")

    fragment_text = ""
    prompt_buttons = []
    for lesson in lessons:
        require(isinstance(lesson.get("title"), str) and bool(lesson["title"].strip()),
                "통합 강의 제목 누락: " + lesson["id"])
        for field in ("content", "note", "source"):
            value = lesson.get(field)
            require(isinstance(value, str), "통합 강의 HTML 형식 오류: " + lesson["id"] + "/" + field)
            fragment_text += value
            prompt_buttons += re.findall(r'data-(?:copy-key|prompt)=["\']([^"\']+)["\']', value)
    require(set(prompt_buttons) <= set(prompts), "본문의 요청문 버튼이 존재하지 않는 항목을 가리킵니다.")
    fragments = Document(fragment_text, "통합 강의 본문")
    require(not fragments.scripts, "통합 강의 본문에 실행 스크립트 삽입")
    dynamic_ids = {"lesson-" + item["id"] for item in lessons}
    dynamic_ids |= {"lesson-" + item["id"] + "-title" for item in lessons if item["id"] != "opening"}
    require(not dynamic_ids & fragments.ids, "통합 본문과 그래프의 ID가 충돌합니다.")
    dynamic_ids |= fragments.ids
    flow = read_json(root / "12_시연/00_강의안내/01_시연흐름.json")
    practice_flow = lecture.get("practiceFlow")
    require(isinstance(practice_flow, dict) and practice_flow.get("source") == UNIFIED_PRACTICES and
            practice_flow.get("courseId") == COURSE_ID and practice_flow.get("schemaVersion") == 1,
            "실습 연결의 정본·과정·스키마 오류")
    require(UNIFIED_PRACTICES in allowed, "실습 연결 정본이 공개 목록에 없습니다.")
    practice_source = source_file(root, UNIFIED_PRACTICES)
    require({key: value for key, value in practice_flow.items() if key != "source"} == read_json(practice_source) and
            sha256(practice_source) == specification.get("practice_source", {}).get("sha256") and
            specification.get("practice_source", {}).get("path") == UNIFIED_PRACTICES,
            "실습 연결 원천·구성명세·통합 번들 불일치")
    require(set(practice_flow.get("stages", {})) == AX_ROUTES and
            all(isinstance(stage.get("practices"), list) for stage in practice_flow["stages"].values()),
            "실습 연결의 단계 목록 오류")
    practice_rows = [(stage_id, item) for stage_id, stage in practice_flow["stages"].items()
                     for item in stage["practices"]]
    require(all(isinstance(item, dict) and re.fullmatch(r"[a-z][a-z0-9-]*", item.get("id", ""))
                for _, item in practice_rows), "실습 ID 형식 오류")
    practice_ids = [item["id"] for _, item in practice_rows]
    require(len(practice_ids) == len(set(practice_ids)) == specification.get("practice_count"),
            "실습 ID 중복 또는 구성명세 개수 불일치")
    expected_extra_practices = {
        "needs-check", "design-check", "content-fix", "profile-followup",
        "requirements-json", "design-from-json", "media-image", "media-video",
        "notebook-audio", "workshop-notice", "personalized-mail", "evaluation-handoff",
    }
    require(set(practice_ids) == set(prompts) | UNIFIED_OPTIONAL_IDS | expected_extra_practices,
            "복사 항목·추가 시연·선택 심화의 실습 연결 누락")
    require({practice["id"] for _, practice in practice_rows if practice.get("optional")} == UNIFIED_OPTIONAL_IDS,
            "실습의 선택 심화 5개 표시가 강의와 다릅니다.")
    practice_stage_ids = {practice["id"]: stage_id for stage_id, practice in practice_rows}
    require("article.id='practice-'+practice.id" in renderer and
            "lecture.practiceFlow?.stages?.[stage.id]?.practices" in renderer and
            "linked.forEach(item=>practice.append(renderLinkedPractice(item,stage,usedPaths)))" in renderer and
            all("practiceStep(" + str(number) + "," in renderer for number in range(1, 5)),
            "파일 준비·첨부·복사·검토를 잇는 실습 렌더러 누락")
    require("kind==='clone_file'&&(validPath(f.path)||skillHref)" in renderer and
            "a.href=skillHref||viewURL(f.path)" in renderer and
            "const expected='https://github.com/01chungee10/HRDLecture-Kyowon/blob/main/'+path" in renderer and
            "if(validPath(f.fallbackPath))" in renderer,
            "제공 파일·개인 결과·스킬 문서의 링크 구분 누락")
    require("copy.dataset.practiceKey=practice.id" in renderer and
            "target.dataset.action==='copy-practice'" in renderer and "copyText(practicePrompt(practice)," in renderer and
            "if(workflow)" in renderer, "실습 복사 또는 수동 진행 처리 누락")
    for _, practice in practice_rows:
        require(practice.get("title") and practice.get("targetApp") and
                practice.get("kind") in {"prompt", "command", "python", "workflow"} and
                practice.get("attachSteps") and practice.get("checks"), "실습 진행 정보 누락: " + practice["id"])
        identifiers = {"practice-" + practice["id"], "practice-" + practice["id"] + "-title"}
        if practice["kind"] != "workflow":
            identifiers |= {"practice-" + practice["id"] + "-prompt", "practice-" + practice["id"] + "-destination"}
        require(not identifiers & dynamic_ids, "실습 앵커가 기존 본문과 충돌합니다: " + practice["id"])
        dynamic_ids |= identifiers
    briefing = lecture.get("briefing")
    require(isinstance(briefing, dict) and briefing.get("status") == "silent-caption-review" and
            briefing.get("durationSeconds") == 330, "브리핑 상태·길이 표시 오류")
    require("video.controls=true;video.playsInline=true;video.preload='metadata'" in renderer and
            "video.autoplay=true" not in renderer and "captions.default=true" not in renderer and
            "5분 30초 · 무음 자막 검토본" in renderer, "브리핑 재생·무음 자막 상태의 표시 누락")
    for anchor in ("lecture-briefing", "lecture-briefing-title"):
        require(".id='" + anchor + "'" in renderer and anchor not in dynamic_ids,
                "브리핑 앵커 생성 오류: " + anchor)
        dynamic_ids.add(anchor)
    for stage in flow.get("stages", []):
        stage_id = stage.get("id")
        require(stage_id in AX_ROUTES, "통합 본문의 알 수 없는 단계")
        dynamic_ids.update({stage_id, stage_id + "-title", stage_id + "-practice"})
        if stage.get("screenshots"):
            dynamic_ids.add(stage_id + "-screenshots")
        linked = practice_flow["stages"][stage_id]["practices"]
        covered = {(item.get("promptText") or prompts.get(item.get("promptKey"), {}).get("text", "")).strip()
                   for item in linked}
        original_prompt = stage.get("prompt", {})
        sections = original_prompt.get("sections") or ([{"text": original_prompt["text"]}] if original_prompt.get("text") else [])
        uncovered = [part for part in sections if part.get("text", "").strip() and part["text"].strip() not in covered]
        snippets = [] if stage_id == "start" else stage.get("snippets", [])
        visible_snippets = [item for item in snippets if item.get("kind") == "python" or
                            "macOS" not in item.get("target", "") or "PowerShell" in item.get("target", "")]
        if uncovered or visible_snippets:
            dynamic_ids.update({"copy-heading-" + stage_id, "demo-source-" + stage_id, "copy-" + stage_id})
    for anchor in ("windows-start", "research-context", "evaluation-extensions"):
        require(".id='" + anchor + "'" in renderer, "필수 시작/본문 앵커의 렌더러 누락: " + anchor)
        dynamic_ids.add(anchor)
    canonical_pages = {"index.html", "materials/" + UNIFIED_ENTRY}
    for page in canonical_pages:
        require(page in docs and not (docs[page].ids & dynamic_ids),
                "정적/동적 통합 화면 ID 충돌 또는 정본 누락: " + page)
        script_targets = [
            resolve_link(site, page, attrs["src"])[0]
            for attrs in docs[page].scripts if attrs.get("src")
        ]
        expected_scripts = [
            "materials/12_시연/00_강의안내/07_시연흐름.js",
            "materials/" + UNIFIED_DATA,
            "materials/" + UNIFIED_RENDERER,
        ]
        require(all(script_targets.count(target) == 1 for target in expected_scripts) and
                [script_targets.index(target) for target in expected_scripts] ==
                sorted(script_targets.index(target) for target in expected_scripts),
                "공통 화면의 흐름·강의본문·렌더러 로딩 순서 오류: " + page)
    anchor_map = {page: dynamic_ids for page in canonical_pages}
    legacy_page = "materials/" + LEGACY_DECK
    require(legacy_page in docs, "이전 강의 URL 연결 파일 누락")
    redirect = (site / legacy_page).read_text(encoding="utf-8")
    legacy_ids_match = re.search(r"\bconst ids=(\[.*?\]);const old=decodeURIComponent", redirect, re.S)
    require(bool(legacy_ids_match) and json.loads(legacy_ids_match.group(1)) == ids,
            "이전 발표 앵커 38개가 연결 목록과 일치하지 않습니다.")
    require("target.hash=ids.includes(old)?'lesson-'+old:old" in redirect and
            "location.replace(target.href)" in redirect and
            "document.getElementById('unified-entry').getAttribute('href')" in redirect,
            "이전 발표 URL의 실제 해시 연결 동작 누락")
    require(len(docs[legacy_page].links) == 1, "이전 발표 URL의 정본 연결이 모호합니다.")
    tag, attribute, value = docs[legacy_page].links[0]
    target, anchor = resolve_link(site, legacy_page, value)
    require(tag == "a" and attribute == "href" and target in canonical_pages and not anchor,
            "이전 발표 URL이 공통 강의 화면을 가리키지 않습니다.")
    anchor_map[legacy_page] = set(ids) | dynamic_ids | docs[target].ids

    def original_target(value):
        parsed = urlsplit(value)
        require(not parsed.scheme and not parsed.netloc, "내부 강의 경로에 외부 주소 사용")
        decoded = unquote(parsed.path)
        require(not decoded.startswith("/") and "\\" not in decoded and "\x00" not in decoded,
                "비정상 강의 상대경로: " + value)
        relative = posixpath.normpath(posixpath.join(lecture["base"], decoded))
        require(safe_relative(relative) and relative in allowed, "미공개 강의 참조: " + value)
        return relative

    checked_links = 0
    def check_reference(tag, attribute, value):
        nonlocal checked_links
        parsed = urlsplit(value)
        if parsed.scheme or parsed.netloc:
            require(tag == "a" and attribute == "href" and parsed.scheme in ("http", "https") and bool(parsed.netloc),
                    "통합 강의의 외부 실행 자산/위험한 URL: " + value)
            return
        anchor = unquote(parsed.fragment)
        if not parsed.path:
            require(bool(anchor), "비어 있는 강의 링크")
            target = "index.html"
            if tag == "a" and anchor in ids:
                anchor = "lesson-" + anchor
        else:
            relative = original_target(value)
            target = ("index.html" if relative == UNIFIED_ENTRY else
                      "reading/" + relative + ".html" if relative.endswith(".md") else "materials/" + relative)
            require((site / target).is_file(), "통합 강의 참조 파일의 배포 누락: " + relative)
        if anchor and target.endswith(".html"):
            require(anchor in anchor_map.get(target, set()) or
                    (target in docs and anchor in docs[target].ids),
                    "통합 강의의 없는 앵커: " + value)
        checked_links += 1

    for tag, attribute, value in fragments.links:
        check_reference(tag, attribute, value)
    for key, prompt in prompts.items():
        require(isinstance(prompt, dict) and isinstance(prompt.get("text"), str) and
                bool(prompt["text"].strip()) and bool(prompt.get("title")) and bool(prompt.get("target")),
                "통합 강의 복사 항목 전문/제목/입력 위치 누락: " + key)
        relative = original_target(prompt.get("source", ""))
        original = source_file(root, relative).read_text(encoding="utf-8-sig")
        if key in declared_prompt_keys:
            require(prompt["text"].strip() in original and
                    len(prompt["text"]) == specification["prompts"][key]["characters"],
                    "통합 강의 요청문과 원문 불일치: " + key)
        if key in command_keys:
            require(prompt.get("kind") == "command" and
                    prompt["target"] == specification["commands"][key]["target"],
                    "통합 강의 명령 입력 위치/형식 오류: " + key)
        if key in python_keys:
            require(prompt.get("kind") == "python" and prompt["text"] == original and
                    sha256(source_file(root, relative)) == specification["code_snippets"][key]["sha256"],
                    "통합 강의 Python 코드가 원본과 다릅니다: " + key)
        check_reference("a", "href", prompt["source"])
        for group in prompt.get("groups", []):
            for item in group.get("items", []):
                if item.get("href"):
                    check_reference("a", "href", item["href"])
    practice_references = set()
    learner_outputs = set()
    project_skills = set()
    practice_screenshots = set()
    flow_stages = {stage["id"]: stage for stage in flow["stages"]}
    for stage_id, practice in practice_rows:
        identifier = practice["id"]
        if practice["kind"] == "workflow":
            require(practice.get("instructions") and not practice.get("promptKey") and not practice.get("promptText"),
                    "수동 실습에 실제 절차가 없거나 가짜 요청문이 있습니다: " + identifier)
        else:
            key = practice.get("promptKey")
            require(not key or key in prompts, "실습 복사 키 누락: " + identifier)
            text = practice.get("promptText") or prompts.get(key, {}).get("text")
            require(isinstance(text, str) and text.strip(), "실습 요청문 누락: " + identifier)
            source = practice.get("promptSource")
            require(safe_relative(source), "실습 요청문 원천 경로 오류: " + identifier)
            check_reference("a", "href", "../../" + source)
            original = source_file(root, source).read_text(encoding="utf-8-sig")
            original = html.unescape(original) if source.endswith(".html") else original
            excerpt = practice.get("promptSourceExcerpt")
            require((excerpt in original and excerpt in text) if excerpt else text.strip() in original,
                    "실습 요청문/원문 분석 내용 불일치: " + identifier)
            if practice.get("promptSha256"):
                require(hashlib.sha256(text.encode("utf-8")).hexdigest() == practice["promptSha256"],
                        "실습 요청문 SHA 불일치: " + identifier)
        references = (practice.get("inputs", []) + practice.get("outputs", []) +
                      practice.get("environment", []) + practice.get("next", {}).get("files", []))
        for reference in references:
            require(isinstance(reference, dict) and reference.get("kind") in
                    {"clone_file", "learner_output", "external_state"}, "실습 파일 종류 오류: " + identifier)
            path = reference.get("path")
            if reference["kind"] == "clone_file":
                require(safe_relative(path), "실습 파일 경로 오류: " + identifier)
                if reference.get("projectSkill"):
                    require(re.match(r"^\.agents/skills/(literature-review|script-to-motion)/", path) and
                            path.endswith(".md") and
                            reference.get("href") == "https://github.com/01chungee10/HRDLecture-Kyowon/blob/main/" + path,
                            "프로젝트 스킬의 공개 문서 링크 오류: " + identifier)
                    source_file(root, path)
                    check_reference("a", "href", reference["href"])
                    project_skills.add(path)
                else:
                    check_reference("a", "href", "../../" + path)
                    practice_references.add(path)
            elif reference["kind"] == "learner_output":
                require(not path or safe_relative(path.rstrip("/")), "개인 결과 경로 오류: " + identifier)
                require(not reference.get("href") and not reference.get("download"),
                        "존재하지 않는 개인 결과를 다운로드 링크로 제공: " + identifier)
                if path:
                    learner_outputs.add(path)
            fallback = reference.get("fallbackPath")
            if fallback:
                require(safe_relative(fallback), "제공 예시 경로 오류: " + identifier)
                check_reference("a", "href", "../../" + fallback)
                practice_references.add(fallback)
        next_step = practice.get("next", {})
        if next_step.get("stageId"):
            require(next_step["stageId"] in AX_ROUTES, "없는 다음 실습 단계: " + identifier)
        if next_step.get("practiceId"):
            require(next_step["practiceId"] in practice_ids and
                    (not next_step.get("stageId") or practice_stage_ids[next_step["practiceId"]] == next_step["stageId"]),
                    "다음 실습 ID·단계가 일치하지 않습니다: " + identifier)
            check_reference("a", "href", "#practice-" + next_step["practiceId"])
        elif next_step.get("stageId"):
            check_reference("a", "href", "#" + next_step["stageId"])
        shots = flow_stages[stage_id].get("screenshots", [])
        for key in practice.get("screenshotIds", []):
            matches = [shot for shot in shots if key in {shot.get("id"), shot.get("filename"), shot.get("path")}]
            require(len(matches) == 1, "실습의 화면 캡처가 해당 단계에서 확인되지 않습니다: " + identifier + " / " + key)
            check_reference("img", "src", "../../" + matches[0]["path"])
            practice_screenshots.add(matches[0]["path"])
        for key, step in practice.get("screenshotSteps", {}).items():
            require(key in practice.get("screenshotIds", []) and step in {1, 2, 3, 4},
                    "화면 캡처와 실습 단계 연결 오류: " + identifier)
    briefing_assets = {
        "video": ("source", "src", ".mp4"),
        "poster": ("video", "poster", ".jpg"),
        "captions": ("track", "src", ".vtt"),
        "guide": ("a", "href", ".txt"),
    }
    for key, (tag, attribute, suffix) in briefing_assets.items():
        path = briefing.get(key)
        require(safe_relative(path) and path.startswith("12_시연/00_강의안내/19_강의브리핑/") and
                path.endswith(suffix), "브리핑 자산 경로·형식 오류: " + key)
        check_reference(tag, attribute, "../../" + path)
    video_bytes = (site / "materials" / briefing["video"]).read_bytes()
    require(len(video_bytes) > 100000 and video_bytes[4:8] == b"ftyp", "브리핑 MP4가 올바른 파일이 아닙니다.")
    poster_bytes = (site / "materials" / briefing["poster"]).read_bytes()
    require(poster_bytes.startswith(bytes.fromhex("ffd8")) and poster_bytes.endswith(bytes.fromhex("ffd9")),
            "브리핑 포스터가 JPEG가 아닙니다.")
    captions = (site / "materials" / briefing["captions"]).read_text(encoding="utf-8-sig")
    cue_count = len(re.findall(r"^[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{3} --> ", captions, re.M))
    require(captions.startswith("WEBVTT") and cue_count > 0, "브리핑 자막에 유효한 VTT cue가 없습니다.")
    return anchor_map, {
        "unified_practices": len(practice_rows),
        "unified_practice_files": len(practice_references),
        "unified_learner_output_paths": len(learner_outputs),
        "unified_project_skill_documents": len(project_skills),
        "unified_linked_screenshots": len(practice_screenshots),
        "unified_briefing_assets": len(briefing_assets),
        "unified_briefing_cues": cue_count,
        "unified_lessons": len(lessons),
        "unified_optional_lessons": len(UNIFIED_OPTIONAL_IDS),
        "unified_prompts": len(declared_prompt_keys),
        "unified_commands": len(command_keys),
        "unified_python_snippets": len(python_keys),
        "unified_dynamic_ids": len(dynamic_ids),
        "unified_internal_links": checked_links,
        "preserved_legacy_anchors": len(ids),
    }


def verify_links(root, site, inventory, allowed):
    docs = {
        relative: Document((site / relative).read_text(encoding="utf-8-sig"), relative)
        for relative in inventory if relative.endswith(".html")
    }
    dynamic_anchors, unified_counts = verify_unified_lecture(root, site, allowed, docs)
    links = 0
    for relative, document in docs.items():
        for attrs in document.scripts:
            require(attrs.get("type", "").lower() != "module", f"file://에서 읽을 수 없는 module script: {relative}")
        for tag, attribute, value in document.links:
            parsed = urlsplit(value)
            if parsed.scheme or parsed.netloc:
                require(tag == "a" and attribute == "href" and parsed.scheme in ("http", "https") and bool(parsed.netloc),
                        f"외부 실행 자산/위험한 URL: {relative}: {value}")
                continue
            target, anchor = resolve_link(site, relative, value)
            if anchor and target.endswith(".html"):
                # Enterprise routes retain their separate behavioral verification.
                # Unified anchors are admitted only after their data, renderer and redirect checks.
                route = (target in {"enterprise.html", "19_이전실습페이지.html"} and anchor in STEP_ROUTES) or anchor in dynamic_anchors.get(target, set())
                require(route or (target in docs and anchor in docs[target].ids),
                        f"없는 HTML 앵커: {relative}: {value}")
            links += 1
    for relative in inventory:
        if relative.endswith(".woff2"):
            font = (site / relative).read_bytes()
            require(48 <= len(font) <= 6000000 and font[:4] == b"wOF2" and int.from_bytes(font[8:12], "big") == len(font), f"웹폰트 WOFF2 헤더 오류: {relative}")
        if not relative.endswith(".css"):
            continue
        text = (site / relative).read_text(encoding="utf-8")
        require(not re.search(r"@import\b", text, re.I), f"CSS 외부 import 사용 불가: {relative}")
        for match in re.finditer(r"url\(\s*(['\"]?)(.*?)\1\s*\)", text, re.I):
            value = match.group(2)
            if value.startswith("data:"):
                # Fixed procedural paper texture: SVG filter/rect only, no script,
                # image link or external resource. Any changed URI needs review.
                if (relative == "materials/12_시연/00_강의안내/19_강의브리핑/css/reckit.css"
                        and value.startswith("data:image/svg+xml;utf8,")
                        and hashlib.sha256(value.encode("utf-8")).hexdigest()
                        == "99c72086990a147c95a073db96f5aaa01322b40df120818cf56c75a9ad541e30"):
                    links += 1
                    continue
                # Astryx's bundled fallback fonts remain usable offline. Permit only
                # bounded, structurally valid WOFF2 data in this verified asset.
                prefix = "data:font/woff2;base64,"
                require(relative in {"23_스크롤앱.css", "materials/11_시연강의/08_디자인/07_AstryxUI.css"} and value.startswith(prefix),
                        f"허용되지 않는 내장 CSS 자산: {relative}")
                encoded = value[len(prefix):]
                require(len(encoded) <= 350000, f"내장 글꼴 크기 초과: {relative}")
                try:
                    font = base64.b64decode(encoded, validate=True)
                except ValueError as error:
                    raise ValidationError(f"내장 글꼴 base64 오류: {relative}") from error
                require(len(font) >= 48 and font[:4] == b"wOF2" and
                        int.from_bytes(font[8:12], "big") == len(font),
                        f"내장 글꼴 WOFF2 헤더 오류: {relative}")
            else:
                resolve_link(site, relative, value)
            links += 1
    return {"html_files": len(docs), "local_links": links, **unified_counts}


# Unmodified GSAP 3.15.0 files retain the upstream author's public license notice.
# Pin each complete file: edited vendor code and every other contact still fail.
PUBLIC_GSAP_LICENSE_HASHES = {
    "CustomBounce.min.js": "e6c138934bbf4c25a0bfdba616aa6114da2641f86c9ee1fffdbf6b6f57ff0608",
    "CustomEase.min.js": "466e426a5c60c21c94b15a30a3dffacac9bb39ce8f4e07d071d7d4bb1be43390",
    "CustomWiggle.min.js": "606fa03b6e37dbf4d12c3237a1967c3ed9a016bbd1ac600bbe6621673c7935d6",
    "DrawSVGPlugin.min.js": "beb19529f54c1212f1f5117d027be01afda2f363a4926d32aa979bc11140edc1",
    "MorphSVGPlugin.min.js": "19c891a412240d8521b13330813d9b551ea5b0f707907c365ffecaf1dfa0f5cf",
    "MotionPathPlugin.min.js": "ace44a07c6c179f5347d9b46a152d468e4c9f272ee0d68bf0354e00d60000693",
    "ScrambleTextPlugin.min.js": "a2cfaa7223231459dfde37e9385413ee6df065f18121e946ffdde694f8b11f01",
    "TextPlugin.min.js": "a24984fa1a33517b4c54c8b25b0bfd7aaf3df9fa7edba661e3bd496a671a2429",
    "gsap.min.js": "92bb9a96476f983d212a2bc4f54c889039c1696dd4461d40a736860938570fbb",
}


def privacy_scan_text(site, relative, content):
    source = relative.removeprefix("materials/")
    if relative.startswith("reading/") and relative.endswith(".html"):
        source = relative[len("reading/"):-len(".html")]
    prefix = "12_시연/00_강의안내/19_강의브리핑/vendor/gsap/"
    if source.startswith(prefix):
        filename = source[len(prefix):]
        expected = PUBLIC_GSAP_LICENSE_HASHES.get(filename)
        original = site / "materials" / source
        if expected and original.is_file() and sha256(original) == expected:
            # Only this original @author notice; no general email/domain exception.
            return content.replace("@author: Jack Doyle, jack@greensock.com", "@author: Jack Doyle", 1)
    return content


def verify_public_text(site, inventory):
    patterns = {
        "연락처 이메일": re.compile(r"(?<![\w.+-])[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}(?![\w.-])"),
        "휴대전화 연락처": re.compile(r"(?<![\w.])(?:\+82[-. ]?1[016789]|01[016789])[-. ]?\d{3,4}[-. ]?\d{4}(?![\w.])"),
        "차량번호": re.compile(r"(?<!\d)\d{2,3}[가-힣]\d{4}(?!\d)"),
        "GitHub 인증 토큰": re.compile(r"(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]{12,}"),
        "Supabase 비공개 키": re.compile(r"sb_secret_[A-Za-z0-9_-]{16,}"),
        "비공개 키": re.compile(r"-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----"),
    }
    scanned = 0
    for relative in inventory:
        if Path(relative).suffix.lower() not in {".html", ".md", ".js", ".mjs", ".json", ".csv", ".r", ".py", ".txt", ".sql", ".css", ".svg", ".pptx", ".docx", ".hwpx", ".xlsx"}:
            continue
        if Path(relative).suffix.lower() in {".pptx", ".docx", ".hwpx", ".xlsx"}:
            with zipfile.ZipFile(site / relative) as package:
                content = "\n".join(package.read(name).decode("utf-8") for name in package.namelist() if name.endswith((".xml", ".rels")))
        else:
            content = (site / relative).read_text(encoding="utf-8-sig")
        scan_content = privacy_scan_text(site, relative, content)
        for label, pattern in patterns.items():
            require(not pattern.search(scan_content), f"공개 배포에서 제외할 {label} 발견: {relative}")
        scanned += 1
    return scanned


def expected_public_html(original, source, allowed):
    assets = {value: key for key, value in ASSETS.items()}
    def replace(match):
        start, delimiter, href = match.groups()
        value = urlsplit(html.unescape(href))
        if value.scheme or value.netloc or value.path.startswith("/") or "\\" in value.path:
            return match.group(0)
        target = posixpath.normpath(posixpath.join(posixpath.dirname(source), unquote(value.path))) if value.path else source
        if target in assets:
            target = assets[target]
        elif target in allowed and target.endswith(".md"):
            target = "reading/" + target + ".html"
        else:
            return match.group(0)
        relative = posixpath.relpath(target, posixpath.dirname("materials/" + source))
        result = "/".join(quote(part, safe="") for part in relative.split("/"))
        result += ("?" + value.query if value.query else "") + ("#" + value.fragment if value.fragment else "")
        return start + delimiter + html.escape(result, quote=True) + delimiter
    return re.sub(r'''(<a\b[^>]*?\bhref\s*=\s*)(["'])(.*?)\2''', replace, original.decode("utf-8-sig"), flags=re.I).encode("utf-8")


def verify_copyable_sources(root, site, allowed):
    blocks = 0
    source_readers = 0
    for source in sorted(allowed):
        if Path(source).suffix.lower() not in SOURCE_SUFFIXES | {".md"}:
            continue
        relative = "reading/" + source + ".html"
        document = Document((site / relative).read_text(encoding="utf-8"), relative)
        require(len(document.copy_targets) == len(set(document.copy_targets)), f"코드 복사 대상 중복: {source}")
        require(set(document.copy_targets) == set(document.code_elements), f"복사할 수 없는 코드 블록: {source}")
        require("copy-status" in document.ids, f"복사 결과 알림 없음: {source}")
        require(len(document.scripts) == 1 and unquote(document.scripts[0].get("src", "")).endswith("10_문서복사.js"),
                f"문서 복사 스크립트 누락/변경: {source}")
        blocks += len(document.copy_targets)
        if Path(source).suffix.lower() in SOURCE_SUFFIXES:
            require(document.code_elements == {"code-1": source_file(root, source).read_text(encoding="utf-8-sig")},
                    f"원본과 복사 코드가 다릅니다: {source}")
            source_readers += 1
    return {"copyable_code_blocks": blocks, "byte_text_source_readers": source_readers}


def expected_ax_entry(text, origin, allowed):
    assets = {value: key for key, value in ASSETS.items()}
    def rewrite(match):
        start, delimiter, value = match.groups()
        parsed = urlsplit(html.unescape(value))
        if parsed.scheme or parsed.netloc or not parsed.path:
            return match.group(0)
        target = posixpath.normpath(posixpath.join(posixpath.dirname(origin), unquote(parsed.path)))
        require(target in assets or target in allowed, "AX 첫 화면의 미공개 참조: " + target)
        public = assets[target] if target in assets else "reading/" + target + ".html" if target.endswith(".md") else "materials/" + target
        result = "/".join(quote(part, safe="") for part in public.split("/"))
        result += ("?" + parsed.query if parsed.query else "") + ("#" + parsed.fragment if parsed.fragment else "")
        return start + delimiter + html.escape(result, quote=True) + delimiter
    return re.sub(r"""((?:href|src)\s*=\s*)(["'])(.*?)\2""", rewrite, text, flags=re.I)


def verify_ax_demo(root, site, allowed):
    path = "12_시연/00_강의안내/01_시연흐름.json"
    flow = read_json(source_file(root, path))
    stages = flow.get("stages", [])
    ids = ["start", "research", "needs", "design", "content", "operations", "evaluation", "report"]
    require([item.get("id") for item in stages] == ids, "AX 00~07 순서 오류")
    require([item.get("number") for item in stages] == [f"{i:02d}" for i in range(8)], "AX 강의 번호 오류")
    require(flow.get("course_id") == COURSE_ID, "AX 과정 ID 오류")
    require(flow.get("workshop", {}).get("minutes") == 150 and sum(s.get("minutes", 0) for s in stages) == 140 and flow.get("break") == {"minutes": 10, "afterStage": "content"}, "AX 140분+휴식10분 계약 오류")
    wrapper = source_file(root, "12_시연/00_강의안내/07_시연흐름.js").read_text()
    match = re.search(r"window\.AX_DEMO_FLOW\s*=\s*(\{.*\})\s*;", wrapper, re.S)
    require(bool(match) and json.loads(match.group(1)) == flow, "AX JSON과 file://용 JS가 다릅니다. 11_흐름JS_갱신.py를 실행하세요.")
    checked = 0
    capture_paths = set()
    names = {}
    friendly_names = read_json(root / "07_제작관리/33_자료명칭.json")
    for stage in stages:
        for key in ("inputs", "results", "nextFiles"):
            for item in stage.get(key, []):
                name = item.get("filename", "")
                path = item["path"]
                actual_name = Path(path).name
                expected_label = Path(friendly_names.get(actual_name, actual_name)).stem.replace("_가상", "_")
                require(name == actual_name and item.get("label") == expected_label,
                        "시연 자료 표시명·실제 다운로드명 오류: " + path)
                require(names.setdefault(path, name) == name, "같은 자료에 다른 이름 사용: " + path)
        refs = [stage.get("guide"), stage.get("reproduce"), stage.get("prompt", {}).get("path")]
        refs += [item if isinstance(item, str) else item.get("path") for key in ("inputs", "results", "nextFiles") for item in stage.get(key, [])]
        screenshots = stage.get("screenshots", [])
        require(bool(screenshots), "단계별 실제 조작 화면이 없습니다: " + stage["id"])
        for shot in screenshots:
            path = shot["path"]
            require(safe_relative(path) and path in allowed and path.endswith(".png"),
                    "실제 조작 화면이 공개 PNG 경로가 아닙니다: " + path)
            require(path not in capture_paths and bool(shot["alt"] and shot["caption"]),
                    "조작 화면 또는 설명이 누락·중복되었습니다: " + path)
            pixels = source_file(root, path).read_bytes()
            require(pixels[:8] == b"\x89PNG\r\n\x1a\n" and pixels[12:16] == b"IHDR" and
                    (int.from_bytes(pixels[16:20], "big"), int.from_bytes(pixels[20:24], "big")) ==
                    (shot["width"], shot["height"]), "조작 화면 크기 오류: " + path)
            capture_paths.add(path)
            refs.append(path)
        for ref in filter(None, refs):
            require(safe_relative(ref) and ref in allowed, "AX 단계의 미공개 자료: " + str(ref))
            require((site / "materials" / ref).is_file(), "AX 단계 자료 복사 누락: " + str(ref))
            checked += 1
        prompt = stage.get("prompt", {})
        if stage["id"] != "start":
            require(bool(prompt.get("text")), "AX 요청문 전문 누락: " + stage["id"])
            original = source_file(root, prompt["path"]).read_text()
            require(prompt["text"].strip() in original, "AX 요청문이 실제 파일과 다릅니다: " + stage["id"])
            fence = re.escape(chr(96) * 3)
            blocks = [body.strip() for marker, body in re.findall(r"(?ms)^(" + fence + r"|~~~)text[^\n]*\n(.*?)^\1[ \t]*$", original)]
            if blocks:
                parts = prompt.get("sections", [])
                require([part.get("text", "").strip() for part in parts] == blocks, "AX 후속 요청문 누락/순서 오류: " + stage["id"])

        for default_path, samples in [(prompt["path"], prompt.get("sections", [])), (stage["reproduce"], stage.get("snippets", []))]:
            for sample in samples:
                path = sample.get("source", default_path)
                require(path in allowed, f"공개되지 않은 스니펫 원본: {path}")
                reader = "reading/" + path + ".html"
                rendered = Document((site / reader).read_text(), reader)
                source = source_file(root, path).read_text()
                value = sample["text"]
                if sample.get("kind") == "python":
                    require(path.endswith(".py") and value == source, f"Python 코드 전문과 원본 불일치: {path}")
                require(value in source and value in rendered.code_elements.values(),
                        "시연 복사 내용과 원문 불일치: " + path + " / " + sample["label"])

    html_path = "12_시연/04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html"
    document = Document(source_file(root, html_path).read_text(), html_path)
    require({"AX%02d" % i for i in range(1, 10)} <= document.ids, "AX 활동 9장 누락")
    require(not any(tag in {"script", "link", "img"} for tag, attribute, value in document.links), "AX 단일 활동 파일에 외부 필수 자산 있음")
    return {"ax_sections": len(stages), "ax_declared_file_links": checked, "ax_activity_scenes": 9,
            "ax_operation_screenshots": len(capture_paths)}


def verify_site(root, site):
    require(site.is_dir(), f"배포 폴더 없음: {site}; 먼저 빌드하거나 --build를 사용하세요.")
    site = site.resolve()
    require(site != root and not root.is_relative_to(site), "저장소 원본과 배포 폴더를 구분해야 합니다.")
    allowed = public_files(root)
    expected = set(ASSETS) | {MANIFEST, ".nojekyll"}
    expected |= {"materials/" + relative for relative in allowed}
    expected |= {"reading/" + relative + ".html" for relative in allowed if Path(relative).suffix.lower() in SOURCE_SUFFIXES | {".md"}}
    inventory = file_inventory(site)
    require(set(inventory) == expected,
            "배포 파일 범위 불일치: " + json.dumps({"missing": sorted(expected - set(inventory)),
                                                   "unexpected": sorted(set(inventory) - expected)}, ensure_ascii=False))
    text_count = verify_public_text(site, inventory)
    manifest = read_json(site / MANIFEST)
    require(manifest.get("version") == 1 and manifest.get("course_id") == COURSE_ID, "빌드 manifest version/course_id 오류")
    require(isinstance(manifest.get("source_revision"), str) and bool(manifest["source_revision"]), "빌드 원본 revision 누락")
    entries = manifest.get("files")
    require(isinstance(entries, list), "빌드 manifest.files는 배열이어야 합니다.")
    require(all(isinstance(entry, dict) for entry in entries), "빌드 manifest.files 항목 형식 오류")
    require(len(entries) == len({entry.get("path") for entry in entries}), "빌드 manifest 중복 경로")
    require({entry.get("path") for entry in entries} == expected - {MANIFEST}, "manifest가 실제 배포 파일 전체를 설명하지 않습니다.")
    byte_exact = 0
    transformed = 0
    for entry in entries:
        relative = entry["path"]
        require(entry.get("sha256") == inventory[relative], f"배포 해시 불일치: {relative}")
        if relative == ".nojekyll":
            require(entry.get("source") is None and entry.get("source_sha256") is None and entry.get("transforms") == ["generated"],
                    ".nojekyll 생성 출처 오류")
            continue
        if relative in ASSETS:
            source = ASSETS[relative]
            if source in RUNTIME_DIGESTS:
                require(inventory[relative] == RUNTIME_DIGESTS[source], f"Pyodide 버전 고정 해시 불일치: {relative}")
            transforms = ["ax_entry_navigation"] if relative == "index.html" else ["site_config", "brand_navigation"] if relative == "enterprise.html" else ["site_config", "legacy_navigation"] if relative == "19_이전실습페이지.html" else []
            if relative == "index.html":
                expected_index = expected_ax_entry(source_file(root, source).read_text(encoding="utf-8"), source, allowed)
                require((site / relative).read_text(encoding="utf-8") == expected_index, "AX 첫 화면의 명시한 경로 외 HTML 변경")
            if relative == "enterprise.html":
                expected_index = source_file(root, source).read_text(encoding="utf-8").replace('<!-- HRD_SITE_CONFIG -->', '<script>window.HRD_SITE_CONFIG=' + json.dumps({"mode":"web","resourceBase":"materials/","documentBase":"reading/"},ensure_ascii=False,separators=(",", ":")) + ';</script>').replace('href="../11_시연강의/08_디자인/01_교원테마.css"', 'href="materials/11_시연강의/08_디자인/01_교원테마.css"')
                require((site / relative).read_text(encoding="utf-8") == expected_index, "Enterprise 설정·브랜드 링크 외 HTML 변경")
        elif relative.startswith("materials/"):
            source = relative[len("materials/"):]
            transforms = ["public_text"] if source.endswith(".md") else []
            if source.endswith(".html"):
                original_html = source_file(root, source).read_bytes()
                expected_html = expected_public_html(original_html, source, allowed)
                transforms = ["public_navigation"] if expected_html != original_html else []
                require((site / relative).read_bytes() == expected_html, f"HTML 안내 링크 외 변경: {relative}")
        else:
            source = relative[len("reading/"):-len(".html")]
            transforms = ["public_text", "markdown_render"] if source.endswith(".md") else ["source_render"]
        require(entry.get("source") == source, f"배포 출처 경로 오류: {relative}")
        original = source_file(root, source)
        require(entry.get("source_sha256") == sha256(original), f"원본 해시 불일치: {relative}")
        require(entry.get("transforms") == transforms, f"명시되지 않은 변환: {relative}")
        if not transforms:
            require(inventory[relative] == sha256(original), f"그대로 제공해야 할 원자료 변경: {relative}")
            byte_exact += 1
        else:
            transformed += 1
    link_counts = verify_links(root, site, inventory, allowed)
    copy_counts = verify_copyable_sources(root, site, allowed)
    ax_counts = verify_ax_demo(root, site, allowed)
    return {"result": "PASS", "public_source_files": len(allowed), "artifact_files": len(inventory),
            "byte_exact_sources": byte_exact, "declared_transforms": transformed,
            "public_text_files_checked": text_count, **link_counts, **copy_counts, **ax_counts}


def source_snapshot(root):
    result = {}
    for current, directories, names in os.walk(root, followlinks=False):
        directories[:] = [name for name in directories if name not in SKIP_SOURCE_DIRS]
        for name in names:
            file = Path(current) / name
            if file.is_file() and not file.is_symlink():
                result[file.relative_to(root).as_posix()] = sha256(file)
    return result


def build_twice(root):
    before = source_snapshot(root)
    with tempfile.TemporaryDirectory(prefix="hrd-pages-verify-") as temporary:
        destinations = [Path(temporary) / "first", Path(temporary) / "second"]
        results = []
        for destination in destinations:
            command = [sys.executable, str(root / BUILDER), "--output-dir", str(destination)]
            completed = subprocess.run(command, cwd=root, capture_output=True, text=True, timeout=90)
            require(completed.returncode == 0, "공개 빌드 실패:\n" + completed.stdout + completed.stderr)
            results.append(verify_site(root, destination))
        require(file_inventory(destinations[0]) == file_inventory(destinations[1]), "같은 원본에서 두 번 빌드한 결과가 다릅니다.")
        after = source_snapshot(root)
        changed = sorted(name for name in before.keys() | after.keys() if before.get(name) != after.get(name))
        require(not changed, "빌드가 원본을 바꿨습니다: " + ", ".join(changed))
        return {**results[0], "deterministic_builds": 2, "unchanged_source_files": len(before)}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("root", nargs="?", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--site-dir", type=Path, help="이미 빌드한 폴더. 기본값: 저장소/_site")
    parser.add_argument("--build", action="store_true", help="두 임시 폴더에 빌드하고 결정성·원본 불변을 확인")
    args = parser.parse_args()
    if args.build and args.site_dir is not None:
        parser.error("--build와 --site-dir는 함께 사용하지 않습니다.")
    root = args.root.resolve()
    try:
        if args.build:
            result = build_twice(root)
        else:
            site = args.site_dir if args.site_dir is not None else root / "_site"
            result = verify_site(root, site.resolve())
        print(json.dumps(result, ensure_ascii=False, sort_keys=True))
        print("미검증: 실제 Pages 게시 상태, 브라우저 DOM 클릭·다운로드·file:// 저장 정책·화면 배치. 가이드 기능 검증은 09_실습가이드/07_가이드기능_검증.mjs를 별도로 실행하세요.")
    except (ValidationError, OSError, ValueError, subprocess.TimeoutExpired) as error:
        print("FAIL " + str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
