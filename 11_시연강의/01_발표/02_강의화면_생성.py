#!/usr/bin/env python3
"""실제 자료·결과와 강의용 작성 예시를 묶어 독립 HTML 발표 화면을 만듭니다."""
from pathlib import Path
from html import escape
import csv
import argparse
import hashlib
import json
import re

HERE = Path(__file__).resolve().parent
BASE = HERE.parent
ROOT = BASE.parent
QDIR = BASE / '04_계량평가/08_결과'
TDIR = BASE / '05_텍스트분석'
RDIR = BASE / '02_리서치설계'

def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))

def read_csv(path):
    with path.open(encoding='utf-8-sig') as stream:
        return list(csv.DictReader(stream))

q = read_json(QDIR / '01_발표용요약.json')
t = read_json(TDIR / '17_발표용핵심.json')
stm = read_json(TDIR / '07_실행결과/02_STM/09_STM_실행요약.json')
kote_examples = read_json(TDIR / '07_실행결과/03_KOTE_예문/01_KOTE_문서별결과.json')
topic_docs = read_csv(TDIR / '07_실행결과/02_STM/04_토픽별대표원문.csv')
content_words = read_csv(TDIR / '07_실행결과/02_STM/05_직무별표현_별도모형.csv')
needs = read_json(RDIR / '09_니즈요약_결과.json')
assert q['execution_status'] == 'executed'
assert t['status'] == 'executed_on_mac_and_results_transferred'
assert stm['status'] == 'executed'

def link(label, href, cls=''):
    return f'<a href="{escape(href, quote=True)}" target="_blank" rel="noopener" class="{cls}">{escape(label)}</a>'

def action(label, href):
    return link(label, href, 'action')

def prompt_button(label, key, secondary=True):
    return f'<button type="button" class="action{" secondary" if secondary else ""}" data-prompt="{key}">{escape(label)}</button>'

def actions(*items):
    return '<div class="actions">' + ''.join(items) + '</div>'

def metric(number, unit='', caption='', accent=False):
    return f'<div><div class="big-number{" accent" if accent else ""}">{number}<span class="unit">{unit}</span></div><p class="metric-caption">{caption}</p></div>'

def notes(*paragraphs, resources=()):
    output = '<ul class="notes-list">' + ''.join(f'<li>{p}</li>' for p in paragraphs) + '</ul>'
    if resources:
        output += '<div class="notes-resources"><strong>이 장면의 자료</strong>' + ''.join(link(label, href) for label, href in resources) + '</div>'
    return output

svg_sources = []
def svg(path, prefix, label):
    text = path.read_text(encoding='utf-8')
    start = text.index('<svg')
    text = text[start:]
    text = re.sub(r'<metadata>.*?</metadata>', '', text, flags=re.S)
    ids = re.findall(r'\bid="([^"]+)"', text)
    for old in sorted(ids, key=len, reverse=True):
        new = prefix + '-' + old
        text = text.replace(f'id="{old}"', f'id="{new}"')
        text = text.replace(f'url(#{old})', f'url(#{new})')
        text = text.replace(f'href="#{old}"', f'href="#{new}"')
    text = text.replace('*{stroke-linejoin:', f'#{prefix}-root *{{stroke-linejoin:')
    text = text.replace('<svg ', f'<svg id="{prefix}-root" role="img" aria-label="{escape(label, quote=True)}" ', 1)
    assert '<script' not in text.lower()
    svg_sources.append({'path': str(path.relative_to(ROOT)), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'id_prefix': prefix})
    return text

def chart(path, prefix, label):
    return '<div class="chart-area">' + svg(path, prefix, label) + '</div>'

source_cards = '../02_리서치설계/01_출처카드.md'
needs_source = '../02_리서치설계/09_니즈요약_결과.json'
quant_viewer = '../04_계량평가/08_결과/18_결과둘러보기.html'
text_viewer = '../05_텍스트분석/10_텍스트결과보기.html'
ops_viewer = '../03_운영시연/01_운영페이지.html'
slides = []
def add(id, section, title, content, note, *, theme='', source='', state='강의 구성', eyebrow=None):
    slides.append(dict(id=id, section=section, title=title, content=content, note=note, theme=theme, source=source, state=state, eyebrow=eyebrow or section))

add('opening', '도입', 'AI를 활용한\nHRD 업무 설계와 실행',
    '<div class="cover-body"><p class="lead">요구분석부터 교육 운영·평가까지 연결하는 실무 시연</p><div class="cover-event"><p class="cover-date">2026년 12월 9일 (수)</p><p class="cover-time">15:00–17:30 · 150분</p><p class="cover-speaker">강사 한충석</p></div><div class="cover-flow" aria-label="강의 흐름">'+''.join(f'<span>{item}</span>' for item in ['요구분석','설계','개발','운영','평가'])+'</div></div>',
    notes('교원그룹 인재개발팀 워크숍. 2026년 12월 9일 15:00–17:30, 총 150분.','외부 환경 조사, 내부 요구분석, 개입 선정, 교육 운영, 평가와 보고를 하나의 업무 흐름으로 구성.','도입 10분 안에서 강사 소개와 주요 산출물 개관 진행. 강사 소개 추가에 따른 전체 시간 연장 없음.','현장 시연 150분과 사후 재현 실습 약 180분, 사례 속 2027년 가상 과정 12시간을 구분.',resources=[('150분 운영안','../01_강의운영안.md')]),
    theme='navy cover', eyebrow='교원그룹 인재개발팀 워크숍', source='VS Code · Codex CLI · Herdr 시연 / ChatGPT Enterprise 사후 실습',state='2026.12.09')

add('instructor', '도입', '한충석',
    '<div class="instructor-layout"><img class="instructor-portrait" src="../09_강사소개/01_프로필.jpg" width="953" height="1280" alt="강사 한충석 프로필 사진"><div class="instructor-summary"><p class="instructor-focus">HRD · 조직문화 · People Analytics</p><p class="instructor-education">서울대학교 산업인력개발학과 석사<br>동 대학원 박사과정 재학</p><div class="instructor-activities"><section><h3>2026 강의·발표</h3><ul><li>한국인사관리협회</li><li>HR after AI · 7월</li><li>PA | AI Connect · 11월</li></ul></section><section><h3>2026 기고·기사</h3><ul><li>월간HRD · 기고</li><li>월간 인사관리 · 기고</li><li>HR Insight · 발표 소개 기사</li></ul></section></div>'+actions(action('상세 프로필 · HCS','https://01chungee10.github.io/hcs-profile/'),link('공개 GitHub 프로젝트','https://github.com/01chungee10?tab=repositories','instructor-github'))+'</div></div>',
    notes('HRD·조직문화·People Analytics와 생성형 AI의 실무 활용을 중심으로 강의. 개인의 연구와 실무 경험을 바탕으로 진행.','서울대학교 산업인력개발학과 석사, 현재 동 대학원 박사과정 재학. 현재 소속은 현대제철로 간략히 표기하고 회사 로고·직급을 주된 소개 요소로 사용하지 않음.','2026년 한국인사관리협회 강의. HR after AI 2026(7월 1일) 발표·패널 참여, PA | AI Connect 2026(11월 6일) 발표.','월간HRD 2026년 10월호 HRD REVIEW 「우리는 왜 AI를 쓰고 있는가」(132–133쪽), 월간 인사관리 2026년 10월호 「AI 에이전트 위임, HR 조직설계자로」(66–69쪽) 기고.','HR Insight 2026년 12월호 「HR, AI로 새로운 가치를 만들어가다!」는 윤은선 기자가 작성한 발표 소개 기사. 본인 기고와 구분.',resources=[('강사 소개와 활동 근거','../09_강사소개/00_강사소개와출처.md'),('HR after AI 2026','https://hrai.edaily.co.kr/'),('PA | AI Connect 2026','https://www.offpiste.ai/paai2026'),('HR Insight 발표 소개 기사','https://www.hrinsight.co.kr/view/view.asp?bi_pidx=39731&in_cate=115')]),
    theme='instructor',eyebrow='강사 소개',source='현대제철 재직 · 개인의 연구와 실무 경험을 바탕으로 강의 진행',state='연구 · 강의 · 실무')

agenda=[('15:00','도입','10','강사 소개·주요 산출물'),('15:10','리서치·요구분석','35','외부·내부 근거 연결'),('15:45','개입·교수설계','20','목표·활동·평가 연결'),('16:05','콘텐츠','10','한 구간 사용·수정'),('16:15','휴식','10','16:25 재개'),('16:25','교육 운영','35','제작·게시·참여'),('17:00','평가','25','질문에 맞는 결과 읽기'),('17:25','보고·현업 적용','5','현업 적용 과제')]
add('today', '도입', '150분 시연 구성',
    '<div class="timeline">'+''.join(f'<div class="time-item {"focus" if d in ["35","20","25"] else ""}"><p class="time">{start}</p><h3>{name}</h3><p class="duration">{d}<span class="small">분</span></p><p>{desc}</p></div>' for start,name,d,desc in agenda)+'</div>',
    notes('리서치·요구분석·개입 설계에 55분 배정. 외부 근거와 사내 자료를 결합하여 적절한 개입 선정.','콘텐츠는 한 구간의 학습 행동과 피드백을 검토하고, 운영에서는 참여·기록·게시 과정을 시연.','평가에서는 분석 질문, 사용 자료, 실제 결과와 해석 조건을 연결. 긴 모형 적합은 사전 실행 결과와 재실행 코드 활용.'),
    source='합계 150분 · 사례 속 리더 교육 12시간과 구분',state='진행 순서')

add('one-case', '도입', '하나의 사례로 연결하는 HRD 업무',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">가상 리더 과정</span><p class="highlight-line">AI 비교표의<br><strong class="accent">근거와 판단 검토</strong></p><p>근거 검토 행동을<br>학습 활동과 평가에 연결</p></div><div class="surface stack-loose"><p class="mini-label">단계별 검토 기준</p><h3>확인한 근거</h3><h3>판단의 수정 내용</h3><h3>다음 단계의 입력 자료</h3></div></div>',
    notes('주 사례는 AI가 작성한 대안 비교표의 근거 검토. 요구분석에서 선정한 행동을 교수설계·학습 활동·운영 안내·평가 기준까지 연결.','자료 접근과 권한 문제를 비교 사례로 활용. 학습을 통한 수행 개선과 업무 조건의 개선을 함께 검토.','내부 자료와 교육생은 모두 가상. 실제 조직에 대한 진단 결과와 구분.'),
    state='가상 사례')

add('baseline', '리서치·요구분석', '요구분석의 입력 자료와 기준 시점',
    '<div class="number-strip">'+metric('240','명','전체 리더 명부',True)+metric('120','명','니즈 설문 응답')+metric('8','건','교육 요청')+metric('8','건','인터뷰')+'</div><div class="callout">요구분석에는 교육 전 자료만 사용</div>'+actions(action('첨부할 파일 보기','../02_리서치설계/10_첨부파일목록.json')),
    notes('가상 요구분석 기준일은 2027년 7월 27일. 실제 외부 자료의 확인 시점은 2026년 12월 1일이며, 미래 사건의 예측 자료가 아님.','전체 명부 240명과 설문 응답 120명 구분. 인터뷰 8건은 원인 탐색을 위한 가상 진술로, 관찰 빈도나 발생률로 해석하지 않음.','이 단계에서는 사전 자료만 사용. 교육 출결·사후 설문·사후 점수는 평가 단계에서 확인.',resources=[('니즈 자료 읽기','../../10_시나리오실습/02_가상니즈/00_자료읽기.md'),('실제 재집계 결과',needs_source)]),
    source=link('원본 가상 CSV 재집계',needs_source),state='가상 자료 · 실제 집계')

add('research-question', '리서치·요구분석', '리서치 질문과 조사 범위 설정',
    '<div class="stack-loose"><p class="quote">“AI가 바꾸는 리더의 과업과<br>필요한 판단·지원 조건은 무엇인가?”</p><div class="grid three"><div class="step"><h3>조사 범위</h3><p>대상 · 과업 · 기준 시점</p></div><div class="step"><h3>근거의 종류</h3><p>관측 · 전망 · 해석</p></div><div class="step"><h3>남길 결과</h3><p>주장 · 위치 · 한계</p></div></div></div>'+actions(prompt_button('리서치 요청문 열기','research',False)),
    notes('ChatGPT의 사용 가능한 리서치 기능에서 조사 범위와 계획 확인. 대상 과업, 자료의 시점, 출처 우선순위와 반례를 명시.','특정 교육의 필요성을 전제하지 않고 변화한 업무와 필요한 판단·지원 조건을 조사.','실행 대기 시 준비된 출처 카드와 내부 자료를 검토. 사전 결과는 실행일과 확인 범위를 표시하고, Enterprise 기능은 해당 계정에서 확인.',resources=[('전체 리서치 프롬프트','../02_리서치설계/02_리서치_프롬프트.md'),('OpenAI Deep research 안내','https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt')]),
    source=link('공식 사용 안내','https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt'),state='현장 실행 장면')

add('source-cards', '리서치·요구분석', '외부 자료의 확인 범위와 HRD 검토 과제',
    '<div class="stack"><div class="source-row"><div class="year">ILO<br>2025</div><div><h3>직업과 과업의 AI 노출</h3><p>실직·개인 역량 측정과 구분</p></div><p>검토 과제: 사람이 확인할 과업</p></div><div class="source-row"><div class="year">OECD<br>2025</div><div><h3>일반 활용과 전문 개발 역량</h3><p>대상자에게 필요한 활용 수준 검토</p></div><p>검토 과제: 리더의 학습 행동</p></div><div class="source-row"><div class="year">OECD<br>2026</div><div><h3>작업조직·에이전트 활용</h3><p>학습과 업무 조건을 함께 검토</p></div><p>검토 과제: 자료 접근과 검토 책임</p></div></div>',
    notes('ILO 2025 자료는 직업·과업의 생성형 AI 노출을 다룸. OECD 2025 자료는 AI 훈련 공급과 일반 활용 역량을 검토하는 근거로 활용.','OECD 작업조직 자료는 2026년 11월 17일, 에이전트 활용 자료는 9월 16일 발행. 두 자료는 공식 초록을 확인한 범위로 표시. 고용노동부 2026년 기초역량 보도자료는 원본 묶음에 포함.','화면의 검토 질문은 HRD 적용을 위한 해석. 실제 조직의 수행 격차는 내부 자료로 별도 확인.',resources=[('전체 출처 카드',source_cards)]),
    source=link('출처·발행일·확인 범위',source_cards),state='실제 외부 출처')

add('codex-skill', '리서치·요구분석', '공개 리서치 스킬의 프로젝트 적용',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">K-Dense · MIT · v1.11</span><p class="quote">“외부 AI 노출 연구는<br>사내 리더의 역량 부족을<br>입증하는가?”</p><div class="code-line">$literature-review</div></div><div class="surface stack"><h3>프로젝트 적용 절차</h3><p>① 원본·라이선스 확인<br>② .agents/skills에 배치<br>③ 호출 후 근거·실행 상태 검토</p><div class="rule"></div><p class="small">공개 원본 13개 파일의 해시 검증<br>Mac Codex 정상 종료 · 124.75초</p></div></div>'+actions(prompt_button('스킬 호출문','codex'),action('프로젝트 적용 안내','../06_공개리서치스킬/00_프로젝트적용안내.md'),action('실제 결과','../06_공개리서치스킬/05_근거검토_실제결과.md')),
    notes('공개 K-Dense literature-review v1.11의 고정 커밋을 프로젝트 .agents/skills/literature-review에 배치. 원본 스킬·지원 파일·MIT 라이선스를 포함한 13개 파일의 해시 일치 확인.','VS Code에서 SKILL.md와 지원 스크립트 검토. 프로젝트 터미널에서 준비 명령 실행 후 Codex를 시작하고 $literature-review로 명시 호출. Herdr에서는 동일 프로젝트의 터미널 세션 관리.','2026년 12월 1일 맥북 Codex에서 스킬과 작업 절차를 읽고 ILO·OECD 발췌 및 공식 웹페이지 검토. 124.751초에 정상 종료, 보호한 원본 16개 유지. 공개 자료 2건의 제한된 근거 검토이며 체계적 문헌고찰 완료와 구분.','Codex 셸의 DOI 검증은 DNS 제약으로 미확정. 일반 맥북 터미널의 별도 실행에서는 3.674초에 DOI 등록·서지 2건 확인. 스킬 목록 선택 화면과 Herdr 내부 세션 조작은 이번 실행 증거에 미포함.',resources=[('프로젝트 적용 절차','../06_공개리서치스킬/00_프로젝트적용안내.md'),('실제 실행 검증','../06_공개리서치스킬/04_실행검증.json'),('근거검토 실제 결과','../06_공개리서치스킬/05_근거검토_실제결과.md')]),
    source=link('공개 스킬 적용·실행 증거','../06_공개리서치스킬/04_실행검증.json'),state='실제 Codex 실행 · 검토 범위 명시')

add('combine-inputs', '리서치·요구분석', '외부 환경과 가상 사내 자료의 통합',
    '<div class="grid two"><div class="surface stack"><h3>외부 자료</h3><p>과업과 업무 조건의<br>변화 검토</p><span class="pill">실제 연구·정책자료</span></div><div class="surface stack"><h3>내부 자료</h3><p>대상자가 보고한<br>업무 어려움 검토</p><span class="pill">가상 명부·설문·인터뷰</span></div></div><p class="callout">근거의 일치·상충 여부와 다른 설명 검토</p>'+actions(prompt_button('근거 통합 요청문 열기','synthesis',False)),
    notes('외부 리서치 결과, 사전명부, 교육 요청, 니즈 설문, 인터뷰 순으로 첨부. 파일명·행 수·분석 단위·ID·결측을 먼저 확인.','설문은 자기보고, 인터뷰는 원인 탐색을 위한 가상 진술로 해석. 직접 관찰한 수행 자료가 없으면 추가 확인 과제로 기록.','외부 변화와 내부 자료의 일치점, 상충하는 증거, 가능한 다른 설명을 함께 검토.',resources=[('근거 통합 프롬프트','../02_리서치설계/03_근거통합_프롬프트.md'),('첨부 파일 목록','../02_리서치설계/10_첨부파일목록.json')]),
    state='현장 분석 장면')

add('needs-signals', '리서치·요구분석', '학습 수요와 업무 장애 요인 구분',
    '<div class="grid two"><div class="stack">'+metric('37','/120명','의사결정 우선 학습 수요',True)+'<p class="small">학습 선호를 확인하는 자기보고</p></div><div class="stack">'+metric('31','/120명','타 부서 자료 접근 장애')+'<p class="small">접근 조건을 확인하는 자기보고</p></div></div><div class="rule"></div><p>자기보고와 실제 수행 격차 구분<br>업무 수행 자료와 접근 조건 추가 확인</p>',
    notes('가상 니즈 CSV를 실제 코드로 집계. 전체 명부 240명 중 응답자 120명이며, 의사결정 우선 학습 수요 37명·자료 접근 장애 응답 31명.','학습 선호와 객관적 역량 부족을 구분. 접근 장애는 실제 권한 부재·자료 탐색의 어려움·불명확한 절차로 나누어 추가 확인.','중요도와 자신감의 차이는 검증된 역량 격차 점수가 아님. 업무 수행 자료와 대조하여 개입 필요성을 판단.',resources=[('실제 집계',needs_source),('근거·개입 작성 예시','../02_리서치설계/06_시연결과_검토예시.md')]),
    source=link('가상 설문 120명 실제 집계',needs_source),state='가상 자료 · 실제 집계')

add('evidence-chain', '리서치·요구분석', 'HRD 시사점의 근거와 추가 확인 조건',
    '<div class="grid three"><div class="step"><p class="step-n">외부 근거</p><h3>과업 변화 가능성</h3><p>ILO의 과업 단위 AI 노출</p></div><div class="step"><p class="step-n">내부 단서</p><h3>비교표 검토의 어려움</h3><p>학습 수요 37명<br>인터뷰 2건</p></div><div class="step"><p class="step-n">HRD 판단</p><h3>근거 검토 연습의 필요성</h3><p>실제 보고서 표본에서<br>빠뜨리는 행동 확인</p></div></div><p class="callout">반대 증거와 추가 확인 조건을 함께 기록</p>',
    notes('N01은 근거 검토에 관한 요구 ID. 외부 근거, 인터뷰 SYN_INT_01·SYN_INT_05, 의사결정 학습 수요를 연결.','인터뷰 두 건을 전체 발생 빈도로 확대하지 않음. HRD 시사점은 근거에 대한 강사의 해석으로 표시.','실제 보고서 표본에서 누락된 근거와 검토 행동을 확인한 뒤 수행 격차 구체화. 반대 증거와 추가 확인 결과에 따라 설계 수정.',resources=[('근거 매트릭스','../02_리서치설계/12_근거매트릭스.json')]),
    source=link('N01 근거 연결 예시','../02_리서치설계/06_시연결과_검토예시.md'),state='작성자 해석 예시')

add('intervention-choice', '개입·교수설계', '교육과 업무 환경 개선의 조합',
    '<table class="data-table large-table"><thead><tr><th>확인한 문제 후보</th><th>연습할 것</th><th>함께 마련할 조건</th></tr></thead><tbody><tr><td>N01 · 근거 검토</td><td>주장과 원문 대조<br>누락·불확실성 표시</td><td>검토표 · 자료 목록<br>최종 검토 책임</td></tr><tr><td>N02 · 자료 접근</td><td>입력 가능·확인 필요 판단</td><td>접근권한 · 승인 기준<br>문의 창구</td></tr></tbody></table>'+actions(prompt_button('개입 선정 요청문 열기','intervention',False)),
    notes('교육, 직무 보조도구, 코칭·피드백, 업무 절차, 접근권한 개선을 함께 비교. 원인 미확인 시 소규모 진단 과제나 관찰을 우선 검토.','N01은 판단 연습·검토표·자료 접근·검토 책임을 조합. N02는 정책 부재인지, 기존 기준의 탐색·이해 문제인지에 따라 조치 구분.','현재 선택은 시연용 잠정 설계. 업무 영향·긴급성·비용·실행 가능성·근거의 충분성을 확인하여 최종 우선순위 결정.',resources=[('개입 선정 프롬프트','../02_리서치설계/04_개입선정_프롬프트.md')]),
    state='작성자 개입 예시')

add('alignment', '개입·교수설계', '학습 목표·활동·평가의 정렬',
    '<div class="grid three"><div class="surface stack"><p class="mini-label">목표</p><h3>근거와 추정의<br>구분</h3><p class="small">주장 4개의 근거·누락·다음 확인 표시</p></div><div class="surface stack"><p class="mini-label">활동</p><h3>비교표 검토와<br>검토표 작성</h3><p class="small">예시를 본 뒤 새 사례 판단</p></div><div class="surface stack"><p class="mini-label">평가</p><h3>새 사례의<br>검토 행동 확인</h3><p class="small">판단 근거와 수정 이유 확인</p></div></div>'+actions(prompt_button('교수설계 요청문 열기','design',False)),
    notes('목표에 수행 상황, 관찰 가능한 행동, 완료 기준 명시. 추상적인 이해 수준을 실제 제출물과 수행 기준으로 구체화.','근거 검토가 목표라면 활동과 평가에서도 검토 행동을 수행. 만족도와 용어 퀴즈는 해당 행동의 직접 증거와 구분.','Biggs의 정렬 원칙을 참고. 근거 위치·사실과 추정·누락과 불확실성·후속 확인의 네 기준은 작성자가 마련한 시연 기준.',resources=[('교수설계 전체 요청문','../02_리서치설계/05_교수설계_프롬프트.md'),('교육학 참고 근거',source_cards)]),
    source='설계 참고: Biggs(1996) · '+link('출처 카드',source_cards),state='작성자 설계 예시')

add('scaffolding', '개입·교수설계', '학습 경험에 따른 지원 수준 조절',
    '<div class="steps"><div class="step"><p class="step-n">시범</p><h3>완성 예시</h3><p>판단 과정과<br>근거 확인</p></div><div class="step"><p class="step-n">지원 연습</p><h3>일부 완성</h3><p>빈칸과 힌트를 활용한<br>기준 적용</p></div><div class="step"><p class="step-n">독립 수행</p><h3>새 사례</h3><p>동일 기준으로<br>독립적 판단</p></div><div class="step"><p class="step-n">수정</p><h3>피드백·수정</h3><p>수정 이유와<br>근거 설명</p></div></div><div class="callout">도구 설정과 새로운 판단 기준의 학습을 단계별로 분리</div>',
    notes('30분 학습 구간: 경험 연결 3분, 완성 예시 7분, 일부 완성 5분, 새 사례 8분, 피드백·수정 4분, 현업 적용 계획 3분.','판단과 절차 중심의 내용에 맞춰 지원을 단계적으로 축소. 도구 설정과 새로운 판단 기준의 학습을 동시에 요구하지 않도록 사전 준비.','Sweller의 인지 부담 관점과 Merrill의 문제 중심·시범·적용 원칙 참고. 설명과 근거를 가깝게 배치하고 경험자에게는 예외 사례 제공.',resources=[('30분 상세 설계 예시','../02_리서치설계/06_시연결과_검토예시.md')]),
    source='설계 참고: Sweller(1988), Merrill(2002)',state='작성자 설계 예시')

add('transfer', '개입·교수설계', '현업 적용 과제와 지원 조건 설계',
    '<div class="grid three"><div class="stack"><p class="mini-label">작은 적용 과제</p><h3>현업 보고서<br>한 건 검토</h3></div><div class="stack"><p class="mini-label">실행할 조건</p><h3>시간·자료·담당 역할<br>사전 지정</h3></div><div class="stack"><p class="mini-label">다음 확인</p><h3>2~4주 뒤<br>적용 행동 확인</h3></div></div><div class="surface"><p>학습 결과와 함께<br><strong>현업 적용 내용·장애 요인·지원 필요</strong> 확인</p></div>',
    notes('Baldwin과 Ford의 전이 관점을 참고하여 학습자·교육 설계·업무환경을 함께 고려. 현업 적용 기회와 상사의 점검 포함.','보고서 한 건의 근거 검토 흔적, 후속 확인 담당 역할, 판단 수정 이유를 기록. 자기평가·타인 관찰·작업 기록을 구분하여 확인.','2~4주 뒤 점검은 설계 제안. 실제 업무 주기와 적용 여건에 맞춰 점검 시점과 기준 조정.',resources=[('설계와 개입의 연결','../02_리서치설계/06_시연결과_검토예시.md')]),
    source='설계 참고: Baldwin & Ford(1988)',state='작성자 설계 예시')

add('content-demo', '콘텐츠', '짧은 학습 구간의 제작과 검토',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">작성자가 만든 HTML 예시</span><p class="highlight-line">AI 비교표의<br><strong class="accent">주장과 근거 검토</strong></p><p>문장 네 개의 판단과 근거 대조<br>피드백을 반영한 판단 수정</p></div><div class="surface stack-loose"><h3>검토 기준</h3><div class="statement"><span class="mark">1</span><p>학습자의 직접 판단</p></div><div class="statement"><span class="mark">2</span><p>판단 이유를 설명하는 피드백</p></div><div class="statement"><span class="mark">3</span><p>피드백에 따른 수정 기회</p></div></div></div>'+actions(action('학습 구간 열기','05_학습구간.html'),prompt_button('제작 요청문 열기','content')),
    notes('작성자가 준비한 HTML 예시. 현장에서 새로 생성한 AI 결과와 구분하며, 설계 결과와 제작 요청문으로 대체 제작 가능.','보고서 작성 도구 A·B의 초안 시간과 월 이용료를 검토. 미확인된 수정·검토 시간, 품질, 자료 처리 조건을 근거로 과장된 결론 수정.','모든 수치는 이 학습 구간을 위해 작성한 가상 기록. 전체 12시간 과정의 일괄 제작보다 한 구간의 작동과 학습 행동 확인에 집중.',resources=[('학습 구간','05_학습구간.html'),('제작 요청문','../02_리서치설계/11_학습구간_제작프롬프트.md')]),
    state='작성자 제작 예시')

add('break', '휴식', '휴식 및 운영 시연 준비',
    '<div class="align-center stack-loose"><div class="break-number">10<span class="break-unit">분</span></div><p class="lead">16:25 교육 운영 시연 재개</p><p>다음 시연: 교육 안내 페이지의<br>질문·응답·기록 연동</p></div>',
    notes('휴식 시간: 16:15~16:25, 10분.','강사 준비: 운영 페이지와 두 번째 클라이언트의 연결 상태 확인. 계정 정보와 비밀 키는 발표 화면에서 제외.','운영 시연에서는 준비된 프로젝트의 안내 문장 또는 질문 한 곳을 수정. 설치와 데이터베이스 초기 준비는 사전 완료.'),
    theme='navy',state='16:15–16:25')

add('operations-entry', '교육 운영', '교육 안내와 참여 기능의 통합',
    '<div class="grid three"><div class="surface stack"><p class="mini-label">교육 안내</p><h3>일정·목표·자료</h3><p>교육 일정과 학습자료의<br>접근 경로 제공</p></div><div class="surface stack"><p class="mini-label">참여</p><h3>질문·공감·투표</h3><p>질문과 의견의<br>실시간 수집</p></div><div class="surface stack"><p class="mini-label">후속 운영</p><h3>답변·기록·요약</h3><p>미해결 질문을<br>후속 안내에 반영</p></div></div>'+actions(action('운영 화면 열기',ops_viewer),prompt_button('운영 화면 제작 요청문','ops-build')),
    notes('일정·목표·학습자료·문의 창구를 한 페이지에 배치. 반복 안내와 문의 처리 등 HRD 운영 업무를 기준으로 기능 설명.','질문·공감·투표·퀴즈는 카훗·슬라이도의 참여 방식을 참고한 시연 범위. 완성된 서비스의 전체 기능과 구분.','실제 서버 연결 상태와 미리보기를 구분. 브라우저 안에서만 동작하는 미리보기는 다른 참가자와 동기화되지 않음.',resources=[('실제 운영 페이지',ops_viewer),('운영 준비 안내','../03_운영시연/00_시연안내.md')]),
    state='현장 운영 장면')

add('tool-roles', '교육 운영', '시연 환경과 도구별 역할',
    '<div class="diagram"><div class="diagram-box"><div class="symbol">VS Code</div><h3>자료와 변경 내용 검토</h3><p>원본·프롬프트·코드 확인<br>수정 파일과 결과 검토</p></div><div class="diagram-box"><div class="symbol">Codex CLI</div><h3>스킬 호출과 작업 실행</h3><p>공개 리서치 스킬 호출<br>파일 수정·명령·결과 확인</p></div><div class="diagram-box"><div class="symbol">Herdr</div><h3>프로젝트와 세션 관리</h3><p>프로젝트별 터미널<br>시연 세션 구분</p></div></div><p class="small">운영 웹페이지: HTML 화면 · Supabase 저장·동기화 · GitHub 변경 이력·게시</p>'+actions(action('강사 환경과 진행 절차','../06_공개리서치스킬/11_강사시연환경.md')),
    notes('VS Code에서 프로젝트와 변경 파일 확인. Codex CLI에 작업을 요청하고 결과·실행 로그·변경 내용을 검토. Herdr는 프로젝트별 터미널과 시연 세션 관리에 활용.','맥북의 VS Code 1.148.0, Codex CLI 0.166.0, Herdr 0.9.5 설치 정보 확인. Herdr의 도움말·스킬 지침 확인과 실제 내부 화면 조작은 구분. Herdr 내부 조작은 현장 확인 항목.','HTML·CSS·JavaScript는 화면과 조작, Supabase는 저장·접근 제어·변경 알림, GitHub는 변경 이력, Pages는 정적 화면 게시 담당.','공개 페이지가 Supabase에 연결하는 구조. 참가자는 코드와 별칭을 사용하고, DB 초기 설정은 강사가 사전 준비.',resources=[('강사 시연 환경','../06_공개리서치스킬/11_강사시연환경.md'),('Supabase Database 공식 문서','https://supabase.com/docs/guides/database/overview'),('GitHub Pages 공식 문서','https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages')]),
    state='도구 역할 설명')

add('live-edit', '교육 운영', '안내 수정부터 공개 페이지 확인까지',
    '<div class="steps"><div class="step"><p class="step-n">요청</p><h3>한 곳 수정</h3><p>안내 문장 또는<br>질문 하나</p></div><div class="step"><p class="step-n">확인</p><h3>로컬 화면</h3><p>문장과 실제<br>버튼 동작</p></div><div class="step"><p class="step-n">게시</p><h3>GitHub 변경</h3><p>변경 파일·커밋<br>Actions 결과</p></div><div class="step"><p class="step-n">다시 확인</p><h3>게시된 주소</h3><p>수정한 내용이<br>실제로 보이는지</p></div></div>'+actions(prompt_button('작은 수정 요청문 열기','ops',False)),
    notes('현장 수정 범위는 안내 문장 또는 질문 한 곳. 프로젝트 생성·패키지 설치·계정 설정·DB 초기화는 사전 완료.','VS Code에서 변경 파일 검토, Codex CLI 실행 결과 확인, 로컬 화면 점검 후 GitHub 커밋·Actions·공개 주소 순으로 확인.','게시 대기 중에는 상태를 그대로 표시하고 참여 시연 진행. 공개 주소의 실제 갱신 확인 후 게시 완료로 기록.'),
    state='현장에서 실행할 작업')

add('live-interaction', '교육 운영', '참여자 질문과 진행자 답변의 실시간 연동',
    '<div class="grid two"><div class="stack-loose"><p class="highlight-line">참여자의 질문 등록과<br><strong class="accent">진행자의 답변</strong></p><p>질문 · 공감 · 투표 · 퀴즈</p><span class="pill">두 클라이언트에서 확인</span></div><div class="surface stack-loose"><div class="statement"><span class="mark">1</span><p>참여 코드·가상 별칭 입력</p></div><div class="statement"><span class="mark">2</span><p>질문 등록 후 다른 화면의 수신 확인</p></div><div class="statement"><span class="mark">3</span><p>진행자 답변과 집계 갱신 확인</p></div></div></div>'+actions(action('참여 화면 열기',ops_viewer)),
    notes('진행자와 참가자 화면을 별도로 열고 가상 별칭으로 참여. 질문·공감·답변·투표·퀴즈의 저장과 전달 확인.','독립 클라이언트 두 개에서의 확인과 현장 여러 기기·사내망 접속 성공을 구분. 연결 실패 시 미리보기와 사전 실행 결과의 범위 명시.','퀴즈 질문: 만족도 상승만으로 현업 행동 변화를 판단할 수 있는가? 평가 단계의 반응·행동 구분으로 연결.',resources=[('운영 페이지',ops_viewer)]),
    state='실제 연결 상태에서 확인')

add('operations-handoff', '교육 운영', '운영 기록을 활용한 후속 안내 작성',
    '<div class="grid three"><div class="step"><p class="step-n">기록</p><h3>질문·응답 내보내기</h3><p>현장 입력 기록을<br>파일로 확인</p></div><div class="step"><p class="step-n">정리</p><h3>주제·미해결 항목</h3><p>원문 대조 후<br>반복 질문 분류</p></div><div class="step"><p class="step-n">판단</p><h3>다음 안내 초안</h3><p>확인 과제·담당 역할·<br>안내 내용 지정</p></div></div><p class="callout">기록 내려받기와 후속 분석 첨부까지 시연</p>'+actions(prompt_button('운영 기록 요약 요청문','ops-summary')),
    notes('질문과 집계를 내려받아 파일 내용 확인. ChatGPT에 첨부하여 반복 주제·미해결 항목·후속 안내 초안 작성.','현장 운영 기록과 제공된 가상 리더 240명의 평가 자료를 분리. 안내문은 검토용 초안으로 작성하며 자동 발송하지 않음.','질문·투표의 저장 처리와 담당자의 후속 판단을 구분. 수동으로 전달하는 단계는 실제 조작 과정까지 시연.',resources=[('운영 페이지',ops_viewer)]),
    state='현장 기록을 이어 쓰기')

add('evaluation-cohorts', '평가', '평가 자료의 모집단과 분석 목적',
    '<div class="grid four"><div class="surface stack">'+metric('240','명','가상 리더 과정',True)+'<p class="small">반응 · 회귀<br>PSM · DID</p></div><div class="surface stack">'+metric('800','명','별도 배정 사례')+'<p class="small">기준점이 있는<br>RDD</p></div><div class="surface stack">'+metric('600','문서','별도 가상 후기')+'<p class="small">KOTE · STM<br>문서별 공변량</p></div><div class="surface stack"><div class="big-number" style="font-size:4.5cqw">지금</div><p class="metric-caption">운영 화면 응답</p><p class="small">현장 기능과<br>참여 기록</p></div></div>'+actions(prompt_button('계량평가 요청문 열기','quant'),prompt_button('텍스트 검토 요청문 열기','text')),
    notes('기존 가상 리더 240명 중 참석자 90명·반응 응답자 72명. 회귀·매칭 표본은 결측과 분석 기준에 따라 별도 산정.','RDD는 별도의 기준점 배정 자료 800명, KOTE·STM은 별도 가상 후기 600명·600문서 사용. 현장 운영 응답도 분리.','이후 수치는 가상 자료를 실제 코드로 계산한 결과. 제공 사후 자료를 현장에서 제작한 콘텐츠의 실제 효과로 해석하지 않음.',resources=[('계량평가 입력과 실행','../04_계량평가/00_시연안내.md'),('텍스트 분석 입력과 실행','../05_텍스트분석/00_시연안내.md')]),
    state='서로 다른 가상 사례')

add('reaction', '평가', '반응평가의 응답률·분포·결측',
    '<div class="chart-layout">'+chart(QDIR/'10_반응분포.svg','reaction-chart','가상 반응 설문 문항별 1점부터 5점까지의 분포')+'<div class="stack-loose">'+metric(str(q['reaction']['responses']),f'/{q["reaction"]["eligible_attendees"]}명','참석자 중 반응 응답',True)+'<p>문항별 유효 응답과<br>결측 구분</p><p class="small">속도 문항 결측 5명<br>적용 의향 결측 4명</p></div></div>',
    notes('참석자 90명 중 72명 응답, 응답률 80%. 미응답 18명과 문항별 결측 구분. 속도 문항 유효 응답 67명, 적용 의향 68명.','평균·분포·원문을 함께 검토. 만족도는 수업 반응, 적용 의향은 의도이며 실제 적용 행동과 구분. 주관식 비공란 68건.','그래프는 원자료를 실제 코드로 재계산한 SVG. 기존 키워드 분류 초안과 KOTE·STM 결과를 구별하여 설명.',resources=[('계량 결과 전체',quant_viewer),('실제 발표용 수치','../04_계량평가/08_결과/01_발표용요약.json')]),
    source=link('원자료 재계산 · 문항별 유효 응답',quant_viewer),state='가상 자료 · 실제 계산')

add('regression', '평가', '사전 특성을 고려한 회귀분석',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">회귀분석 · 완전관측 214명</span><p class="quote">“사전 특성을 고려한<br>참석자의 사후 점수 차이는<br>어느 정도인가?”</p><p class="small">사전 점수 · 경험 · 팀 규모 · 준비도<br>상사 지원 · 업무량 · 업무 맥락 등</p></div><div class="surface stack-loose">'+metric(f'{q["regression"]["estimate"]:.2f}','점','조정한 사후 차이',True)+f'<p>조건부 95% 구간<br><strong>{q["regression"]["low"]:.2f}~{q["regression"]["high"]:.2f}점</strong></p><p class="small">미관측 요인의 차이는<br>별도 검토 필요</p></div></div>',
    notes('전체 240명 중 사전·사후 값이 완전한 214명 분석, 참석자 82명. 제외된 26명을 0점으로 대체하지 않음.','사전 점수·교육 전 공변량·업무 맥락을 고려한 참석 계수 4.98점. 운영단위 군집을 반영한 조건부 95% 구간 3.41~6.54점.','관측 표본과 모형에 조건부인 관련성으로 해석. 변수 선택·사후 변수 혼입·제외 표본을 확인하고 다른 방법의 추정값과 성능 순위로 비교하지 않음.',resources=[('회귀 모형과 해석','../04_계량평가/08_결과/16_결과읽기.md'),('분석 프롬프트','../04_계량평가/06_분석프롬프트.md')]),
    source=link('실제 계산 · 214명',quant_viewer),state='가상 자료 · 실제 계산')

add('matching', '평가', '성향점수 매칭과 사전 특성의 균형',
    '<div class="chart-layout">'+chart(QDIR/'11_매칭균형.svg','matching-chart','매칭 전후 사전 공변량의 표준화 차이')+'<div class="stack-loose"><h3>성향점수 매칭<br><span class="accent">PSM</span></h3><p>매칭 <strong>33쌍</strong><br>완전 관측 주 비교<br><strong>26쌍·52명</strong></p><p class="small">표준화 차이 0.10 초과 항목 존재<br>매칭 후 잔여 불균형 검토</p></div></div>',
    notes('교육 전 공변량으로 성향점수 재추정. 반응 점수·수료 등 사후 변수는 제외. 33쌍 매칭 후 PRE3·POST2가 양쪽에 있는 26쌍을 주 비교에 사용.','주 비교 표본의 표준화 차이 최대 절댓값 약 0.160. 0.10을 넘는 변수가 남아 있으므로 매칭 후 잔여 불균형 검토.','동일한 26쌍의 사전·사후 차이를 다음 장의 DID에 연결. 고정 매칭과 완전 관측 표본에 조건부인 결과로 보고.',resources=[('매칭 결과와 한계','../04_계량평가/08_결과/16_결과읽기.md')]),
    source=link('사전 공변량·매칭 균형',quant_viewer),state='가상 자료 · 실제 계산')

add('did', '평가', '동일 표본의 변화량을 비교하는 이중차분',
    '<div class="chart-layout">'+chart(QDIR/'12_DID변화.svg','did-chart','같은 26쌍의 참석자와 비교집단 사전·사후 점수 변화')+'<div class="stack-loose"><span class="tag">같은 26쌍 · 이중차분 DID</span><div class="equation"><div><div class="value">7.47</div><small>사후 차이</small></div><div class="operator">−</div><div><div class="value">3.49</div><small>사전 차이</small></div></div>'+metric(f'{q["did"]["did_points"]:.2f}','점','변화의 차이',True)+f'<p class="small">조건부 95% 구간 {q["did"]["ci95_low"]:.2f}~{q["did"]["ci95_high"]:.2f}점<br>비교 경로와 동시기 변화 검토</p></div></div>',
    notes('동일한 26쌍의 사후 차이 7.4690점에서 사전 차이 3.4886점을 차감한 DID는 3.9804점. 참석자 변화 6.4854점과 비교집단 변화 2.5050점의 차이와 일치.','19개 운영단위 군집을 고려한 조건부 구간. 평행추세·다른 개입·결측·평가자 변화 검토 필요. 전체 240명의 확정적 인과효과로 확대하지 않음.','사전 경로와 동일 평가자 민감도는 상세 자료에서 확인. 현장에서는 동일 표본의 두 변화 경로와 변화량 차이 해석에 집중.',resources=[('DID·민감도 결과','../04_계량평가/08_결과/16_결과읽기.md'),('분석 요청문','../04_계량평가/06_분석프롬프트.md')]),
    source=link('같은 26쌍 · 실제 계산',quant_viewer),state='가상 자료 · 실제 계산')

add('rdd', '평가', '배정 기준점 주변의 회귀불연속 분석',
    '<div class="chart-layout">'+chart(QDIR/'13_RDD기준점.svg','rdd-chart','별도 가상 사례의 지원 필요 점수 60점 기준 양쪽 국소선형 회귀')+'<div class="stack-loose"><span class="tag">별도 800명 · 회귀불연속 RDD</span><h3>배정 기준 <span class="accent">60점</span></h3><p>기준점 ±12점 범위의<br><strong>314명</strong> 비교</p>'+metric(f'{q["rdd"]["primary"]["estimate"]:.2f}','점','기준점에서의 국소 차이',True)+'<p class="small">배정 규칙·기준점 조작 가능성·<br>대역폭 민감도 확인</p></div></div>',
    notes('별도의 가상 자료 800명 사용. 지원 필요 점수 60점 이상에 교육을 배정하고 전원 참석한 sharp RDD 가정. 기존 240명 자료와 분리.','주 대역폭 ±12점의 314명에서 국소 차이 2.97점, HC3 근사 구간 0.13~5.82점. 대역폭 8·12·16을 사전 지정하여 비교했으며 ±8점 구간은 0 포함.','고정 대역폭의 교육용 국소선형 WLS 결과. rdrobust 편향보정·최적 대역폭 결과와 구분. 배정 규칙·조작 가능성·다른 정책·함수형태를 함께 확인.',resources=[('RDD 전체 해석과 범위','../04_계량평가/08_결과/16_결과읽기.md'),('대역폭 비교','../04_계량평가/08_결과/03_RDD_대역폭비교.csv')]),
    source=link('별도 배정 사례 · 실제 계산',quant_viewer),state='가상 자료 · 실제 계산')

def emotion_card(item):
    rows=''.join(f'<div class="emotion-row"><span>{escape(r["label"])}</span><b>{r["score"]:.3f}</b></div>' for r in item['top_three'])
    return f'<div class="surface white stack"><p class="small">가상 예문 {escape(item["document_id"])}</p><p class="quote compact">“{escape(item["text"])}”</p><div class="emotion-scores">{rows}</div></div>'
add('kote', '평가', 'KOTE를 활용한 복합 정서 검토',
    '<div class="grid two">'+''.join(emotion_card(x) for x in kote_examples[:2])+'</div><p class="small">KOTE의 실제 모형 점수입니다. 만족도나 사람의 감정을 확정한 값은 아니다.</p>',
    notes('KOTE는 한국어 온라인 댓글 기반의 정서 자료·모형. 43개 정서와 없음의 44개 라벨을 다중 분류하며 점수 합계가 1일 필요는 없음.','가상 예문을 원저자 모형으로 실제 추론한 결과 제시. 고마움·기쁨·기대감, 안타까움·불안·기대감 등 복합 출력을 원문과 대조.','600건 전체 사전 실행 완료. 캐시된 모형의 예문 8개 재실행은 1.21초. 0.4는 시연용 기준으로, 교육 후기에서 검증한 절단점이나 긍정률·만족도와 구분.',resources=[('KOTE 실제 결과',text_viewer),('원저자 논문','https://aclanthology.org/2024.lrec-main.1499/'),('예문 원자료','../05_텍스트분석/04_감정검토_예문.csv')]),
    source=link('가상 예문 · 원저자 모형 실제 추론',text_viewer),state='가상 예문 · 실제 모형')

topic_names={1:'현업 적용과 지원',2:'접속과 자료 준비',3:'행동 관찰과 피드백',4:'기초와 단계별 설명'}
topic_cards=''.join(f'<div class="topic"><h3>토픽 {x["topic"]} · {topic_names[x["topic"]]}</h3><p class="words">{escape(" · ".join(x["frex_words"].split(" · ")[:5]))}</p><p class="small">토픽명: 대표 원문을 바탕으로 작성한 해석</p></div>' for x in stm['topics'])
representative=next(x for x in topic_docs if x['topic']=='2')
rep_sentence=representative['text'].split('. ')[0]+'.'
add('stm-topics', '평가', 'STM의 주요 단어와 대표 원문 해석',
    '<div class="topic-grid">'+topic_cards+'</div><div class="surface"><p class="quote compact">“'+escape(rep_sentence)+'”</p><p class="small">대표 가상 문서 '+escape(representative['document_id'])+'의 일부</p></div>',
    notes('별도 가상 후기 600문서에 R stm 패키지로 실제 모형 적합. K=4는 사전에 지정한 시연 규격.','상위 단어와 대표 문서를 대조하여 토픽명 부여. 토픽 번호는 모형 내부의 식별값이며 한국어 제목은 작성자의 해석.','공개된 61개 어휘 사전으로 전처리한 합성 자료. 실제 사내 자료 적용 시 사전 밖 표현·부정·동음이의 검토. K=3·5 및 초기값 변화 결과 함께 확인.',resources=[('STM 결과와 대표 원문',text_viewer),('대표 원문 표','../05_텍스트분석/07_실행결과/02_STM/04_토픽별대표원문.csv')]),
    source=link('600문서 · R stm 실제 적합',text_viewer),state='실제 모형 · 토픽명은 해석')

add('stm-covariates', '평가', '사전 공변량과 토픽 비중의 관계',
    '<div class="chart-layout">'+chart(TDIR/'07_실행결과/04_차트/02_STM_사전경험차이.svg','stm-effect','직무와 근속을 포함한 STM에서 사전 AI 경험 유무별 토픽 비중 차이와 95퍼센트 구간')+'<div class="stack-loose"><span class="tag">STM prevalence</span><h3>사전 AI 경험<br>있음 − 없음</h3><p><strong>행동·피드백 토픽</strong><br><span class="accent">+10.16%p</span></p><p><strong>기초·단계 토픽</strong><br><span class="accent">−14.12%p</span></p><p class="small">직무·근속을 포함한 모형의 관련성<br>인과효과와 구분</p></div></div>',
    notes('prevalence 모형에 교육 전 직무·AI 경험·근속 투입. 다른 변수를 패키지 기본 중앙값으로 맞춘 조건에서 사전 경험 유무의 토픽 비중 차이 비교.','토픽 3: +10.16%p, 구간 6.38~13.96%p. 토픽 4: −14.12%p, 구간 −17.79~−10.34%p. estimateEffect Global 방식으로 측정 불확실성 반영.','합성 자료와 모형에서 나타난 관련성으로 해석. 실제 교육 효과나 경험의 인과효과와 구분하며, 0을 포함한 토픽 1·2의 구간도 함께 검토.',resources=[('STM 실제 수치','../05_텍스트분석/17_발표용핵심.json'),('공변량 대비 표','../05_텍스트분석/07_실행결과/02_STM/02_사전경험_토픽비중차이.csv'),('stm 공식 방법 문서','https://www.jstatsoft.org/article/view/v091i02')]),
    source=link('R stm · 공변량 대비와 불확실성',text_viewer),state='가상 자료 · 실제 STM')

office=next(x['top_words'] for x in content_words if x['content_level']=='office' and x['topic']=='1')
frontline=next(x['top_words'] for x in content_words if x['content_level']=='frontline' and x['topic']=='1')
add('stm-content', '평가', '직무에 따른 토픽 표현의 차이',
    '<div class="grid two"><div class="surface stack"><span class="tag">사무 · content 모형 토픽 1</span><p class="quote compact">'+escape(office)+'</p></div><div class="surface stack"><span class="tag">현장 · content 모형 토픽 1</span><p class="quote compact">'+escape(frontline)+'</p></div></div><div class="callout">주요 단어와 대표 원문의 맥락 대조</div><p class="small">prevalence와 별도로 적합한 content 모형. 모형 간 토픽 번호의 자동 대응 제외.</p>',
    notes('직무별 표현 차이를 확인하는 content 모형을 별도로 적합. 동일 content 모형의 토픽 1 안에서 사무·현장 집단의 주요 단어 비교.','앞 장의 prevalence 모형과 토픽 번호를 자동으로 대응시키지 않음. 모형별 단어와 대표 문서를 다시 대조.','사무의 기획, 현장의 현장·코칭 표현을 확인. 단어 차이만으로 업무 특성을 확정하지 않고 원문 맥락과 생성 규칙 검토.',resources=[('직무별 표현의 실제 표','../05_텍스트분석/07_실행결과/02_STM/05_직무별표현_별도모형.csv'),('전체 결과 화면',text_viewer)]),
    source=link('별도 content 모형 실제 결과',text_viewer),state='가상 자료 · 실제 STM')

add('joint-reading', '평가', '문서 단위의 정서·토픽·공변량 결합',
    '<div class="grid three"><div class="step"><p class="step-n">정서</p><h3>정서 표현 검토</h3><p>KOTE의 여러 점수와<br>원문 대조</p></div><div class="step"><p class="step-n">주제</p><h3>주요 내용 검토</h3><p>STM 토픽 비중과<br>대표 문서 확인</p></div><div class="step"><p class="step-n">맥락</p><h3>대상자의 사전 조건 검토</h3><p>교육 전 직무·경험·근속과<br>함께 읽기</p></div></div><div class="surface"><p>검토 과제: 기초 안내 보완과 현업 적용 시간 확보</p></div>',
    notes('문서 ID로 원문·KOTE 점수·STM 토픽 비중·교육 전 공변량 600건 결합. 동일 문서의 결과가 연결되었는지 확인.','집단별 기술 요약과 교란 통제·인과추론을 구분. 교육 후 만족도 등을 추가한 분석은 결과 이후의 관련성으로 해석.','원문과 업무 맥락을 확인하여 기초 안내·자료 접근·적용 시간 등 개선 과제 제안. 제안별 근거 문서 ID 기록.',resources=[('문서별 결합 파일','../05_텍스트분석/07_실행결과/05_결합검토/01_문서별_정서토픽공변량.csv'),('텍스트 결과 검토 프롬프트','../05_텍스트분석/13_결과검토_프롬프트.md')]),
    source=link('600개 문서 ID의 실제 결합','../05_텍스트분석/07_실행결과/05_결합검토/01_문서별_정서토픽공변량.csv'),state='실제 결합 · 개선안은 판단')

add('report', '보고·현업 적용', '근거와 개선 조치를 연결한 결과보고',
    '<div class="grid split-even"><div class="stack-loose"><p class="highlight-line">주요 결과,<br>해석의 범위,<br><strong class="accent">후속 개선 조치</strong></p></div><div class="surface stack"><h3>결론별 근거와 판단 기록</h3><p>입력 자료와 실제 결과<br>사람이 수정한 판단<br>표본과 분석의 범위<br>다음 실행과 확인 조건</p></div></div>'+actions(action('결과보고 검토 예시 보기','../07_통합결과/03_결과보고_검토예시.html'),prompt_button('결과보고 요청문 열기','report')),
    notes('요구 ID, 개입과 목표, 운영 기록, 실제 분석 결과를 연결하여 판단의 근거를 추적할 수 있도록 작성.','가상 데이터·작성 예시·직접 실행 결과를 구분. 수치마다 표본과 분석 범위를 명시하고 해석 조건 유지.','개선 조치별 추가 확인 사항·담당 역할·기한 제시. 누락된 자료는 확인 과제로 남기고 완료된 결과로 채우지 않음.',resources=[('최종보고 프롬프트','../07_통합결과/02_결과보고_프롬프트.md')]),
    state='실제 산출물을 이어 작성')

add('take-home', '보고·현업 적용', '현업 적용 과제와 실행 기준',
    '<div class="stack-loose"><p class="lead">반복 업무 한 가지 선정<br>입력·결과·검토 기준을 실행 과제로 구체화</p><div class="grid three"><div class="step"><h3>입력 자료</h3><p>원본 자료와<br>업무 맥락</p></div><div class="step"><h3>기대 결과</h3><p>구체적인 결과와<br>완료 기준</p></div><div class="step"><h3>담당자의 검토 지점</h3><p>사람이 확인하고<br>수정할 지점</p></div></div></div>'+actions(action('자료·프롬프트 모아 보기','../02_자료목록.md'),link('강의 후 직접 따라하기','../../09_실습가이드/01_실습페이지.html','action secondary')),
    notes('반복 업무 한 가지를 선정하고 입력 자료·기대 결과·담당자의 검토 지점을 구체화.','강의 화면·원본 자료·프롬프트·실제 결과·재실행 코드는 동일 저장소에서 제공. 설치가 필요한 상세 절차는 사후 실습 안내 활용.','참석자의 업무와 가까운 장면을 목차에서 재검토. 단축키: T 목차, N 발표자 메모, F 전체 화면.'),
    theme='navy',state='현업 적용')

prompt_specs = {
    'research': ('외부 리서치 요청문', RDIR/'02_리서치_프롬프트.md'),
    'synthesis': ('외부·내부 근거 통합 요청문', RDIR/'03_근거통합_프롬프트.md'),
    'intervention': ('개입 선정 요청문', RDIR/'04_개입선정_프롬프트.md'),
    'design': ('교수학습 설계 요청문', RDIR/'05_교수설계_프롬프트.md'),
    'codex': ('공개 리서치 스킬 호출문', BASE/'06_공개리서치스킬/03_시연프롬프트.md'),
    'content': ('HTML 학습 구간 제작 요청문', RDIR/'11_학습구간_제작프롬프트.md'),
    'quant': ('계량평가 분석 요청문', BASE/'04_계량평가/06_분석프롬프트.md'),
    'text': ('텍스트 결과 검토 요청문', TDIR/'13_결과검토_프롬프트.md'),
    'report': ('결과보고 요청문', BASE/'07_통합결과/02_결과보고_프롬프트.md'),
}
prompts={}
def text_blocks(raw):
    """모든 펜스를 먼저 구분해 셸 코드의 닫는 펜스를 새 요청문으로 읽지 않습니다."""
    fenced=re.findall(r'^```([^\n]*)\n(.*?)^```[ \t]*$',raw,re.S|re.M)
    return [body.strip() for language,body in fenced if language.strip() in ('','text')]

for key,(title,path) in prompt_specs.items():
    raw=path.read_text(encoding='utf-8')
    blocks=text_blocks(raw)
    text=blocks[0] if key=='codex' and blocks else '\n\n'.join(blocks) if blocks else raw
    prompts[key]={'title':title,'text':text.strip(),'source':'../'+str(path.relative_to(BASE))}
prompts['ops']={'title':'운영 화면 한 곳 수정 요청문','text':'현재 교육 운영 페이지를 읽고, 안내 문장 한 곳을 다음처럼 변경한다.\n\n대상 문장: 질문 창구의 안내\n바꿀 문장: “지금 적용해 보고 싶은 업무나 막히는 점을 한 가지 기록한다.”\n\n질문·공감·투표·퀴즈·기록 저장 기능과 데이터베이스 설정은 보존한다. 먼저 변경할 파일과 문장을 확인하고, 필요한 부분만 수정한다. 로컬 화면에서 문구와 기존 버튼 동작을 확인한 뒤 실제 확인한 결과를 알린다.\n\n게시 단계에서는 변경 파일을 읽고 커밋·Actions·게시 주소의 반영을 순서대로 확인할 수 있게 안내한다. 실행하지 않은 배포를 완료라고 말하지 않는다. 비밀 키나 개인 기록을 공개 파일에 넣지 않는다.','source':''}
ops_prompt=BASE/'03_운영시연/08_제작배포_프롬프트.md'
if ops_prompt.exists():
    prompts['ops']['source']='../03_운영시연/08_제작배포_프롬프트.md'
    ops_blocks=text_blocks(ops_prompt.read_text(encoding='utf-8'))
    if len(ops_blocks)>=3:
        prompts['ops']['text']=ops_blocks[1]
        prompts['ops-build']={'title':'운영 화면 제작 요청문','text':ops_blocks[0],'source':prompts['ops']['source']}
        prompts['ops-summary']={'title':'실제 운영 기록 요약 요청문','text':ops_blocks[2],'source':prompts['ops']['source']}
assert 'ops-build' in prompts and 'ops-summary' in prompts, '운영 제작·기록 요약 요청문 원본을 먼저 준비한다.'

def resource(name, path=None):
    return {'name':name, **({'href':path} if path else {})}

internal_inputs=[resource(name,'../../10_시나리오실습/02_가상니즈/'+name) for name in ['01_전체리더_사전명부.csv','02_교육요구_요청.csv','03_학습자니즈_설문.csv','04_인터뷰.csv']]
source_card=resource('01_출처카드.md',source_cards)
prompt_inputs={
 'research': {
   'groups':[{'label':'먼저 첨부할 자료','items':[source_card]}],
   'handoff':'조사 범위·계획 확인 후 실행. 결과를 01_외부리서치_시연결과.md로 저장하여 다음 근거 통합에 첨부.'},
 'synthesis': {
   'groups':[{'label':'1. 앞 단계에서 내가 저장한 결과','items':[resource('01_외부리서치_시연결과.md')]},{'label':'2. 원본 가상 내부 자료 · 아래 순서로 첨부','items':internal_inputs}],
   'handoff':'리서치 대기 시 출처 카드 사용 여부 표시. 결과는 02_HRD시사점_시연결과.md로 저장.'},
 'intervention': {
   'groups':[{'label':'1. 앞 단계에서 내가 저장한 결과','items':[resource('02_HRD시사점_시연결과.md')]},{'label':'2. 대조할 근거','items':[source_card,*internal_inputs]}],
   'handoff':'교육·업무 조치의 선택과 보류 이유를 03_개입선정_시연결과.md에 기록.'},
 'design': {
   'groups':[{'label':'1. 앞 단계에서 내가 저장한 두 결과','items':[resource('02_HRD시사점_시연결과.md'),resource('03_개입선정_시연결과.md')]},{'label':'2. 설계 조건과 근거 · 함께 첨부','items':[resource('01_공통운영가정.md','../../10_시나리오실습/03_설계개발/01_공통운영가정.md'),resource('02_교수학습설계_조건.md','../../10_시나리오실습/03_설계개발/02_교수학습설계_조건.md'),source_card]}],
   'handoff':'사례 속 12시간 리더 교육과 오늘 150분 시연 구분. 결과는 04_교수설계_시연결과.md로 저장.'},
 'codex': {
   'groups':[{'label':'프로젝트의 스킬 준비·적용 절차','items':[resource('00_프로젝트적용안내.md','../06_공개리서치스킬/00_프로젝트적용안내.md')]},{'label':'Codex가 프로젝트에서 읽을 자료','items':[resource('ILO 원문 발췌','../../10_시나리오실습/01_외부환경/01_ILO_생성형AI와일자리_2025_원문발췌.txt'),resource('OECD 원문 발췌','../../10_시나리오실습/01_외부환경/02_OECD_AI역량과훈련_2025_원문발췌.txt'),resource('08_DOI확인대상.md','../06_공개리서치스킬/08_DOI확인대상.md')]}],
   'handoff':'프로젝트의 literature-review 확인 후 호출. 결과는 08_실습산출물/02_Codex시연/01_근거검토.md에 저장. DOI 점검의 성공·실패와 실행 환경은 별도 확인.'},
 'content': {
   'groups':[{'label':'먼저 첨부할 내 설계 결과','items':[resource('04_교수설계_시연결과.md')]}],
   'handoff':'완성한 05_학습콘텐츠.html에서 선택·피드백 동작 확인. 제공된 05_학습구간.html은 작성자 예시로 구분.'},
 'ops-build': {
   'groups':[{'label':'과정 맥락으로 함께 제시할 내 결과','items':[resource('채택한 교수설계 결과'),resource('직접 확인한 학습콘텐츠 HTML')]}],
   'handoff':'계정·DB는 강의 전 준비. 현장에서는 운영 화면 수정과 참여·질문·응답 흐름 시연.'},
 'ops': {
   'groups':[{'label':'Codex가 프로젝트에서 읽을 대상','items':[resource('01_운영페이지.html',ops_viewer)]}],
   'handoff':'로컬 화면의 수정 문구 확인. 변경 파일·GitHub 실행·공개 화면 반영을 순서대로 검토.'},
 'ops-summary': {
   'groups':[{'label':'지금 운영 화면에서 내려받은 파일','items':[resource('실제 질문·투표·퀴즈·반응을 내보낸 JSON')]}],
   'handoff':'미해결 질문과 후속 안내 초안 저장. 실제 시연 응답과 가상 리더 평가 자료 분리.'},
 'quant': {
   'groups':[
     {'label':'반응을 읽을 때','items':[resource('01_반응설문.csv','../../10_시나리오실습/05_평가/01_반응설문.csv'),resource('01_전체리더_참석현황.csv','../../10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv'),resource('05_변수와분석기준.md','../../10_시나리오실습/05_평가/05_변수와분석기준.md')]},
     {'label':'회귀·PSM·DID를 읽을 때','items':[resource('01_전체리더_사전명부.csv','../../10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv'),resource('02_다면평가_원자료.csv','../../10_시나리오실습/05_평가/02_다면평가_원자료.csv'),resource('03_리더시점_패널.csv','../../10_시나리오실습/05_평가/03_리더시점_패널.csv')]},
     {'label':'별도 RDD 사례를 읽을 때','items':[resource('03_RDD_가상자료.csv','../04_계량평가/03_RDD_가상자료.csv'),resource('04_RDD_변수사전.csv','../04_계량평가/04_RDD_변수사전.csv'),resource('05_방법과출처.md','../04_계량평가/05_방법과출처.md')]},
     {'label':'이미 계산한 결과와 대조할 때','items':[resource('01_발표용요약.json','../04_계량평가/08_결과/01_발표용요약.json'),resource('02_모형별결과.csv','../04_계량평가/08_결과/02_모형별결과.csv'),resource('16_결과읽기.md','../04_계량평가/08_결과/16_결과읽기.md')]}],
   'handoff':'분석 방법에 해당하는 자료 첨부. 아래 요청문에서 해당 방법의 문단 선택 후 실행.'},
 'text': {
   'groups':[
     {'label':'1. 별도 600문서 원자료','items':[resource('02_가상교육후기.csv','../05_텍스트분석/02_가상교육후기.csv')]},
     {'label':'2. 실제 KOTE 결과','items':[resource('03_KOTE_실행요약.json','../05_텍스트분석/07_실행결과/01_KOTE/03_KOTE_실행요약.json'),resource('01_KOTE_문서별결과.json','../05_텍스트분석/07_실행결과/01_KOTE/01_KOTE_문서별결과.json')]},
     {'label':'3. 실제 STM 결과','items':[resource(name,'../05_텍스트분석/07_실행결과/02_STM/'+name) for name in ['09_STM_실행요약.json','01_토픽_상위단어.csv','04_토픽별대표원문.csv','02_사전경험_토픽비중차이.csv','06_K비교_진단.csv','05_직무별표현_별도모형.csv']]}],
   'handoff':'원문·정서·토픽·공변량 대조. 실제 생성된 파일을 기준으로 원문과 연결한 개선안 기록.'},
 'report': {
   'groups':[
     {'label':'1. 내가 채택·수정한 앞 단계 결과','items':[resource('외부 리서치와 HRD 시사점 결과'),resource('개입 선정과 교수설계 결과'),resource('실제 제작·수정·운영 기록과 내보낸 응답 JSON')]},
     {'label':'2. 평가의 실제 결과 · 서로 다른 사례임을 유지','items':[resource('240명·별도 RDD 계량 결과','../04_계량평가/08_결과/01_발표용요약.json'),resource('계량 결과의 분석 범위','../04_계량평가/08_결과/16_결과읽기.md'),resource('별도 600문서 텍스트 결과','../05_텍스트분석/17_발표용핵심.json')]}],
   'handoff':'누락 자료와 제공 예시 사용 여부 표시. 실제 실행 결과·수치·근거를 대조한 뒤 보고서 작성.'}
}
for key,info in prompt_inputs.items():
    prompts[key].update(info)

def slide_html(s,index):
    heading='h1' if index==0 else 'h2'
    title=escape(s['title']).replace('\n','<br>')
    inline=f'<details class="notes-inline"><summary>설명과 참고 자료 읽기</summary>{s["note"]}</details>'
    return f'''<section id="{s['id']}" class="slide {s['theme']}" data-section="{escape(s['section'])}" data-title="{escape(s['title'].replace(chr(10),' '),quote=True)}" aria-labelledby="{s['id']}-title">
<header><p class="eyebrow">{escape(s['eyebrow'])}</p><{heading} id="{s['id']}-title" tabindex="-1">{title}</{heading}></header>
<div class="content">{s['content']}</div>
<footer><div class="source">{s['source'] or 'HRD AI 시연 · 근거·판단·실행의 연결'}</div><span class="state">{escape(s['state'])}</span></footer>
{inline}<template class="notes">{s['note']}</template></section>'''

css=(HERE/'03_화면.css').read_text(encoding='utf-8')
js=(HERE/'04_화면.js').read_text(encoding='utf-8')
prompt_json=json.dumps(prompts,ensure_ascii=False).replace('<','\\u003c')
html='''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="2026년 12월 9일 교원그룹 인재개발팀 워크숍. 강사 한충석. 요구분석부터 교육 운영·평가까지 이어지는 150분 HRD AI 실무 시연"><title>교원그룹 인재개발팀 워크숍 · 2026.12.09 · HRD 업무 설계와 실행</title><link rel="stylesheet" href="../08_디자인/07_AstryxUI.css"><link rel="stylesheet" href="../08_디자인/01_교원테마.css"><style>'''+css+'''</style></head><body>
<a class="skip" href="#slides">강의 화면으로 건너뛰기</a><header class="toolbar"><span class="brand">HRD × AI</span><span id="section-name" class="toolbar-context">도입</span><a href="../02_자료목록.md" target="_blank" rel="noopener">자료 모아보기</a></header>
<main id="slides" class="stage-wrap"><div class="deck">'''+''.join(slide_html(s,i) for i,s in enumerate(slides))+'''</div></main>
<nav class="controls" aria-label="강의 화면 이동"><button id="prev-btn" type="button">이전</button><span id="count" class="count" aria-live="off">1 / '''+str(len(slides))+'''</span><button id="next-btn" type="button" class="primary">다음</button><button id="toc-btn" type="button" aria-haspopup="dialog">목차</button><button id="notes-btn" type="button" aria-haspopup="dialog">메모</button><button id="reading-btn" type="button" aria-pressed="false">읽기 보기</button><button id="fullscreen-btn" type="button">전체 화면</button></nav>
<div id="progress" class="progress" aria-hidden="true"></div><div id="announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div><div id="toast" class="toast" role="status"></div>
<dialog id="toc-dialog" aria-labelledby="toc-title"><div class="modal-head"><h2 id="toc-title">강의 목차</h2><button type="button" class="close" data-close>닫기</button></div><div class="modal-body"><p class="hint">방향키·Page Up/Down: 장면 이동. F 전체 화면 · N 메모 · T 목차</p><div id="toc-list"></div></div></dialog>
<dialog id="notes-dialog" aria-labelledby="notes-title"><div class="modal-head"><h2 id="notes-title">발표자 메모</h2><button type="button" class="close" data-close>닫기</button></div><div id="notes-body" class="modal-body"></div></dialog>
<dialog id="prompt-dialog" aria-labelledby="prompt-title"><div class="modal-head"><h2 id="prompt-title">전체 요청문</h2><button type="button" class="close" data-close>닫기</button></div><div class="modal-body"><div id="prompt-inputs" class="prompt-inputs"></div><p id="prompt-handoff" class="prompt-handoff"></p><p id="prompt-status" class="hint" role="status"></p><label class="sr-only" for="prompt-text">복사할 전체 요청문</label><textarea id="prompt-text" readonly spellcheck="false"></textarea></div><div class="modal-actions"><button id="copy-prompt" type="button">전체 복사</button><button id="select-prompt" type="button">전체 선택</button><a id="prompt-source" href="../02_자료목록.md" target="_blank" rel="noopener">자료 원문 열기</a></div></dialog>
<script id="prompt-data" type="application/json">'''+prompt_json+'''</script><script src="../08_디자인/06_AstryxUI.js"></script><script>window.HRD_ASTRYX?.upgradeButtons([...document.querySelectorAll('button')]);</script><script>'''+js+'''</script></body></html>'''
manifest={'slide_count':len(slides),'slides':[{'id':s['id'],'section':s['section'],'title':s['title'].replace('\n',' '),'state':s['state']} for s in slides],'prompts':{k:{'characters':len(v['text']),'source':v['source']} for k,v in prompts.items()},'graphs':svg_sources,'html_bytes':len(html.encode('utf-8')),'static_assets_embedded':True,'validation_scope':'정적 소스 생성. 브라우저 관찰은 별도 검증 기록을 따릅니다.','browser_validation_record':'../../07_제작관리/25_시연강의_검증기록.md'}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check',action='store_true',help='제공 HTML과 구성명세가 입력 소스와 일치하는지만 확인합니다.')
args=parser.parse_args()
outputs={'01_시연슬라이드.html':html,'06_구성명세.json':json.dumps(manifest,ensure_ascii=False,indent=2)+'\n'}
for name,content in outputs.items():
    path=HERE/name
    if args.check:
        if not path.is_file() or path.read_bytes()!=content.encode('utf-8'):
            raise SystemExit('FAIL 발표 화면이 생성 소스와 다릅니다: '+name)
    else:
        path.write_text(content,encoding='utf-8')
print(json.dumps({'slides':len(slides),'embedded_graphs':len(svg_sources),'embedded_prompts':len(prompts),'html_bytes':len(html.encode('utf-8'))},ensure_ascii=False))
