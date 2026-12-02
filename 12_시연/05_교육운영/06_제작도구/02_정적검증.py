#!/usr/bin/env python3
"""Static checks for reused AX operations. No server writes."""
from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
from urllib.parse import unquote, urlsplit
import json, re, subprocess
ROOT=Path(__file__).resolve().parents[3]
MOD=ROOT/"12_시연/05_교육운영"
OUT=MOD/"04_완성자료";page=OUT/"01_교육운영페이지.html"
class Parser(HTMLParser):
    def __init__(self):super().__init__();self.ids=[];self.refs=[];self.inline=[];self.buffer=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get("id"):self.ids.append(a["id"])
        if a.get("src") or a.get("href"):self.refs.append(a.get("src") or a.get("href"))
        if tag=="script" and not a.get("src"):self.buffer=[]
    def handle_data(self,text):
        if self.buffer is not None:self.buffer.append(text)
    def handle_endtag(self,tag):
        if tag=="script" and self.buffer is not None:self.inline.append("".join(self.buffer));self.buffer=None
parser=Parser();parser.feed(page.read_text())
assert not [x for x,n in Counter(parser.ids).items() if n>1]
assert set(["overview","schedule","participation","materials","activities","interaction","followup"])<=set(parser.ids)
js=(OUT/"02_운영.js").read_text()
assert set(re.findall(r"\$\('([^']+)'\)",js))<=set(parser.ids)
assert "hrd_demo_" in js and "postgres_changes" in js
for src in [OUT/"02_운영.js",OUT/"09_AX운영보완.js",ROOT/"12_시연/00_강의안내/09_시연앱.js"]:
    subprocess.run(["node","--check",str(src)],check=True)
for text in parser.inline:
    result=subprocess.run(["node","--check"],input=text,text=True,capture_output=True);assert result.returncode==0,result.stderr
missing=[]
for ref in parser.refs:
    url=urlsplit(ref)
    if url.scheme or url.netloc:continue
    if not url.path:
        if url.fragment:assert unquote(url.fragment) in parser.ids,ref
    elif not (page.parent/unquote(url.path)).resolve().exists():missing.append(ref)
old=ROOT/"11_시연강의/03_운영시연"
same={n:(old/n).read_bytes()==(OUT/n).read_bytes() for n in ["03_화면.css","04_데이터베이스.sql","05_공개설정.js","06_Supabase클라이언트.js","07_오픈소스고지.txt"]}
assert all(same.values())
result={"unique_ids":True,"runtime_dom_contract":True,"javascript_syntax":True,"local_links":not missing,"missing_local_links":missing,"unchanged_reused_assets":same,"browser_realtime_observation":"not performed","server_requests_performed":False}
(OUT/"11_정적검증.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(result,ensure_ascii=False))
if missing:raise SystemExit(1)
