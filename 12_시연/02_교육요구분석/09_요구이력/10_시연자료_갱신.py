#!/usr/bin/env python3
"""요구 이력을 JSON에 저장·조회하고 오프라인 시연 자료를 갱신합니다."""

import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory


HERE = Path(__file__).resolve().parent
SAMPLE = "05_요구이력_예시.json"
FOLLOWUP = "07_요구이력_후속예시.json"
RECORD = "09_요구이력_조회기록.json"
STORE = "13_요구이력_누적예시.json"
SCRIPT = HERE / "06_요구이력_누적.py"
SOURCES = [
    {"type": "Word", "name": "운영지원팀 교육 요청서", "path": "02_실습파일/01_운영지원팀_교육요청서.docx"},
    {"type": "한글 문서 · HWPX", "name": "팀장 면담 기록", "path": "02_실습파일/02_팀장_면담기록.hwpx"},
    {"type": "Excel", "name": "설문과 월간 보고 업무기록", "path": "../06_요구분석실습/01_설문과업무기록.xlsx"},
    {"type": "PowerPoint", "name": "팀장 교육 의뢰", "path": "../06_요구분석실습/02_교육의뢰.pptx"},
    {"type": "PDF", "name": "팀장 면담 발췌", "path": "../06_요구분석실습/03_면담발췌.pdf"},
    {"type": "이미지 · PNG", "name": "기준 파일의 접근 승인 화면", "path": "../06_요구분석실습/04_접근승인화면.png"},
]


def read_json(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


def run_command(history_file, *args, succeeds=True):
    completed = subprocess.run(
        [sys.executable, str(SCRIPT), *map(str, args), "--file", str(history_file), "--json"],
        cwd=HERE, check=succeeds, capture_output=True, text=True, encoding="utf-8",
        env={**os.environ, "PYTHONUTF8": "1"},
    )
    return json.loads(completed.stdout) if succeeds else completed.returncode


def verify_demo(first, followup):
    with TemporaryDirectory(prefix="hrd-needs-history-") as directory:
        target = Path(directory)
        history_file = target / "요구이력.json"
        saved = run_command(history_file, "import", SAMPLE)
        before = run_command(history_file, "list")
        first_bytes = history_file.read_bytes()
        duplicate = run_command(history_file, "import", SAMPLE)
        assert history_file.read_bytes() == first_bytes
        revised = run_command(history_file, "import", FOLLOWUP)
        history = run_command(history_file, "history", "REQ-04")
        current = run_command(history_file, "list")

        complete = history_file.read_bytes()
        store = json.loads(complete)
        assert store == {"schema_version": 1, "batches": [first, followup]}
        assert saved["added"] == len(first["requirements"]) == len(before)
        assert duplicate == {"batch_id": first["batch_id"], "added": 0, "duplicate": True}
        assert revised["added"] == len(followup["requirements"]) == 1
        assert [row["batch_id"] for row in history] == [first["batch_id"], followup["batch_id"]]
        assert [row["status"] for row in history] == ["unverified", "proposed"]
        assert [row["id"] for row in current] == [row["id"] for row in before]
        assert next(row for row in current if row["id"] == "REQ-04") == history[-1]

        conflicting = {**followup, "batch_id": first["batch_id"]}
        path = target / "충돌.json"
        path.write_text(json.dumps(conflicting, ensure_ascii=False), encoding="utf-8")
        assert run_command(history_file, "import", path, succeeds=False) == 1
        invalid = {**followup, "batch_id": "invalid", "requirements": [*followup["requirements"], {"id": "REQ-99"}]}
        path.write_text(json.dumps(invalid, ensure_ascii=False), encoding="utf-8")
        assert run_command(history_file, "import", path, succeeds=False) == 1
        assert history_file.read_bytes() == complete
        broken = target / "잘못된_누적파일.json"
        broken.write_text('{"batches":null,"schema_version":1}', encoding="utf-8")
        invalid_bytes = broken.read_bytes()
        assert run_command(broken, "import", SAMPLE, succeeds=False) == 1
        assert broken.read_bytes() == invalid_bytes
        path.write_text('{"batch_id":"review-002","batch_id":"invalid","requirements":[],"schema_version":1}', encoding="utf-8")
        assert run_command(history_file, "import", path, succeeds=False) == 1
        assert history_file.read_bytes() == complete
        assert run_command(history_file, "list") == current
        assert run_command(history_file, "history", "REQ-04") == history
    return {"first_import": saved, "repeat_import": duplicate, "followup_import": revised,
            "current": current, "history": history}, store


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="실행 결과가 제공된 자료와 맞는지 확인")
    args = parser.parse_args()
    prompt_document = (HERE / "03_요구이력_시스템지시문.md").read_text(encoding="utf-8")
    prompt = re.search(r"~~~text\n(.+?)\n~~~", prompt_document, re.S)[1]
    first, followup = read_json(SAMPLE), read_json(FOLLOWUP)
    sources = {Path(source["path"]).name for source in SOURCES}
    assert all((HERE / source["path"]).is_file() for source in SOURCES)
    assert sources == {item["file"] for entry in first["requirements"] for item in entry["evidence"]}
    result, store = verify_demo(first, followup)
    outputs = {
        RECORD: json.dumps(result, ensure_ascii=False, indent=2) + "\n",
        STORE: json.dumps(store, ensure_ascii=False, indent=2) + "\n",
        "11_요구이력_시연자료.js": "window.REQUIREMENT_DEMO = " + json.dumps(
            {"sources": SOURCES, "prompt": prompt, "first": first, "followup": followup, "result": result},
            ensure_ascii=False, indent=2,
        ) + ";\n",
    }
    for name, value in outputs.items():
        path = HERE / name
        if args.check:
            if not path.exists() or path.read_text(encoding="utf-8") != value:
                parser.exit(1, f"{name}을 다시 생성하세요.\n")
        else:
            path.write_text(value, encoding="utf-8", newline="\n")
    print("원자료 6개 연결, 두 차례 저장, 재입력, 최신 목록·이력 조회, 오류 입력 거부 확인")


if __name__ == "__main__":
    main()
