#!/usr/bin/env python3
"""Keep existing public entries and refresh reviewed 12_시연 files.

python3 07_제작관리/28_AX_공개자료_갱신.py
python3 07_제작관리/28_AX_공개자료_갱신.py --check
No analysis, generation, browser action or deployment is performed.
"""
from pathlib import Path
import argparse, json, re, zipfile
ROOT=Path(__file__).resolve().parents[1]
ALLOW=ROOT/"09_실습가이드/06_공개자료_목록.json"
AREA=ROOT/"12_시연"
KINDS={".md":"markdown",".csv":"csv",".html":"html",".js":"javascript",".mjs":"javascript",
       ".py":"code",".r":"code",".ps1":"code",".sql":"code",".css":"code",".sh":"code",
       ".json":"json",".txt":"text",".pdf":"pdf",".png":"image",".jpg":"image",".jpeg":"image",
       ".svg":"image",".webp":"image",".woff2":"font",".pptx":"presentation",".docx":"document",".hwpx":"document",".xlsx":"spreadsheet",".mp3":"audio"}
TEXT={".md",".csv",".html",".js",".mjs",".py",".r",".ps1",".sql",".css",".sh",".json",".txt",".svg"}
SKIP={"__pycache__","node_modules","private","_site","_learner",".git"}
CHECKS={
 "email":re.compile(r"(?<![\w.+-])[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}(?![\w.-])"),
 "phone":re.compile(r"(?<![\w.])(?:\+82[-. ]?1[016789]|01[016789])[-. ]?\d{3,4}[-. ]?\d{4}(?![\w.])"),
 "vehicle":re.compile(r"(?<!\d)\d{2,3}[가-힣]\d{4}(?!\d)"),
 "github_token":re.compile(r"(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]{12,}"),
 "private_service_key":re.compile(r"sb_secret_[A-Za-z0-9_-]{16,}"),
 "private_key":re.compile(r"-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----"),
}
def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument("--check",action="store_true")
 args=parser.parse_args()
 data=json.loads(ALLOW.read_text(encoding="utf-8"))
 assert data.get("version")==1 and isinstance(data.get("files"),list)
 # Pyodide is distributed under the builder's fixed, hash-checked asset manifest.
 runtime=json.loads(Path(__file__).with_name("31_Pyodide_배포자산.json").read_text(encoding="utf-8"))
 runtime_dir=ROOT/runtime["directory"]
 if {entry.name for entry in runtime_dir.iterdir()} != set(runtime["sha256"]):
  raise ValueError("Pyodide 배포 파일 구성 불일치")
 original=data["files"]
 legacy=[item for item in original if not item["path"].startswith("12_시연/")]
 reviewed=[]
 for path in sorted(AREA.rglob("*"), key=lambda entry: tuple(part.lower() for part in entry.relative_to(AREA).parts)):
  parts=path.relative_to(AREA).parts
  if any(part.startswith(".") or part in SKIP for part in parts):continue
  if path.is_symlink():raise ValueError("Symlink excluded from publication: "+str(path.relative_to(ROOT)))
  if not path.is_file():continue
  if path.parent == runtime_dir:continue
  suffix=path.suffix.lower()
  if suffix not in KINDS:raise ValueError("Unreviewed public file kind: "+str(path.relative_to(ROOT)))
  source=""
  if suffix in TEXT:source=path.read_text(encoding="utf-8-sig")
  elif suffix in {".pptx",".docx",".hwpx",".xlsx"}:
   with zipfile.ZipFile(path) as package:
    source="\n".join(package.read(name).decode("utf-8") for name in package.namelist() if name.endswith((".xml",".rels")))
  for label,pattern in CHECKS.items():
   if pattern.search(source):raise ValueError("Public-text review required ("+label+"): "+str(path.relative_to(ROOT)))
  reviewed.append({"path":path.relative_to(ROOT).as_posix(),"kind":KINDS[suffix]})
 result=legacy+reviewed
 assert len(result)==len({item["path"] for item in result})
 changed=result!=original
 if args.check:
  if changed:raise SystemExit("Public allowlist is stale; run 28_AX_공개자료_갱신.py after source review.")
 else:
  data["files"]=result
  ALLOW.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps({"result":"PASS","preserved_entries":len(legacy),"ax_entries":len(reviewed),"changed":changed,"mode":"check" if args.check else "refresh"},ensure_ascii=False))
if __name__=="__main__":main()
