#!/usr/bin/env python3
"""Reuse the established operations runtime; adapt public course content only."""
from pathlib import Path
import hashlib, json, re, shutil
ROOT=Path(__file__).resolve().parents[3]
OLD=ROOT/"11_시연강의/03_운영시연"
MOD=ROOT/"12_시연/05_교육운영"
OUT=MOD/"04_완성자료"; PREP=MOD/"02_준비자료"
OUT.mkdir(parents=True,exist_ok=True);PREP.mkdir(parents=True,exist_ok=True)
copied={}
for name in ["03_화면.css","04_데이터베이스.sql","05_공개설정.js","06_Supabase클라이언트.js","07_오픈소스고지.txt"]:
    shutil.copyfile(OLD/name,OUT/name)
    assert (OLD/name).read_bytes()==(OUT/name).read_bytes()
    copied[name]={"byte_identical":True,"sha256":hashlib.sha256((OUT/name).read_bytes()).hexdigest()}
for original,new in [("01_운영페이지.html","03_기존운영화면.html.txt"),("02_운영.js","04_기존운영.js.txt"),("03_화면.css","05_기존화면.css.txt")]:
    shutil.copyfile(OLD/original,PREP/new)
page=(OLD/"01_운영페이지.html").read_text()
def replace(old,new):
    global page
    assert old in page,old[:80]
    page=page.replace(old,new)
replace("../08_디자인/","../../../11_시연강의/08_디자인/")
replace("../01_발표/01_시연슬라이드.html","../../00_강의안내/02_시연따라보기.html")
replace('href="00_시연안내.md"','href="../01_진행안내.md"')
replace('href="03_화면.css">','href="03_화면.css"><link rel="stylesheet" href="../../../11_시연강의/08_디자인/05_Astryx보완.css"><link rel="stylesheet" href="08_AX운영보완.css">')
replace("2027 AI 활용 리더십 과정","우리 팀 AX 과제 도출 및 수행")
replace("2027년 가상 AI 활용 리더십 과정","2027년 팀장 교육")
replace("<title>우리 팀 AX 과제 도출 및 수행 · 가상 교육안내</title>", "<title>01_교육운영페이지</title>")
replace("2027 LEADERSHIP DEVELOPMENT","2027 AX LEARNING PROGRAM")
replace("AI 활용<br>리더십 과정","우리 팀의 AX 과제<br>도출 및 수행")
replace("AI 결과의 근거 검토와<br>리더의 판단·코칭·협업 역량 개발","매달 되풀이하는 일 중 하나를 골라<br>AI로 4주 동안 시험해 봅니다.")
replace("가상 8개 업무 맥락의 리더","팀장과 리더")
replace("근거 검토 · 대안 비교<br>행동 피드백 · 협업 계획","먼저 바꿀 업무 고르기<br>4주 동안 시간과 오류 비교")
replace("차시별 3시간 운영 · 학습 목표와 제출물 연계","한 차시는 3시간입니다. 매 차시 활동지를 이어서 작성합니다.")
sessions=[
("1차시","8. 3.","우리 팀의 AX 과제 찾기","실적 보고의 어느 단계에 시간이 많이 드는지 살펴봅니다.","업무 단계표·세 후보 비교·선택 이유"),
("2차시","8. 4.","작은 시험과 실행계획 세우기","취합 사례를 참고해 내 과제의 범위와 4주 일정을 정합니다.","4주 실행계획·지원 요청 목록"),
("3차시","8. 6.","AI 결과 확인하고 고치기","AI 초안의 숫자와 설명을 원문과 대조해 고칩니다.","수정 기록·검토 체크리스트"),
("4차시","8. 7.","현업에서 적용하고 성과 살피기","담당자와 점검일을 정하고 시험을 계속할 조건을 적습니다.","측정·점검 계획·유지·수정·중단 조건")]
schedule="".join('<article class="schedule-item"><div class="schedule-date"><span>%s</span><strong>%s</strong></div><div><h3>%s</h3><p>%s</p></div><div class="deliverable"><span>개인 작성 결과</span><strong>%s</strong></div></article>'%s for s in sessions)
page,n=re.subn(r'(<div class="schedule-list">).*?(</div><p class="small">사례의 교육 일정)',lambda m:m[1]+schedule+m[2],page,count=1,flags=re.S);assert n==1
materials='''<section class="course-section" id="materials" aria-labelledby="materials-title"><div class="section-heading"><p class="eyebrow">LEARNING RESOURCES</p><h2 id="materials-title">학습자료</h2><a href="12_워크숍안내.html">워크숍 참가 안내 · 조와 공간 찾기</a> · <a href="../../02_교육요구분석/06_HRD요구분석시연/08_원본대조_참가자활동지.html">직후 평가 · 원본 대조 활동지와 즉시 피드백 퀴즈</a><p>2차시에는 운영지원팀의 사례를 보고 내 과제와 4주 계획을 작성합니다.</p></div><div class="resource-grid">
<a class="resource" href="../../04_교육자료제작/04_완성자료/01_AX과제선정_강의자료.pptx" download="01_팀장과제선정_강의자료.pptx"><span>PPTX 강의자료</span><h3>01_팀장과제선정_강의자료</h3><p>자료 취합을 먼저 고른 이유와 시험 계획 예시</p></a>
<a class="resource" href="../../04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html" target="_blank" rel="noopener"><span>HTML 활동지</span><h3>02_팀장과제선정_활동지</h3><p>브라우저에서 과제를 고르고 계획을 저장하세요.</p></a>
<a class="resource" href="../../04_교육자료제작/02_준비자료/04_AX과제선정_빈활동지.md" target="_blank" rel="noopener"><span>빈 활동지</span><h3>04_팀장과제선정_빈활동지</h3><p>파일에 직접 작성할 때 쓰세요.</p></a>
<a class="resource" href="../../03_교육과정설계/04_완성자료/01_교육과정_설계안.md" target="_blank" rel="noopener"><span>과정 설계안</span><h3>01_교육과정_설계안</h3><p>4차시·12시간의 목표와 확인 기준</p></a></div></section>'''
page,n=re.subn(r'<section class="course-section" id="materials".*?(?=<section class="course-section" id="activities")',lambda _:materials+"\n",page,count=1,flags=re.S);assert n==1
replace("기준 검토, 사례 판단, 피드백과 수정에 필요한 자료","기준 검토, 후보 비교와 실행계획 작성에 필요한 자료") if "기준 검토, 사례 판단, 피드백과 수정에 필요한 자료" in page else None
replace("완성 예시 검토 후 새로운 사례에 적용하고 판단 수정","자료 취합 사례를 읽고 다른 후보의 계획을 직접 써 봅니다.")
replace("근거의 위치, 누락 정보, 적용 조건 검토","자료 취합을 고른 이유를 표에서 찾습니다.")
replace("대안 비교와 검토 의견을 활동지에 기록","세 후보를 비교해 내 선택과 아직 궁금한 점을 적습니다.")
replace("피드백·수정","기준 검토·수정")
replace("동료 의견 반영 후 업무 적용 계획 보완","다섯 기준에 비춰 계획에서 한 곳을 고칩니다.")
replace('<ol class="preparation-list">','<aside class="panel" aria-labelledby="announcement-title"><h3 id="announcement-title">운영공지</h3><p>2차시에는 자료 취합, 보고 초안, 검토 중 먼저 시험할 일을 고릅니다. 활동지에 내가 연습할 일과 자료 사용 승인이나 공통 양식을 맡아 줄 사람을 적어 주세요.</p><p>질문은 아래 게시판에 남겨 주세요.</p></aside><ol class="preparation-list">')
replace("QUESTIONS & FEEDBACK","QUESTIONS & PARTICIPATION")
replace("우선 적용 업무","먼저 시험할 AX 후보")
replace("만족도가 높으면 현업 행동도 바뀌었다고 판단할 수 있는가?","보고 시간이 줄었습니다. 다음 달 적용 범위를 정하기 전에 무엇을 확인할까요?")
replace("응답은 현재 시연방에 저장됩니다.","응답은 현재 시연방에 저장됩니다.")
replace("출석, 학습활동, 현업 행동을 각각 확인","수업이 끝나면 내 계획과 첫 점검일을 다시 보세요.")
replace("총 12시간 중 9.6시간 이상 참석 시 수료 처리","4차시 총 12시간의 참여 여부는 출석 기록에서 확인합니다.")
replace("출석 기준","참여 기록")
replace("근거의 적절성, 판단 이유, 피드백 반영 여부 확인","내 파일에서 선택 이유와 사용할 자료, 담당자, 일정, 측정 방법을 확인하세요.")
replace("적용 과제, 담당, 기한, 완료 기준을 실행표에 기록","4주 뒤에는 보고 한 건에 걸린 시간과 최종 오류율을 시험 전(건당 132분, 20건 중 4건)과 비교합니다. 다른 팀에 양식을 건넬 때는 그대로 쓸 항목과 예외를 함께 표시하세요. 사례의 추적평가일은 2027. 11. 2.입니다.")
replace("2027년 가상 교육과정의 학습자료와 참여 안내","우리 팀 AX 과제 도출 및 수행 · 2027년 팀장 교육")
replace("2027년 가상 교육과정","2027년 팀장 교육")
replace("제작·시연 안내","제작·운영 안내")
replace("강의 화면","시연 따라보기")
replace("가상 별칭","별칭")
replace("가상 사례 또는 교육 내용에 관한 질문 입력","사례나 교육 내용에 관해 질문을 남기세요")
replace("강의용 가상 교육안내","교육 운영 안내")
# Make every anchor destination programmatically focusable without altering runtime IDs.
page=re.sub(r'<section ((?:class="[^"]+" )?id="(?:overview|schedule|participation|materials|activities|interaction|followup)")',r'<section tabindex="-1" \1',page)
(OUT/"01_교육운영페이지.html").write_text(page)
js=(OLD/"02_운영.js").read_text()
replacements={
"const pollLabels=['요구분석','콘텐츠','교육운영','평가'];":"const pollLabels=['자료 취합','보고 초안','검토 지원','조건 확인 먼저'];",
"['판단 가능','행동 자료의 별도 확인 필요']":"['줄어든 시간만 확인한다','최종 오류와 검토 조건도 확인한다']",
"맞습니다. 현업에서 행동이 바뀌었는지는 별도 행동 기록을 살펴봐야 합니다.":"맞습니다. 최종 오류가 늘었는지, 예외 문서를 담당자가 검토할 수 있는지 확인하고 다음 시험 범위를 정하세요.",
"만족도는 수업을 어떻게 느꼈는지 알려 줍니다. 실제 행동이 달라졌는지는 따로 측정하세요.":"보고서는 빨리 만들었어도 오류가 늘었을 수 있습니다. 최종 문서와 담당자의 검토 기록을 열어 보세요.",
"2027 AI 활용 리더십 과정":"우리 팀 AX 과제 도출 및 수행",
"AI가 추천한 교육이 실제 문제를 해결할지 어떻게 확인하나요?":"자료 취합을 먼저 시험하려면 어떤 조건을 확인해야 하나요?",
"어디에서 일이 막혔나요? 연습하면 나아질 일과 권한이나 도구를 바꿔야 풀릴 일을 각각 찾아보세요.":"원본 실적표를 열 수 있나요? 팀마다 같은 단위를 쓰는지, 예외 문서는 누가 최종 검토할지도 확인해 보세요.",
"synthetic_course_id:null,note:":"synthetic_course_id:null,course_context_id:'SYN_AX_PRODUCTIVITY_2027_01',note:",
"지금 운영 화면의 집계·질문 기록. 240명 가상 리더 평가와 별도.":"현재 시연방의 질문·답변과 응답 집계"
}
for old,new in replacements.items():
    assert old in js,old
    js=js.replace(old,new)
js=js.replace("'운영화면_미리보기.json':'운영시연_실제기록.json'", "'01_교육운영_미리보기.json':'02_교육운영_현장기록.json'")
(OUT/"02_운영.js").write_text(js)
css="""
/* AX content adaptation. The established runtime and theme remain in use. */
body{font-size:1rem}
*{min-inline-size:0}
p,li,label,dt,dd,summary,input,textarea,button,.small,.muted,.state,.resource p,.resource>span,.room-meta,.room-meta button,.question .meta,.deliverable span,.deliverable strong,.schedule-item p,.schedule-date span,.preparation-list span,.header-link,.section-nav a,#notice{font-size:1rem}
.site-header{min-block-size:4.5rem;height:auto;padding-block:1rem;flex-wrap:wrap;gap:1rem}
.brand-sub{font-size:1rem}
.site-header .header-link{margin-inline-start:auto}
.section-nav{top:var(--ops-header,4.5rem)}
html{scroll-padding-block-start:var(--ops-anchor,9rem)}
.intro h1{font-size:clamp(2rem,4vw,3.5rem);overflow-wrap:anywhere;word-break:keep-all}
.intro{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:3rem}
.form-grid,.work-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.resource-grid{grid-template-columns:repeat(4,minmax(0,1fr))}
.astryx-button{font-size:1rem;min-block-size:2.75rem;max-inline-size:100%;white-space:normal}
.astryx-button span{white-space:normal;overflow-wrap:anywhere}
#room-title,.course-summary dd,.resource,.schedule-item h3{overflow-wrap:anywhere}
section[tabindex="-1"]:focus:not(:focus-visible){outline:none}
@media(max-width:60rem){.work-grid{grid-template-columns:minmax(0,1fr)}.resource-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:41rem){.intro,.form-grid{grid-template-columns:minmax(0,1fr)}.intro h1{font-size:2rem}.resource-grid{grid-template-columns:minmax(0,1fr)}.site-header{padding-inline:1rem}.brand{font-size:1.125rem}.brand-sub{font-size:1rem}.section-nav a{font-size:1rem}.connection-bar{flex-wrap:wrap}.bar-row{grid-template-columns:6.25rem minmax(0,1fr) 2.75rem;gap:.5rem;font-size:1rem}.room-meta button,.state,.connection-bar button{font-size:1rem}}
"""
(OUT/"08_AX운영보완.css").write_text(css)
supplement="""/* Observe sticky content height without altering the established server runtime. */
(function(){const header=document.querySelector('.site-header'),nav=document.querySelector('.section-nav');function size(){document.documentElement.style.setProperty('--ops-header',header.getBoundingClientRect().height+'px');document.documentElement.style.setProperty('--ops-anchor',(header.getBoundingClientRect().height+nav.getBoundingClientRect().height+16)+'px');}if(window.ResizeObserver){const o=new ResizeObserver(size);o.observe(header);o.observe(nav);}window.addEventListener('resize',size);nav.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'),target=a&&document.getElementById(a.hash.slice(1));if(target)target.focus({preventScroll:true});});size();})();"""
(OUT/"09_AX운영보완.js").write_text(supplement)
page=page.replace('<script src="02_운영.js"></script>','<script src="02_운영.js"></script><script src="09_AX운영보완.js"></script>')
(OUT/"01_교육운영페이지.html").write_text(page)
record={"source":"11_시연강의/03_운영시연","copied_assets":copied,"runtime_changes":"course labels, poll/quiz/example text, export course context only","database_changes":False,"browser_realtime_observation":"not performed for this AX page","warning":"The existing runtime's prior validation is not new-page browser validation."}
(OUT/"10_재사용기록.json").write_text(json.dumps(record,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"page":str((OUT/"01_교육운영페이지.html").relative_to(ROOT)),"copied_assets":len(copied),"public_config_byte_identical":copied["05_공개설정.js"]["byte_identical"],"browser_observation":"not performed"},ensure_ascii=False))
