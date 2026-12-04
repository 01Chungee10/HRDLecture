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
        output += '<div class="notes-resources"><strong>참고 자료</strong>' + ''.join(link(label, href) for label, href in resources) + '</div>'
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
    note = (f'<p><strong>현장에서 할 말</strong>　{escape(speech)}</p>'
            f'<p><strong>화면에서 할 일</strong>　{escape(demonstration)}</p>' + note)
    slides.append(dict(id=id, section=section, title=title, content=content, note=note, theme=theme, source=source, state=state, eyebrow=eyebrow or section))

EXPECTED_SLIDE_IDS = ['opening', 'instructor', 'today', 'one-case', 'baseline', 'research-question', 'source-cards', 'codex-skill', 'combine-inputs', 'needs-signals', 'evidence-chain', 'intervention-choice', 'alignment', 'scaffolding', 'transfer', 'content-demo', 'break', 'operations-entry', 'tool-roles', 'live-edit', 'live-interaction', 'operations-handoff', 'evaluation-cohorts', 'reaction', 'regression', 'matching', 'did', 'rdd', 'kote', 'stm-topics', 'stm-covariates', 'stm-content', 'joint-reading', 'report', 'take-home']

add('opening', '도입', 'AI를 활용한\nHRD 업무 설계와 실행',
    '<div class="cover-body"><p class="lead">팀장 교육 의뢰를 받아 다음 기수 활동지를 고치기까지</p><div class="cover-event"><p class="cover-date">2026년 12월 9일 (수)</p><p class="cover-time">15:00–17:30 · 150분</p><p class="cover-speaker">강사 한충석</p></div><div class="cover-flow" aria-label="강의 흐름">'+''.join(f'<span>{item}</span>' for item in ['요구분석','설계','개발','운영','평가'])+'</div></div>',
    notes('오늘 맡을 일은 가상 팀장 교육 한 건의 기획·운영·평가다. 조사보고서, 활동지, 후기를 차례로 열면서 앞에서 만든 파일이 어디에 쓰이는지 보여준다.', resources=[('150분 운영안',ax('00_강의안내/01_시연흐름.json'))]),
    theme='navy cover', eyebrow='교원그룹 인재개발팀 워크숍', source='VS Code · Codex CLI · Herdr 시연 / ChatGPT Enterprise 사후 실습',state='2026.12.09')

add('instructor', '도입', '한충석',
    '<div class="instructor-layout"><img class="instructor-portrait" src="../09_강사소개/01_프로필.jpg" width="953" height="1280" alt="강사 한충석 프로필 사진"><div class="instructor-summary"><p class="instructor-focus">HRD · 조직문화 · People Analytics</p><p class="instructor-education">서울대학교 산업인력개발학과 석사<br>동 대학원 박사과정 재학</p><div class="instructor-activities"><section><h3>2026 강의·발표</h3><ul><li>한국인사관리협회</li><li>HR after AI · 7월</li><li>PA | AI Connect · 11월</li></ul></section><section><h3>2026 기고·기사</h3><ul><li>월간HRD · 기고</li><li>월간 인사관리 · 기고</li><li>HR Insight · 발표 소개 기사</li></ul></section></div>'+actions(action('상세 프로필 · HCS','https://01chungee10.github.io/hcs-profile/'),link('공개 GitHub 프로젝트','https://github.com/01chungee10?tab=repositories','instructor-github'))+'</div></div>',
    notes('강사의 전문 분야는 HRD, 조직문화, People Analytics다. 서울대학교 산업인력개발학과 석사, 동 대학원 박사과정 재학 중이며 현대제철에서 근무한다.~2026년 한국인사관리협회 강의, HR after AI(7월 1일) 발표·패널, PA ｜ AI Connect(11월 6일) 발표 이력이 있다.', '직접 쓴 글은 월간HRD 2026년 10월호 HRD REVIEW 「우리는 왜 AI를 쓰고 있는가」(132–133쪽)와 월간 인사관리 2026년 10월호 「AI 에이전트 위임, HR 조직설계자로」(66–69쪽)다. HR Insight 2026년 12월호 「HR, AI로 새로운 가치를 만들어가다!」는 윤은선 기자가 발표를 소개한 기사다.', resources=[('강사 소개와 활동 근거','../09_강사소개/00_강사소개와출처.md'),('HR after AI 2026','https://hrai.edaily.co.kr/'),('PA | AI Connect 2026','https://www.offpiste.ai/paai2026'),('HR Insight 발표 소개 기사','https://www.hrinsight.co.kr/view/view.asp?bi_pidx=39731&in_cate=115')]),
    theme='instructor',eyebrow='강사 소개',source='현대제철 재직 · 개인의 연구와 실무 경험을 바탕으로 강의 진행',state='연구 · 강의 · 실무')


agenda=[('15:00','도입','10','팀장 교육 의뢰'),('15:10','동향·요구분석','35','팀이 겪는 문제 찾기'),('15:45','개입·과정설계','20','목표·연습·확인 방법'),('16:05','교육자료','10','강의 화면과 활동지 제작'),('16:15','휴식','10','16:25 재개'),('16:25','교육 운영','35','공지·질문·투표·퀴즈'),('17:00','교육 결과','25','질문별 결과와 개선안'),('17:25','보고·현업 적용','5','보고서로 활동지 고치기')]
assert sum(int(row[2]) for row in agenda)==150
add('today','도입','오늘 다룰 일과 시간',
    '<div class="timeline">'+''.join(f'<div class="time-item {"focus" if d in ["35","20","25"] else ""}"><p class="time">{start}</p><h3>{name}</h3><p class="duration">{d}<span class="small">분</span></p><p>{desc}</p></div>' for start,name,d,desc in agenda)+'</div>',
    notes('15:00에 시작해 17:30에 마친다. 조사보고서를 요구분석 때 다시 열고, 설계에서 결정한 30분 실습을 PPTX와 HTML로 만든다.', '마지막 30분에는 후기, 리더 행동, 팀의 업무시간과 품질을 읽고 다음 기수에 적용할 일을 결정한다. 시간이 남거나 질문이 나오면 RDD·KOTE·STM을 별도 사례로 설명한다.'),
    source='현장 150분 · 가상 과정 12시간 · 대표 학습구간 30분',state='진행 순서')

add('one-case','도입','팀장에게 맡길 첫 AX 과제',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">학습용 가상 운영지원팀</span><p class="highlight-line">전사 성과 창출을 위한<br><strong class="accent">우리 팀의 AX 과제<br>도출 및 수행</strong></p><p>월간 보고 20건에 44시간<br>어디서 시간을 줄일 수 있을까?</p></div><div class="surface stack-loose"><h3>보고 업무의 세 단계</h3><p>자료 취합 · 보고 초안 · 검토 지원</p><div class="rule"></div><h3>4주 동안 해볼 일</h3><p>세 단계 중 하나를 골라 시간과 오류를 기록</p></div></div>',
    notes('가상 운영지원팀의 월간 보고 20건에는 총 44시간이 든다. 파일을 모으는 데 24시간, 초안을 쓰는 데 12시간, 검토에 8시간이다. AI를 쓰면 어느 단계의 일을 바꿀 수 있을지 고른다.', '팀장들이 들을 가상 교육은 4차시 12시간이다. 오늘 직접 만들어 볼 자료는 2차시 중 30분 분량이다.', resources=[('공통 사례와 조건',ax('00_강의안내/06_시나리오기준.json')),('대표팀의 업무자료',ax('03_교육과정설계/02_준비자료/05_대표팀_업무자료.md'))]),
    state='새 AX 가상 사례')

add('baseline','동향·요구분석','7월 27일, 교육 담당자에게 있는 자료',
    '<div class="number-strip">'+metric('240','명','가상 명부 · 팀마다 1명',True)+metric('120','명','교육요구 설문 응답')+metric('8','건','교육 요청')+metric('8','건','가상 인터뷰')+'</div><div class="callout">가상 명부 240명 가운데 설문에 답한 사람은 120명</div>'+actions(action('첨부 파일과 집계 규칙',ax('02_교육요구분석/02_준비자료/08_분석조건.md'))),
    notes('교원그룹을 포함한 공개자료는 2026년 12월 2일까지 확인했다. 가상 내부 사례는 교육 전인 2027년 7월 27일에 시점을 맞췄다.', '명부에는 240명·240팀이 있다. 니즈 설문에 답한 120명의 의견을 먼저 읽고, 미응답자 120명에게 더 물을 내용을 남겨 둔다.', '업무기록 1,440행은 240팀의 세 후보를 두 시점에 반복 기록한 것이다. 보고 건수와 최종 오류는 같은 팀·같은 시점에서 한 번만 센다.', resources=[('사전 CSV와 읽는 조건',ax('02_교육요구분석/02_준비자료/08_분석조건.md'))]),
    source=link('새 AX 사전 자료',ax('02_교육요구분석/02_준비자료/08_분석조건.md')),state='가상 자료 · 사전 분석')

add('research-question','동향·요구분석','경영진의 발표에서 찾을 HRD 과제',
    '<div class="stack-loose"><p class="quote">회원 상담에 AI를 쓴다면<br>어떤 일부터 살펴볼까?</p><div class="grid three"><div class="step"><h3>조사 대상</h3><p>팀장이 매달 반복하는 일<br>AI를 쓸 수 있는 자료와 권한</p></div><div class="step"><h3>읽을 자료</h3><p>경영진의 공개 발언<br>공식 연구·정책자료</p></div><div class="step"><h3>남길 내용</h3><p>출처가 있는 사실<br>현업에 물을 질문</p></div></div></div>'+actions(prompt_button('Enterprise 조사 요청문','research',False),action('조사보고서 예시',ax('01_교육동향조사/04_완성자료/01_교육동향_조사보고서.md'))),
    notes('동봉된 원문 발췌와 출처 카드를 먼저 붙인다. ILO·OECD의 2025년 자료는 발췌문을, OECD의 2026년 자료 두 건은 공식 초록을 읽는다.', '교원그룹 발표에서 읽은 사업 방향 옆에 내부에서 더 알아볼 일을 적는다. 그 질문이 담긴 조사보고서를 내려받아 요구분석 대화에 첨부한다.', resources=[('출처 카드',source_cards),('단계별 직접 실행',ax('01_교육동향조사/05_직접실행하기.md'))]),
    state='첨부 → 요청 → 검토 → 저장')

add('source-cards','동향·요구분석','상담 한 건을 따라가 보면',
    '<div class="grid two"><div class="surface stack"><span class="tag">교원그룹 공식 발표 · 2026.10.08</span><h3>교육사업 방향</h3><p>장평순 회장이 밝힌 방향<br>학습데이터와 AI로 회원별 학습관리와 상담을 정교하게</p><p class="small">그룹 계획 · 현장에서 AX 과제를 찾아 시험한 뒤 확대</p></div><div class="surface stack"><span class="tag">HRBP가 현업에 물을 질문</span><h3>상담 준비가 오래 걸리는 이유는?</h3><p>최근 상담에서 자료를 찾는 데 몇 분, 읽고 판단하는 데 몇 분이 걸렸나요?</p><p class="small">자료를 열 권한은 현업과 점검한다. 판단이 어려웠던 사례는 교육에서 다룬다.</p></div></div>'+actions(prompt_button('경영 메시지 해석','hrbp'),action('교원그룹 발표 원문',kyowon_announcement)),
    notes('장 회장은 교육사업의 학습관리·상담 방향을 언급했다. 현장 AX 과제를 찾아 검증하고 확산하는 일은 그룹이 발표한 계획이다. 상담 준비시간은 HRBP가 여기서 제안한 확인 지표다.', '상담 한 건을 놓고 자료를 여는 데 걸린 시간과 읽고 판단하는 시간을 나눠 묻는다. 접근이 막혔다면 현업이 권한을 살핀다. 같은 자료를 다르게 해석했다면 교육에서 다룰 사례를 얻은 셈이다.', '다음에 볼 월간 보고는 가상 운영지원팀의 별도 사례다. 실제 업무 한 건을 따라가며 이유를 묻는 방식만 가져간다.', resources=[('경영진 발언·그룹 계획의 원문 위치',source_cards),('교원그룹 2026년 10월 8일 발표',kyowon_announcement)]),
    source=link('교원그룹 공식 발표 · 장 회장 발언 및 그룹 계획',kyowon_announcement),state='공개 발언 → HRBP 가설 → 현업 확인')

add('codex-skill','동향·요구분석','조사에 쓴 자료, 다시 찾아보려면',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">K-Dense · MIT · v1.11</span><h3>원본과 이용 조건 확인</h3><p>v1.11 원본 파일 13개를<br>프로젝트 스킬 폴더에 복사</p><button type="button" class="code-line inline-copy" data-copy-key="invoke-skill" aria-label="Codex 호출어 $literature-review 복사"><code>$literature-review</code><span>복사</span></button></div><div class="surface stack"><h3>터미널에서 Codex까지</h3><p>① 원본과 라이선스 열기<br>② 터미널에서 준비 명령 실행<br>③ Codex에 호출어 입력<br>④ 검토한 문헌과 기록 열기</p><div class="rule"></div><p class="small">ILO·OECD 두 자료의<br>사전 실행 결과 열기</p></div></div>'+actions(prompt_button('Codex 호출 요청문','codex'),action('직접 준비·실행하기',ax('01_교육동향조사/05_직접실행하기.md')),action('두 문헌 검토 결과',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/01_두출처검토_실제결과.md'))),
    notes('K-Dense literature-review v1.11은 MIT 라이선스다. 공개 원본 13개 파일과 LICENSE를 먼저 연다.', '프로젝트 터미널에서 준비 명령을 실행한 다음 Codex 입력창에 $literature-review를 입력한다.', '사전 실행일은 2026년 12월 1일이다. ILO·OECD 두 자료의 검토 범위와 DOI 점검 기록을 보여준다. 새로 실행한 결과는 개인 폴더에 요청문·생성 파일·실행 상태와 함께 저장한다.', resources=[('원본·설치·호출 안내',ax('01_교육동향조사/05_직접실행하기.md')),('기존 기록의 범위',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/00_기록읽기.md'))]),
    source=link('원본과 실제 실행 기록',ax('01_교육동향조사/04_완성자료/03_기존스킬실행결과/04_기존실행검증.json')),state='공개 스킬 설치와 호출')

add('combine-inputs','동향·요구분석','자료 취합이 오래 걸리는 이유',
    '<div class="grid two"><div class="surface stack"><h3>HRBP의 업무 가설</h3><p>어느 파일에서 막혔나?<br>같은 양식을 쓰고 있나?</p><span class="pill">앞 단계에서 저장한 파일</span></div><div class="surface stack"><h3>가상 내부 자료</h3><p>취합 24시간 / 전체 44시간<br>양식·자료 권한에 관한 인터뷰</p><span class="pill">사전 CSV 6개</span></div></div><p class="callout">담당자가 연습할 일과 현업에서 해결할 일을 나누기</p>'+actions(prompt_button('요구분석 요청문','synthesis',False)),
    notes('붙일 파일은 사전 CSV 6개, 동향 보고서, 분석조건이다. 앞에서 보고서를 직접 작성했다면 제공된 07번 대신 그 파일을 쓴다.', 'AI가 읽은 파일 수와 열, ID, 빈값을 먼저 확인한다. 양식과 버전 문제는 AX_R01·AX_I01에, 접근권한 문제는 AX_R04·AX_I04에 있다.', '취합 24시간과 오류 문서 4/20건을 기록해 둔다. 다음 실험에서 시간을 줄이더라도 최종 오류가 늘었는지 함께 보려는 것이다.', resources=[('요구분석 진행 안내',ax('02_교육요구분석/01_진행안내.md')),('완성 보고서',needs_source)]),
    state='이전 결과를 다음 단계에 첨부')

add('needs-signals','동향·요구분석','설문에서 먼저 고른 일은 자료 취합',
    '<table class="data-table large-table"><thead><tr><th>먼저 개선할 후보</th><th>선택 인원</th><th>중요도−현재수준</th></tr></thead><tbody>'+
    ''.join(f'<tr><td>{code} {name}</td><td>{needs[code]["n"]}/120명</td><td>{needs[code]["gap"]:.2f}점</td></tr>' for code,name in [('C1','자료 취합'),('C2','보고 초안'),('C3','검토 지원')])+
    '</tbody></table><div class="callout">62명이 취합을 선택. 중요도와 현재 수준의 차이는 보고 초안이 1.44점으로 가장 큼</div><p class="small">격차는 각 후보를 선택한 응답자의 평균</p>'+actions(prompt_button('선호·격차 후속 질문','needs-followup')),
    notes('120명 중 C1을 선택한 사람은 62명, C2는 36명, C3는 22명이다. 중요도와 현재 수준의 차이는 각 후보를 고른 사람의 응답으로 계산했다. C1 1.05점, C2 1.44점, C3 1.41점이다.', '가장 큰 장벽을 하나씩 고르게 하자 검토 기준 28명, 공통 양식 27명, 접근권한 27명, 시간 24명, 기초 역량 14명이었다.', resources=[('집계와 해석',needs_source),('니즈 원본 CSV',ax('02_교육요구분석/02_준비자료/03_가상니즈설문.csv'))]),
    source=link('120명 가상 응답의 실제 집계',needs_source),state='우선순위의 여러 조건 확인')

add('evidence-chain','동향·요구분석','대표팀은 자료 취합에 월 24시간',
    '<table class="data-table large-table"><thead><tr><th>대표팀 후보</th><th>월 작업시간</th><th>자료 준비</th><th>실행 가능성</th></tr></thead><tbody><tr><td>C1 자료 취합</td><td>24시간</td><td>4/5</td><td>4/5</td></tr><tr><td>C2 보고 초안</td><td>12시간</td><td>3/5</td><td>4/5</td></tr><tr><td>C3 검토 지원</td><td>8시간</td><td>2/5</td><td>3/5</td></tr></tbody></table><div class="callout">첫 시험 과제는 C1 자료 취합. 월 44시간 중 24시간을 차지하고 자료 준비도는 4/5점</div><p class="small">가상 운영지원팀 · 월간 보고 20건 기준</p>',
    notes('업무기록에서 AX_T001의 PRE2 세 행을 연다. 월간 보고 20건에 총 44시간, 최종 오류가 남은 문서는 4건이다.', 'C1은 선택한 사람이 많고 반복 취합에 쓰는 시간도 가장 길다. 자료 준비도와 실행 가능성도 각각 4/5점이어서 첫 시험으로 골랐다.', 'C2는 학습자가 빈칸을 채워 볼 과제다. C3는 오류의 기준과 최종 책임을 묻는 데 쓴다. 실제 시험 전에는 자료 권한과 예외 파일 처리 방법을 확인한다.', resources=[('교육과 현업 지원의 선택',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))]),
    state='과제 선택 예시')

add('intervention-choice','개입·과정설계','팀장이 연습할 일, 현업이 맡을 일',
    '<div class="grid two"><div class="surface stack"><h3>교육에서 연습</h3><p>세 후보 중 하나 고르기<br>4주 실험 계획 쓰기<br>초안을 원문과 대조하기</p></div><div class="surface stack"><h3>현업에서 준비</h3><p>공통 양식과 파일 권한<br>최종 검토를 맡을 사람<br>실험 시간과 관리자 점검 일정</p></div></div>'+actions(prompt_button('요구분석·개입선정 요청문','intervention'),action('개입선정표',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))),
    notes('요구분석에서 찾은 N01~N04를 팀장이 배울 행동으로 옮긴다. 파일·절차·실험 환경은 현업에서 누가 언제 준비할지 따로 적는다.', 'AX_R04·AX_I04는 파일 접근, AX_I07은 실험 시간에 관한 기록이다. 권한, 공통 양식, 최종 검토 책임자의 준비 상태를 보고 첫 실험의 범위를 정한다.'),
    state='교육·업무 지원을 함께 선택')

add('alignment','개입·과정설계','목표를 달성했다면 활동지에 무엇이 남을까',
    '<table class="data-table"><thead><tr><th>목표</th><th>학습자가 하는 일</th><th>확인할 내용</th></tr></thead><tbody><tr><td>O1 과제 도출</td><td>세 후보 비교·선택</td><td>비교 기준과 선택 이유</td></tr><tr><td>O2 실험 설계</td><td>4주 실행계획 작성</td><td>자료·담당·범위·확인 방법</td></tr><tr><td>O3 결과 검토</td><td>원문 대조·오류 수정</td><td>수정 이유·미확인 내용</td></tr><tr><td>O4 정착·측정</td><td>시간·품질 기록 계획</td><td>몇 건을 언제 비교해 계속할지 정하는 기준</td></tr></tbody></table>'+actions(prompt_button('과정설계 요청문','design'),action('전체 4차시 설계안',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md'))),
    notes('가상 과정은 차시당 180분씩 4차시다. 휴식은 별도다. N01~N04에 대응하는 학습목표가 O1~O4다.', 'O1의 목표, 활동, 평가를 한 행에서 읽어 본다. 과제를 고르는 능력은 후보를 어떻게 비교했고 왜 골랐는지 쓴 활동지에서 확인할 수 있다.', '목표·활동·평가를 맞추는 방식은 Biggs의 정렬 개념을 참고했다. 출처와 읽은 범위는 참고자료에 있다.', resources=[('교수학습 참고자료와 확인 범위',ax('03_교육과정설계/02_준비자료/04_교수학습_참고자료.md'))]),
    state='교육과정 설계 예시')

add('scaffolding','개입·과정설계','취합 사례를 읽고 보고 초안을 직접 계획하기',
    '<div class="steps"><div class="step"><p class="step-n">1 · 완성 사례</p><h3>취합 사례 읽기</h3><p>선택 이유와<br>아직 확인할 조건</p></div><div class="step"><p class="step-n">2 · 일부 완성</p><h3>초안 계획 채우기</h3><p>쓸 자료, 품질 점검,<br>계속할 기준</p></div><div class="step"><p class="step-n">3 · 직접 작성</p><h3>내 계획 쓰기</h3><p>후보 하나와<br>4주 실행계획</p></div><div class="step"><p class="step-n">4 · 기준 검토</p><h3>한 곳 고치기</h3><p>다섯 기준으로<br>빠진 조건 확인</p></div></div><div class="callout">세 칸을 먼저 채운 뒤 예시 답안을 열어 비교</div>',
    notes('C1과 C2 사례의 후보 순서와 표의 열은 같다. 계산값을 미리 제공해 학습자가 후보 선택과 계획에 시간을 쓸 수 있게 했다.', '처음 해보는 사람에게는 선택 이유의 첫 문장과 일부 채운 표를 준다. 익숙한 사람에게는 다른 후보나 예외 파일을 하나 더 검토하게 한다.', '개별 작성 뒤에 예시를 열어 다섯 기준에 비춰 한 군데를 고친다.', resources=[('대표 활동지',ax('03_교육과정설계/04_완성자료/02_대표학습구간_활동지.md'))]),
    state='초보자의 시작과 독립 작성 지원')

add('transfer','개입·과정설계','수업 뒤 4주 동안 팀에서 해볼 일',
    '<div class="grid three"><div class="step"><h3>1주</h3><p>자료·항목·단위<br>담당 역할과 비교 방법</p></div><div class="step"><h3>2주</h3><p>일부 가상 문서로<br>예외와 검토 기준 확인</p></div><div class="step"><h3>3~4주</h3><p>같은 월간 보고 20건<br>기존 방법과 병행 시험</p></div></div><div class="surface"><p>업무시간과 준비시간을 따로 기록하고, 최종 오류를 세어 다음 달에도 계속할지 결정</p></div>',
    notes('대표팀의 다음 월간 보고 20건을 시험 대상으로 잡는다. 자료 담당자와 최종 검토자를 정하고, 공통 양식과 이용 권한을 받아 둔다. 관리자가 볼 날짜도 이때 잡는다.', '준비·연습에 쓴 시간과 보고서 처리시간을 나눠 기록한다. 같은 건수의 보고서에서 최종 오류까지 세어야 시간과 품질을 함께 비교할 수 있다.', resources=[('현업 지원과 점검 조건',ax('02_교육요구분석/04_완성자료/02_개입선정_검토표.md'))]),
    state='담당·자료·기간·확인 방법')

add('content-demo','교육자료','30분 수업용 강의 화면과 활동지',
    '<div class="grid two"><div class="surface stack"><span class="tag">PPTX · 9장</span><h3>강사의 설명 순서</h3><p>사례·표·활동 안내<br>설명 노트와 확인 기준</p></div><div class="surface stack"><span class="tag">HTML · 9장</span><h3>수강생이 채울 칸</h3><p>단계 이동·개인 입력<br>작성 결과 내려받기</p></div></div><div class="callout">두 파일의 AX05를 열어 같은 자료로 같은 과제를 풀 수 있는지 확인</div>'+actions(action('PPTX 열기',ax('04_교육자료제작/04_완성자료/01_AX과제선정_강의자료.pptx')),action('HTML 활동 열기',ax('04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html')),prompt_button('제작 요청문','content')),
    notes('2차시에서 고른 30분을 9장으로 펼쳤다. 장면별 시간은 2·3·3·4·4·3·5·4·2분이다.', '설계안과 공통 구성 JSON을 요청에 넣고, 만들어진 PPTX와 HTML을 각각 연다. 같은 장면에 같은 수치·과제가 들어갔는지 살핀다.', 'HTML의 C2 빈칸을 작성한 뒤 확인 예시를 열어 비교하고 실행계획을 내려받는다.', resources=[('공통 9장 구성',ax('03_교육과정설계/04_완성자료/03_교육자료_구성.json'))]),
    state='PPTX·HTML 제작 결과')

add('break','휴식','휴식 · 16:25 재개',
    '<div class="stack-loose"><p class="highlight-line">10분 휴식</p><p class="lead">16:25에는 수강생이 받은 공지부터 엽니다.</p></div>',
    notes('휴식은 16:15~16:25다. 재개 전 진행자와 참여자가 같은 방에 들어왔는지 각 화면에서 확인한다.'),
    theme='navy',state='16:15–16:25')

add('operations-entry','교육 운영','수강생이 가장 먼저 보는 교육 공지',
    '<div class="grid four"><div class="surface stack"><h3>공지</h3><p>차시·준비사항<br>학습자료 링크</p></div><div class="surface stack"><h3>질의응답</h3><p>질문 올리기<br>강사 답변 읽기</p></div><div class="surface stack"><h3>투표</h3><p>먼저 해볼 과제 선택<br>다른 사람의 선택 보기</p></div><div class="surface stack"><h3>퀴즈</h3><p>시간과 오류를 읽고<br>다음 조치 고르기</p></div></div>'+actions(action('AX 교육 운영 페이지',ops_viewer),prompt_button('운영 페이지 제작 요청문','ops-build')),
    notes('공지에서 과정명, 4차시 제목, PPTX와 HTML 링크를 설계안과 맞춰 본다.', '질문을 하나 쓰고 투표와 퀴즈에 응답한다. 개인 활동지는 HTML에서 내려받고, 시연방의 질문과 응답은 운영 기록 JSON으로 저장한다.', resources=[('운영 단계 안내',ax('05_교육운영/01_진행안내.md'))]),
    state='화면과 연결 상태 확인')

add('tool-roles','교육 운영','공지를 고칠 때 오가는 화면',
    '<table class="data-table large-table"><thead><tr><th>화면</th><th>하는 일</th><th>확인할 결과</th></tr></thead><tbody><tr><td>VS Code</td><td>파일·코드·터미널 열기</td><td>변경할 파일과 문장</td></tr><tr><td>Codex CLI</td><td>읽기·수정·실행 요청</td><td>실제 변경과 실행 결과</td></tr><tr><td>Herdr</td><td>프로젝트의 터미널 작업 관리</td><td>선택한 작업 폴더와 세션</td></tr><tr><td>브라우저</td><td>화면·참여·동기화 확인</td><td>참가자에게 보이는 공지와 답변</td></tr></tbody></table>'+actions(command_button('터미널 · Codex 시작','start-cli','VS Code 터미널'),command_button('Codex · 스킬 목록','list-skills','Codex 입력창')),
    notes('VS Code에서는 작업할 파일을 연다. 설치·실행 명령은 터미널에, 자연어 요청은 Codex 입력창에 쓴다. Herdr는 어느 프로젝트의 세션에서 작업 중인지 확인할 때 연다.', '수강생이 Enterprise에서 복습할 때는 지금 쓸 파일을 대화에 붙이고 결과를 읽어 내려받는다. 다음 대화의 첨부 파일은 방금 내려받은 결과다.', resources=[('전체 단계 따라보기',ax('00_강의안내/02_시연따라보기.html'))]),
    state='파일·요청·실행·화면 확인')

add('live-edit','교육 운영','“활동지는 어디 있나요?”에 답하는 공지',
    '<div class="steps"><div class="step"><p class="step-n">1</p><h3>대상 확인</h3><p>파일과<br>현재 공지 읽기</p></div><div class="step"><p class="step-n">2</p><h3>수정 요청</h3><p>바꿀 문장과<br>관련 링크 알려주기</p></div><div class="step"><p class="step-n">3</p><h3>로컬 확인</h3><p>문구·버튼·<br>자료 링크 확인</p></div><div class="step"><p class="step-n">4</p><h3>게시 확인</h3><p>공개된 공지에서<br>활동지 열어보기</p></div></div>'+actions(prompt_button('공지 수정 요청문','ops',False),action('운영 페이지',ops_viewer)),
    notes('운영 요청문에 원래 공지와 바꿀 문장을 적는다. 작업 사본에서 공지와 자료 링크를 읽고 질문·투표·퀴즈 버튼을 눌러본다.', '게시에 쓸 파일을 확인한 뒤 공개 주소에서 새 공지와 링크를 다시 연다. 연결에는 운영 안내에 적힌 공개 설정과 시연방 권한을 쓴다.', resources=[('운영 직접 실행 안내',ax('05_교육운영/05_직접실행하기.md'))]),
    state='수정·확인·게시')

add('live-interaction','교육 운영','참여자가 올린 질문에 답하기',
    '<div class="grid two"><div class="surface stack"><h3>참여자 화면</h3><p>가상 자료로 질문 올리기<br>투표·퀴즈 응답</p></div><div class="surface stack"><h3>다른 세션의 화면</h3><p>같은 질문과 응답 확인<br>답변 후 상대 화면 확인</p></div></div><div class="callout">참여자가 올린 질문에 답한 뒤, 참여자 화면에서도 그 답변을 읽을 수 있는지 확인</div>',
    notes('진행자와 참여자를 별도 세션으로 열어 같은 방에 들어간다. 질문을 보낸 화면과 답할 화면을 번갈아 비춘다.', '두 화면에서 질문·답변과 투표·퀴즈 결과를 읽는다. 현재 연결 상태, 질문 수, 응답 수를 본 뒤 운영 기록을 내려받는다.', resources=[('운영 화면',ops_viewer),('직접 확인할 조건',ax('05_교육운영/02_준비자료/02_운영검토목록.md'))]),
    state='실제 연결 상태에서 확인')

add('operations-handoff','교육 운영','다음 공지에 미리 답해 둘 질문',
    '<div class="grid three"><div class="step"><h3>실제 기록</h3><p>질문·답변<br>투표·퀴즈 내보내기</p></div><div class="step"><h3>읽을 내용</h3><p>남은 질문<br>다시 설명할 부분</p></div><div class="step"><h3>다음 안내</h3><p>보완 설명과<br>참고 자료 정리</p></div></div><div class="callout">답하지 못한 질문 하나를 골라 공지에 쓰고 후기에서도 찾아보기</div>'+actions(prompt_button('운영 기록 요약 요청문','ops-summary')),
    notes('운영 화면에서 받은 JSON과 요약 양식을 붙인다. 방 이름, 기록 시각, 질문·답변·투표·퀴즈 건수를 확인한다.', '답을 기다리는 질문이나 다시 설명할 부분 하나를 골라 공지 초안을 쓴다. 자료 접근에 관한 질문이라면 후기에서도 그 표현을 찾아본다. 받은 질문이 없으면 설계안의 평가 질문으로 시작한다.', resources=[('운영 기록 요약양식',ax('05_교육운영/02_준비자료/06_운영기록_요약양식.md'))]),
    state='운영 기록 요약')

add('evaluation-cohorts','교육 결과','평가에서 답할 네 가지 질문',
    '<div class="grid two"><div class="surface stack"><h3>1. 교육 경험</h3><p>내용·속도·실습은 어떠했는가?</p></div><div class="surface stack"><h3>2. 리더의 행동</h3><p>과제 선택·실험·검토·측정은 달라졌는가?</p></div><div class="surface stack"><h3>3. 팀의 업무</h3><p>같은 업무량에서 시간과 품질은 달라졌는가?</p></div><div class="surface stack"><h3>4. 다음 조치</h3><p>무엇을 보완하고 어떻게 보고할 것인가?</p></div></div>'+actions(prompt_button('반응 분석 요청문','reaction'),prompt_button('행동·생산성 분석 요청문','quant')),
    notes('가상 사례 AX240에는 240명·240팀이 있다. 교육 참석은 90명, 수료는 76명이며 반응 설문에는 72명이 답했다.', '시연방에서 자료 접근에 관한 질문이 나왔다면 가상 설문의 AX_S012를 열어본다. 시연방의 기록은 평가 질문을 정할 때 쓰고, 통계는 가상 설문을 집계한다.', '설문은 수강 경험을, 다면평가는 리더의 행동을, 업무기록은 처리시간과 품질을 보여준다. 결과마다 몇 명 혹은 몇 팀이 남았는지 확인한다. 선택 사례 RDD800과 TEXT600은 각각 별도 가상 자료다.', resources=[('평가 질문별 결과',quant_viewer),('별도 확장 사례의 범위',ax('06_교육결과분석/06_확장사례/00_확장사례_안내.md'))]),
    state='가상 팀장 교육 · 240명')

add('reaction','교육 결과','초안은 빨라졌는데, 검토는 어땠을까',
    '<div class="chart-layout">'+chart(AX / profile_folder / '16_후기군집_미리보기.svg','ax-clusters','가상 후기 68건의 고유 문장 15개를 두 주성분으로 투영한 군집도. 대표 원문 AX_S001·AX_S006.')+'<div class="stack"><h3>가상 후기 68건 · 고유 문장 15개</h3><p><strong>G1</strong> 업무 절차·양식 확인<br><strong>G2</strong> 실습·현업 적용의 기대와 제약</p><p><strong>대표점 AX_S006</strong><br>초안은 빨리 썼지만 오류 검토는 더 연습하고 싶다는 후기</p><p class="small">실루엣 0.086 · 두 묶음의 경계가 흐려 대표 원문으로 해석</p><p class="small">'+link('문항별 반응 그래프',ax('06_교육결과분석/04_완성자료/20_반응.svg'))+' · 응답 72/90명<br>진행 속도 3.18/5점 · 유효 67명</p></div></div>'+actions(action('군집 그림·실행',profile_viewer+'#run-clusters'),copy_controls('군집 Python 코드','ax-cluster-python','VS Code의 .py 파일','코드·자료'),command_button('반응 · macOS','reaction-mac','macOS 터미널'),command_button('반응 · Windows','reaction-win','Windows PowerShell')),
    notes('‘군집 그림·실행’에서 Python을 실행한다. 점 하나는 서로 다른 문장 하나다. 같은 문장이 여러 번 나오면 응답 건수에 합산한다. AX_S001과 AX_S006을 눌러 업무 절차에 관한 후기와 오류 검토에 관한 후기를 읽는다. 두 축이 담은 변동은 약 24%다. 원래 임베딩에서 묶인 결과와 원문을 함께 본다.', '업무 관련성 3.85, 실습의 도움 3.44, 설명의 명확성 3.60점에는 각각 72명이 답했다. 진행 속도 3.18점은 67명, 적용 계획 3.47점은 68명 기준이다.', 'AX_S004는 연습이 유용했다고 쓰면서 화면 전환이 빨랐다고 했다. KOTE가 추정한 안타까움/실망 0.958, 불평/불만 0.891을 보고 해당 대목을 다시 읽는다.~15개 문장 중 3개(15건)는 업무 절차·양식 확인, 12개(53건)는 실습·현업 적용에 대한 기대와 제약으로 해석했다. 실루엣 0.086이어서 두 묶음의 경계는 흐리다. 개선안을 쓸 때는 선택한 원문과 응답 ID를 함께 가져간다.~09번 코드는 반응설문과 05번 저장 벡터를 읽는다. 10번을 먼저 실행했다면 내_문장임베딩.json을 읽는다. 저장소 최상위에서 실행하고 문장별_군집.csv의 대표 원문과 ID를 33장의 개선안에 쓴다.', resources=[('군집 Python 실행 안내',profile_viewer+'#run-clusters'),('새 문장의 E5 임베딩 생성',profile_viewer+'#embed-text'),('문항별 실제 표',ax('06_교육결과분석/04_완성자료/03_반응_문항별집계.csv')),('주관식 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv'))]),
    source=link('반응 문항별 평균·결측',quant_viewer),state='질문 1 · 교육 경험')

add('regression','교육 결과','팀장이 달라졌는지 누가 평가했나',
    '<div class="grid four"><div class="surface stack"><h3>O1</h3><p>업무에서<br>AX 과제 찾기</p></div><div class="surface stack"><h3>O2</h3><p>작은 시험<br>설계하기</p></div><div class="surface stack"><h3>O3</h3><p>결과 확인하고<br>고치기</p></div><div class="surface stack"><h3>O4</h3><p>현업에서 계속 쓰고<br>결과 기록하기</p></div></div><div class="callout">상사 25% · 동료 25% · 부하 50%로 행동점수 산출. 자기평가는 따로 집계</div><p class="small">네 행동을 교육 전과 추적 시점에 같은 기준으로 평가</p>',
    notes('문항·평가자·시점별로 응답한 사람 수를 확인한다. 상사 25%, 동료 25%, 부하 50%를 반영해 행동점수를 계산한다. 자기평가는 따로 읽는다.', '참여집단과 비교집단에서 사전에 측정한 특성과 결측을 먼저 본다. 보조 회귀에서는 완전관측 219명의 사전 특성을 조정했다. 참석과 관련된 추적 점수 차이는 3.55점, 조건부 95% 구간은 2.72~4.37점이다. 이 해석은 해당 표본과 모형에 한정한다.', resources=[('다면평가와 목표별 집계',ax('06_교육결과분석/04_완성자료/18_다면과목표별_기술통계.csv')),('보조 회귀의 실제 계수',ax('06_교육결과분석/04_완성자료/09_회귀계수.csv'))]),
    source=link('원자료 재채점과 표본 확인',quant_viewer),state='질문 2 · 행동의 측정')

add('matching','교육 결과','비슷한 팀끼리 짝을 지은 뒤에도 남은 차이',
    '<div class="chart-layout">'+chart(QDIR/'21_균형.svg','ax-balance','새 AX 자료의 매칭 전후 사전 특성 차이')+'<div class="stack-loose"><h3>매칭 <strong>30쌍</strong></h3><p>교육 전 특성의 최대 표준화 차이<br><strong class="accent">'+f'{q["psm"]["balance_matched"]["max_abs_smd"]:.3f}'+'</strong></p><p>비교 기준 0.10을 넘는 항목이 남음</p><p class="small">가장 큰 차이는<br>교육 전 보고 한 건에 걸린 시간</p></div></div>',
    notes('교육 전에 관측한 변수로 성향점수를 구한 다음, 점수가 비슷한 참여자와 비교자를 한 쌍으로 묶는다(PSM).~30쌍을 묶어도 사전 건당 시간의 표준화 차이는 0.6953, 업무 표준화의 차이는 0.3940이다. 비교집단을 구성할 때 더 보완할 항목이다.', '사전·추적값이 모두 있는 쌍은 행동에서 27쌍, 생산성에서 25쌍이다. 끝까지 남은 사람의 사전 특성과 빠진 사람의 수를 함께 본다.', resources=[('균형 표',ax('06_교육결과분석/04_완성자료/07_공변량균형.csv')),('표본과 결측',ax('06_교육결과분석/04_완성자료/10_표본과결측.csv'))]),
    source=link('PSM은 비교 대상을 찾는 절차',quant_viewer),state='결과 해석 전 · 남은 차이 확인')

add('did','교육 결과','행동은 점수로, 업무는 시간과 오류로',
    '<div class="chart-layout">'+chart(QDIR/'23_생산성변화.svg','ax-productivity','같은 완전관측 25쌍에서 보고 한 건에 걸린 시간의 사전·사후 변화')+'<div class="stack-loose">'+metric(f'{q["productivity"]["estimate"]:.2f}','분/건','두 집단의 시간 변화 차이',True)+'<p>행동점수 <strong>+'+f'{q["behavior"]["estimate"]:.2f}'+'점</strong> · 27쌍</p><p>오류율 <strong>'+f'{q["quality"]["estimate"]:.2f}'+'%p</strong> · 25쌍</p><p class="small">오류율의 구간에는 0이 포함됨<br>품질이 좋아졌는지는 추가 측정</p></div></div>'+actions(jump('개선안으로 이동','joint-reading')),
    notes('먼저 각 집단에서 추적값과 사전값의 차이를 구한다. 참여집단의 변화에서 비교집단의 변화를 뺀 값이 DID다.', '행동을 비교한 27쌍은 18개 운영단위에 속한다. 참여자 5.0664점에서 비교자 1.6300점을 빼면 3.4364점이다. 조건부 95% 구간은 1.8639~5.0089점이다.', '생산성을 비교한 25쌍은 19개 운영단위에 속한다. 참여팀의 변화 −18.1906분/건에서 비교팀의 −5.9758분/건을 빼면 −12.2148분/건이다. 조건부 구간은 −15.7401~−8.6894분/건이다.', '최종 오류율의 변화 차이는 −4.2334%p다. 구간(−8.6729~0.2061%p)에 0이 들어가므로 같은 기준으로 품질을 다시 재기로 한다.', '구간을 구할 때 성향점수·매칭·완전관측 표본을 고정했다. 비무작위 참석, 남은 집단 차이, 같은 시기의 다른 변화, 사전 경로와 결측을 함께 고려한다.', resources=[('질문별 변화 결과와 표본',ax('06_교육결과분석/04_완성자료/08_질문별_변화차이.csv')),('가정 민감도',ax('06_교육결과분석/04_완성자료/15_가정민감도.csv'))]),
    source=link('DID는 같은 표본의 두 변화 비교',quant_viewer),state='질문 2·3 · 조건을 붙여 읽기')

add('rdd','교육 결과','교육 배정 기준이 60점이라면',
    '<div class="chart-layout">'+chart(XDIR/'08_결과/13_RDD기준점.svg','extension-rdd','별도 가상 800명의 지원 점수 60점 주변 회귀불연속 예시')+'<div class="stack-loose"><span class="tag">별도 가상 사례 · RDD800</span><h3>지원 점수 <strong>60점</strong></h3><p>기준점 ±12점 · 314명</p>'+metric(f'{rq["primary"]["estimate"]:.2f}','점','기준점 주변의 차이')+'<p class="small">가상 800명 중 기준점 주변의 결과</p>'+jump('AX 개선안으로 이동','joint-reading')+'</div></div>',
    notes('별도 가상 사례 RDD800은 지원 필요 점수 60점 이상을 교육에 배정했고, 배정된 사람은 모두 참석했다(sharp RDD).', '기준점 ±12점의 314명에서 국소 차이는 2.97점이며 HC3 근사 구간은 0.13~5.82점이다. ±8점으로 좁히면 구간에 0이 들어간다.', '점수를 조정할 여지가 있었는지, 같은 기준으로 시행한 다른 정책이 있었는지 살핀다. 함수 형태와 대역폭을 바꿨을 때의 결과도 비교한다.', resources=[('RDD 확장 읽는 법',ax('06_교육결과분석/06_확장사례/02_RDD800_기존실행본/00_AX에서_읽는법.md')),('보존한 RDD 결과',ax('06_교육결과분석/06_확장사례/02_RDD800_기존실행본/00_RDD만_읽을요약.json'))]),
    state='선택 확장 · 별도 가상 자료')

def emotion_card(item):
    rows=''.join(f'<div class="emotion-row"><span>{escape(r["label"])}</span><b>{r["score"]:.3f}</b></div>' for r in item['top_three'])
    return f'<div class="surface white stack"><p class="small">별도 가상 예문 {escape(item["document_id"])}</p><p class="quote compact">“{escape(item["text"])}”</p><div class="emotion-scores">{rows}</div></div>'
add('kote','교육 결과','한 문장에 함께 담긴 감정',
    '<div class="grid two">'+''.join(emotion_card(x) for x in kote_examples[:2])+'</div><p class="small">별도 TEXT600 · KOTE 사전 실행 결과</p>'+jump('AX 개선안으로 이동','joint-reading'),
    notes('별도 가상 예문과 TEXT600에 원저자의 KOTE 모형을 적용한 결과다. 한 문장에 44개 감정 라벨의 점수가 각각 붙기 때문에 둘 이상의 감정이 함께 나타날 수 있다.', '시연에 쓴 임계값은 0.4다. 상위 라벨 두 개를 읽은 뒤 예문의 어느 표현이 그 감정과 어울리는지, 문맥에서 또 무엇이 보이는지 묻는다.', resources=[('텍스트 확장 읽는 법',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/00_AX에서_읽는법.md')),('보존한 실제 결과',text_viewer),('원저자 논문','https://aclanthology.org/2024.lrec-main.1499/')]),
    state='선택 확장 · 기존 실제 모형 결과')

topic_names={1:'현업 적용과 지원',2:'접속과 자료 준비',3:'행동 관찰과 피드백',4:'기초와 단계별 설명'}
topic_cards=''.join(f'<div class="topic"><h3>토픽 {x["topic"]} · {topic_names[x["topic"]]}</h3><p class="words">{escape(" · ".join(x["frex_words"].split(" · ")[:5]))}</p></div>' for x in stm['topics'])
representative=next(x for x in topic_docs if x['topic']=='2')
rep_sentence=representative['text'].split('. ')[0]+'.'
add('stm-topics','교육 결과','후기 600건에 어떤 이야기가 담겼나',
    '<div class="topic-grid">'+topic_cards+'</div><div class="surface"><p class="quote compact">“'+escape(rep_sentence)+'”</p><p class="small">주제 이름은 상위 단어와 대표 후기에서 붙임 · TEXT600 문서 '+escape(representative['document_id'])+'의 일부</p></div>',
    notes('TEXT600의 후기 600건에 R stm을 적용했다. 상위 단어로 예상한 주제를 대표 원문에서 다시 찾는다. 번호는 모형이 붙인 식별값, 한국어 이름은 읽은 사람이 붙인 제목이다.', '시연에서는 토픽 수 K=4를 미리 정했다. 다시 적합할 때는 토픽 수, 초기값, 전처리 사전을 달리해 결과가 얼마나 달라지는지 살핀다.', resources=[('대표 원문과 모형 결과',text_viewer)]),
    state='선택 확장 · 별도 600문서')

add('stm-covariates','교육 결과','AI 사용 경험에 따라 달라진 후기 주제',
    '<div class="chart-layout">'+chart(TDIR/'07_실행결과/04_차트/02_STM_사전경험차이.svg','extension-stm','별도 TEXT600 모형의 사전 AI 경험 유무별 토픽 비중 차이')+'<div class="stack-loose"><span class="tag">별도 가상 후기 · TEXT600</span><h3>사전 AI 경험<br>있음 − 없음</h3><p>행동·피드백 <strong>+10.16%p</strong><br>기초·단계 <strong>−14.12%p</strong></p><p class="small">직무·근속을 고려한<br>토픽 비중의 차이</p></div></div>',
    notes('TEXT600의 prevalence 모형에서 사전 직무·AI 경험·근속을 고려했다. 다른 변수는 패키지 기본 중앙값에 두고 AI 경험 유무에 따른 주제 비중의 차이를 읽는다.', '토픽 3의 구간은 6.38~13.96%p, 토픽 4는 −17.79~−10.34%p다. 나머지 토픽 중에는 0을 포함하는 구간도 있다.', '공변량을 고려하고도 관찰된 관련성이다. 새로운 후기라면 그 글에 맞춰 전처리하고 모형을 적합한 뒤 원문을 다시 읽는다.', resources=[('기존 STM 수치',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/17_발표용핵심.json')),('STM 공식 방법 문서','https://www.jstatsoft.org/article/view/v091i02')]),
    state='선택 확장 · 공변량과 관련성')

office=next(x['top_words'] for x in content_words if x['content_level']=='office' and x['topic']=='1')
frontline=next(x['top_words'] for x in content_words if x['content_level']=='frontline' and x['topic']=='1')
add('stm-content','교육 결과','같은 주제를 두고 현장과 사무에서 쓴 말',
    '<div class="grid two"><div class="surface stack"><span class="tag">별도 사례 · 사무</span><p class="quote compact">'+escape(office)+'</p></div><div class="surface stack"><span class="tag">별도 사례 · 현장</span><p class="quote compact">'+escape(frontline)+'</p></div></div><div class="callout">단어가 실제로 어떻게 쓰였는지 대표 후기에서 확인</div>'+jump('AX 개선안으로 돌아가기','joint-reading'),
    notes('content 모형에서 같은 주제를 사무와 현장에서 각각 어떤 단어로 표현했는지 본다. 이 모형은 주제 비중을 비교한 prevalence 모형과 별도로 적합했다.', '번호가 같은 토픽도 두 모형의 대표 원문을 각각 읽어 이름을 확인한다. 집단에 익숙한 표현을 하나 고른 뒤 AX 과정 개선안으로 돌아간다.', resources=[('표현 차이의 원본 표',ax('06_교육결과분석/06_확장사례/01_TEXT600_기존실행본/07_실행결과/02_STM/05_직무별표현_별도모형.csv'))]),
    state='선택 확장 · AX 사례와 분리')

add('joint-reading','교육 결과','다음 기수에서 바꿀 세 가지',
    '<table class="data-table"><thead><tr><th>가상 교육에서 나온 근거</th><th>바꿀 내용</th><th>다시 확인할 것</th></tr></thead><tbody><tr><td>속도 3.18/5, n=67<br>유용한 연습·빠른 화면 AX_S004</td><td>작성할 시간을 준 뒤<br>예시 답안 공개</td><td>다음 기수 실습별 작성시간</td></tr><tr><td>권한·양식 문제 의견 AX_S012</td><td>쓸 수 있는 자료와 양식을<br>현업 담당자에게 먼저 받기</td><td>30일 뒤 허용자료 준비율</td></tr><tr><td>오류 검토 연습 요청 AX_S006<br>품질 차이는 불확실</td><td>초안을 원문과 대조하는 연습<br>같은 기준·업무량으로 재측정</td><td>다음 기수 오류 발견·수정 기록</td></tr></tbody></table>'+actions(prompt_button('개선안 작성 요청문','improve'),prompt_button('후기별 후속 조치','ax-profile'),action('후기와 군집 대조',profile_viewer)),
    notes('AX_S006의 초안 작성과 오류 검토 경험을 바탕으로 다음 기수에 원문 대조 연습을 넣는다. AX_S004의 후기와 실제 작성시간을 같이 보고 강사가 화면을 멈출 지점을 정한다.', 'AX_S012에서 나온 권한·양식 문제는 현업 담당자와 자료 목록을 대조한다. 30일 뒤에는 팀별로 쓸 수 있는 자료가 준비됐는지 확인한다.', '군집 경계는 약하다(실루엣 0.086). 조치를 정할 때는 해당 응답 ID를 열어 운영 기록과 함께 읽는다. 서로 다른 해석이 남는 부분은 다음 면담이나 관찰에서 묻는다.', '통계에서 관찰한 변화와 비교 조건을 읽고 다음 교육에서 어디까지 시험할지 정한다.', resources=[('가상 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv')),('AX 후기 프로파일 분석값과 원문',profile_viewer)]),
    state='질문 4 · 개선안 제안')

add('report','보고·현업 적용','지금 바꿀 일과 확대 전에 확인할 일',
    '<div class="grid split-even"><div class="stack-loose"><p class="highlight-line">다음 기수에는<br><strong class="accent">오류 검토 연습을</strong><br>추가합니다</p></div><div class="surface stack"><h3>질문별 결과와 조건</h3><p>반응 · 행동 · 시간·품질<br>표본·결측·남은 차이</p><div class="rule"></div><h3>다음 교육과 현업 조치</h3><p>보완할 내용·담당 역할<br>확인 시점과 다음 결정</p></div></div>'+actions(action('완성 보고서 열기',ax('07_결과보고/04_완성자료/02_최종결과보고서.html')),action('Word 내려받기',ax('07_결과보고/04_완성자료/03_최종결과보고서.docx')),prompt_button('결과보고 요청문','report')),
    notes('요구분석·설계·가상 운영 요약, 평가 결과, 후기 프로파일 요약과 후기별 결과를 첨부한다. 보고서에는 교육 책임자가 결정할 내용부터 싣는다.', '행동은 27쌍, 생산성은 25쌍에서 비교했다. 남은 사전 차이와 오류율 변화의 불확실성을 설명하고, 누가 언제 점검할지 제안한다.', '자신이 검토한 내용을 반영해 Markdown과 Word로 저장하고 두 파일의 결론과 표를 열어본다.', resources=[('Markdown 보고서',ax('07_결과보고/04_완성자료/01_최종결과보고서.md'))]),
    state='가상 교육 결과보고')

add('take-home','보고·현업 적용','다음 기수 활동지에서 바꾼 한 줄',
    '<div class="stack-loose"><p class="lead">진행 속도 3.18/5점. 화면이 빨랐다는 AX_S004의 후기를 읽고<br>AX05의 4분을 다시 나눴습니다.</p><div class="grid three"><div class="step"><h3>입력</h3><p>최종보고서 개선안<br>기존 AX05 활동지</p></div><div class="step"><h3>개정한 지시문</h3><p>3분 동안 세 칸 작성<br>마지막 1분은 원문 대조</p></div><div class="step"><h3>다음 기수에서 볼 것</h3><p>작성시간과 빈칸 수 기록<br>결과를 PPTX·HTML에 반영</p></div></div></div>'+actions(action('전체 실습 자료',ax('00_강의안내/02_시연따라보기.html')),prompt_button('차기 활동지 개정 요청문','redesign'),action('개정 활동지 예시',ax('07_결과보고/04_완성자료/05_차기활동지_개정예시.md'))),
    notes('진행 속도 3.18/5점(유효 67명)과 AX_S004를 읽은 뒤 C2 일부 완성 활동지 AX05를 연다. 4분 중 3분은 각자 쓰고 1분은 원문과 대조한다. 예시 답안은 그 뒤에 연다.', '복습할 때는 ChatGPT Enterprise에 검토한 파일을 첨부하고 다음에 쓸 결과를 내려받는다. 각자 맡은 교육에서 바꿀 지시문 하나와 필요한 자료, 담당자, 확인 방법을 정한다.', '발표 화면에서 T는 목차, N은 메모, F는 전체 화면이다. 읽기 보기에서는 장면을 이어서 읽을 수 있다.'),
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
    'redesign':{'groups':[{'label':'검토한 보고서·설계안·활동지 (개인 파일 또는 아래 예시)','items':[resource('최종보고서',ax('07_결과보고/04_완성자료/01_최종결과보고서.md')),resource('교육과정 설계안',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md')),resource('기존 활동지',ax('03_교육과정설계/04_완성자료/02_대표학습구간_활동지.md'))]}],'handoff':'개정한 지시문을 08_차기활동지_내개정안.md에 저장하세요. 다음 기수 자료를 만들 때 설계안과 함께 붙입니다.'},
    'hrbp':{'groups':[{'label':'교원그룹의 공개 발언과 사업계획','items':[resource('KY01·KY02 출처 카드',source_cards),resource('KY01 공식 발표',kyowon_announcement)]}],'handoff':'누가 한 말인지 적고, 현업 담당자에게 물을 질문을 골라 요구분석에 가져가세요.'},
    'ax-profile':{'groups':[{'label':'후기 분석 결과와 현업 적용 자료','items':[resource('프로파일 요약 JSON',ax(profile_folder+'02_분석요약.json')),resource('후기별 모델 결과 CSV',ax(profile_folder+'03_후기별결과.csv')),resource('24장에서 실행한 경우 · 내 문장별_군집.csv'),resource('내 운영일지'),resource('과정 설계안',ax('03_교육과정설계/04_완성자료/01_교육과정_설계안.md'))]}],'handoff':'응답 ID로 원문을 찾아 읽으세요. 교육 담당자와 현업이 각각 무엇을 맡고 30일 뒤에 무엇을 볼지 개선안에 적습니다.'},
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
    inline=f'<details class="notes-inline"><summary>발표자 메모와 참고 자료</summary>{s["note"]}</details>'
    # 출처와 표본 등 해석에 필요한 정보만 하단에 둔다.
    display_state = s['id'] in {'opening','baseline','break','evaluation-cohorts','reaction',
                                'regression','did','rdd','kote','stm-topics','stm-covariates',
                                'stm-content','joint-reading'}
    state = f'<span class="state">{escape(s["state"])}</span>' if display_state else ''
    return f'''<section id="{s['id']}" class="slide {s['theme']}" data-section="{escape(s['section'])}" data-title="{escape(s['title'].replace(chr(10),' '),quote=True)}" aria-labelledby="{s['id']}-title">
<header><p class="eyebrow">{escape(s['eyebrow'])}</p><{heading} id="{s['id']}-title" tabindex="-1">{title}</{heading}></header>
<div class="content">{s['content']}</div>
<footer><div class="source">{s['source']}</div>{state}</footer>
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
