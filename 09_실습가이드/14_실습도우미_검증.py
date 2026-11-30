#!/usr/bin/env python3
"""실습 도우미의 실제 CSV 읽기와 실패·보존 동작을 임시 사본에서 검사한다.

python3 09_실습가이드/14_실습도우미_검증.py
표준 라이브러리와 임시 폴더만 사용한다. Windows 설치·로그인·UI 검사가 아니다.
"""
from __future__ import annotations

import csv
import hashlib
import importlib.util
import io
from pathlib import Path
import shutil
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("hrd_helper", Path(__file__).with_name("13_실습도우미.py"))
helper = importlib.util.module_from_spec(spec)
spec.loader.exec_module(helper)


class HelperTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="hrd-helper-test-")
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        (self.root / ".git").mkdir()
        (self.root / "00_시작하기.md").write_text("검증용 임시 저장소", encoding="utf-8")

    def copy(self, relative):
        destination = self.root / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / relative, destination)
        return destination

    def output(self, stage, text="검증용 개인 초안. 실제 학습자 결과가 아닙니다."):
        destination = self.root / helper.OUTPUTS[stage]
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(text, encoding="utf-8")
        return destination

    def run_helper(self, *arguments, cwd=None, version=helper.PYTHON_VERSION):
        lines = []
        code = helper.main(list(arguments), root=self.root, cwd=cwd or self.root,
                           python_version=version, emit=lines.append)
        return code, "\n".join(lines)

    def analysis_files(self):
        for relative in (helper.BASELINE, helper.REQUESTS, "01_요구분석/01_사업과조직_배경.md"):
            self.copy(relative)

    def rewrite_csv(self, relative, mutate):
        path = self.root / relative
        with path.open(encoding="utf-8-sig", newline="") as stream:
            reader = csv.DictReader(stream)
            rows, columns = list(reader), reader.fieldnames
        mutate(rows)
        with path.open("w", encoding="utf-8-sig", newline="") as stream:
            writer = csv.DictWriter(stream, fieldnames=columns)
            writer.writeheader()
            writer.writerows(rows)

    def evaluation_files(self):
        for relative in ("08_매칭요약.csv", "05_DID결과.csv", "03_공변량균형.csv",
                         "09_최종표본균형.csv", "07_결측탈락.csv", "11_주관식_코딩예시.csv"):
            self.copy(helper.RESULT_DIR + relative)
        self.copy("05_평가/05_원자료/01_주관식의견.csv")
        self.copy(helper.ATTENDANCE)
        self.output("operations")

    def test_actual_analysis_uses_only_prior_files_and_preserves_bytes(self):
        self.analysis_files()
        before = {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in self.root.rglob("*") if p.is_file()}
        code, text = self.run_helper("inspect", "analysis")
        self.assertEqual(code, 0)
        self.assertIn("리더 240명 | 고유 ID 240개 | 중복 0개", text)
        self.assertIn("기준일: 2026-07-27", text)
        self.assertIn("SYN_REQ_08", text)
        self.assertFalse((self.root / "04_운영").exists())
        self.assertFalse((self.root / "01_요구분석/06_요구분석_예시답안.md").exists())
        self.assertEqual(before, {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in before})

    def test_analysis_detects_duplicate_id_and_wrong_baseline(self):
        self.analysis_files()
        self.rewrite_csv(helper.BASELINE, lambda rows: rows[1].update(leader_id=rows[0]["leader_id"]))
        code, text = self.run_helper("inspect", "analysis")
        self.assertEqual(code, 1)
        self.assertIn("중복 ID", text)
        self.copy(helper.BASELINE)
        self.rewrite_csv(helper.BASELINE, lambda rows: rows[0].update(baseline_date="2026-08-31"))
        code, text = self.run_helper("inspect", "analysis")
        self.assertEqual(code, 1)
        self.assertIn("기준일", text)
        self.assertNotIn("[자료 확인 종료]", text)

    def test_design_requires_previous_result_and_omits_postcourse_sections(self):
        for relative in ("02_설계/01_교육과정_설계서.md", "02_설계/02_목표활동평가_정렬표.md",
                         "02_설계/08_참석과수료_판정기준.md", "02_설계/04_측정시점_계획.csv"):
            self.copy(relative)
        code, text = self.run_helper("inspect", "design")
        self.assertEqual(code, 1)
        self.assertIn("01_요구분석_내결과.md", text)
        self.output("analysis", "나의 사전 판단: 자료 접근 절차는 교육 외 조치로 검토.")
        code, text = self.run_helper("inspect", "design")
        self.assertEqual(code, 0)
        self.assertIn("나의 사전 판단", text)
        self.assertIn("9.59", text)
        self.assertIn("POST2 | 2026-11-02 | post", text)
        self.assertNotIn("## 4. 운영 종료 후", text)
        self.assertNotIn("93.75%", text)

    def test_operations_counts_hours_and_distinguishes_denominators(self):
        self.copy(helper.ATTENDANCE)
        self.output("development")
        code, text = self.run_helper("inspect", "operations")
        self.assertEqual(code, 0)
        self.assertIn("참석자 중 부분참석·미수료: 16명", text)
        self.assertIn("90 / 240 = 37.50%", text)
        self.assertIn("90 / 96 = 93.75%", text)
        self.assertIn("74 / 90 = 82.22%", text)
        self.rewrite_csv(helper.ATTENDANCE, lambda rows: rows[0].update(attendance_hours="0"))
        code, text = self.run_helper("inspect", "operations")
        self.assertEqual(code, 1)
        self.assertIn("참석시간과 참석·수료 판정", text)

    def test_evaluation_reads_actual_columns_and_links_original_comments(self):
        self.evaluation_files()
        code, text = self.run_helper("inspect", "evaluation")
        self.assertEqual(code, 0)
        self.assertIn("고정 매칭 33쌍 → 완전 관측 26쌍·52명·19개 운영단위", text)
        self.assertIn("did_points: 3.98점 | ci95_low~ci95_high: 1.94~6.02점", text)
        self.assertIn("매칭 직후 1/7개, 최종표본 5/7개", text)
        self.assertIn("SYN_COMMENT_00138 | SYN_L020 | POST1 | attended=0", text)
        self.assertIn("SYN_COMMENT_00014 | SYN_L002 | POST2 | attended=1", text)
        self.assertIn("조건부", text)
        self.rewrite_csv(helper.RESULT_DIR + "11_주관식_코딩예시.csv",
                         lambda rows: next(row for row in rows if row["comment_id"] == "SYN_COMMENT_00138").update(attended="1"))
        code, text = self.run_helper("inspect", "evaluation")
        self.assertEqual(code, 1)
        self.assertIn("실제 참석 여부", text)
        self.assertNotIn("[자료 확인 종료]", text)

    def test_evaluation_rejects_ambiguous_primary_row(self):
        self.evaluation_files()
        self.rewrite_csv(helper.RESULT_DIR + "05_DID결과.csv",
                         lambda rows: rows.append(next(row.copy() for row in rows if row["comparison_id"] == "primary_post2")))
        code, text = self.run_helper("inspect", "evaluation")
        self.assertEqual(code, 1)
        self.assertIn("정확히 하나", text)

    def test_personal_result_missing_empty_and_actual_body(self):
        code, text = self.run_helper("result", "analysis")
        self.assertEqual(code, 1)
        self.assertIn("파일이 없습니다", text)
        self.output("analysis", " \n\ufeff")
        code, text = self.run_helper("result", "analysis")
        self.assertEqual(code, 1)
        self.assertIn("비어", text)
        self.output("analysis", "내가 고친 문장과 이유: 한글 UTF-8 확인.")
        code, text = self.run_helper("result", "analysis")
        self.assertEqual(code, 0)
        self.assertIn("[읽기 확인 · 내용 검토 필요]", text)
        self.assertIn("내가 고친 문장과 이유", text)

    def test_finish_lists_all_available_results_and_reports_missing(self):
        for stage in tuple(helper.OUTPUTS)[:4]:
            self.output(stage, f"개인 결과 {stage}")
        code, text = self.run_helper("inspect", "finish")
        self.assertEqual(code, 1)
        self.assertIn("개인 결과 operations", text)
        self.assertIn("05_평가보고_내결과.md", text)
        self.assertNotIn("[자료 확인 종료]", text)
        self.output("evaluation")
        code, text = self.run_helper("inspect", "finish")
        self.assertEqual(code, 0)
        self.assertNotIn("06_적용계획_내결과.md", text)

    def test_copy_development_exact_bytes_and_never_overwrites(self):
        self.copy(helper.ORIGINAL)
        self.copy("03_개발/06_실습화면_데이터.js")
        self.output("design")
        original = (self.root / helper.ORIGINAL).read_bytes()
        code, text = self.run_helper("prepare-development")
        self.assertEqual(code, 0)
        destination = self.root / helper.CANDIDATE
        self.assertEqual(destination.read_bytes(), original)
        destination.write_text("나의 변경 내용", encoding="utf-8")
        code, text = self.run_helper("prepare-development")
        self.assertEqual(code, 0)
        self.assertIn("기존 개인 사본 보존", text)
        self.assertEqual(destination.read_text(encoding="utf-8"), "나의 변경 내용")
        self.assertEqual((self.root / helper.ORIGINAL).read_bytes(), original)

    def test_download_csv_quoted_spaced_path_multiline_records_and_bad_rows(self):
        destination = self.root / "한글 다운로드.csv"
        destination.write_text('\ufeffid,내용\n1,"첫 줄\n둘째 줄"\n2,가상\n', encoding="utf-8")
        code, text = self.run_helper("csv", '"' + str(destination) + '"')
        self.assertEqual(code, 0)
        self.assertIn("자료 행 수: 2", text)
        self.assertIn("열 이름: id, 내용", text)
        destination.write_text("id,내용\n1,가상,추가열\n", encoding="utf-8")
        code, text = self.run_helper("csv", str(destination))
        self.assertEqual(code, 1)
        self.assertIn("열 수", text)

    def test_wrong_location_and_runtime_stop_before_creating_files(self):
        code, text = self.run_helper("prepare-development", cwd=self.root / "09_실습가이드")
        self.assertEqual(code, 1)
        self.assertIn("루트에 있지 않습니다", text)
        self.assertFalse((self.root / helper.CANDIDATE).exists())
        for version in ((3, 11, 8), (3, 11, 10), (3, 12, 0)):
            code, text = self.run_helper("inspect", "analysis", version=version)
            self.assertEqual(code, 1)
            self.assertIn("Python 3.11.9가 필요", text)


if __name__ == "__main__":
    # 리디렉션된 영문 Windows CI에서도 한글 안내와 실패 보고를 그대로 출력한다.
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")
    print("도우미 검증: 임시 자료 사본과 명시적으로 주입한 Python 버전으로 로직을 검사합니다.")
    print("실제 Windows 설치·실제 Python 3.11.9 실행·로그인·브라우저 관찰의 통과를 뜻하지 않습니다.")
    unittest.main(verbosity=2)
