#!/usr/bin/env python3
"""명시한 교육자료만 GitHub Pages 묶음으로 만든다. Python 3.9+ 표준 라이브러리.

python3 07_제작관리/12_Pages_빌드.py [--output-dir _site] [--source-revision SHA]
원본 파일을 수정하지 않는다. 기존 출력은 이 빌더의 manifest와 해시가 모두
일치하는 경우에만 교체한다. 수강생의 수정 파일과 제작관리 자료는 포함하지 않는다.
"""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import os
from pathlib import Path, PurePosixPath
import posixpath
import re
import shutil
import subprocess
import tempfile
from urllib.parse import quote, unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
FILE_NAMES = json.loads(Path(__file__).with_name("33_자료명칭.json").read_text(encoding="utf-8"))


def published_filename(origin):
    basename = PurePosixPath(origin).name
    return FILE_NAMES.get(basename, basename) if origin.startswith(("11_시연강의/", "12_시연/")) else basename
GUIDE = "09_실습가이드"
COURSE_ID = "과정01"
PREVIOUS_AX_COURSE_ID = "SYN_AX_PRODUCTIVITY_2027_01"
ENTERPRISE_COURSE_ID = "SYN_COURSE_AI_LEADER_2027_01"
LEGACY_COURSE_ID = "SYN_COURSE_AI_LEADER_2026_01"
MANIFEST = "00_build-manifest.json"
PUBLIC_DIRS = {"01_요구분석", "02_설계", "03_개발", "04_운영", "05_평가", "06_공통자료", "10_시나리오실습", "11_시연강의", "12_시연"}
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
KINDS = {"markdown", "csv", "html", "javascript", "code", "json", "text", "pdf", "image", "font", "presentation", "document", "spreadsheet", "audio"}
ASSETS = {
    "index.html": "12_시연/00_강의안내/02_시연따라보기.html",
    "enterprise.html": f"{GUIDE}/01_실습페이지.html",
    "16_시나리오콘텐츠.js": f"{GUIDE}/16_시나리오콘텐츠.js",
    "17_시나리오진행.js": f"{GUIDE}/17_시나리오진행.js",
    "18_시나리오화면.css": f"{GUIDE}/18_시나리오화면.css",
    "22_스크롤앱.js": f"{GUIDE}/22_스크롤앱.js",
    "23_스크롤앱.css": f"{GUIDE}/23_스크롤앱.css",
    "24_오픈소스_고지.txt": f"{GUIDE}/24_오픈소스_고지.txt",
    "19_이전실습페이지.html": f"{GUIDE}/19_이전실습페이지.html",
    "02_화면.css": f"{GUIDE}/02_화면.css",
    "03_실습진행.js": f"{GUIDE}/03_실습진행.js",
    "04_단계콘텐츠.js": f"{GUIDE}/04_단계콘텐츠.js",
    "10_문서복사.js": f"{GUIDE}/10_문서복사.js",
    "12_설명용이미지/01_PowerShell_실행.png": f"{GUIDE}/12_설명용이미지/01_PowerShell_실행.png",
    "12_설명용이미지/03_VSCode_터미널선택.png": f"{GUIDE}/12_설명용이미지/03_VSCode_터미널선택.png",
    "12_설명용이미지/04_VSCode_터미널목록.png": f"{GUIDE}/12_설명용이미지/04_VSCode_터미널목록.png",
    "15_화면출처.json": f"{GUIDE}/15_화면출처.json",
}
PYODIDE = json.loads(Path(__file__).with_name("31_Pyodide_배포자산.json").read_text(encoding="utf-8"))
RUNTIME_DIGESTS = {f"{PYODIDE['directory']}/{name}": digest for name, digest in PYODIDE["sha256"].items()}
ASSETS.update({"materials/" + source: source for source in RUNTIME_DIGESTS})
SITE_CONFIG = {"mode": "web", "resourceBase": "materials/", "documentBase": "reading/"}
MARKER = "<!-- HRD_SITE_CONFIG -->"
LINK = re.compile(r"(?<!!)\[([^\]\n]+)\]\(([^)\n]+)\)")
IMAGE = re.compile(r"!\[([^\]\n]*)\]\(([^)\n]+)\)")



def digest(value):
    return hashlib.sha256(value).hexdigest()


def safe_path(relative):
    if not isinstance(relative, str) or not relative or any(c in relative for c in "\\\x00\r\n?#:%"):
        raise ValueError(f"잘못된 상대 경로: {relative!r}")
    path = PurePosixPath(relative)
    if path.is_absolute() or any(part in ("", ".", "..") or part.startswith(".") for part in relative.split("/")):
        raise ValueError(f"허용되지 않는 경로: {relative}")
    candidate = ROOT / relative
    if not candidate.resolve().is_relative_to(ROOT) or not candidate.is_file():
        raise ValueError(f"저장소 안의 일반 파일이 아닙니다: {relative}")
    for parent in (candidate, *candidate.parents):
        if parent == ROOT:
            break
        if parent.is_symlink():
            raise ValueError(f"심볼릭 링크는 공개할 수 없습니다: {relative}")
    return candidate


def load_allowlist():
    data = json.loads((ROOT / GUIDE / "06_공개자료_목록.json").read_text(encoding="utf-8"))
    if data.get("version") != 1 or not isinstance(data.get("files"), list) or not data["files"]:
        raise ValueError("공개 자료 목록 형식이 올바르지 않습니다.")
    paths = []
    for item in data["files"]:
        relative = item.get("path")
        safe_path(relative)
        if (PurePosixPath(relative).parts[0] not in PUBLIC_DIRS and relative not in PUBLIC_SUPPORT) or item.get("kind") not in KINDS:
            raise ValueError(f"검토된 교육자료·환경설정 이외의 공개 항목: {relative}")
        paths.append(relative)
    if len(paths) != len(set(paths)):
        raise ValueError("공개 자료 목록에 중복이 있습니다.")
    return set(paths)


def link_target(origin, value, allowed):
    parsed = urlsplit(html.unescape(value))
    if parsed.scheme or parsed.netloc:
        return ("external", value) if parsed.scheme in ("https", "http") and parsed.netloc else None
    if parsed.path.startswith("/") or "\\" in parsed.path:
        return None
    target = posixpath.normpath(posixpath.join(posixpath.dirname(origin), unquote(parsed.path))) if parsed.path else origin
    for destination, source in ASSETS.items():
        if target == source:
            return ("asset", destination)
    if target not in allowed:
        return None
    return ("internal", target)


def public_text(text, origin, allowed):
    text = re.sub(r"^\*\*실제 특강:\*\*[^\n]*", "**실습 운영:** 단계별 안내에 따라 가상 교육과정을 분석하고 각자의 판단을 기록한다.", text, flags=re.M)

    def public_link(match):
        label, href = match.groups()
        return match.group(0) if link_target(origin, href, allowed) else label

    text = LINK.sub(public_link, text)
    text = IMAGE.sub(lambda match: match.group(0) if link_target(origin, match.group(2), allowed) else match.group(1), text)
    # 검사 코드에도 실제 개인정보를 넣지 않는다. 실명·업무교류는 공개 전 별도 검토한다.
    patterns = (r"[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}",
                r"(?<![\w.])01[016789][- .]?\d{3,4}[- .]?\d{4}(?![\w.])",
                r"(?<!\d)\d{2,3}[가-힣]\d{4}(?!\d)")
    if any(re.search(pattern, text) for pattern in patterns):
        raise ValueError(f"공개 문서에서 연락처·차량번호 형식을 발견했습니다: {origin}")
    # A stand-alone case result keeps its provenance even when it is downloaded.
    is_case_result = "/04_완성자료/" in origin or "/06_분석결과/" in origin or "예시답안" in origin
    provenance = ("가상", "합성", "synthetic", "실습용 데이터", "실습 자료")
    if is_case_result and not any(word in text for word in provenance):
        heading, newline, rest = text.partition("\n")
        notice = "실습용 데이터" if origin.startswith("12_시연/") else "교육 실습용 가상 사례"
        return heading + newline + f"\n> {notice}\n\n" + rest.lstrip("\n")
    return text


def url_path(value):
    return "/".join(quote(part, safe="") for part in value.split("/"))


def public_html(text, origin, allowed):
    """원본 HTML의 안내·문서 링크만 공개 묶음의 실제 위치로 옮긴다."""
    destination = "materials/" + origin
    def replace(match):
        start, delimiter, href = match.groups()
        resolved = link_target(origin, href, allowed)
        if not resolved:
            return match.group(0)
        kind, target = resolved
        parsed = urlsplit(html.unescape(href))
        if kind == "asset":
            public_target = target
        elif kind == "internal" and target.endswith(".md"):
            public_target = "reading/" + target + ".html"
        else:
            return match.group(0)
        relative = url_path(posixpath.relpath(public_target, posixpath.dirname(destination)))
        if parsed.query:
            relative += "?" + parsed.query
        if parsed.fragment:
            relative += "#" + parsed.fragment
        return start + delimiter + html.escape(relative, quote=True) + delimiter
    return re.sub(r'''(<a\b[^>]*?\bhref\s*=\s*)(["'])(.*?)\2''', replace, text, flags=re.I)


def ax_entry(text, origin, allowed):
    assets = {value: key for key, value in ASSETS.items()}
    def rewrite(match):
        prefix, delimiter, value = match.groups()
        parsed = urlsplit(html.unescape(value))
        if parsed.scheme or parsed.netloc or not parsed.path:
            return match.group(0)
        target = posixpath.normpath(posixpath.join(posixpath.dirname(origin), unquote(parsed.path)))
        if target in assets:
            public = assets[target]
        elif target in allowed:
            public = "reading/" + target + ".html" if target.endswith(".md") else "materials/" + target
        else:
            raise ValueError("AX 첫 화면에서 공개되지 않은 자료 참조: " + target)
        href = url_path(public) + ("?" + parsed.query if parsed.query else "") + ("#" + parsed.fragment if parsed.fragment else "")
        return prefix + delimiter + html.escape(href, quote=True) + delimiter
    return re.sub(r"""((?:href|src)\s*=\s*)(["'])(.*?)\2""", rewrite, text, flags=re.I)


def inline(text, origin, destination, allowed):
    protected = []

    def hold(value):
        protected.append(value)
        return f"\x02{len(protected)-1}\x03"

    text = re.sub(r"`([^`]+)`", lambda m: hold("<code>" + html.escape(m.group(1)) + "</code>"), text)

    def picture(match):
        alt, href = match.groups()
        target = link_target(origin, href, allowed)
        if not target or target[0] != "asset" or not target[1].endswith(".png"):
            return html.escape(alt)
        url = url_path(posixpath.relpath(target[1], posixpath.dirname(destination)))
        return hold('<img class="document-image" src="' + html.escape(url, quote=True) + '" alt="' + html.escape(alt, quote=True) + '" loading="lazy">')

    text = IMAGE.sub(picture, text)

    def anchor(match):
        label, href = match.groups()
        target = link_target(origin, href, allowed)
        if not target:
            return html.escape(label)
        if target[0] == "external":
            url = target[1]
            extra = ' rel="noopener noreferrer"'
        elif target[0] == "asset":
            url = url_path(posixpath.relpath(target[1], posixpath.dirname(destination)))
            extra = ""
        else:
            source = target[1]
            readable_source = Path(source).suffix.lower() in SOURCE_SUFFIXES - {".html"}
            artifact = ("reading/" + source + ".html") if source.endswith(".md") or readable_source else ("materials/" + source)
            url = url_path(posixpath.relpath(artifact, posixpath.dirname(destination)))
            extra = ""
        return hold('<a href="' + html.escape(url, quote=True) + '"' + extra + ">" + html.escape(label) + "</a>")

    text = LINK.sub(anchor, text)
    text = html.escape(text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", text)
    for i in reversed(range(len(protected))):
        text = text.replace(f"\x02{i}\x03", protected[i])
    return text


def code_block(code, language, number):
    target = f"code-{number}"
    label = {"powershell": "Windows PowerShell", "bash": "Bash", "sh": "셸 터미널", "text": "입력할 내용", "python": "Python",
             "javascript": "JavaScript", "r": "R", "html": "HTML", "json": "JSON"}.get(language.lower(), language or "코드")
    copy_label = "내용 복사" if language == "text" else "명령 복사" if language in {"bash","sh","powershell","cmd"} else "코드 복사"
    return ('<section class="code-snippet"><div class="code-header"><span>' + html.escape(label)
            + '</span><button type="button" aria-label="' + html.escape(label, quote=True) + ' 코드 ' + str(number)
            + ' 복사" data-copy-code="' + target + '">' + copy_label + '</button></div><pre tabindex="0"><code id="'
            + target + '">' + html.escape(code) + '</code></pre></section>')


def render_markdown(text, origin, allowed):
    destination = "reading/" + origin + ".html"
    fmt = lambda value: inline(value, origin, destination, allowed)
    lines = text.splitlines()
    output = []
    blocks = 0
    use_filename_heading = origin.startswith(("11_시연강의/", "12_시연/")) and re.match(r"\d{2}_", published_filename(origin))
    first_heading = True
    i = 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        if line.strip() in {"<details>", "</details>"}:
            output.append(line.strip())
            i += 1
            continue
        summary = re.fullmatch(r"\s*<summary>(.*?)</summary>\s*", line)
        if summary:
            output.append("<summary>" + fmt(summary.group(1)) + "</summary>")
            i += 1
            continue
        fence = re.fullmatch(r"(\x60{3,}|~{3,})([^\s]*)[ \t]*", line)
        if fence:
            marker, language = fence.groups()
            closing = re.compile(re.escape(marker[0]) + "{"+str(len(marker))+",}" + r"[ \t]*")
            code = []
            i += 1
            while i < len(lines) and not closing.fullmatch(lines[i]):
                code.append(lines[i])
                i += 1
            blocks += 1
            output.append(code_block("\n".join(code), language, blocks))
            i += 1
            continue
        heading = re.match(r"^(#{1,6})\s+(.*)", line)
        if heading:
            level = len(heading.group(1))
            if level == 1 and first_heading and use_filename_heading:
                output.append("<h1>" + html.escape(Path(published_filename(origin)).stem) + "</h1>")
                first_heading = False
            else:
                output.append(f"<h{level}>" + fmt(heading.group(2)) + f"</h{level}>")
            i += 1
            continue
        if re.match(r"^\s*[-*_]{3,}\s*$", line):
            output.append("<hr>")
            i += 1
            continue
        if i+1 < len(lines) and "|" in line and re.match(r"^\s*\|?\s*:?-{3,}", lines[i+1]):
            cells = lambda value: [cell.strip() for cell in value.strip().strip("|").split("|")]
            output.append('<div class="table-wrap"><table><thead><tr>' + "".join("<th>" + fmt(c) + "</th>" for c in cells(line)) + "</tr></thead><tbody>")
            i += 2
            while i < len(lines) and "|" in lines[i] and lines[i].strip():
                output.append("<tr>" + "".join("<td>" + fmt(c) + "</td>" for c in cells(lines[i])) + "</tr>")
                i += 1
            output.append("</tbody></table></div>")
            continue
        item = re.match(r"^\s*(?:[-*]|\d+[.)])\s+(.*)", line)
        if item:
            tag = "ol" if re.match(r"^\s*\d", line) else "ul"
            output.append("<" + tag + ">")
            while i < len(lines):
                match = re.match(r"^\s*(?:[-*]|\d+[.)])\s+(.*)", lines[i])
                if not match:
                    break
                value = match.group(1)
                value = re.sub(r"^\[ \]\s*", "□ ", value)
                value = re.sub(r"^\[[xX]\]\s*", "☑ ", value)
                output.append("<li>" + fmt(value) + "</li>")
                i += 1
            output.append("</" + tag + ">")
            continue
        if line.startswith(">"):
            quoted = []
            while i < len(lines) and lines[i].startswith(">"):
                quoted.append(fmt(lines[i].lstrip("> ")))
                i += 1
            output.append("<blockquote><p>" + "<br>".join(quoted) + "</p></blockquote>")
            continue
        paragraph = [line]
        i += 1
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#{1,6}\s|\x60{3,}|~{3,}|>|</?details>|<summary>|\s*[-*]\s|\s*\d+[.)]\s)", lines[i]):
            paragraph.append(lines[i])
            i += 1
        output.append("<p>" + fmt(" ".join(paragraph)) + "</p>")
    title_match = re.search(r"^#\s+(.*)", text, re.M)
    title = Path(published_filename(origin)).stem if use_filename_heading else (title_match.group(1) if title_match else Path(origin).stem)
    if use_filename_heading and first_heading:
        output.insert(0, "<h1>" + html.escape(title) + "</h1>")
    return render_document(title, "\n".join(output), origin, "Markdown 내려받기")


def render_source(text, origin):
    suffix = Path(origin).suffix.lower()
    language = {".py": "python", ".ps1": "powershell", ".js": "javascript", ".mjs": "javascript", ".r": "r"}.get(suffix, suffix.lstrip("."))
    filename = published_filename(origin)
    if origin.startswith("12_시연/"):
        filename = filename.replace("_가상", "_")
    body = '<h1>' + html.escape(filename) + '</h1>'
    body += code_block(text, language, 1)
    return render_document(filename, body, origin, "원본 파일 내려받기")


def render_document(title, body, origin, download_label):
    destination = "reading/" + origin + ".html"
    unified_origins = {"00_시작하기.md", "00_강의안내/12_Windows_시연안내.md", "00_강의안내/11_Windows_시연준비.ps1", "00_Start_Windows.cmd"}
    back_page = "index.html" if origin in unified_origins or origin.startswith(("11_시연강의/", "12_시연/")) else "enterprise.html"
    back = url_path(posixpath.relpath(back_page, posixpath.dirname(destination)))
    raw = url_path(posixpath.relpath("materials/" + origin, posixpath.dirname(destination)))
    copy_script = url_path(posixpath.relpath("10_문서복사.js", posixpath.dirname(destination)))
    brand_css = url_path(posixpath.relpath("materials/11_시연강의/08_디자인/01_교원테마.css", posixpath.dirname(destination)))
    return f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} · HRD AI 실습실</title>
<style>
:root{{color-scheme:light;font-family:"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#333333;background:#ffffff}}body{{margin:0;font-size:17px;line-height:1.8}}main{{max-width:900px;margin:32px auto;padding:30px 36px;background:white;border:1px solid #e5e5e5;border-radius:12px}}nav{{display:flex;flex-wrap:wrap;gap:18px;padding-bottom:20px;border-bottom:1px solid #e5e5e5;font-size:15px}}a{{color:#a43f00;text-underline-offset:4px}}h1{{font-size:30px;line-height:1.4}}h2{{font-size:24px;margin-top:42px}}h3{{font-size:20px;margin-top:30px}}code{{font-size:.88em;background:#f7f7f7;border-radius:4px;padding:2px 5px;overflow-wrap:anywhere}}pre{{background:#f7f7f7;color:#333333;padding:18px;overflow:auto;border-radius:8px;line-height:1.6}}pre code{{background:none;padding:0;color:inherit;white-space:pre;overflow-wrap:normal}}blockquote{{margin:20px 0;padding:4px 18px;border-left:3px solid #ff7200;background:#fafafa;font-size:15px}}.table-wrap{{overflow:auto;margin:20px 0}}table{{border-collapse:collapse;width:100%;font-size:15px}}th,td{{border:1px solid #e5e5e5;padding:10px 12px;text-align:left;vertical-align:top}}th{{background:#f7f7f7}}li{{margin:7px 0}}@media(max-width:650px){{main{{margin:0;padding:22px 18px;border:0;border-radius:0}}h1{{font-size:26px}}}}
.code-snippet{{margin:20px 0;border:1px solid #e5e5e5;border-radius:9px;overflow:hidden}}.code-header{{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:10px 14px;background:#f7f7f7;font-size:14px;font-weight:600}}.code-snippet pre{{margin:0;border-radius:0;max-height:70vh}}button{{font:inherit;color:#fff;background:#a43f00;border:1px solid #a43f00;border-radius:5px;padding:7px 12px;cursor:pointer}}button:focus-visible,a:focus-visible{{outline:3px solid #cb580b;outline-offset:3px}}.copy-status{{font-size:14px;color:#555555}}.copy-status:empty{{margin:0}}pre:focus-visible{{outline:3px solid #cb580b}}
.document-image{{display:block;max-width:100%;height:auto;border:1px solid #e5e5e5;border-radius:8px}}
</style><link rel="stylesheet" href="{brand_css}"></head><body><main><nav aria-label="자료 이동"><a href="{back}">실습 안내로 돌아가기</a><a href="{raw}" download="{html.escape(published_filename(origin), quote=True)}">{html.escape(download_label)}</a></nav>
<p class="copy-status" id="copy-status" role="status" aria-live="polite"></p>
{body}
</main><script src="{copy_script}"></script></body></html>'''


def revision():
    result = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True)
    return result.stdout.strip() if result.returncode == 0 else "unknown"


def verify_replaceable(directory):
    if not directory.exists():
        return
    if directory.is_symlink() or not directory.is_dir():
        raise ValueError("출력은 심볼릭 링크가 아닌 폴더여야 합니다.")
    if not any(directory.iterdir()):
        return
    manifest_path = directory / MANIFEST
    if not manifest_path.is_file():
        raise ValueError("기존 출력에 빌드 manifest가 없어 덮어쓰지 않았습니다. 빈 출력 폴더를 지정하세요.")
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    if data.get("course_id") not in {COURSE_ID, PREVIOUS_AX_COURSE_ID, ENTERPRISE_COURSE_ID, LEGACY_COURSE_ID} or data.get("version") != 1:
        raise ValueError("다른 프로젝트의 출력 폴더를 덮어쓸 수 없습니다.")
    actual = {file.relative_to(directory).as_posix(): digest(file.read_bytes()) for file in directory.rglob("*") if file.is_file()}
    expected = {item["path"]: item["sha256"] for item in data["files"]}
    actual.pop(MANIFEST, None)
    if any(file.is_symlink() for file in directory.rglob("*")) or actual != expected:
        raise ValueError("기존 출력의 파일이 수정/추가되어 보존했습니다. 새 출력 폴더를 지정하세요.")


def build(output, source_revision):
    allowed = load_allowlist()
    output = output.absolute()
    resolved = output.resolve()
    if resolved == ROOT or ROOT.is_relative_to(resolved) or (resolved.is_relative_to(ROOT) and resolved != ROOT / "_site"):
        raise ValueError("저장소 내부 출력은 _site만 허용합니다. 원본 폴더를 지정하지 마세요.")
    verify_replaceable(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="hrd-pages-build-", dir=output.parent) as temporary:
        stage = Path(temporary) / "site"
        stage.mkdir()
        records = []

        def emit(relative, content, source=None, transforms=None):
            target = stage / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            value = content.encode("utf-8") if isinstance(content, str) else content
            target.write_bytes(value)
            records.append({"path": relative, "sha256": digest(value), "source": source,
                            "source_sha256": digest(safe_path(source).read_bytes()) if source else None,
                            "transforms": transforms or []})

        for destination, source in ASSETS.items():
            value = safe_path(source).read_bytes()
            if source in RUNTIME_DIGESTS and digest(value) != RUNTIME_DIGESTS[source]:
                raise ValueError(f"Pyodide 배포 원본 해시 불일치: {source}")
            transforms = []
            if destination == "index.html":
                value = ax_entry(value.decode("utf-8"), source, allowed)
                transforms = ["ax_entry_navigation"]
            if destination in {"enterprise.html", "19_이전실습페이지.html"}:
                text = value.decode("utf-8")
                if text.count(MARKER) != 1:
                    raise ValueError("소스 HTML의 Pages 설정 marker는 정확히 하나여야 합니다.")
                value = text.replace(MARKER, "<script>window.HRD_SITE_CONFIG=" + json.dumps(SITE_CONFIG, ensure_ascii=False, separators=(",", ":")) + ";</script>")
                transforms = ["site_config"]
                if destination == "enterprise.html":
                    value = value.replace('href="../11_시연강의/08_디자인/01_교원테마.css"', 'href="materials/11_시연강의/08_디자인/01_교원테마.css"')
                    transforms.append("brand_navigation")
                if destination == "19_이전실습페이지.html":
                    value = value.replace('href="01_실습페이지.html"', 'href="enterprise.html"')
                    transforms.append("legacy_navigation")
            emit(destination, value, source, transforms)
        emit(".nojekyll", b"", transforms=["generated"])
        for source in sorted(allowed):
            original = safe_path(source).read_bytes()
            if source.endswith(".md"):
                text = public_text(original.decode("utf-8-sig"), source, allowed)
                emit("materials/" + source, text, source, ["public_text"])
                emit("reading/" + source + ".html", render_markdown(text, source, allowed), source, ["public_text", "markdown_render"])
            else:
                value = public_html(original.decode("utf-8-sig"), source, allowed).encode("utf-8") if source.endswith(".html") else original
                emit("materials/" + source, value, source, ["public_navigation"] if value != original else [])
                if Path(source).suffix.lower() in SOURCE_SUFFIXES:
                    emit("reading/" + source + ".html", render_source(original.decode("utf-8-sig"), source), source, ["source_render"])
        manifest = {"version": 1, "course_id": COURSE_ID, "enterprise_course_id": ENTERPRISE_COURSE_ID, "legacy_course_id": LEGACY_COURSE_ID, "source_revision": source_revision,
                    "files": sorted(records, key=lambda item: item["path"])}
        (stage / MANIFEST).write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        verify_replaceable(output)
        if output.exists():
            # Only a byte-verified, generated directory is replaced; source is never deleted.
            shutil.rmtree(output)
        os.replace(stage, output)
    return {"result": "PASS", "output": str(output), "public_source_files": len(allowed),
            "artifact_files": len(records)+1, "source_revision": source_revision}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--output-dir", type=Path, default=ROOT / "_site")
    parser.add_argument("--source-revision", default=None)
    args = parser.parse_args()
    try:
        print(json.dumps(build(args.output_dir, args.source_revision or revision()), ensure_ascii=False))
    except (OSError, ValueError, KeyError, TypeError) as error:
        parser.exit(1, "FAIL " + str(error) + "\n")


if __name__ == "__main__":
    main()
