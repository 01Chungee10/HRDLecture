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

def notes(*paragraphs, resources=()):
    output = '<ul class="notes-list">' + ''.join(f'<li>{p}</li>' for p in paragraphs) + '</ul>'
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
# 발표사용법의 장표별 진행표를 일반 보기와 읽기 보기의 발표자 메모에 표시한다.
cue_rows = re.findall(
    r"^\| \[([0-9]+)장\]\(01_시연슬라이드\.html#([a-z0-9-]+)\) \| (.+?) \| (.+?) \|$",
    (HERE / "00_발표사용법.md").read_text(encoding="utf-8"), re.M,
)
presenter_cues = {key: (speech, action) for _, key, speech, action in cue_rows}

def add(id, section, title, content, note, *, theme='', source='', state='강의 구성', eyebrow=None):
    speech, demonstration = presenter_cues[id]
    note = (f'<p><strong>현장에서 할 말</strong>　{escape(speech)}</p>'
            f'<p><strong>화면에서 할 일</strong>　{escape(demonstration)}</p>' + note)
    slides.append(dict(id=id, section=section, title=title, content=content, note=note, theme=theme, source=source, state=state, eyebrow=eyebrow or section))

EXPECTED_SLIDE_IDS = ['opening', 'instructor', 'today', 'one-case', 'baseline', 'research-question', 'source-cards', 'codex-skill', 'combine-inputs', 'needs-signals', 'evidence-chain', 'intervention-choice', 'alignment', 'scaffolding', 'transfer', 'content-demo', 'break', 'operations-entry', 'tool-roles', 'live-edit', 'live-interaction', 'operations-handoff', 'evaluation-cohorts', 'reaction', 'regression', 'matching', 'did', 'rdd', 'kote', 'stm-topics', 'stm-covariates', 'stm-content', 'joint-reading', 'report', 'take-home']

add('opening', '도입', '인재개발 업무에서 AI 쓰기',
    '<div class="case-opening"><p class="opening-brief">팀장 AI 교육을 의뢰받았습니다.<br>어떤 일부터 연습시키면 좋을까요?</p>'
    '<p class="opening-role">운영지원팀의 월간 보고 20건을 담은 실습용 업무기록을 읽고, 어느 일부터 AI로 시험할지 정합니다.</p>'
    '<p class="opening-end">교육 담당자가 설문을 읽고, 공지를 고치고, 다음 기수 수업을 준비하는 과정을 시연합니다.</p></div>',
    notes('특강의 주제는 교육 담당자의 AI 활용이다. AI에 설문을 정리시키고도 교육으로 다룰 일을 고르는 판단은 담당자에게 남는다. 오늘은 우선순위를 정하는 장면과 운영 질문을 다시 쓰는 장면에서 잠시 멈춰 청중의 결정을 듣는다.',
          '월간 보고 기록과 교육 전후 조사에는 실습용 데이터를 쓴다. 다음 장에서 읽을 경영진 발언과 실행계획은 교원그룹의 공개 발표다.',resources=[('150분 운영안',ax('00_강의안내/01_진행안내.md'))]),
    theme='cover', eyebrow='교원그룹 인재개발팀 워크숍', source='2026년 12월 9일 (수) 15:00–17:30　·　강사 한충석', state='')

add('instructor', '도입', '강사 한충석',
    '<div class="instructor-layout"><img class="instructor-portrait" src="../09_강사소개/01_프로필.jpg" width="953" height="1280" alt="한충석 강사">'
    '<div class="instructor-summary"><p class="instructor-focus">교육 기획과 조직문화, People Analytics</p>'
    '<p>한국인사관리협회 강의에서는 보고서를 직접 편집했습니다. 오늘은 그보다 앞선 일, 교육 의뢰를 받고 설문과 인터뷰를 읽는 데서 시작합니다.</p>'
    '<p class="instructor-education">서울대학교 산업인력개발학과 석사, 동 대학원 박사과정</p>'
    '<p class="small">발표　HR after AI, PA | AI Connect<br>기고　월간HRD, 월간 인사관리　　발표 소개　HR Insight</p>'
    +actions(link('강사 소개와 활동 이력','../09_강사소개/00_강사소개와출처.md','action secondary'),link('공개 프로젝트','https://github.com/01chungee10?tab=repositories','instructor-github'))+'</div></div>',
    notes('강사의 전문 분야는 HRD, 조직문화, People Analytics다. 서울대학교 산업인력개발학과 석사, 동 대학원 박사과정 재학 중이며 현대제철에서 근무한다. 2026년 한국인사관리협회 강의, HR after AI(7월 1일) 발표·패널, PA ｜ AI Connect(11월 6일) 발표 이력이 있다.', '직접 쓴 글은 월간HRD 2026년 10월호 HRD REVIEW 「우리는 왜 AI를 쓰고 있는가」(132–133쪽)와 월간 인사관리 2026년 10월호 「AI 에이전트 위임, HR 조직설계자로」(66–69쪽)다. HR Insight 2026년 12월호 「HR, AI로 새로운 가치를 만들어가다!」는 윤은선 기자가 발표를 소개한 기사다.', resources=[('강사 소개와 활동 근거','../09_강사소개/00_강사소개와출처.md'),('HR after AI 2026','https://hrai.edaily.co.kr/'),('PA | AI Connect 2026','https://www.offpiste.ai/paai2026'),('HR Insight 발표 소개 기사','https://www.hrinsight.co.kr/view/view.asp?bi_pidx=39731&in_cate=115')]),
    theme='instructor',eyebrow='강사 소개',source=link('한충석 · 현대제철 재직','https://01chungee10.github.io/hcs-profile/'),state='연구 · 강의 · 실무')


agenda=[('15:00','도입','10','팀장 교육 의뢰'),('15:10','동향·요구분석','35','팀이 겪는 문제 찾기'),('15:45','개입·과정설계','20','목표·연습·확인 방법'),('16:05','교육자료','10','강의 화면과 활동지 제작'),('16:15','휴식','10','16:25 재개'),('16:25','교육 운영','35','공지·질문·투표·퀴즈'),('17:00','교육 결과','25','질문별 결과와 개선안'),('17:25','보고·현업 적용','5','보고서로 활동지 고치기')]
assert sum(int(row[2]) for row in agenda)==150
add('today','도입','오늘 시연할 인재개발 업무',
    '<ol class="workshop-plan">'
    '<li><time>15:00–16:15</time><div><h3>교육 요청을 받고 과정 짜기</h3><p>설문·인터뷰·업무기록을 읽고 첫 과제를 골라 활동지를 만듭니다.</p></div></li>'
    '<li><time>16:25–17:00</time><div><h3>공지 수정하고 질문에 답하기</h3><p>참가자와 진행자 화면을 오가며 질문을 받고, 반복될 문의는 공지에 넣습니다.</p></div></li>'
    '<li><time>17:00–17:30</time><div><h3>후기를 읽고 다음 수업 고치기</h3><p>후기와 업무기록을 검토해 어떤 연습에 시간을 더 줄지 정합니다.</p></div></li></ol>',
    notes('15:00~15:10 도입, 15:10~15:30 동향 조사, 15:30~15:45 요구분석, 15:45~16:05 설계, 16:05~16:15 제작 순서다. 16:25부터 35분은 운영 시연이다. 17:00~17:25 평가와 17:25~17:30 보고로 마친다.',
          '누가 무엇을 만드는지 먼저 짚는다. 오늘 특강은 강사가 시연하고 교육 담당자가 결정하는 150분이다. 사례 속 팀장 과정은 12시간이며 그중 30분에 쓸 수업 자료를 제작한다.',resources=[('세부 시간표',ax('00_강의안내/01_진행안내.md'))]),
    source='16:15–16:25 휴식',state='워크숍 진행 순서')

add('one-case', '도입', '팀장 AI 교육 의뢰가 들어왔습니다',
    '<div class="stack"><p class="small">교육 의뢰서 예시 · 운영지원 부서장</p>'
    '<p class="quote">“새 도구 사용법보다 어떤 업무에 적용할지 판단이 어렵습니다.”</p></div>'
    '<div class="grid split-even"><section class="step"><h3>월간 보고서가 나오기까지</h3><p>부서별 실적 파일을 모아 수치와 단위를 맞춥니다. 그 표로 초안을 쓰고 원본과 대조합니다. 지난달에는 보고서 20건에 44시간이 들었습니다.</p></section>'
    '<section class="step"><h3>의뢰를 받은 인재개발팀</h3><p>취합·초안·검토 중 어떤 일을 먼저 가르칠지 정해야 합니다. 교육을 마친 팀장은 고른 일을 다음 보고 주기에 4주간 시험합니다.</p></section></div>',
    notes('교육 의뢰서 예시의 ‘현장에서 겪는 문제’를 인용했다(요청 번호 AX_R05). 보고에 걸린 시간은 운영지원팀 업무기록 예시에서 가져왔다(팀 번호 AX_T001).',
          '오늘 워크숍은 HRD 담당자의 150분 시연이고, 사례 속 팀장 교육은 4차시 12시간이다. 뒤에서 그중 30분짜리 실습을 활동지로 만든다.',
          resources=[('부서 교육 요청 8건',ax('02_교육요구분석/02_준비자료/02_가상교육요구_요청.csv')),('대표팀의 월간 보고 기록',ax('03_교육과정설계/02_준비자료/05_대표팀_업무자료.md')),('공통 사례와 조건',ax('00_강의안내/06_시나리오기준.json'))]),
    state='운영지원팀')

add('baseline', '동향·요구분석', '담당자가 먼저 확인할 세 가지',
    '<table class="data-table large-table"><thead><tr><th>교육 담당자의 질문</th><th>답을 찾을 자료</th></tr></thead><tbody>'
    '<tr><td>회사가 AI로 바꾸려는 일은?</td><td>교원그룹의 공개 발표에서 어떤 업무를 바꾸려는지 확인합니다.</td></tr>'
    '<tr><td>팀장이 어디서 시간을 쓰나?</td><td>교육 요청 8건, 인터뷰 8건을 읽고 설문 응답 120명과 대조합니다.</td></tr>'
    '<tr><td>다음 보고 때 바로 시험할 수 있나?</td><td>대표팀의 작업별 소요시간과 쓸 수 있는 자료를 확인합니다.</td></tr></tbody></table>'
    +actions(action('사전 자료 구성 보기',ax('02_교육요구분석/02_준비자료/08_분석조건.md'))),
    notes('월간 보고 사례의 교육 전 기준일은 2027년 7월 27일이다. 다음 장에서는 교원그룹의 공개 발표부터 연다.',
          '명부에는 팀장 240명과 각 팀이 담겨 있다. 설문은 120명이 답해 미응답자 120명의 선호는 알 수 없다. 사전 업무기록 1,440행은 240팀의 후보 세 개를 두 시점에 기록한 것이다. 같은 팀·시점의 보고 건수와 최종 오류는 한 번만 센다.',
          resources=[('사전 CSV와 집계 기준',ax('02_교육요구분석/02_준비자료/08_분석조건.md'))]),
    state='사전 자료 기준일 2027.07.27',source=link('사전명부와 설문 집계 기준',ax('02_교육요구분석/02_준비자료/08_분석조건.md')))

add('research-question', '동향·요구분석', '교원그룹은 AI를 어디에 쓰려 하나',
    '<div class="grid split-even"><section class="step"><h3>장평순 회장의 교육사업 구상</h3><p>구몬·빨간펜의 학습데이터와 AI를 활용해 회원별 학습관리와 상담을 더 정교하게 하려 합니다.</p></section>'
    '<section class="step"><h3>그룹의 실행계획</h3><p>각 조직에서 AI로 개선할 과제를 찾고, 시험을 거친 사례를 다른 조직에 확산할 계획입니다.</p></section></div>'
    '<div class="callout"><p class="small">ChatGPT Enterprise에 출처 카드 등 5개 파일 첨부 · 요청문 발췌</p>'
    '<p>“끝에는 질문 한 개와 다음 요구분석에 쓸 사전 자료를 적어 주세요.”</p></div>'
    +actions(prompt_button('동향 조사 요청문','research',False),action('완성한 동향 보고서',ax('01_교육동향조사/04_완성자료/01_교육동향_조사보고서.md'))),
    notes('교원그룹 뉴스룸 2026년 10월 8일 발표를 열고 장 회장의 교육사업 구상과 그룹의 AI TF·AI 챔피언 계획을 각각 확인한다.',
          '첨부할 다섯 파일은 ILO·OECD 발췌문, 고용노동부 보도자료, 출처 카드, 조사 질문이다. 2026년 OECD 자료 두 건은 공식 초록까지 확인했다. 화면의 인용문은 요청문에서 가져온 한 문장이다.',
          resources=[('원문·초록과 출처 카드',source_cards),('단계별 직접 실행',ax('01_교육동향조사/05_직접실행하기.md'))]),
    source=link('교원그룹 뉴스룸, 2026.10.08',kyowon_announcement),state='교원그룹 공개 자료')

add('source-cards', '동향·요구분석', '경영진 발표를 읽고 현업에 물을 것',
    '<div class="grid two"><section class="step"><h3>회원 상담에서 물을 질문</h3><p>“최근 상담 한 건을 함께 볼까요? 회원 자료를 찾는 데 얼마나 걸렸고, 어떤 안내를 다시 해야 했나요?”</p><p class="small">교육사업 책임자에게 물을 면담 예시</p></section>'
    '<section class="step"><h3>운영지원팀 사례에서 물을 질문</h3><p>“취합에 오래 걸리는 이유는 자료를 다루는 방법, 부서별 양식 차이, 접근 승인 중 어디에 있습니까?”</p><p class="small">교육동향 조사보고서의 면담 질문</p></section></div>'
    '<p class="callout">운영지원팀 사례에서는 취합이 오래 걸린 구간을 짚어 봅니다. 다음 장에서 팀장 인터뷰와 업무기록으로 그 답을 찾아봅니다.</p>'
    +actions(prompt_button('면담 질문 좁히기','hrbp'),action('교원그룹 발표 원문',kyowon_announcement)),
    notes('왼쪽은 실제 상담 부서에 제안할 면담 질문이며 상담 준비시간과 정정·재안내 건수는 아직 수집하지 않았다. 오른쪽은 교육동향 조사보고서 1절의 질문 원문이다. 월간 보고 사례에는 시행해 볼 업무를 고르는 그룹의 접근을 적용했다.',
          '보고서를 내려받아 02 교육요구분석에 첨부한다. 직접 작성한 보고서가 있으면 제공 사본 대신 그 파일을 쓴다.',
          resources=[('교원그룹 발언과 적용 범위',source_cards),('동향 보고서에서 면담 질문 읽기',ax('01_교육동향조사/04_완성자료/01_교육동향_조사보고서.md'))]),
    source=link('동향 보고서 1·3절',ax('01_교육동향조사/04_완성자료/01_교육동향_조사보고서.md')),state='강사의 면담 질문 예시')

add('codex-skill', '동향·요구분석', 'AI가 인용한 연구를 원문과 대조합니다',
    '<div class="grid split-even"><section class="step"><h3>ILO 연구가 측정한 것</h3><p>직업을 개별 과업으로 나눠, 생성형 AI가 그 일에 얼마나 영향을 줄 수 있는지 추정했습니다.</p></section>'
    '<section class="step"><h3>우리 보고서에 쓸 수 있는 것</h3><p>월간 보고도 취합·초안·검토로 나눠 살펴봅니다. 이 팀에서 몇 시간이 줄지는 직접 시험한 뒤에 씁니다.</p></section></div>'
    '<p class="small">강사 시연에서는 미리 실행한 Codex 문헌 검토 결과를 열어 ILO 발췌문과 맞춰 봅니다.</p>'
    +actions(action('두 문헌 검토 결과',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/01_두출처검토_실제결과.md')),
             prompt_button('Codex 조사 요청문','codex'),
             '<button type="button" class="action secondary" data-copy-key="invoke-skill">스킬 호출어 복사</button>',
             action('실행 방법',ax('01_교육동향조사/05_직접실행하기.md'))),
    notes('ILO 2025 Working Paper 140은 직업별 생성형 AI 노출을 과업 정보로 추정했다. 우리 팀의 작업시간이나 교육 효과는 별도로 측정해야 한다. OECD 2025 자료는 일부 국가의 AI 훈련 과정 공급을 조사했다.',
          '코드는 질문이 있을 때 연다. 공개 K-Dense literature-review v1.11(MIT) 파일 13개와 LICENSE를 프로젝트에 준비한다. 터미널을 열어 Codex를 시작하고 Codex 입력창에 $literature-review를 입력한다. 사전 실행은 2026년 12월 1일의 두 문헌과 발췌 범위에 한한다.',
          resources=[('ILO 원문 발췌',ax('01_교육동향조사/02_준비자료/01_ILO_생성형AI와일자리_원문발췌.txt')),('원본·설치·호출 안내',ax('01_교육동향조사/05_직접실행하기.md')),('기존 실행 기록의 범위',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/00_기록읽기.md'))]),
    source=link('ILO 연구와 열람 기록',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/01_두출처검토_실제결과.md')),state='강사의 사전 실행 사례')

add('combine-inputs', '동향·요구분석', '취합은 최신 파일을 찾는 일부터 막혔습니다',
    '<p>팀장 인터뷰 예시 두 건에서 자료 취합이 막히는 대목을 읽습니다.</p>'
    '<div class="grid split-even"><section class="step"><h3>최신 파일 찾기</h3><p>“자료 취합을 시작하기 전에 어떤 파일이 최신인지부터 확인합니다.”</p></section>'
    '<section class="step"><h3>승인된 파일 열기</h3><p>“도구 사용은 배울 수 있지만 승인된 자료에 접근하지 못하면 현업에서 시험하기 어렵습니다.”</p></section></div>'
    '<p class="callout">AI에 인터뷰와 사전자료를 주고, 문제를 정리할 때 해당 인터뷰 번호를 붙여 달라고 합니다. 담당자는 원문을 열어 최신본과 접근권한을 누가 해결할지 확인합니다.</p>'
    +actions(prompt_button('요구분석 요청문','synthesis',False)),
    notes('최신 파일 문제는 인터뷰 1번(AX_I01), 자료 접근 문제는 인터뷰 4번(AX_I04)에서 읽는다. 공통 양식과 접근권한에 관한 부서 요청도 확인한다(요청 번호 AX_R01·AX_R04).',
          '파일 첨부 목록에서 7번 동향 보고서를 확인한다. 요청에서 응답 ID와 근거 문장을 연결한 뒤 누가 무엇을 준비해야 하는지 제안하도록 한다.',
          resources=[('팀장 인터뷰',ax('02_교육요구분석/02_준비자료/04_가상인터뷰.csv')),('요구분석 진행 안내',ax('02_교육요구분석/01_진행안내.md')),('완성 보고서',needs_source)]),
    source=link('팀장 인터뷰 원문',ax('02_교육요구분석/02_준비자료/04_가상인터뷰.csv')),state='팀장 인터뷰')

add('needs-signals', '동향·요구분석', '설문에서 가장 많이 고른 일은 자료 취합',
    '<table class="data-table large-table"><thead><tr><th>설문에서 고른 작업</th><th class="numeric">먼저 개선하고 싶다</th><th class="numeric">중요도와 현재 수준의 차이</th></tr></thead><tbody>'
    +''.join(f'<tr><td>{name}</td><td class="numeric">{needs[code]["n"]}명</td><td class="numeric">{needs[code]["gap"]:.2f}점</td></tr>' for code,name in [('C1','자료 취합'),('C2','보고 초안'),('C3','검토 지원')])
    +'</tbody></table><p class="small">명부 240명 중 120명이 한 작업씩 선택. 점수 차이는 그 작업을 고른 사람들의 자기평가 평균입니다.</p>'
    '<p class="callout">취합을 고른 사람이 가장 많았습니다. 초안을 고른 사람은 스스로 매긴 중요도와 현재 수준의 차이가 가장 컸습니다. 첫 시험은 팀의 업무기록까지 보고 정합니다.</p>'
    +actions(prompt_button('두 후보 비교 요청문','needs-followup')),
    notes('취합을 고른 62명의 격차 평균은 1.05점이고 초안을 고른 36명의 평균은 1.44점이다. 비교집단의 분모가 다르며 개인의 수행을 직접 평가한 값은 아니다. 응답하지 않은 120명까지 선호가 같다고 가정하지 않는다.',
          '응답자가 고른 장벽은 검토 기준 28명, 공통 양식과 접근권한 각 27명, 시간 24명, 기초 역량 14명이다. 이 질문은 한 사람당 한 항목을 골랐다.',
          resources=[('설문 집계와 해석',needs_source),('설문 원본',ax('02_교육요구분석/02_준비자료/03_가상니즈설문.csv'))]),
    source=link('교육 요구조사 응답 120명',needs_source),state='교육 요구조사')

add('evidence-chain', '동향·요구분석', '월간 보고 20건, 자료 취합에만 24시간',
    '<p>운영지원팀의 업무기록 예시입니다. 44시간 중 24시간이 취합에 들었고, 시험에 쓸 자료도 세 후보 중 가장 잘 갖춰져 있습니다.</p>'
    '<table class="data-table large-table"><thead><tr><th>작업</th><th class="numeric">한 달 소요시간</th><th class="numeric">자료 준비도</th><th class="numeric">실행 가능성</th></tr></thead><tbody>'
    '<tr><td><strong>자료 취합</strong></td><td class="numeric"><strong>24시간</strong></td><td class="numeric">4/5</td><td class="numeric">4/5</td></tr>'
    '<tr><td>보고 초안</td><td class="numeric">12시간</td><td class="numeric">3/5</td><td class="numeric">4/5</td></tr>'
    '<tr><td>검토 지원</td><td class="numeric">8시간</td><td class="numeric">2/5</td><td class="numeric">3/5</td></tr></tbody></table>'
    '<p class="callout">다음 보고 주기에는 취합부터 시험합니다. AI가 옮긴 실적값과 단위를 담당자가 원본과 대조하고, 빠진 칸은 표시합니다.</p>',
    notes('운영지원팀의 교육 전(7월 27일) 기록에서 세 작업을 펼친다. 원자료에서 팀 번호 AX_T001과 시점 PRE2로 찾는다. 월간 보고 총 44시간에는 재작업 6시간이 들어 있다. 최종본 20건 중 오류가 남은 보고서는 4건이다.',
          '취합을 고르는 판단에는 대표팀의 작업량·자료 준비·실행 가능성과 설문을 함께 쓴다. 검토 지원은 업무 담당자와 오류 기준과 최종검토 책임을 먼저 합의한다.',
          resources=[('대표팀 업무자료',ax('03_교육과정설계/02_준비자료/05_대표팀_업무자료.md')),('교육과 현업 지원의 선택',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))]),
    source=link('운영지원팀의 사전 업무기록',ax('03_교육과정설계/02_준비자료/05_대표팀_업무자료.md')),state='대표팀 과제 선정')

add('intervention-choice', '개입·과정설계', '수업에서 연습할 일, 부서에 부탁할 일',
    '<div class="grid split-even"><section class="step"><h3>팀장이 수업에서 연습할 일</h3><p>AI가 한 표에 묶은 실적값·단위·원본 위치를 확인합니다. 같은 항목에 값이 두 개라면 기준 파일을 열고, 빈칸에는 ‘확인 필요’를 적습니다.</p></section>'
    '<section class="step"><h3>현업이 시험 전에 준비할 일</h3><p>업무 담당자가 기준으로 삼을 원본과 공통 양식을 정합니다. 자료 책임자는 파일 사용을 승인하고, 업무 책임자는 최종 검토자를 정합니다.</p></section></div>'
    '<p class="callout">교육 담당자는 두 가지를 검토표에 남깁니다. 수업에는 원본 대조 연습을 넣고, 파일 권한과 공통 양식은 현업에 요청합니다.</p>'
    +actions(prompt_button('교육과 현업 역할 나누기','intervention'),action('개입선정표 열기',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))),
    notes('요구분석 보고서와 개입선정표를 구분해 보여준다. 보고서는 왜 취합을 골랐는지, 검토표는 해당 작업을 시험하려면 누가 무엇을 준비해야 하는지 적은 파일이다.',
          '현업에서 자료 접근과 승인 문제를 풀고도 업무에 어려움이 남는다면 해당 행동을 추가로 연습한다. 다음 장에서는 수강생이 내놓을 결과물과 그 내용으로 목표 달성을 확인하는 방법을 보여준다.',
          resources=[('교육과 현업 지원의 역할 분담',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))]),
    state='과정 설계에 넘길 역할 분담')

add('alignment','개입·과정설계','팀장은 선택 이유를 어떻게 설명할까',
    '<p class="lead">활동지에서 시험할 업무, 고른 근거, 착수 전에 확인할 일을 읽습니다.</p><div class="surface stack"><p class="mini-label">운영지원팀장의 활동지 답안 예시</p><p class="quote compact">“지난달엔 취합에만 24시간이 들었습니다. 다음 달엔 취합부터 해 보겠습니다. 먼저 어느 파일을 기준으로 쓸지 담당자와 정하겠습니다.”</p></div><p>24시간은 업무기록에서 확인하고, 기준 파일은 시험을 시작하기 전에 정합니다.</p>'+actions(prompt_button('이 활동을 설계한 요청문','design'),action('4차시 과정 설계안',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md'))),
    notes('팀장 과정은 차시당 180분씩 4차시다. 휴식은 별도다. 교육 요구 네 가지에 각각 학습목표를 붙였다.', '과제 선택을 다룬 첫 번째 목표와 활동, 평가를 한 행에서 읽어 본다. 과제를 고르는 능력은 후보를 어떻게 비교했고 왜 골랐는지 쓴 활동지에서 확인할 수 있다.', '목표·활동·평가를 맞추는 방식은 Biggs의 정렬 개념을 참고했다. 출처와 읽은 범위는 참고자료에 있다.', resources=[('교수학습 참고자료와 확인 범위',ax('03_교육과정설계/02_준비자료/04_교수학습_참고자료.md'))]),
    state='교육과정 설계 예시')

add('scaffolding','개입·과정설계','보고 초안에서 원문과 맞춰 볼 것',
    '<p>이번에는 팀장 역할로 <strong>보고 초안</strong>을 검토합니다. 활동지의 두 번째 칸에 한 문장을 써 보세요.</p><div class="surface stack"><p class="mini-label">팀장용 활동지 · 5번째 장면</p><h3>2. 사람이 확인할 내용</h3><p style="border-bottom:1px solid currentColor;height:1.3em" aria-label="수강생이 작성할 빈칸"></p></div><details><summary>작성한 뒤 활동지의 예시 답안 열기</summary><p>“초안에 쓴 수치와 증감 이유를 원문에서 각각 확인합니다.”</p></details>'+actions(action('팀장용 활동지 · 5번째 장면',ax('04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html')+'#AX05')),
    notes('자료 취합 예시와 보고 초안 예시는 같은 표 양식을 쓴다. 계산값을 미리 제공해 학습자가 후보 선택과 계획에 시간을 쓸 수 있게 했다.', '처음 해보는 사람에게는 선택 이유의 첫 문장과 일부 채운 표를 준다. 익숙한 사람에게는 다른 후보나 예외 파일을 하나 더 검토하게 한다.', '개별 작성 뒤에 예시를 열어 다섯 기준에 비춰 한 군데를 고친다.', resources=[('대표 활동지',ax('03_교육과정설계/04_완성자료/02_대표학습구간_활동지.md'))]),
    state='초보자의 시작과 독립 작성 지원')

add('transfer','개입·과정설계','4주 뒤, 자료 취합을 계속 맡겨도 될까요?',
    '<p>사례 속 팀장은 지난달과 같은 월간 보고 20건을 대상으로 시험합니다. 준비와 연습에 쓴 시간은 따로 적습니다.</p><table class="data-table large-table"><thead><tr><th>비교할 항목</th><th>지난달 실적</th><th>4주 뒤 기록할 값</th></tr></thead><tbody><tr><td>보고서 한 건을 끝내는 시간</td><td>132분 (총 44시간 ÷ 20건)</td><td>_____분 / 건</td></tr><tr><td>최종본에 오류가 남은 보고서</td><td>4건 / 20건</td><td>_____건 / 20건</td></tr></tbody></table><p>예를 들어 시간이 줄어도 오류가 늘었다면, 어느 단계에서 틀렸는지 찾아 시험 방법을 고칩니다.</p>',
    notes('대표팀의 다음 월간 보고 20건을 시험 대상으로 잡는다. 자료 담당자와 최종 검토자를 정하고, 공통 양식과 이용 권한을 받아 둔다. 관리자가 볼 날짜도 이때 잡는다.', '준비·연습에 쓴 시간과 보고서 처리시간을 나눠 기록한다. 같은 건수의 보고서에서 최종 오류까지 세어야 시간과 품질을 함께 비교할 수 있다.', resources=[('현업 지원과 점검 조건',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))]),
    state='담당·자료·기간·확인 방법')

add('content-demo','교육자료','같은 연습을 강사용 PPT와 활동지로 만들기',
    '<p>설계안을 AI에 주고 요청합니다. “2차시의 30분 수업을 강사용 PPT와 팀장이 직접 쓸 활동지로 만들어 주세요.”</p><div class="grid two"><div class="surface stack"><p class="mini-label">강사용 예시 PPT · 9장 중 5장</p><h3>화면에 띄울 질문</h3><p>보고 초안에서 어떤 수치와 설명을 원문과 대조해야 할까요?</p></div><div class="surface stack"><p class="mini-label">팀장용 HTML 활동지 · 9개 장면 중 5번째</p><h3>팀장이 쓸 답</h3><p>‘사람이 확인할 내용’에 검토 기준을 쓰고, 예시를 열어 내 답을 보완합니다.</p></div></div>'+actions(action('예시 수업 · 강사용 PPT 9장',ax('04_교육자료제작/04_완성자료/01_AX과제선정_강의자료.pptx')),action('예시 수업 · 팀장용 활동지',ax('04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html')),prompt_button('두 자료를 만든 요청문','content')),
    notes('2차시에서 고른 30분을 9장으로 펼쳤다. 장면별 시간은 2·3·3·4·4·3·5·4·2분이다.', '설계안과 공통 구성 JSON을 요청에 넣고, 만들어진 PPTX와 HTML을 각각 연다. 같은 장면에 같은 수치·과제가 들어갔는지 살핀다.', '보고 초안 활동지의 빈칸을 작성한 뒤 확인 예시를 열어 비교하고 실행계획을 내려받는다.', resources=[('공통 9장 구성',ax('03_교육과정설계/04_완성자료/03_교육자료_구성.json'))]),
    state='PPTX·HTML 제작 결과')

add('break','휴식','10분 쉬고 16시 25분에 다시 만납니다',
    '<p class="lead">돌아오면 팀장 교육 공지를 참가자 화면에서 열겠습니다.<br>방금 만든 활동지를 그 공지만 보고 찾을 수 있을까요?</p>',
    notes('휴식은 16:15~16:25다. 재개 전 진행자와 참여자가 같은 방에 들어왔는지 각 화면에서 확인한다.'),
    theme='navy',state='16:15–16:25')

add('operations-entry','교육 운영','교육 공지를 보고 활동지를 찾아봅니다',
    '<p>참가자 화면에서 <strong>참여 안내 → 운영공지</strong>를 읽고, <strong>학습자료</strong>에서 2차시에 쓸 활동지를 찾습니다.</p><div class="grid two"><div class="surface stack"><p class="mini-label">브라우저에서 작성</p><h3>HTML 활동지</h3><p>「02_팀장과제선정_활동지」를 열면 월간 보고 사례와 입력 칸이 나옵니다.</p></div><div class="surface stack"><p class="mini-label">파일에 작성</p><h3>빈 활동지</h3><p>「04_팀장과제선정_빈활동지」는 내려받아 직접 작성하는 양식입니다.</p></div></div>'+actions(action('팀장이 받는 교육 공지 열기',ops_viewer),prompt_button('운영 페이지를 만든 요청문','ops-build')),
    notes('공지에서 과정명, 4차시 제목, PPTX와 HTML 링크를 설계안과 맞춰 본다.', '질문을 하나 쓰고 투표와 퀴즈에 응답한다. 개인 활동지는 HTML에서 내려받고, 시연방의 질문과 응답은 운영 기록 JSON으로 저장한다.', resources=[('운영 단계 안내',ax('05_교육운영/01_진행안내.md'))]),
    state='화면과 연결 상태 확인')

add('tool-roles','교육 운영','공지 수정과 실시간 질문에 쓰는 도구',
    '<div class="grid two"><div class="surface stack"><h3>교육 공지의 문장을 고칠 때</h3><p>VS Code에서 공지 파일을 열고 Codex에 수정할 문장을 지정합니다. GitHub Pages는 수정한 공지를 참가자에게 보여줍니다.</p></div><div class="surface stack"><h3>참가자가 질문을 보낼 때</h3><p>Supabase가 같은 방의 질문과 답변을 저장하고 전달합니다. 강사가 답을 달면 참가자도 자기 화면에서 읽습니다.</p></div></div>'+actions(command_button('터미널 · Codex 시작','start-cli','VS Code 터미널'),command_button('Codex · 스킬 목록','list-skills','Codex 입력창')),
    notes('VS Code에서는 작업할 파일을 연다. 설치·실행 명령은 터미널에, 자연어 요청은 Codex 입력창에 쓴다. Herdr는 어느 프로젝트의 세션에서 작업 중인지 확인할 때 연다.', '수강생이 Enterprise에서 복습할 때는 지금 쓸 파일을 대화에 붙이고 결과를 읽어 내려받는다. 다음 대화의 첨부 파일은 방금 내려받은 결과다.', resources=[('전체 단계 따라보기',ax('00_강의안내/02_시연따라보기.html'))]),
    state='파일·요청·실행·화면 확인')

add('live-edit','교육 운영','2차시 공지에 열어야 할 자료를 적습니다',
    '<p>참가자 화면을 열어 보니 세 후보는 안내돼 있지만 어떤 활동지를 눌러야 할지 공지에 빠져 있습니다. Codex에 첫 문장 수정을 요청합니다.</p><div class="stack"><div><p class="mini-label">현재 공지의 첫 문장</p><p>2차시에는 자료 취합, 보고 초안, 검토 중 먼저 시험할 일을 고릅니다.</p></div><div class="surface"><p class="mini-label">작업 사본에 넣을 문장</p><p class="quote compact">2차시에는 학습자료에서 「02_팀장과제선정_활동지」를 열어 주세요. 월간 보고 사례를 읽고 먼저 시험할 일 하나를 고릅니다.</p></div></div>'+actions(prompt_button('공지 수정 요청문','ops',False),action('팀장이 받는 교육 공지',ops_viewer)),
    notes('운영 요청문에 원래 공지와 바꿀 문장을 적는다. 작업 사본에서 공지와 자료 링크를 읽고 질문·투표·퀴즈 버튼을 눌러본다.', '게시에 쓸 파일을 확인한 뒤 공개 주소에서 새 공지와 링크를 다시 연다. 연결에는 운영 안내에 적힌 공개 설정과 시연방 권한을 쓴다.', resources=[('운영 직접 실행 안내',ax('05_교육운영/05_직접실행하기.md'))]),
    state='수정·확인·게시')

add('live-interaction','교육 운영','참가자 질문에 답하고 두 화면에서 확인합니다',
    '<p>참가자가 질문을 남기면 강사가 답합니다. 참가자 화면으로 돌아가 답변이 도착했는지 확인합니다.</p><div class="stack"><div class="surface"><p class="mini-label">참가자가 보낼 질문 예시</p><p class="quote compact">“연습할 때 우리 팀 실적표를 써도 되나요?”</p></div><div><p class="mini-label">진행자가 보낼 답변 예시</p><p>“수업에서는 활동지의 월간 보고 사례를 씁니다. 현업에서 팀 자료로 시험할 때는 자료 담당자에게 파일 사용 가능 여부를 먼저 확인해 주세요.”</p></div></div>'+actions(action('질문을 주고받을 운영 페이지',ops_viewer+'#interaction')),
    notes('진행자와 참여자를 별도 세션으로 열어 같은 방에 들어간다. 질문을 보낸 화면과 답할 화면을 번갈아 비춘다.', '두 화면에서 질문·답변과 투표·퀴즈 결과를 읽는다. 현재 연결 상태, 질문 수, 응답 수를 본 뒤 운영 기록을 내려받는다.', resources=[('운영 화면',ops_viewer),('직접 확인할 조건',ax('05_교육운영/02_준비자료/02_운영검토목록.md'))]),
    state='실제 연결 상태에서 확인')

add('operations-handoff','교육 운영','다음 공지에 실적표 준비 여부를 적습니다',
    '<p>내려받은 질문·응답 기록을 AI에 주고 공지에서 미리 답할 문의를 찾습니다. 담당자는 요약 옆에 실제 질문을 열어 답이 맞는지 확인합니다.</p><div class="grid two"><div class="surface stack"><p class="mini-label">다음 기수 공지에 넣을 문장 예시</p><p>“2차시에는 활동지에 있는 월간 보고 사례를 씁니다. 개인이나 팀의 원본 파일은 수업에 가져오지 않아도 됩니다.”</p></div><div class="surface stack"><p class="mini-label">수업 뒤 확인할 질문</p><p>팀에 돌아간 뒤에도 파일 권한이 걸림돌이었는지 후기 원문에서 찾아봅니다.</p></div></div>'+actions(prompt_button('시연방 기록 요약 요청문','ops-summary')),
    notes('운영 화면에서 받은 JSON과 요약 양식을 붙인다. 방 이름, 기록 시각, 질문·답변·투표·퀴즈 건수를 확인한다.', '답을 기다리는 질문이나 다시 설명할 부분 하나를 골라 공지 초안을 쓴다. 자료 접근에 관한 질문이라면 후기에서도 그 표현을 찾아본다. 받은 질문이 없으면 설계안의 평가 질문으로 시작한다.', resources=[('운영 기록 요약양식',ax('05_교육운영/02_준비자료/06_운영기록_요약양식.md'))]),
    state='운영 기록 요약')

case_feedback = {row['response_id']:row for row in read_csv(AX / profile_folder / '03_후기별결과.csv')}

add('evaluation-cohorts','교육 결과','수업, 팀장 행동, 업무 결과를 확인합니다',
    '<p class="lead">실습용 데이터에서 수강 경험과 팀장 행동, 업무 결과를 살펴봅니다.</p>'
    + '<table class="data-table large-table"><thead><tr><th>판단할 일</th><th>교육 담당자가 열 자료</th></tr></thead><tbody>'
    + '<tr><td>수업에서 어느 대목을 고칠까?</td><td>수강 후 설문과 후기 · 참가자 90명 중 72명 응답</td></tr>'
    + '<tr><td>팀장이 일하는 방식도 달라졌을까?</td><td>교육 전후에 상사·동료·부하가 매긴 행동 점수</td></tr>'
    + '<tr><td>월간 보고가 빨라지고 오류도 줄었을까?</td><td>팀별 보고 건수, 작업시간, 최종본의 오류 기록</td></tr>'
    + '</tbody></table><p>먼저 설문 파일을 첨부하고, 수업에서 따라가기 어려웠던 대목을 찾아 달라고 요청합니다.</p>'
    + actions(prompt_button('후기 분석 요청문','reaction',False),prompt_button('행동·업무 기록 분석 요청문','quant')),
    notes('2027년 팀장 교육 사례에는 팀장 240명과 각자의 팀이 나온다. 교육 참석은 90명, 수료는 76명이며 반응 설문에는 72명이 답했다.', '시연방에서 자료 접근에 관한 질문이 나왔다면 수강 후 설문의 응답 12번을 함께 읽는다. 시연방에서 나온 질문으로 평가할 항목을 정하고, 통계는 실습용 설문으로 계산한다.', '설문은 수강 경험을, 다면평가는 리더의 행동을, 업무기록은 처리시간과 품질을 보여준다. 결과마다 몇 명 혹은 몇 팀이 남았는지 확인한다. 심화 분석에는 별도로 준비한 지원자 800명 자료와 후기 600건을 쓴다.', resources=[('평가 질문별 결과',quant_viewer),('별도 확장 사례의 범위',ax('06_교육결과분석/06_확장사례/00_확장사례_안내.md'))]),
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
    notes('화면에 처음 열린 응답 6번을 읽고, 그림의 점이나 후기 번호를 골라 다른 후기를 연다. 점을 탭 키로 찾은 뒤 방향키로 옮길 수 있다. 두 묶음의 대표 후기는 응답 1번과 6번이다. KOTE의 첫 후보는 각 문장에서 모델이 가장 높게 매긴 항목이다. 두 축이 담은 변동은 약 24%다. 원래 임베딩에서 묶인 결과와 원문을 함께 본다.', '업무 관련성 3.85, 실습의 도움 3.44, 설명의 명확성 3.60점에는 각각 72명이 답했다. 진행 속도 3.18점은 67명, 적용 계획 3.47점은 68명 기준이다.', '응답 4번은 연습이 유용했다고 쓰면서 화면 전환이 빨랐다고 했다. KOTE가 추정한 안타까움/실망 0.958, 불평/불만 0.891을 보고 해당 대목을 다시 읽는다.', '15개 문장 중 3개(15건)는 업무 절차·양식 확인, 12개(53건)는 실습·현업 적용에 대한 기대와 제약으로 해석했다. 실루엣 0.086이어서 두 묶음의 경계는 흐리다. 개선안을 쓸 때는 선택한 원문과 응답 ID를 함께 가져간다.', '09번 코드는 반응설문과 05번 저장 벡터를 읽는다. 10번을 먼저 실행했다면 내_문장임베딩.json을 읽는다. 저장소 최상위에서 실행하고 문장별_군집.csv의 대표 원문과 ID를 다음 기수 개선안에 쓴다.', resources=[('반응 문항별 그래프',ax('06_교육결과분석/04_완성자료/20_반응.svg')),('군집 Python 실행 안내',profile_viewer+'#run-clusters'),('새 문장의 E5 임베딩 생성',profile_viewer+'#embed-text'),('문항별 실제 표',ax('06_교육결과분석/04_완성자료/03_반응_문항별집계.csv')),('주관식 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv'))]),
    source=link('반응 문항별 평균·결측',quant_viewer),state='질문 1 · 교육 경험')

add('regression','교육 결과','업무에서도 팀장이 수치를 원본과 대조했을까',
    '<div class="grid two"><div class="surface stack"><h3>수업에서 한 연습</h3><p class="quote compact">보고 초안을 원문과 대조하고, 고칠 곳에 이유를 적는다.</p></div>'
    + '<div class="surface stack"><h3>현업에서 관찰할 행동</h3><p class="quote compact">팀장이 수치와 원문을 대조하고 필요한 수정을 판단했는가?</p><p class="small">다면평가의 ‘근거 검토’ 항목에서 확인</p></div></div>'
    + '<p>같이 일한 사람들이 관찰 빈도를 1~5점으로 표시합니다. 교육 전과 추적 시점에 같은 기준으로 매긴 점수를 비교합니다.</p>'
    + '<p class="small">100점 환산 종합점수는 과제 선정·실험 설계·근거 검토·정착 및 측정의 네 행동을 포함합니다. 상사 25%, 동료 25%, 부하 50% 반영.</p>',
    notes('문항·평가자·시점별로 응답한 사람 수를 확인한다. 상사 25%, 동료 25%, 부하 50%를 반영해 행동점수를 계산한다. 자기평가는 따로 읽는다.', '참여집단과 비교집단에서 사전에 측정한 특성과 결측을 먼저 본다. 보조 회귀에서는 완전관측 219명의 사전 특성을 조정했다. 참석과 관련된 추적 점수 차이는 3.55점, 조건부 95% 구간은 2.72~4.37점이다. 이 해석은 해당 표본과 모형에 한정한다.', resources=[('다면평가와 목표별 집계',ax('06_교육결과분석/04_완성자료/18_다면과목표별_기술통계.csv')),('보조 회귀의 실제 계수',ax('06_교육결과분석/04_완성자료/09_회귀계수.csv'))]),
    source=link('원자료 재채점과 표본 확인',quant_viewer),state='질문 2 · 행동의 측정')

pair_example = next(row for row in read_csv(QDIR / '17_생산성_완전관측쌍.csv') if row['pair_id']=='AX_M001')

add('matching','교육 결과','교육을 듣지 않은 팀도 보고 시간이 줄었습니다',
    '<p class="lead">교육 전 특성이 비슷한 참여팀과 미참여팀을 짝지었습니다. 그중 한 쌍의 업무기록을 예로 들어 계산했습니다.</p>'
    + '<table class="data-table large-table"><thead><tr><th>비교한 두 팀</th><th>교육 전</th><th>추적 시점</th><th>보고 한 건당 절약한 시간</th></tr></thead><tbody>'
    + ''.join(f'<tr><td>{role}</td><td>{float(pair_example[key+"_pre"]):.1f}분</td><td>{float(pair_example[key+"_post"]):.1f}분</td><td>{-float(pair_example[key+"_change"]):.1f}분</td></tr>' for role,key in [('교육 참여팀','treated'),('미참여 비교팀','control')])
    + '</tbody></table><p>이 두 팀은 모두 빨라졌습니다. 다른 쌍에서도 두 팀의 변화를 각각 구한 뒤 평균을 비교합니다.</p>'
    + '<p class="small">전체 30쌍 중 두 시점의 기록이 있는 쌍은 처리시간 25쌍, 행동 점수 27쌍입니다. 짝을 지은 뒤에도 교육 전 보고 시간에는 차이가 남았습니다.</p>',
    notes('교육 전에 관측한 변수로 성향점수를 구한 다음, 점수가 비슷한 참여자와 비교자를 한 쌍으로 묶는다(PSM). 화면에 나온 예시의 원자료는 비교 쌍 번호 AX_M001로 찾는다.', '30쌍을 묶어도 사전 건당 시간의 표준화 차이는 0.6953, 업무 표준화의 차이는 0.3940이다. 비교집단을 구성할 때 더 보완할 항목이다.', '사전·추적값이 모두 있는 쌍은 행동에서 27쌍, 생산성에서 25쌍이다. 끝까지 남은 사람의 사전 특성과 빠진 사람의 수를 함께 본다.', resources=[('예로 든 두 팀의 시간 기록',ax('06_교육결과분석/04_완성자료/17_생산성_완전관측쌍.csv')),('교육 전 집단 차이 그래프',ax('06_교육결과분석/04_완성자료/21_균형.svg')),('균형 표',ax('06_교육결과분석/04_완성자료/07_공변량균형.csv')),('표본과 결측',ax('06_교육결과분석/04_완성자료/10_표본과결측.csv'))]),
    source=link('비교한 두 팀의 원자료',ax('06_교육결과분석/04_완성자료/17_생산성_완전관측쌍.csv')),state='보고 한 건에 쓴 시간')

add('did','교육 결과','참여팀의 건당 보고 시간이 12.21분 더 줄었습니다',
    '<div class="chart-layout">' + chart(QDIR/'23_생산성변화.svg','ax-productivity','두 시점의 기록이 있는 25쌍에서 참여팀과 비교팀의 건당 보고 시간 변화')
    + '<div class="stack"><h3>25쌍의 평균</h3>'
    + f'<p>참여팀은 건당 <strong>{abs(q["productivity"]["mean_change_treated"]):.2f}분</strong>, 비교팀은 <strong>{abs(q["productivity"]["mean_change_control"]):.2f}분</strong> 단축.</p>'
    + '<h3>오류도 줄었을까요?</h3><p>두 집단의 오류율 변화 차이는 −4.23%p. 추정 범위에 0이 들어가 품질이 좋아졌는지는 아직 판단하기 어렵습니다.</p>'
    + f'<p class="small">행동 점수는 참여자가 {q["behavior"]["estimate"]:.2f}점 더 상승(27쌍). 교육 전부터 남은 집단 차이도 함께 고려합니다.</p></div></div>'
    + actions(jump('다음 기수 개선안','joint-reading')),
    notes('먼저 각 집단에서 추적값과 사전값의 차이를 구한다. 참여집단의 변화에서 비교집단의 변화를 뺀 값이 DID다.', '행동을 비교한 27쌍은 18개 운영단위에 속한다. 참여자 5.0664점에서 비교자 1.6300점을 빼면 3.4364점이다. 조건부 95% 구간은 1.8639~5.0089점이다.', '생산성을 비교한 25쌍은 19개 운영단위에 속한다. 참여팀의 변화 −18.1906분/건에서 비교팀의 −5.9758분/건을 빼면 −12.2148분/건이다. 조건부 구간은 −15.7401~−8.6894분/건이다.', '최종 오류율의 변화 차이는 −4.2334%p다. 구간(−8.6729~0.2061%p)에 0이 들어가므로 같은 기준으로 품질을 다시 재기로 한다.', '구간을 구할 때 성향점수·매칭·완전관측 표본을 고정했다. 비무작위 참석, 남은 집단 차이, 같은 시기의 다른 변화, 사전 경로와 결측을 함께 고려한다.', resources=[('질문별 변화 결과와 표본',ax('06_교육결과분석/04_완성자료/08_질문별_변화차이.csv')),('가정 민감도',ax('06_교육결과분석/04_완성자료/15_가정민감도.csv'))]),
    source=link('DID는 같은 표본의 두 변화 비교',quant_viewer),state='질문 2·3 · 조건을 붙여 읽기')

add('rdd','교육 결과','선발선 바로 위와 아래를 비교하면 어떨까요?',
    '<div class="chart-layout">' + chart(XDIR/'08_결과/13_RDD기준점.svg','extension-rdd','지원자 800명을 다룬 심화 사례에서 교육 배정선 60점에서 두 집단의 결과를 비교한 그래프')
    + '<div class="stack"><p class="small">심화 사례 · 지원자 800명</p><p>지원 필요 점수가 60점 이상이면 교육을 받는 경우입니다. 경계 양옆에서 추정한 교육 후 점수를 읽습니다.</p>'
    + f'<p><strong>60점 주변에서 {rq["primary"]["estimate"]:.2f}점 차이</strong><br>48~72점에 있는 314명 기준</p>'
    + '<p class="small">범위를 52~68점으로 좁히면 추정 구간에 0이 들어갑니다. 어느 범위를 비교했는지 함께 보고합니다.</p>'
    + jump('본 강의 개선안으로','joint-reading') + '</div></div>',
    notes('지원자 800명을 다룬 이 사례에서는 지원 필요 점수 60점 이상을 교육에 배정했고, 배정된 사람은 모두 참석했다(sharp RDD).', '기준점 ±12점의 314명에서 국소 차이는 2.97점이며 HC3 근사 구간은 0.13~5.82점이다. ±8점으로 좁히면 구간에 0이 들어간다.', '점수를 조정할 여지가 있었는지, 같은 기준으로 시행한 다른 정책이 있었는지 살핀다. 함수 형태와 대역폭을 바꿨을 때의 결과도 비교한다.', resources=[('RDD 확장 읽는 법',ax('06_교육결과분석/06_확장사례/02_RDD800_기존실행본/00_AX에서_읽는법.md')),('보존한 RDD 결과',ax('06_교육결과분석/06_확장사례/02_RDD800_기존실행본/00_RDD만_읽을요약.json'))]),
    state='선택 확장 · 별도 자료')

emotion_example = next(row for row in kote_examples if row['document_id']=='SYN_EMO_02')

add('kote','교육 결과','도움이 됐다는 후기에도 걱정이 담깁니다',
    '<div class="grid two"><div class="surface stack"><p class="small">후기 예문</p><p class="quote compact">“' + escape(emotion_example['text']) + '”</p></div>'
    + '<div class="stack"><h3>KOTE가 표시한 감정 후보</h3><div class="emotion-scores">'
    + ''.join(f'<div class="emotion-row"><span>{escape(row["label"])}</span><b>{row["score"]:.3f}</b></div>' for row in emotion_example['top_three'])
    + '</div><p class="small">44개 감정에 각각 점수를 매깁니다. 이 예시의 표시 기준은 0.4점 이상입니다.</p></div></div>'
    + '<p>무엇을 지원할지는 원문에서 찾습니다. 이 응답자가 걱정한 것은 업무에서 연습할 시간입니다.</p>' + jump('본 강의 개선안으로','joint-reading'),
    notes('후기 예문과 실습용 후기 600건에 원저자의 KOTE 모형을 적용한 결과다. 한 문장에 44개 감정 라벨의 점수가 각각 붙기 때문에 둘 이상의 감정이 함께 나타날 수 있다.', '시연에 쓴 임계값은 0.4다. 상위 라벨 두 개를 읽은 뒤 예문의 어느 표현이 그 감정과 어울리는지, 문맥에서 또 무엇이 보이는지 묻는다.', resources=[('텍스트 확장 읽는 법',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/00_AX에서_읽는법.md')),('보존한 실제 결과',text_viewer),('원저자 논문','https://aclanthology.org/2024.lrec-main.1499/')]),
    state='선택 확장 · 기존 실제 모형 결과')

topic_two = next(row for row in stm['topics'] if row['topic']==2)
representative = next(row for row in topic_docs if row['topic']=='2')
rep_sentence = next(line for line in representative['text'].split('. ') if '로그인' in line).rstrip('.') + '.'

add('stm-topics','교육 결과','후기 600건에서 반복되는 불편을 찾습니다',
    '<div class="grid two"><div class="stack"><p class="small">심화 사례 후기 600건 · STM 주제모형</p><h3>두 번째 주제를 구별해 준 단어</h3><p class="quote compact">' + escape(' · '.join(topic_two['frex_words'].split(' · ')[:4])) + '</p></div>'
    + '<div class="surface stack"><h3>대표 후기에서 찾은 한 문장</h3><p class="quote compact">“' + escape(rep_sentence) + '”</p></div></div>'
    + '<p>이 단어들과 후기를 읽고 주제에 <strong>‘접속과 자료 준비’</strong>라는 이름을 붙였습니다. 다음 수업 전에는 계정과 파일 접근을 먼저 점검해볼 수 있습니다.</p>',
    notes('심화 사례 후기 600건에 R stm을 적용했다. 상위 단어로 예상한 주제를 대표 원문에서 다시 찾는다. 번호는 모형이 붙인 식별값, 한국어 이름은 읽은 사람이 붙인 제목이다.', '모형이 찾은 네 주제에 담당자가 붙인 이름은 현업 적용과 지원, 접속과 자료 준비, 행동 관찰과 피드백, 기초와 단계별 설명이다. 시연에서는 토픽 수 K=4를 미리 정했다. 다시 적합할 때는 토픽 수, 초기값, 전처리 사전을 달리해 결과가 얼마나 달라지는지 살핀다.', resources=[('대표 원문과 모형 결과',text_viewer)]),
    state='선택 확장 · 별도 600문서')

add('stm-covariates','교육 결과','처음 쓰는 사람에게 어떤 안내를 더 줄까요?',
    '<div class="chart-layout">' + chart(TDIR/'07_실행결과/04_차트/02_STM_사전경험차이.svg','extension-stm','심화 사례 후기 600건. 교육 전 AI 경험에 따른 후기 주제 비중 차이')
    + '<div class="stack"><p class="small">심화 사례 후기 600건 · 직무와 근속 고려</p><p>AI 사용 경험이 없는 사람의 후기에서 <strong>기초·단계별 설명</strong>의 비중이 14.12%p 더 높았습니다.</p>'
    + '<p>경험이 있는 사람의 후기에서는 <strong>행동 관찰·피드백</strong> 비중이 10.16%p 더 높았습니다.</p>'
    + '<p class="small">다음 기수 제안 · 첫 사용자를 위한 시작 예시와, 경험자를 위한 피드백 사례를 각각 시험해 봅니다.</p></div></div>',
    notes('심화 사례 후기 600건에서 주제 비중을 비교할 때 사전 직무·AI 경험·근속을 고려했다. 다른 변수는 패키지 기본 중앙값에 두고 AI 경험 유무에 따른 주제 비중의 차이를 읽는다.', '토픽 3의 구간은 6.38~13.96%p, 토픽 4는 −17.79~−10.34%p다. 나머지 토픽 중에는 0을 포함하는 구간도 있다.', '공변량을 고려하고도 관찰된 관련성이다. 새로운 후기라면 그 글에 맞춰 전처리하고 모형을 적합한 뒤 원문을 다시 읽는다.', resources=[('기존 STM 수치',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/17_발표용핵심.json')),('STM 공식 방법 문서','https://www.jstatsoft.org/article/view/v091i02')]),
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
    notes('content 모형에서 같은 주제를 사무와 현장에서 각각 어떤 단어로 표현했는지 본다. 이 모형은 주제 비중을 비교한 prevalence 모형과 별도로 적합했다.', '번호가 같은 토픽도 두 모형의 대표 원문을 각각 읽어 이름을 확인한다. 집단에 익숙한 표현을 하나 고른 뒤 AX 과정 개선안으로 돌아간다.', f'직무별 표현 모형의 상위 단어는 사무에서 {office}, 현장에서 {frontline}이다. 화면의 문장은 해당 직무의 후기 예시에서 한 문장씩 골라 발췌했다.', resources=[('직무가 표시된 후기 원문',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/02_가상교육후기.csv')),('표현 차이의 원본 표',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/07_실행결과/02_STM/05_직무별표현_별도모형.csv'))]),
    state='선택 확장 · 직무별 후기')

add('joint-reading','교육 결과','오류 검토는 수업에서, 파일 권한은 현업에서',
    '<table class="data-table"><thead><tr><th>후기에 나온 말</th><th>누가 무엇을 바꿀까?</th></tr></thead><tbody>'
    + '<tr><td>“오류 검토는 더 연습해야겠습니다.”<br><span class="small">응답 6번에서 발췌</span></td><td>교육 담당자 · 초안의 수치를 원문과 대조하는 연습 추가</td></tr>'
    + '<tr><td>“다시 확인할 시간이 부족했습니다.”<br><span class="small">응답 4번에서 발췌</span></td><td>강사 · 답을 쓴 뒤 다시 확인할 시간을 수업 안에 배정</td></tr>'
    + '<tr><td>“권한과 표준 양식이 해결되지 않아 현업 적용이 걱정됩니다.”<br><span class="small">응답 12번</span></td><td>현업 책임자 · 팀이 쓸 파일 권한과 공통 양식을 미리 준비</td></tr>'
    + '</tbody></table><p>교육팀은 앞의 두 제안을 활동지 한 곳에 반영합니다. 각자 쓴 답을 원문과 대조할 시간을 넣습니다.</p>'
    + actions(prompt_button('개선안 작성 요청문','improve'),prompt_button('후기별 지원안 요청문','ax-profile'),action('후기 원문 열기',profile_viewer)),
    notes('응답 6번의 초안 작성과 오류 검토 경험을 바탕으로 다음 기수에 원문 대조 연습을 넣는다. 응답 4번의 후기와 실제 작성시간을 같이 보고 강사가 화면을 멈출 지점을 정한다.', '응답 12번에서 나온 권한·양식 문제는 현업 담당자와 자료 목록을 대조한다. 30일 뒤에는 팀별로 쓸 수 있는 자료가 준비됐는지 확인한다.', '군집 경계는 약하다(실루엣 0.086). 조치를 정할 때는 후기와 운영 기록을 함께 읽는다. 원자료에서 응답 4·6·12번을 찾으려면 각각 AX_S004·AX_S006·AX_S012로 검색한다. 서로 다른 해석이 남는 부분은 다음 면담이나 관찰에서 묻는다.', '통계에서 관찰한 변화와 비교 조건을 읽고 다음 교육에서 어디까지 시험할지 정한다.', resources=[('후기 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv')),('AX 후기 프로파일 분석값과 원문',profile_viewer)]),
    state='질문 4 · 개선안 제안')

add('report','보고·현업 적용','결과보고서에 올릴 두 가지 결정',
    '<div class="grid two"><div class="stack"><h3>AI에 건넬 자료</h3><p>앞에서 작성한 평가 메모, 요구분석·설계안, 운영 요약, 후기 원문과 계산표</p><p class="small">결과보고 요청문 발췌</p><p>“첫머리에 지금 바꿀 일, 그 판단을 뒷받침하는 수치, 추가 자료가 있어야 결정할 일을 적어 주세요.”</p></div>'
    + '<div class="surface stack"><h3>교육 책임자에게 올릴 제안</h3><p><strong>다음 기수</strong><br>오류 검토 연습 시간을 배정하고, 교육 전에 파일 권한을 확인합니다.</p>'
    + '<p><strong>과정 확대</strong><br>보고 시간은 건당 12.21분 더 줄었지만 품질 개선은 불확실합니다. 비교할 팀과 추적 기록을 보완한 뒤 결정합니다.</p></div></div>'
    + actions(prompt_button('결과보고 요청문','report'),action('결과보고서 열기',ax('07_결과보고/04_완성자료/02_최종결과보고서.html')),action('Word 내려받기',ax('07_결과보고/04_완성자료/03_최종결과보고서.docx'))),
    notes('요구분석·설계·운영 요약, 평가 결과, 후기 프로파일 요약과 후기별 결과를 첨부한다. 보고서에는 교육 책임자가 결정할 내용부터 싣는다.', '행동은 27쌍, 생산성은 25쌍에서 비교했다. 남은 사전 차이와 오류율 변화의 불확실성을 설명하고, 누가 언제 점검할지 제안한다.', '자신이 검토한 내용을 반영해 Markdown과 Word로 저장하고 두 파일의 결론과 표를 열어본다.', resources=[('Markdown 보고서',ax('07_결과보고/04_완성자료/01_최종결과보고서.md'))]),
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
    notes('진행 속도 3.18/5점(유효 67명)과 응답 4번을 읽은 뒤 보고 초안 활동지의 5번째 장면을 연다. 4분 중 3분은 각자 쓰고 마지막 1분에 예시와 원문을 열어 근거가 빠진 곳을 고친다.', '복습할 때는 ChatGPT Enterprise에 검토한 파일을 첨부하고 다음에 쓸 결과를 내려받는다. 각자 맡은 교육에서 바꿀 지시문 하나와 필요한 자료, 담당자, 확인 방법을 정한다.', '발표 화면에서 T는 목차, N은 메모, F는 전체 화면이다. 읽기 보기에서는 장면을 이어서 읽을 수 있다.', resources=[('개정 지시문과 근거 · 기록 예시',ax('07_결과보고/04_완성자료/05_차기활동지_개정예시.md'))]),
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

assert [(int(n), key) for n, key, _, _ in cue_rows] == list(enumerate(EXPECTED_SLIDE_IDS, 1)), "장표별 발언·시연 순서 확인"
assert len(slides)==35
assert [s['id'] for s in slides]==EXPECTED_SLIDE_IDS,'기존 35개 장면 ID·순서를 유지해야 합니다.'
for button in re.findall(r'data-(?:prompt|copy-key)="([^"]+)"',''.join(s['content'] for s in slides)):
    assert button in prompts,button


EXTENSION_IDS = ('rdd','kote','stm-topics','stm-covariates','stm-content')

def slide_html(s,index):
    route='extension' if s['id'] in EXTENSION_IDS else 'core'
    heading='h1' if index==0 else 'h2'
    title=escape(s['title']).replace('\n','<br>')
    inline=f'<details class="notes-inline"><summary>발표자 메모와 참고 자료</summary>{s["note"]}</details>'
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
<nav class="controls" aria-label="강의 화면 이동"><button id="prev-btn" type="button">이전</button><span id="count" class="count" aria-live="off">1 / '''+str(len(slides)-len(EXTENSION_IDS))+'''</span><button id="next-btn" type="button" class="primary">다음</button><span id="route-tools" hidden><button id="route-btn" type="button">심화 사례</button></span><button id="toc-btn" type="button" aria-haspopup="dialog">목차</button><button id="notes-btn" type="button" aria-haspopup="dialog">메모</button><button id="reading-btn" type="button" aria-pressed="false">읽기 보기</button><button id="fullscreen-btn" type="button">전체 화면</button></nav>
<div id="progress" class="progress" aria-hidden="true"></div><div id="announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div><div id="toast" class="toast" role="status"></div>
<dialog id="toc-dialog" aria-labelledby="toc-title"><div class="modal-head"><h2 id="toc-title">강의 목차</h2><button type="button" class="close" data-close>닫기</button></div><div class="modal-body"><p class="hint">방향키·Page Up/Down: 장면 이동. F 전체 화면 · N 메모 · T 목차</p><div id="toc-list"></div></div></dialog>
<dialog id="notes-dialog" aria-labelledby="notes-title"><div class="modal-head"><h2 id="notes-title">발표자 메모</h2><button type="button" class="close" data-close>닫기</button></div><div id="notes-body" class="modal-body"></div></dialog>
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
