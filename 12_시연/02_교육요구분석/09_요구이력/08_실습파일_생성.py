#!/usr/bin/env python3
"""Generate and check the two new editable training-needs sample documents.

Build dependencies: python-docx==1.2.0 and python-hwpx==3.2.0.
"""

import argparse
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile

from docx import Document
from docx.oxml.ns import qn
from docx.shared import Mm, Pt
from hwpx import HwpxDocument

ASSETS = Path(__file__).resolve().parent / "02_실습파일"
CONTEXT = "교육 실습용 · 운영지원팀 · 2027-07-27"
FONT_NAME = "맑은 고딕"

WORD = "01_운영지원팀_교육요청서.docx"
HWPX = "02_팀장_면담기록.hwpx"
WORD_QUOTE = "팀마다 실적 파일의 열 이름과 단위가 달라 보고 담당자가 수치를 다시 맞춥니다."
REWORK_QUOTE = "재작업 6시간은 총 44시간에 포함됩니다."
HWPX_QUOTE = "공유 폴더가 열리지 않아 자료 담당자의 확인을 기다린 적이 있습니다."


def make_word():
    document = Document()
    section = document.sections[0]
    section.page_width, section.page_height = Mm(210), Mm(297)
    section.left_margin = section.right_margin = Mm(24)
    for name, size in (("Title", 20), ("Heading 1", 15), ("Normal", 11)):
        style = document.styles[name]
        style.font.name = FONT_NAME
        style.font.size = Pt(size)
        style.element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), FONT_NAME)
    document.core_properties.title = "운영지원팀 교육 요청서"
    document.core_properties.author = "HRD 워크숍"
    document.add_heading("운영지원팀 교육 요청서", level=0)
    document.add_paragraph(CONTEXT)
    document.add_paragraph("요청 대상은 월간 실적 보고를 맡는 운영지원팀의 팀장입니다.")
    document.add_heading("현재 업무에서 겪는 문제", level=1)
    document.add_paragraph(WORD_QUOTE)
    document.add_heading("업무 시간 집계", level=1)
    document.add_paragraph(REWORK_QUOTE)
    document.add_heading("교육에서 연습할 일", level=1)
    document.add_paragraph("팀장이 취합·초안 작성·검토 중 먼저 시험할 일을 고르고, 그 이유를 업무기록으로 설명합니다.")
    document.add_paragraph("부서별 파일의 공통 항목과 단위를 먼저 정하고, 자료를 쓸 수 있는 팀과 담당자를 확인합니다.")
    document.save(ASSETS / WORD)


def make_hwpx():
    with HwpxDocument.new() as document:
        for paragraph in (
            "운영지원팀장 면담 기록", CONTEXT, "질문. 실적 자료를 취합할 때 어디에서 일이 멈춥니까?",
            HWPX_QUOTE, "확인할 점. 다음 보고 주기에 승인과 실제 파일 열기가 모두 가능한지 확인합니다.",
        ):
            document.add_paragraph(paragraph)
        document.save_to_path(ASSETS / HWPX)


def verify():
    for name in (WORD, HWPX):
        with ZipFile(ASSETS / name) as container:
            assert container.testzip() is None
    paragraphs = Document(ASSETS / WORD).paragraphs
    assert paragraphs[4].text == WORD_QUOTE and paragraphs[6].text == REWORK_QUOTE
    with ZipFile(ASSETS / HWPX) as container:
        mime = container.infolist()[0]
        assert mime.filename == "mimetype" and mime.compress_type == ZIP_STORED
        assert container.read(mime) == b"application/hwp+zip"
    with HwpxDocument.open(ASSETS / HWPX) as document:
        assert HWPX_QUOTE in document.export_text()
    print("Word and HWPX reopened. Document containers and quoted evidence verified.")


def main():
    arguments = argparse.ArgumentParser(description=__doc__)
    arguments.add_argument("--verify", action="store_true", help="Check the two existing sample documents.")
    options = arguments.parse_args()
    if not options.verify:
        ASSETS.mkdir(parents=True, exist_ok=True)
        make_word()
        make_hwpx()
    verify()


if __name__ == "__main__":
    main()
