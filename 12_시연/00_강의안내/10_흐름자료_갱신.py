#!/usr/bin/env python3
"""번호순 시연 자료와 요청문 갱신. 표준 라이브러리만 사용."""
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
SCENARIO=json.loads((HERE/"06_시나리오기준.json").read_text())
SPEC=[
("start","00","강의안내",10,"화면과 자료의 순서 확인","첨부 자료와 요청문을 확인하고, 준비된 완성본을 열어 다음 단계로 이동",[]),
("research","01","교육동향조사",20,"팀장에게 필요한 AI 활용 방향 조사","공개 보고서와 리서치 스킬로 조사 과정을 설명한 뒤 완성된 조사보고서 확인",[("교육동향 조사보고서","01_교육동향_조사보고서.md","author_example")]),
("needs","02","교육요구분석",15,"어떤 업무부터 바꿀지 결정","외부 조사와 가상 사내 자료를 읽고 교육과 업무 지원이 필요한 부분 구분",[("교육요구분석 보고서","01_교육요구분석_보고서.md","author_example"),("교육과 업무 지원 검토표","02_개입선정_검토표.md","author_example")]),
("design","03","교육과정설계",20,"목표와 학습 활동 구성","요구분석 결과를 받아 학습 목표·사례·연습·확인 방법 설계",[("교육과정 설계안","01_교육과정_설계안.md","author_example"),("대표 학습 활동지","02_대표학습구간_활동지.md","author_example")]),
("content","04","교육자료제작",10,"PPT와 HTML 학습자료 제작","같은 설계로 제작한 강의자료와 개인 활동 화면 확인",[("PPT 강의자료","01_AX과제선정_강의자료.pptx","author_example"),("HTML 학습활동","02_AX과제선정_학습활동.html","author_example")]),
("operations","05","교육운영",35,"안내하고 질문·투표·퀴즈 진행","교육 공지를 읽고 두 참여 화면에서 질문과 응답이 함께 바뀌는지 확인",[("교육 운영 페이지","01_교육운영페이지.html","author_example")]),
("evaluation","06","교육결과분석",25,"평가 질문별 결과와 한계 해석","운영 기록은 별도로 보관하고, 가상 평가자료에서 반응·리더 행동·팀 생산성의 결과 확인",[("평가 질문별 결과","02_평가질문별결과.html","executed"),("분석 수치와 표본","01_평가요약.json","executed")]),
("report","07","결과보고",5,"개선안과 최종 보고서 확인","확인된 결과와 한계를 구분하고 다음 운영의 개선안을 보고서로 정리",[("최종 보고서","02_최종결과보고서.html","author_example"),("Word 보고서","03_최종결과보고서.docx","author_example")])
]
def rel(p): return p.relative_to(ROOT).as_posix()
def item(label,path,kind=None):
    x={"label":label,"path":path}
    if kind:x["kind"]=kind
    return x
def sections(content):
    result=[]
    for m in re.finditer(r"^(\x60{3}|~{3})text[ \t]*\n(.*?)^\1[ \t]*$",content,re.M|re.S):
        headings=re.findall(r"^#{1,3}\s+(.+)$",content[:m.start()],re.M)
        result.append({"label":headings[-1] if headings else "AI 요청문","text":m.group(2).strip()})
    return result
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
        inputs.append(item("실제로 실행할 분석 코드",rel(base/"06_분석실행.py"),"py"))
    promptfile=base/("03_진행방법.md" if sid=="start" else "03_AI요청문.md")
    raw=promptfile.read_text()
    prompts=sections(raw)
    results=[dict(item(label,rel(base/"04_완성자료"/name)),status=status) for label,name,status in outputs]
    actual=base/"04_완성자료"/"05_Codex실행결과"/"01_AI작성결과.md"
    if actual.exists():
        results.extend([dict(item("Codex에서 실제 작성한 결과",rel(actual)),status="executed"),dict(item("실제 실행과 교안 예시의 차이",rel(actual.parent/"00_읽기안내.md")),status="provided")])
    if sid=="start":results=[dict(item("16:9 강의 슬라이드","11_시연강의/01_발표/01_시연슬라이드.html"),status="author_example")]
    stages.append({"id":sid,"number":no,"title":topic.replace("교육","교육 ",1) if topic.startswith("교육") else topic,"minutes":minutes,"goal":goal,"task":task,"guide":rel(base/"01_진행안내.md"),"reproduce":rel(base/("04_환경과복습.md" if sid=="start" else "05_직접실행하기.md")),"inputs":inputs,"prompt":{"path":rel(promptfile),"text":prompts[0]["text"] if prompts else raw,"sections":prompts},"results":results,"nextFiles":[]})
handoff={
"research":[("다음 단계에 첨부할 조사보고서 사본","12_시연/02_교육요구분석/02_준비자료/07_교육동향_조사보고서.md")],
"needs":[("다음 단계에 첨부할 요구분석 사본","12_시연/03_교육과정설계/02_준비자료/01_교육요구분석_보고서.md"),("교육과 업무 지원 검토표 사본","12_시연/03_교육과정설계/02_준비자료/02_개입선정_검토표.md")],
"design":[("교육자료 구성 명세","12_시연/04_교육자료제작/02_준비자료/01_교육자료_구성.json"),("교육과정 설계안 사본","12_시연/04_교육자료제작/02_준비자료/02_교육과정_설계안.md")],
"content":[("운영 페이지에서 연결할 PPT","12_시연/04_교육자료제작/04_완성자료/01_AX과제선정_강의자료.pptx"),("운영 페이지에서 연결할 HTML","12_시연/04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html")],
"operations":[("다음 분석용 가상 교육참여 자료","12_시연/06_교육결과분석/02_준비자료/01_가상교육참여.csv"),("다음 분석용 가상 반응설문","12_시연/06_교육결과분석/02_준비자료/02_가상반응설문.csv")],
"evaluation":[("보고서에 첨부할 평가 요약 사본","12_시연/07_결과보고/02_준비자료/04_평가요약.json")],
"report":[("최종 보고서 Markdown","12_시연/07_결과보고/04_완성자료/01_최종결과보고서.md"),("최종 보고서 Word","12_시연/07_결과보고/04_완성자료/03_최종결과보고서.docx")]
}
for s in stages:s["nextFiles"]=[item(label,path) for label,path in handoff.get(s["id"],[])]
flow={"version":2,"course_id":SCENARIO["course_id"],"title":SCENARIO["title"],"workshop":{"date":SCENARIO["workshop_date"],"start":SCENARIO["workshop_start"],"end":SCENARIO["workshop_end"],"minutes":SCENARIO["workshop_minutes"]},"break":{"minutes":10,"afterStage":"content"},"fictional":{"year":2027,"courseHours":12,"population":240},"stages":stages}
(HERE/"01_시연흐름.json").write_text(json.dumps(flow,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"stages":len(stages),"prompts":sum(len(s["prompt"]["sections"]) for s in stages),"stage_minutes":sum(s["minutes"] for s in stages),"break_minutes":10,"total_minutes":sum(s["minutes"] for s in stages)+10},ensure_ascii=False))
