#!/usr/bin/env python3
"""번호순 시연 자료와 요청문 갱신. 표준 라이브러리만 사용."""
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
SCENARIO=json.loads((HERE/"06_시나리오기준.json").read_text())
FILE_NAMES = json.loads((ROOT / "07_제작관리/33_자료명칭.json").read_text(encoding="utf-8"))
SPEC=[
('start', '00', '강의안내', 10, '월간 보고 20건에 44시간. 교육으로 어디까지 줄일 수 있을까요?', '운영지원팀의 월간 보고를 예로 듭니다. 무엇을 연습시킬지 정하고, 그 연습이 실제 업무에 도움이 됐는지 살펴봅니다.', []),
('research', '01', '교육동향조사', 20, '경영진의 말에서 교육팀이 물어볼 질문 찾기', '교원그룹 경영진이 공개적으로 강조한 내용과 그룹의 실행계획을 읽습니다. 사례 속 팀의 보고 업무에 적용한다면 무엇이 달라져야 할지, 현업에 물어볼 질문을 적습니다.', [('교육동향 조사보고서', '01_교육동향_조사보고서.md', 'author_example')]),
('needs', '02', '교육요구분석', 15, '자료 취합과 초안 작성 중 무엇을 먼저 연습할까요?', '설문에서는 초안 작성의 역량 격차가 가장 큽니다. 팀의 시간 기록과 인터뷰도 읽어보세요. 먼저 시험할 업무와 현업의 도움이 필요한 일을 검토표에 나눠 적습니다.', [('교육요구분석 보고서', '01_교육요구분석_보고서.md', 'author_example'), ('교육과 업무 지원 검토표', '02_개입선정_검토표.md', 'author_example')]),
('design', '03', '교육과정설계', 20, '자료 취합을 고른 팀에 어떤 연습이 필요할까요?', '참가자는 자료 취합 사례를 읽고 보고서 초안의 빈칸을 채운 뒤 자기 팀의 과제를 고릅니다. 30분 동안 어느 대목을 강사가 보여주고 어디서 직접 해보게 할지 정합니다.', [('교육과정 설계안', '01_교육과정_설계안.md', 'author_example'), ('대표 학습 활동지', '02_대표학습구간_활동지.md', 'author_example')]),
('content', '04', '교육자료제작', 10, '같은 사례로 설명용 슬라이드와 실습용 활동지 만들기', '슬라이드에서 자료 취합 사례를 설명한 뒤 HTML 활동지를 엽니다. 참가자 자리에 앉았다고 생각하고 4주 계획을 한 번 작성해 저장해 보세요.', [('PPT 강의자료', '01_AX과제선정_강의자료.pptx', 'author_example'), ('HTML 학습활동', '02_AX과제선정_학습활동.html', 'author_example')]),
('operations', '05', '교육운영', 35, '참가자의 질문을 받고 다음 공지에 답하기', '참가자 화면에서 교육 자료를 열고 질문을 올립니다. 진행자 화면에서 답하고, 투표와 퀴즈를 진행합니다. 남은 질문 중 하나를 골라 교육 후 설문에서도 같은 어려움이 보이는지 살펴봅니다.', [('교육 운영 페이지', '01_교육운영페이지.html', 'author_example')]),
('evaluation', '06', '교육결과분석', 25, '보고 시간이 줄었을 때, 오류도 줄었을까요?', '운영 중 나온 질문을 설문 후기와 대조합니다. 군집도에서 대표 후기를 눌러 응답자가 어떤 도움을 바랐는지 읽어보세요. 행동 점수와 팀의 처리시간·오류율은 각각의 비교표에서 확인합니다.', [('평가 질문별 결과', '02_평가질문별결과.html', 'executed'), ('분석 수치와 표본', '01_평가요약.json', 'executed')]),
('report', '07', '결과보고', 5, '다음 기수에서 바꿀 한 가지 결정하기', '평가 결과를 근거로 바꿀 활동을 하나 고릅니다. 최종 보고서에 그 이유를 적고, 다음 기수 참가자가 읽을 활동지 문장까지 고쳐봅니다.', [('최종 보고서', '02_최종결과보고서.html', 'author_example'), ('Word 보고서', '03_최종결과보고서.docx', 'author_example'), ('차기 활동지 개정 예시', '05_차기활동지_개정예시.md', 'author_example')])
]
def rel(p): return p.relative_to(ROOT).as_posix()
def item(label,path,kind=None):
    basename = Path(path).name
    name = FILE_NAMES.get(basename, basename)
    x={"label":name.rsplit(".", 1)[0].replace("_가상", "_"),"path":path,"filename":name}
    if label != x["label"]:
        x["description"] = label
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
        inputs.append(item("평가 분석 코드",rel(base/"06_분석실행.py"),"py"))
    if sid=="report":
        inputs.append(item("평가 메모 예시", "12_시연/06_교육결과분석/04_완성자료/02_질문별_결과해설.md","md"))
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
            ("09_임베딩군집_스니펫.py", "저장한 E5 벡터로 후기 군집 재현", "VS Code에서 저장소를 열고 실행하세요. 군집도.svg에서 대표 후기를 고른 뒤 문장별_군집.csv의 응답 ID를 개선안에 적습니다."),
            ("10_문장임베딩_스니펫.py", "새 문장을 E5 벡터로 변환", "모델을 준비한 Python 환경에서 설문 CSV의 comment 열을 읽습니다. 생성된 내_문장임베딩.json은 군집 코드의 입력입니다."),
        ]:
            path=profile/name
            snippets.append({"kind":"python","label":label,"target":"VS Code의 .py 파일","source":rel(path),
                             "text":path.read_text(encoding="utf-8"),"instructions":instructions})
        inputs.append(item("후기의 저장된 E5 문장 벡터",rel(profile/"05_문장별모델값.json"),"json"))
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
"operations":[("내 운영 요약 작성 양식","12_시연/05_교육운영/02_준비자료/06_운영기록_요약양식.md"),("다음 분석용 교육 참여 기록","12_시연/06_교육결과분석/02_준비자료/01_가상교육참여.csv"),("다음 분석용 수강 후 설문","12_시연/06_교육결과분석/02_준비자료/02_가상반응설문.csv")],
"evaluation":[("개선안에 첨부할 후기 프로파일 요약","12_시연/06_교육결과분석/15_후기프로파일/02_분석요약.json"),("후기별 원문·모델값","12_시연/06_교육결과분석/15_후기프로파일/03_후기별결과.csv"),("평가 메모 예시 · 개선안과 해석 조건","12_시연/06_교육결과분석/04_완성자료/02_질문별_결과해설.md"),("보고서에 첨부할 평가 요약 사본","12_시연/07_결과보고/02_준비자료/04_평가요약.json")],
"report":[("개정할 기존 활동지","12_시연/03_교육과정설계/04_완성자료/02_대표학습구간_활동지.md"),("최종 보고서 Markdown","12_시연/07_결과보고/04_완성자료/01_최종결과보고서.md"),("최종 보고서 Word","12_시연/07_결과보고/04_완성자료/03_최종결과보고서.docx")]
}
for s in stages:s["nextFiles"]=[item(label,path) for label,path in handoff.get(s["id"],[])]
flow={"version":2,"course_id":SCENARIO["course_id"],"title":SCENARIO["title"],"workshop":{"date":SCENARIO["workshop_date"],"start":SCENARIO["workshop_start"],"end":SCENARIO["workshop_end"],"minutes":SCENARIO["workshop_minutes"]},"break":{"minutes":10,"afterStage":"content"},"fictional":{"year":2027,"courseHours":12,"population":240},"stages":stages}
(HERE/"01_시연흐름.json").write_text(json.dumps(flow,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"stages":len(stages),"prompts":sum(len(s["prompt"]["sections"]) for s in stages),"stage_minutes":sum(s["minutes"] for s in stages),"break_minutes":10,"total_minutes":sum(s["minutes"] for s in stages)+10},ensure_ascii=False))
