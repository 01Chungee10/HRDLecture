#!/usr/bin/env python3
"""ADDIE 강의 화면을 준비자료, 요청문, 실행 결과에서 만든다."""
from pathlib import Path
from html import escape
from html.parser import HTMLParser
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
import csv
import argparse
import hashlib
import json
import re
import sys

HERE = Path(__file__).resolve().parent
BASE = HERE.parent
ROOT = BASE.parent
AX = ROOT / '12_시연'
sys.path.insert(0, str(AX / '08_실습공통'))
from 표입출력 import _hrd_dict_reader
FILE_NAMES = json.loads((ROOT / '07_제작관리/33_자료명칭.json').read_text(encoding='utf-8'))
S1 = AX / '01_교육동향조사'
S2 = AX / '02_교육요구분석'
S3 = AX / '03_교육과정설계'
S4 = AX / '04_교육자료제작'
S5 = AX / '05_교육운영'
S6 = AX / '06_교육결과분석'
S7 = AX / '07_결과보고'
QDIR = S6 / '04_완성자료'
TDIR = S6 / '06_확장사례/01_후기600건_실행본'
XDIR = S6 / '06_확장사례/02_지원자800명_기준점분석'

def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))

def read_csv(path):
    with path.open(encoding='utf-8-sig') as stream:
        return list(_hrd_dict_reader(stream))

q = read_json(QDIR / '01_평가요약.json')
rq = read_json(XDIR / '00_RDD만_읽을요약.json')['original_result']
t = read_json(TDIR / '17_발표용핵심.json')
stm = read_json(TDIR / '07_실행결과/02_STM/09_STM_실행요약.json')
kote_examples = read_json(TDIR / '07_실행결과/03_KOTE_예문/01_KOTE_문서별결과.json')
topic_docs = read_csv(TDIR / '07_실행결과/02_STM/04_토픽별대표원문.csv')
content_words = read_csv(TDIR / '07_실행결과/02_STM/05_직무별표현_별도모형.csv')
needs_rows = read_csv(S2 / '02_준비자료/03_교육요구조사.csv')
needs = {}
for code in ['C1','C2','C3']:
    rows = [row for row in needs_rows if row['candidate_id']==code]
    needs[code] = {'n':len(rows),'gap':sum(float(row['need_gap']) for row in rows)/len(rows)}
assert len(needs_rows)==120
assert q['execution_status']=='executed_on_new_AX_data'
assert q['course_id']=='과정01'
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
    display_name = name.rsplit('.', 1)[0] if name else label
    anchor = link(display_name, href, 'action')
    if name and Path(name).suffix in {'.pptx', '.docx', '.xlsx'}:
        filename = Path(urlsplit(href).path).name
        return anchor.replace('<a ', f'<a download="{escape(filename, quote=True)}" ', 1)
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
    output = ''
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
text_viewer = ax('06_교육결과분석/06_확장사례/01_후기600건_실행본/10_텍스트결과보기.html')
ops_viewer = ax('05_교육운영/04_완성자료/01_교육운영페이지.html')
slides = []
def add(id, section, title, content, note, *, theme='', source='', state='', eyebrow=None):
    slides.append(dict(id=id, section=section, title=title, content=content, note=note, theme=theme, source=source, state=state, eyebrow=eyebrow or section))

EXPECTED_SLIDE_IDS = ['opening', 'instructor', 'today', 'one-case', 'baseline', 'research-question', 'source-cards', 'codex-skill', 'combine-inputs', 'needs-signals', 'skills-model', 'evidence-chain', 'intervention-choice', 'alignment', 'scaffolding', 'transfer', 'content-demo', 'media-production', 'notebook-audio', 'break', 'operations-entry', 'tool-roles', 'live-edit', 'live-interaction', 'operations-handoff', 'evaluation-cohorts', 'reaction', 'regression', 'matching', 'did', 'rdd', 'kote', 'stm-topics', 'stm-covariates', 'stm-content', 'joint-reading', 'report', 'take-home']

add('opening', '도입', 'HRD 업무 수행과정에서\n생성형 인공지능 활용하기',
    '<div class="case-opening"><p class="opening-brief">교육 의뢰부터<br>다음 기수 개선까지</p><p class="opening-role">월간 보고 44시간의 업무 문제를 분석하고, 교육 설계·자료 제작·운영·평가까지 AI를 활용하는 과정을 시연합니다.</p></div>',
    notes(),
    theme='cover', eyebrow='교원그룹 인재개발팀 워크숍', source='2026년 12월 9일 (수) 15:00–17:30\u3000·\u3000강사 한충석', state='')

add('instructor', '도입', '강사 한충석',
    '<div class="instructor-layout"><img class="instructor-portrait" src="../09_강사소개/01_프로필.jpg" width="953" height="1280" alt="한충석 강사">'
    '<div class="instructor-summary"><p class="instructor-focus">현대제철 컬처디자인팀</p>'
    '<p>HRD · 조직문화 · People Analytics</p>'
    '<ul class="instructor-expertise"><li>인공지능 에이전트의 업무 활용 연구</li><li>조직문화 진단 결과 분석 및 개입 설계</li><li>AX 지원: 학습소모임 리더·사내강사 등</li></ul>'
    '<p class="instructor-education">서울대학교 산업인력개발학과 석사, 동 대학원 박사과정</p>'
    '<h3>주요 업무 경력</h3>'
    '<ul class="instructor-career">'
    '<li><strong>2026–현재 · 현대제철 조직문화·People Analytics</strong><br>조직문화 진단·변화관리, HR AX 과제 발굴과 현업 확산</li>'
    '<li><strong>2015–2025 · 현대제철 HRD·리더십 개발</strong><br>신입사원·리더·핵심인재 육성, 디지털 역량 교육, 학습 콘텐츠·교육 시스템 기획·운영</li>'
    '<li><strong>2010–2015 · 현대하이스코 채용·인재개발</strong><br>채용·신입사원 육성, 역량 기반 선발·면접관 교육</li>'
    '</ul>'
    '<p class="small">발표　HR after AI, PA | AI Connect<br>기고　월간HRD, 월간 인사관리　　발표 소개　HR Insight</p>'
    +actions(link('이데일리 발표 현장 기사','https://www.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=04811766645510256','action secondary'),link('HR Insight 발표 소개 기사','https://www.hrinsight.co.kr/view/view.asp?bi_pidx=39731&in_cate=115','action secondary'))+'</div></div>',
    notes(),
    theme='instructor',eyebrow='강사 소개',source='기고 · 발표 소개 기사',state='연구 · 강의 · 실무')


agenda=[('15:00','도입','15','강사 소개와 생성형 AI'),('15:15','분석','35','문서에서 JSON과 요구 이력 만들기'),('15:50','설계','25','목표·전략·채점기준'),('16:15','개발','20','이미지·영상·노트북·음성'),('16:35','휴식','10','16:45 재개'),('16:45','운영','20','안내 페이지와 참가자 기록'),('17:05','평가','20','응답 통합·텍스트·효과 비교'),('17:25','마무리','5','다음 기수 개선')]
assert sum(int(row[2]) for row in agenda)==150
add('today', '도입', '강의 순서와 단계별 산출물',
    '<ol class="workshop-plan"><li><time>15:15</time><div><h3>분석 → 설계</h3><p>문서 여섯 종류에서 교육 요구를 추출하고 근거와 함께 JSON으로 정리합니다. 우선순위에 따라 학습목표·연습·평가 기준을 설계합니다.</p></div></li><li><time>16:15</time><div><h3>개발 → 운영</h3><p>설계안으로 발표자료와 활동지를 제작합니다. 참가자 안내·질의응답·개인화 메일을 운영하고 기록을 남깁니다.</p></div></li><li><time>17:05</time><div><h3>평가 → 다음 설계</h3><p>설문·후기·업무 기록을 분석하고 다음 기수의 개선안과 현업 지원 사항을 정리합니다.</p></div></li></ol>',
    notes(),
    source='16:35–16:45 휴식')

add('one-case', '도입', '자료·목적·기준을 담은 AI 요청',
    '<p class="lead">생성형 인공지능은 요청과 자료를 받아 문장·이미지·음성 등을 만드는 도구입니다.</p>'
    '<div class="grid two"><div class="surface stack"><h3>첫 요청</h3><p>“이 표를 요약해 줘.”</p></div><div class="surface stack"><h3>업무에 쓰는 요청</h3><p>“7월 업무기록에서 취합에 든 시간을 찾아. 출처 셀, 기준일, 단위를 같이 적고 확인 못 한 값은 비워 둬.”</p></div></div>'
    '<p class="small">Windows 음성 입력: 입력란을 선택하고 <kbd>Windows</kbd>+<kbd>H</kbd>를 누릅니다. 인터넷과 마이크가 연결된 상태에서 요청을 말한 뒤, 입력된 문장을 검토합니다.</p>'
    '<p>AI 응답의 근거와 계산을 원본과 대조한 뒤, 다음 업무에 사용할 내용을 저장합니다.</p>',
    notes(resources=[('Windows 음성 입력 안내','https://support.microsoft.com/ko-kr/accessibility/windows/use-voice-typing-to-talk-instead-of-type-on-your-pc')]))

add('baseline', '분석', '월간 보고 44시간의 업무 문제',
    '<p class="lead">운영지원팀은 매달 보고서 20건을 만듭니다. 자료 취합 24시간, 초안 12시간, 검토 8시간이 듭니다.</p>'
    '<div class="grid two"><div class="surface stack"><h3>교육에서 연습할 일</h3><p>AI 취합표의 숫자와 기준일을 원문과 대조하고, 근거가 없는 값은 보류합니다.</p></div><div class="surface stack"><h3>업무에서 정할 일</h3><p>누가 파일을 열 수 있는지, 어떤 표를 최종 기준으로 쓸지는 자료 책임자에게 확인합니다.</p></div></div>',
    notes(),
    source='운영지원팀 월간 보고 · 실습용 데이터')

add('research-question', '분석', '문서 형식별 요구 근거 확인',
    '<div class="grid two"><div class="surface stack"><h3>문서와 표</h3><p>워드·한글 문서는 문단, 엑셀은 시트와 셀, PPT는 슬라이드에서 요청과 수치를 찾습니다.</p></div><div class="surface stack"><h3>PDF와 화면 캡처</h3><p>텍스트가 있는 PDF는 페이지를 기록합니다. 스캔 PDF와 이미지는 OCR로 읽고 모호한 값은 원본과 다시 대조합니다.</p></div></div>'
    '<p>같은 교육 요청이 여러 파일에 나와도 출처는 각각 남깁니다.</p>'
    +actions(link('여섯 파일과 발췌 내용 열기',ax('02_교육요구분석/09_요구이력/01_요구이력_시연.html'),'action')),
    notes())

add('source-cards', '분석', '시스템 지시문과 JSON 출력 기준',
    '<div class="grid two"><div class="surface stack"><h3>출력 형식</h3><p>요구 ID, 요구 내용, 우선순위, 확인 상태, 파일명·위치·근거 문장, 추가 확인 질문을 JSON에 적습니다.</p></div><div class="surface stack"><h3>확인 규칙</h3><p>출처 없는 숫자는 채우지 않습니다. 자료에 있는 사실과 AI의 제안을 구분합니다. 자료가 엇갈리면 두 근거와 추가 확인 질문을 함께 적습니다.</p></div></div>'
    '<p>파일이 바뀌어도 같은 지시문을 사용합니다. 새 자료를 받으면 사용자 요청에서 이번에 확인할 범위를 바꿉니다.</p>'
    +actions(link('시스템 지시문과 JSON 보기',ax('02_교육요구분석/09_요구이력/01_요구이력_시연.html'),'action')),
    notes())

add('codex-skill', '분석', '원문 추출과 검토 대상 구분',
    '<div class="grid two"><div class="surface stack"><h3>파일에서 직접 읽기</h3><p>표 값이나 문단이 추출되면 위치와 짧은 발췌를 함께 기록합니다.</p></div><div class="surface stack"><h3>읽기 어려운 원본</h3><p>구형 HWP는 환경에 따라 HWPX나 PDF로 변환합니다. 글자가 흐린 스캔은 OCR 결과를 보고, 확인이 어려운 숫자를 보류합니다.</p></div></div>'
    '<p>Codex에 추출·검사·저장을 차례로 맡길 수 있습니다. 다음 사람이 같은 위치에서 다시 읽을 수 있는지가 검수 기준입니다.</p>'
    +actions(link('검토할 원본과 결과 열기',ax('02_교육요구분석/09_요구이력/01_요구이력_시연.html'),'action')),
    notes())

add('combine-inputs', '분석', '교육 요구의 JSON 이력',
    '<div class="grid two"><div class="surface stack"><h3>처음 받은 자료</h3><p>요구 ID와 최초 근거를 등록합니다. 예를 들어 자료 취합에 24시간이 든 기록을 원문 위치와 함께 저장합니다.</p></div><div class="surface stack"><h3>후속 확인</h3><p>같은 요구 ID에 확인 상태와 근거를 추가합니다. 누적 JSON에서 어떤 자료가 언제 추가됐는지 확인합니다.</p></div></div>'
    '<p>형식 검사 → 출처 확인 → JSON 이력에 추가 → 변경 내용 비교</p>'
    +actions(link('JSON으로 요구 이력 쌓기',ax('02_교육요구분석/09_요구이력/01_요구이력_시연.html'),'action')),
    notes())

add('needs-signals', '분석', '설계에 반영할 교육 요구 선정',
    '<div class="grid two"><div class="surface stack"><h3>연습 목표의 후보</h3><p>자료를 취합하는 데 시간이 많이 들고, 수치나 기준일을 잘못 옮기면 다시 작업해야 합니다. 팀장이 원문을 대조하는 행동을 우선 연습합니다.</p></div><div class="surface stack"><h3>추가 확인</h3><p>접근이 막힌 파일과 승인 기준은 자료 담당자에게 확인합니다. 업무 시간과 오류의 변화는 교육 전후 기록으로 확인합니다.</p></div></div>'
    +actions(link('교육설계로 넘기기',ax('03_교육과정설계/06_분석기반_설계시연/01_교육설계_시연.html'),'action')),
    notes())

add('skills-model','분석','직무·성과목표 기반 역량 후보',
    '<div class="grid two"><div class="surface stack"><h3>업무의 근거</h3><p>직무기술서의 “실적 취합과 마감 전 수치 검토”를 성과목표인 “오류 재작업 감소”와 대조합니다.</p></div>'
    '<div class="surface stack"><h3>역량 후보와 확인</h3><p>집계 기준 이해, 출처 대조 기술, 누락을 보류하고 문의하는 행동을 제안합니다. 확인된 행동과 추가 관찰이 필요한 행동을 기록합니다.</p></div></div>'
    +actions(link('직무·목표·업무기록 대조 예시',ax('00_강의안내/15_실무자동화와역량설계.html')+'#skills','action')),
    notes())

add('evidence-chain','동향·요구분석','수행 격차와 우선순위',
    '<p class="lead">자료 취합 24시간, 자료 준비도 4/5. 이 근거를 바탕으로 운영지원팀의 원문 대조 업무부터 시험합니다.</p><div class="surface stack"><p>기준선은 건당 132분, 최종 오류 4/20건입니다. 목표 시간과 허용 오류 수준은 현업과 합의합니다.</p></div>'+actions(action('HRD 요구분석 실습',ax('02_교육요구분석/06_요구분석실습/00_요구분석실습.html')+'#analysis')),
    notes(),state='HRD 담당자 시연')

add('intervention-choice', '설계', '요구분석을 학습목표로 전환',
    '<p class="lead">“근거가 확인된 교육 요구 한 가지를 골라, 팀장이 해볼 행동과 수업에서 확인할 결과로 바꿔 주세요.”</p>'
    '<div class="grid two"><div class="surface stack"><h3>AI가 만드는 초안</h3><p>학습목표, 교수학습 활동과 시간, 평가 기준, 현업 지원을 표와 JSON으로 제시합니다.</p></div><div class="surface stack"><h3>담당자가 확인할 것</h3><p>활동의 출발점이 요구분석 근거인지, 교육 뒤 혼자 수행할 수 있는 행동을 평가하는지 확인합니다.</p></div></div>'
    +actions(link('설계 요청문과 예시 열기',ax('03_교육과정설계/06_분석기반_설계시연/01_교육설계_시연.html'),'action')),
    notes())

add('alignment', '설계', '학습목표와 평가 기준 정렬',
    '<p class="lead">처음 보는 월간 보고 자료 3행과 AI 취합표를 받아 7분 안에 채택과 보류를 판단합니다.</p>'
    '<div class="grid two"><div class="surface stack"><h3>채택할 값</h3><p>원문 파일과 셀·행·페이지 중 필요한 출처 위치를 적고 기준일과 단위를 확인합니다.</p></div><div class="surface stack"><h3>보류할 값</h3><p>값이 비었거나 자료끼리 충돌하면 확인 대상으로 남기고 담당자에게 물을 내용을 적습니다.</p></div></div>'
    +actions(link('설계 예시와 채점기준',ax('03_교육과정설계/06_분석기반_설계시연/01_교육설계_시연.html'),'action')),
    notes())

add('scaffolding', '설계', '30분 실습: 시범·연습·독립 수행',
    '<table class="data-table"><thead><tr><th scope="col">시간</th><th scope="col">교수학습 전략</th><th scope="col">할 일</th></tr></thead><tbody><tr><td>6분</td><td>완성 예시</td><td>강사가 숫자 한 행의 출처를 찾아 대조</td></tr><tr><td>9분</td><td>힌트가 있는 연습</td><td>다른 기준일과 빈 값을 찾아 표시</td></tr><tr><td>7분</td><td>독립 수행</td><td>처음 보는 3행을 채택하거나 보류하고 근거 작성</td></tr><tr><td>8분</td><td>오답 검토</td><td>예시 답안과 대조하고 점검 항목 선택</td></tr></tbody></table>'
    +actions(link('설계 JSON 내려받기',ax('03_교육과정설계/06_분석기반_설계시연/01_교육설계_시연.html'),'action')),
    notes())

add('transfer', '설계', '수업 수행과 현업 적용의 확인',
    '<div class="grid two"><div class="surface stack"><h3>수업에서 확인</h3><p>출처, 기준일·단위, 누락·충돌 처리 세 기준을 새 자료에서 확인합니다.</p></div><div class="surface stack"><h3>4주 뒤 확인</h3><p>같은 업무 범위에서 보고 건당 시간과 오류율을 남깁니다. 권한이나 양식이 바뀌었다면 같이 기록합니다.</p></div></div>'
    '<p>수업 평가와 4주 후 업무 기록을 함께 검토해 학습 내용의 현업 적용을 확인합니다.</p>',
    notes())

add('content-demo', '개발', '설계안 기반 교육자료 제작',
    '<div class="grid two"><div class="surface stack"><h3>수업에서 볼 것</h3><p>숫자와 근거를 맞대는 전후 화면을 시각화합니다. 짧은 영상에서는 파일 열기부터 보류 표시까지 클릭 순서를 보여줍니다.</p></div><div class="surface stack"><h3>참가자가 할 것</h3><p>웹브라우저에서 활동지를 열어 판단과 근거를 기록합니다. 같은 원자료를 NotebookLM에 넣어 질문하고 복습용 오디오를 만듭니다.</p></div></div>'
    '<p>콘텐츠 형식이 달라도 ‘빈 값을 0으로 채우지 않는다’는 판단 기준은 같습니다.</p>'
    +actions(link('삽화·영상·활동지 제작 시연',ax('04_교육자료제작/07_콘텐츠제작_시연/01_콘텐츠제작_시연.html'),'action'),link('실습 활동지',ax('02_교육요구분석/06_요구분석실습/08_원본대조_참가자활동지.html'),'action secondary')),
    notes())

add('media-production','개발','이미지 요청문과 영상 장면 설계',
    '<div class="grid two"><div class="surface stack"><h3>이미지</h3><p>원표와 AI 초안의 두 화면이 어떤 역할을 하는지 그림으로 보여줍니다. 실제 숫자와 항목 이름은 원본과 대조해 덧붙입니다.</p></div><div class="surface stack"><h3>짧은 영상</h3><p>원본 파일 열기 → 기준일 확인 → 누락에 보류 표시. 대본을 장면으로 나눈 뒤 script-to-motion으로 연결합니다.</p></div></div>'
    +actions(link('이미지 요청문과 영상 대본',ax('04_교육자료제작/07_콘텐츠제작_시연/01_콘텐츠제작_시연.html'),'action')),
    notes())

add('notebook-audio','개발','원자료를 활용한 복습·음성 자료',
    '<div class="grid two"><div class="surface stack"><h3>Gemini Notebook · NotebookLM</h3><p>설계안과 근거표를 소스로 추가하고, 출처가 달린 질문과 복습용 오디오 개요를 만들어 봅니다.</p></div><div class="surface stack"><h3>음성 변환</h3><p>녹음에서 문자로(STT), 검토한 대본에서 음성으로(TTS) 변환합니다. 로컬 음성과 OpenAI API의 입력·출력을 비교합니다.</p></div></div>'
    +actions(link('음성 샘플과 실행 방법',ax('04_교육자료제작/07_콘텐츠제작_시연/01_콘텐츠제작_시연.html'),'action')),
    notes())

add('break','휴식','휴식 · 16:45 재개',
    '<p class="lead">이어서 참가자 안내와 질의응답, 개인화 메일을 시연합니다.</p>',
    notes(),
    theme='navy',state='16:35–16:45')

add('operations-entry', '운영', '참가자용 워크숍 안내',
    '<div class="grid two"><div class="surface stack"><h3>개발한 화면</h3><p>일정·준비물·활동지·문의 경로를 한 페이지에 배치합니다. 참가자가 공지를 읽고 필요한 자료를 찾을 수 있는지 확인합니다.</p></div><div class="surface stack"><h3>운영 중 기록</h3><p>공지 변경, 자주 받은 질문, 투표, 짧은 후기를 남깁니다. 반복 문의는 다음 공지 초안으로 바꿉니다.</p></div></div>'
    +actions(link('워크숍 안내와 운영 시연',ax('05_교육운영/07_운영페이지_시연/01_워크숍_운영시연.html'),'action')),
    notes())

add('tool-roles','운영','브라우저·Copilot 업무 위임',
    '<div class="grid two"><div class="surface stack"><h3>ego(lite)와 Codex</h3><p>지정한 Space에서 공개 안내를 열고 공지·일정·준비물을 확인합니다. 공지 변경 초안을 검토하고 참가자에게 보이는 화면에서 반영 내용을 확인합니다.</p></div>'
    '<div class="surface stack"><h3>Microsoft 365 Copilot</h3><p>읽기 권한이 있는 문서에서 근거를 찾고 항목·설명·문서·위치 표로 가져옵니다. Codex가 맡은 전달 단계와 담당자가 확인할 단계를 정합니다.</p></div></div>'
    +actions(link('브라우저·Copilot 요청문',ax('00_강의안내/15_실무자동화와역량설계.html')+'#browser','action')),
    notes())

add('live-edit','교육 운영','활동지를 바로 찾을 수 있는 교육 공지',
    '<p>2차시 공지에 활동지 위치를 추가합니다. Codex에 문구 수정을 요청하고 참가자 화면에서 링크와 내용을 확인합니다.</p><div class="stack"><div><p class="mini-label">현재 공지의 첫 문장</p><p>2차시에는 자료 취합, 보고 초안, 검토 중 먼저 시험할 일을 고릅니다.</p></div><div class="surface"><p class="mini-label">작업 사본에 넣을 문장</p><p class="quote compact">2차시에는 학습자료에서 「02_팀장과제선정_활동지」를 열어 주세요. 월간 보고 사례를 읽고 먼저 시험할 일 하나를 고릅니다.</p></div></div>'+actions(action('두 화면 예비 시연',ax('04_교육자료제작/07_혼합문서시연/07_두화면운영.html')),prompt_button('공지 수정 요청문','ops',False),action('팀장이 받는 교육 공지',ops_viewer)),
    notes(resources=[('운영 직접 실행 안내',ax('05_교육운영/05_직접실행하기.md'))]),
    state='수정·확인·게시')

add('live-interaction','교육 운영','질문·답변의 등록과 공유',
    '<p>참가자가 질문을 남기면 강사가 답합니다. 참가자 화면으로 돌아가 답변이 도착했는지 확인합니다.</p><div class="stack"><div class="surface"><p class="mini-label">참가자가 보낼 질문 예시</p><p class="quote compact">“연습할 때 우리 팀 실적표를 써도 되나요?”</p></div><div><p class="mini-label">진행자가 보낼 답변 예시</p><p>“수업에서는 활동지의 월간 보고 사례를 씁니다. 현업에서 팀 자료로 시험할 때는 자료 담당자에게 파일 사용 가능 여부를 먼저 확인해 주세요.”</p></div></div>'+actions(action('같은 브라우저에서 두 화면 열기',ax('04_교육자료제작/07_혼합문서시연/07_두화면운영.html')),action('질문을 주고받을 운영 페이지',ops_viewer+'#interaction')),
    notes(resources=[('운영 화면',ops_viewer),('직접 확인할 조건',ax('05_교육운영/02_준비자료/02_운영검토목록.md'))]),
    state='실제 연결 상태에서 확인')

add('operations-handoff','운영','수신자별 교육 안내와 피드백 메일',
    '<div class="grid two"><div class="surface stack"><h3>교육 안내</h3><p>XLMultimail 3.0의 이름 {4}·과정 {5}·일시 {6}·장소 {7}을 수신자별 값으로 채웁니다. Classic Outlook 미리보기에서 받는 사람과 제목·본문을 확인합니다.</p></div>'
    '<div class="surface stack"><h3>교육 후 답장</h3><p>수신자가 남긴 질문을 반영해 후속 안내를 작성합니다. 바로 실행할 행동과 참고 자료를 제시하고, 반복 문의는 공지에 반영합니다.</p></div></div>'
    +actions(link('엑셀멀티메일 시연',ax('05_교육운영/07_운영페이지_시연/02_개인화_메일시연.html'),'action'),prompt_button('운영 기록 요약','ops-summary')),
    notes())

case_feedback = {row['response_id']:row for row in read_csv(AX / profile_folder / '03_후기별결과.csv')}

add('evaluation-cohorts', '평가', '평가 질문별 자료와 분석 방법',
    '<div class="grid two"><div class="surface stack"><h3>반응</h3><p>웹 설문·현장 응답·게시판 질문을 모읍니다. 중복과 결측을 확인하고 응답 수와 평균을 봅니다. 후기는 KOTE 감정 점수와 문장 임베딩 군집으로 살펴봅니다.</p></div><div class="surface stack"><h3>행동과 성과</h3><p>행동의 관계는 구조방정식, 비교집단이 있는 전후 변화는 매칭과 이중차분에서 살펴봅니다.</p></div></div>'
    +actions(link('평가 방법별 시연 열기',ax('06_교육결과분석/16_평가방법_시연/01_평가방법_시연.html'),'action')),
    notes())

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
        '<p class="response-instruction">대표점이나 응답 번호를 선택해 원문을 읽습니다. 수업에서 개선할 부분을 찾습니다.</p>'
        '<label class="response-picker" for="reaction-response-select">응답 번호 '
        '<select id="reaction-response-select">' + ''.join(options) + '</select></label>'
        '<div id="reaction-response-cards" role="status" aria-live="polite" aria-atomic="true">'
        + ''.join(cards) + '</div></div></div>'
    )

add('reaction','교육 결과','후기 원문에서 찾은 개선 요구',
    feedback_explorer()
    + actions(action('Python 실행하고 대표점 누르기',profile_viewer+'#run-clusters'),copy_controls('군집 Python 코드','ax-cluster-python','VS Code의 .py 파일','코드·자료'),command_button('Windows에서 반응 분석','reaction-win','Windows PowerShell')),
    notes(resources=[('반응 문항별 그래프',ax('06_교육결과분석/04_완성자료/20_반응.svg')),('군집 Python 실행 안내',profile_viewer+'#run-clusters'),('새 문장의 E5 임베딩 생성',profile_viewer+'#embed-text'),('문항별 실제 표',ax('06_교육결과분석/04_완성자료/03_반응_문항별집계.csv')),('주관식 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv'))]),
    source=link('반응 문항별 평균·결측',quant_viewer),state='질문 1 · 교육 경험')

add('regression', '평가', '문항과 변수 간 관계: 구조방정식',
    '<div class="grid two"><div class="surface stack"><h3>질문</h3><p>수업이 도움이 됐다고 느낀 사람은 적용 자신감도 높은가요? 적용 자신감과 실제 업무 행동은 어느 정도 관련 있나요?</p></div><div class="surface stack"><h3>필요한 자료</h3><p>개념마다 여러 문항이 필요합니다. 문항이 개념을 잘 측정하는지 확인한 뒤, 개념 사이의 관계를 추정합니다.</p></div></div>'
    '<p>인과 해석에는 설계와 자료가 뒷받침돼야 합니다. 교육 전후 업무 지표를 비교하는 질문은 다음 장에서 다룹니다.</p>'
    +actions(link('문항·관계 설계와 비교 방법 보기',ax('06_교육결과분석/16_평가방법_시연/01_평가방법_시연.html'),'action')),
    notes())

pair_example = next(row for row in read_csv(QDIR / '17_생산성_완전관측쌍.csv') if row['pair_id']=='AX_M001')

add('matching','교육 결과','비슷한 팀끼리 비교한 보고 시간',
    '<p class="lead">교육 전 특성이 비슷한 참여팀과 미참여팀을 짝지었습니다. 그중 한 쌍의 업무기록을 예로 들어 계산했습니다.</p>'
    + '<table class="data-table large-table"><thead><tr><th>비교한 두 팀</th><th>교육 전</th><th>추적 시점</th><th>보고 한 건당 절약한 시간</th></tr></thead><tbody>'
    + ''.join(f'<tr><td>{role}</td><td>{float(pair_example[key+"_pre"]):.1f}분</td><td>{float(pair_example[key+"_post"]):.1f}분</td><td>{-float(pair_example[key+"_change"]):.1f}분</td></tr>' for role,key in [('교육 참여팀','treated'),('미참여 비교팀','control')])
    + '</tbody></table><p>이 두 팀은 모두 빨라졌습니다. 다른 쌍에서도 두 팀의 변화를 각각 구한 뒤 평균을 비교합니다.</p>'
    + '<p class="small">전체 30쌍 중 두 시점의 기록이 있는 쌍은 처리시간 25쌍, 행동 점수 27쌍입니다. 짝을 지은 뒤에도 교육 전 보고 시간에는 차이가 남았습니다.</p>',
    notes(resources=[('예로 든 두 팀의 시간 기록',ax('06_교육결과분석/04_완성자료/17_생산성_완전관측쌍.csv')),('교육 전 집단 차이 그래프',ax('06_교육결과분석/04_완성자료/21_균형.svg')),('균형 표',ax('06_교육결과분석/04_완성자료/07_공변량균형.csv')),('표본과 결측',ax('06_교육결과분석/04_완성자료/10_표본과결측.csv'))]),
    source=link('비교한 두 팀의 원자료',ax('06_교육결과분석/04_완성자료/17_생산성_완전관측쌍.csv')),state='보고 한 건에 쓴 시간')

add('did','교육 결과','참여팀의 보고 시간 추가 단축: 건당 12.21분',
    '<div class="chart-layout">' + chart(QDIR/'23_생산성변화.svg','ax-productivity','두 시점의 기록이 있는 25쌍에서 참여팀과 비교팀의 건당 보고 시간 변화')
    + '<div class="stack"><h3>25쌍의 평균</h3>'
    + f'<p>참여팀은 건당 <strong>{abs(q["productivity"]["mean_change_treated"]):.2f}분</strong>, 비교팀은 <strong>{abs(q["productivity"]["mean_change_control"]):.2f}분</strong> 단축.</p>'
    + '<h3>오류도 줄었을까요?</h3><p>오류율 변화 차이는 −4.23%p. 추정 구간에 0을 포함해 품질 개선 여부는 판단을 유보합니다.</p>'
    + f'<p class="small">행동 점수는 참여자가 {q["behavior"]["estimate"]:.2f}점 더 상승(27쌍). 교육 전부터 남은 집단 차이도 함께 고려합니다.</p></div></div>'
    + actions(jump('다음 기수 개선안','joint-reading')),
    notes(resources=[('질문별 변화 결과와 표본',ax('06_교육결과분석/04_완성자료/08_질문별_변화차이.csv')),('가정 민감도',ax('06_교육결과분석/04_완성자료/15_가정민감도.csv'))]),
    source=link('DID는 같은 표본의 두 변화 비교',quant_viewer),state='질문 2·3 · 조건을 붙여 읽기')

add('rdd','교육 결과','선발 기준점 주변의 변화 비교',
    '<div class="chart-layout">' + chart(XDIR/'08_결과/13_RDD기준점.svg','extension-rdd','지원자 800명을 다룬 심화 사례에서 교육 배정선 60점에서 두 집단의 결과를 비교한 그래프')
    + '<div class="stack"><p class="small">심화 사례 · 지원자 800명</p><p>지원 필요 점수가 60점 이상이면 교육을 받는 경우입니다. 경계 양옆에서 추정한 교육 후 점수를 읽습니다.</p>'
    + f'<p><strong>60점 주변에서 {rq["primary"]["estimate"]:.2f}점 차이</strong><br>48~72점에 있는 314명 기준</p>'
    + '<p class="small">범위를 52~68점으로 좁히면 추정 구간에 0이 들어갑니다. 어느 범위를 비교했는지 함께 보고합니다.</p>'
    + jump('본 강의 개선안으로','joint-reading') + '</div></div>',
    notes(resources=[('RDD 확장 읽는 법',ax('06_교육결과분석/06_확장사례/02_지원자800명_기준점분석/00_AX에서_읽는법.md')),('보존한 RDD 결과',ax('06_교육결과분석/06_확장사례/02_지원자800명_기준점분석/00_RDD만_읽을요약.json'))]),
    state='선택 확장 · 별도 자료')

emotion_example = next(row for row in kote_examples if row['document_id']=='SYN_EMO_02')

add('kote','교육 결과','후기에 함께 담긴 만족과 걱정',
    '<div class="grid two"><div class="surface stack"><p class="small">후기 예문</p><p class="quote compact">“' + escape(emotion_example['text']) + '”</p></div>'
    + '<div class="stack"><h3>KOTE가 표시한 감정 후보</h3><div class="emotion-scores">'
    + ''.join(f'<div class="emotion-row"><span>{escape(row["label"])}</span><b>{row["score"]:.3f}</b></div>' for row in emotion_example['top_three'])
    + '</div><p class="small">44개 감정에 각각 점수를 매깁니다. 이 예시의 표시 기준은 0.4점 이상입니다.</p></div></div>'
    + '<p>원문에서 필요한 지원을 확인합니다. 이 응답자는 현업에서 연습할 시간을 걱정하고 있습니다.</p>' + jump('본 강의 개선안으로','joint-reading'),
    notes(resources=[('텍스트 확장 읽는 법',ax('06_교육결과분석/06_확장사례/01_후기600건_실행본/00_AX에서_읽는법.md')),('보존한 실제 결과',text_viewer),('원저자 논문','https://aclanthology.org/2024.lrec-main.1499/')]),
    state='선택 확장 · 기존 실제 모형 결과')

topic_two = next(row for row in stm['topics'] if row['topic']==2)
representative = next(row for row in topic_docs if row['topic']=='2')
rep_sentence = next(line for line in representative['text'].split('. ') if '로그인' in line).rstrip('.') + '.'

add('stm-topics','교육 결과','후기 600건의 반복 주제',
    '<div class="grid two"><div class="stack"><p class="small">심화 사례 후기 600건 · STM 주제모형</p><h3>두 번째 주제를 구별해 준 단어</h3><p class="quote compact">' + escape(' · '.join(topic_two['frex_words'].split(' · ')[:4])) + '</p></div>'
    + '<div class="surface stack"><h3>대표 후기에서 찾은 한 문장</h3><p class="quote compact">“' + escape(rep_sentence) + '”</p></div></div>'
    + '<p>이 단어들과 후기를 읽고 주제에 <strong>‘접속과 자료 준비’</strong>라는 이름을 붙였습니다. 다음 수업 전 계정과 파일 접근을 점검하는 운영 개선안으로 연결합니다.</p>',
    notes(resources=[('대표 원문과 모형 결과',text_viewer)]),
    state='선택 확장 · 별도 600문서')

add('stm-covariates','교육 결과','AI 사전 경험에 따른 지원 요구',
    '<div class="chart-layout">' + chart(TDIR/'07_실행결과/04_차트/02_STM_사전경험차이.svg','extension-stm','심화 사례 후기 600건. 교육 전 AI 경험에 따른 후기 주제 비중 차이')
    + '<div class="stack"><p class="small">심화 사례 후기 600건 · 직무와 근속 고려</p><p>AI 사용 경험이 없는 사람의 후기에서 <strong>기초·단계별 설명</strong>의 비중이 14.12%p 더 높았습니다.</p>'
    + '<p>경험이 있는 사람의 후기에서는 <strong>행동 관찰·피드백</strong> 비중이 10.16%p 더 높았습니다.</p>'
    + '<p class="small">다음 기수 제안 · 첫 사용자를 위한 시작 예시와, 경험자를 위한 피드백 사례를 각각 시험해 봅니다.</p></div></div>',
    notes(resources=[('기존 STM 수치',ax('06_교육결과분석/06_확장사례/01_후기600건_실행본/17_발표용핵심.json')),('STM 공식 방법 문서','https://www.jstatsoft.org/article/view/v091i02')]),
    state='선택 확장 · 공변량과 관련성')

office=next(x['top_words'] for x in content_words if x['content_level']=='office' and x['topic']=='1')
frontline=next(x['top_words'] for x in content_words if x['content_level']=='frontline' and x['topic']=='1')
text_examples = {row['document_id']:row for row in read_csv(TDIR / '02_교육후기.csv')}
def feedback_sentence(doc_id, role, words):
    excerpt = text_examples[doc_id]
    assert excerpt['role_pre'] == role
    return next(line for line in excerpt['text'].split('. ') if words in line).rstrip('.') + '.'

office_excerpt = feedback_sentence('SYN_TXT_0004','office','기획 보고서')
frontline_excerpt = feedback_sentence('SYN_TXT_0006','frontline','생산 현장의 품질')

add('stm-content','교육 결과','직무별 후기와 교육 사례 선택',
    '<div class="grid two"><div class="surface stack"><h3>사무 직무 후기</h3><p class="quote compact">“' + escape(office_excerpt) + '”</p><p class="small">후기 발췌</p></div>'
    + '<div class="surface stack"><h3>현장 직무 후기</h3><p class="quote compact">“' + escape(frontline_excerpt) + '”</p><p class="small">후기 발췌</p></div></div>'
    + '<p>직무별로 필요한 현업 적용 사례를 구분합니다. 다음 수업에 사용할 업무 사례는 해당 팀과 확인합니다.</p>'
    + jump('본 강의 개선안으로','joint-reading'),
    notes(resources=[('직무가 표시된 후기 원문',ax('06_교육결과분석/06_확장사례/01_후기600건_실행본/02_교육후기.csv')),('표현 차이의 원본 표',ax('06_교육결과분석/06_확장사례/01_후기600건_실행본/07_실행결과/02_STM/05_직무별표현_별도모형.csv'))]),
    state='선택 확장 · 직무별 후기')

add('joint-reading','교육 결과','교육 개선과 현업 지원의 역할',
    '<table class="data-table"><thead><tr><th>후기에 나온 말</th><th>누가 무엇을 바꿀까?</th></tr></thead><tbody>'
    + '<tr><td>“오류 검토는 더 연습해야겠습니다.”<br><span class="small">응답 6번에서 발췌</span></td><td>교육 담당자 · 원문 대조 후 빈칸·단위 예외를 판단하는 연습 추가</td></tr>'
    + '<tr><td>“다시 확인할 시간이 부족했습니다.”<br><span class="small">응답 4번에서 발췌</span></td><td>강사 · 답을 쓴 뒤 다시 확인할 시간을 수업 안에 배정</td></tr>'
    + '<tr><td>“권한과 표준 양식이 해결되지 않아 현업 적용이 걱정됩니다.”<br><span class="small">응답 12번</span></td><td>현업 책임자 · 팀이 쓸 파일 권한과 공통 양식을 미리 준비</td></tr>'
    + '</tbody></table><p>교육 담당자는 오류 검토 연습과 원문 대조 시간을 활동지에 반영합니다. 파일 권한과 표준 양식은 현업 책임자와 준비합니다.</p>'
    + actions(prompt_button('개선안 작성 요청문','improve'),prompt_button('후기별 지원안 요청문','ax-profile'),action('후기 원문 열기',profile_viewer)),
    notes(resources=[('후기 원문과 분류 초안',ax('06_교육결과분석/04_완성자료/04_반응_원문검토초안.csv')),('AX 후기 프로파일 분석값과 원문',profile_viewer)]),
    state='질문 4 · 개선안 제안')

add('report','보고·현업 적용','결과보고: 다음 기수 개선과 과정 확대',
    '<div class="grid two"><div class="stack"><h3>AI에 건넬 자료</h3><p>앞에서 작성한 평가 메모, 요구분석·설계안, 운영 요약, 후기 원문과 계산표</p><p class="small">결과보고 요청문 발췌</p><p>“첫머리에 지금 바꿀 일, 그 판단을 뒷받침하는 수치, 추가 자료가 있어야 결정할 일을 적어 주세요.”</p></div>'
    + '<div class="surface stack"><h3>교육 책임자에게 올릴 제안</h3><p><strong>다음 기수</strong><br>오류 검토 연습 시간을 배정하고, 교육 전에 파일 권한을 확인합니다.</p>'
    + '<p><strong>과정 확대</strong><br>건당 보고 시간의 추가 단축은 12.21분. 품질 개선은 추가 확인이 필요합니다. 최종 오류율과 원문 대조 기록을 확인한 뒤 확대 여부를 결정합니다.</p></div></div>'
    + actions(prompt_button('결과보고 요청문','report'),action('결과보고서 열기',ax('07_결과보고/04_완성자료/02_최종결과보고서.html')),action('Word 내려받기',ax('07_결과보고/04_완성자료/03_최종결과보고서.docx'))),
    notes(resources=[('Markdown 보고서',ax('07_결과보고/04_완성자료/01_최종결과보고서.md'))]),
    state='팀장 교육 결과보고')

worksheet_scenes = read_json(S3 / '04_완성자료/03_교육자료_구성.json')['slides']
original_cue = next(scene['activity'] for scene in worksheet_scenes if scene['id'] == 'AX05')
revision_text = (S7 / '04_완성자료/05_차기활동지_개정예시.md').read_text(encoding='utf-8')
revised_cue, = (line for line in revision_text.splitlines() if line.startswith('먼저 3분 동안'))

add('take-home','보고·현업 적용','차기 활동지 개정과 업무 활용 팁',
    f'<div class="grid two"><div class="stack"><h3>기존 활동지</h3><p class="quote compact">“{escape(original_cue)}”</p></div>'
    + f'<div class="surface stack"><h3>다음 기수 · 같은 4분</h3><p class="quote compact">“{escape(revised_cue)}”</p></div></div>'
    + '<p><strong>내 업무에 적용하기</strong>　다음 교육에서 AI에 맡길 초안과 직접 대조할 자료를 한 가지씩 정합니다. 예: 반복 문의의 답변 초안 → 실제 운영 공지와 대조.</p>'
    + actions(action('개정 활동지 열기',ax('04_교육자료제작/04_완성자료/02_AX과제선정_학습활동.html')+'?edition=next#AX05'),prompt_button('활동지 수정 요청문','redesign'),action('전체 실습 자료',ax('00_강의안내/02_시연따라보기.html'))),
    notes(resources=[('개정 지시문과 근거 · 기록 예시',ax('07_결과보고/04_완성자료/05_차기활동지_개정예시.md'))]),
    theme='navy',state='내 자료로 이어서 실행')



# 본 강의의 마지막 장면에서 바로 꺼내 쓰는 현업 적용 예시.
WORK_TIPS = [
    ('daily-intel', '현대제철 데일리 인텔리전스',
     '기존 구현 사례', '사업 판단에 필요한 변화를 매일 선별',
     '공개 기사·정책 수집 → 사업 관련성 선별 → 원문 확인 → 같은 사건 통합 → 메일 검수',
     '기사의 사실, 업무 영향에 대한 해석, 다음 확인 질문을 나눠 적습니다. 발행일과 발송 기록으로 중복 배포를 막습니다.'),
    ('ai-od', 'AI·OD 동향분석 메일',
     '교육·조직문화 업무', '읽은 정보를 현업의 작은 실험으로',
     '제품 변화·연구·조직개발 사례 수집 → 근거와 적용 조건 확인 → HTML 메일 초안 → 검토 후 배포',
     '이번 주 변화 3건, 현업 질문 1개, 작은 실험 1개로 구성합니다. 독자의 사용 결과와 추가 질문을 다음 편에 반영합니다.'),
    ('github-trending', '생성형 AI 관련 GitHub Trending',
     '주기적으로 점검', '새 도구를 발견하고 업무에 맞는지 판단',
     'Today·This week 비교 → README·최근 변경 확인 → Windows 조건 확인 → 예제 입력으로 시험',
     '기능과 입력·출력을 보고 관심·시험·보류로 나눕니다. 다음 점검에서는 새 후보와 바뀐 점을 확인합니다.'),
    ('x-watch', 'X에서 동향 살펴보기',
     '빠른 신호와 원출처', '게시물에서 발견한 주장을 공식 자료와 대조',
     '계정·기간·키워드 설정 → 게시물과 원출처 저장 → 같은 발표 통합 → 확인 상태 구분',
     '확인된 변화, 개인 의견, 미확인 주장을 구분합니다. 업무에 영향을 줄 신호와 더 확인할 질문을 남깁니다.'),
    ('skill-search', '필요한 기능을 GitHub에서 찾아 AI에 연결',
     '도구·스킬 확장', '입력과 원하는 출력부터 정하고 한 가지씩 적용',
     '업무 정의 → 저장소 비교 → 구성 파일 확보 → 프로젝트에 연결 → 예제 입력으로 확인',
     '스킬은 SKILL.md와 참조자료·스크립트·자산을 함께 확보합니다. Codex에서 /skills로 확인하고 $스킬이름으로 호출합니다. ChatGPT 앱은 Skills에서 선택하고 입력 파일을 연결합니다.'),
]
tip_cards = []
for number, (key, title, label, purpose, flow, detail) in enumerate(WORK_TIPS, 1):
    tip_cards.append(
        f'<article class="work-tip" aria-labelledby="tip-{key}"><p class="tip-index">{number:02d} · {escape(label)}</p>'
        f'<h4 id="tip-{key}">{escape(title)}</h4><p class="tip-purpose">{escape(purpose)}</p>'
        f'<p class="tip-flow">{escape(flow)}</p><p>{escape(detail)}</p>'
        + actions(prompt_button('요청문', key))
        + '</article>'
    )
next(item for item in slides if item['id'] == 'take-home')['content'] += (
    '<section class="work-tips" id="work-tips" aria-labelledby="work-tips-title">'
    '<header><p class="eyebrow">추가 활용 팁</p><h3 id="work-tips-title">동향을 읽고, 메일로 정리하고, 필요한 기능을 붙입니다.</h3>'
    '<p>공개자료 수집 → AI 정리 → 담당자 검토 → 확정본 배포 → 독자 반응 반영. 반복할 순서를 먼저 정하고 자동화로 연결합니다.</p></header>'
    '<div class="work-tip-grid">' + ''.join(tip_cards) + '</div>'
    '<div class="work-tips-start"><h4>Windows에서 바로 시작하기</h4>'
    '<p>설정 양식을 Excel에서 열어 관심주제와 수집범위를 바꿉니다. ChatGPT에 양식을 첨부하거나 Codex에 파일 경로를 알려준 뒤 위 요청문을 사용하세요. Edge에서 원문을 대조하고, 메일은 Outlook 또는 XLMultimail 미리보기로 확인합니다.</p>'
    + actions(action('동향 수집 설정 양식 내려받기', ax('00_강의안내/22_동향수집_설정양식.csv')),
              action('활용 절차와 전체 요청문', ax('00_강의안내/21_실무활용팁.md')))
    + '<p class="small">설정 양식의 주기와 주제는 실습 예시입니다. 내 업무에 맞게 바꾸고, 결과는 개인 폴더 _learner/업무동향/에 저장합니다.</p></div></section>'
)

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
    'daily-intel':('현대제철 데일리 인텔리전스 초안',AX/'00_강의안내/21_실무활용팁.md',0),
    'ai-od':('AI·OD 동향분석 메일 초안',AX/'00_강의안내/21_실무활용팁.md',1),
    'github-trending':('생성형 AI 관련 GitHub Trending 점검',AX/'00_강의안내/21_실무활용팁.md',2),
    'x-watch':('X의 동향과 원출처 대조',AX/'00_강의안내/21_실무활용팁.md',3),
    'skill-search':('GitHub 도구·스킬 검색과 AI 연결',AX/'00_강의안내/21_실무활용팁.md',4),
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
analysis_inputs=items('02_교육요구분석',['01_팀장과팀_사전명부.csv','02_부서별_교육요청.csv','03_교육요구조사.csv','04_팀장_인터뷰.csv','05_팀업무_사전기록.csv','06_업무지표_정의.csv','07_교육동향_조사보고서.md','08_분석조건.md'])
design_inputs=items('03_교육과정설계',['01_교육요구분석_보고서.md','02_개입선정_검토표.md','03_교육설계조건.md','04_교수학습_참고자료.md','05_대표팀_업무자료.md'])
reaction_inputs=items('06_교육결과분석',['01_교육참여.csv','02_교육후_설문.csv','07_변수와분석기준.md'])+[resource('06_분석실행.py',ax('06_교육결과분석/06_분석실행.py'))]
quant_inputs=items('06_교육결과분석',['01_교육참여.csv','03_다면평가.csv','04_행동점수_패널.csv','05_팀업무지표_패널.csv','06_사전명부_분석용.csv','07_변수와분석기준.md'])+[resource('06_분석실행.py',ax('06_교육결과분석/06_분석실행.py'))]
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
    'report':{'groups':[{'label':'기본 자료 8개와 검토한 평가 메모','items':items('07_결과보고',['01_교육요구분석_보고서.md','02_교육과정_설계안.md','03_교육운영_요약.json','04_평가요약.json','05_개선안_작성기준.md','06_반응_원문검토초안.csv','07_후기프로파일_분석요약.json','08_후기별_모델결과.csv'])+[resource('내 평가 메모 또는 예시 결과해설',ax('06_교육결과분석/04_완성자료/02_질문별_결과해설.md'))]}],'handoff':'07_최종결과보고서_내결과.md로 저장하세요. Word 파일도 만들었다면 열어서 두 파일의 수치와 표를 비교합니다.'},
}
for key, *_ in WORK_TIPS:
    prompt_inputs[key] = {
        'groups': [{'label': '관심주제와 수집범위를 바꿀 공통 입력 파일', 'items': [
            resource('동향 수집 설정 양식', ax('00_강의안내/22_동향수집_설정양식.csv')),
            resource('활용 절차와 원문 요청', ax('00_강의안내/21_실무활용팁.md'))]}],
        'handoff': '설정 양식의 해당 행을 바꾸고 요청문의 대괄호를 채우세요. 원문과 대조한 초안·검토표를 _learner/업무동향/에 저장합니다.'
    }
for key,info in prompt_inputs.items():
    prompts[key].update(info)
    prompts[key]['target'] = 'Codex 입력창' if key == 'codex' else ('ChatGPT Enterprise 대화' if key == 'research' else 'AI 대화 입력창')

# 같은 분석 코드와 입력을 쓰되, 시연을 반복할 때마다 개인 결과 폴더를 새로 만든다.
demo_dir = '08_실습산출물/05_AX시연'
reaction_args = f'"{(S6 / "06_분석실행.py").relative_to(ROOT).as_posix()}" --mode reaction --no-plots --output-dir "$out"'
reaction_command = f'python {reaction_args}'
win_reaction = f'$out = "{demo_dir}/06_reaction_$([guid]::NewGuid())"; ' + r'.\.venv-ax\Scripts\python.exe ' + reaction_args
command_specs = {
    'invoke-skill': ('공개 리서치 스킬 호출어', 'Codex 입력창', '$literature-review', S1, '호출어 다음 줄에 조사할 주제와 자료를 입력합니다.'),
    'start-cli': ('Codex 시작', 'Windows PowerShell', 'codex.cmd', S1, 'HRDLecture-Kyowon 폴더의 PowerShell에서 실행해 Codex 입력창을 엽니다.'),
    'list-skills': ('프로젝트 스킬 목록', 'Codex 입력창', '/skills', S1, 'literature-review의 프로젝트 경로를 확인합니다.'),
    'reaction-win': ('반응 분석', 'Windows PowerShell', win_reaction, S6, '저장소 루트의 .venv-ax에 분석 패키지를 준비한 뒤 실행합니다. 가상환경의 Python을 직접 사용합니다. 실행 후 $out의 01_평가요약.json에서 응답자 수와 진행 속도 점수를 확인합니다.')
}
cluster_source = AX / profile_folder / '09_임베딩군집_스니펫.py'
prompts['ax-cluster-python'] = {
    'kind':'python', 'title':'저장한 E5 벡터로 후기 군집 재현', 'target':'VS Code의 .py 파일',
    'text':cluster_source.read_text(encoding='utf-8'), 'source':'../../'+cluster_source.relative_to(ROOT).as_posix(),
    'groups':[{'label':'Python 실습 입력·실행 안내', 'items':[
        resource('저장된 E5 문장 벡터',ax(profile_folder+'05_문장별모델값.json')),
        resource('교육 후 설문 CSV',ax('06_교육결과분석/02_준비자료/02_교육후_설문.csv')),
        resource('군집 코드 실행 순서',profile_viewer+'#run-clusters'),
        resource('새 문장의 E5 임베딩 생성',profile_viewer+'#embed-text')]}],
    'handoff':'저장소를 작업 폴더로 열고 Python 파일을 실행합니다. 다운로드 실습은 설문 CSV·벡터 JSON과 코드를 같은 작업 폴더에 둡니다. 출력한 군집도.svg를 열고 문장별_군집.csv에서 대표 원문·응답 ID를 골라 다음 기수 개선안에 옮깁니다.',
}
for key, (title, target, command, stage, handoff) in command_specs.items():
    assert command in (stage / '05_직접실행하기.md').read_text(encoding='utf-8'), f'복사 명령의 실행 안내 원문 누락: {key}'
    prompts[key] = {'title': title, 'target': target, 'text': command, 'kind': 'command',
                    'source': ax(f'{stage.name}/05_직접실행하기.md'), 'handoff': handoff}

assert len(slides)==len(EXPECTED_SLIDE_IDS)
assert [s['id'] for s in slides]==EXPECTED_SLIDE_IDS,'장면 ID와 순서를 확인하세요.'
for button in re.findall(r'data-(?:prompt|copy-key)="([^"]+)"',''.join(s['content'] for s in slides)):
    assert button in prompts,button


EXTENSION_IDS = ('rdd','kote','stm-topics','stm-covariates','stm-content')
SCREEN_STAGES = {
    'one-case': 'start', 'evidence-chain': 'research', 'research-question': 'needs',
    'intervention-choice': 'design', 'content-demo': 'content', 'live-edit': 'operations',
    'operations-handoff': 'operations', 'evaluation-cohorts': 'evaluation', 'report': 'report',
}

def slide_html(s,index):
    route='extension' if s['id'] in EXTENSION_IDS else 'core'
    heading='h1' if index==0 else 'h2'
    title=escape(s['title']).replace('\n','<br>')
    screen_stage = SCREEN_STAGES.get(s['id'])
    screen_link = (
        link('실제 앱 조작 화면', ax('00_강의안내/02_시연따라보기.html') + '#' + screen_stage + '-screenshots')
        if screen_stage else ''
    )
    source = ' · '.join(filter(None, [s['source'], screen_link]))
    inline=f'<details class="notes-inline"><summary>참고 자료</summary>{s["note"]}</details>'
    # 출처와 표본 등 해석에 필요한 정보만 하단에 둔다.
    display_state = s['id'] in {'opening','baseline','break','evaluation-cohorts','reaction',
                                'regression','did','rdd','kote','stm-topics','stm-covariates',
                                'stm-content','joint-reading'}
    state = f'<span class="state">{escape(s["state"])}</span>' if display_state and s['state'] else ''
    return f'''<section id="{s['id']}" class="slide {s['theme']}" data-route="{route}" data-section="{escape(s['section'])}" data-title="{escape(s['title'].replace(chr(10),' '),quote=True)}" aria-labelledby="{s['id']}-title">
<header><p class="eyebrow">{escape(s['eyebrow'])}</p><{heading} id="{s['id']}-title" tabindex="-1">{title}</{heading}></header>
<div class="content">{s['content']}</div>
<footer><div class="source">{source}</div>{state}</footer>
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
manifest={'slide_count':len(slides),'slides':[{'id':s['id'],'section':s['section'],'title':s['title'].replace('\n',' '),'state':s['state']} for s in slides],'prompts':{k:{'characters':len(v['text']),'source':v['source']} for k,v in prompts.items() if k in prompt_specs},'commands':{k:{'target':v[1],'source':prompts[k]['source']} for k,v in command_specs.items()},'code_snippets':{'ax-cluster-python':{'source':prompts['ax-cluster-python']['source'],'sha256':hashlib.sha256(cluster_source.read_bytes()).hexdigest()}},'graphs':svg_sources,'html_bytes':len(html.encode('utf-8')),'static_assets_embedded':False,'runtime_assets_local':True,'validation_scope':'정적 소스 생성. 브라우저 관찰은 별도 검증 기록을 따릅니다.','browser_validation_record':None,'scenario_id':'자료01','course_id':'과정01','workshop_minutes':sum(int(row[2]) for row in agenda),'optional_extension_ids':list(EXTENSION_IDS),'prior_execution_scope':'지원자 800명 자료와 후기 600건은 팀장 240팀 자료와 각각 별도로 분석했습니다.'}
# The lecture and distributed guide share this data and the same vertical document.
LESSON_STAGES = {
    'start': ['opening', 'instructor', 'today', 'one-case'],
    'research': [],
    'needs': ['baseline', 'research-question', 'source-cards', 'codex-skill',
              'combine-inputs', 'needs-signals', 'skills-model', 'evidence-chain'],
    'design': ['intervention-choice', 'alignment', 'scaffolding', 'transfer'],
    'content': ['content-demo', 'media-production', 'notebook-audio', 'break'],
    'operations': ['operations-entry', 'tool-roles', 'live-edit', 'live-interaction', 'operations-handoff'],
    'evaluation': ['evaluation-cohorts', 'reaction', 'regression', 'matching', 'did',
                   'rdd', 'kote', 'stm-topics', 'stm-covariates', 'stm-content', 'joint-reading'],
    'report': ['report', 'take-home'],
}
lesson_stage = {lesson_id: stage for stage, ids in LESSON_STAGES.items() for lesson_id in ids}
assert len(lesson_stage) == len(slides) and set(lesson_stage) == set(EXPECTED_SLIDE_IDS)

PRACTICE_SOURCE = AX / '00_강의안내/23_파일과프롬프트_연결.json'
practice_flow = read_json(PRACTICE_SOURCE)
assert practice_flow.get('schemaVersion') == 1 and practice_flow.get('courseId') == '과정01', '실습 연결의 과정·스키마 오류'
assert isinstance(practice_flow.get('stages'), dict), '실습 연결의 단계 목록이 없습니다.'
assert set(practice_flow['stages']) == set(LESSON_STAGES), '실습 연결의 단계가 강의와 다릅니다.'

def practice_source(path, project_skill=False):
    assert isinstance(path, str) and path and not re.search(r'[\\\\\x00\r\n?#:]', path), path
    parts = path.split('/')
    assert all(part not in ('', '.', '..') for part in parts), path
    assert re.match(r'^[0-9]{2}_', parts[0]) or (project_skill is True and re.match(r'^\.agents/skills/(literature-review|script-to-motion)/', path) and path.endswith('.md')), path
    target = ROOT.joinpath(*parts)
    assert target.is_file(), f'실습 연결 파일 누락: {path}'
    return target

class PracticePreBlocks(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocks = []
        self.elements = {}
        self.active = None
        self.active_tag = None
        self.active_id = None

    def handle_starttag(self, tag, attrs):
        if tag in ('pre', 'textarea'):
            self.active = []
            self.active_tag = tag
            self.active_id = dict(attrs).get('id')

    def handle_data(self, value):
        if self.active is not None:
            self.active.append(value)

    def handle_endtag(self, tag):
        if tag == self.active_tag and self.active is not None:
            value = ''.join(self.active).strip()
            if tag == 'pre':
                self.blocks.append(value)
            if self.active_id:
                assert self.active_id not in self.elements, f'요청문 HTML ID 중복: {self.active_id}'
                self.elements[self.active_id] = value
            self.active = None
            self.active_tag = None
            self.active_id = None

practice_ids = set()
practice_items = []
for stage_id, stage in practice_flow['stages'].items():
    assert isinstance(stage.get('practices'), list), stage_id
    for practice in stage['practices']:
        identifier = practice.get('id', '')
        assert re.fullmatch(r'[a-z][a-z0-9-]*', identifier), identifier
        assert identifier not in practice_ids, f'실습 ID 중복: {identifier}'
        practice_ids.add(identifier)
        practice_items.append(practice)
        assert practice.get('title') and practice.get('targetApp'), identifier
        assert practice.get('kind', 'prompt') in ('prompt', 'command', 'python', 'workflow'), identifier
        assert practice.get('attachSteps') and all(isinstance(v, str) and v for v in practice['attachSteps']), identifier
        assert practice.get('checks') and all(isinstance(v, str) and v for v in practice['checks']), identifier
        key = practice.get('promptKey')
        assert not key or key in prompts, f'요청문 키 누락: {key}'
        text = practice.get('promptText') or prompts.get(key, {}).get('text')
        if practice.get('kind') == 'workflow':
            assert practice.get('instructions') and all(isinstance(v, str) and v for v in practice['instructions']), identifier
            source = None
        else:
            assert isinstance(text, str) and text.strip(), f'요청문 누락: {identifier}'
            source = practice_source(practice.get('promptSource'))
        index = practice.get('promptBlockIndex')
        if source and source.suffix == '.html':
            reader = PracticePreBlocks()
            reader.feed(source.read_text(encoding='utf-8'))
            element_id = practice.get('promptElementId')
            if element_id:
                assert element_id in reader.elements, f'HTML 요청문 ID 누락: {identifier}'
                original_text = reader.elements[element_id]
            else:
                if index is None:
                    locator = re.fullmatch(r'HTML pre block (\d+)', practice.get('promptLocator', ''))
                    assert locator, f'HTML 요청문 위치 누락: {identifier}'
                    index = int(locator.group(1))
                assert isinstance(index, int) and 0 <= index < len(reader.blocks), identifier
                original_text = reader.blocks[index]
            assert text.strip().endswith(original_text), f'HTML 원문 요청문 불일치: {identifier}'
        elif index is not None:
            assert isinstance(index, int) and index >= 0 and source.suffix == '.md', identifier
            blocks = text_blocks(source.read_text(encoding='utf-8'))
            assert index < len(blocks), f'요청문 원문 블록 누락: {identifier}'
            excerpt = practice.get('promptSourceExcerpt')
            if excerpt:
                assert excerpt in blocks[index] and excerpt in text, f'선택 실습의 원문 분석 내용 불일치: {identifier}'
            else:
                assert text.strip() == blocks[index], f'요청문과 원문 불일치: {identifier}'
        elif source and source.suffix == '.py':
            assert text.strip() == source.read_text(encoding='utf-8').strip(), identifier
        if practice.get('promptSha256'):
            assert hashlib.sha256(text.encode('utf-8')).hexdigest() == practice['promptSha256'], f'요청문 SHA 불일치: {identifier}'
        for field in ('inputs', 'outputs'):
            assert isinstance(practice.get(field, []), list), identifier
        references = practice.get('inputs', []) + practice.get('outputs', []) + practice.get('environment', []) + practice.get('next', {}).get('files', [])
        for reference in references:
            assert isinstance(reference, dict), identifier
            assert reference.get('kind') in ('clone_file', 'learner_output', 'external_state'), identifier
            if reference['kind'] == 'clone_file':
                practice_source(reference.get('path'), project_skill=reference.get('projectSkill', False))
                if reference.get('projectSkill'):
                    assert reference.get('href') == 'https://github.com/01chungee10/HRDLecture-Kyowon/blob/main/' + reference['path'], identifier
            if reference.get('fallbackPath'):
                practice_source(reference['fallbackPath'])
        assert all(isinstance(v, str) and v for v in practice.get('screenshotIds', [])), identifier
practice_stage_ids = {practice['id']: stage_id for stage_id, stage in practice_flow['stages'].items() for practice in stage['practices']}
assert {practice['id'] for practice in practice_items if practice.get('optional')} == set(EXTENSION_IDS)
for practice in practice_items:
    next_step = practice.get('next', {})
    assert not next_step.get('stageId') or next_step['stageId'] in LESSON_STAGES, practice['id']
    assert not next_step.get('practiceId') or next_step['practiceId'] in practice_ids, practice['id']
    if next_step.get('practiceId') and next_step.get('stageId'):
        assert practice_stage_ids[next_step['practiceId']] == next_step['stageId'], practice['id']
practice_flow['source'] = PRACTICE_SOURCE.relative_to(ROOT).as_posix()

# 본문과 기존 요청문 대화상자가 같은 파일·결과·다음 단계 정보를 사용한다.
for practice in practice_items:
    key = practice.get('promptKey')
    if key not in prompts or practice.get('kind') != 'prompt':
        continue
    input_items = []
    for reference in practice.get('inputs', []):
        path = reference.get('path', '')
        filename = reference.get('filename') or Path(path).name or reference.get('label', '참조 자료')
        suffix = ' · 선택' if reference.get('required') is False else ''
        role = ' · ' + reference['role'] if reference.get('role') else ''
        if reference['kind'] == 'clone_file':
            href = reference.get('href') if reference.get('projectSkill') else '../../' + path
            input_items.append({'name': filename + suffix + role, 'href': href})
        else:
            kind = '내 실습 결과' if reference['kind'] == 'learner_output' else '앱에서 준비'
            input_items.append({'name': filename + ' · ' + kind + suffix + role})
        if reference.get('fallbackPath'):
            fallback = reference['fallbackPath']
            input_items.append({'name': Path(fallback).name + ' · 내 결과가 없을 때 제공 예시', 'href': '../../' + fallback})
    prompts[key]['groups'] = [{'label': '참조 파일 · 내 결과와 제공 예시 구분', 'items': input_items}]
    prompts[key]['target'] = practice['targetApp']
    prompts[key]['handoff'] = practice.get('next', {}).get('description', '')

unified = {
    'version': 1,
    'base': '11_시연강의/01_발표/',
    'course_id': '과정01',
    'canonical': '12_시연/00_강의안내/02_시연따라보기.html',
    'lessons': [
        dict(s, stage=lesson_stage[s['id']], optional=s['id'] in EXTENSION_IDS)
        for s in slides
    ],
    'prompts': prompts,
    'agenda': agenda,
    'practiceFlow': practice_flow,
    'briefing': {
        'video': '12_시연/00_강의안내/19_강의브리핑/media/briefing-review.mp4',
        'poster': '12_시연/00_강의안내/19_강의브리핑/media/briefing-poster.jpg',
        'captions': '12_시연/00_강의안내/19_강의브리핑/media/briefing.ko.vtt',
        'guide': '12_시연/00_강의안내/19_강의브리핑/script.txt',
        'durationSeconds': 330,
        'status': 'silent-caption-review',
    },
}
unified_js = 'window.HRD_UNIFIED_LECTURE = ' + json.dumps(
    unified, ensure_ascii=False, separators=(',', ':')
).replace('<', '\\u003c') + ';\n'
canonical_relative = '../../12_시연/00_강의안내/02_시연따라보기.html'
legacy_ids_json = json.dumps(EXPECTED_SLIDE_IDS, ensure_ascii=False)
html = '''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>통합 강의 화면 · HRD × AI</title>
<style>body{font:18px/1.8 "Malgun Gothic",sans-serif;color:#333;max-width:42rem;margin:4rem auto;padding:1.5rem}a{color:#a43f00}</style>
</head><body><main><h1>강의 화면으로 이동합니다</h1>
<p>강의 설명과 시연 자료를 한 페이지에서 위에서 아래로 확인합니다.</p>
<p><a id="unified-entry" href="''' + canonical_relative + '''">통합 강의 화면 열기</a></p></main>
<script>(function(){const target=new URL(document.getElementById('unified-entry').getAttribute('href'),location.href);
const ids=''' + legacy_ids_json + ''';const old=decodeURIComponent(location.hash.slice(1));
target.search=location.search;target.hash=ids.includes(old)?'lesson-'+old:old;location.replace(target.href);})();</script>
</body></html>
'''
manifest.update({
    'layout': 'unified-vertical-scroll',
    'canonical_entry': unified['canonical'],
    'unified_data': '12_시연/00_강의안내/18_통합강의본문.js',
    'lesson_count': len(slides),
    'practice_count': len(practice_items),
    'practice_source': {'path': practice_flow['source'], 'sha256': hashlib.sha256(PRACTICE_SOURCE.read_bytes()).hexdigest()},
    'html_bytes': len(html.encode('utf-8')),
    'validation_scope': '공통 강의 본문·요청문·기존 주소 연결의 정적 소스 생성. 브라우저 관찰은 별도 검증 기록을 따릅니다.',
})
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check',action='store_true',help='제공 HTML과 구성명세가 입력 소스와 일치하는지만 확인합니다.')
args=parser.parse_args()
outputs={'01_시연슬라이드.html':html,'06_구성명세.json':json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',
         '../../12_시연/00_강의안내/18_통합강의본문.js':unified_js}
for name,content in outputs.items():
    path=HERE/name
    if args.check:
        if not path.is_file() or path.read_bytes()!=content.encode('utf-8'):
            raise SystemExit('FAIL 발표 화면이 생성 소스와 다릅니다: '+name)
    else:
        path.write_bytes(content.encode('utf-8'))
print(json.dumps({'slides':len(slides),'embedded_graphs':len(svg_sources),'embedded_prompts':len(prompt_specs),'embedded_commands':len(command_specs),'embedded_python':1,'html_bytes':len(html.encode('utf-8'))},ensure_ascii=False))
