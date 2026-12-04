#!/usr/bin/env python3
"""번호순 시연 자료와 요청문 갱신. 표준 라이브러리만 사용."""
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
SCENARIO=json.loads((HERE/"06_시나리오기준.json").read_text())
SPEC=[
("start","00","강의안내",10,"화면과 자료의 순서 확인","첨부 자료와 요청문을 확인하고, 준비된 완성본을 열어 다음 단계로 이동",[]),
("research","01","교육동향조사",20,"경영 메시지에서 현업 질문 도출","교원그룹의 공개 사업 방향과 AX 추진계획을 읽는다. HRBP 관점에서 검증할 현업 질문과 근거 자료를 정해 가상 요구분석으로 넘긴다.",[("교육동향 조사보고서","01_교육동향_조사보고서.md","author_example")]),
("needs","02","교육요구분석",15,"어떤 업무부터 바꿀지 결정","가상 팀의 작업시간·오류와 양식·권한 관련 인터뷰로 조사 가설을 점검한다. 대표팀의 첫 시험 과제와 자료 접근 조건을 개입선정표에 적어 설계에 넘긴다.",[("교육요구분석 보고서","01_교육요구분석_보고서.md","author_example"),("교육과 업무 지원 검토표","02_개입선정_검토표.md","author_example")]),
("design","03","교육과정설계",20,"목표와 학습 활동 구성","개입선정표의 자료 취합 과제를 완성 사례로, 보고 초안을 일부 완성 연습으로 설계한다. 30분 장면별 행동과 검토 기준을 제작에 넘긴다.",[("교육과정 설계안","01_교육과정_설계안.md","author_example"),("대표 학습 활동지","02_대표학습구간_활동지.md","author_example")]),
("content","04","교육자료제작",10,"PPT와 HTML 학습자료 제작","설계안의 같은 장면을 PPTX와 HTML에서 연다. 활동지에 4주 계획을 작성·저장해 본 뒤 두 자료를 운영 공지에 연결한다.",[("PPT 강의자료","01_AX과제선정_강의자료.pptx","author_example"),("HTML 학습활동","02_AX과제선정_학습활동.html","author_example")]),
("operations","05","교육운영",35,"안내하고 질문·투표·퀴즈 진행","운영 공지에서 제작한 자료를 열고 질문을 받는다. 내보낸 기록에서 후속 공지와 평가에서 확인할 질문을 한 가지씩 작성한다.",[("교육 운영 페이지","01_교육운영페이지.html","author_example")]),
("evaluation","06","교육결과분석",25,"평가 질문별 결과 해석","운영 질문을 가상 반응설문과 대조한다. 저장한 E5 문장 벡터로 군집도를 재현한다. 대표점을 선택해 후기 원문을 읽고 감정 점수·운영 기록을 대조한다. 행동·시간·품질 결과도 함께 읽어 다음 운영 조치를 정한다.",[("평가 질문별 결과","02_평가질문별결과.html","executed"),("분석 수치와 표본","01_평가요약.json","executed")]),
("report","07","결과보고",5,"개선안과 최종 보고서 확인","평가 메모의 개선안과 근거를 보고서에 반영한다. 보고서와 기존 활동지를 함께 열어 다음 기수에 바꿀 장면을 작성한다.",[("최종 보고서","02_최종결과보고서.html","author_example"),("Word 보고서","03_최종결과보고서.docx","author_example"),("차기 활동지 개정 예시","05_차기활동지_개정예시.md","author_example")])
]
def rel(p): return p.relative_to(ROOT).as_posix()
def item(label,path,kind=None):
    x={"label":label,"path":path}
    if kind:x["kind"]=kind
    return x
def fenced_sections(content):
    pattern = r"^(\x60{3}|~{3})([\w-]*)[ \t]*\n(.*?)^\1[ \t]*$"
    for match in re.finditer(pattern, content, re.M | re.S):
        before = content[:match.start()]
        headings = re.findall(r"^#{1,4}\s+(.+)$", before, re.M)
        label = headings[-1] if headings else "실행"
        yield label, match[2], match[3].removesuffix("\n")

def execution_snippets(guide):
    snippets = []
    for heading, language, body in fenced_sections(guide.read_text()):
        if language in ("bash", "sh", "powershell"):
            target = "Windows PowerShell" if language == "powershell" else "macOS 터미널"
            if language != "powershell" and (body.startswith(("python ", "git clone ")) or body in {"pwd","codex"}):
                target = "PowerShell · macOS 터미널"
        elif language == "text" and body == "/skills":
            target = "Codex 입력창"
        else:
            continue
        label = re.sub(r"^\d+\.\s*", "", heading)
        if body == "pwd":
            label = "현재 작업 폴더 확인"
        elif body == "codex":
            label = "Codex 시작"
        elif body == "/skills":
            label = "사용할 스킬 확인"
        elif body.startswith("git clone "):
            label = "저장소 내려받기"
        snippets.append({"label": label, "target": target, "text": body})
    return snippets
stages=[]
for sid,no,topic,minutes,goal,task,outputs in SPEC:
    base=ROOT/"12_시연"/(no+"_"+topic)
    inputs=[]
    if (base/"02_준비자료").is_dir():
        for p in sorted((base/"02_준비자료").iterdir()):
            if p.is_file() and "대조.json" not in p.name:
                inputs.append(item(re.sub(r"^\d+_","",p.stem).replace("_"," "),rel(p),p.suffix.lstrip(".")))
    if sid=="operations":
        inputs.extend([item("앞 단계 PPT 강의자료","12_시연/04_교육자료제작/04_완성자료/01_AX과제선정_강의자료.pptx","pptx"),item("앞 단계 HTML 학습활동","12_시연/04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html","html")])
    if sid=="evaluation":
        inputs.append(item("설계안의 평가 질문", "12_시연/03_교육과정설계/04_완성자료/01_교육과정_설계안.md","md"))
        inputs.append(item("실제로 실행할 분석 코드",rel(base/"06_분석실행.py"),"py"))
    if sid=="report":
        inputs.append(item("내 평가 메모 대신 사용할 질문별 결과해설", "12_시연/06_교육결과분석/04_완성자료/02_질문별_결과해설.md","md"))
        inputs.append(item("차기 개편에 사용할 기존 활동지", "12_시연/03_교육과정설계/04_완성자료/02_대표학습구간_활동지.md","md"))
    promptfile=base/("03_진행방법.md" if sid=="start" else "03_AI요청문.md")
    raw=promptfile.read_text()
    prompts=[{"label":label,"text":body.strip()} for label,lang,body in fenced_sections(raw) if lang=="text"]
    reproduce=base/("04_환경과복습.md" if sid=="start" else "05_직접실행하기.md")
    snippets=execution_snippets(reproduce)
    results=[dict(item(label,rel(base/"04_완성자료"/name)),status=status) for label,name,status in outputs]
    if sid=="evaluation":
        profile=base/"15_후기프로파일"
        for name, label, instructions in [
            ("09_임베딩군집_스니펫.py", "저장한 E5 벡터로 후기 군집 재현", "저장소를 작업 폴더로 열고 실행합니다. 설문과 저장 벡터로 생성한 군집도.svg를 열고 문장별_군집.csv의 대표 응답 ID를 개선안에 넘깁니다."),
            ("10_문장임베딩_스니펫.py", "새 문장을 E5 벡터로 변환", "모델을 준비한 Python 환경에서 설문 CSV의 comment 열을 읽습니다. 생성된 내_문장임베딩.json은 군집 코드의 입력입니다."),
        ]:
            path=profile/name
            snippets.append({"kind":"python","label":label,"target":"VS Code의 .py 파일","source":rel(path),
                             "text":path.read_text(encoding="utf-8"),"instructions":instructions})
        inputs.append(item("가상 후기의 저장된 E5 문장 벡터",rel(profile/"05_문장별모델값.json"),"json"))
        results.insert(0,dict(item("AX 후기 프로파일 · 군집도와 대표 원문",rel(profile/"01_후기프로파일.html")),status="executed"))
        inputs.extend([item("후기 프로파일 분석 요약",rel(profile/"02_분석요약.json"),"json"),item("후기별 원문·모델값",rel(profile/"03_후기별결과.csv"),"csv")])
    actual=base/"04_완성자료"/"05_Codex실행결과"/"01_AI작성결과.md"
    if actual.exists():
        results.extend([dict(item("기존 Codex 실행본 · 개편 전 요청문",rel(actual)),status="executed"),dict(item("기존 실행 범위와 입력 자료",rel(actual.parent/"00_읽기안내.md")),status="provided")])
    if sid=="start":results=[dict(item("16:9 강의 슬라이드","11_시연강의/01_발표/01_시연슬라이드.html"),status="author_example")]
    stages.append({"id":sid,"number":no,"title":topic.replace("교육","교육 ",1) if topic.startswith("교육") else topic,"minutes":minutes,"goal":goal,"task":task,"guide":rel(base/"01_진행안내.md"),"reproduce":rel(reproduce),"snippets":snippets,"inputs":inputs,"prompt":{"path":rel(promptfile),"text":prompts[0]["text"] if prompts else raw,"sections":prompts},"results":results,"nextFiles":[]})
handoff={
"research":[("다음 단계에 첨부할 조사보고서 사본","12_시연/02_교육요구분석/02_준비자료/07_교육동향_조사보고서.md")],
"needs":[("다음 단계에 첨부할 요구분석 사본","12_시연/03_교육과정설계/02_준비자료/01_교육요구분석_보고서.md"),("교육과 업무 지원 검토표 사본","12_시연/03_교육과정설계/02_준비자료/02_개입선정_검토표.md")],
"design":[("교육자료 구성 명세","12_시연/04_교육자료제작/02_준비자료/01_교육자료_구성.json"),("교육과정 설계안 사본","12_시연/04_교육자료제작/02_준비자료/02_교육과정_설계안.md")],
"content":[("운영 페이지에서 연결할 PPT","12_시연/04_교육자료제작/04_완성자료/01_AX과제선정_강의자료.pptx"),("운영 페이지에서 연결할 HTML","12_시연/04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html")],
"operations":[("내 운영 요약 작성 양식","12_시연/05_교육운영/02_준비자료/06_운영기록_요약양식.md"),("다음 분석용 가상 교육참여 자료","12_시연/06_교육결과분석/02_준비자료/01_가상교육참여.csv"),("다음 분석용 가상 반응설문","12_시연/06_교육결과분석/02_준비자료/02_가상반응설문.csv")],
"evaluation":[("개선안에 첨부할 후기 프로파일 요약","12_시연/06_교육결과분석/15_후기프로파일/02_분석요약.json"),("후기별 원문·모델값","12_시연/06_교육결과분석/15_후기프로파일/03_후기별결과.csv"),("평가 메모 예시 · 개선안과 해석 조건","12_시연/06_교육결과분석/04_완성자료/02_질문별_결과해설.md"),("보고서에 첨부할 평가 요약 사본","12_시연/07_결과보고/02_준비자료/04_평가요약.json")],
"report":[("개정할 기존 활동지","12_시연/03_교육과정설계/04_완성자료/02_대표학습구간_활동지.md"),("최종 보고서 Markdown","12_시연/07_결과보고/04_완성자료/01_최종결과보고서.md"),("최종 보고서 Word","12_시연/07_결과보고/04_완성자료/03_최종결과보고서.docx")]
}
for s in stages:s["nextFiles"]=[item(label,path) for label,path in handoff.get(s["id"],[])]
flow={"version":2,"course_id":SCENARIO["course_id"],"title":SCENARIO["title"],"workshop":{"date":SCENARIO["workshop_date"],"start":SCENARIO["workshop_start"],"end":SCENARIO["workshop_end"],"minutes":SCENARIO["workshop_minutes"]},"break":{"minutes":10,"afterStage":"content"},"fictional":{"year":2027,"courseHours":12,"population":240},"stages":stages}
(HERE/"01_시연흐름.json").write_text(json.dumps(flow,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"stages":len(stages),"prompts":sum(len(s["prompt"]["sections"]) for s in stages),"stage_minutes":sum(s["minutes"] for s in stages),"break_minutes":10,"total_minutes":sum(s["minutes"] for s in stages)+10},ensure_ascii=False))
