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

def copy_controls(label, key, target, detail, secondary=True):
    primary_class = 'action secondary' if secondary else 'action'
    description = escape(f'{label} · {target}', quote=True)
    return (f'<span class="copy-controls">'
            f'<button type="button" class="{primary_class}" data-copy-key="{key}" '
            f'title="{description}에 붙여넣기">{escape(label)} 복사</button>'
            f'<button type="button" class="action secondary copy-details" data-prompt="{key}" '
            f'aria-haspopup="dialog" aria-label="{description} · {detail}">{detail}</button></span>')

def prompt_button(label, key, secondary=True):
    target = 'Codex' if key == 'codex' else 'AI 대화'
    return copy_controls(label, key, target, '자료·전문', secondary)

def command_button(label, key, target):
    return copy_controls(label, key, target, '명령 보기')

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
    # The standalone plot can already include its own accessible name. Set the slide name once.
    root_end = text.index('>')
    text = re.sub(r'\s(?:role|aria-label)="[^"]*"', '', text[:root_end]) + text[root_end:]
    text = text.replace('<svg ', f'<svg id="{prefix}-root" role="img" aria-label="{escape(label, quote=True)}" ', 1)
    assert '<script' not in text.lower()
    svg_sources.append({'path': str(path.relative_to(ROOT)), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'id_prefix': prefix})
    return text

def chart(path, prefix, label):
    return '<div class="chart-area">' + svg(path, prefix, label) + '</div>'


kyowon_announcement = 'https://www.kyowon.co.kr/Media/News_detail?nttId=1376'
profile_folder = '06_교육결과분석/15_후기프로파일/'
profile_viewer = ax(profile_folder+'01_후기프로파일.html')
source_cards = ax('01_교육동향조사/02_준비자료/05_출처카드.md')
needs_source = ax('02_교육요구분석/04_완성자료/01_교육요구분석_보고서.md')
quant_viewer = ax('06_교육결과분석/04_완성자료/02_평가질문별결과.html')
text_viewer = ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/10_텍스트결과보기.html')
ops_viewer = ax('05_교육운영/04_완성자료/01_교육운영페이지.html')
slides = []
# 발표사용법의 장표별 진행표를 발표자 메모와 읽기 보기에 함께 표시한다.
cue_rows = re.findall(
    r"^\| \[([0-9]+)장\]\(01_시연슬라이드\.html#([a-z0-9-]+)\) \| (.+?) \| (.+?) \|$",
    (HERE / "00_발표사용법.md").read_text(encoding="utf-8"), re.M,
)
presenter_cues = {key: (speech, action) for _, key, speech, action in cue_rows}

def add(id, section, title, content, note, *, theme='', source='', state='강의 구성', eyebrow=None):
    speech, demonstration = presenter_cues[id]
    note = (f'<p><strong>발언 예시</strong>　{escape(speech)}</p>'
            f'<p><strong>시연·전환</strong>　{escape(demonstration)}</p>' + note)
    slides.append(dict(id=id, section=section, title=title, content=content, note=note, theme=theme, source=source, state=state, eyebrow=eyebrow or section))

EXPECTED_SLIDE_IDS = ['opening', 'instructor', 'today', 'one-case', 'baseline', 'research-question', 'source-cards', 'codex-skill', 'combine-inputs', 'needs-signals', 'evidence-chain', 'intervention-choice', 'alignment', 'scaffolding', 'transfer', 'content-demo', 'break', 'operations-entry', 'tool-roles', 'live-edit', 'live-interaction', 'operations-handoff', 'evaluation-cohorts', 'reaction', 'regression', 'matching', 'did', 'rdd', 'kote', 'stm-topics', 'stm-covariates', 'stm-content', 'joint-reading', 'report', 'take-home']

add('opening', '도입', 'AI를 활용한\nHRD 업무 설계와 실행',
    '<div class="cover-body"><p class="lead">요구분석부터 교육 운영·평가까지 연결하는 실무 시연</p><div class="cover-event"><p class="cover-date">2026년 12월 9일 (수)</p><p class="cover-time">15:00–17:30 · 150분</p><p class="cover-speaker">강사 한충석</p></div><div class="cover-flow" aria-label="강의 흐름">'+''.join(f'<span>{item}</span>' for item in ['요구분석','설계','개발','운영','평가'])+'</div></div>',
    notes('이번 워크숍은 하나의 팀장 교육을 준비하고 운영·평가하는 HRD 업무를 150분 동안 살펴본다.','각 단계에서 입력 자료와 요청문을 확인하고, 사전 완성 결과를 다음 단계에 사용한다.', resources=[('150분 운영안',ax('00_강의안내/01_시연흐름.json'))]),
    theme='navy cover', eyebrow='교원그룹 인재개발팀 워크숍', source='VS Code · Codex CLI · Herdr 시연 / ChatGPT Enterprise 사후 실습',state='2026.12.09')

add('instructor', '도입', '한충석',
    '<div class="instructor-layout"><img class="instructor-portrait" src="../09_강사소개/01_프로필.jpg" width="953" height="1280" alt="강사 한충석 프로필 사진"><div class="instructor-summary"><p class="instructor-focus">HRD · 조직문화 · People Analytics</p><p class="instructor-education">서울대학교 산업인력개발학과 석사<br>동 대학원 박사과정 재학</p><div class="instructor-activities"><section><h3>2026 강의·발표</h3><ul><li>한국인사관리협회</li><li>HR after AI · 7월</li><li>PA | AI Connect · 11월</li></ul></section><section><h3>2026 기고·기사</h3><ul><li>월간HRD · 기고</li><li>월간 인사관리 · 기고</li><li>HR Insight · 발표 소개 기사</li></ul></section></div>'+actions(action('상세 프로필 · HCS','https://01chungee10.github.io/hcs-profile/'),link('공개 GitHub 프로젝트','https://github.com/01chungee10?tab=repositories','instructor-github'))+'</div></div>',
    notes('HRD·조직문화·People Analytics와 생성형 AI의 실무 활용을 중심으로 강의한다.','서울대학교 산업인력개발학과 석사, 현재 동 대학원 박사과정 재학. 현대제철 재직 중이며 개인의 연구와 실무 경험을 바탕으로 강의한다.','2026년 한국인사관리협회 강의, HR after AI 2026(7월 1일) 발표·패널, PA | AI Connect 2026(11월 6일) 발표.','기고: 월간HRD 2026년 10월호 HRD REVIEW 「우리는 왜 AI를 쓰고 있는가」(132–133쪽), 월간 인사관리 2026년 10월호 「AI 에이전트 위임, HR 조직설계자로」(66–69쪽).','발표 소개 기사: HR Insight 2026년 12월호 「HR, AI로 새로운 가치를 만들어가다!」, 윤은선 기자.', resources=[('강사 소개와 활동 근거','../09_강사소개/00_강사소개와출처.md'),('HR after AI 2026','https://hrai.edaily.co.kr/'),('PA | AI Connect 2026','https://www.offpiste.ai/paai2026'),('HR Insight 발표 소개 기사','https://www.hrinsight.co.kr/view/view.asp?bi_pidx=39731&in_cate=115')]),
    theme='instructor',eyebrow='강사 소개',source='현대제철 재직 · 개인의 연구와 실무 경험을 바탕으로 강의 진행',state='연구 · 강의 · 실무')


agenda=[('15:00','도입','10','강사 소개·오늘 만들 자료'),('15:10','동향·요구분석','35','업무 문제와 준비 조건'),('15:45','개입·과정설계','20','목표·연습·확인 방법'),('16:05','교육자료','10','같은 30분의 PPT·HTML'),('16:15','휴식','10','16:25 재개'),('16:25','교육 운영','35','공지·질문·투표·퀴즈'),('17:00','교육 결과','25','질문별 결과와 개선안'),('17:25','보고·현업 적용','5','보고서와 다음 실행')]
assert sum(int(row[2]) for row in agenda)==150
add('today','도입','150분 시연 구성',
    '<div class="timeline">'+''.join(f'<div class="time-item {"focus" if d in ["35","20","25"] else ""}"><p class="time">{start}</p><h3>{name}</h3><p class="duration">{d}<span class="small">분</span></p><p>{desc}</p></div>' for start,name,d,desc in agenda)+'</div>',
    notes('15:00~17:30, 휴식 포함 150분이다. 각 구간의 시작 시각을 기준으로 진행한다.','조사보고서를 요구분석에, 요구분석을 설계에, 설계를 PPTX·HTML 제작에 이어 사용한다.','평가는 교육 경험·리더 행동·업무 시간과 품질을 살펴보고 개선안과 보고서로 마무리한다. RDD·KOTE·STM은 선택 확장이다.'),
    source='현장 150분 · 가상 과정 12시간 · 대표 학습구간 30분',state='진행 순서')

add('one-case','도입','이번에 만들 교육: 우리 팀 AX 과제',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">학습용 가상 운영지원팀</span><p class="highlight-line">전사 성과 창출을 위한<br><strong class="accent">우리 팀의 AX 과제<br>도출 및 수행</strong></p><p>월간 실적자료 취합·보고<br>시간과 품질을 함께 개선</p></div><div class="surface stack-loose"><h3>세 후보를 비교</h3><p>자료 취합 · 보고 초안 · 검토 지원</p><div class="rule"></div><h3>하나를 골라 작은 시험</h3><p>4주 실행계획과 확인 방법 작성</p></div></div>',
    notes('가상 과정의 우선 목표는 업무 생산성 향상이다. AX는 AI를 활용해 업무 단계와 확인 방법을 개선하는 활동으로 설명한다.','운영지원팀의 월간 보고 20건에는 취합 24시간·초안 12시간·검토 8시간이 든다. 이 사전 기록을 기준으로 첫 시험 과제를 선택한다.','전체 교육은 4차시·12시간이며, 제작할 대표 구간은 2차시의 30분이다.', resources=[('공통 사례와 조건',ax('00_강의안내/06_시나리오기준.json')),('대표팀의 업무자료',ax('03_교육과정설계/02_준비자료/05_대표팀_업무자료.md'))]),
    state='새 AX 가상 사례')

add('baseline','동향·요구분석','먼저 읽을 자료와 기준일',
    '<div class="number-strip">'+metric('240','명·팀','가상 사전명부',True)+metric('120','명','니즈 설문 응답')+metric('8','건','교육 요청')+metric('8','건','가상 인터뷰')+'</div><div class="callout">2027년 7월 27일의 사전 자료만 읽기</div>'+actions(action('첨부 파일과 집계 규칙',ax('02_교육요구분석/02_준비자료/08_분석조건.md'))),
    notes('공개자료 확인 기준일은 2026년 12월 2일이다. 가상 내부 자료의 사전 기준일은 2027년 7월 27일이다.','명부 240명·240팀 중 니즈 설문 응답은 120명이다. 미응답자 120명은 추가 확인 대상으로 남긴다.','업무기록은 240팀×세 후보×두 시점, 총 1,440행이다. 보고 건수와 최종 오류는 팀·시점별로 한 번씩 집계한다.','교육동향과 요구분석에는 사전 자료를 사용한다.', resources=[('사전 CSV와 읽는 조건',ax('02_교육요구분석/02_준비자료/08_분석조건.md'))]),
    source=link('새 AX 사전 자료',ax('02_교육요구분석/02_준비자료/08_분석조건.md')),state='가상 자료 · 사전 분석')

add('research-question','동향·요구분석','업무를 바꾸려면 무엇을 조사할까',
    '<div class="stack-loose"><p class="quote">“교육사업의 AX 방향을 읽고<br>HRD는 현업에 무엇을 물어야 할까?”</p><div class="grid three"><div class="step"><h3>조사 대상</h3><p>팀 리더의 반복 업무<br>AI 활용과 업무 조건</p></div><div class="step"><h3>읽을 자료</h3><p>경영진의 공개 발언<br>공식 연구·정책자료</p></div><div class="step"><h3>남길 내용</h3><p>확인한 내용<br>내부에서 더 물을 질문</p></div></div></div>'+actions(prompt_button('Enterprise 조사 요청문','research',False),action('조사보고서 예시',ax('01_교육동향조사/04_완성자료/01_교육동향_조사보고서.md'))),
    notes('동봉한 원문 발췌와 출처 카드를 첨부한다. 조사 결과를 저장해 다음 요구분석에 사용한다.','교원그룹의 공개 메시지와 외부 연구를 읽는다. 사업 목표와 실행계획을 분리하고 현업이 필요로 하는 역량과 업무 조건에 대해 확인할 질문을 작성한다.','ILO·OECD 2025 자료는 제공 발췌, OECD 2026 자료 두 건은 공식 초록을 검토한다.', resources=[('출처 카드',source_cards),('단계별 직접 실행',ax('01_교육동향조사/05_직접실행하기.md'))]),
    state='첨부 → 요청 → 검토 → 저장')

add('source-cards','동향·요구분석','경영진의 메시지를 현업 질문으로 바꾸기',
    '<div class="grid two"><div class="surface stack"><span class="tag">교원그룹 공식 발표 · 2026.10.08</span><h3>교육사업 방향</h3><p>장평순 회장<br>학습데이터와 AI를 활용한<br>회원 학습관리·상담 정교화</p><p class="small">그룹 추진계획 · 현장 AX 과제 발굴·검증·확산</p></div><div class="surface stack"><span class="tag">HRBP가 확인할 가설</span><h3>상담 준비가 오래 걸리는 이유는?</h3><p>최근 상담 한 건에서 자료를 찾고 해석하는 시간을 나눠 본다.</p><p class="small">자료 접근은 현업과 점검하고, 해석이 어려운 사례는 연습 과제로 검토한다.</p></div></div>'+actions(prompt_button('경영 메시지 해석','hrbp'),action('교원그룹 발표 원문',kyowon_announcement)),
    notes('발표문에서 장 회장의 교육사업 구상과 그룹의 AX 실행계획을 각각 짚는다. 상담 준비시간은 HRBP가 제안하는 확인 지표다.','현업 책임자에게 최근 상담 사례와 준비·해석 시간을 요청한다. 데이터 접근이 먼저 막히면 권한과 제공 절차를 점검하고, 같은 자료에도 판단이 갈리면 해석 연습을 검토한다.','뒤의 가상 운영지원팀에는 월간 보고 자료 취합이라는 별도 업무로 같은 질문 방식을 적용한다. 교육 가설과 필요한 현업 지원을 검토한다.', resources=[('경영진 발언·그룹 계획의 원문 위치',source_cards),('교원그룹 2026년 10월 8일 발표',kyowon_announcement)]),
    source=link('교원그룹 공식 발표 · 장 회장 발언 및 그룹 계획',kyowon_announcement),state='공개 발언 → HRBP 가설 → 현업 확인')

add('codex-skill','동향·요구분석','공개 스킬을 준비하고 직접 호출하기',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">K-Dense · MIT · v1.11</span><h3>원본과 이용 조건 확인</h3><p>고정한 원본 13개 파일<br>프로젝트 스킬 폴더에 준비</p><button type="button" class="code-line inline-copy" data-copy-key="invoke-skill" aria-label="Codex 호출어 $literature-review 복사"><code>$literature-review</code><span>복사</span></button></div><div class="surface stack"><h3>순서대로 확인</h3><p>① 원본·LICENSE<br>② 준비 명령과 파일 확인<br>③ 명시 호출<br>④ 결과와 실행 기록</p><div class="rule"></div><p class="small">ILO·OECD 두 자료의<br>사전 실행 결과 열기</p></div></div>'+actions(prompt_button('Codex 호출 요청문','codex'),action('직접 준비·실행하기',ax('01_교육동향조사/05_직접실행하기.md')),action('기존 실제 결과',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/01_두출처검토_실제결과.md'))),
    notes('K-Dense literature-review v1.11의 원본 13개 파일과 MIT LICENSE를 확인한다.','프로젝트 터미널에서 준비 명령을 실행하고, Codex 입력창에서 $literature-review를 호출한다.','사전 실행 예시는 2026년 12월 1일 ILO·OECD 두 자료를 검토한 결과다. 실행 범위와 DOI 점검 내역은 연결한 기록에서 확인한다.','새 실행 결과는 개인 결과 폴더에 저장하고 요청문·생성 파일·실행 상태를 함께 기록한다.', resources=[('원본·설치·호출 안내',ax('01_교육동향조사/05_직접실행하기.md')),('기존 기록의 범위',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/00_기록읽기.md'))]),
    source=link('원본과 실제 실행 기록',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/04_기존실행검증.json')),state='공개 스킬 설치와 호출')

add('combine-inputs','동향·요구분석','앞의 보고서에 사전 자료를 더하기',
    '<div class="grid two"><div class="surface stack"><h3>HRBP의 업무 가설</h3><p>자료를 찾는 시간이 긴가?<br>연습·업무 지원 중 무엇이 필요한가?</p><span class="pill">앞 단계에서 저장한 파일</span></div><div class="surface stack"><h3>가상 내부 자료</h3><p>취합 24시간 / 전체 44시간<br>양식·자료 권한에 관한 인터뷰</p><span class="pill">사전 CSV 6개</span></div></div><p class="callout">가상 운영지원팀의 첫 실험과 현업 지원 결정</p>'+actions(prompt_button('요구분석 요청문','synthesis',False)),
    notes('사전 CSV 6개, 동향 보고서, 분석조건 등 8개 파일을 첨부한다. 직접 작성한 동향 보고서를 사용하면 07번 사본을 그 파일로 교체한다.','AI가 파일 수·열·ID·결측을 먼저 확인하도록 요청하고 누락된 파일을 보완한다.','가상 자료에서 AX_R01·AX_I01의 양식·버전 문제와 AX_R04·AX_I04의 접근권한을 확인한다. 대표팀의 취합 24시간·오류 문서 4/20건을 읽고 작업시간과 품질을 기록하는 작은 실험을 설계한다.', resources=[('요구분석 진행 안내',ax('02_교육요구분석/01_진행안내.md')),('완성 보고서',needs_source)]),
    state='이전 결과를 다음 단계에 첨부')

add('needs-signals','동향·요구분석','선호가 많은 일과 격차가 큰 일',
    '<table class="data-table large-table"><thead><tr><th>먼저 개선할 후보</th><th>선택 인원</th><th>중요도−현재수준</th></tr></thead><tbody>'+
    ''.join(f'<tr><td>{code} {name}</td><td>{needs[code]["n"]}/120명</td><td>{needs[code]["gap"]:.2f}점</td></tr>' for code,name in [('C1','자료 취합'),('C2','보고 초안'),('C3','검토 지원')])+
    '</tbody></table><div class="callout">C1의 선택은 가장 많고, 격차 평균은 C2가 더 큼</div><p class="small">후보별 선택자의 자기보고 평균</p>'+actions(prompt_button('선호·격차 후속 질문','needs-followup')),
    notes('C1 선택은 62명, C2는 36명, C3는 22명이다. 각 후보의 격차 평균은 해당 후보를 선택한 응답자 기준이다.','자기보고 격차는 C1 1.05점, C2 1.44점, C3 1.41점이다. 선호 인원과 격차를 함께 살펴본다.','가장 큰 장벽 한 가지를 고른 결과는 검토 기준 28명, 공통 양식 27명, 접근권한 27명, 시간 24명, 기초 역량 14명이다.', resources=[('집계와 해석',needs_source),('니즈 원본 CSV',ax('02_교육요구분석/02_준비자료/03_가상니즈설문.csv'))]),
    source=link('120명 가상 응답의 실제 집계',needs_source),state='우선순위의 여러 조건 확인')

add('evidence-chain','동향·요구분석','왜 자료 취합부터 시험하는가',
    '<table class="data-table large-table"><thead><tr><th>대표팀 후보</th><th>현재 월 시간</th><th>자료 준비</th><th>실행 가능성</th></tr></thead><tbody><tr><td>C1 자료 취합</td><td>24시간</td><td>4/5</td><td>4/5</td></tr><tr><td>C2 보고 초안</td><td>12시간</td><td>3/5</td><td>4/5</td></tr><tr><td>C3 검토 지원</td><td>8시간</td><td>2/5</td><td>3/5</td></tr></tbody></table><div class="callout">반복 작업량과 시작 조건을 함께 보고 첫 시험 선택</div><p class="small">사전 작업시간을 기준으로 시험 범위 결정</p>',
    notes('AX_T001/PRE2의 세 행을 확인한다. 월간 보고 20건, 전체 작업시간 44시간, 최종 오류 문서 4건이다.','C1은 선호 인원·반복 작업량·자료 준비도·실행 가능성을 고려해 첫 시험 과제로 선정했다.','C2는 일부 완성 과제에 활용하고, C3는 검토 기준과 책임을 살필 때 사용한다. 실제 적용 전에는 자료 접근과 예외 처리 조건을 확인한다.', resources=[('교육과 현업 지원의 선택',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))]),
    state='과제 선택 예시')

add('intervention-choice','개입·과정설계','교육과 함께 준비할 업무 조건',
    '<div class="grid two"><div class="surface stack"><h3>교육에서 연습</h3><p>후보 비교·과제 선택<br>작은 시험 계획<br>원문 대조·결과 확인</p></div><div class="surface stack"><h3>현업에서 준비</h3><p>공통 양식·사용할 자료<br>접근 허용·최종검토자<br>시험 시간·관리자 점검</p></div></div><p class="callout">권한·양식·검토 책임을 교육과 함께 준비</p>'+actions(prompt_button('요구분석·개입선정 요청문','intervention'),action('개입선정표',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))),
    notes('요구분석의 N01~N04를 학습 행동으로 연결한다. 자료·절차·환경 문제에는 담당 역할과 준비 시점을 정한다.','AX_R04와 AX_I04는 자료 접근, AX_I07은 시험 시간 확보의 필요성을 보여준다.','현업 적용에 필요한 권한·양식·검토 책임을 계획에 포함하고, 준비 상태에 맞춰 시험 범위를 정한다.'),
    state='교육·업무 지원을 함께 선택')

add('alignment','개입·과정설계','목표마다 연습과 확인 방법 두기',
    '<table class="data-table"><thead><tr><th>목표</th><th>학습자가 하는 일</th><th>확인할 내용</th></tr></thead><tbody><tr><td>O1 과제 도출</td><td>세 후보 비교·선택</td><td>같은 기준과 선택 이유</td></tr><tr><td>O2 실험 설계</td><td>4주 실행계획 작성</td><td>자료·담당·범위·확인 방법</td></tr><tr><td>O3 결과 검토</td><td>원문 대조·오류 수정</td><td>수정 이유·미확인 내용</td></tr><tr><td>O4 정착·측정</td><td>시간·품질 기록 계획</td><td>분모·시점·다음 결정</td></tr></tbody></table>'+actions(prompt_button('과정설계 요청문','design'),action('전체 4차시 설계안',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md'))),
    notes('전체 과정은 차시당 180분, 4차시로 구성하며 휴식은 별도로 둔다. N01~N04를 O1~O4에 연결한다.','목표·활동·평가를 같은 행에서 확인한다. 과제 선택이 목표라면 학습자가 후보를 비교하고 직접 선택하는 활동을 배치한다.','Biggs의 목표·활동·평가 정렬 개념을 참고한다. 이론 출처와 검토 범위는 참고자료에서 확인한다.', resources=[('교수학습 참고자료와 확인 범위',ax('03_교육과정설계/02_준비자료/04_교수학습_참고자료.md'))]),
    state='교육과정 설계 예시')

add('scaffolding','개입·과정설계','예시를 보고, 스스로 계획하기',
    '<div class="steps"><div class="step"><p class="step-n">1 · 완성 사례</p><h3>C1을 읽기</h3><p>선택 이유와<br>아직 확인할 조건</p></div><div class="step"><p class="step-n">2 · 일부 완성</p><h3>C2를 채우기</h3><p>자료·품질 확인·<br>다음 결정 세 칸</p></div><div class="step"><p class="step-n">3 · 직접 작성</p><h3>내 계획 쓰기</h3><p>후보 하나와<br>4주 실행계획</p></div><div class="step"><p class="step-n">4 · 기준 검토</p><h3>한 곳 고치기</h3><p>다섯 기준으로<br>빠진 조건 확인</p></div></div><div class="callout">한 화면의 한 행동 · 작성한 다음 확인 예시 공개</div>',
    notes('사례·후보 순서·표의 열 이름을 일정하게 유지하고 계산된 수치를 제공해 과제 선택과 계획 작성에 집중하게 한다.','초보자에게는 선택 이유 문장 틀과 일부 완성표를 제공한다. 익숙한 학습자에게는 다른 후보와 예외 조건의 검토를 추가한다.','작성한 뒤 확인 예시를 열고, 다섯 기준으로 자신의 계획을 보완한다.', resources=[('대표 활동지',ax('03_교육과정설계/04_완성자료/02_대표학습구간_활동지.md'))]),
    state='초보자의 시작과 독립 작성 지원')

add('transfer','개입·과정설계','수업 뒤 4주, 무엇을 준비할까',
    '<div class="grid three"><div class="step"><h3>1주</h3><p>자료·항목·단위<br>담당 역할과 비교 방법</p></div><div class="step"><h3>2주</h3><p>일부 가상 문서로<br>예외와 검토 기준 확인</p></div><div class="step"><h3>3~4주</h3><p>같은 월간 보고 20건<br>기존 방법과 병행 시험</p></div></div><div class="surface"><p>작업시간과 전체시간 · 최종 오류 · 유지·수정·중단 조건</p></div>',
    notes('대표팀의 다음 월간 보고 20건을 한 주기의 시험 범위로 정한다.','공통 양식·접근 허용·자료담당·최종검토자·관리자 점검 일정을 준비한다.','준비·학습시간과 업무 처리시간을 각각 기록하고, 같은 업무량의 최종 오류를 함께 비교한다.', resources=[('현업 지원과 점검 조건',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))]),
    state='담당·자료·기간·확인 방법')

add('content-demo','교육자료','같은 30분을 PPT와 HTML로 만들기',
    '<div class="grid two"><div class="surface stack"><span class="tag">PPTX · 9장</span><h3>강사의 설명 순서</h3><p>사례·표·활동 안내<br>설명 노트와 확인 기준</p></div><div class="surface stack"><span class="tag">HTML · 9장</span><h3>직접 읽고 작성</h3><p>단계 이동·개인 입력<br>작성 결과 내려받기</p></div></div><div class="callout">같은 수치·제목·활동으로 만들고 실제 파일 열어 확인</div>'+actions(action('PPTX 열기',ax('04_교육자료제작/04_완성자료/01_AX과제선정_강의자료.pptx')),action('HTML 활동 열기',ax('04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html')),prompt_button('제작 요청문','content')),
    notes('2차시 안의 대표 30분을 9장으로 구성한다. 장면별 시간은 2·3·3·4·4·3·5·4·2분이다.','설계 결과를 첨부하고 공통 구성 JSON을 기준으로 PPTX와 HTML을 만든다. 두 파일의 숫자·순서·활동을 대조한다.','C2 활동은 먼저 작성한 뒤 확인 예시를 연다. HTML에서 작성한 실행계획은 개인 파일로 저장한다.', resources=[('공통 9장 구성',ax('03_교육과정설계/04_완성자료/03_교육자료_구성.json'))]),
    state='PPTX·HTML 제작 결과')

add('break','휴식','휴식 · 16:25 재개',
    '<div class="stack-loose"><p class="highlight-line">10분 휴식</p><p class="lead">다음은 교육 운영 화면<br>공지·질문·투표·퀴즈 시연</p></div>',
    notes('16:15~16:25 휴식이다. 16:25부터 교육 운영 시연을 이어간다.','운영 페이지의 서버 연결과 독립된 참여자 화면을 준비한다.'),
    theme='navy',state='16:15–16:25')

add('operations-entry','교육 운영','교육 안내와 참여 화면 열기',
    '<div class="grid four"><div class="surface stack"><h3>공지</h3><p>차시·준비사항<br>학습자료 링크</p></div><div class="surface stack"><h3>질의응답</h3><p>질문과 답변<br>진행 중 확인</p></div><div class="surface stack"><h3>투표</h3><p>우선 후보 선택<br>응답 분포 확인</p></div><div class="surface stack"><h3>퀴즈</h3><p>시간·오류 읽기<br>이해 확인</p></div></div>'+actions(action('AX 교육 운영 페이지',ops_viewer),prompt_button('운영 페이지 제작 요청문','ops-build')),
    notes('과정명·4차시 제목·PPTX·HTML 링크가 설계안과 같은지 확인한다.','공지·질의응답·투표·퀴즈를 순서대로 살펴본다. 개인 활동지는 HTML에서 작성해 내려받는다.','지금 참여하는 시연방의 질문과 응답은 운영 기록 JSON으로 저장한다.', resources=[('운영 단계 안내',ax('05_교육운영/01_진행안내.md'))]),
    state='화면과 연결 상태 확인')

add('tool-roles','교육 운영','어느 화면에서 무엇을 할까',
    '<table class="data-table large-table"><thead><tr><th>화면</th><th>하는 일</th><th>확인할 결과</th></tr></thead><tbody><tr><td>VS Code</td><td>파일·코드·터미널 열기</td><td>변경할 파일과 문장</td></tr><tr><td>Codex CLI</td><td>읽기·수정·실행 요청</td><td>실제 변경과 실행 결과</td></tr><tr><td>Herdr</td><td>프로젝트의 터미널 작업 관리</td><td>선택한 작업 폴더와 세션</td></tr><tr><td>브라우저</td><td>화면·참여·동기화 확인</td><td>사용자가 실제 보는 동작</td></tr></tbody></table>'+actions(command_button('터미널 · Codex 시작','start-cli','VS Code 터미널'),command_button('Codex · 스킬 목록','list-skills','Codex 입력창')),
    notes('자연어 요청은 Codex 입력창에, 설치·실행 명령은 터미널에 입력한다. 화면을 전환할 때 작업 위치를 설명한다.','VS Code에서 파일을 확인하고, Herdr에서는 선택한 프로젝트와 터미널 세션을 확인한다.','ChatGPT Enterprise 복습은 파일 첨부·요청·검토·다운로드·다음 단계 재첨부 순서로 진행한다.', resources=[('전체 단계 따라보기',ax('00_강의안내/02_시연따라보기.html'))]),
    state='파일·요청·실행·화면 확인')

add('live-edit','교육 운영','공지 한 문장을 바꾸고 확인하기',
    '<div class="steps"><div class="step"><p class="step-n">1</p><h3>대상 확인</h3><p>파일과<br>현재 공지 읽기</p></div><div class="step"><p class="step-n">2</p><h3>수정 요청</h3><p>바꿀 문장과<br>필요한 범위 지정</p></div><div class="step"><p class="step-n">3</p><h3>로컬 확인</h3><p>문구·버튼·<br>자료 링크 확인</p></div><div class="step"><p class="step-n">4</p><h3>게시 확인</h3><p>변경 파일·실행·<br>공개 화면 대조</p></div></div>'+actions(prompt_button('공지 수정 요청문','ops',False),action('운영 페이지',ops_viewer)),
    notes('운영 요청문에서 수정할 공지 문장을 지정한다. 수정 후 공지·질문·투표·퀴즈의 동작과 자료 링크를 확인한다.','변경 파일을 검토하고 게시한 뒤 공개 화면에서 같은 문장을 확인한다.','서버 연결은 운영 안내의 공개 설정과 시연방 권한을 사용한다.', resources=[('운영 직접 실행 안내',ax('05_교육운영/05_직접실행하기.md'))]),
    state='수정·확인·게시')

add('live-interaction','교육 운영','내 질문이 다른 화면에도 보이는가',
    '<div class="grid two"><div class="surface stack"><h3>참여자 화면</h3><p>시험 질문 한 건 입력<br>투표·퀴즈 응답</p></div><div class="surface stack"><h3>다른 세션의 화면</h3><p>같은 질문과 응답 확인<br>답변 후 상대 화면 확인</p></div></div><div class="callout">독립된 두 세션에서 같은 기록을 확인해야 동기화 검증</div>',
    notes('진행자와 참여자를 독립된 두 세션으로 열고 같은 시연방에 접속한다.','한 화면에서 질문을 보내고 다른 화면에서 확인한다. 답변·투표·퀴즈의 결과도 두 화면에서 대조한다.','연결 상태와 질문 수·응답 수를 확인한 뒤 운영 기록을 내려받는다.', resources=[('운영 화면',ops_viewer),('직접 확인할 조건',ax('05_교육운영/02_준비자료/02_운영검토목록.md'))]),
    state='실제 연결 상태에서 확인')

add('operations-handoff','교육 운영','운영 기록에서 다음 안내 만들기',
    '<div class="grid three"><div class="step"><h3>실제 기록</h3><p>질문·답변<br>투표·퀴즈 내보내기</p></div><div class="step"><h3>읽을 내용</h3><p>남은 질문<br>다시 설명할 부분</p></div><div class="step"><h3>다음 안내</h3><p>보완 설명과<br>참고 자료 정리</p></div></div><div class="callout">남은 질문 하나를 후속 공지와 평가 질문에 반영</div>'+actions(prompt_button('운영 기록 요약 요청문','ops-summary')),
    notes('운영 화면에서 내려받은 JSON과 요약 양식을 첨부한다.','시연방·기록 시점·질문·답변·투표·퀴즈 집계를 확인한다. 미해결 질문과 다시 설명할 내용을 골라 후속 공지 초안을 작성한다.','남은 질문 하나를 평가 메모로 넘긴다. 예를 들어 자료 접근에 관한 질문이 나오면 가상 설문의 관련 원문을 찾는다. 질문이 없으면 설계안의 평가 질문을 사용한다.', resources=[('운영 기록 요약양식',ax('05_교육운영/02_준비자료/06_운영기록_요약양식.md'))]),
    state='운영 기록 요약')

add('evaluation-cohorts','교육 결과','평가에서 답할 네 가지 질문',
    '<div class="grid two"><div class="surface stack"><h3>1. 교육 경험</h3><p>내용·속도·실습은 어떠했는가?</p></div><div class="surface stack"><h3>2. 리더의 행동</h3><p>과제 선택·실험·검토·측정은 달라졌는가?</p></div><div class="surface stack"><h3>3. 팀의 업무</h3><p>같은 업무량에서 시간과 품질은 달라졌는가?</p></div><div class="surface stack"><h3>4. 다음 조치</h3><p>무엇을 보완하고 어떻게 보고할 것인가?</p></div></div>'+actions(prompt_button('반응 분석 요청문','reaction'),prompt_button('행동·생산성 분석 요청문','quant')),
    notes('AX240은 전체 240명·240팀, 참석 90명, 수료 76명, 반응 응답 72명의 가상 사례다.','운영 요약에 자료 접근 문제가 있으면 AX_S012를 함께 읽는다. 두 기록은 각각의 출처로 제시하고 가상 설문만 집계한다. 반응은 교육 경험, 다면평가는 리더 행동, 팀 업무기록은 시간과 품질을 다룬다. 결과마다 실제 분석 표본을 확인한다.','선택 확장은 별도 가상 자료인 RDD800과 TEXT600으로 진행한다.', resources=[('평가 질문별 결과',quant_viewer),('별도 확장 사례의 범위',ax('06_교육결과분석/06_확장사례/00_확장사례_안내.md'))]),
    state='새 AX 자료 · 실제 계산')

add('reaction','교육 결과','후기에서 다음 실습의 개선점을 찾으려면',
    '<div class="chart-layout">'+chart(AX / profile_folder / '16_후기군집_미리보기.svg','ax-clusters','가상 후기 68건의 고유 문장 15개를 두 주성분으로 투영한 군집도. 대표 원문 AX_S001·AX_S006.')+'<div class="stack"><h3>가상 후기 68건 · 고유 문장 15개</h3><p><strong>G1</strong> 업무 절차·양식 확인<br><strong>G2</strong> 실습·현업 적용의 기대와 제약</p><p><strong>대표점 AX_S006</strong><br>초안 작성은 빨라졌으나 오류 검토 연습 필요</p><p class="small">실루엣 0.086 · 군집 경계가 약해 원문 대조 필요</p><p class="small">'+link('문항별 반응 그래프',ax('06_교육결과분석/04_완성자료/20_반응.svg'))+' · 응답 72/90명<br>진행 속도 3.18/5점 · 유효 67명</p></div></div>'+actions(action('군집 그림·실행',profile_viewer+'#run-clusters'),copy_controls('군집 Python 코드','ax-cluster-python','VS Code의 .py 파일','코드·자료'),command_button('반응 · macOS','reaction-mac','macOS 터미널'),command_button('반응 · Windows','reaction-win','Windows PowerShell')),
    notes('군집 그림·실행을 열어 Python을 실행한다. 점 하나는 고유 문장 하나이며, 동일 문장의 반복 횟수는 응답 건수에 합산한다. 대표점 AX_S001의 업무 순서와 AX_S006의 초안·오류 검토 원문을 차례로 읽는다. 두 축에 표시된 분산은 약 24%다. 평면에서 가까워 보이는 점은 원문과 원래 임베딩에서의 배정을 함께 확인한다.','업무 관련성 3.85, 실습의 도움 3.44, 설명의 명확성 3.60점은 각 72명 기준이다. 진행 속도 3.18점은 67명, 적용 계획 3.47점은 68명 기준이다.','AX_S004는 연습에 긍정적이면서 화면 전환 속도에 불편을 기록했다. KOTE의 안타까움/실망 0.958, 불평/불만 0.891 추정과 원문의 두 절을 대조한다. 15개 고유 문장을 임베딩으로 묶으면 업무 절차·양식 확인 15건(3문장), 실습·현업 적용에 대한 기대와 제약 53건(12문장)이다. 실루엣 0.086으로 경계가 약하고 동일 문장이 반복된다. 군집별 대표 원문을 골라 운영 장면을 확인한다.','저장소 루트에서 Python 파일을 실행한다. 09번은 반응설문과 05번 저장 벡터를 읽고 군집별 원문을 출력한다. 10번을 먼저 실행했다면 직접 만든 내_문장임베딩.json을 읽는다. 문장별_군집.csv의 대표 문장·응답 ID를 33장 개선안에 쓴다.', resources=[('군집 Python 실행 안내',profile_viewer+'#run-clusters'),('새 문장의 E5 임베딩 생성',profile_viewer+'#embed-text'),('문항별 실제 표',ax('06_교육결과분석/04_완성자료/03_반응_문항별집계.csv')),('주관식 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv'))]),
    source=link('반응 문항별 평균·결측',quant_viewer),state='질문 1 · 교육 경험')

add('regression','교육 결과','리더의 행동은 무엇으로 확인하는가',
    '<div class="grid four"><div class="surface stack"><h3>O1</h3><p>업무에서<br>AX 과제 찾기</p></div><div class="surface stack"><h3>O2</h3><p>작은 시험<br>설계하기</p></div><div class="surface stack"><h3>O3</h3><p>결과 확인하고<br>고치기</p></div><div class="surface stack"><h3>O4</h3><p>적용·측정<br>이어가기</p></div></div><div class="callout">상사·동료·부하의 사전·사후 평정 · 자기평가는 별도</div><p class="small">참여자와 비교집단의 사전 조건부터 확인</p>',
    notes('다면평가의 문항·평가자·시점별 유효 응답을 확인한다. 행동점수는 상사 25%·동료 25%·부하 50%로 계산하고 자기평가는 별도로 살펴본다.','참여집단과 비교집단의 사전 특성, 표본과 결측을 확인한 뒤 변화량을 읽는다.','보조 회귀는 완전관측 219명에서 사전 조건을 고려한 참석 관련 차이 3.55점, 조건부 95% 구간 2.72~4.37점이다. 표본·모형에 조건부인 관련성으로 해석한다.', resources=[('다면평가와 목표별 집계',ax('06_교육결과분석/04_완성자료/18_다면과목표별_기술통계.csv')),('보조 회귀의 실제 계수',ax('06_교육결과분석/04_완성자료/09_회귀계수.csv'))]),
    source=link('원자료 재채점과 표본 확인',quant_viewer),state='질문 2 · 행동의 측정')

add('matching','교육 결과','비교할 두 집단은 충분히 비슷한가',
    '<div class="chart-layout">'+chart(QDIR/'21_균형.svg','ax-balance','새 AX 자료의 매칭 전후 사전 특성 차이')+'<div class="stack-loose"><h3>매칭 <strong>30쌍</strong></h3><p>사전 특성의 최대 차이<br><strong class="accent">'+f'{q["psm"]["balance_matched"]["max_abs_smd"]:.3f}'+'</strong></p><p>0.10을 넘는 차이가 남음</p><p class="small">비교집단 구성과<br>사전 특성 보완 필요</p></div></div>',
    notes('PSM은 관측한 사전 특성이 가까운 참여자와 비교자를 찾는 절차다. 교육 전 변수로 성향점수를 계산한다.','30쌍 매칭 후에도 사전 건당 시간의 표준화 차이 0.6953, 업무 표준화의 차이 0.3940이 남았다. 비교집단 구성을 보완할 필요가 있다.','전후 값이 모두 있는 행동 표본은 27쌍, 생산성 표본은 25쌍이다. 완전관측 표본의 균형과 탈락 현황까지 확인한다.', resources=[('균형 표',ax('06_교육결과분석/04_완성자료/07_공변량균형.csv')),('표본과 결측',ax('06_교육결과분석/04_완성자료/10_표본과결측.csv'))]),
    source=link('PSM은 비교 대상을 찾는 절차',quant_viewer),state='결과 해석 전 · 남은 차이 확인')

add('did','교육 결과','행동과 업무의 변화, 어디까지 말할까',
    '<div class="chart-layout">'+chart(QDIR/'23_생산성변화.svg','ax-productivity','같은 완전관측 25쌍에서 보고 한 건에 걸린 시간의 사전·사후 변화')+'<div class="stack-loose">'+metric(f'{q["productivity"]["estimate"]:.2f}','분/건','두 집단의 시간 변화 차이',True)+'<p>행동점수 <strong>+'+f'{q["behavior"]["estimate"]:.2f}'+'점</strong> · 27쌍</p><p>오류율 <strong>'+f'{q["quality"]["estimate"]:.2f}'+'%p</strong> · 25쌍</p><p class="small">오류율 구간은 0 포함<br>잔여 집단 차이·다른 변화 점검</p></div></div>'+actions(jump('개선안으로 이동','joint-reading')),
    notes('DID는 참여집단의 전후 변화에서 비교집단의 전후 변화를 빼서 계산한다.','행동 27쌍: 참여자 5.0664점−비교자 1.6300점=3.4364점. 조건부 95% 구간은 1.8639~5.0089점이며 18개 운영단위를 포함한다.','생산성 25쌍: 참여팀 −18.1906분/건−비교팀 −5.9758분/건=−12.2148분/건. 조건부 구간은 −15.7401~−8.6894이며 19개 운영단위를 포함한다.','최종 오류율 차이는 −4.2334%p, 구간은 −8.6729~0.2061%p다. 품질 변화는 불확실하므로 동일 기준으로 후속 측정한다.','해석 조건: 잔여 불균형, 비무작위 참석, 동시기 변화, 사전 경로와 결측을 함께 검토한다. 구간은 고정한 성향점수·매칭·완전관측 표본에 조건부다.', resources=[('질문별 변화 결과와 표본',ax('06_교육결과분석/04_완성자료/08_질문별_변화차이.csv')),('가정 민감도',ax('06_교육결과분석/04_완성자료/15_가정민감도.csv'))]),
    source=link('DID는 같은 표본의 두 변화 비교',quant_viewer),state='질문 2·3 · 조건을 붙여 읽기')

add('rdd','교육 결과','선택 확장: 배정 기준점이 있을 때',
    '<div class="chart-layout">'+chart(XDIR/'08_결과/13_RDD기준점.svg','extension-rdd','별도 가상 800명의 지원 점수 60점 주변 회귀불연속 예시')+'<div class="stack-loose"><span class="tag">별도 RDD800 · 기존 실행본</span><h3>지원 점수 <strong>60점</strong></h3><p>기준점 ±12점 · 314명</p>'+metric(f'{rq["primary"]["estimate"]:.2f}','점','기준점 주변의 차이')+'<p class="small">가상 800명<br>사전 실행 결과</p>'+jump('AX 개선안으로 이동','joint-reading')+'</div></div>',
    notes('별도 RDD800 가상 사례에서 배정 기준점 주변의 결과를 살펴본다.','지원 필요 점수 60점 이상에 배정하고 전원 참석한 sharp RDD 가정이다. ±12점 314명의 국소 차이는 2.97점, HC3 근사 구간은 0.13~5.82점이다.','±8점 구간은 0을 포함한다. 기준점 조작 가능성·다른 정책·함수형태·대역폭에 따른 결과를 함께 검토한다.', resources=[('RDD 확장 읽는 법',ax('06_교육결과분석/06_확장사례/02_RDD800_기존실행본/00_AX에서_읽는법.md')),('보존한 RDD 결과',ax('06_교육결과분석/06_확장사례/02_RDD800_기존실행본/00_RDD만_읽을요약.json'))]),
    state='선택 확장 · 별도 가상 자료')

def emotion_card(item):
    rows=''.join(f'<div class="emotion-row"><span>{escape(r["label"])}</span><b>{r["score"]:.3f}</b></div>' for r in item['top_three'])
    return f'<div class="surface white stack"><p class="small">별도 가상 예문 {escape(item["document_id"])}</p><p class="quote compact">“{escape(item["text"])}”</p><div class="emotion-scores">{rows}</div></div>'
add('kote','교육 결과','선택 확장: 글의 여러 감정 읽기',
    '<div class="grid two">'+''.join(emotion_card(x) for x in kote_examples[:2])+'</div><p class="small">별도 TEXT600 · KOTE 사전 실행 결과</p>'+jump('AX 개선안으로 이동','joint-reading'),
    notes('별도 가상 예문과 TEXT600에 적용한 KOTE 원저자 모형의 사전 실행 결과를 연다.','44개 라벨에 대한 다중 분류 점수로, 한 문장에 여러 감정이 나타날 수 있다.','임계값 0.4는 시연용 설정이다. 원문·복합 감정·문맥을 읽고 교육 후기의 표현에 맞게 분류를 검토한다.', resources=[('텍스트 확장 읽는 법',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/00_AX에서_읽는법.md')),('보존한 실제 결과',text_viewer),('원저자 논문','https://aclanthology.org/2024.lrec-main.1499/')]),
    state='선택 확장 · 기존 실제 모형 결과')

topic_names={1:'현업 적용과 지원',2:'접속과 자료 준비',3:'행동 관찰과 피드백',4:'기초와 단계별 설명'}
topic_cards=''.join(f'<div class="topic"><h3>토픽 {x["topic"]} · {topic_names[x["topic"]]}</h3><p class="words">{escape(" · ".join(x["frex_words"].split(" · ")[:5]))}</p><p class="small">제목은 대표 원문을 읽은 해석</p></div>' for x in stm['topics'])
representative=next(x for x in topic_docs if x['topic']=='2')
rep_sentence=representative['text'].split('. ')[0]+'.'
add('stm-topics','교육 결과','선택 확장: 후기의 주제 찾기',
    '<div class="topic-grid">'+topic_cards+'</div><div class="surface"><p class="quote compact">“'+escape(rep_sentence)+'”</p><p class="small">별도 TEXT600 · 문서 '+escape(representative['document_id'])+'의 일부</p></div>',
    notes('별도 TEXT600에 R stm을 적합한 결과를 연다.','상위 단어와 대표 문서를 대조해 토픽명을 붙인다. 번호는 모형의 식별값이고 한국어 제목은 원문을 바탕으로 붙인 이름이다.','K=4를 시연 규격으로 지정했다. 토픽 수·초기값·전처리 사전에 따른 결과를 추가로 검토한다.', resources=[('대표 원문과 모형 결과',text_viewer)]),
    state='선택 확장 · 별도 600문서')

add('stm-covariates','교육 결과','선택 확장: 사전 경험과 주제의 관계',
    '<div class="chart-layout">'+chart(TDIR/'07_실행결과/04_차트/02_STM_사전경험차이.svg','extension-stm','별도 TEXT600 모형의 사전 AI 경험 유무별 토픽 비중 차이')+'<div class="stack-loose"><span class="tag">별도 TEXT600 · 기존 실행본</span><h3>사전 AI 경험<br>있음 − 없음</h3><p>행동·피드백 <strong>+10.16%p</strong><br>기초·단계 <strong>−14.12%p</strong></p><p class="small">직무·근속을 고려한<br>토픽 비중의 차이</p></div></div>',
    notes('TEXT600의 prevalence 모형에 사전 직무·AI 경험·근속을 넣어 토픽 비중과의 관련성을 살핀다.','다른 변수를 패키지 기본 중앙값에 둔 조건에서 경험 유무를 비교한다. 토픽 3의 구간은 6.38~13.96%p, 토픽 4는 −17.79~−10.34%p다. 0을 포함하는 다른 토픽도 함께 읽는다.','이 결과는 공변량을 고려한 관련성이다. 새로운 후기에는 전처리·모형 적합·원문 검토를 다시 수행한다.', resources=[('기존 STM 수치',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/17_발표용핵심.json')),('STM 공식 방법 문서','https://www.jstatsoft.org/article/view/v091i02')]),
    state='선택 확장 · 공변량과 관련성')

office=next(x['top_words'] for x in content_words if x['content_level']=='office' and x['topic']=='1')
frontline=next(x['top_words'] for x in content_words if x['content_level']=='frontline' and x['topic']=='1')
add('stm-content','교육 결과','선택 확장: 같은 주제의 다른 표현',
    '<div class="grid two"><div class="surface stack"><span class="tag">별도 사례 · 사무</span><p class="quote compact">'+escape(office)+'</p></div><div class="surface stack"><span class="tag">별도 사례 · 현장</span><p class="quote compact">'+escape(frontline)+'</p></div></div><div class="callout">대표 문장을 읽고 표현의 맥락 확인</div>'+jump('AX 개선안으로 돌아가기','joint-reading'),
    notes('content 모형의 같은 토픽 안에서 사무·현장 집단의 표현을 비교한다.','prevalence 모형과 별도로 적합했으므로 대표 원문을 대조해 각 모형의 토픽을 해석한다.','표현 차이와 원문 맥락을 확인한 뒤 AX 과정의 개선안으로 돌아간다.', resources=[('표현 차이의 원본 표',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/07_실행결과/02_STM/05_직무별표현_별도모형.csv'))]),
    state='선택 확장 · AX 사례와 분리')

add('joint-reading','교육 결과','읽은 결과를 다음 교육의 개선으로',
    '<table class="data-table"><thead><tr><th>새 AX 자료에서 읽은 내용</th><th>제안할 개선</th><th>다시 확인할 것</th></tr></thead><tbody><tr><td>속도 3.18/5, n=67<br>유용한 연습·빠른 화면 AX_S004</td><td>한 행동씩 멈추기<br>작성 뒤 확인 답 공개</td><td>다음 기수 실습별 작성시간</td></tr><tr><td>권한·양식 문제 의견 AX_S012</td><td>허용자료·공통 양식 준비<br>현업 담당의 지원 확인</td><td>30일 뒤 허용자료 준비율</td></tr><tr><td>오류 검토 연습 요청 AX_S006<br>품질 차이는 불확실</td><td>초안과 원문 대조 연습<br>오류 기준·업무량 유지</td><td>다음 기수 오류 발견·수정 기록</td></tr></tbody></table>'+actions(prompt_button('개선안 작성 요청문','improve'),prompt_button('후기별 후속 조치','ax-profile'),action('후기와 군집 대조',profile_viewer)),
    notes('AX 과정의 반응·행동·생산성 결과를 개선할 활동과 연결한다.','강사는 AX_S006 대표 원문에서 초안 작성과 오류 검토의 차이를 읽고 다음 실습의 원문 대조 과제를 정한다. AX_S004의 의견과 작성시간을 확인해 멈출 장면을 정한다. 현업 담당은 AX_S012의 원문과 팀별 허용자료 목록을 대조하고 30일 뒤 준비율을 확인한다. 두 군집의 실루엣은 0.086이다. 근거 ID와 운영 기록이 일치한 조치를 선택한다.','근거가 엇갈린 의견은 다음 면담·관찰 항목으로 남긴다.','조건부 변화 결과와 추가 확인할 조건을 근거로 다음 교육의 실행 범위를 정한다.', resources=[('가상 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv')),('AX 후기 프로파일 분석값과 원문',profile_viewer)]),
    state='질문 4 · 개선안 제안')

add('report','보고·현업 적용','결과와 다음 조치를 보고서로 남기기',
    '<div class="grid split-even"><div class="stack-loose"><p class="highlight-line">무엇을 했고,<br>무엇이 달라졌으며,<br><strong class="accent">무엇을 더 확인할까</strong></p></div><div class="surface stack"><h3>질문별 결과와 조건</h3><p>반응 · 행동 · 시간·품질<br>표본·결측·남은 차이</p><div class="rule"></div><h3>다음 교육과 현업 조치</h3><p>보완할 내용·담당 역할<br>확인 시점과 다음 결정</p></div></div>'+actions(action('완성 보고서 열기',ax('07_결과보고/04_완성자료/02_최종결과보고서.html')),action('Word 내려받기',ax('07_결과보고/04_완성자료/03_최종결과보고서.docx')),prompt_button('결과보고 요청문','report')),
    notes('요구분석·설계·가상 운영 요약과 평가 근거, 후기 프로파일 요약·후기별 결과를 첨부한다.','질문별 결과를 설명하고 개선안과 후속 점검 계획을 제시한다.','행동 27쌍·생산성 25쌍, 잔여 불균형, 오류율 변화의 불확실성을 보고서에 포함한다.','완성 예시와 자신의 검토 내용을 참고해 Markdown과 Word 파일을 저장하고 다시 연다.', resources=[('Markdown 보고서',ax('07_결과보고/04_완성자료/01_최종결과보고서.md'))]),
    state='가상 교육 결과보고')

add('take-home','보고·현업 적용','우리 업무에서 다음 실행 준비하기',
    '<div class="stack-loose"><p class="lead">진행 속도 3.18/5점과 AX_S004 의견을<br>다음 기수의 실습 지시문에 반영</p><div class="grid three"><div class="step"><h3>입력</h3><p>최종보고서 개선안<br>기존 AX05 활동지</p></div><div class="step"><h3>작성할 결과</h3><p>세 칸을 순서대로 작성<br>마지막 1분은 원문 대조</p></div><div class="step"><h3>사람의 확인</h3><p>작성시간·미완성 칸 기록<br>PPTX·HTML 동시 갱신</p></div></div></div>'+actions(action('새 시연 자료와 단계 보기',ax('00_강의안내/02_시연따라보기.html')),prompt_button('차기 활동지 개정 요청문','redesign'),action('개정 활동지 예시',ax('07_결과보고/04_완성자료/05_차기활동지_개정예시.md'))),
    notes('보고서의 진행 속도 결과(유효 67명)와 AX_S004를 읽고 활동지의 C2 일부 완성 구간을 연다. 기존 4분을 개별 작성 3분과 원문 대조 1분으로 나눠 확인 예시를 열 시점을 정한다.','ChatGPT Enterprise에 파일을 첨부하고 결과를 검토해 내려받는다. 다음 단계에는 저장한 결과를 첨부한다.','실제 업무 한 가지를 선택하고 사용할 자료·담당·확인 방법을 정한다.','단축키 T는 목차, N은 메모, F는 전체 화면이다. 읽기 보기에서 전체 내용을 복습할 수 있다.'),
    theme='navy',state='내 자료로 이어서 실행')



def text_blocks(raw):
    """백틱·틸드 펜스를 구분하고 text 요청문만 추출한다."""
    fenced=re.findall(r'^(\x60{3}|~~~)([^\n]*)\n(.*?)^\1[ \t]*$',raw,re.S|re.M)
    return [body.strip() for marker,language,body in fenced if language.strip() in ('','text')]

prompt_specs={
    'research':('Enterprise 교육동향 조사 요청문',S1/'03_AI요청문.md',1),
    'hrbp':('경영 메시지에서 현업 질문 도출',S1/'03_AI요청문.md',2),
    'ax-profile':('후기 프로파일 검토와 30일 후속 조치',S6/'15_후기프로파일/00_읽기안내.md',0),
    'codex':('공개 스킬 명시 호출 요청문',S1/'03_AI요청문.md',0),
    'synthesis':('교육요구분석 요청문',S2/'03_AI요청문.md',0),
    'needs-followup':('선호·격차 후속 질문',S2/'03_AI요청문.md',2),
    'intervention':('교육요구·개입선정 요청문',S2/'03_AI요청문.md',0),
    'design':('교육과정 설계 요청문',S3/'03_AI요청문.md',0),
    'content':('PPTX·HTML 교육자료 제작 요청문',S4/'03_AI요청문.md',0),
    'ops-build':('운영 화면 개편 요청문',S5/'03_AI요청문.md',0),
    'ops':('실제 공지 한 곳 수정 요청문',S5/'03_AI요청문.md',1),
    'ops-summary':('실제 운영 JSON 요약 요청문',S5/'03_AI요청문.md',2),
    'reaction':('반응과 원문 분석 요청문',S6/'03_AI요청문.md',0),
    'quant':('행동·생산성 분석 요청문',S6/'03_AI요청문.md',1),
    'improve':('평가 결과에서 개선안 작성',S6/'03_AI요청문.md',2),
    'redesign':('최종보고서로 차기 활동지 개정',S7/'03_AI요청문.md',1),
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
    'redesign':{'groups':[{'label':'검토한 보고서·설계안·활동지 (개인 파일 또는 아래 예시)','items':[resource('최종보고서',ax('07_결과보고/04_완성자료/01_최종결과보고서.md')),resource('교육과정 설계안',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md')),resource('기존 활동지',ax('03_교육과정설계/04_완성자료/02_대표학습구간_활동지.md'))]}],'handoff':'08_차기활동지_내개정안.md와 설계안을 다음 기수 PPTX·HTML 제작 요청에 첨부.'},
    'hrbp':{'groups':[{'label':'교원그룹의 공개 발언과 사업계획','items':[resource('KY01·KY02 출처 카드',source_cards),resource('KY01 공식 발표',kyowon_announcement)]}],'handoff':'발언과 계획을 구분하고, 확인할 업무 가설을 다음 요구분석에 첨부.'},
    'ax-profile':{'groups':[{'label':'후기 분석 결과와 현업 적용 자료','items':[resource('프로파일 요약 JSON',ax(profile_folder+'02_분석요약.json')),resource('후기별 모델 결과 CSV',ax(profile_folder+'03_후기별결과.csv')),resource('24장에서 실행한 경우 · 내 문장별_군집.csv'),resource('내 운영일지'),resource('과정 설계안',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md'))]}],'handoff':'근거 응답 ID를 읽고 HRD·현업 책임과 30일 확인 지표를 정해 개선안에 반영.'},
    'research':{'groups':[{'label':'첨부할 실제 공개자료와 조사 조건','items':research_inputs}],'handoff':'내려받아 01_교육동향조사_내결과.md로 저장. 확인한 결과를 다음 요구분석에 첨부.'},
    'codex':{'groups':[{'label':'먼저 원본·준비 명령·호출 위치 확인','items':[resource('05_직접실행하기.md',ax('01_교육동향조사/05_직접실행하기.md'))]},{'label':'Codex가 읽을 공개자료와 조건','items':research_inputs}],'handoff':'$literature-review 호출 후 생성 파일과 실행 상태를 기록.'},
    'needs-followup':{'groups':[{'label':'요구분석 결과를 작성한 대화','items':[resource('같은 대화에 후속 질문을 입력하고 후보별 선택 근거를 확인합니다.')]}],'handoff':'선호와 수행 격차를 구분해 대표팀의 첫 시험 과제를 선택합니다.'},
    'synthesis':{'groups':[{'label':'기본 첨부 8개 · 07번은 검토한 내 동향 보고서로 교체 가능','items':analysis_inputs}],'handoff':'숫자와 해석을 검토한 뒤 02_교육요구분석_내결과.md 저장. 개입선정 표도 같은 결과에 포함.'},
    'intervention':{'groups':[{'label':'요구분석과 같은 입력 · 교육 밖의 조치를 함께 검토','items':analysis_inputs}],'handoff':'공통 양식·자료 접근·시험 시간·검토 책임을 포함한 결과를 과정설계로 전달.'},
    'design':{'groups':[{'label':'기본 첨부 5개 · 01·02는 내 요구분석 결과 한 개로 교체 가능','items':design_inputs}],'handoff':'4차시 12시간과 대표 30분 설계를 03_교육과정설계_내결과.md로 저장. 9장 상세안을 제작 단계에 첨부.'},
    'content':{'groups':[{'label':'내 설계 결과와 공통 제작 조건','items':[resource('03_교육과정설계_내결과.md'),*items('04_교육자료제작',['01_교육자료_구성.json','02_교육과정_설계안.md','03_대표팀_기초자료.csv','04_AX과제선정_빈활동지.md'])]}],'handoff':'PPTX와 HTML의 9장 구성을 대조하고, 작성한 계획을 개인 파일로 저장.'},
    'ops-build':{'groups':[{'label':'운영 화면을 만들 때 읽을 자료','items':[resource('직접 제작한 PPTX·HTML 또는 아래 완성 예시'),resource('대표 30분 강의자료',ax('04_교육자료제작/04_완성자료/01_AX과제선정_강의자료.pptx')),resource('개인 활동 화면',ax('04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html')),*items('05_교육운영',['01_운영안내_초안.md','02_운영검토목록.md','03_기존운영화면.html.txt','04_기존운영.js.txt','05_기존화면.css.txt'])]}],'handoff':'공지·질의응답·투표·퀴즈 구성. 독립된 두 세션에서 질문과 응답 확인.'},
    'ops':{'groups':[{'label':'수정할 실제 운영 화면','items':[resource('01_교육운영페이지.html',ops_viewer)]}],'handoff':'문장 변경 후 화면과 기존 버튼·자료 링크 확인. 게시 여부는 실제 반영 상태로 보고.'},
    'ops-summary':{'groups':[{'label':'실제로 내보낸 기록과 요약 형식','items':[resource('현재 운영 화면에서 내려받은 JSON'),*items('05_교육운영',['06_운영기록_요약양식.md'])]}],'handoff':'운영 화면에서 JSON을 내려받아 첨부. 시연방의 질문과 응답을 요약해 후속 공지 작성.'},
    'reaction':{'groups':[{'label':'분석 자료 4개와 평가할 질문','items':reaction_inputs+[resource('직접 작성한 05_교육운영_내기록요약.md 또는 설계안의 평가 질문',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md'))]}],'handoff':'reaction 모드의 실제 실행 결과를 저장. 키워드 분류는 원문을 읽고 수정할 초안.'},
    'quant':{'groups':[{'label':'행동·생산성 분석에 첨부할 파일 7개','items':quant_inputs}],'handoff':'quant 모드의 실제 결과 저장. 사전 균형·결측·표본과 함께 행동·시간·품질을 읽기.'},
    'improve':{'groups':[{'label':'계산한 결과와 내 해석 메모','items':[resource('내 평가 메모'),resource('01_평가요약.json',ax('06_교육결과분석/04_완성자료/01_평가요약.json')),resource('08_질문별_변화차이.csv',ax('06_교육결과분석/04_완성자료/08_질문별_변화차이.csv')),resource('검토한 교육설계와 실제 운영 기록')]}],'handoff':'질문별 결과와 해석 조건을 읽고, 개선할 내용·담당 역할·확인 시점을 보고에 포함.'},
    'report':{'groups':[{'label':'기본 자료 8개와 검토한 평가 메모','items':items('07_결과보고',['01_교육요구분석_보고서.md','02_교육과정_설계안.md','03_가상교육운영_요약.json','04_평가요약.json','05_개선안_작성기준.md','06_반응_원문검토초안.csv','07_후기프로파일_분석요약.json','08_후기별_모델결과.csv'])+[resource('내 평가 메모 또는 예시 결과해설',ax('06_교육결과분석/04_완성자료/02_질문별_결과해설.md'))]}],'handoff':'07_최종결과보고서_내결과.md 저장. 가능하면 같은 내용의 DOCX도 만들고 실제 파일을 열어 확인.'},
}
for key,info in prompt_inputs.items():
    prompts[key].update(info)
    prompts[key]['target'] = 'Codex 입력창' if key == 'codex' else ('ChatGPT Enterprise 대화' if key == 'research' else 'AI 대화 입력창')

# 같은 분석 코드와 입력을 쓰되, 시연을 반복할 때마다 개인 결과 폴더를 새로 만든다.
demo_dir = '08_실습산출물/05_AX시연'
reaction_command = f'python "{(S6 / "06_분석실행.py").relative_to(ROOT)}" --mode reaction --no-plots --output-dir "$out"'
mac_reaction = f'out=$(mktemp -d "{demo_dir}/06_reaction_XXXXXX") && {reaction_command}'
win_reaction = f'$out = "{demo_dir}/06_reaction_$([guid]::NewGuid())"; {reaction_command}'
command_specs = {
    'invoke-skill': ('공개 리서치 스킬 호출어', 'Codex 입력창', '$literature-review', S1, '호출어 다음 줄에 조사할 주제와 자료를 입력합니다.'),
    'start-cli': ('Codex 시작', 'VS Code 터미널', 'codex', S1, 'HRDLecture 폴더에서 실행해 Codex 입력창을 엽니다.'),
    'list-skills': ('프로젝트 스킬 목록', 'Codex 입력창', '/skills', S1, 'literature-review의 프로젝트 경로를 확인합니다.'),
    'reaction-mac': ('반응 분석', 'macOS 터미널', mac_reaction, S6, '준비한 평가용 Python 환경에서 저장소 루트를 엽니다. 실행 후 $out의 01_평가요약.json에서 응답자 수와 진행 속도 점수를 확인합니다.'),
    'reaction-win': ('반응 분석', 'Windows PowerShell', win_reaction, S6, '준비한 평가용 Python 환경에서 저장소 루트를 엽니다. 실행 후 $out의 01_평가요약.json에서 응답자 수와 진행 속도 점수를 확인합니다.')
}
cluster_source = AX / profile_folder / '09_임베딩군집_스니펫.py'
prompts['ax-cluster-python'] = {
    'kind':'python', 'title':'저장한 E5 벡터로 후기 군집 재현', 'target':'VS Code의 .py 파일',
    'text':cluster_source.read_text(encoding='utf-8'), 'source':'../../'+cluster_source.relative_to(ROOT).as_posix(),
    'groups':[{'label':'Python 실습 입력·실행 안내', 'items':[
        resource('저장된 E5 문장 벡터',ax(profile_folder+'05_문장별모델값.json')),
        resource('가상 반응설문 CSV',ax('06_교육결과분석/02_준비자료/02_가상반응설문.csv')),
        resource('군집 코드 실행 순서',profile_viewer+'#run-clusters'),
        resource('새 문장의 E5 임베딩 생성',profile_viewer+'#embed-text')]}],
    'handoff':'저장소를 작업 폴더로 열고 Python 파일을 실행합니다. 다운로드 실습은 설문 CSV·벡터 JSON과 코드를 같은 작업 폴더에 둡니다. 출력한 군집도.svg를 열고 문장별_군집.csv에서 대표 원문·응답 ID를 골라 33장 개선안에 넘깁니다.',
}
for key, (title, target, command, stage, handoff) in command_specs.items():
    prompts[key] = {'title': title, 'target': target, 'text': command, 'kind': 'command',
                    'source': ax(f'{stage.name}/05_직접실행하기.md'), 'handoff': handoff}

assert [(int(n), key) for n, key, _, _ in cue_rows] == list(enumerate(EXPECTED_SLIDE_IDS, 1)), "장표별 발언·시연 순서 확인"
assert len(slides)==35
assert [s['id'] for s in slides]==EXPECTED_SLIDE_IDS,'기존 35개 장면 ID·순서를 유지해야 합니다.'
for button in re.findall(r'data-(?:prompt|copy-key)="([^"]+)"',''.join(s['content'] for s in slides)):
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
<dialog id="prompt-dialog" aria-labelledby="prompt-title"><div class="modal-head"><h2 id="prompt-title">전체 요청문</h2><button type="button" class="close" data-close>닫기</button></div><div class="modal-body"><div id="prompt-inputs" class="prompt-inputs"></div><p id="prompt-handoff" class="prompt-handoff"></p><p id="prompt-status" class="hint" role="status"></p><label class="sr-only" for="prompt-text">복사할 내용</label><textarea id="prompt-text" readonly spellcheck="false"></textarea></div><div class="modal-actions"><button id="copy-prompt" type="button">전체 복사</button><button id="select-prompt" type="button">전체 선택</button><a id="prompt-source" href="../../12_시연/00_강의안내/02_시연따라보기.html" target="_blank" rel="noopener">자료 원문 열기</a></div></dialog>
<script id="prompt-data" type="application/json">'''+prompt_json+'''</script><script src="../08_디자인/06_AstryxUI.js"></script><script>window.HRD_ASTRYX?.upgradeButtons([...document.querySelectorAll('button')]);</script><script>'''+js+'''</script></body></html>'''
manifest={'slide_count':len(slides),'slides':[{'id':s['id'],'section':s['section'],'title':s['title'].replace('\n',' '),'state':s['state']} for s in slides],'prompts':{k:{'characters':len(v['text']),'source':v['source']} for k,v in prompts.items() if k in prompt_specs},'commands':{k:{'target':v[1],'source':prompts[k]['source']} for k,v in command_specs.items()},'code_snippets':{'ax-cluster-python':{'source':prompts['ax-cluster-python']['source'],'sha256':hashlib.sha256(cluster_source.read_bytes()).hexdigest()}},'graphs':svg_sources,'html_bytes':len(html.encode('utf-8')),'static_assets_embedded':False,'runtime_assets_local':True,'validation_scope':'정적 소스 생성. 브라우저 관찰은 별도 검증 기록을 따릅니다.','browser_validation_record':None,'scenario_id':'SYN_AX_TEAM240_2027_V1','course_id':'SYN_AX_PRODUCTIVITY_2027_01','workshop_minutes':sum(int(row[2]) for row in agenda),'optional_extension_ids':['rdd','kote','stm-topics','stm-covariates','stm-content'],'prior_execution_scope':'RDD800·TEXT600은 보존한 별도 실행 결과이며 새 AX240과 결합하지 않음'}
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
print(json.dumps({'slides':len(slides),'embedded_graphs':len(svg_sources),'embedded_prompts':len(prompt_specs),'embedded_commands':len(command_specs),'embedded_python':1,'html_bytes':len(html.encode('utf-8'))},ensure_ascii=False))
