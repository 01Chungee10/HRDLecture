#!/usr/bin/env python3
"""Static evidence only: not a substitute for the browser observation."""

# HRD_KOREAN_TABLE_IO_BEGIN
# 한글 CSV 항목명은 입출력 경계에서 코드 내부 키로 대응합니다.
from pathlib import Path as _HrdPath
import importlib.util as _hrd_importlib
_hrd_helper_path = next((p / "12_시연/08_실습공통/표입출력.py"
                         for p in _HrdPath(__file__).resolve().parents
                         if (p / "12_시연/08_실습공통/표입출력.py").is_file()), None)
if _hrd_helper_path is None:
    raise FileNotFoundError("저장소의 12_시연/08_실습공통/표입출력.py 파일이 필요합니다.")
_hrd_spec = _hrd_importlib.spec_from_file_location("_hrd_table_io", _hrd_helper_path)
_hrd_table_io = _hrd_importlib.module_from_spec(_hrd_spec)
_hrd_spec.loader.exec_module(_hrd_table_io)
_hrd_dict_reader = _hrd_table_io._hrd_dict_reader
_hrd_dict_writer = _hrd_table_io._hrd_dict_writer
_hrd_writer = _hrd_table_io._hrd_writer
_hrd_read_csv = _hrd_table_io._hrd_read_csv
_hrd_to_csv = _hrd_table_io._hrd_to_csv

# HRD_KOREAN_TABLE_IO_END

from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
import csv, hashlib, json, subprocess
ROOT=Path(__file__).resolve().parents[3]
MODULE=ROOT/"12_시연/04_교육자료제작"
HTML=MODULE/"04_완성자료/02_AX과제선정_학습활동.html"
class Audit(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=[];self.labels=[];self.anchors=[];self.sources=[];self.scripts=[];self.buf=None;self.attrs=None;self.buttons=[];self.sections=[];self.styles=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get("id"):self.ids.append(a["id"])
        if tag=="label" and a.get("for"):self.labels.append(a["for"])
        if tag=="a" and a.get("href","").startswith("#"):self.anchors.append(a["href"][1:])
        if tag in ["script","img","link"] and (a.get("src") or a.get("href")):self.sources.append(a.get("src") or a.get("href"))
        if tag=="script":self.buf=[];self.attrs=a
        if tag=="button":self.buttons.append(a)
        if tag=="section":self.sections.append(a)
    def handle_data(self,data):
        if self.buf is not None:self.buf.append(data)
    def handle_endtag(self,tag):
        if tag=="script" and self.buf is not None:self.scripts.append((self.attrs,"".join(self.buf)));self.buf=None
audit=Audit();audit.feed(HTML.read_text())
assert not [i for i,n in Counter(audit.ids).items() if n>1],"duplicate IDs"
assert set(audit.labels+audit.anchors)<=set(audit.ids),"unresolved local target"
assert not audit.sources,"standalone HTML still requires external files"
assert len(audit.sections)==9 and all(a.get("tabindex")=="-1" for a in audit.sections)
assert all(a.get("type")=="button" for a in audit.buttons)
payload=json.loads(next(t for a,t in audit.scripts if a.get("type")=="application/json"))
source=ROOT/"12_시연/03_교육과정설계/04_완성자료/03_교육자료_구성.json"
assert payload["sourceHash"]==hashlib.sha256(source.read_bytes()).hexdigest()
assert (MODULE/"02_준비자료/01_교육자료_구성.json").read_bytes()==source.read_bytes()
for attrs,code in audit.scripts:
    if attrs.get("type")=="application/json":continue
    process=subprocess.run(["node","--check"],input=code,text=True,capture_output=True)
    assert process.returncode==0,process.stderr
subprocess.run(["node","--check",str(ROOT/"12_시연/00_강의안내/09_시연앱.js")],check=True)
raw=ROOT/"12_시연/02_교육요구분석/02_준비자료/05_팀업무_사전기록.csv"
with raw.open(encoding="utf-8-sig",newline="") as f: rows=[r for r in _hrd_dict_reader(f) if r["team_id"]=="AX_T001" and r["wave_id"]=="PRE2"]
assert len(rows)==3 and sum(float(r["task_hours_monthly"]) for r in rows)==44
assert {float(r["report_count"]) for r in rows}=={20}
assert {float(r["final_error_reports"]) for r in rows}=={4}
assert sum(float(r["rework_hours_included"]) for r in rows)==6
result={"checks":{"html_parse":True,"unique_ids":True,"labels_and_anchors":True,"nine_focusable_scenes":True,"no_external_required_assets":True,"javascript_syntax":True,"shared_source_hash":True,"baseline_csv_agreement":True},"html_bytes":HTML.stat().st_size,"source_sha256":payload["sourceHash"],"browser_observation":"not performed","scope":"static contract only"}
(MODULE/"04_완성자료/04_정적검증.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(result,ensure_ascii=False))
