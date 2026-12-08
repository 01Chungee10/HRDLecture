#!/usr/bin/env python3
"""새 AX 사례의 준비자료·요청문·결과를 35장 강의 화면으로 만든다."""
from pathlib import Path
from html import escape
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
import csv
import argparse
import hashlib
import json
import re

HERE = Path(__file__).resolve().parent
BASE = HERE.parent
ROOT = BASE.parent
AX = ROOT / '12_시연'
FILE_NAMES = json.loads((ROOT / '07_제작관리/33_자료명칭.json').read_text(encoding='utf-8'))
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

def file_name(href):
    path = urlsplit(href).path
    if path.startswith('../../12_시연/'):
        basename = Path(path).name
        return FILE_NAMES.get(basename, basename)
    return None

def action(label, href):
    name = file_name(href)
    display_name = name.rsplit('.', 1)[0].replace('_가상', '_') if name else label
    anchor = link(display_name, href, 'action')
    if name and Path(name).suffix in {'.pptx', '.docx', '.xlsx'}:
        return anchor.replace('<a ', f'<a download="{escape(name, quote=True)}" ', 1)
    return anchor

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

def notes(*, resources=()):
    output = '' if resources else '<p>이 장의 실습 자료는 본문에서 확인하세요.</p>'
    if resources:
        output += '<div class="notes-resources"><strong>참고 자료</strong>' + ''.join(link(label, href) for label, href in resources) + '</div>'
    return output

svg_sources = []
def svg(path, prefix, label):
    text = path.read_text(encoding='utf-8')
    start = text.index('<svg')
    text = text[start:]
    text = re.sub(r'<metadata>.*?</metadata>', '', text, flags=re.S)
    ids = re.findall(r'\sid="([^"]+)"', text)
    for old in sorted(ids, key=len, reverse=True):
        new = prefix + '-' + old
        text = re.sub(rf'(\s)id="{re.escape(old)}"', rf'\1id="{new}"', text)
        text = text.replace(f'url(#{old})', f'url(#{new})')
        text = text.replace(f'href="#{old}"', f'href="#{new}"')
    text = text.replace('*{stroke-linejoin:', f'#{prefix}-root *{{stroke-linejoin:')
    # The standalone plot can already include its own accessible name. Set the slide name once.
    root_end = text.index('>')
    text = re.sub(r'\s(?:role|aria-label)="[^"]*"', '', text[:root_end]) + text[root_end:]
    text = text.replace('<svg ', f'<svg id="{prefix}-root" role="img" aria-label="{escape(label, quote=True)}" ', 1)
    assert '<script' not in text.lower()
    svg_sources.append({'path': path.relative_to(ROOT).as_posix(), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'id_prefix': prefix})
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
def add(id, section, title, content, note, *, theme='', source='', state='강의 구성', eyebrow=None):
    slides.append(dict(id=id, section=section, title=title, content=content, note=note, theme=theme, source=source, state=state, eyebrow=eyebrow or section))

EXPECTED_SLIDE_IDS = ['opening', 'instructor', 'today', 'one-case', 'baseline', 'research-question', 'source-cards', 'codex-skill', 'combine-inputs', 'needs-signals', 'evidence-chain', 'intervention-choice', 'alignment', 'scaffolding', 'transfer', 'content-demo', 'break', 'operations-entry', 'tool-roles', 'live-edit', 'live-interaction', 'operations-handoff', 'evaluation-cohorts', 'reaction', 'regression', 'matching', 'did', 'rdd', 'kote', 'stm-topics', 'stm-covariates', 'stm-content', 'joint-reading', 'report', 'take-home']

add('opening', '도입', '인재개발 업무에서 AI 쓰기',
    '<div class="case-opening"><p class="opening-brief">팀장 AI 교육을 의뢰받았습니다.<br>어떤 일부터 연습시키면 좋을까요?</p>'
    '<p class="opening-role">운영지원팀의 월간 보고 20건을 담은 실습용 업무기록을 읽고, 어느 일부터 AI로 시험할지 정합니다.</p>'
    '<p class="opening-end">교육 담당자가 설문을 읽고, 공지를 고치고, 다음 기수 수업을 준비하는 과정을 시연합니다.</p></div>',
    notes(resources=[('150분 운영안',ax('00_강의안내/01_진행안내.md'))]),
    theme='cover', eyebrow='교원그룹 인재개발팀 워크숍', source='2026년 12월 9일 (수) 15:00–17:30　·　강사 한충석', state='')

add('instructor', '도입', '강사 한충석',
    '<div class="instructor-layout"><img class="instructor-portrait" src="../09_강사소개/01_프로필.jpg" width="953" height="1280" alt="한충석 강사">'
    '<div class="instructor-summary"><p class="instructor-focus">교육 기획과 조직문화, People Analytics</p>'
    '<p>한국인사관리협회 강의에서는 보고서를 직접 편집했습니다. 오늘은 그보다 앞선 일, 교육 의뢰를 받고 설문과 인터뷰를 읽는 데서 시작합니다.</p>'
    '<p class="instructor-education">서울대학교 산업인력개발학과 석사, 동 대학원 박사과정</p>'
    '<p class="small">발표　HR after AI, PA | AI Connect<br>기고　월간HRD, 월간 인사관리　　발표 소개　HR Insight</p>'
    +actions(link('강사 소개와 활동 이력','../09_강사소개/00_강사소개와출처.md','action secondary'),link('공개 프로젝트','https://github.com/01chungee10?tab=repositories','instructor-github'))+'</div></div>',
    notes(resources=[('강사 소개와 활동 근거','../09_강사소개/00_강사소개와출처.md'),('HR after AI 2026','https://hrai.edaily.co.kr/'),('PA | AI Connect 2026','https://www.offpiste.ai/paai2026'),('HR Insight 발표 소개 기사','https://www.hrinsight.co.kr/view/view.asp?bi_pidx=39731&in_cate=115')]),
    theme='instructor',eyebrow='강사 소개',source=link('한충석 · 현대제철 재직','https://01chungee10.github.io/hcs-profile/'),state='연구 · 강의 · 실무')


agenda=[('15:00','도입','10','팀장 교육 의뢰'),('15:10','동향·요구분석','35','팀이 겪는 문제 찾기'),('15:45','개입·과정설계','20','목표·연습·확인 방법'),('16:05','교육자료','10','강의 화면과 활동지 제작'),('16:15','휴식','10','16:25 재개'),('16:25','교육 운영','35','공지·질문·투표·퀴즈'),('17:00','교육 결과','25','질문별 결과와 개선안'),('17:25','보고·현업 적용','5','보고서로 활동지 고치기')]
assert sum(int(row[2]) for row in agenda)==150
add('today','도입','인재개발 업무의 어느 단계까지 맡길 수 있을까요?',
    '<ol class="workshop-plan">'
    '<li><time>15:00–16:15</time><div><h3>교육 요청을 받고 과정 짜기</h3><p>HRD 담당자가 AI로 근거표를 만들고, 교육이 필요하다는 결론을 직접 검수합니다.</p></div></li>'
    '<li><time>16:25–17:00</time><div><h3>공지 수정하고 질문에 답하기</h3><p>한 과정의 공지·질문·퀴즈를 두 화면에서 확인하고, 반복 문의를 다음 안내로 바꿉니다.</p></div></li>'
    '<li><time>17:00–17:30</time><div><h3>후기를 읽고 다음 수업 고치기</h3><p>반응 자료로 수업을 고칩니다. 전후 기록과 비교팀이 있을 때 무엇을 더 볼 수 있는지도 확인합니다.</p></div></li></ol>',
    notes(resources=[('세부 시간표',ax('00_강의안내/01_진행안내.md'))]),
    source='16:15–16:25 휴식',state='워크숍 진행 순서')

add('one-case', '도입', '팀장 AI 교육 의뢰가 들어왔습니다',
    '<p class="small">워크숍에서 풀어볼 교육 의뢰</p><p class="quote">“조직의 팀장들이 AI를 활용해 팀의 성과를 내도록 하려면 어떻게 해야 할까요?”</p><div class="grid two"><section class="step"><h3>어떤 팀 업무를 고를까요?</h3><p>시간이 많이 들고, 시험할 자료가 있으며, 결과를 비교할 수 있는 일을 찾습니다.</p></section><section class="step"><h3>무엇을 성과로 볼까요?</h3><p>시간이 줄어도 최종본에 오류가 늘면 어떻게 할까요? 시험 전에 판단 기준부터 정합니다.</p></section></div>',
    notes(resources=[('부서 교육 요청 8건',ax('02_교육요구분석/02_준비자료/02_가상교육요구_요청.csv')),('대표팀의 월간 보고 기록',ax('03_교육과정설계/02_준비자료/05_대표팀_업무자료.md')),('공통 사례와 조건',ax('00_강의안내/06_시나리오기준.json'))]),
    state='운영지원팀')

add('baseline', '동향·요구분석', '팀장은 무엇을 결정하고, HRD는 무엇을 설계할까요?',
    '<table class="data-table large-table"><thead><tr><th>팀장이 결정할 일</th><th>교육 담당자가 설계할 연습</th></tr></thead><tbody>'
    '<tr><td>시험할 팀 업무 고르기</td><td>요청·인터뷰·설문·작업시간을 대조해 후보 하나를 고릅니다.</td></tr>'
    '<tr><td>사람과 AI의 역할 정하기</td><td>근거표에서 교육할 행동과 현업이 해결할 접근 문제를 나눕니다.</td></tr>'
    '<tr><td>작게 시험하고 계속할지 결정하기</td><td>검토·재작업까지 걸린 시간과 승인본의 오류를 함께 봅니다.</td></tr></tbody></table>'
    +actions(action('사전 자료 구성 보기',ax('02_교육요구분석/02_준비자료/08_분석조건.md'))),
    notes(resources=[('사전 CSV와 집계 기준',ax('02_교육요구분석/02_준비자료/08_분석조건.md'))]),
    state='사전 자료 기준일 2027.07.27',source=link('사전명부와 설문 집계 기준',ax('02_교육요구분석/02_준비자료/08_분석조건.md')))

add('research-question', '동향·요구분석', '교원그룹은 AI를 어디에 쓰려 하나',
    '<div class="grid split-even"><section class="step"><h3>장평순 회장의 교육사업 구상</h3><p>구몬·빨간펜의 학습데이터와 AI를 활용해 회원별 학습관리와 상담을 더 정교하게 하려 합니다.</p></section>'
    '<section class="step"><h3>그룹의 실행계획</h3><p>각 조직에서 AI로 개선할 과제를 찾고, 시험을 거친 사례를 다른 조직에 확산할 계획입니다.</p></section></div>'
    '<div class="callout"><p class="small">공개 발표에서 현업 질문으로 · 동향 조사 요청문</p>'
    '<p>“끝에는 질문 한 개와 다음 요구분석에 쓸 사전 자료를 적어 주세요.”</p></div>'
    +actions(prompt_button('동향 조사 요청문','research',False),action('완성한 동향 보고서',ax('01_교육동향조사/04_완성자료/01_교육동향_조사보고서.md'))),
    notes(resources=[('원문·초록과 출처 카드',source_cards),('단계별 직접 실행',ax('01_교육동향조사/05_직접실행하기.md'))]),
    source=link('교원그룹 뉴스룸, 2026.10.08',kyowon_announcement),state='교원그룹 공개 자료')

add('source-cards', '동향·요구분석', '경영진 발표를 읽고 현업에 물을 것',
    '<div class="grid two"><section class="step"><h3>회원 상담에서 물을 질문</h3><p>“최근 상담 한 건을 함께 볼까요? 회원 자료를 찾는 데 얼마나 걸렸고, 어떤 안내를 다시 해야 했나요?”</p><p class="small">교육사업 책임자에게 물을 면담 예시</p></section>'
    '<section class="step"><h3>운영지원팀 사례에서 물을 질문</h3><p>“취합에 오래 걸리는 이유는 자료를 다루는 방법, 부서별 양식 차이, 접근 승인 중 어디에 있습니까?”</p><p class="small">교육동향 조사보고서의 면담 질문</p></section></div>'
    '<p class="callout">발표에서 읽은 것은 회사의 방향입니다. 어느 일이 막히는지는 이제 실습용 부서 요청과 기록을 열어 확인합니다.</p>'
    +actions(prompt_button('면담 질문 좁히기','hrbp'),action('교원그룹 발표 원문',kyowon_announcement)),
    notes(resources=[('교원그룹 발언과 적용 범위',source_cards),('동향 보고서에서 면담 질문 읽기',ax('01_교육동향조사/04_완성자료/01_교육동향_조사보고서.md'))]),
    source=link('동향 보고서 1·3절',ax('01_교육동향조사/04_완성자료/01_교육동향_조사보고서.md')),state='강사의 면담 질문 예시')

add('codex-skill', '동향·요구분석', 'AI가 인용한 연구를 원문과 대조합니다',
    '<div class="grid split-even"><section class="step"><h3>ILO 연구가 측정한 것</h3><p>직업을 개별 과업으로 나눠, 생성형 AI가 그 일에 얼마나 영향을 줄 수 있는지 추정했습니다.</p></section>'
    '<section class="step"><h3>우리 보고서에 쓸 수 있는 것</h3><p>월간 보고도 취합·초안·검토로 나눠 살펴봅니다. 이 팀에서 몇 시간이 줄지는 직접 시험한 뒤에 씁니다.</p></section></div>'
    '<p class="small">강사 시연에서는 미리 실행한 Codex 문헌 검토 결과를 열어 ILO 발췌문과 맞춰 봅니다.</p>'
    +actions(action('두 문헌 검토 결과',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/01_두출처검토_실제결과.md')),
             prompt_button('Codex 조사 요청문','codex'),
             '<button type="button" class="action secondary" data-copy-key="invoke-skill">스킬 호출어 복사</button>',
             action('실행 방법',ax('01_교육동향조사/05_직접실행하기.md'))),
    notes(resources=[('ILO 원문 발췌',ax('01_교육동향조사/02_준비자료/01_ILO_생성형AI와일자리_원문발췌.txt')),('원본·설치·호출 안내',ax('01_교육동향조사/05_직접실행하기.md')),('기존 실행 기록의 범위',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/00_기록읽기.md'))]),
    source=link('ILO 연구와 열람 기록',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/01_두출처검토_실제결과.md')),state='강사의 사전 실행 사례')

add('combine-inputs','동향·요구분석','자료가 달라도 근거표의 열은 같습니다',
    '<p class="lead">먼저 면담 대본 한 문장을 받아씁니다. 메모장에서 Win+H를 누르고, 인식된 문장을 원문과 대조하세요.</p><div class="surface stack"><p>관찰한 사실 옆에 출처·쪽·행을 붙입니다. 해석과 추가 질문은 별도 칸에 씁니다.</p></div>'+actions(link('분석 팁 · 근거 JSON 검사',ax('00_강의안내/13_단계별AI활용.html')+'#analysis','action secondary'),action('HRD 요구분석 실습',ax('02_교육요구분석/06_HRD요구분석시연/00_요구분석실습.html')+'#voice'),prompt_button('기존 요구분석 요청문','synthesis')),
    notes(),state='HRD 담당자 시연')

add('needs-signals','동향·요구분석','설문과 업무기록이 같은 질문에 답할까요?',
    '<p class="lead">설문은 120명 중 62명이 취합을 골랐습니다. 미응답 120명의 선호는 모릅니다.</p><div class="surface stack"><p>운영지원팀은 20건에 44시간, 취합에 24시간을 썼습니다. 세 작업 행의 보고 건수는 한 번만 셉니다.</p></div>'+actions(action('HRD 요구분석 실습',ax('02_교육요구분석/06_HRD요구분석시연/00_요구분석실습.html')+'#inputs'),prompt_button('설문 비교 요청문','needs-followup')),
    notes(),state='HRD 담당자 시연')

add('evidence-chain','동향·요구분석','어느 격차를 먼저 다룰까요?',
    '<p class="lead">취합은 24시간, 자료 준비도는 4/5입니다. 한 팀에서 먼저 시험할 근거입니다.</p><div class="surface stack"><p>기준선은 건당 132분, 최종 오류 4/20건입니다. 목표 시간과 허용 오류 수준은 현업과 합의합니다.</p></div>'+actions(action('HRD 요구분석 실습',ax('02_교육요구분석/06_HRD요구분석시연/00_요구분석실습.html')+'#analysis')),
    notes(),state='HRD 담당자 시연')

add('intervention-choice','개입·과정설계','교육이 해결할 수 있는 일인가요?',
    '<p class="lead">면담 AX_I04와 승인 대기 화면을 엽니다. 최신본 지정과 접근 승인은 현업 자료 책임자가 맡습니다.</p><div class="surface stack"><p>승인된 자료를 받은 뒤에도 필요한 행동은 원문 대조와 예외 판단입니다. 교육 담당자는 그 행동을 연습시킵니다.</p></div>'+actions(action('HRD 요구분석 실습',ax('02_교육요구분석/06_HRD요구분석시연/00_요구분석실습.html')+'#analysis'),prompt_button('교육과 현업 역할','intervention')),
    notes(),state='HRD 담당자 시연')

add('alignment','개입·과정설계','AI가 제안한 전원 교육을 승인할까요?',
    '<p class="lead">오류 예시\u3000“설문에서 AI가 필요하다고 했으니 전원에게 프롬프트 교육을 실시합니다.”</p><div class="surface stack"><p>실제 설문 문항과 분모를 확인하세요. 출처, 성과 격차, 교육 가능 원인을 대조한 뒤 결론을 한 줄 고칩니다.</p></div>'+actions(action('HRD 요구분석 실습',ax('02_교육요구분석/06_HRD요구분석시연/00_요구분석실습.html')+'#review'),prompt_button('과정 설계 요청문','design')),
    notes(),state='HRD 담당자 시연')

add('scaffolding','개입·과정설계','새 자료에서 무엇을 해야 통과할까요?',
    '<p class="lead">9월 말 승인대장 22건, 20일 회의자료 19건, 반품 수량은 판독 불가입니다.</p><div class="surface stack"><p>두 판단을 채점합니다. 원본 위치 · 기준일과 단위 · 추정 없이 보류 · 재확인 책임자, 각 1점입니다. 통과 예시는 4/4입니다.</p></div>'+actions(link('설계 팁 · AI 오답 검수',ax('00_강의안내/13_단계별AI활용.html')+'#design','action secondary'),action('직후 평가와 채점기준',ax('02_교육요구분석/06_HRD요구분석시연/00_요구분석실습.html')+'#assessment')),
    notes(),state='HRD 담당자 시연')

add('transfer','개입·과정설계','4주 뒤 누가 무엇을 확인할까요?',
    '<p class="lead">기준선은 검토·재작업 포함 132분/건, 승인본 오류 4/20건입니다.</p><div class="surface stack"><p>팀장은 4주 뒤 같은 정의로 시간·오류율과 확인 기록을 봅니다. 교육 담당자는 접근 조건과 예외를 받아 해석합니다. 품질 악화나 확인 누락 시 확대를 보류합니다.</p></div>'+actions(action('HRD 요구분석 실습',ax('02_교육요구분석/06_HRD요구분석시연/00_요구분석실습.html')+'#handoff')),
    notes(),state='HRD 담당자 시연')

add('content-demo','교육자료','채점기준에서 필요한 콘텐츠만 고릅니다',
    '<p class="lead">출처와 기준일은 PPT에서 한 행을 시범 보입니다. 보류와 문의는 활동지에서 위치 힌트로 연습합니다.</p><p>마지막 9월 사례는 팀장이 혼자 판단합니다. 운영 페이지에서 같은 활동지를 열고, 빈칸을 0으로 쓴 답에 어떤 피드백이 뜨는지 봅니다.</p>'+actions(link('개발 팁 · 삽화 생성',ax('00_강의안내/13_단계별AI활용.html')+'#development','action secondary'),action('강사용 PPT',ax('02_교육요구분석/06_HRD요구분석시연/07_원본대조_강사용.pptx')),action('참가자 활동지',ax('02_교육요구분석/06_HRD요구분석시연/08_원본대조_참가자활동지.html')),action('선택 콘텐츠',ax('04_교육자료제작/07_혼합문서시연/00_월간보고실습.html')),prompt_button('자료 제작 요청문','content')),
    notes(),state='HRD 담당자 시연')

add('break','휴식','10분 쉬고 16시 25분에 다시 만납니다',
    '<p class="lead">돌아오면 팀장 교육 공지를 참가자 화면에서 열겠습니다.<br>방금 만든 활동지를 그 공지만 보고 찾을 수 있을까요?</p>',
    notes(),
    theme='navy',state='16:15–16:25')

add('operations-entry','교육 운영','교육 공지를 보고 활동지를 찾아봅니다',
    '<p>참가자 화면에서 <strong>참여 안내 → 운영공지</strong>를 읽고, <strong>학습자료</strong>에서 2차시에 쓸 활동지를 찾습니다.</p><div class="grid two"><div class="surface stack"><p class="mini-label">브라우저에서 작성</p><h3>HTML 활동지</h3><p>「02_팀장과제선정_활동지」를 열면 월간 보고 사례와 입력 칸이 나옵니다.</p></div><div class="surface stack"><p class="mini-label">파일에 작성</p><h3>빈 활동지</h3><p>「04_팀장과제선정_빈활동지」는 내려받아 직접 작성하는 양식입니다.</p></div></div>'+actions(action('팀장이 받는 교육 공지 열기',ops_viewer),prompt_button('운영 페이지를 만든 요청문','ops-build')),
    notes(resources=[('운영 단계 안내',ax('05_교육운영/01_진행안내.md'))]),
    state='화면과 연결 상태 확인')

add('tool-roles','교육 운영','공지 수정과 실시간 질문에 쓰는 도구',
    '<div class="grid two"><div class="surface stack"><h3>교육 공지의 문장을 고칠 때</h3><p>VS Code에서 공지 파일을 열고 Codex에 수정할 문장을 지정합니다. GitHub Pages는 수정한 공지를 참가자에게 보여줍니다.</p></div><div class="surface stack"><h3>참가자가 질문을 보낼 때</h3><p>Supabase가 같은 방의 질문과 답변을 저장하고 전달합니다. 강사가 답을 달면 참가자도 자기 화면에서 읽습니다.</p></div></div>'+actions(command_button('터미널 · Codex 시작','start-cli','VS Code 터미널'),command_button('Codex · 스킬 목록','list-skills','Codex 입력창')),
    notes(resources=[('전체 단계 따라보기',ax('00_강의안내/02_시연따라보기.html'))]),
    state='파일·요청·실행·화면 확인')

add('live-edit','교육 운영','2차시 공지에 열어야 할 자료를 적습니다',
    '<p>참가자 화면을 열어 보니 세 후보는 안내돼 있지만 어떤 활동지를 눌러야 할지 공지에 빠져 있습니다. Codex에 첫 문장 수정을 요청합니다.</p><div class="stack"><div><p class="mini-label">현재 공지의 첫 문장</p><p>2차시에는 자료 취합, 보고 초안, 검토 중 먼저 시험할 일을 고릅니다.</p></div><div class="surface"><p class="mini-label">작업 사본에 넣을 문장</p><p class="quote compact">2차시에는 학습자료에서 「02_팀장과제선정_활동지」를 열어 주세요. 월간 보고 사례를 읽고 먼저 시험할 일 하나를 고릅니다.</p></div></div>'+actions(action('두 화면 예비 시연',ax('04_교육자료제작/07_혼합문서시연/07_두화면운영.html')),prompt_button('공지 수정 요청문','ops',False),action('팀장이 받는 교육 공지',ops_viewer)),
    notes(resources=[('운영 직접 실행 안내',ax('05_교육운영/05_직접실행하기.md'))]),
    state='수정·확인·게시')

add('live-interaction','교육 운영','참가자 질문에 답하고 두 화면에서 확인합니다',
    '<p>참가자가 질문을 남기면 강사가 답합니다. 참가자 화면으로 돌아가 답변이 도착했는지 확인합니다.</p><div class="stack"><div class="surface"><p class="mini-label">참가자가 보낼 질문 예시</p><p class="quote compact">“연습할 때 우리 팀 실적표를 써도 되나요?”</p></div><div><p class="mini-label">진행자가 보낼 답변 예시</p><p>“수업에서는 활동지의 월간 보고 사례를 씁니다. 현업에서 팀 자료로 시험할 때는 자료 담당자에게 파일 사용 가능 여부를 먼저 확인해 주세요.”</p></div></div>'+actions(action('같은 브라우저에서 두 화면 열기',ax('04_교육자료제작/07_혼합문서시연/07_두화면운영.html')),action('질문을 주고받을 운영 페이지',ops_viewer+'#interaction')),
    notes(resources=[('운영 화면',ops_viewer),('직접 확인할 조건',ax('05_교육운영/02_준비자료/02_운영검토목록.md'))]),
    state='실제 연결 상태에서 확인')

add('operations-handoff','교육 운영','반복 질문을 다음 차시 안내로 바꿉니다',
    '<p>내려받은 질문·응답 기록을 AI에 주고 공지에서 미리 답할 문의를 찾습니다. 담당자는 요약 옆에 실제 질문을 열어 답이 맞는지 확인합니다.</p><div class="grid two"><div class="surface stack"><p class="mini-label">다음 기수 공지에 넣을 문장 예시</p><p>“2차시에는 활동지에 있는 월간 보고 사례를 씁니다. 개인이나 팀의 원본 파일은 수업에 가져오지 않아도 됩니다.”</p></div><div class="surface stack"><p class="mini-label">수업 뒤 확인할 질문</p><p>승인된 최신본이 열리나요? 열리지 않으면 파일명과 담당자를 확인하고 실습 자료로 진행합니다.</p></div></div>'+actions(link('워크숍 참가 안내 예시',ax('05_교육운영/04_완성자료/12_워크숍안내.html'),'action secondary'),link('운영 팁 · Codex와 Copilot',ax('00_강의안내/13_단계별AI활용.html')+'#implementation','action secondary'),action('서버 사전 실행 기록',ax('05_교육운영/04_완성자료/07_실행확인.json')),prompt_button('시연방 기록 요약 요청문','ops-summary')),
    notes(resources=[('운영 기록 요약양식',ax('05_교육운영/02_준비자료/06_운영기록_요약양식.md'))]),
    state='운영 기록 요약')

case_feedback = {row['response_id']:row for row in read_csv(AX / profile_folder / '03_후기별결과.csv')}

add('evaluation-cohorts','교육 결과','수업, 팀장 행동, 업무 결과를 확인합니다',
    '<p class="lead">반응 설문만 있으면 수업 개선안을 냅니다. 행동·업무 성과를 보려면 어떤 기록이 더 필요할까요?</p>'
    + '<table class="data-table large-table"><thead><tr><th>판단할 일</th><th>교육 담당자가 열 자료</th></tr></thead><tbody>'
    + '<tr><td>수업에서 어느 대목을 고칠까?</td><td>수강 후 설문과 후기 · 참가자 90명 중 72명 응답</td></tr>'
    + '<tr><td>팀장이 일하는 방식도 달라졌을까?</td><td>상사·동료·부하의 행동 점수와 원본 대조·예외 확인 기록</td></tr>'
    + '<tr><td>월간 보고가 빨라지고 오류도 줄었을까?</td><td>팀별 보고 건수, 작업시간, 최종본의 오류 기록</td></tr>'
    + '</tbody></table><p>먼저 설문 파일을 첨부하고, 수업에서 따라가기 어려웠던 대목을 찾아 달라고 요청합니다.</p>'
    + actions(link('평가 팁 · 분모 검산',ax('00_강의안내/13_단계별AI활용.html')+'#evaluation','action secondary'),prompt_button('후기 분석 요청문','reaction',False),prompt_button('행동·업무 기록 분석 요청문','quant')),
    notes(resources=[('평가 질문별 결과',quant_viewer),('별도 확장 사례의 범위',ax('06_교육결과분석/06_확장사례/00_확장사례_안내.md'))]),
    state='팀장 교육 사례 · 240명')

def response_label(response_id):
    return f'응답 {int(response_id.removeprefix("AX_S"))}번'

def feedback_explorer():
    namespace = 'http://www.w3.org/2000/svg'
    ET.register_namespace('', namespace)
    graph = ET.fromstring(svg(AX / profile_folder / '16_후기군집_미리보기.svg', 'ax-clusters',
                              '후기 68건에서 같은 문장을 묶은 15개 점. 점을 선택하면 그 후기를 읽을 수 있습니다.'))
    graph.set('role', 'group')
    for legend in graph.findall('{*}text'):
        legend.text = re.sub(r'^G([0-9]+)(?= · )', r'묶음 \1', legend.text)
    options, cards = [], []
    for point in graph.findall('{*}g[@data-leaf]'):
        # 원본 그림의 응답 식별자로 분석 CSV에서 해당 후기를 찾는다.
        response_id = point.attrib['data-response-id']
        group = point.attrib['data-cluster']
        count = point.attrib['data-n-responses'] + '건'
        row = case_feedback[response_id]
        assert (group, count) == (row['cluster'], row['same_text_n'] + '건')
        comment = row['comment']
        tooltip = point.find('{*}title')
        label = response_label(response_id)
        group_label = f'묶음 {group.removeprefix("G")}'
        tooltip.text = f'{label} · {group_label} · 같은 문장 {count} · {comment}'
        default = response_id == 'AX_S006'
        point.attrib.update({'data-response':response_id, 'role':'button',
                             'aria-label':f'{label}, {group_label}, 같은 문장 {count}',
                             'aria-controls':'reaction-response-cards',
                             'aria-pressed':str(default).lower(), 'tabindex':'0' if default else '-1'})
        if default:
            point.set('data-default', '')
        marker = point[1]
        hit_target = ET.Element(marker.tag, dict(marker.attrib))
        hit_target.attrib.update({'class':'response-hit', 'aria-hidden':'true'})
        point.insert(1, hit_target)
        marker.set('class', 'response-mark')
        options.append(f'<option value="{response_id}"{" selected" if default else ""}>{label}</option>')
        emotion = row['kote_labels_at_0.4'].split('|')[0] or '해당 없음'
        visibility = ' data-default' if default else ' hidden'
        cards.append(
            f'<div class="response-card" data-response-card="{response_id}"{visibility}>'
            f'<p class="small">{label} · {group_label} · 같은 문장 {count}</p>'
            f'<p class="quote compact">“{escape(comment)}”</p>'
            f'<p class="small">감정 분석 모델(KOTE)의 첫 후보 · {escape(emotion)}</p></div>'
        )
    assert len(options) == 15 and sum(' data-default' in card for card in cards) == 1
    return (
        '<div class="chart-layout response-explorer"><div class="chart-area">'
        + ET.tostring(graph, encoding='unicode') + '</div><div class="stack">'
        '<p class="response-instruction">점이나 응답 번호를 골라 보세요. 이분은 수업의 어느 대목을 이야기하나요?</p>'
        '<label class="response-picker" for="reaction-response-select">응답 번호 '
        '<select id="reaction-response-select">' + ''.join(options) + '</select></label>'
        '<div id="reaction-response-cards" role="status" aria-live="polite" aria-atomic="true">'
        + ''.join(cards) + '</div></div></div>'
    )

add('reaction','교육 결과','후기에서 오류 검토 연습이 필요하다는 말이 나왔습니다',
    feedback_explorer()
    + actions(action('Python 실행하고 대표점 누르기',profile_viewer+'#run-clusters'),copy_controls('군집 Python 코드','ax-cluster-python','VS Code의 .py 파일','코드·자료'),command_button('반응 · macOS','reaction-mac','macOS 터미널'),command_button('반응 · Windows','reaction-win','Windows PowerShell')),
    notes(resources=[('반응 문항별 그래프',ax('06_교육결과분석/04_완성자료/20_반응.svg')),('군집 Python 실행 안내',profile_viewer+'#run-clusters'),('새 문장의 E5 임베딩 생성',profile_viewer+'#embed-text'),('문항별 실제 표',ax('06_교육결과분석/04_완성자료/03_반응_문항별집계.csv')),('주관식 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv'))]),
    source=link('반응 문항별 평균·결측',quant_viewer),state='질문 1 · 교육 경험')

add('regression','교육 결과','업무에서도 팀장이 수치를 원본과 대조했을까',
    '<div class="grid two"><div class="surface stack"><h3>수업에서 한 연습</h3><p class="quote compact">보고 초안을 원문과 대조하고, 고칠 곳에 이유를 적는다.</p></div>'
    + '<div class="surface stack"><h3>현업에서 관찰할 행동</h3><p class="quote compact">팀장이 수치와 원문을 대조하고 필요한 수정을 판단했는가?</p><p class="small">다면평가의 ‘근거 검토’ 항목에서 확인</p></div></div>'
    + '<p>같이 일한 사람들이 관찰 빈도를 1~5점으로 표시합니다. 교육 전과 추적 시점에 같은 기준으로 매긴 점수를 비교합니다.</p>'
    + '<p class="small">100점 환산 종합점수는 과제 선정·실험 설계·근거 검토·정착 및 측정의 네 행동을 포함합니다. 상사 25%, 동료 25%, 부하 50% 반영.</p>',
    notes(resources=[('다면평가와 목표별 집계',ax('06_교육결과분석/04_완성자료/18_다면과목표별_기술통계.csv')),('보조 회귀의 실제 계수',ax('06_교육결과분석/04_완성자료/09_회귀계수.csv'))]),
    source=link('원자료 재채점과 표본 확인',quant_viewer),state='질문 2 · 행동의 측정')

pair_example = next(row for row in read_csv(QDIR / '17_생산성_완전관측쌍.csv') if row['pair_id']=='AX_M001')

add('matching','교육 결과','교육을 듣지 않은 팀도 보고 시간이 줄었습니다',
    '<p class="lead">교육 전 특성이 비슷한 참여팀과 미참여팀을 짝지었습니다. 그중 한 쌍의 업무기록을 예로 들어 계산했습니다.</p>'
    + '<table class="data-table large-table"><thead><tr><th>비교한 두 팀</th><th>교육 전</th><th>추적 시점</th><th>보고 한 건당 절약한 시간</th></tr></thead><tbody>'
    + ''.join(f'<tr><td>{role}</td><td>{float(pair_example[key+"_pre"]):.1f}분</td><td>{float(pair_example[key+"_post"]):.1f}분</td><td>{-float(pair_example[key+"_change"]):.1f}분</td></tr>' for role,key in [('교육 참여팀','treated'),('미참여 비교팀','control')])
    + '</tbody></table><p>이 두 팀은 모두 빨라졌습니다. 다른 쌍에서도 두 팀의 변화를 각각 구한 뒤 평균을 비교합니다.</p>'
    + '<p class="small">전체 30쌍 중 두 시점의 기록이 있는 쌍은 처리시간 25쌍, 행동 점수 27쌍입니다. 짝을 지은 뒤에도 교육 전 보고 시간에는 차이가 남았습니다.</p>',
    notes(resources=[('예로 든 두 팀의 시간 기록',ax('06_교육결과분석/04_완성자료/17_생산성_완전관측쌍.csv')),('교육 전 집단 차이 그래프',ax('06_교육결과분석/04_완성자료/21_균형.svg')),('균형 표',ax('06_교육결과분석/04_완성자료/07_공변량균형.csv')),('표본과 결측',ax('06_교육결과분석/04_완성자료/10_표본과결측.csv'))]),
    source=link('비교한 두 팀의 원자료',ax('06_교육결과분석/04_완성자료/17_생산성_완전관측쌍.csv')),state='보고 한 건에 쓴 시간')

add('did','교육 결과','참여팀의 건당 보고 시간이 12.21분 더 줄었습니다',
    '<div class="chart-layout">' + chart(QDIR/'23_생산성변화.svg','ax-productivity','두 시점의 기록이 있는 25쌍에서 참여팀과 비교팀의 건당 보고 시간 변화')
    + '<div class="stack"><h3>25쌍의 평균</h3>'
    + f'<p>참여팀은 건당 <strong>{abs(q["productivity"]["mean_change_treated"]):.2f}분</strong>, 비교팀은 <strong>{abs(q["productivity"]["mean_change_control"]):.2f}분</strong> 단축.</p>'
    + '<h3>오류도 줄었을까요?</h3><p>두 집단의 오류율 변화 차이는 −4.23%p. 추정 범위에 0이 들어가 품질이 좋아졌는지는 아직 판단하기 어렵습니다.</p>'
    + f'<p class="small">행동 점수는 참여자가 {q["behavior"]["estimate"]:.2f}점 더 상승(27쌍). 교육 전부터 남은 집단 차이도 함께 고려합니다.</p></div></div>'
    + actions(jump('다음 기수 개선안','joint-reading')),
    notes(resources=[('질문별 변화 결과와 표본',ax('06_교육결과분석/04_완성자료/08_질문별_변화차이.csv')),('가정 민감도',ax('06_교육결과분석/04_완성자료/15_가정민감도.csv'))]),
    source=link('DID는 같은 표본의 두 변화 비교',quant_viewer),state='질문 2·3 · 조건을 붙여 읽기')

add('rdd','교육 결과','선발선 바로 위와 아래를 비교하면 어떨까요?',
    '<div class="chart-layout">' + chart(XDIR/'08_결과/13_RDD기준점.svg','extension-rdd','지원자 800명을 다룬 심화 사례에서 교육 배정선 60점에서 두 집단의 결과를 비교한 그래프')
    + '<div class="stack"><p class="small">심화 사례 · 지원자 800명</p><p>지원 필요 점수가 60점 이상이면 교육을 받는 경우입니다. 경계 양옆에서 추정한 교육 후 점수를 읽습니다.</p>'
    + f'<p><strong>60점 주변에서 {rq["primary"]["estimate"]:.2f}점 차이</strong><br>48~72점에 있는 314명 기준</p>'
    + '<p class="small">범위를 52~68점으로 좁히면 추정 구간에 0이 들어갑니다. 어느 범위를 비교했는지 함께 보고합니다.</p>'
    + jump('본 강의 개선안으로','joint-reading') + '</div></div>',
    notes(resources=[('RDD 확장 읽는 법',ax('06_교육결과분석/06_확장사례/02_RDD800_기존실행본/00_AX에서_읽는법.md')),('보존한 RDD 결과',ax('06_교육결과분석/06_확장사례/02_RDD800_기존실행본/00_RDD만_읽을요약.json'))]),
    state='선택 확장 · 별도 자료')

emotion_example = next(row for row in kote_examples if row['document_id']=='SYN_EMO_02')

add('kote','교육 결과','도움이 됐다는 후기에도 걱정이 담깁니다',
    '<div class="grid two"><div class="surface stack"><p class="small">후기 예문</p><p class="quote compact">“' + escape(emotion_example['text']) + '”</p></div>'
    + '<div class="stack"><h3>KOTE가 표시한 감정 후보</h3><div class="emotion-scores">'
    + ''.join(f'<div class="emotion-row"><span>{escape(row["label"])}</span><b>{row["score"]:.3f}</b></div>' for row in emotion_example['top_three'])
    + '</div><p class="small">44개 감정에 각각 점수를 매깁니다. 이 예시의 표시 기준은 0.4점 이상입니다.</p></div></div>'
    + '<p>무엇을 지원할지는 원문에서 찾습니다. 이 응답자가 걱정한 것은 업무에서 연습할 시간입니다.</p>' + jump('본 강의 개선안으로','joint-reading'),
    notes(resources=[('텍스트 확장 읽는 법',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/00_AX에서_읽는법.md')),('보존한 실제 결과',text_viewer),('원저자 논문','https://aclanthology.org/2024.lrec-main.1499/')]),
    state='선택 확장 · 기존 실제 모형 결과')

topic_two = next(row for row in stm['topics'] if row['topic']==2)
representative = next(row for row in topic_docs if row['topic']=='2')
rep_sentence = next(line for line in representative['text'].split('. ') if '로그인' in line).rstrip('.') + '.'

add('stm-topics','교육 결과','후기 600건에서 반복되는 불편을 찾습니다',
    '<div class="grid two"><div class="stack"><p class="small">심화 사례 후기 600건 · STM 주제모형</p><h3>두 번째 주제를 구별해 준 단어</h3><p class="quote compact">' + escape(' · '.join(topic_two['frex_words'].split(' · ')[:4])) + '</p></div>'
    + '<div class="surface stack"><h3>대표 후기에서 찾은 한 문장</h3><p class="quote compact">“' + escape(rep_sentence) + '”</p></div></div>'
    + '<p>이 단어들과 후기를 읽고 주제에 <strong>‘접속과 자료 준비’</strong>라는 이름을 붙였습니다. 다음 수업 전에는 계정과 파일 접근을 먼저 점검해볼 수 있습니다.</p>',
    notes(resources=[('대표 원문과 모형 결과',text_viewer)]),
    state='선택 확장 · 별도 600문서')

add('stm-covariates','교육 결과','처음 쓰는 사람에게 어떤 안내를 더 줄까요?',
    '<div class="chart-layout">' + chart(TDIR/'07_실행결과/04_차트/02_STM_사전경험차이.svg','extension-stm','심화 사례 후기 600건. 교육 전 AI 경험에 따른 후기 주제 비중 차이')
    + '<div class="stack"><p class="small">심화 사례 후기 600건 · 직무와 근속 고려</p><p>AI 사용 경험이 없는 사람의 후기에서 <strong>기초·단계별 설명</strong>의 비중이 14.12%p 더 높았습니다.</p>'
    + '<p>경험이 있는 사람의 후기에서는 <strong>행동 관찰·피드백</strong> 비중이 10.16%p 더 높았습니다.</p>'
    + '<p class="small">다음 기수 제안 · 첫 사용자를 위한 시작 예시와, 경험자를 위한 피드백 사례를 각각 시험해 봅니다.</p></div></div>',
    notes(resources=[('기존 STM 수치',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/17_발표용핵심.json')),('STM 공식 방법 문서','https://www.jstatsoft.org/article/view/v091i02')]),
    state='선택 확장 · 공변량과 관련성')

office=next(x['top_words'] for x in content_words if x['content_level']=='office' and x['topic']=='1')
frontline=next(x['top_words'] for x in content_words if x['content_level']=='frontline' and x['topic']=='1')
text_examples = {row['document_id']:row for row in read_csv(TDIR / '02_가상교육후기.csv')}
def feedback_sentence(doc_id, role, words):
    excerpt = text_examples[doc_id]
    assert excerpt['role_pre'] == role
    return next(line for line in excerpt['text'].split('. ') if words in line).rstrip('.') + '.'

office_excerpt = feedback_sentence('SYN_TXT_0004','office','기획 보고서')
frontline_excerpt = feedback_sentence('SYN_TXT_0006','frontline','생산 현장의 품질')

add('stm-content','교육 결과','사무와 현장은 어떤 예시를 원했을까요?',
    '<div class="grid two"><div class="surface stack"><h3>사무 직무 후기</h3><p class="quote compact">“' + escape(office_excerpt) + '”</p><p class="small">후기 발췌</p></div>'
    + '<div class="surface stack"><h3>현장 직무 후기</h3><p class="quote compact">“' + escape(frontline_excerpt) + '”</p><p class="small">후기 발췌</p></div></div>'
    + '<p>같은 ‘현업 적용’ 주제도 쓰임새가 다릅니다. 다음 수업에서는 어느 사례를 같이 풀지 해당 팀에 물어봅니다.</p>'
    + jump('본 강의 개선안으로','joint-reading'),
    notes(resources=[('직무가 표시된 후기 원문',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/02_가상교육후기.csv')),('표현 차이의 원본 표',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/07_실행결과/02_STM/05_직무별표현_별도모형.csv'))]),
    state='선택 확장 · 직무별 후기')

add('joint-reading','교육 결과','오류 검토는 수업에서, 파일 권한은 현업에서',
    '<table class="data-table"><thead><tr><th>후기에 나온 말</th><th>누가 무엇을 바꿀까?</th></tr></thead><tbody>'
    + '<tr><td>“오류 검토는 더 연습해야겠습니다.”<br><span class="small">응답 6번에서 발췌</span></td><td>교육 담당자 · 원문 대조 후 빈칸·단위 예외를 판단하는 연습 추가</td></tr>'
    + '<tr><td>“다시 확인할 시간이 부족했습니다.”<br><span class="small">응답 4번에서 발췌</span></td><td>강사 · 답을 쓴 뒤 다시 확인할 시간을 수업 안에 배정</td></tr>'
    + '<tr><td>“권한과 표준 양식이 해결되지 않아 현업 적용이 걱정됩니다.”<br><span class="small">응답 12번</span></td><td>현업 책임자 · 팀이 쓸 파일 권한과 공통 양식을 미리 준비</td></tr>'
    + '</tbody></table><p>교육팀은 앞의 두 제안을 활동지 한 곳에 반영합니다. 각자 쓴 답을 원문과 대조할 시간을 넣습니다.</p>'
    + actions(prompt_button('개선안 작성 요청문','improve'),prompt_button('후기별 지원안 요청문','ax-profile'),action('후기 원문 열기',profile_viewer)),
    notes(resources=[('후기 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv')),('AX 후기 프로파일 분석값과 원문',profile_viewer)]),
    state='질문 4 · 개선안 제안')

add('report','보고·현업 적용','결과보고서에 올릴 두 가지 결정',
    '<div class="grid two"><div class="stack"><h3>AI에 건넬 자료</h3><p>앞에서 작성한 평가 메모, 요구분석·설계안, 운영 요약, 후기 원문과 계산표</p><p class="small">결과보고 요청문 발췌</p><p>“첫머리에 지금 바꿀 일, 그 판단을 뒷받침하는 수치, 추가 자료가 있어야 결정할 일을 적어 주세요.”</p></div>'
    + '<div class="surface stack"><h3>교육 책임자에게 올릴 제안</h3><p><strong>다음 기수</strong><br>오류 검토 연습 시간을 배정하고, 교육 전에 파일 권한을 확인합니다.</p>'
    + '<p><strong>과정 확대</strong><br>보고 시간은 건당 12.21분 더 줄었지만 품질 개선은 불확실합니다. 최종 오류율이 높아지거나 원본 확인 기록이 빠지면 확대를 보류합니다.</p></div></div>'
    + actions(prompt_button('결과보고 요청문','report'),action('결과보고서 열기',ax('07_결과보고/04_완성자료/02_최종결과보고서.html')),action('Word 내려받기',ax('07_결과보고/04_완성자료/03_최종결과보고서.docx'))),
    notes(resources=[('Markdown 보고서',ax('07_결과보고/04_완성자료/01_최종결과보고서.md'))]),
    state='팀장 교육 결과보고')

worksheet_scenes = read_json(S3 / '04_완성자료/03_교육자료_구성.json')['slides']
original_cue = next(scene['activity'] for scene in worksheet_scenes if scene['id'] == 'AX05')
revision_text = (S7 / '04_완성자료/05_차기활동지_개정예시.md').read_text(encoding='utf-8')
revised_cue, = (line for line in revision_text.splitlines() if line.startswith('먼저 3분 동안'))

add('take-home','보고·현업 적용','다음 기수에는 원문을 다시 볼 1분을 둡니다',
    f'<div class="grid two"><div class="stack"><h3>기존 활동지</h3><p class="quote compact">“{escape(original_cue)}”</p></div>'
    + f'<div class="surface stack"><h3>다음 기수 · 같은 4분</h3><p class="quote compact">“{escape(revised_cue)}”</p></div></div>'
    + '<p><strong>내 업무에 적용하기</strong>　다음 교육에서 AI에 맡길 초안 한 가지와 직접 대조할 자료 한 가지를 적어보세요. 예를 들면 반복 문의의 답변 초안과 실제 운영 공지입니다.</p>'
    + actions(action('개정 활동지 열기',ax('04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html')+'?edition=next#AX05'),prompt_button('활동지 수정 요청문','redesign'),action('전체 실습 자료',ax('00_강의안내/02_시연따라보기.html'))),
    notes(resources=[('개정 지시문과 근거 · 기록 예시',ax('07_결과보고/04_완성자료/05_차기활동지_개정예시.md'))]),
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
    'improve':('평가 결과에서 개선안 작성',S6/'03_AI요청문.md',3),
    'redesign':('최종보고서로 차기 활동지 개정',S7/'03_AI요청문.md',1),
    'report':('최종 결과보고 요청문',S7/'03_AI요청문.md',0),
}
prompts={}
for key,(title,path,index) in prompt_specs.items():
    blocks=text_blocks(path.read_text(encoding='utf-8'))
    assert len(blocks)>index, f'{path}: 요청문 {index+1} 누락'
    prompts[key]={'title':title,'text':blocks[index],'source':'../../'+path.relative_to(ROOT).as_posix()}

def resource(name,path=None):
    display_name = (file_name(path) or name) if path else name
    return {'name':display_name.replace('_가상', '_'),**({'href':path} if path else {})}

def items(stage,names):
    return [resource(name,ax(stage+'/02_준비자료/'+name)) for name in names]

research_inputs=items('01_교육동향조사',['01_ILO_생성형AI와일자리_원문발췌.txt','02_OECD_AI역량과훈련_원문발췌.txt','03_고용노동부_AI기초역량_보도자료.txt','05_출처카드.md','06_조사질문.md'])
analysis_inputs=items('02_교육요구분석',['01_가상리더팀_사전명부.csv','02_가상교육요구_요청.csv','03_가상니즈설문.csv','04_가상인터뷰.csv','05_가상팀업무_사전기록.csv','06_가상업무지표_정의.csv','07_교육동향_조사보고서.md','08_분석조건.md'])
design_inputs=items('03_교육과정설계',['01_교육요구분석_보고서.md','02_개입선정_검토표.md','03_교육설계조건.md','04_교수학습_참고자료.md','05_대표팀_업무자료.md'])
reaction_inputs=items('06_교육결과분석',['01_가상교육참여.csv','02_가상반응설문.csv','07_변수와분석기준.md'])+[resource('06_분석실행.py',ax('06_교육결과분석/06_분석실행.py'))]
quant_inputs=items('06_교육결과분석',['01_가상교육참여.csv','03_가상다면평가.csv','04_가상행동패널.csv','05_가상팀생산성패널.csv','06_사전명부_분석용.csv','07_변수와분석기준.md'])+[resource('06_분석실행.py',ax('06_교육결과분석/06_분석실행.py'))]
prompt_inputs={
    'redesign':{'groups':[{'label':'검토한 보고서·설계안·활동지 (개인 파일 또는 아래 예시)','items':[resource('최종보고서',ax('07_결과보고/04_완성자료/01_최종결과보고서.md')),resource('교육과정 설계안',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md')),resource('기존 활동지',ax('03_교육과정설계/04_완성자료/02_대표학습구간_활동지.md'))]}],'handoff':'개정한 지시문을 08_차기활동지_내개정안.md에 저장하세요. 다음 기수 자료를 만들 때 설계안과 함께 붙입니다.'},
    'hrbp':{'groups':[{'label':'교원그룹의 공개 발언과 사업계획','items':[resource('교원그룹 발언과 실행계획의 출처',source_cards),resource('교원그룹 뉴스룸 발표',kyowon_announcement)]}],'handoff':'누가 한 말인지 적고, 현업 담당자에게 물을 질문을 골라 요구분석에 가져가세요.'},
    'ax-profile':{'groups':[{'label':'후기 분석 결과와 현업 적용 자료','items':[resource('프로파일 요약 JSON',ax(profile_folder+'02_분석요약.json')),resource('후기별 모델 결과 CSV',ax(profile_folder+'03_후기별결과.csv')),resource('군집 코드를 실행해 저장한 문장별_군집.csv'),resource('내 운영일지'),resource('과정 설계안',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md'))]}],'handoff':'응답 ID로 원문을 찾아 읽으세요. 교육 담당자와 현업이 각각 무엇을 맡고 30일 뒤에 무엇을 볼지 개선안에 적습니다.'},
    'research':{'groups':[{'label':'첨부할 실제 공개자료와 조사 조건','items':research_inputs}],'handoff':'검토한 보고서를 01_교육동향조사_내결과.md로 저장하세요. 다음 요구분석 요청에 이 파일을 붙입니다.'},
    'codex':{'groups':[{'label':'먼저 원본·준비 명령·호출 위치 확인','items':[resource('05_직접실행하기.md',ax('01_교육동향조사/05_직접실행하기.md'))]},{'label':'Codex가 읽을 공개자료와 조건','items':research_inputs}],'handoff':'$literature-review를 실행한 뒤 읽은 출처와 만들어진 파일을 기록하세요.'},
    'needs-followup':{'groups':[{'label':'요구분석 결과를 작성한 대화','items':[resource('같은 대화에 후속 질문을 입력하고 후보별 선택 근거를 확인합니다.')]}],'handoff':'지원자가 가장 많이 고른 일과 격차가 큰 일을 살펴보고, 대표팀이 먼저 시험할 과제를 고르세요.'},
    'synthesis':{'groups':[{'label':'첨부할 파일 8개 · 07번 자리에는 직접 쓴 동향 보고서를 넣어도 됩니다','items':analysis_inputs}],'handoff':'인원과 시간을 원자료에서 확인하고, 개입선정 표를 포함한 보고서를 02_교육요구분석_내결과.md로 저장하세요.'},
    'intervention':{'groups':[{'label':'요구분석과 같은 입력 · 교육 밖의 조치를 함께 검토','items':analysis_inputs}],'handoff':'공통 양식과 자료 권한을 누가 준비할지, 언제 시험하고 누가 검토할지 적어 과정설계에 넘기세요.'},
    'design':{'groups':[{'label':'첨부할 파일 5개 · 01·02번은 두 내용이 담긴 내 요구분석 보고서로 대신할 수 있습니다','items':design_inputs}],'handoff':'4차시 12시간과 그중 30분의 설계를 03_교육과정설계_내결과.md로 저장하세요. 자료를 만들 때 9장 상세안을 붙입니다.'},
    'content':{'groups':[{'label':'내 설계 결과와 공통 제작 조건','items':[resource('03_교육과정설계_내결과.md'),*items('04_교육자료제작',['01_교육자료_구성.json','02_교육과정_설계안.md','03_대표팀_기초자료.csv','04_AX과제선정_빈활동지.md'])]}],'handoff':'PPTX와 HTML을 열어 아홉 장의 수치와 과제를 대조하세요. 활동지에 쓴 계획을 내려받습니다.'},
    'ops-build':{'groups':[{'label':'운영 화면을 만들 때 읽을 자료','items':[resource('직접 제작한 PPTX·HTML 또는 아래 완성 예시'),resource('대표 30분 강의자료',ax('04_교육자료제작/04_완성자료/01_AX과제선정_강의자료.pptx')),resource('개인 활동 화면',ax('04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html')),*items('05_교육운영',['01_운영안내_초안.md','02_운영검토목록.md','03_기존운영화면.html.txt','04_기존운영.js.txt','05_기존화면.css.txt'])]}],'handoff':'공지·질의응답·투표·퀴즈를 담은 페이지를 만드세요. 진행자와 참여자 화면을 따로 열어 질문과 답변이 양쪽에 뜨는지 살펴봅니다.'},
    'ops':{'groups':[{'label':'수정할 실제 운영 화면','items':[resource('01_교육운영페이지.html',ops_viewer)]}],'handoff':'고친 공지를 읽고 기존 버튼과 자료 링크를 눌러보세요. 게시했다면 공개 주소에서도 새 문장을 찾아봅니다.'},
    'ops-summary':{'groups':[{'label':'실제로 내보낸 기록과 요약 형식','items':[resource('현재 운영 화면에서 내려받은 JSON'),*items('05_교육운영',['06_운영기록_요약양식.md'])]}],'handoff':'운영 화면에서 받은 JSON을 붙이세요. 아직 답이 없는 질문을 골라 다음 공지를 씁니다.'},
    'reaction':{'groups':[{'label':'분석 자료 4개와 평가할 질문','items':reaction_inputs+[resource('직접 작성한 05_교육운영_내기록요약.md 또는 설계안의 평가 질문',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md'))]}],'handoff':'reaction 모드로 실행한 결과를 저장하세요. 자동으로 붙인 키워드가 원문에 맞는지 읽고 고칩니다.'},
    'quant':{'groups':[{'label':'행동·생산성 분석에 첨부할 파일 7개','items':quant_inputs}],'handoff':'quant 모드로 실행해 결과를 저장하세요. 교육 전 두 집단의 차이와 누락된 자료를 본 뒤 행동·시간·품질이 얼마나 달라졌는지 읽습니다.'},
    'improve':{'groups':[{'label':'계산한 결과와 내 해석 메모','items':[resource('내 평가 메모'),resource('01_평가요약.json',ax('06_교육결과분석/04_완성자료/01_평가요약.json')),resource('08_질문별_변화차이.csv',ax('06_교육결과분석/04_완성자료/08_질문별_변화차이.csv')),resource('검토한 교육설계와 실제 운영 기록')]}],'handoff':'개선안 한 가지를 고르고 그 근거가 된 결과와 해석 조건을 적으세요. 누가 맡고 언제 다시 확인할지도 보고서에 넣습니다.'},
    'report':{'groups':[{'label':'기본 자료 8개와 검토한 평가 메모','items':items('07_결과보고',['01_교육요구분석_보고서.md','02_교육과정_설계안.md','03_가상교육운영_요약.json','04_평가요약.json','05_개선안_작성기준.md','06_반응_원문검토초안.csv','07_후기프로파일_분석요약.json','08_후기별_모델결과.csv'])+[resource('내 평가 메모 또는 예시 결과해설',ax('06_교육결과분석/04_완성자료/02_질문별_결과해설.md'))]}],'handoff':'07_최종결과보고서_내결과.md로 저장하세요. Word 파일도 만들었다면 열어서 두 파일의 수치와 표를 비교합니다.'},
}
for key,info in prompt_inputs.items():
    prompts[key].update(info)
    prompts[key]['target'] = 'Codex 입력창' if key == 'codex' else ('ChatGPT Enterprise 대화' if key == 'research' else 'AI 대화 입력창')

# 같은 분석 코드와 입력을 쓰되, 시연을 반복할 때마다 개인 결과 폴더를 새로 만든다.
demo_dir = '08_실습산출물/05_AX시연'
reaction_command = f'python "{(S6 / "06_분석실행.py").relative_to(ROOT).as_posix()}" --mode reaction --no-plots --output-dir "$out"'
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
        resource('교육 후 설문 CSV',ax('06_교육결과분석/02_준비자료/02_가상반응설문.csv')),
        resource('군집 코드 실행 순서',profile_viewer+'#run-clusters'),
        resource('새 문장의 E5 임베딩 생성',profile_viewer+'#embed-text')]}],
    'handoff':'저장소를 작업 폴더로 열고 Python 파일을 실행합니다. 다운로드 실습은 설문 CSV·벡터 JSON과 코드를 같은 작업 폴더에 둡니다. 출력한 군집도.svg를 열고 문장별_군집.csv에서 대표 원문·응답 ID를 골라 다음 기수 개선안에 옮깁니다.',
}
for key, (title, target, command, stage, handoff) in command_specs.items():
    prompts[key] = {'title': title, 'target': target, 'text': command, 'kind': 'command',
                    'source': ax(f'{stage.name}/05_직접실행하기.md'), 'handoff': handoff}

assert len(slides)==35
assert [s['id'] for s in slides]==EXPECTED_SLIDE_IDS,'기존 35개 장면 ID·순서를 유지해야 합니다.'
for button in re.findall(r'data-(?:prompt|copy-key)="([^"]+)"',''.join(s['content'] for s in slides)):
    assert button in prompts,button


EXTENSION_IDS = ('rdd','kote','stm-topics','stm-covariates','stm-content')

def slide_html(s,index):
    route='extension' if s['id'] in EXTENSION_IDS else 'core'
    heading='h1' if index==0 else 'h2'
    title=escape(s['title']).replace('\n','<br>')
    inline=f'<details class="notes-inline"><summary>참고 자료</summary>{s["note"]}</details>'
    # 출처와 표본 등 해석에 필요한 정보만 하단에 둔다.
    display_state = s['id'] in {'opening','baseline','break','evaluation-cohorts','reaction',
                                'regression','did','rdd','kote','stm-topics','stm-covariates',
                                'stm-content','joint-reading'}
    state = f'<span class="state">{escape(s["state"])}</span>' if display_state and s['state'] else ''
    return f'''<section id="{s['id']}" class="slide {s['theme']}" data-route="{route}" data-section="{escape(s['section'])}" data-title="{escape(s['title'].replace(chr(10),' '),quote=True)}" aria-labelledby="{s['id']}-title">
<header><p class="eyebrow">{escape(s['eyebrow'])}</p><{heading} id="{s['id']}-title" tabindex="-1">{title}</{heading}></header>
<div class="content">{s['content']}</div>
<footer><div class="source">{s['source']}</div>{state}</footer>
{inline}<template class="notes">{s['note']}</template></section>'''

css=(HERE/'03_화면.css').read_text(encoding='utf-8')
js=(HERE/'04_화면.js').read_text(encoding='utf-8')
prompt_json=json.dumps(prompts,ensure_ascii=False).replace('<','\\u003c')
html='''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="2026년 12월 9일 교원그룹 인재개발팀 워크숍. 강사 한충석. 요구분석부터 교육 운영·평가까지 이어지는 150분 HRD AI 실무 시연"><title>01_시연슬라이드 | 교원그룹 인재개발팀 워크숍</title><link rel="stylesheet" href="../08_디자인/07_AstryxUI.css"><link rel="stylesheet" href="../08_디자인/01_교원테마.css"><style>'''+css+'''</style></head><body>
<a class="skip" href="#slides">강의 화면으로 건너뛰기</a><header class="toolbar"><span class="brand">HRD × AI</span><span id="section-name" class="toolbar-context">도입</span><a href="../../12_시연/00_강의안내/02_시연따라보기.html" target="_blank" rel="noopener">자료 모아보기</a></header>
<main id="slides" class="stage-wrap"><div class="deck">'''+''.join(slide_html(s,i) for i,s in enumerate(slides))+'''</div></main>
<nav class="controls" aria-label="강의 화면 이동"><button id="prev-btn" type="button">이전</button><span id="count" class="count" aria-live="off">1 / '''+str(len(slides)-len(EXTENSION_IDS))+'''</span><button id="next-btn" type="button" class="primary">다음</button><span id="route-tools" hidden><button id="route-btn" type="button">심화 사례</button></span><button id="toc-btn" type="button" aria-haspopup="dialog">목차</button><button id="notes-btn" type="button" aria-haspopup="dialog">참고 자료</button><button id="reading-btn" type="button" aria-pressed="false">읽기 보기</button><button id="fullscreen-btn" type="button">전체 화면</button></nav>
<div id="progress" class="progress" aria-hidden="true"></div><div id="announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div><div id="toast" class="toast" role="status"></div>
<dialog id="toc-dialog" aria-labelledby="toc-title"><div class="modal-head"><h2 id="toc-title">강의 목차</h2><button type="button" class="close" data-close>닫기</button></div><div class="modal-body"><p class="hint">방향키·Page Up/Down: 장면 이동. F 전체 화면 · N 참고 자료 · T 목차</p><div id="toc-list"></div></div></dialog>
<dialog id="notes-dialog" aria-labelledby="notes-title"><div class="modal-head"><h2 id="notes-title">참고 자료</h2><button type="button" class="close" data-close>닫기</button></div><div id="notes-body" class="modal-body"></div></dialog>
<dialog id="prompt-dialog" aria-labelledby="prompt-title"><div class="modal-head"><h2 id="prompt-title">전체 요청문</h2><button type="button" class="close" data-close>닫기</button></div><div class="modal-body"><div id="prompt-inputs" class="prompt-inputs"></div><p id="prompt-handoff" class="prompt-handoff"></p><p id="prompt-status" class="hint" role="status"></p><label class="sr-only" for="prompt-text">복사할 내용</label><textarea id="prompt-text" readonly spellcheck="false"></textarea></div><div class="modal-actions"><button id="copy-prompt" type="button">전체 복사</button><button id="select-prompt" type="button">전체 선택</button><a id="prompt-source" href="../../12_시연/00_강의안내/02_시연따라보기.html" target="_blank" rel="noopener">자료 원문 열기</a></div></dialog>
<script id="prompt-data" type="application/json">'''+prompt_json+'''</script><script src="../08_디자인/06_AstryxUI.js"></script><script>window.HRD_ASTRYX?.upgradeButtons([...document.querySelectorAll('button')]);</script><script>'''+js+'''</script></body></html>'''
manifest={'slide_count':len(slides),'slides':[{'id':s['id'],'section':s['section'],'title':s['title'].replace('\n',' '),'state':s['state']} for s in slides],'prompts':{k:{'characters':len(v['text']),'source':v['source']} for k,v in prompts.items() if k in prompt_specs},'commands':{k:{'target':v[1],'source':prompts[k]['source']} for k,v in command_specs.items()},'code_snippets':{'ax-cluster-python':{'source':prompts['ax-cluster-python']['source'],'sha256':hashlib.sha256(cluster_source.read_bytes()).hexdigest()}},'graphs':svg_sources,'html_bytes':len(html.encode('utf-8')),'static_assets_embedded':False,'runtime_assets_local':True,'validation_scope':'정적 소스 생성. 브라우저 관찰은 별도 검증 기록을 따릅니다.','browser_validation_record':None,'scenario_id':'SYN_AX_TEAM240_2027_V1','course_id':'SYN_AX_PRODUCTIVITY_2027_01','workshop_minutes':sum(int(row[2]) for row in agenda),'optional_extension_ids':list(EXTENSION_IDS),'prior_execution_scope':'RDD800·TEXT600은 보존한 별도 실행 결과이며 새 AX240과 결합하지 않음'}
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
        path.write_bytes(content.encode('utf-8'))
print(json.dumps({'slides':len(slides),'embedded_graphs':len(svg_sources),'embedded_prompts':len(prompt_specs),'embedded_commands':len(command_specs),'embedded_python':1,'html_bytes':len(html.encode('utf-8'))},ensure_ascii=False))
