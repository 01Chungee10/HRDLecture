#!/usr/bin/env python3
"""현재 교원 실습만 새 Git 저장소용 폴더로 내보낸다. 기존 사용자 변경은 덮어쓰지 않는다."""
from __future__ import annotations
import argparse,hashlib,json,re,subprocess
from pathlib import Path,PurePosixPath
ROOT=Path(__file__).resolve().parents[1]
LIST=ROOT/"07_제작관리/36_실습용저장소_목록.json"
MANIFEST="00_강의안내/13_실습묶음_명세.json"
AGENT_GUIDE="""# 교원그룹 HRD AI 실습 지침

## 현재 강의
- 정본은 12_시연/00_강의안내/02_시연따라보기.html입니다.
- 강사 시연과 수강생 복습은 같은 HTML·요청문·입력 파일을 사용합니다.
- Windows PowerShell 기준으로 실행합니다. 먼저 README.md와 00_시작하기.md를 읽습니다.
- 선택 심화 5개를 포함한 38개 강의 항목을 유지합니다. 실습의 기업 내부 자료는 가상 자료입니다.
- 이전 강의의 작업 파일·제작 이력·개인 환경은 이 배포 저장소에 포함하지 않습니다.

## 리서치 스킬
- .agents/skills/literature-review에 SKILL.md, 참조 자료, 스크립트, 라이선스와 원본 출처를 포함합니다.
- 교육동향 조사 요청에서는 해당 SKILL.md와 references/core_workflow.md를 먼저 읽습니다.
- 스킬의 원본과 라이선스를 임의 수정하지 않습니다. 준비 스크립트가 고정 원본을 대조합니다.
- 클론만으로 프로그램 설치, 로그인, 모델 다운로드나 외부 서비스 권한이 완료되지는 않습니다.

## 영상 제작 스킬
- .agents/skills/script-to-motion에 공개 원본 99개 파일과 UPSTREAM.json을 포함합니다.
- 영상 요청에서는 해당 SKILL.md를 먼저 읽고 references, scripts, assets의 전체 폴더 구조를 사용합니다.
- 시작 시 배포 파일과 고정 원본 해시를 확인합니다. 스킬 원본과 MIT 라이선스를 보존합니다.
- 브리핑 검토본은 강의 첫 화면에서 재생합니다. 새 영상 제작에 쓰는 실행 프로그램과 선택 API 권한은 별도로 준비합니다.

## 자료와 결과
- 요청문에 지정된 입력 파일을 먼저 읽고, 못 읽은 파일은 그 이름을 밝힙니다.
- 학습자가 읽는 Excel·CSV 헤더는 이해하기 쉬운 한글을 사용합니다.
- 프로그램 내부의 JSON 키·모델 식별자·메일 병합 토큰은 동작에 필요한 값을 유지합니다.
- 수치의 단위·분모·시점·누락을 확인하고, 사실·분석 결과·제안을 구분합니다.
- 개인 결과는 08_실습산출물/05_AX시연에 새 이름으로 저장합니다. 기존 결과를 덮어쓰지 않습니다.
- 완성 자료는 검토용 예시입니다. 실제 실행 여부와 범위를 정확히 적습니다.

## 표현과 화면
- 판단과 조치는 짧고 구체적인 명사형 항목으로 정리합니다.
- 교원 컬러와 포함된 한글 글꼴을 사용하고 세로 스크롤 본문을 유지합니다.
- 강사 소개의 외부 링크는 기고문·보도기사로 한정합니다.
- 시연용 앱 화면캡처는 실제 Windows 화면을 사용합니다.
- 이메일은 대상·본문·개인화 결과를 미리 확인합니다. 실제 발송은 명시적으로 요청한 범위에서만 수행합니다.
"""
WORKFLOW="""name: Verify practice checkout
on: [push, pull_request, workflow_dispatch]
permissions:
  contents: read
jobs:
  verify:
    strategy:
      matrix:
        os: [ubuntu-24.04, windows-latest]
    runs-on: MATRIX_OS
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-python@v7
        with:
          python-version: '3.11.9'
      - name: Verify bundled files and research skill
        shell: bash
        run: python "00_강의안내/14_실습자료_확인.py" --check
      - name: Verify pinned upstream originals
        shell: bash
        run: python "12_시연/01_교육동향조사/02_준비자료/07_공개리서치스킬/01_프로젝트스킬_준비.py"
""".replace("MATRIX_OS","$"+"{{ matrix.os }}")
TRANSFORMS=("AGENTS.md","09_실습가이드/05_로컬실행.py",
 "12_시연/01_교육동향조사/02_준비자료/09_사본과원본_대조.json",
 "12_시연/06_교육결과분석/06_확장사례/00_복사검증.json")

def sha(data):return hashlib.sha256(data).hexdigest()
def safe(root,relative):
    parts=PurePosixPath(relative).parts
    if not parts or PurePosixPath(relative).is_absolute() or any(p in ("..",".git") for p in parts):
        raise ValueError("잘못된 경로: "+relative)
    p=root/relative
    if not p.resolve().is_relative_to(root.resolve()) or p.is_symlink():raise ValueError("범위 밖 경로: "+relative)
    return p

def transform(relative,data,selected):
    if relative==TRANSFORMS[0]:return AGENT_GUIDE.encode()
    if relative==TRANSFORMS[1]:
        s=data.decode()
        s=re.sub(r'^ENTERPRISE_ENTRY = .*\n|^LEGACY_ENTRY = .*\n',"",s,flags=re.M)
        s=re.sub(r'    routes = parser.add_mutually_exclusive_group\(\)\n    routes.add_argument\("--legacy".*\n    routes.add_argument\("--enterprise".*\n',"",s)
        return s.replace("server.entry = LEGACY_ENTRY if args.legacy else ENTERPRISE_ENTRY if args.enterprise else ENTRY","server.entry = ENTRY").encode()
    if relative==TRANSFORMS[2]:
        obj=json.loads(data)
        obj["purpose"]="이번 강의의 공개자료·스킬 고정 사본 출처. source는 제작 저장소의 과거 위치이며 실습 입력은 copy를 사용합니다."
        obj["files"]=[row for row in obj["files"] if not row.get("copy") or row["copy"] in selected]
        return (json.dumps(obj,ensure_ascii=False,indent=2)+"\n").encode()
    if relative=="11_시연강의/08_디자인/00_디자인적용기준.md":
        s=data.decode().split("저장소 최상위에서 파일의 동일성을 확인하는 명령:")[0]
        s=s.replace("강의 슬라이드", "세로 스크롤 강의 화면")
        s+="## Astryx 적용\n\n현재 강의와 운영 화면은 Astryx 0.7.17의 Theme·Button을 사용합니다. 실행에 필요한 06_AstryxUI.js와 07_AstryxUI.css를 함께 제공합니다. 별도의 빌드 없이 강의 화면을 열 수 있습니다.\n\n공통 서체와 디자인 파일은 실습 파일 점검에 포함됩니다. 구성 요소의 MIT 고지는 번들 말미와 [오픈소스 고지](../../09_실습가이드/24_오픈소스_고지.txt)에 보존합니다.\n"
        return s.encode()
    if relative==TRANSFORMS[3]:
        obj=json.loads(data)
        obj["distribution_note"]="source는 최초 원본의 제작 저장소 경로입니다. 현재 실습 파일은 copy에 포함되며 배포 명세가 현재 해시를 검증합니다."
        obj["files"]=[row for row in obj["files"] if row.get("copy") in selected]
        for row in obj["files"]:
            row["copy_sha256"]=sha(safe(ROOT,row["copy"]).read_bytes())
            row["byte_identical"]=row.get("sha256")==row["copy_sha256"]
        return (json.dumps(obj,ensure_ascii=False,indent=2)+"\n").encode()
    return data

def export(out):
    if out.resolve()==ROOT or ROOT.is_relative_to(out.resolve()):raise ValueError("원본 저장소를 출력으로 사용할 수 없습니다.")
    cfg=json.loads(LIST.read_text())
    selected=set(cfg["files"])
    if len(selected)!=len(cfg["files"]):raise ValueError("중복 파일")
    selected.update(["00_강의안내/14_실습자료_확인.py","08_실습산출물/05_AX시연/00_저장안내.md"])
    files={}
    for relative in sorted(selected):
        p=safe(ROOT,relative)
        if not p.is_file():raise ValueError("필수 원본 없음: "+relative)
        files[relative]=transform(relative,p.read_bytes(),selected)
    files[".github/workflows/verify.yml"]=WORKFLOW.encode()
    old_paths=set()
    if out.exists():
        old_manifest=out/MANIFEST
        if not old_manifest.is_file():raise ValueError("출력 폴더가 이미 있으며 명세가 없습니다. 새 폴더를 지정하세요.")
        old=json.loads(old_manifest.read_text())
        for item in old["files"]:
            rel=item["path"];old_paths.add(rel);p=safe(out,rel)
            if not p.is_file() or sha(p.read_bytes())!=item["sha256"]:
                raise ValueError("기존 출력에 사용자 변경/누락이 있어 중단합니다: "+rel)
        existing={p.relative_to(out).as_posix() for p in out.rglob("*") if p.is_file() and ".git" not in p.relative_to(out).parts}
        extra=existing-old_paths-{MANIFEST}
        if extra:raise ValueError("명세 밖 파일을 보존하기 위해 중단합니다: "+", ".join(sorted(extra)[:6]))
    else:out.mkdir(parents=True)
    for relative in sorted(old_paths-set(files)):safe(out,relative).unlink()
    for relative,data in files.items():
        p=safe(out,relative);p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
    revision=subprocess.check_output(["git","rev-parse","HEAD"],cwd=ROOT,text=True).strip()
    dirty=bool(subprocess.check_output(["git","status","--porcelain","--untracked-files=no"],cwd=ROOT,text=True).strip())
    manifest={"version":1,"source_repository":"https://github.com/01Chungee10/HRDLecture",
        "source_revision":revision,"source_worktree_modified":dirty,
        "course":"교원그룹 인재개발팀 · HRD 업무 수행과정에서 생성형 인공지능 활용하기",
        "canonical_entry":"12_시연/00_강의안내/02_시연따라보기.html",
        "scope":"선택 심화 5개를 포함한 현재 38개 강의 항목, 요청문, 입력 자료, 제공 결과, 리서치·영상 제작 스킬, 브리핑 영상과 로컬 실행 자산",
        "not_included":["이전 강의 작업 파일과 Git 이력","개인 결과와 계정 정보","프로그램 설치 파일","Python·R 패키지와 대형 모델 캐시"],
        "transformed":list(TRANSFORMS)+["11_시연강의/08_디자인/00_디자인적용기준.md"],
        "files":[{"path":p,"sha256":sha(data),"bytes":len(data)} for p,data in sorted(files.items())]}
    (out/MANIFEST).write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
    r=subprocess.run(["python3",str(out/"00_강의안내/14_실습자료_확인.py"),"--check"],capture_output=True,text=True)
    if r.returncode:raise ValueError(r.stdout+r.stderr)
    print(json.dumps({"output":str(out),"files":len(files)+1,"bytes":sum(len(v) for v in files.values()),"source_revision":revision,"source_worktree_modified":dirty,"manifest_check":r.stdout.strip()},ensure_ascii=False))

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir",type=Path,required=True)
    export(parser.parse_args().output_dir.resolve())
