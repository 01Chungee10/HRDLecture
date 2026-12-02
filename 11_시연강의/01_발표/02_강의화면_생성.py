#!/usr/bin/env python3
"""새 AX 사례의 준비자료·요청문·결과를 35장 강의 화면으로 만든다."""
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
AX = ROOT / '12_시연'
S1 = AX / '01_교육동향조사'
S2 = AX / '02_교육요구분석'
S3 = AX / '03_교육과정설계'
S4 = AX / '04_교육자료제작'
S5 = AX / '05_교육운영'
S6 = AX / '06_교육결과분석'
S7 = AX / '07_결과보고'
QDIR = S6 / '04_완성자료'
TDIR = S6 / '06_확장사례/01_TEXT600_기존실행본'
XDIR = S6 / '06_확장사례/02_RDD800_기존실행본'

def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))

def read_csv(path):
    with path.open(encoding='utf-8-sig') as stream:
        return list(csv.DictReader(stream))

q = read_json(QDIR / '01_평가요약.json')
rq = read_json(XDIR / '00_RDD만_읽을요약.json')['original_result']
t = read_json(TDIR / '17_발표용핵심.json')
stm = read_json(TDIR / '07_실행결과/02_STM/09_STM_실행요약.json')
kote_examples = read_json(TDIR / '07_실행결과/03_KOTE_예문/01_KOTE_문서별결과.json')
topic_docs = read_csv(TDIR / '07_실행결과/02_STM/04_토픽별대표원문.csv')
content_words = read_csv(TDIR / '07_실행결과/02_STM/05_직무별표현_별도모형.csv')
needs_rows = read_csv(S2 / '02_준비자료/03_가상니즈설문.csv')
needs = {}
for code in ['C1','C2','C3']:
    rows = [row for row in needs_rows if row['candidate_id']==code]
    needs[code] = {'n':len(rows),'gap':sum(float(row['need_gap']) for row in rows)/len(rows)}
assert len(needs_rows)==120
assert q['execution_status']=='executed_on_new_AX_data'
assert q['course_id']=='SYN_AX_PRODUCTIVITY_2027_01'
assert t['status']=='executed_on_mac_and_results_transferred'
assert stm['status']=='executed'

def ax(path):
    return '../../12_시연/'+path

def jump(label,target):
    return f'<a class="action secondary" href="#{escape(target,quote=True)}">{escape(label)}</a>'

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


source_cards = ax('01_교육동향조사/02_준비자료/05_출처카드.md')
needs_source = ax('02_교육요구분석/04_완성자료/01_교육요구분석_보고서.md')
quant_viewer = ax('06_교육결과분석/04_완성자료/02_평가질문별결과.html')
text_viewer = ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/10_텍스트결과보기.html')
ops_viewer = ax('05_교육운영/04_완성자료/01_교육운영페이지.html')
slides = []
def add(id, section, title, content, note, *, theme='', source='', state='강의 구성', eyebrow=None):
    slides.append(dict(id=id, section=section, title=title, content=content, note=note, theme=theme, source=source, state=state, eyebrow=eyebrow or section))

EXPECTED_SLIDE_IDS = ['opening', 'instructor', 'today', 'one-case', 'baseline', 'research-question', 'source-cards', 'codex-skill', 'combine-inputs', 'needs-signals', 'evidence-chain', 'intervention-choice', 'alignment', 'scaffolding', 'transfer', 'content-demo', 'break', 'operations-entry', 'tool-roles', 'live-edit', 'live-interaction', 'operations-handoff', 'evaluation-cohorts', 'reaction', 'regression', 'matching', 'did', 'rdd', 'kote', 'stm-topics', 'stm-covariates', 'stm-content', 'joint-reading', 'report', 'take-home']

add('opening', '도입', 'AI를 활용한\nHRD 업무 설계와 실행',
    '<div class="cover-body"><p class="lead">요구분석부터 교육 운영·평가까지 연결하는 실무 시연</p><div class="cover-event"><p class="cover-date">2026년 12월 9일 (수)</p><p class="cover-time">15:00–17:30 · 150분</p><p class="cover-speaker">강사 한충석</p></div><div class="cover-flow" aria-label="강의 흐름">'+''.join(f'<span>{item}</span>' for item in ['요구분석','설계','개발','운영','평가'])+'</div></div>',
    notes('교원그룹 인재개발팀 워크숍. 2026년 12월 9일 15:00–17:30, 총 150분.','외부 환경 조사, 내부 요구분석, 개입 선정, 교육 운영, 평가와 보고를 하나의 업무 흐름으로 구성.','도입 10분 안에서 강사 소개와 주요 산출물 개관 진행. 강사 소개 추가에 따른 전체 시간 연장 없음.','현장 시연 150분, 가상 과정 12시간, 대표 학습구간 30분을 구분.',resources=[('150분 운영안',ax('00_강의안내/01_시연흐름.json'))]),
    theme='navy cover', eyebrow='교원그룹 인재개발팀 워크숍', source='VS Code · Codex CLI · Herdr 시연 / ChatGPT Enterprise 사후 실습',state='2026.12.09')

add('instructor', '도입', '한충석',
    '<div class="instructor-layout"><img class="instructor-portrait" src="../09_강사소개/01_프로필.jpg" width="953" height="1280" alt="강사 한충석 프로필 사진"><div class="instructor-summary"><p class="instructor-focus">HRD · 조직문화 · People Analytics</p><p class="instructor-education">서울대학교 산업인력개발학과 석사<br>동 대학원 박사과정 재학</p><div class="instructor-activities"><section><h3>2026 강의·발표</h3><ul><li>한국인사관리협회</li><li>HR after AI · 7월</li><li>PA | AI Connect · 11월</li></ul></section><section><h3>2026 기고·기사</h3><ul><li>월간HRD · 기고</li><li>월간 인사관리 · 기고</li><li>HR Insight · 발표 소개 기사</li></ul></section></div>'+actions(action('상세 프로필 · HCS','https://01chungee10.github.io/hcs-profile/'),link('공개 GitHub 프로젝트','https://github.com/01chungee10?tab=repositories','instructor-github'))+'</div></div>',
    notes('HRD·조직문화·People Analytics와 생성형 AI의 실무 활용을 중심으로 강의. 개인의 연구와 실무 경험을 바탕으로 진행.','서울대학교 산업인력개발학과 석사, 현재 동 대학원 박사과정 재학. 현재 소속은 현대제철로 간략히 표기하고 회사 로고·직급을 주된 소개 요소로 사용하지 않음.','2026년 한국인사관리협회 강의. HR after AI 2026(7월 1일) 발표·패널 참여, PA | AI Connect 2026(11월 6일) 발표.','월간HRD 2026년 10월호 HRD REVIEW 「우리는 왜 AI를 쓰고 있는가」(132–133쪽), 월간 인사관리 2026년 10월호 「AI 에이전트 위임, HR 조직설계자로」(66–69쪽) 기고.','HR Insight 2026년 12월호 「HR, AI로 새로운 가치를 만들어가다!」는 윤은선 기자가 작성한 발표 소개 기사. 본인 기고와 구분.',resources=[('강사 소개와 활동 근거','../09_강사소개/00_강사소개와출처.md'),('HR after AI 2026','https://hrai.edaily.co.kr/'),('PA | AI Connect 2026','https://www.offpiste.ai/paai2026'),('HR Insight 발표 소개 기사','https://www.hrinsight.co.kr/view/view.asp?bi_pidx=39731&in_cate=115')]),
    theme='instructor',eyebrow='강사 소개',source='현대제철 재직 · 개인의 연구와 실무 경험을 바탕으로 강의 진행',state='연구 · 강의 · 실무')


agenda=[('15:00','도입','10','강사 소개·오늘 만들 자료'),('15:10','동향·요구분석','35','업무 문제와 준비 조건'),('15:45','개입·과정설계','20','목표·연습·확인 방법'),('16:05','교육자료','10','같은 30분의 PPT·HTML'),('16:15','휴식','10','16:25 재개'),('16:25','교육 운영','35','공지·질문·투표·퀴즈'),('17:00','교육 결과','25','질문별 결과와 개선안'),('17:25','보고·현업 적용','5','보고서와 다음 실행')]
assert sum(int(row[2]) for row in agenda)==150
add('today','도입','150분 시연 구성',
    '<div class="timeline">'+''.join(f'<div class="time-item {"focus" if d in ["35","20","25"] else ""}"><p class="time">{start}</p><h3>{name}</h3><p class="duration">{d}<span class="small">분</span></p><p>{desc}</p></div>' for start,name,d,desc in agenda)+'</div>',
    notes('현장 시연은 2026년 12월 9일 15:00~17:30, 휴식 포함 150분이다.','교육동향 보고서가 요구분석에, 요구분석이 설계에, 설계가 PPTX·HTML 제작에 이어지는 실제 파일을 연다.','평가는 반응·행동·업무 시간과 품질의 질문으로 읽고 개선안과 보고서로 마무리한다. RDD·KOTE·STM은 별도 가상 자료의 선택 확장 장면이다.'),
    source='현장 150분 · 가상 과정 12시간 · 대표 학습구간 30분',state='진행 순서')

add('one-case','도입','이번에 만들 교육: 우리 팀 AX 과제',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">학습용 가상 운영지원팀</span><p class="highlight-line">전사 성과 창출을 위한<br><strong class="accent">우리 팀의 AX 과제<br>도출 및 수행</strong></p><p>월간 실적자료 취합·보고<br>시간과 품질을 함께 개선</p></div><div class="surface stack-loose"><h3>세 후보를 비교</h3><p>자료 취합 · 보고 초안 · 검토 지원</p><div class="rule"></div><h3>하나를 골라 작은 시험</h3><p>4주 실행계획과 확인 방법 작성</p></div></div>',
    notes('가상 과정의 우선 목표는 업무 생산성 향상이다. AX는 도구 사용뿐 아니라 업무 단계와 사람이 확인할 방법을 함께 바꾸는 것으로 설명한다.','가상 운영지원팀은 월간 보고 20건에 취합 24시간·초안 12시간·검토 8시간을 사용한다. 현재 작업량은 예상 절감 효과가 아니다.','전체 과정은 4차시·12시간, 제작하는 대표 학습구간은 2차시의 30분이다. 실제 시연 참석자와 가상 리더 240명을 구분한다.',resources=[('공통 사례와 조건',ax('00_강의안내/06_시나리오기준.json')),('대표팀의 업무자료',ax('03_교육과정설계/02_준비자료/05_대표팀_업무자료.md'))]),
    state='새 AX 가상 사례')

add('baseline','동향·요구분석','먼저 읽을 자료와 기준일',
    '<div class="number-strip">'+metric('240','명·팀','가상 사전명부',True)+metric('120','명','니즈 설문 응답')+metric('8','건','교육 요청')+metric('8','건','가상 인터뷰')+'</div><div class="callout">2027년 7월 27일의 사전 자료만 읽기</div>'+actions(action('첨부 파일과 집계 규칙',ax('02_교육요구분석/02_준비자료/08_분석조건.md'))),
    notes('실제 공개자료는 2026년 12월 2일까지 확인한 범위를 사용한다. 2027년 내부 자료는 교육용으로 생성한 가상 자료다.','명부는 240명·240팀, 니즈 응답은 120명이다. 미응답자의 상태는 확인되지 않았다.','업무기록 1,440행은 240팀×세 후보×두 사전 시점이다. 같은 팀의 보고 건수와 최종 오류가 반복되어 있으므로 후보별로 더하지 않는다.','이 단계에는 참여 여부·사후 반응·효과 추정값을 입력하지 않는다.',resources=[('사전 CSV와 읽는 조건',ax('02_교육요구분석/02_준비자료/08_분석조건.md'))]),
    source=link('새 AX 사전 자료',ax('02_교육요구분석/02_준비자료/08_분석조건.md')),state='가상 자료 · 사전 분석')

add('research-question','동향·요구분석','업무를 바꾸려면 무엇을 조사할까',
    '<div class="stack-loose"><p class="quote">“팀장이 AI로 바꿀 수 있는 일과<br>사람이 확인할 일은 무엇인가?”</p><div class="grid three"><div class="step"><h3>조사 대상</h3><p>팀 리더의 반복 업무<br>AI 활용과 업무 조건</p></div><div class="step"><h3>읽을 자료</h3><p>공식 연구·정책자료<br>발표일과 확인 범위</p></div><div class="step"><h3>남길 내용</h3><p>확인한 내용<br>내부에서 더 물을 질문</p></div></div></div>'+actions(prompt_button('Enterprise 조사 요청문','research',False),action('조사보고서 예시',ax('01_교육동향조사/04_완성자료/01_교육동향_조사보고서.md'))),
    notes('동봉한 실제 원문 발췌와 공식 출처 카드를 첨부한다. 조사 결과를 저장하고 다음 요구분석에서 다시 읽는다.','외부 연구만으로 우리 조직의 부족을 확정하지 않는다. 무엇을 내부 자료로 확인할지 질문을 만든다.','ILO·OECD 2025 자료는 제공 발췌 범위, OECD 2026 자료 두 건은 공식 초록 확인 범위다. 전문 전체를 검토했다고 쓰지 않는다.',resources=[('출처 카드',source_cards),('단계별 직접 실행',ax('01_교육동향조사/05_직접실행하기.md'))]),
    state='첨부 → 요청 → 검토 → 저장')

add('source-cards','동향·요구분석','공개자료에서 확인한 것과 남은 질문',
    '<div class="stack"><div class="source-row"><div class="year">ILO<br>2025</div><div><h3>AI가 닿는 구체적 업무</h3><p>잠재적 과업 노출을 살핀 연구</p></div><p>우리 업무는 어느 단계가 반복되는가?</p></div><div class="source-row"><div class="year">OECD<br>2025</div><div><h3>일반 업무자의 AI 활용</h3><p>전문 개발 기술과 활용 능력 구분</p></div><p>팀장이 무엇을 연습해야 하는가?</p></div><div class="source-row"><div class="year">2026<br>정책·연구</div><div><h3>자료 준비·검토·업무 방식</h3><p>사용 조건과 사람의 책임 확인</p></div><p>자료·권한·확인 기준은 준비됐는가?</p></div></div>',
    notes('고용노동부 2026년 4월 20일 보도자료는 자료 준비, 구체적 지시, 사람의 결과 확인을 검토할 수 있는 실제 정책자료다.','OECD/Eurofound 작업조직 자료는 2026년 11월 17일, OECD 조직의 에이전트 활용 자료는 9월 16일 발행이다. 두 건은 공식 초록만 확인했다.','화면 오른쪽의 질문은 이번 교육을 위한 적용 제안이다. 직업 노출을 실직률로, 해외 교육 공급을 사내 역량 부족으로 바꾸지 않는다.',resources=[('원문 위치·발표일·확인 범위',source_cards)]),
    source=link('실제 공개자료 5건',source_cards),state='원문 발췌·공식 초록 확인')

add('codex-skill','동향·요구분석','공개 스킬을 준비하고 직접 호출하기',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">K-Dense · MIT · v1.11</span><h3>원본과 이용 조건 확인</h3><p>고정한 원본 13개 파일<br>프로젝트 스킬 폴더에 준비</p><div class="code-line">$literature-review</div></div><div class="surface stack"><h3>순서대로 확인</h3><p>① 원본·LICENSE<br>② 준비 명령과 파일 확인<br>③ 명시 호출<br>④ 실제 결과와 실패 기록</p><div class="rule"></div><p class="small">기존 2출처 실행 결과와<br>이번 AX 보고서 예시를 구분</p></div></div>'+actions(prompt_button('Codex 호출 요청문','codex'),action('직접 준비·실행하기',ax('01_교육동향조사/05_직접실행하기.md')),action('기존 실제 결과',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/01_두출처검토_실제결과.md'))),
    notes('K-Dense literature-review v1.11의 고정 커밋과 MIT LICENSE, 스킬·지원 파일 13개 원본을 보존했다. 설치가 아니라 원본을 준비만 했다면 상태를 구분해 말한다.','VS Code나 Herdr에서 같은 프로젝트의 터미널을 열고 안내의 준비 명령을 실행한 뒤 Codex에서 $literature-review를 명시 호출한다. 자연어 요청문은 일반 터미널에 붙여넣지 않는다.','기존 2026년 12월 1일 실행에서는 ILO·OECD 두 자료의 제한된 검토 결과를 실제 생성했다. Codex 셸 DOI 점검은 DNS 제한, 일반 Mac 터미널의 후속 점검은 등록·서지 확인으로 기록되어 있다.','이번 새 실행은 실제 생성된 개인 결과와 실행기록으로 확인한다. 기존 결과를 새로 실행한 것처럼 말하지 않는다. Herdr 내부 실행 화면은 직접 관찰한 경우에만 완료로 표시한다.',resources=[('원본·설치·호출 안내',ax('01_교육동향조사/05_직접실행하기.md')),('기존 기록의 범위',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/00_기록읽기.md'))]),
    source=link('원본과 실제 실행 기록',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/04_기존실행검증.json')),state='공개 원본 · 실행 범위 구분')

add('combine-inputs','동향·요구분석','앞의 보고서에 사전 자료를 더하기',
    '<div class="grid two"><div class="surface stack"><h3>교육동향 보고서</h3><p>업무를 나누고<br>확인할 질문을 정함</p><span class="pill">앞 단계에서 저장한 파일</span></div><div class="surface stack"><h3>가상 내부 자료</h3><p>설문·요청·인터뷰<br>팀별 시간과 오류</p><span class="pill">사전 CSV 6개</span></div></div><p class="callout">어려운 행동과 준비되지 않은 업무 조건을 함께 읽기</p>'+actions(prompt_button('요구분석 요청문','synthesis',False)),
    notes('사전 CSV 6개, 동향 보고서, 분석조건 등 기본 첨부는 8개다. 앞 단계의 내 보고서가 있으면 제공 사본을 대신 첨부하고 파일명을 적는다.','AI가 파일 수·열·ID·결측을 먼저 확인하게 한다. 누락되면 예시로 채우지 말고 파일을 보완한다.','설문은 자기보고, 업무기록은 가상 기록, 인터뷰는 만들어진 사례다. 실제 조직 관찰로 설명하지 않는다.',resources=[('요구분석 진행 안내',ax('02_교육요구분석/01_진행안내.md')),('완성 보고서',needs_source)]),
    state='이전 결과를 다음 단계에 첨부')

add('needs-signals','동향·요구분석','선호가 많은 일과 격차가 큰 일',
    '<table class="data-table large-table"><thead><tr><th>먼저 개선할 후보</th><th>선택 인원</th><th>중요도−현재수준</th></tr></thead><tbody>'+
    ''.join(f'<tr><td>{code} {name}</td><td>{needs[code]["n"]}/120명</td><td>{needs[code]["gap"]:.2f}점</td></tr>' for code,name in [('C1','자료 취합'),('C2','보고 초안'),('C3','검토 지원')])+
    '</tbody></table><div class="callout">C1의 선택은 가장 많고, 격차 평균은 C2가 더 큼</div><p class="small">후보마다 응답자가 다름 · 자기보고와 실제 수행능력을 구분</p>',
    notes('새 CSV를 직접 집계한 결과다. C1 62명, C2 36명, C3 22명이며 후보별 평균의 분모도 각각 다르다.','C1의 격차 1.05, C2 1.44, C3 1.41점은 같은 사람이 세 후보를 모두 평정한 결과가 아니다.','장벽 응답은 검토 기준 28명, 공통 양식 27명, 접근권한 27명, 시간 24명, 기초 역량 14명이다. 가장 큰 장벽 한 가지의 응답이며 원인 비중을 추정한 값이 아니다.',resources=[('집계와 해석',needs_source),('니즈 원본 CSV',ax('02_교육요구분석/02_준비자료/03_가상니즈설문.csv'))]),
    source=link('120명 가상 응답의 실제 집계',needs_source),state='우선순위의 여러 조건 확인')

add('evidence-chain','동향·요구분석','왜 자료 취합부터 시험하는가',
    '<table class="data-table large-table"><thead><tr><th>대표팀 후보</th><th>현재 월 시간</th><th>자료 준비</th><th>실행 가능성</th></tr></thead><tbody><tr><td>C1 자료 취합</td><td>24시간</td><td>4/5</td><td>4/5</td></tr><tr><td>C2 보고 초안</td><td>12시간</td><td>3/5</td><td>4/5</td></tr><tr><td>C3 검토 지원</td><td>8시간</td><td>2/5</td><td>3/5</td></tr></tbody></table><div class="callout">반복 작업량과 시작 조건을 함께 보고 첫 시험 선택</div><p class="small">현재 시간은 예상 절감 효과가 아님 · C1은 완성 사례의 선택</p>',
    notes('AX_T001/PRE2의 세 행을 사용한다. 월간 보고 20건, 전체 44시간, 최종 오류 4건이다.','C1은 선호 인원·반복 작업량·자료 준비와 실행 가능성을 함께 보고 완성 사례로 정했다. 격차가 가장 커서 선정했다고 설명하지 않는다.','C2를 일부 완성 활동으로 사용하고, C3의 검토 기준과 책임을 함께 살핀다. 실제 자료 접근과 예외는 확인할 조건으로 남긴다.',resources=[('교육과 현업 지원의 선택',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))]),
    state='작성자가 검토한 선택 예시')

add('intervention-choice','개입·과정설계','교육과 함께 준비할 업무 조건',
    '<div class="grid two"><div class="surface stack"><h3>교육에서 연습</h3><p>후보 비교·과제 선택<br>작은 시험 계획<br>원문 대조·결과 확인</p></div><div class="surface stack"><h3>현업에서 준비</h3><p>공통 양식·사용할 자료<br>접근 허용·최종검토자<br>시험 시간·관리자 점검</p></div></div><p class="callout">교육만으로 권한·양식·승인이 생기지는 않음</p>'+actions(prompt_button('요구분석·개입선정 요청문','intervention'),action('개입선정표',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))),
    notes('교육요구분석의 N01~N04를 학습 행동으로 연결하고, 자료·절차·환경 문제는 별도의 담당 역할과 확인 시점으로 남긴다.','부서장 요청 AX_R04와 인터뷰 AX_I04는 자료 접근, AX_I07은 시험 시간의 준비가 필요함을 설명하는 가상 사례다.','담당 역할은 제안이며 실제 배정·승인 완료를 뜻하지 않는다. 시작 조건이 부족하면 작은 범위와 가상 자료로 연습한다.'),
    state='교육·업무 지원을 함께 선택')

add('alignment','개입·과정설계','목표마다 연습과 확인 방법 두기',
    '<table class="data-table"><thead><tr><th>목표</th><th>학습자가 하는 일</th><th>확인할 내용</th></tr></thead><tbody><tr><td>O1 과제 도출</td><td>세 후보 비교·선택</td><td>같은 기준과 선택 이유</td></tr><tr><td>O2 실험 설계</td><td>4주 실행계획 작성</td><td>자료·담당·범위·확인 방법</td></tr><tr><td>O3 결과 검토</td><td>원문 대조·오류 수정</td><td>수정 이유·미확인 내용</td></tr><tr><td>O4 정착·측정</td><td>시간·품질 기록 계획</td><td>분모·시점·다음 결정</td></tr></tbody></table>'+actions(prompt_button('과정설계 요청문','design'),action('전체 4차시 설계안',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md'))),
    notes('전체 과정은 각 180분의 4차시이며 휴식은 별도다. N01~N04가 O1~O4에 연결된다.','목표를 읽은 뒤 활동과 확인 방법을 같은 행에서 확인한다. 선택하는 것이 목표인데 설명만 있다면 직접 선택 활동이 필요하다.','Biggs의 목표·활동·평가 연결 개념을 참고했으며 공식 초록을 확인한 범위다. 이번 과정의 효과가 검증되었다고 말하지 않는다.',resources=[('교수학습 참고자료와 확인 범위',ax('03_교육과정설계/02_준비자료/04_교수학습_참고자료.md'))]),
    state='작성자가 검토한 설계 예시')

add('scaffolding','개입·과정설계','예시를 보고, 스스로 계획하기',
    '<div class="steps"><div class="step"><p class="step-n">1 · 완성 사례</p><h3>C1을 읽기</h3><p>선택 이유와<br>아직 확인할 조건</p></div><div class="step"><p class="step-n">2 · 일부 완성</p><h3>C2를 채우기</h3><p>자료·품질 확인·<br>다음 결정 세 칸</p></div><div class="step"><p class="step-n">3 · 직접 작성</p><h3>내 계획 쓰기</h3><p>후보 하나와<br>4주 실행계획</p></div><div class="step"><p class="step-n">4 · 기준 검토</p><h3>한 곳 고치기</h3><p>다섯 기준으로<br>빠진 조건 확인</p></div></div><div class="callout">한 화면의 한 행동 · 작성한 다음 확인 예시 공개</div>',
    notes('사례·후보 순서·표의 열 이름을 고정하고, 확인한 수치를 제공해 새 도구 조작과 계산을 동시에 요구하지 않는다.','시작이 어려우면 선택 이유 문장 틀과 일부 완성표를 유지한다. 익숙한 학습자는 시범을 줄이고 다른 후보나 예외를 더 검토한다.','이 네 단계는 이번 가상 학습자의 요구를 반영한 설계다. 특정 논문이 이 정확한 순서를 보편적으로 검증했다고 주장하지 않는다.',resources=[('대표 활동지',ax('03_교육과정설계/04_완성자료/02_대표학습구간_활동지.md'))]),
    state='초보자의 시작과 독립 작성 지원')

add('transfer','개입·과정설계','수업 뒤 4주, 무엇을 준비할까',
    '<div class="grid three"><div class="step"><h3>1주</h3><p>자료·항목·단위<br>담당 역할과 비교 방법</p></div><div class="step"><h3>2주</h3><p>일부 가상 문서로<br>예외와 검토 기준 확인</p></div><div class="step"><h3>3~4주</h3><p>같은 월간 보고 20건<br>기존 방법과 병행 시험</p></div></div><div class="surface"><p>작업시간과 전체시간 · 최종 오류 · 유지·수정·중단 조건</p></div>',
    notes('대표팀의 다음 월간 보고 한 주기를 작은 시험으로 삼는다. 20건은 월 보고 업무의 수이며 교육생 수가 아니다.','공통 양식·접근 허용·자료담당·최종검토·관리자 점검을 먼저 확인한다. 계획서에 적었다고 승인된 것은 아니다.','병행 시험의 준비·학습시간과 비교할 업무시간을 구분한다. 한 번의 시험으로 안정적인 효과나 현금 절감을 확정하지 않는다.',resources=[('현업 지원과 점검 조건',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))]),
    state='담당·자료·기간·확인 방법')

add('content-demo','교육자료','같은 30분을 PPT와 HTML로 만들기',
    '<div class="grid two"><div class="surface stack"><span class="tag">PPTX · 9장</span><h3>강사의 설명 순서</h3><p>사례·표·활동 안내<br>설명 노트와 확인 기준</p></div><div class="surface stack"><span class="tag">HTML · 9장</span><h3>직접 읽고 작성</h3><p>단계 이동·개인 입력<br>작성 결과 내려받기</p></div></div><div class="callout">같은 수치·제목·활동으로 만들고 실제 파일 열어 확인</div>'+actions(action('PPTX 열기',ax('04_교육자료제작/04_완성자료/01_AX과제선정_강의자료.pptx')),action('HTML 활동 열기',ax('04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html')),prompt_button('제작 요청문','content')),
    notes('2차시의 대표 30분은 9장으로 구성되며 2+3+3+4+4+3+5+4+2분이다. 2차시 180분 안에 포함된다.','과정설계 결과를 실제 첨부하고 공통 구성 JSON을 기준으로 PPTX와 HTML을 만든다. 두 파일의 숫자·순서·활동을 서로 대조한다.','C2 일부 완성 활동의 확인 예시는 작성 이후에 본다. HTML의 개인 저장은 운영 웹 제출이나 자동 평가가 아니다.',resources=[('공통 9장 구성',ax('03_교육과정설계/04_완성자료/03_교육자료_구성.json'))]),
    state='작성자가 검토한 실제 제작 파일')

add('break','휴식','휴식 · 16:25 재개',
    '<div class="stack-loose"><p class="highlight-line">10분 휴식</p><p class="lead">다음은 교육 운영 화면<br>공지·질문·투표·퀴즈 시연</p></div>',
    notes('16:15~16:25 휴식. 총 150분 안에 포함되어 있다.','강사는 운영 페이지의 연결 상태와 두 번째 확인 화면을 준비한다. 연결 전이면 실제 전송이 되는 것처럼 설명하지 않는다.'),
    theme='navy',state='16:15–16:25')

add('operations-entry','교육 운영','교육 안내와 참여 화면 열기',
    '<div class="grid four"><div class="surface stack"><h3>공지</h3><p>차시·준비사항<br>학습자료 링크</p></div><div class="surface stack"><h3>질의응답</h3><p>질문과 답변<br>진행 중 확인</p></div><div class="surface stack"><h3>투표</h3><p>우선 후보 선택<br>응답 분포 확인</p></div><div class="surface stack"><h3>퀴즈</h3><p>시간·오류 읽기<br>이해 확인</p></div></div>'+actions(action('AX 교육 운영 페이지',ops_viewer),prompt_button('운영 페이지 제작 요청문','ops-build')),
    notes('과정명·4차시 제목·PPTX·HTML 링크가 설계안과 같은지 먼저 확인한다.','운영 웹은 공지·질의응답·투표·퀴즈로 구성한다. 과제제출·강사피드백 기능은 포함하지 않는다.','개인 활동지 저장과 서버의 참여 기록을 구분한다. 현장 참가자의 기록은 가상 리더 240명의 평가 자료와 합치지 않는다.',resources=[('운영 단계 안내',ax('05_교육운영/01_진행안내.md'))]),
    state='화면과 연결 상태 확인')

add('tool-roles','교육 운영','어느 화면에서 무엇을 할까',
    '<table class="data-table large-table"><thead><tr><th>화면</th><th>하는 일</th><th>확인할 결과</th></tr></thead><tbody><tr><td>VS Code</td><td>파일·코드·터미널 열기</td><td>변경할 파일과 문장</td></tr><tr><td>Codex CLI</td><td>읽기·수정·실행 요청</td><td>실제 변경과 실행 결과</td></tr><tr><td>Herdr</td><td>프로젝트의 터미널 작업 관리</td><td>선택한 작업 폴더와 세션</td></tr><tr><td>브라우저</td><td>화면·참여·동기화 확인</td><td>사용자가 실제 보는 동작</td></tr></tbody></table>',
    notes('자연어 요청은 Codex 입력 화면에 넣고, 설치·실행 명령은 일반 터미널에서 실행한다. 현재 어느 화면인지 먼저 설명한다.','Herdr 내부 조작을 실제로 관찰하지 않았다면 시연할 역할로만 설명한다. 연결된 도구의 존재와 실제 실행 완료를 구분한다.','ChatGPT Enterprise의 사후 실습은 준비파일 첨부→요청→검토→내려받기→다음 단계 재첨부로 진행한다.',resources=[('전체 단계 따라보기',ax('00_강의안내/02_시연따라보기.html'))]),
    state='파일·요청·실행·화면 확인')

add('live-edit','교육 운영','공지 한 문장을 바꾸고 확인하기',
    '<div class="steps"><div class="step"><p class="step-n">1</p><h3>대상 확인</h3><p>파일과<br>현재 공지 읽기</p></div><div class="step"><p class="step-n">2</p><h3>수정 요청</h3><p>바꿀 문장과<br>필요한 범위 지정</p></div><div class="step"><p class="step-n">3</p><h3>로컬 확인</h3><p>문구·버튼·<br>자료 링크 확인</p></div><div class="step"><p class="step-n">4</p><h3>게시 확인</h3><p>변경 파일·실행·<br>공개 화면 대조</p></div></div>'+actions(prompt_button('공지 수정 요청문','ops',False),action('운영 페이지',ops_viewer)),
    notes('운영 단계의 실제 수정 요청문을 사용한다. 문장을 바꾼 뒤 공지·질문·투표·퀴즈의 기존 동작을 확인한다.','저장·커밋·배포·브라우저 반영은 서로 다른 상태다. 실행하지 않은 게시를 완료로 말하지 않는다.','비밀 키와 실제 개인 기록을 공개 코드에 넣지 않는다. 상세 설정은 운영 안내에서 확인한다.',resources=[('운영 직접 실행 안내',ax('05_교육운영/05_직접실행하기.md'))]),
    state='실제로 확인한 단계만 완료')

add('live-interaction','교육 운영','내 질문이 다른 화면에도 보이는가',
    '<div class="grid two"><div class="surface stack"><h3>참여자 화면</h3><p>시험 질문 한 건 입력<br>투표·퀴즈 응답</p></div><div class="surface stack"><h3>다른 세션의 화면</h3><p>같은 질문과 응답 확인<br>답변 후 상대 화면 확인</p></div></div><div class="callout">독립된 두 세션에서 같은 기록을 확인해야 동기화 검증</div>',
    notes('연결 상태를 먼저 읽는다. 같은 기기의 화면만 갱신되거나 브라우저 저장소에만 남은 경우는 여러 사용자의 실시간 동기화 확인이 아니다.','한 세션에서 질문을 보내고 다른 세션에서 확인한다. 답변·투표·퀴즈도 실제 기록과 수를 대조한다.','연결 실패나 미확인 상태를 화면과 설명에 남긴다. 정적인 웹페이지 파일을 열었다는 이유로 서버 전송이 완료됐다고 표시하지 않는다.',resources=[('운영 화면',ops_viewer),('직접 확인할 조건',ax('05_교육운영/02_준비자료/02_운영검토목록.md'))]),
    state='실제 연결 상태에서 확인')

add('operations-handoff','교육 운영','운영 기록에서 다음 안내 만들기',
    '<div class="grid three"><div class="step"><h3>실제 기록</h3><p>질문·답변<br>투표·퀴즈 내보내기</p></div><div class="step"><h3>읽을 내용</h3><p>남은 질문<br>다시 설명할 부분</p></div><div class="step"><h3>다음 안내</h3><p>보완 설명과<br>참고 자료 정리</p></div></div><div class="callout">내려받은 기록이 없으면 요약을 완료했다고 쓰지 않기</div>'+actions(prompt_button('운영 기록 요약 요청문','ops-summary')),
    notes('현재 운영 화면에서 실제로 내려받은 JSON을 첨부한다. 결과를 가상 리더 교육의 출결·반응·성과로 바꾸지 않는다.','기록 수·기간·세션·미해결 항목을 먼저 확인하고 후속 공지 초안을 작성한다. 응답이 없다는 사실도 그대로 남긴다.','준비된 요약 양식은 빈 형식이며 실제 운영 결과가 아니다. 시연 전 가짜 참여 기록을 만들어 넣지 않는다.',resources=[('운영 기록 요약양식',ax('05_교육운영/02_준비자료/06_운영기록_요약양식.md'))]),
    state='실제 기록이 있을 때만 요약')

add('evaluation-cohorts','교육 결과','평가에서 답할 네 가지 질문',
    '<div class="grid two"><div class="surface stack"><h3>1. 교육 경험</h3><p>내용·속도·실습은 어떠했는가?</p></div><div class="surface stack"><h3>2. 리더의 행동</h3><p>과제 선택·실험·검토·측정은 달라졌는가?</p></div><div class="surface stack"><h3>3. 팀의 업무</h3><p>같은 업무량에서 시간과 품질은 달라졌는가?</p></div><div class="surface stack"><h3>4. 다음 조치</h3><p>무엇을 보완하고 어떻게 보고할 것인가?</p></div></div>'+actions(prompt_button('반응 분석 요청문','reaction'),prompt_button('행동·생산성 분석 요청문','quant')),
    notes('새 AX240 가상 자료는 전체 240명·240팀, 참석 90명, 수료 76명, 반응 응답 72명이다. 사전 자료와 같은 course_id를 사용한다.','반응·다면평가·팀 생산성은 질문과 분석 단위가 다르다. 매칭·결측 처리 후 실제 표본 수를 각 결과에 따로 적는다.','RDD800과 TEXT600은 이전에 실행한 별도 가상 사례의 확장이다. 이번 AX 데이터와 결합하지 않는다. 현장 운영 기록 역시 분리한다.',resources=[('평가 질문별 결과',quant_viewer),('별도 확장 사례의 범위',ax('06_교육결과분석/06_확장사례/00_확장사례_안내.md'))]),
    state='새 AX 자료 · 실제 계산')

add('reaction','교육 결과','교육 경험과 적용 준비는 어떠했는가',
    '<div class="chart-layout">'+chart(QDIR/'20_반응.svg','ax-reaction','새 AX 가상 반응 설문의 문항별 점수 분포')+'<div class="stack-loose">'+metric(str(q['reaction']['responses']),f'/{q["reaction"]["eligible_attendees"]}명','반응 응답 · 80%',True)+'<p>진행 속도 <strong>3.18/5</strong><br>유효 응답 67명</p><p class="small">미응답 18명<br>주관식 68건은 원문 확인 필요</p></div></div>',
    notes('실제 제공된 새 CSV를 계산한 결과다. 90명 중 72명 응답이며 미응답 18명과 문항별 결측을 구분한다.','업무 관련성 평균 3.85, 실습의 도움 3.44, 설명의 명확성 3.60점은 각각 72명이다. 진행 속도 3.18점은 67명, 적용 계획 3.47점은 68명이다.','반응·적용 계획은 실제 행동이나 생산성 변화가 아니다. 키워드 감정·주제 분류는 원문을 읽기 전 초안으로, 사람의 검토 완료나 KOTE 결과로 표시하지 않는다.',resources=[('문항별 실제 표',ax('06_교육결과분석/04_완성자료/03_반응_문항별집계.csv')),('주관식 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv'))]),
    source=link('문항마다 응답 수·결측 확인',quant_viewer),state='질문 1 · 반응')

add('regression','교육 결과','리더의 행동은 무엇으로 확인하는가',
    '<div class="grid four"><div class="surface stack"><h3>O1</h3><p>업무에서<br>AX 과제 찾기</p></div><div class="surface stack"><h3>O2</h3><p>작은 시험<br>설계하기</p></div><div class="surface stack"><h3>O3</h3><p>결과 확인하고<br>고치기</p></div><div class="surface stack"><h3>O4</h3><p>적용·측정<br>이어가기</p></div></div><div class="callout">상사·동료·부하의 사전·사후 평정 · 자기평가는 별도</div><p class="small">참여자와 비교집단의 사전 조건부터 확인</p>',
    notes('다면평가 원자료에서 문항·평가자·시점별 유효 응답을 확인하고 행동점수를 재계산했다. 상사 25%·동료 25%·부하 50%이며 자기평가는 외부점수에서 제외했다.','다음 화면에서 비교할 사람의 사전 조건과 남은 차이를 확인한 뒤 변화량을 읽는다. 점수 변화가 교육 때문이라는 결론은 자동으로 나오지 않는다.','보조 회귀는 완전관측 219명에서 사전 조건을 고려한 참석 관련 차이 3.55점, 조건부 95% 구간 2.72~4.37점이다. 분석 표본·모형에 조건부인 관련성이며 다른 방법과 성능 순위를 매기지 않는다.',resources=[('다면평가와 목표별 집계',ax('06_교육결과분석/04_완성자료/18_다면과목표별_기술통계.csv')),('보조 회귀의 실제 계수',ax('06_교육결과분석/04_완성자료/09_회귀계수.csv'))]),
    source=link('원자료 재채점과 표본 확인',quant_viewer),state='질문 2 · 행동의 측정')

add('matching','교육 결과','비교할 두 집단은 충분히 비슷한가',
    '<div class="chart-layout">'+chart(QDIR/'21_균형.svg','ax-balance','새 AX 자료의 매칭 전후 사전 특성 차이')+'<div class="stack-loose"><h3>매칭 <strong>30쌍</strong></h3><p>사전 특성의 최대 차이<br><strong class="accent">'+f'{q["psm"]["balance_matched"]["max_abs_smd"]:.3f}'+'</strong></p><p>0.10을 넘는 차이가 남음</p><p class="small">매칭만으로 비교 조건이<br>충분해졌다고 볼 수 없음</p></div></div>',
    notes('성향점수 매칭은 관측한 사전 특성이 가까운 참여자와 비교자를 찾는 절차다. 사후 반응·수료·성과는 매칭 변수에 넣지 않았다.','30쌍을 만들었으나 사전 건당 시간의 표준화 차이는 0.6953, 업무 표준화는 0.3940으로 남았다. 균형이 충분히 좋아졌다고 결론내리지 않는다.','행동의 양쪽 시점이 있는 표본은 27쌍, 생산성은 25쌍이다. 탈락과 완전관측 후 균형도 따로 확인한다. 이 조건을 다음 변화 결과에 함께 붙인다.',resources=[('균형 표',ax('06_교육결과분석/04_완성자료/07_공변량균형.csv')),('표본과 결측',ax('06_교육결과분석/04_완성자료/10_표본과결측.csv'))]),
    source=link('PSM은 비교 대상을 찾는 절차',quant_viewer),state='결과 해석 전 · 남은 차이 확인')

add('did','교육 결과','행동과 업무의 변화, 어디까지 말할까',
    '<div class="chart-layout">'+chart(QDIR/'23_생산성변화.svg','ax-productivity','같은 완전관측 25쌍에서 보고 한 건에 걸린 시간의 사전·사후 변화')+'<div class="stack-loose">'+metric(f'{q["productivity"]["estimate"]:.2f}','분/건','두 집단의 시간 변화 차이',True)+'<p>행동점수 <strong>+'+f'{q["behavior"]["estimate"]:.2f}'+'점</strong> · 27쌍</p><p>오류율 <strong>'+f'{q["quality"]["estimate"]:.2f}'+'%p</strong> · 25쌍</p><p class="small">오류율 구간은 0 포함<br>잔여 집단 차이·다른 변화 점검</p></div></div>',
    notes('이중차분 DID는 같은 분석 표본에서 참여집단의 전후 변화와 비교집단의 전후 변화를 빼는 것이다. 매칭 PSM과 하는 일이 다르다.','행동 27쌍: 참여자 변화 5.0664점−비교자 변화 1.6300점=3.4364점. 조건부 95% 구간 1.8639~5.0089점, 18개 단위다.','생산성 25쌍: 참여팀 −18.1906분/건−비교팀 −5.9758분/건=−12.2148분/건. 조건부 구간 −15.7401~−8.6894, 19개 단위다.','같은 25쌍의 최종 오류율 차이는 −4.2334%p, 구간 −8.6729~0.2061%p다. 0을 포함하므로 품질 개선이나 품질 유지가 입증되었다고 쓰지 않는다. 시간 감소를 현금 절감으로 바꾸지 않는다.','매칭 후 남은 큰 차이, 비무작위 참석, 동시기 변화, 짧은 사전 경로, 결측을 함께 고려한다. 구간은 고정한 성향점수·매칭·완전관측 표본에 조건부이며 선택 불확실성 전체를 반영하지 않는다.',resources=[('질문별 변화 결과와 표본',ax('06_교육결과분석/04_완성자료/08_질문별_변화차이.csv')),('가정 민감도',ax('06_교육결과분석/04_완성자료/15_가정민감도.csv'))]),
    source=link('DID는 같은 표본의 두 변화 비교',quant_viewer),state='질문 2·3 · 조건을 붙여 읽기')

add('rdd','교육 결과','선택 확장: 배정 기준점이 있을 때',
    '<div class="chart-layout">'+chart(XDIR/'08_결과/13_RDD기준점.svg','extension-rdd','별도 가상 800명의 지원 점수 60점 주변 회귀불연속 예시')+'<div class="stack-loose"><span class="tag">별도 RDD800 · 기존 실행본</span><h3>지원 점수 <strong>60점</strong></h3><p>기준점 ±12점 · 314명</p>'+metric(f'{rq["primary"]["estimate"]:.2f}','점','기준점 주변의 차이')+'<p class="small">AX240과 합치지 않음<br>현재 회차의 신규 계산 아님</p>'+jump('AX 개선안으로 이동','joint-reading')+'</div></div>',
    notes('선택 확장이다. 별도 800명 가상 배정 사례의 이전 실행 결과를 보존한 것으로 새 AX 자료와 결합하지 않는다.','지원 필요 점수 60점 이상에 배정하고 전원 참석한 sharp RDD 가정이다. ±12점 314명의 국소 차이 2.97점, HC3 근사 구간 0.13~5.82점이다.','±8점 구간은 0을 포함한다. 기준점 조작 가능성·다른 정책·함수형태·대역폭을 검토하며 rdrobust 편향보정 결과로 설명하지 않는다.',resources=[('RDD 확장 읽는 법',ax('06_교육결과분석/06_확장사례/02_RDD800_기존실행본/00_AX에서_읽는법.md')),('보존한 RDD 결과',ax('06_교육결과분석/06_확장사례/02_RDD800_기존실행본/00_RDD만_읽을요약.json'))]),
    state='선택 확장 · 별도 가상 자료')

def emotion_card(item):
    rows=''.join(f'<div class="emotion-row"><span>{escape(r["label"])}</span><b>{r["score"]:.3f}</b></div>' for r in item['top_three'])
    return f'<div class="surface white stack"><p class="small">별도 가상 예문 {escape(item["document_id"])}</p><p class="quote compact">“{escape(item["text"])}”</p><div class="emotion-scores">{rows}</div></div>'
add('kote','교육 결과','선택 확장: 글의 여러 감정 읽기',
    '<div class="grid two">'+''.join(emotion_card(x) for x in kote_examples[:2])+'</div><p class="small">KOTE의 기존 실제 추론 결과 · AX 반응 68건을 분석한 결과가 아님</p>'+jump('AX 개선안으로 이동','joint-reading'),
    notes('별도 가상 예문과 600문서에서 이전에 실행한 KOTE 원저자 모형의 결과다. 이번 AX 후기와 결합하지 않는다.','한국어 온라인 댓글 기반의 44개 라벨 다중 분류이므로 점수 합계가 1일 필요는 없다. 만족도나 사람의 감정을 확정한 값이 아니다.','시연 기준 0.4는 교육 후기에서 검증한 절단점이 아니다. 원문·복합 감정·문맥을 읽고 사람이 분류를 검토한다.',resources=[('텍스트 확장 읽는 법',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/00_AX에서_읽는법.md')),('보존한 실제 결과',text_viewer),('원저자 논문','https://aclanthology.org/2024.lrec-main.1499/')]),
    state='선택 확장 · 기존 실제 모형 결과')

topic_names={1:'현업 적용과 지원',2:'접속과 자료 준비',3:'행동 관찰과 피드백',4:'기초와 단계별 설명'}
topic_cards=''.join(f'<div class="topic"><h3>토픽 {x["topic"]} · {topic_names[x["topic"]]}</h3><p class="words">{escape(" · ".join(x["frex_words"].split(" · ")[:5]))}</p><p class="small">제목은 대표 원문을 읽은 해석</p></div>' for x in stm['topics'])
representative=next(x for x in topic_docs if x['topic']=='2')
rep_sentence=representative['text'].split('. ')[0]+'.'
add('stm-topics','교육 결과','선택 확장: 후기의 주제 찾기',
    '<div class="topic-grid">'+topic_cards+'</div><div class="surface"><p class="quote compact">“'+escape(rep_sentence)+'”</p><p class="small">별도 TEXT600 · 문서 '+escape(representative['document_id'])+'의 일부</p></div>',
    notes('별도 가상 후기 600문서에 R stm을 이전에 실제 적합한 결과다. 새 AX 주관식 68건의 결과가 아니다.','상위 단어와 대표 문서를 대조해 토픽명을 붙였다. 토픽 번호는 모형의 식별값이고 한국어 제목은 해석이다.','K=4는 사전 지정한 시연 규격이다. 전처리 사전의 한계, K=3·5와 초기값 변화, 사전 밖 표현·부정·동음이의를 함께 검토한다.',resources=[('대표 원문과 모형 결과',text_viewer)]),
    state='선택 확장 · 별도 600문서')

add('stm-covariates','교육 결과','선택 확장: 사전 경험과 주제의 관계',
    '<div class="chart-layout">'+chart(TDIR/'07_실행결과/04_차트/02_STM_사전경험차이.svg','extension-stm','별도 TEXT600 모형의 사전 AI 경험 유무별 토픽 비중 차이')+'<div class="stack-loose"><span class="tag">별도 TEXT600 · 기존 실행본</span><h3>사전 AI 경험<br>있음 − 없음</h3><p>행동·피드백 <strong>+10.16%p</strong><br>기초·단계 <strong>−14.12%p</strong></p><p class="small">직무·근속을 포함한 관련성<br>인과효과로 해석하지 않음</p></div></div>',
    notes('이전 prevalence 모형에 사전 직무·AI 경험·근속을 넣은 결과다. AX240에서 관찰한 차이가 아니다.','다른 변수를 패키지 기본 중앙값에 둔 조건에서 경험 유무를 비교했다. 토픽 3의 구간 6.38~13.96%p, 토픽 4의 구간 −17.79~−10.34%p이며 0을 포함하는 다른 토픽도 함께 읽는다.','관련성은 경험의 인과효과와 다르다. 실제 업무자의 새로운 문서에는 다시 전처리·적합·원문 검토가 필요하다.',resources=[('기존 STM 수치',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/17_발표용핵심.json')),('STM 공식 방법 문서','https://www.jstatsoft.org/article/view/v091i02')]),
    state='선택 확장 · 인과효과와 구분')

office=next(x['top_words'] for x in content_words if x['content_level']=='office' and x['topic']=='1')
frontline=next(x['top_words'] for x in content_words if x['content_level']=='frontline' and x['topic']=='1')
add('stm-content','교육 결과','선택 확장: 같은 주제의 다른 표현',
    '<div class="grid two"><div class="surface stack"><span class="tag">별도 사례 · 사무</span><p class="quote compact">'+escape(office)+'</p></div><div class="surface stack"><span class="tag">별도 사례 · 현장</span><p class="quote compact">'+escape(frontline)+'</p></div></div><div class="callout">단어만으로 단정하지 않고 대표 문장의 맥락 확인</div>'+jump('AX 개선안으로 돌아가기','joint-reading'),
    notes('이전 content 모형의 동일 토픽 안에서 사무·현장 집단 표현을 비교한다. 앞 화면 prevalence 모형과는 별도 적합이므로 토픽 번호를 자동으로 맞추지 않는다.','자료는 별도의 합성 후기이며 실제 사내 직무 차이를 확정한 결과가 아니다. 단어와 원문을 다시 읽어 설명한다.','확장 장면을 마친 뒤 새 AX 자료의 질문별 결과와 개선안으로 돌아간다.',resources=[('표현 차이의 원본 표',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/07_실행결과/02_STM/05_직무별표현_별도모형.csv'))]),
    state='선택 확장 · AX 사례와 분리')

add('joint-reading','교육 결과','읽은 결과를 다음 교육의 개선으로',
    '<table class="data-table"><thead><tr><th>새 AX 자료에서 읽은 내용</th><th>제안할 개선</th><th>다시 확인할 것</th></tr></thead><tbody><tr><td>속도 3.18/5, n=67<br>화면이 빠르다는 의견 AX_S004</td><td>한 행동씩 멈추기<br>작성 뒤 확인 답 공개</td><td>멈추는 장면과 실제 작성시간</td></tr><tr><td>권한·양식 문제 의견 AX_S012</td><td>허용자료·공통 양식 준비<br>현업 담당의 지원 확인</td><td>접근·자료·시험 시간</td></tr><tr><td>시간 변화 차이 감소<br>품질 차이는 불확실</td><td>같은 업무량·오류 기준 유지<br>작은 시험과 기록 계속</td><td>잔여 집단 차이·다른 변화</td></tr></tbody></table>'+actions(prompt_button('개선안 작성 요청문','improve'),action('질문별 결과 해설',ax('06_교육결과분석/04_완성자료/02_질문별_결과해설.md'))),
    notes('이번 AX 과정의 반응·행동·생산성 자료로 돌아온다. 별도 TEXT600의 토픽을 AX 후기의 비율처럼 붙이지 않는다.','AX_S004는 연습은 유용했지만 화면 전환이 빠르다고 쓴 가상 원문, AX_S012는 권한과 표준 양식이 해결되지 않았다는 가상 원문이다. 키워드 초안 라벨과 사람의 해석을 구분한다.','개선안은 결과를 읽은 제안이며 실제 시행 완료가 아니다. 담당 역할·확인 시점·다음 측정을 함께 남긴다.','교육 효과의 확정 대신 조건부 변화 결과와 남은 한계를 적고, 판단을 바꾸려면 어떤 자료가 필요한지 보고한다.',resources=[('가상 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv'))]),
    state='질문 4 · 개선안 제안')

add('report','보고·현업 적용','결과와 다음 조치를 보고서로 남기기',
    '<div class="grid split-even"><div class="stack-loose"><p class="highlight-line">무엇을 했고,<br>무엇이 달라졌으며,<br><strong class="accent">무엇을 더 확인할까</strong></p></div><div class="surface stack"><h3>질문별 결과와 조건</h3><p>반응 · 행동 · 시간·품질<br>표본·결측·남은 차이</p><div class="rule"></div><h3>다음 교육과 현업 조치</h3><p>보완할 내용·담당 역할<br>확인 시점과 다음 결정</p></div></div>'+actions(action('완성 보고서 열기',ax('07_결과보고/04_완성자료/02_최종결과보고서.html')),action('Word 내려받기',ax('07_결과보고/04_완성자료/03_최종결과보고서.docx')),prompt_button('결과보고 요청문','report')),
    notes('앞 단계에서 실제 저장한 조사·요구분석·설계·제작·운영 기록과 평가 결과를 읽는다. 제공 예시를 썼다면 입력 기록에 표시한다.','가상 자료의 실제 계산과 실제 교육 효과를 구분한다. 27쌍 행동·25쌍 생산성, 큰 잔여 불균형, 오류율 구간의 0 포함을 유지한다.','현장 운영 기록이 없으면 누락과 미관찰로 남긴다. 실제 참가자의 기록을 가상 리더 과정의 운영 실적으로 쓰지 않는다.','완성 보고서는 작성자가 검토한 예시다. 새 AI 실행 결과는 별도 개인 파일과 실행기록으로 구분한다.',resources=[('Markdown 보고서',ax('07_결과보고/04_완성자료/01_최종결과보고서.md'))]),
    state='작성자가 검토한 가상 결과보고')

add('take-home','보고·현업 적용','우리 업무에서 다음 실행 준비하기',
    '<div class="stack-loose"><p class="lead">반복 업무 한 가지를 고르고<br>실제 사용할 자료와 확인 방법을 준비</p><div class="grid three"><div class="step"><h3>입력</h3><p>사용 가능한 자료<br>업무 범위와 조건</p></div><div class="step"><h3>작성할 결과</h3><p>보고서·교육자료<br>운영 화면과 개선안</p></div><div class="step"><h3>사람의 확인</h3><p>수치·원문·동작<br>남은 조건과 다음 결정</p></div></div></div>'+actions(action('새 시연 자료와 단계 보기',ax('00_강의안내/02_시연따라보기.html')),action('전체 파일 안내',ax('00_강의안내/01_시연흐름.json'))),
    notes('레포지토리를 내려받으면 준비자료와 요청문, 검토된 완성 예시를 같은 순서로 열 수 있다.','ChatGPT Enterprise에서는 파일 첨부→요청→결과 검토→저장→다음 단계 재첨부를 반복한다. 파일이 PC에 자동 저장됐다고 가정하지 않는다.','결과를 읽은 뒤 하나를 실제로 수정하고 다시 확인한다. 미확인 조건과 다음 점검을 남겨 업무에 이어간다.','단축키 T는 목차, N은 메모, F는 전체 화면이다. 필요하면 읽기 보기로 전체 내용을 다시 확인한다.'),
    theme='navy',state='내 자료로 이어서 실행')



def text_blocks(raw):
    """백틱·틸드 펜스를 구분하고 text 요청문만 추출한다."""
    fenced=re.findall(r'^(\x60{3}|~~~)([^\n]*)\n(.*?)^\1[ \t]*$',raw,re.S|re.M)
    return [body.strip() for marker,language,body in fenced if language.strip() in ('','text')]

prompt_specs={
    'research':('Enterprise 교육동향 조사 요청문',S1/'03_AI요청문.md',1),
    'codex':('공개 스킬 명시 호출 요청문',S1/'03_AI요청문.md',0),
    'synthesis':('교육요구분석 요청문',S2/'03_AI요청문.md',0),
    'intervention':('교육요구·개입선정 요청문',S2/'03_AI요청문.md',0),
    'design':('교육과정 설계 요청문',S3/'03_AI요청문.md',0),
    'content':('PPTX·HTML 교육자료 제작 요청문',S4/'03_AI요청문.md',0),
    'ops-build':('운영 화면 개편 요청문',S5/'03_AI요청문.md',0),
    'ops':('실제 공지 한 곳 수정 요청문',S5/'03_AI요청문.md',1),
    'ops-summary':('실제 운영 JSON 요약 요청문',S5/'03_AI요청문.md',2),
    'reaction':('반응과 원문 분석 요청문',S6/'03_AI요청문.md',0),
    'quant':('행동·생산성 분석 요청문',S6/'03_AI요청문.md',1),
    'improve':('평가 결과에서 개선안 작성',S6/'03_AI요청문.md',2),
    'report':('최종 결과보고 요청문',S7/'03_AI요청문.md',0),
}
prompts={}
for key,(title,path,index) in prompt_specs.items():
    blocks=text_blocks(path.read_text(encoding='utf-8'))
    assert len(blocks)>index, f'{path}: 요청문 {index+1} 누락'
    prompts[key]={'title':title,'text':blocks[index],'source':'../../'+path.relative_to(ROOT).as_posix()}

def resource(name,path=None):
    return {'name':name,**({'href':path} if path else {})}

def items(stage,names):
    return [resource(name,ax(stage+'/02_준비자료/'+name)) for name in names]

research_inputs=items('01_교육동향조사',['01_ILO_생성형AI와일자리_원문발췌.txt','02_OECD_AI역량과훈련_원문발췌.txt','03_고용노동부_AI기초역량_보도자료.txt','05_출처카드.md','06_조사질문.md'])
analysis_inputs=items('02_교육요구분석',['01_가상리더팀_사전명부.csv','02_가상교육요구_요청.csv','03_가상니즈설문.csv','04_가상인터뷰.csv','05_가상팀업무_사전기록.csv','06_가상업무지표_정의.csv','07_교육동향_조사보고서.md','08_분석조건.md'])
design_inputs=items('03_교육과정설계',['01_교육요구분석_보고서.md','02_개입선정_검토표.md','03_교육설계조건.md','04_교수학습_참고자료.md','05_대표팀_업무자료.md'])
reaction_inputs=items('06_교육결과분석',['01_가상교육참여.csv','02_가상반응설문.csv','07_변수와분석기준.md'])+[resource('06_분석실행.py',ax('06_교육결과분석/06_분석실행.py'))]
quant_inputs=items('06_교육결과분석',['01_가상교육참여.csv','03_가상다면평가.csv','04_가상행동패널.csv','05_가상팀생산성패널.csv','06_사전명부_분석용.csv','07_변수와분석기준.md'])+[resource('06_분석실행.py',ax('06_교육결과분석/06_분석실행.py'))]
prompt_inputs={
    'research':{'groups':[{'label':'첨부할 실제 공개자료와 조사 조건','items':research_inputs}],'handoff':'내려받아 01_교육동향조사_내결과.md로 저장. 확인한 결과를 다음 요구분석에 첨부.'},
    'codex':{'groups':[{'label':'먼저 원본·준비 명령·호출 위치 확인','items':[resource('05_직접실행하기.md',ax('01_교육동향조사/05_직접실행하기.md'))]},{'label':'Codex가 읽을 공개자료와 조건','items':research_inputs}],'handoff':'$literature-review 명시 호출. 실제 생성 파일과 실패·미확인 상태를 기록. 기존 결과와 새 실행을 구분.'},
    'synthesis':{'groups':[{'label':'기본 첨부 8개 · 07번은 검토한 내 동향 보고서로 교체 가능','items':analysis_inputs}],'handoff':'숫자와 해석을 검토한 뒤 02_교육요구분석_내결과.md 저장. 개입선정 표도 같은 결과에 포함.'},
    'intervention':{'groups':[{'label':'요구분석과 같은 입력 · 교육 밖의 조치를 함께 검토','items':analysis_inputs}],'handoff':'공통 양식·자료 접근·시험 시간·검토 책임을 포함한 결과를 과정설계로 전달.'},
    'design':{'groups':[{'label':'기본 첨부 5개 · 01·02는 내 요구분석 결과 한 개로 교체 가능','items':design_inputs}],'handoff':'4차시 12시간과 대표 30분 설계를 03_교육과정설계_내결과.md로 저장. 9장 상세안을 제작 단계에 첨부.'},
    'content':{'groups':[{'label':'내 설계 결과와 공통 제작 조건','items':[resource('03_교육과정설계_내결과.md'),*items('04_교육자료제작',['01_교육자료_구성.json','02_교육과정_설계안.md','03_대표팀_기초자료.csv','04_AX과제선정_빈활동지.md'])]}],'handoff':'PPTX와 HTML을 모두 열어 9장의 수치·순서·활동을 비교. 개인 입력 저장은 운영 웹 제출이 아님.'},
    'ops-build':{'groups':[{'label':'운영 화면을 만들 때 읽을 자료','items':items('05_교육운영',['01_운영안내_초안.md','02_운영검토목록.md','03_기존운영화면.html.txt','04_기존운영.js.txt','05_기존화면.css.txt'])}],'handoff':'공지·질의응답·투표·퀴즈만 구성. 실제 연결·두 세션 확인 전에는 동기화 완료로 표시하지 않음.'},
    'ops':{'groups':[{'label':'수정할 실제 운영 화면','items':[resource('01_교육운영페이지.html',ops_viewer)]}],'handoff':'문장 변경 후 화면과 기존 버튼·자료 링크 확인. 게시 여부는 실제 반영 상태로 보고.'},
    'ops-summary':{'groups':[{'label':'실제로 내보낸 기록과 요약 형식','items':[resource('현재 운영 화면에서 내려받은 JSON'),*items('05_교육운영',['06_운영기록_요약양식.md'])]}],'handoff':'운영 JSON이 없으면 요청을 멈추고 미관찰로 기록. 실제 참여 기록과 가상 교육평가를 섞지 않음.'},
    'reaction':{'groups':[{'label':'반응 분석에 첨부할 파일 4개','items':reaction_inputs}],'handoff':'reaction 모드의 실제 실행 결과를 저장. 키워드 분류는 원문을 읽고 수정할 초안.'},
    'quant':{'groups':[{'label':'행동·생산성 분석에 첨부할 파일 7개','items':quant_inputs}],'handoff':'quant 모드의 실제 결과 저장. 사전 균형·결측·표본과 함께 행동·시간·품질을 읽기.'},
    'improve':{'groups':[{'label':'계산한 결과와 내 해석 메모','items':[resource('내 평가 메모'),resource('01_평가요약.json',ax('06_교육결과분석/04_완성자료/01_평가요약.json')),resource('08_질문별_변화차이.csv',ax('06_교육결과분석/04_완성자료/08_질문별_변화차이.csv')),resource('검토한 교육설계와 실제 운영 기록')]}],'handoff':'질문별 결과→해석 조건→개선안→담당 역할·시점. 가상 자료와 미확인 운영 기록을 구분해 보고에 전달.'},
    'report':{'groups':[{'label':'내 결과로 교체할 수 있는 보고 입력 5개','items':items('07_결과보고',['01_교육요구분석_보고서.md','02_교육과정_설계안.md','03_가상교육운영_요약.json','04_평가요약.json','05_개선안_작성기준.md'])}],'handoff':'07_최종결과보고서_내결과.md 저장. 가능하면 같은 내용의 DOCX도 만들고 실제 파일을 열어 확인.'},
}
for key,info in prompt_inputs.items():
    prompts[key].update(info)
assert len(slides)==35
assert [s['id'] for s in slides]==EXPECTED_SLIDE_IDS,'기존 35개 장면 ID·순서를 유지해야 합니다.'
for button in re.findall(r'data-prompt="([^"]+)"',''.join(s['content'] for s in slides)):
    assert button in prompts,button


def slide_html(s,index):
    heading='h1' if index==0 else 'h2'
    title=escape(s['title']).replace('\n','<br>')
    inline=f'<details class="notes-inline"><summary>설명과 참고 자료 읽기</summary>{s["note"]}</details>'
    return f'''<section id="{s['id']}" class="slide {s['theme']}" data-section="{escape(s['section'])}" data-title="{escape(s['title'].replace(chr(10),' '),quote=True)}" aria-labelledby="{s['id']}-title">
<header><p class="eyebrow">{escape(s['eyebrow'])}</p><{heading} id="{s['id']}-title" tabindex="-1">{title}</{heading}></header>
<div class="content">{s['content']}</div>
<footer><div class="source">{s['source'] or 'HRD 업무를 따라 만들고 확인하는 시연'}</div><span class="state">{escape(s['state'])}</span></footer>
{inline}<template class="notes">{s['note']}</template></section>'''

css=(HERE/'03_화면.css').read_text(encoding='utf-8')
js=(HERE/'04_화면.js').read_text(encoding='utf-8')
prompt_json=json.dumps(prompts,ensure_ascii=False).replace('<','\\u003c')
html='''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="2026년 12월 9일 교원그룹 인재개발팀 워크숍. 강사 한충석. 요구분석부터 교육 운영·평가까지 이어지는 150분 HRD AI 실무 시연"><title>교원그룹 인재개발팀 워크숍 · 2026.12.09 · HRD 업무 설계와 실행</title><link rel="stylesheet" href="../08_디자인/07_AstryxUI.css"><link rel="stylesheet" href="../08_디자인/01_교원테마.css"><style>'''+css+'''</style></head><body>
<a class="skip" href="#slides">강의 화면으로 건너뛰기</a><header class="toolbar"><span class="brand">HRD × AI</span><span id="section-name" class="toolbar-context">도입</span><a href="../../12_시연/00_강의안내/02_시연따라보기.html" target="_blank" rel="noopener">자료 모아보기</a></header>
<main id="slides" class="stage-wrap"><div class="deck">'''+''.join(slide_html(s,i) for i,s in enumerate(slides))+'''</div></main>
<nav class="controls" aria-label="강의 화면 이동"><button id="prev-btn" type="button">이전</button><span id="count" class="count" aria-live="off">1 / '''+str(len(slides))+'''</span><button id="next-btn" type="button" class="primary">다음</button><button id="toc-btn" type="button" aria-haspopup="dialog">목차</button><button id="notes-btn" type="button" aria-haspopup="dialog">메모</button><button id="reading-btn" type="button" aria-pressed="false">읽기 보기</button><button id="fullscreen-btn" type="button">전체 화면</button></nav>
<div id="progress" class="progress" aria-hidden="true"></div><div id="announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div><div id="toast" class="toast" role="status"></div>
<dialog id="toc-dialog" aria-labelledby="toc-title"><div class="modal-head"><h2 id="toc-title">강의 목차</h2><button type="button" class="close" data-close>닫기</button></div><div class="modal-body"><p class="hint">방향키·Page Up/Down: 장면 이동. F 전체 화면 · N 메모 · T 목차</p><div id="toc-list"></div></div></dialog>
<dialog id="notes-dialog" aria-labelledby="notes-title"><div class="modal-head"><h2 id="notes-title">발표자 메모</h2><button type="button" class="close" data-close>닫기</button></div><div id="notes-body" class="modal-body"></div></dialog>
<dialog id="prompt-dialog" aria-labelledby="prompt-title"><div class="modal-head"><h2 id="prompt-title">전체 요청문</h2><button type="button" class="close" data-close>닫기</button></div><div class="modal-body"><div id="prompt-inputs" class="prompt-inputs"></div><p id="prompt-handoff" class="prompt-handoff"></p><p id="prompt-status" class="hint" role="status"></p><label class="sr-only" for="prompt-text">복사할 전체 요청문</label><textarea id="prompt-text" readonly spellcheck="false"></textarea></div><div class="modal-actions"><button id="copy-prompt" type="button">전체 복사</button><button id="select-prompt" type="button">전체 선택</button><a id="prompt-source" href="../../12_시연/00_강의안내/02_시연따라보기.html" target="_blank" rel="noopener">자료 원문 열기</a></div></dialog>
<script id="prompt-data" type="application/json">'''+prompt_json+'''</script><script src="../08_디자인/06_AstryxUI.js"></script><script>window.HRD_ASTRYX?.upgradeButtons([...document.querySelectorAll('button')]);</script><script>'''+js+'''</script></body></html>'''
manifest={'slide_count':len(slides),'slides':[{'id':s['id'],'section':s['section'],'title':s['title'].replace('\n',' '),'state':s['state']} for s in slides],'prompts':{k:{'characters':len(v['text']),'source':v['source']} for k,v in prompts.items()},'graphs':svg_sources,'html_bytes':len(html.encode('utf-8')),'static_assets_embedded':False,'runtime_assets_local':True,'validation_scope':'정적 소스 생성. 브라우저 관찰은 별도 검증 기록을 따릅니다.','browser_validation_record':None,'scenario_id':'SYN_AX_TEAM240_2027_V1','course_id':'SYN_AX_PRODUCTIVITY_2027_01','workshop_minutes':sum(int(row[2]) for row in agenda),'optional_extension_ids':['rdd','kote','stm-topics','stm-covariates','stm-content'],'prior_execution_scope':'RDD800·TEXT600은 보존한 별도 실행 결과이며 새 AX240과 결합하지 않음'}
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
