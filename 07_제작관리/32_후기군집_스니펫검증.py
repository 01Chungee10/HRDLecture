"""공개 페이지의 Python 코드와 두 입력 파일만으로 군집 결과를 재현한다."""
import csv
import json
import runpy
from math import isclose
from xml.etree import ElementTree
import shutil
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "12_시연/06_교육결과분석"
PROFILE = BASE / "15_후기프로파일"
_hrd_dict_reader = runpy.run_path(str(BASE.parent / "08_실습공통/표입출력.py"))["_hrd_dict_reader"]


class PythonBlock(HTMLParser):
    def __init__(self):
        super().__init__()
        self.active = False
        self.source = ""
        self.preview = ""
        self.reading_preview = False

    def handle_starttag(self, tag, attrs):
        if tag == "script":
            self.reading_preview = dict(attrs).get("id") == "cluster-preview-data"
        if tag == "pre":
            self.active = dict(attrs).get("id") == "cluster-python"

    def handle_endtag(self, tag):
        if tag == "script":
            self.reading_preview = False
        if tag == "pre":
            self.active = False

    def handle_data(self, data):
        if self.active:
            self.source += data
        if self.reading_preview:
            self.preview += data


def main():
    block = PythonBlock()
    block.feed((PROFILE / "01_후기프로파일.html").read_text(encoding="utf-8"))
    assert block.source == (PROFILE / "09_임베딩군집_스니펫.py").read_text(encoding="utf-8")
    summary = json.loads((PROFILE / "02_분석요약.json").read_text(encoding="utf-8"))
    expected = {member["text"]: (group["id"], member["n_responses"],
                                 int(member["text"] == group["representative_text"]))
                for group in summary["profiles"] for member in group["members"]}
    survey = BASE / "02_준비자료/02_교육후_설문.csv"
    with tempfile.TemporaryDirectory() as directory:
        work = Path(directory)
        shutil.copyfile(survey, work / survey.name)
        shutil.copy(PROFILE / "05_문장별모델값.json", work)
        (work / "demo.py").write_text(block.source, encoding="utf-8")
        result = subprocess.run([sys.executable, "-X", "utf8", "demo.py"], cwd=work,
                                capture_output=True, encoding="utf-8", check=True)
        chosen = summary["clustering"]
        assert f"선정 k={chosen['k']} · 실루엣 {chosen['silhouette']:.3f}" in result.stdout
        visual = json.loads((work / "후기군집실습/군집시각화.json").read_text(encoding="utf-8"))
        saved = ElementTree.parse(work / "후기군집실습/군집도.svg")
        leaves = saved.findall(".//*[@data-leaf]")
        assert {int(leaf.attrib["data-leaf"]) for leaf in leaves} == set(range(summary["n_unique"]))
        assert len(leaves) == len(visual["points"]) == summary["n_unique"]
        assert len(visual["merges"]) == summary["n_unique"] - 1
        assert sum(p["n_responses"] for p in visual["points"]) == summary["n_valid"]
        preview = json.loads(block.preview)
        assert len(visual["points"]) == len(preview["points"])
        for point, archived in zip(visual["points"], preview["points"]):
            for key in ("index", "cluster", "is_medoid", "response_ids", "text"):
                assert point[key] == archived[key], key
            for key in ("x", "y"):
                assert isclose(point[key], archived[key], abs_tol=1e-9), key
        for join, archived in zip(visual["merges"], preview["merges"]):
            assert (join["left"], join["right"]) == (archived["left"], archived["right"])
            assert isclose(join["height"], archived["height"], abs_tol=1e-9)
        ratios = visual["projection"]["explained_variance_ratio"]
        assert len(ratios) == 2 and 0 <= ratios[1] <= ratios[0] and sum(ratios) <= 1 + 1e-10
        with (work / "후기군집실습/문장별_군집.csv").open(encoding="utf-8-sig", newline="") as data:
            rows = list(csv.DictReader(data))
    actual = {r["원문"]: (r["군집"], int(r["응답수"]), int(r["대표문장"])) for r in rows}
    assert actual == expected and len(rows) == summary["n_unique"]
    with survey.open(encoding="utf-8-sig", newline="") as data:
        survey_ids = {r["response_id"]: r["comment"].strip() for r in _hrd_dict_reader(data) if r["comment"].strip()}
    mapped = [(i, r["원문"]) for r in rows for i in r["응답ID"].split("|")]
    assert len(mapped) == len(survey_ids) == summary["n_valid"] and dict(mapped) == survey_ids
    print(f"PASS: {len(mapped)} responses, {len(actual)} unique texts, {chosen['k']} clusters")


if __name__ == "__main__":
    main()
