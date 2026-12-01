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
    output = ''.join(f'<p>{p}</p>' for p in paragraphs)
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

add('opening', '도입', 'HRD의 판단을\nAI와 함께 해볼까요?',
    '<div class="stack-loose"><p class="lead">자료를 읽고, 필요한 개입을 고르고,<br>운영한 뒤 다시 살펴보는 시간입니다.</p><div class="spacer"></div><div class="artifact-flow">'+''.join(f'<div class="artifact"><p class="label">{a}</p><h3>{b}</h3><p>{c}</p></div>' for a,b,c in [('요구분석','근거를 모아요','외부 변화와 내부 자료'),('설계','개입을 골라요','교육과 업무 조건'),('개발','한 구간을 만들어요','짧은 판단과 피드백'),('운영','함께 참여해요','안내·질문·투표'),('평가','다음 개선을 정해요','수치와 원문')])+'</div></div>',
    notes('오늘은 HRD 실무의 여러 도구를 따로 소개하는 대신, 같은 판단이 다음 업무에 어떻게 이어지는지 보여 드립니다. 완성된 자료와 화면을 먼저 보고, 그중 중요한 부분을 직접 실행합니다.','참석자의 목표는 자신의 업무 하나를 골라 입력 자료, 원하는 결과, 사람이 검토할 지점을 말할 수 있게 되는 것입니다. 모든 파일을 현장에서 완성하는 실습은 강의 후 따라하기 자료로 이어집니다.',resources=[('150분 운영안','../01_강의운영안.md')]),
    theme='navy', source='2026년 12월 9일 · 15:00–17:30',state='150분 시연')

agenda=[('15:00','도입','10','전체 결과 먼저 보기'),('15:10','리서치·요구분석','35','외부·내부 근거 연결'),('15:45','개입·교수설계','20','목표·활동·평가 연결'),('16:05','콘텐츠','10','한 구간 사용·수정'),('16:15','휴식','10','16:25에 이어갑니다'),('16:25','교육 운영','35','만들고·게시하고·참여'),('17:00','평가','25','질문에 맞는 결과 읽기'),('17:25','보고·현업 적용','5','내 업무 한 가지')]
add('today', '도입', '오늘은 이 순서로 보여 드릴게요.',
    '<div class="timeline">'+''.join(f'<div class="time-item {"focus" if d in ["35","20","25"] else ""}"><p class="time">{start}</p><h3>{name}</h3><p class="duration">{d}<span class="small">분</span></p><p>{desc}</p></div>' for start,name,d,desc in agenda)+'</div>',
    notes('앞부분의 55분은 리서치와 내부 자료를 결합해 어떤 개입이 적절한지 고르는 데 씁니다. 콘텐츠는 한 구간만 만들고, 운영에서 실제 참여와 기록을 확인합니다.','평가에서는 계산을 모두 익히기보다 어떤 질문에 어떤 자료와 방법이 맞는지 읽습니다. 긴 모델 적합은 실제 사전 실행 결과와 재실행 코드를 함께 제공합니다.'),
    source='합계 150분 · 사례 속 리더 교육 12시간과 구분',state='진행 순서')

add('one-case', '도입', '같은 사례를 끝까지 이어가요.',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">가상 리더 과정</span><p class="highlight-line">AI가 만든 비교표를<br><strong class="accent">그대로 써도 될까요?</strong></p><p>근거를 확인하는 행동을<br>수업과 평가까지 연결합니다.</p></div><div class="surface stack-loose"><p class="mini-label">오늘 계속 돌아올 질문</p><h3>무엇을 확인했나요?</h3><h3>어떤 판단을 바꿨나요?</h3><h3>다음 단계에 무엇을 넘기나요?</h3></div></div>',
    notes('주요 사례는 AI가 작성한 대안 비교표의 근거를 검토하는 일입니다. 이 행동을 요구분석에서 골라 교수설계, 학습 구간, 운영 안내와 평가 기준으로 넘깁니다.','자료 접근과 권한이 막힌 사례를 비교 사례로 함께 봅니다. 교육으로 연습할 것과 업무 조건을 정리할 것이 함께 있다는 점을 판단합니다. 내부 자료와 교육생은 모두 가상입니다.'),
    state='가상 사례')

add('baseline', '리서치·요구분석', '먼저, 어떤 자료가 있는지 볼까요?',
    '<div class="number-strip">'+metric('240','명','전체 리더 명부',True)+metric('120','명','니즈 설문 응답')+metric('8','건','교육 요청')+metric('8','건','인터뷰')+'</div><div class="callout">지금은 교육 전 자료만 읽습니다.</div>'+actions(action('첨부할 파일 보기','../02_리서치설계/10_첨부파일목록.json')),
    notes('가상 요구분석 기준일은 2027년 7월 27일입니다. 실제 외부 자료는 2026년 12월 1일까지 확인한 자료를 사용합니다. 미래의 실제 사건을 예측한 자료가 아닙니다.','명부 240명과 설문 응답 120명을 구분합니다. 인터뷰 8건은 원인을 탐색하는 가상 진술이며 실제 관찰이나 발생률이 아닙니다. 출결과 사후 점수는 이 단계에서 열지 않습니다.',resources=[('니즈 자료 읽기','../../10_시나리오실습/02_가상니즈/00_자료읽기.md'),('실제 재집계 결과',needs_source)]),
    source=link('원본 가상 CSV 재집계',needs_source),state='가상 자료 · 실제 집계')

add('research-question', '리서치·요구분석', '리서치의 질문부터 좁혀 볼게요.',
    '<div class="stack-loose"><p class="quote">“AI가 리더의 어떤 과업을 바꾸고,<br>어떤 판단과 지원이 필요해질까요?”</p><div class="grid three"><div class="step"><h3>조사 범위</h3><p>대상 · 과업 · 기준 시점</p></div><div class="step"><h3>근거의 종류</h3><p>관측 · 전망 · 해석</p></div><div class="step"><h3>남길 결과</h3><p>주장 · 위치 · 한계</p></div></div></div>'+actions(prompt_button('리서치 요청문 열기','research',False)),
    notes('ChatGPT에서 실제 사용 가능한 리서치 기능을 열고 요청문을 입력합니다. 조사 계획에서 어떤 자료를 찾을지 먼저 확인합니다. 특정 교육이 필요하다는 결론을 정해 놓고 근거를 모으지 않습니다.','실행이 길어지면 준비해 둔 출처 카드와 내부 자료를 함께 읽고, 결과가 도착했을 때 결론 하나를 검토합니다. 사전 결과를 열었다면 실행 날짜와 읽은 범위를 밝힙니다. Enterprise의 기능과 앱 접근은 해당 계정의 설정에 따라 확인합니다.',resources=[('전체 리서치 프롬프트','../02_리서치설계/02_리서치_프롬프트.md'),('OpenAI Deep research 안내','https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt')]),
    source=link('공식 사용 안내','https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt'),state='현장 실행 장면')

add('source-cards', '리서치·요구분석', '외부 자료는 어떤 질문을 만들어 줄까요?',
    '<div class="stack"><div class="source-row"><div class="year">ILO<br>2025</div><div><h3>직업과 과업의 AI 노출</h3><p>실제 실직·개인 역량과 구분해요.</p></div><p>“사람이 확인할 과업은 무엇일까요?”</p></div><div class="source-row"><div class="year">OECD<br>2025</div><div><h3>일반 활용과 전문 개발 역량</h3><p>대상자에게 필요한 깊이를 살펴봐요.</p></div><p>“우리 리더는 무엇을 연습해야 할까요?”</p></div><div class="source-row"><div class="year">OECD<br>2026</div><div><h3>작업조직·에이전트 활용</h3><p>교육과 함께 필요한 조건을 봐요.</p></div><p>“자료 접근과 검토 책임은 누가 맡나요?”</p></div></div>',
    notes('ILO 2025 자료는 과업과 직업의 생성형 AI 노출을 다룹니다. OECD 2025 자료는 AI 훈련 공급과 일반 AI 리터러시를 구분해서 보게 합니다.','2026년 자료 중 작업조직 연구는 11월 17일, 에이전트 활용 연구는 9월 16일 발행 자료입니다. 두 자료는 공식 초록을 확인한 카드입니다. 전문을 읽었다고 설명하지 않습니다. 고용노동부의 2026년 기초역량 보도자료도 원본 묶음에 있습니다.','화면 오른쪽 질문은 자료에서 바로 측정한 결과가 아니라 HRD 담당자가 연결해 볼 질문입니다. 실제 조직의 역량 부족은 내부 자료로 별도 확인합니다.',resources=[('전체 출처 카드',source_cards)]),
    source=link('출처·발행일·확인 범위',source_cards),state='실제 외부 출처')

add('codex-skill', '리서치·요구분석', '연구 스킬로 주장 하나를 대조해 볼게요.',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">맥북 Codex 실제 실행</span><p class="quote">“외부의 AI 노출 연구로<br>우리 리더의 역량 부족을<br>결론 낼 수 있을까요?”</p><div class="code-line">$autosnu-literature-review</div></div><div class="surface stack"><h3>추가 내부 근거가 필요해요.</h3><p>업무 기준<br>교육 전 수행과제<br>최근 업무 사례</p><div class="rule"></div><p class="small">스킬·발췌 2개 읽기, 공식 HTML 대조<br>2026-12-01 · 실제 실행 60.77초</p></div></div>'+actions(prompt_button('스킬 호출문 열기','codex'),action('실제 실행기록 보기','../02_리서치설계/13_Codex_실행기록.md')),
    notes('맥북에 있는 autosnu-literature-review를 명시해 실제로 실행했습니다. 스킬과 선별·정독 기준, ILO와 OECD 발췌를 읽고 공식 웹의 소개·초록을 대조했습니다. 60.77초에 정상 종료한 기록이 있습니다.','스킬은 질문, 선별, 원문 대조의 절차를 담습니다. 스킬을 고른다고 자료 접근권한이 생기는 것은 아닙니다. 이번 실행은 공개 자료 두 건의 대조이며 기관 DB 검색이나 전문 고찰 완료를 뜻하지 않습니다.','현장에서 같은 요청을 실행할 수 있고, 시간이 길면 이 실행기록을 엽니다. 모델의 후속 진단 제안과 실제로 측정한 내부 결과를 구분합니다.',resources=[('Codex 스킬 사용 안내','../02_리서치설계/07_Codex스킬_사용안내.md'),('실제 실행 상태·결과','../02_리서치설계/13_Codex_실행기록.md')]),
    source=link('2026-12-01 실행 증거','../02_리서치설계/13_Codex_실행기록.md'),state='실제 Codex 실행')

add('combine-inputs', '리서치·요구분석', '이제 가상의 사내 자료를 함께 읽어요.',
    '<div class="grid two"><div class="surface stack"><h3>외부 자료</h3><p>어떤 과업과 조건이<br>달라질 수 있을까요?</p><span class="pill">실제 연구·정책자료</span></div><div class="surface stack"><h3>내부 자료</h3><p>이 사람들은 어떤 일을<br>어렵다고 말하나요?</p><span class="pill">가상 명부·설문·인터뷰</span></div></div><p class="callout">같은 결론을 뒷받침하는지, 다른 설명은 없는지 봅니다.</p>'+actions(prompt_button('근거 통합 요청문 열기','synthesis',False)),
    notes('첨부는 외부 리서치 결과, 사전명부, 교육 요청, 니즈 설문, 인터뷰의 순서입니다. 처음에는 파일명과 행 수, 한 행의 의미, ID와 결측을 확인합니다.','설문은 자기보고이며 인터뷰는 원인을 탐색할 가상 진술입니다. 수행 격차를 직접 관찰한 자료가 없으면 확인 필요로 남깁니다. 외부 변화와 내부 자료가 일치하는 점뿐 아니라 설명이 맞지 않는 부분도 찾습니다.',resources=[('근거 통합 프롬프트','../02_리서치설계/03_근거통합_프롬프트.md'),('첨부 파일 목록','../02_리서치설계/10_첨부파일목록.json')]),
    state='현장 분석 장면')

add('needs-signals', '리서치·요구분석', '배우고 싶은 것과 막히는 조건이 함께 보이네요.',
    '<div class="grid two"><div class="stack">'+metric('37','/120명','의사결정을 먼저 배우고 싶어요.',True)+'<p class="small">학습 수요를 확인할 단서입니다.</p></div><div class="stack">'+metric('31','/120명','다른 부서 자료에 접근하기 어려워요.')+'<p class="small">업무 조건을 확인할 단서입니다.</p></div></div><div class="rule"></div><p>둘 다 응답자의 자기보고예요.<br>실제 수행과 접근 조건을 더 확인합니다.</p>',
    notes('원본 니즈 CSV를 실제 코드로 집계한 값입니다. 전체 명부는 240명이고 응답자는 120명입니다. 37명은 의사결정을 우선 학습 영역으로, 31명은 자료 접근을 주요 장애로 선택했습니다.','학습 선호를 객관적 역량 부족으로 바꾸어 말하지 않습니다. 접근 장애도 실제 권한이 없는지, 자료를 찾기 어려운지, 절차가 불명확한지 추가 확인합니다. 중요도와 자신감의 차이는 검증된 역량 격차 점수가 아닙니다.',resources=[('실제 집계',needs_source),('근거·개입 작성 예시','../02_리서치설계/06_시연결과_검토예시.md')]),
    source=link('가상 설문 120명 실제 집계',needs_source),state='가상 자료 · 실제 집계')

add('evidence-chain', '리서치·요구분석', '시사점에는 근거와 확인 조건을 함께 남겨요.',
    '<div class="grid three"><div class="step"><p class="step-n">외부 근거</p><h3>과업이 달라질 수 있어요.</h3><p>ILO의 과업 단위 AI 노출</p></div><div class="step"><p class="step-n">내부 단서</p><h3>비교표 검토가 어려워요.</h3><p>학습 수요 37명<br>인터뷰 2건</p></div><div class="step"><p class="step-n">HRD 판단</p><h3>검토 연습을 후보로 삼아요.</h3><p>실제 보고서 표본에서<br>빠뜨리는 행동 확인</p></div></div><p class="callout">“이 결론을 바꿀 수 있는 자료는 무엇일까요?”</p>',
    notes('N01은 근거 검토라는 필요 ID입니다. 외부 근거와 내부 인터뷰 SYN_INT_01, SYN_INT_05, 의사결정 학습 수요를 연결합니다. 인터뷰 두 건을 실제 발생 빈도로 확대하지 않습니다.','시사점은 강사의 추론입니다. 실제 보고서 표본을 검토해 어떤 근거를 누락하는지 확인해야 수행 격차를 구체화할 수 있습니다. 반대 설명과 추가 확인 조건이 있으면 이후 설계를 바꿀 수 있습니다.',resources=[('근거 매트릭스','../02_리서치설계/12_근거매트릭스.json')]),
    source=link('N01 근거 연결 예시','../02_리서치설계/06_시연결과_검토예시.md'),state='작성자 해석 예시')

add('intervention-choice', '개입·교수설계', '이 문제에는 무엇을 바꿔야 할까요?',
    '<table class="data-table large-table"><thead><tr><th>확인한 문제 후보</th><th>연습할 것</th><th>함께 마련할 조건</th></tr></thead><tbody><tr><td>N01 · 근거 검토</td><td>주장과 원문 대조<br>누락·불확실성 표시</td><td>검토표 · 자료 목록<br>최종 검토 책임</td></tr><tr><td>N02 · 자료 접근</td><td>입력 가능·확인 필요 판단</td><td>접근권한 · 승인 기준<br>문의 창구</td></tr></tbody></table>'+actions(prompt_button('개입 선정 요청문 열기','intervention',False)),
    notes('교육, 직무 보조도구, 코칭·피드백, 업무 절차와 권한 개선을 함께 비교합니다. 원인이 확인되지 않았다면 작은 진단 과제나 관찰을 먼저 제안할 수 있습니다.','N01은 판단 연습과 검토표, 자료 접근과 책임이 함께 필요할 수 있습니다. N02는 실제 정책이 없는지, 기준은 있지만 찾기 어려운지에 따라 개입이 달라집니다. 교육만으로 해결한다고 단정하지 않습니다.','현재 선택은 강의 사례를 위한 잠정 설계입니다. 조직 전체의 최종 우선순위는 업무 영향, 긴급성, 비용, 실현 가능성과 근거 충분성을 더 확인해 정합니다.',resources=[('개입 선정 프롬프트','../02_리서치설계/04_개입선정_프롬프트.md')]),
    state='작성자 개입 예시')

add('alignment', '개입·교수설계', '목표에서 말한 행동을 실제로 해보게 만들어요.',
    '<div class="grid three"><div class="surface stack"><p class="mini-label">목표</p><h3>근거와 추정을<br>구분해요.</h3><p class="small">주장 4개의 근거·누락·다음 확인 표시</p></div><div class="surface stack"><p class="mini-label">활동</p><h3>비교표를 읽고<br>검토표를 채워요.</h3><p class="small">예시를 본 뒤 새 사례 판단</p></div><div class="surface stack"><p class="mini-label">평가</p><h3>새 사례에서도<br>같은 행동을 확인해요.</h3><p class="small">판단 근거와 수정 이유 확인</p></div></div>'+actions(prompt_button('교수설계 요청문 열기','design',False)),
    notes('설계할 때는 상황, 관찰 가능한 행동, 완료 기준을 씁니다. 이해한다는 표현만 두지 않고 어떤 결과를 만들어 보일지 적습니다.','목표가 근거 검토이면 활동에서도 검토하고, 평가에서도 새 사례의 검토를 직접 확인합니다. 만족도나 용어 퀴즈만으로 이 행동을 수행했다고 판단하지 않습니다.','Biggs의 정렬 원칙을 참고한 설계입니다. 근거 위치, 사실·추정, 누락·불확실성, 후속 확인의 네 기준은 시연용으로 작성한 것이며 검증된 기업 역량모델이 아닙니다.',resources=[('교수설계 전체 요청문','../02_리서치설계/05_교수설계_프롬프트.md'),('교육학 참고 근거',source_cards)]),
    source='설계 참고: Biggs(1996) · '+link('출처 카드',source_cards),state='작성자 설계 예시')

add('scaffolding', '개입·교수설계', '처음에는 도움을 보이고, 조금씩 줄여 볼까요?',
    '<div class="steps"><div class="step"><p class="step-n">먼저 보기</p><h3>완성 예시</h3><p>판단하는 과정을<br>함께 읽어요.</p></div><div class="step"><p class="step-n">함께 해보기</p><h3>일부 완성</h3><p>빈칸과 힌트로<br>기준을 적용해요.</p></div><div class="step"><p class="step-n">직접 해보기</p><h3>새 사례</h3><p>같은 기준으로<br>스스로 판단해요.</p></div><div class="step"><p class="step-n">다시 해보기</p><h3>피드백·수정</h3><p>바꾼 이유를<br>설명해요.</p></div></div><div class="callout">설정 방법과 새로운 판단을 한꺼번에 추가하지 않아요.</div>',
    notes('30분 학습 구간의 예시입니다. 경험 연결 3분, 완성 예시 7분, 일부 완성 5분, 새 사례 8분, 피드백과 수정 4분, 현업 적용 약속 3분으로 구성했습니다.','내용은 사실 암기보다 판단과 절차에 가깝습니다. 초보자가 도구 설정을 하면서 동시에 새 판단 기준을 익히지 않도록 자료와 도구는 준비해 둡니다. 설명과 해당 근거를 가깝게 배치합니다.','Sweller의 인지 부담 관점과 Merrill의 문제 중심·시범·적용을 참고했습니다. 어떤 활동이 언제나 더 낫다고 보장하는 것은 아닙니다. 경험자에게는 예외 사례를 더 줄 수 있습니다.',resources=[('30분 상세 설계 예시','../02_리서치설계/06_시연결과_검토예시.md')]),
    source='설계 참고: Sweller(1988), Merrill(2002)',state='작성자 설계 예시')

add('transfer', '개입·교수설계', '수업이 끝난 뒤 할 일도 함께 정해요.',
    '<div class="grid three"><div class="stack"><p class="mini-label">작은 적용 과제</p><h3>현업 보고서<br>한 건을 검토해요.</h3></div><div class="stack"><p class="mini-label">실행할 조건</p><h3>시간·자료·담당 역할을<br>정해 둡니다.</h3></div><div class="stack"><p class="mini-label">다음 확인</p><h3>2~4주 뒤<br>실제 행동을 봐요.</h3></div></div><div class="surface"><p>“배웠나요?”에 더해<br><strong>“어디에 적용했고, 무엇이 막혔나요?”</strong>를 묻습니다.</p></div>',
    notes('학습 내용을 현업에 적용하고 유지하는 데에는 학습자와 교육 설계 외에 업무환경도 관련됩니다. Baldwin과 Ford의 전이 관점을 참고해 적용 기회와 상사의 점검을 함께 설계합니다.','예를 들어 한 보고서에서 근거를 확인한 흔적, 후속 확인의 담당 역할, 판단을 수정한 이유를 남깁니다. 자기평가, 타인 관찰과 작업 기록을 각각 구분해서 봅니다.','지금은 설계 제안입니다. 2~4주라는 시점이나 통과 기준도 실무 조건에 맞게 조정해야 합니다.',resources=[('설계와 개입의 연결','../02_리서치설계/06_시연결과_검토예시.md')]),
    source='설계 참고: Baldwin & Ford(1988)',state='작성자 설계 예시')

add('content-demo', '콘텐츠', '이제 짧은 학습 구간을 직접 눌러 볼까요?',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">작성자가 만든 HTML 예시</span><p class="highlight-line">이 비교표,<br><strong class="accent">그대로 써도 될까요?</strong></p><p>문장 네 개를 판단하고,<br>근거를 읽은 뒤 다시 선택해요.</p></div><div class="surface stack-loose"><h3>볼 것 세 가지</h3><div class="statement"><span class="mark">1</span><p>내가 실제로 판단하나요?</p></div><div class="statement"><span class="mark">2</span><p>이유를 알 수 있나요?</p></div><div class="statement"><span class="mark">3</span><p>수정할 수 있나요?</p></div></div></div>'+actions(action('학습 구간 열기','05_학습구간.html'),prompt_button('제작 요청문 열기','content')),
    notes('이 학습 구간은 이번 자료를 준비하며 작성자가 만든 예시입니다. ChatGPT가 방금 생성한 결과로 소개하지 않습니다. 실제 시연에서는 설계 결과와 제작 요청문으로 새로 만든 결과를 열 수도 있습니다.','리더가 보고서 작성 도구 A/B의 비교표를 검토하는 장면입니다. 작은 과제의 초안 작성 시간, 월 이용료, 확인하지 않은 검토시간·정보 처리 조건을 읽고 과장된 결론을 고칩니다. 이 예시의 숫자는 학습용으로 작성한 가상 기록이며 앞 니즈 집계와 다른 자료입니다.','전체 12시간 콘텐츠를 한 번에 만들기보다 한 구간의 작동과 학습 행동을 확인하는 장면에 집중합니다.',resources=[('학습 구간','05_학습구간.html'),('제작 요청문','../02_리서치설계/11_학습구간_제작프롬프트.md')]),
    state='작성자 제작 예시')

add('break', '휴식', '잠깐 쉬었다가, 운영 화면으로 이어갈게요.',
    '<div class="align-center stack-loose"><div class="break-number">10<span class="break-unit">분</span></div><p class="lead">16:25에 다시 만납니다.</p><p>다음은 직접 만든 페이지에<br>질문과 응답이 쌓이는 장면입니다.</p></div>',
    notes('휴식은 16시 15분부터 16시 25분까지 10분입니다. 휴식 동안 강사는 운영 페이지와 두 번째 클라이언트의 준비 상태를 확인합니다. 계정 정보나 비밀 키를 발표 화면에 표시하지 않습니다.','운영 파트에서 새로 시작할 설정과 설치는 없습니다. 준비된 페이지의 안내 문장이나 질문을 한 곳 수정하는 장면을 보여 줍니다.'),
    theme='navy',state='16:15–16:25')

add('operations-entry', '교육 운영', '교육 안내와 참여를 한 화면에 모아 볼까요?',
    '<div class="grid three"><div class="surface stack"><p class="mini-label">찾을 수 있게</p><h3>일정·목표·자료</h3><p>무엇을 언제 하는지<br>쉽게 찾습니다.</p></div><div class="surface stack"><p class="mini-label">말할 수 있게</p><h3>질문·공감·투표</h3><p>궁금한 점과 생각을<br>함께 모읍니다.</p></div><div class="surface stack"><p class="mini-label">이어갈 수 있게</p><h3>답변·기록·요약</h3><p>남은 질문을<br>다음 안내로 넘깁니다.</p></div></div>'+actions(action('운영 화면 열기',ops_viewer),prompt_button('운영 화면 제작 요청문','ops-build')),
    notes('일정·목표·콘텐츠와 질문 창구를 먼저 보여 줍니다. 기술 이름보다 HRD 담당자가 반복해서 안내하고 확인하는 어떤 일을 줄일 수 있는지 묻습니다.','카훗과 슬라이도의 참여 방식에서 질문·공감·투표·짧은 퀴즈를 참고한 작은 시연입니다. 완성된 Agora 플랫폼이나 두 서비스를 복제한 결과로 소개하지 않습니다.','현재 페이지의 연결 상태를 확인합니다. 로컬 미리보기는 같은 브라우저 안에서만 바뀌며 다른 참가자의 화면과 동기화되지 않습니다.',resources=[('실제 운영 페이지',ops_viewer),('운영 준비 안내','../03_운영시연/00_시연안내.md')]),
    state='현장 운영 장면')

add('tool-roles', '교육 운영', '화면, 저장, 게시가 각각 맡는 일이 있어요.',
    '<div class="diagram"><div class="diagram-box"><div class="symbol">HTML</div><h3>보고 누르는 화면</h3><p>프로그램 안내<br>질문·투표 버튼</p></div><div class="diagram-box"><div class="symbol">Supabase</div><h3>저장과 접근·변경 알림</h3><p>질문·응답 기록<br>참여자와 진행자 역할</p></div><div class="diagram-box"><div class="symbol">GitHub</div><h3>변경 이력과 게시</h3><p>파일 변경 확인<br>Pages 주소로 접속</p></div></div><p class="small">Codex에 작업을 요청하고, 담당자가 결과와 실제 동작을 확인합니다.</p>',
    notes('HTML·CSS·JavaScript는 사용자가 보는 화면과 조작을 만듭니다. Supabase는 데이터 저장과 접근 제어, 변경 알림을 맡는 구성입니다. GitHub는 파일과 변경 이력을 관리하고 Pages는 정적 화면을 게시합니다.','GitHub Pages 자체가 데이터베이스를 실행하는 것은 아닙니다. 배포된 브라우저 화면이 Supabase에 연결합니다. 클라이언트에는 공개용 설정을 쓰고 비밀 키는 넣지 않습니다.','참가자는 강사가 연결 설정을 준비한 페이지에서 코드와 별칭만 사용합니다. 설명을 위해 기술 역할을 보여 주되, 참가자에게 DB 설정을 입력하게 하지 않습니다.',resources=[('Supabase Database 공식 문서','https://supabase.com/docs/guides/database/overview'),('GitHub Pages 공식 문서','https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages')]),
    state='도구 역할 설명')

add('live-edit', '교육 운영', '안내 문장 하나를 바꾸고, 게시까지 확인해요.',
    '<div class="steps"><div class="step"><p class="step-n">요청</p><h3>한 곳 수정</h3><p>안내 문장 또는<br>질문 하나</p></div><div class="step"><p class="step-n">확인</p><h3>로컬 화면</h3><p>문장과 실제<br>버튼 동작</p></div><div class="step"><p class="step-n">게시</p><h3>GitHub 변경</h3><p>변경 파일·커밋<br>Actions 결과</p></div><div class="step"><p class="step-n">다시 확인</p><h3>게시된 주소</h3><p>수정한 내용이<br>실제로 보이는지</p></div></div>'+actions(prompt_button('작은 수정 요청문 열기','ops',False)),
    notes('현장에서는 이미 준비한 프로젝트의 안내 문장이나 질문을 한 개만 바꿉니다. 프로젝트 생성, 패키지 설치, 계정 설정과 데이터베이스 초기화는 강의 전에 마칩니다.','Codex의 변경 사항을 읽고 로컬에서 확인한 뒤 GitHub 변경 이력과 Actions 상태를 보여 줍니다. 마지막에는 게시된 주소에서 변경을 확인합니다.','배포가 대기 중이면 진행 상태를 그대로 보여 주고 참여 시연으로 넘어갑니다. 공개 주소가 갱신되지 않았는데 게시 완료라고 말하지 않습니다.'),
    state='현장에서 실행할 작업')

add('live-interaction', '교육 운영', '내 질문이 다른 화면에도 보일까요?',
    '<div class="grid two"><div class="stack-loose"><p class="highlight-line">참여자가 질문하고,<br><strong class="accent">진행자가 답합니다.</strong></p><p>질문 · 공감 · 투표 · 퀴즈</p><span class="pill">두 클라이언트에서 확인</span></div><div class="surface stack-loose"><div class="statement"><span class="mark">1</span><p>참여 코드와 가상 별칭으로 들어갑니다.</p></div><div class="statement"><span class="mark">2</span><p>질문을 올리고 다른 화면을 봅니다.</p></div><div class="statement"><span class="mark">3</span><p>답변과 집계가 이어지는지 확인합니다.</p></div></div></div>'+actions(action('참여 화면 열기',ops_viewer)),
    notes('진행자와 참여자 화면을 따로 엽니다. 가상 별칭과 질문을 사용해 질문 등록, 공감, 답변, 투표와 퀴즈 결과를 확인합니다. 실시간 연결과 기록 저장은 실제 연결 상태에서 관찰합니다.','같은 PC의 두 독립 클라이언트에서 확인한 것과 현장 여러 기기·사내망의 접속 성공은 다른 확인입니다. 현장에서 연결되지 않으면 미리보기임을 표시하고 기록과 준비 결과를 설명합니다.','퀴즈는 “만족도가 높으면 현업 행동도 바뀌었다고 말할 수 있을까요?”입니다. 평가 파트에서 반응과 행동을 구분하는 질문으로 이어집니다.',resources=[('운영 페이지',ops_viewer)]),
    state='실제 연결 상태에서 확인')

add('operations-handoff', '교육 운영', '남은 질문을 다음 안내에 이어 써요.',
    '<div class="grid three"><div class="step"><p class="step-n">기록</p><h3>질문·응답 내보내기</h3><p>지금 남긴 기록을<br>파일로 확인합니다.</p></div><div class="step"><p class="step-n">정리</p><h3>주제·미해결 항목</h3><p>원문을 대조하며<br>반복 질문을 묶어요.</p></div><div class="step"><p class="step-n">판단</p><h3>다음 안내 초안</h3><p>담당자와 확인할 일,<br>알릴 내용을 정해요.</p></div></div><p class="callout">파일을 내려받고 첨부하는 단계도 직접 보여 줍니다.</p>'+actions(prompt_button('운영 기록 요약 요청문','ops-summary')),
    notes('운영 화면의 내보내기로 질문과 집계를 저장합니다. 이 파일을 ChatGPT에 첨부해 반복되는 주제와 미해결 항목, 안내문 초안을 정리할 수 있습니다. 전달 단계가 수동이면 그 행동을 화면에 보여 줍니다.','이 결과는 지금 시연한 운영 기록입니다. 제공된 가상 리더 240명의 평가 자료에 합치지 않습니다. 운영 공지는 검토할 초안이며 이 강의에서 실제 수신자에게 자동 발송하지 않습니다.','질문과 투표가 저장되는 자동 처리와, 담당자가 검토하고 다음 일을 정하는 과정을 함께 설명합니다.',resources=[('운영 페이지',ops_viewer)]),
    state='현장 기록을 이어 쓰기')

add('evaluation-cohorts', '평가', '평가를 시작하기 전에, 자료를 나눠 볼게요.',
    '<div class="grid four"><div class="surface stack">'+metric('240','명','가상 리더 과정',True)+'<p class="small">반응 · 회귀<br>PSM · DID</p></div><div class="surface stack">'+metric('800','명','별도 배정 사례')+'<p class="small">기준점이 있는<br>RDD</p></div><div class="surface stack">'+metric('600','문서','별도 가상 후기')+'<p class="small">KOTE · STM<br>문서별 공변량</p></div><div class="surface stack"><div class="big-number" style="font-size:4.5cqw">지금</div><p class="metric-caption">운영 화면 응답</p><p class="small">현장 기능과<br>참여 기록</p></div></div>'+actions(prompt_button('계량평가 요청문 열기','quant'),prompt_button('텍스트 검토 요청문 열기','text')),
    notes('분석마다 자료와 질문이 다릅니다. 기존 240명 리더 중 실제 가상 교육 참석자는 90명, 반응 응답자는 72명입니다. 회귀와 매칭의 분석 표본은 결측과 기준에 따라 더 줄어듭니다.','RDD는 배정 기준점이 있는 별도 800명 자료입니다. KOTE와 STM은 또 다른 600명·600문서의 가상 후기를 사용합니다. 현장 운영 화면의 응답도 이들과 분리합니다.','제공된 사후 자료를 방금 만든 HTML 학습 구간의 실제 교육 효과로 설명하지 않습니다. 지금부터 모든 수치는 가상 자료를 실제 코드로 계산한 결과입니다.',resources=[('계량평가 입력과 실행','../04_계량평가/00_시연안내.md'),('텍스트 분석 입력과 실행','../05_텍스트분석/00_시연안내.md')]),
    state='서로 다른 가상 사례')

add('reaction', '평가', '누가 응답했고, 어떤 반응을 보였나요?',
    '<div class="chart-layout">'+chart(QDIR/'10_반응분포.svg','reaction-chart','가상 반응 설문 문항별 1점부터 5점까지의 분포')+'<div class="stack-loose">'+metric(str(q['reaction']['responses']),f'/{q["reaction"]["eligible_attendees"]}명','참석자 중 반응 응답',True)+'<p>문항마다 유효 응답과<br>결측을 따로 봅니다.</p><p class="small">속도 문항 결측 5명<br>적용 의향 결측 4명</p></div></div>',
    notes('반응설문은 참석자 90명 가운데 72명, 80%가 응답했습니다. 미응답 18명과 특정 문항의 결측을 구분합니다. 속도 문항은 67명, 적용 의향 문항은 68명이 유효하게 응답했습니다.','평균만 보지 말고 분포와 원문을 함께 살펴봅니다. 만족도는 수업에 대한 반응이며, 적용 의향은 실제 적용 행동과 다릅니다. 주관식 비공란은 68건입니다.','그림은 제공 자료를 실제 코드로 재계산한 SVG입니다. 원래 키워드 텍스트 초안을 KOTE나 STM 결과로 바꾸어 소개하지 않습니다.',resources=[('계량 결과 전체',quant_viewer),('실제 발표용 수치','../04_계량평가/08_결과/01_발표용요약.json')]),
    source=link('원자료 재계산 · 문항별 유효 응답',quant_viewer),state='가상 자료 · 실제 계산')

add('regression', '평가', '사전에 달랐던 특성을 함께 고려하면요?',
    '<div class="grid split-even"><div class="stack-loose"><span class="tag">회귀분석 · 완전관측 214명</span><p class="quote">“사전 점수와 특성을 고려한 뒤,<br>참석자의 사후 점수는<br>얼마나 다른가요?”</p><p class="small">사전 점수 · 경험 · 팀 규모 · 준비도<br>상사 지원 · 업무량 · 업무 맥락 등</p></div><div class="surface stack-loose">'+metric(f'{q["regression"]["estimate"]:.2f}','점','조정한 사후 차이',True)+f'<p>조건부 95% 구간<br><strong>{q["regression"]["low"]:.2f}~{q["regression"]["high"]:.2f}점</strong></p><p class="small">관측하지 않은 차이까지<br>없어졌다는 뜻은 아니에요.</p></div></div>',
    notes('회귀는 기존 240명 중 사전·사후 점수가 완전한 214명을 사용했고, 그중 참석자는 82명입니다. 26명의 제외를 0점으로 대체하지 않았습니다.','사전 점수와 교육 전 공변량, 업무 맥락을 고려한 참석 계수는 4.98점입니다. 운영단위 군집을 고려한 조건부 95% 구간은 3.41~6.54점입니다. 이것은 모형과 관측 표본에 조건부인 관련성입니다.','어떤 변수를 왜 넣었는지, 교육 후 변수를 통제에 섞지 않았는지, 누가 빠졌는지를 결과와 함께 확인합니다. 이 추정값을 다음 방법의 추정값과 성능 순위로 비교하지 않습니다.',resources=[('회귀 모형과 해석','../04_계량평가/08_결과/16_결과읽기.md'),('분석 프롬프트','../04_계량평가/06_분석프롬프트.md')]),
    source=link('실제 계산 · 214명',quant_viewer),state='가상 자료 · 실제 계산')

add('matching', '평가', '비슷한 사전 특성을 가진 사람을 찾아볼까요?',
    '<div class="chart-layout">'+chart(QDIR/'11_매칭균형.svg','matching-chart','매칭 전후 사전 공변량의 표준화 차이')+'<div class="stack-loose"><h3>성향점수 매칭<br><span class="accent">PSM</span></h3><p><strong>33쌍</strong>을 매칭하고,<br>주 비교에는<br><strong>26쌍·52명</strong>을 씁니다.</p><p class="small">0.10을 넘는 차이가 남아 있어요.<br>매칭 후 균형을 다시 봅니다.</p></div></div>',
    notes('성향점수는 교육 전에 관측한 특성으로 다시 추정했습니다. 반응 점수, 수료 여부와 같은 사후 변수는 넣지 않았습니다. 33쌍을 매칭했고 PRE3와 POST2가 양쪽 모두 있는 26쌍이 주 비교입니다.','균형 그림에서 표준화 차이가 작아졌는지 봅니다. 주 비교의 최대 절댓값은 약 0.160이며 0.10을 넘는 변수가 남습니다. 비슷하게 골랐다는 이유로 모든 차이가 사라진 것은 아닙니다.','같은 26쌍의 사후 차이와 사전 차이를 다음 장에서 연결합니다. 매칭과 완전관측 선택을 고정한 결과라는 범위도 함께 남깁니다.',resources=[('매칭 결과와 한계','../04_계량평가/08_결과/16_결과읽기.md')]),
    source=link('사전 공변량·매칭 균형',quant_viewer),state='가상 자료 · 실제 계산')

add('did', '평가', '원래 있던 차이를 빼고, 변화의 차이를 봐요.',
    '<div class="chart-layout">'+chart(QDIR/'12_DID변화.svg','did-chart','같은 26쌍의 참석자와 비교집단 사전·사후 점수 변화')+'<div class="stack-loose"><span class="tag">같은 26쌍 · 이중차분 DID</span><div class="equation"><div><div class="value">7.47</div><small>사후 차이</small></div><div class="operator">−</div><div><div class="value">3.49</div><small>사전 차이</small></div></div>'+metric(f'{q["did"]["did_points"]:.2f}','점','변화의 차이',True)+f'<p class="small">조건부 95% 구간 {q["did"]["ci95_low"]:.2f}~{q["did"]["ci95_high"]:.2f}점<br>비교 경로와 다른 변화도 확인해요.</p></div></div>',
    notes('같은 26쌍의 사후 차이는 7.4690점, 사전 차이는 3.4886점입니다. 둘의 차이는 3.9804점입니다. 참석자의 변화 6.4854점과 비교집단의 변화 2.5050점을 빼도 같은 값입니다.','19개 운영단위 군집을 고려한 조건부 구간입니다. 평행추세, 다른 개입, 결측과 평가자 변화의 영향을 검토해야 합니다. 가상 전체 240명의 확정된 인과효과라고 바꾸어 말하지 않습니다.','사전 경로와 동일 평가자 민감도 결과는 상세 자료에 있습니다. 현장에서는 그림의 두 선과 같은 표본의 변화 차이를 읽는 데 집중합니다.',resources=[('DID·민감도 결과','../04_계량평가/08_결과/16_결과읽기.md'),('분석 요청문','../04_계량평가/06_분석프롬프트.md')]),
    source=link('같은 26쌍 · 실제 계산',quant_viewer),state='가상 자료 · 실제 계산')

add('rdd', '평가', '점수 기준으로 교육을 배정했다면요?',
    '<div class="chart-layout">'+chart(QDIR/'13_RDD기준점.svg','rdd-chart','별도 가상 사례의 지원 필요 점수 60점 기준 양쪽 국소선형 회귀')+'<div class="stack-loose"><span class="tag">별도 800명 · 회귀불연속 RDD</span><h3>배정 기준 <span class="accent">60점</span></h3><p>기준점 ±12점의<br><strong>314명</strong>을 비교합니다.</p>'+metric(f'{q["rdd"]["primary"]["estimate"]:.2f}','점','기준점에서의 국소 차이',True)+'<p class="small">배정 규칙·기준점 조작·대역폭을<br>함께 확인해야 해요.</p></div></div>',
    notes('이 장부터 별도 800명의 가상 기준점 배정 사례입니다. 지원 필요 점수 60점 이상이면 교육을 배정하고 모두 참석한 sharp RDD를 가정했습니다. 기존 240명 자료와 합치지 않습니다.','주 대역폭 ±12점의 314명에서 국소선형 점프는 2.97점이고 HC3 근사 구간은 0.13~5.82점입니다. 대역폭 8·12·16을 사전에 정해 모두 계산했습니다. ±8점에서는 구간이 0을 포함합니다.','이 계산은 고정 대역폭의 교육용 WLS이며 rdrobust 편향보정·최적 대역폭을 실행한 결과는 아닙니다. 배정 규칙과 조작, 다른 정책, 함수형태를 확인해야 합니다. 기준점 주변 인원 수를 조작 검정으로 부르지 않습니다.',resources=[('RDD 전체 해석과 범위','../04_계량평가/08_결과/16_결과읽기.md'),('대역폭 비교','../04_계량평가/08_결과/03_RDD_대역폭비교.csv')]),
    source=link('별도 배정 사례 · 실제 계산',quant_viewer),state='가상 자료 · 실제 계산')

def emotion_card(item):
    rows=''.join(f'<div class="emotion-row"><span>{escape(r["label"])}</span><b>{r["score"]:.3f}</b></div>' for r in item['top_three'])
    return f'<div class="surface white stack"><p class="small">가상 예문 {escape(item["document_id"])}</p><p class="quote compact">“{escape(item["text"])}”</p><div class="emotion-scores">{rows}</div></div>'
add('kote', '평가', '한 의견 안에 여러 정서가 함께 있을 수 있어요.',
    '<div class="grid two">'+''.join(emotion_card(x) for x in kote_examples[:2])+'</div><p class="small">KOTE의 실제 모형 점수입니다. 만족도나 사람의 감정을 확정한 값은 아니에요.</p>',
    notes('KOTE는 사용자가 말한 코테를 원저자의 한국어 온라인 댓글 정서 자료·모형으로 해석한 것입니다. 43개 정서와 없음까지 44개 라벨의 다중 분류를 사용합니다. 점수의 합이 1일 필요가 없습니다.','보이는 수치는 가상 예문을 원저자 모형으로 실제 추론한 결과입니다. 왼쪽은 고마움·기쁨·기대감이, 오른쪽은 안타까움·불안·기대감이 함께 높습니다. 모형의 판단이 원문과 맞는지 사람이 읽습니다.','600건 전체는 사전에 실행했고, 캐시된 모형으로 예문 8개를 재실행한 시간은 1.21초였습니다. 0.4는 시연용 기준이며 교육 후기 영역에서 검증한 절단점이 아닙니다. 라벨을 합쳐 긍정률이나 만족도로 바꾸지 않습니다.',resources=[('KOTE 실제 결과',text_viewer),('원저자 논문','https://aclanthology.org/2024.lrec-main.1499/'),('예문 원자료','../05_텍스트분석/04_감정검토_예문.csv')]),
    source=link('가상 예문 · 원저자 모형 실제 추론',text_viewer),state='가상 예문 · 실제 모형')

topic_names={1:'현업 적용과 지원',2:'접속과 자료 준비',3:'행동 관찰과 피드백',4:'기초와 단계별 설명'}
topic_cards=''.join(f'<div class="topic"><h3>토픽 {x["topic"]} · {topic_names[x["topic"]]}</h3><p class="words">{escape(" · ".join(x["frex_words"].split(" · ")[:5]))}</p><p class="small">이 이름은 원문을 읽고 붙인 해석이에요.</p></div>' for x in stm['topics'])
representative=next(x for x in topic_docs if x['topic']=='2')
rep_sentence=representative['text'].split('. ')[0]+'.'
add('stm-topics', '평가', '토픽의 단어와 실제 의견을 함께 읽어요.',
    '<div class="topic-grid">'+topic_cards+'</div><div class="surface"><p class="quote compact">“'+escape(rep_sentence)+'”</p><p class="small">대표 가상 문서 '+escape(representative['document_id'])+'의 일부</p></div>',
    notes('이제 별도 가상 후기 600문서의 구조적 토픽모형, STM 결과를 봅니다. R stm 패키지로 실제 적합했으며 K=4는 사전에 정한 시연 규격입니다.','토픽 번호 자체에 의미가 있는 것은 아닙니다. 상위 단어와 대표 문서를 읽고 제목을 붙입니다. 이 화면의 한국어 토픽명은 작성자의 해석이며 모형이 확정한 주제 이름이 아닙니다.','600문서는 생성 규칙을 가진 합성 자료이고, 61개 어휘의 공개 전처리 사전을 사용했습니다. 실제 사내 텍스트로 옮길 때에는 사전에 없는 표현·부정·동음이의를 검토해야 합니다. K=3·5와 초기값 변화도 상세 결과에 있습니다.',resources=[('STM 결과와 대표 원문',text_viewer),('대표 원문 표','../05_텍스트분석/07_실행결과/02_STM/04_토픽별대표원문.csv')]),
    source=link('600문서 · R stm 실제 적합',text_viewer),state='실제 모형 · 토픽명은 해석')

add('stm-covariates', '평가', '사전 경험에 따라 어떤 주제가 더 나타나나요?',
    '<div class="chart-layout">'+chart(TDIR/'07_실행결과/04_차트/02_STM_사전경험차이.svg','stm-effect','직무와 근속을 포함한 STM에서 사전 AI 경험 유무별 토픽 비중 차이와 95퍼센트 구간')+'<div class="stack-loose"><span class="tag">STM prevalence</span><h3>사전 AI 경험<br>있음 − 없음</h3><p><strong>행동·피드백 토픽</strong><br><span class="accent">+10.16%p</span></p><p><strong>기초·단계 토픽</strong><br><span class="accent">−14.12%p</span></p><p class="small">직무·근속을 포함한 모형의 관련성입니다.<br>인과효과로 읽지 않습니다.</p></div></div>',
    notes('prevalence 모형에는 사전 직무, AI 경험, 근속을 넣었습니다. 그림은 다른 변수를 패키지 기본 중앙값으로 맞춘 상태에서 사전 경험 있음과 없음의 토픽 비중 차이를 비교합니다.','토픽3의 차이는 +10.16%p, 구간 6.38~13.96%p입니다. 토픽4는 −14.12%p, 구간 −17.79~−10.34%p입니다. estimateEffect Global 방식으로 토픽 비중의 측정 불확실성을 반영했습니다.','이는 합성 자료의 생성 규칙과 모형에서 나온 관련성입니다. 경험이 토픽을 바꿨다는 인과효과나 실제 교육 효과로 읽지 않습니다. 토픽1과2의 구간도 함께 확인하며 선택적으로 유의한 결과만 남기지 않습니다.',resources=[('STM 실제 수치','../05_텍스트분석/17_발표용핵심.json'),('공변량 대비 표','../05_텍스트분석/07_실행결과/02_STM/02_사전경험_토픽비중차이.csv'),('stm 공식 방법 문서','https://www.jstatsoft.org/article/view/v091i02')]),
    source=link('R stm · 공변량 대비와 불확실성',text_viewer),state='가상 자료 · 실제 STM')

office=next(x['top_words'] for x in content_words if x['content_level']=='office' and x['topic']=='1')
frontline=next(x['top_words'] for x in content_words if x['content_level']=='frontline' and x['topic']=='1')
add('stm-content', '평가', '같은 모형 안에서 직무별 표현도 살펴봐요.',
    '<div class="grid two"><div class="surface stack"><span class="tag">사무 · content 모형 토픽 1</span><p class="quote compact">'+escape(office)+'</p></div><div class="surface stack"><span class="tag">현장 · content 모형 토픽 1</span><p class="quote compact">'+escape(frontline)+'</p></div></div><div class="callout">단어를 확인한 뒤, 대표 원문으로 돌아갑니다.</div><p class="small">앞 장의 prevalence와 별도로 적합한 content 모형입니다. 토픽 번호를 자동으로 연결하지 않아요.</p>',
    notes('content 모형은 직무에 따른 표현 차이를 보기 위해 별도로 적합했습니다. 같은 content 모형의 토픽1 안에서 사무와 현장의 상위 단어를 비교합니다.','앞 장의 prevalence 모형 토픽1과 같은 주제라고 자동으로 연결하면 안 됩니다. 번호는 모형마다 달라질 수 있으므로 단어와 대표 문서를 다시 읽습니다.','예를 들어 사무에는 기획, 현장에는 현장·코칭과 같은 표현이 보입니다. 이 차이만으로 업무 특성을 확정하지 않고 실제 문맥과 자료 생성 규칙을 확인합니다.',resources=[('직무별 표현의 실제 표','../05_텍스트분석/07_실행결과/02_STM/05_직무별표현_별도모형.csv'),('전체 결과 화면',text_viewer)]),
    source=link('별도 content 모형 실제 결과',text_viewer),state='가상 자료 · 실제 STM')

add('joint-reading', '평가', '정서·주제·공변량을 한 문서에 연결해요.',
    '<div class="grid three"><div class="step"><p class="step-n">정서</p><h3>어떤 표현이 있나요?</h3><p>KOTE의 여러 점수와<br>원문 대조</p></div><div class="step"><p class="step-n">주제</p><h3>무엇을 말하나요?</h3><p>STM 토픽 비중과<br>대표 문서 확인</p></div><div class="step"><p class="step-n">맥락</p><h3>누가 어떤 조건에 있나요?</h3><p>교육 전 직무·경험·근속과<br>함께 읽기</p></div></div><div class="surface"><p>“기초 설명을 더할까요, 적용 시간을 확보할까요?”</p></div>',
    notes('문서 ID를 기준으로 600건의 원문, KOTE 점수, STM 토픽 비중과 교육 전 공변량을 실제로 결합한 파일이 있습니다. 각 모형의 결과를 서로 다른 사람에게 잘못 붙이지 않았는지 확인했습니다.','집단별 기술 요약은 교란 통제나 인과추론이 아닙니다. 만족도처럼 교육 후에 생긴 변수를 추가하면 결과 이후의 관련성을 설명하는 분석이라는 점도 구분해야 합니다.','분석은 교육이나 운영의 개선안을 만드는 근거입니다. 기초 설명이 필요한지, 계정·접근과 적용 시간이 막히는지 원문과 맥락을 확인한 뒤 제안합니다.',resources=[('문서별 결합 파일','../05_텍스트분석/07_실행결과/05_결합검토/01_문서별_정서토픽공변량.csv'),('텍스트 결과 검토 프롬프트','../05_텍스트분석/13_결과검토_프롬프트.md')]),
    source=link('600개 문서 ID의 실제 결합','../05_텍스트분석/07_실행결과/05_결합검토/01_문서별_정서토픽공변량.csv'),state='실제 결합 · 개선안은 판단')

add('report', '보고·현업 적용', '보고서의 결론에서 근거로 돌아갈 수 있게 써요.',
    '<div class="grid split-even"><div class="stack-loose"><p class="highlight-line">무엇을 알았고,<br>어디까지 말하며,<br><strong class="accent">무엇을 바꿀까요?</strong></p></div><div class="surface stack"><h3>결론 하나에 근거를 붙입니다.</h3><p>입력 자료와 실제 결과<br>사람이 수정한 판단<br>표본과 분석의 범위<br>다음 실행과 확인 조건</p></div></div>'+actions(action('결과보고 검토 예시 보기','../07_통합결과/03_결과보고_검토예시.html'),prompt_button('결과보고 요청문 열기','report')),
    notes('결과보고서는 마지막에 문장을 예쁘게 붙이는 작업이 아니라 앞 단계의 판단을 추적할 수 있게 정리하는 작업입니다. 요구분석의 필요 ID, 개입과 목표, 운영 기록, 실제 분석 결과를 연결합니다.','가상 데이터와 작성 예시, 실제 시연에서 생성한 결과를 구분합니다. 수치마다 표본과 분석 범위를 붙이고, 강한 인과 문장으로 바꾸지 않습니다.','다음 결정은 무엇을 더 확인하고 누가 어떤 조치를 할지까지 적습니다. 자료가 빠져 있으면 완성된 결과로 채우기보다 필요한 파일을 표시합니다.',resources=[('최종보고 프롬프트','../07_통합결과/02_결과보고_프롬프트.md')]),
    state='실제 산출물을 이어 작성')

add('take-home', '보고·현업 적용', '내 업무에서 먼저 바꿀 한 가지는 무엇인가요?',
    '<div class="stack-loose"><p class="lead">반복하는 일 하나를 고르고,<br>아래 세 문장으로 적어 보세요.</p><div class="grid three"><div class="step"><h3>무엇을 넣을까요?</h3><p>원본 자료와<br>업무 맥락</p></div><div class="step"><h3>무엇을 얻을까요?</h3><p>구체적인 결과와<br>완료 기준</p></div><div class="step"><h3>어디서 판단할까요?</h3><p>사람이 확인하고<br>수정할 지점</p></div></div></div>'+actions(action('자료·프롬프트 모아 보기','../02_자료목록.md'),link('강의 후 직접 따라하기','../../09_실습가이드/01_실습페이지.html','action secondary')),
    notes('참석자에게 자기 업무 하나를 고르게 합니다. 거창한 전체 자동화 계획 대신 입력 자료와 결과, 사람의 판단 지점을 구체적으로 말하면 다음 실행으로 옮기기 쉽습니다.','강의 화면과 원본 자료, 순서대로 복사할 프롬프트, 실제 결과, 재실행 코드는 같은 저장소에 있습니다. 설치가 필요한 상세 실습은 별도 스크롤 안내에서 강의 후 따라갈 수 있습니다.','남은 질문을 받고, 앞서 본 사례 중 참석자의 업무와 가까운 장면으로 돌아갑니다. 목차 T, 발표자 메모 N, 전체 화면 F를 사용할 수 있습니다.'),
    theme='navy',state='현업 적용')

prompt_specs = {
    'research': ('외부 리서치 요청문', RDIR/'02_리서치_프롬프트.md'),
    'synthesis': ('외부·내부 근거 통합 요청문', RDIR/'03_근거통합_프롬프트.md'),
    'intervention': ('개입 선정 요청문', RDIR/'04_개입선정_프롬프트.md'),
    'design': ('교수학습 설계 요청문', RDIR/'05_교수설계_프롬프트.md'),
    'codex': ('Codex 연구 스킬 호출문', RDIR/'07_Codex스킬_사용안내.md'),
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
    text='\n\n'.join(blocks) if blocks else raw
    prompts[key]={'title':title,'text':text.strip(),'source':'../'+str(path.relative_to(BASE))}
prompts['ops']={'title':'운영 화면 한 곳 수정 요청문','text':'현재 교육 운영 페이지를 읽고, 안내 문장 한 곳을 다음처럼 바꿔 주세요.\n\n대상 문장: 질문 창구의 안내\n바꿀 문장: “지금 적용해 보고 싶은 업무나 막히는 점을 한 가지 남겨 주세요.”\n\n질문·공감·투표·퀴즈·기록 저장 기능과 데이터베이스 설정은 보존하세요. 먼저 변경할 파일과 문장을 확인하고, 필요한 부분만 수정하세요. 로컬 화면에서 문구와 기존 버튼 동작을 확인한 뒤 실제 확인한 결과를 알려 주세요.\n\n게시 단계에서는 변경 파일을 읽고 커밋·Actions·게시 주소의 반영을 순서대로 확인할 수 있게 안내하세요. 실행하지 않은 배포를 완료라고 말하지 마세요. 비밀 키나 개인 기록을 공개 파일에 넣지 마세요.','source':''}
ops_prompt=BASE/'03_운영시연/08_제작배포_프롬프트.md'
if ops_prompt.exists():
    prompts['ops']['source']='../03_운영시연/08_제작배포_프롬프트.md'
    ops_blocks=text_blocks(ops_prompt.read_text(encoding='utf-8'))
    if len(ops_blocks)>=3:
        prompts['ops']['text']=ops_blocks[1]
        prompts['ops-build']={'title':'운영 화면 제작 요청문','text':ops_blocks[0],'source':prompts['ops']['source']}
        prompts['ops-summary']={'title':'실제 운영 기록 요약 요청문','text':ops_blocks[2],'source':prompts['ops']['source']}
assert 'ops-build' in prompts and 'ops-summary' in prompts, '운영 제작·기록 요약 요청문 원본을 먼저 준비해 주세요.'

def resource(name, path=None):
    return {'name':name, **({'href':path} if path else {})}

internal_inputs=[resource(name,'../../10_시나리오실습/02_가상니즈/'+name) for name in ['01_전체리더_사전명부.csv','02_교육요구_요청.csv','03_학습자니즈_설문.csv','04_인터뷰.csv']]
source_card=resource('01_출처카드.md',source_cards)
prompt_inputs={
 'research': {
   'groups':[{'label':'먼저 첨부할 자료','items':[source_card]}],
   'handoff':'결과를 01_외부리서치_시연결과.md로 저장해 다음 근거 통합에 첨부합니다. 조사 계획의 범위부터 확인해요.'},
 'synthesis': {
   'groups':[{'label':'1. 앞 단계에서 내가 저장한 결과','items':[resource('01_외부리서치_시연결과.md')]},{'label':'2. 원본 가상 내부 자료 · 아래 순서로 첨부','items':internal_inputs}],
   'handoff':'리서치가 대기 중이면 출처 카드로 분석했다고 표시합니다. 결과는 02_HRD시사점_시연결과.md로 저장해요.'},
 'intervention': {
   'groups':[{'label':'1. 앞 단계에서 내가 저장한 결과','items':[resource('02_HRD시사점_시연결과.md')]},{'label':'2. 대조할 근거','items':[source_card,*internal_inputs]}],
   'handoff':'교육·업무 조치의 선택과 보류 이유를 03_개입선정_시연결과.md에 남깁니다.'},
 'design': {
   'groups':[{'label':'1. 앞 단계에서 내가 저장한 두 결과','items':[resource('02_HRD시사점_시연결과.md'),resource('03_개입선정_시연결과.md')]},{'label':'2. 설계 조건과 근거 · 함께 첨부','items':[resource('01_공통운영가정.md','../../10_시나리오실습/03_설계개발/01_공통운영가정.md'),resource('02_교수학습설계_조건.md','../../10_시나리오실습/03_설계개발/02_교수학습설계_조건.md'),source_card]}],
   'handoff':'사례 속 12시간 리더 교육과 오늘 150분 시연을 구분합니다. 결과는 04_교수설계_시연결과.md로 저장해요.'},
 'codex': {
   'groups':[{'label':'Codex가 프로젝트에서 먼저 읽을 자료','items':[source_card,resource('05_출처목록.json','../../10_시나리오실습/01_외부환경/05_출처목록.json')]}],
   'handoff':'사용 가능한 스킬을 확인하고 호출합니다. 결과는 07_통합결과/01_출처대조_실제실행.md로 저장하거나, 읽기 전용이면 본문으로 받아요.'},
 'content': {
   'groups':[{'label':'먼저 첨부할 내 설계 결과','items':[resource('04_교수설계_시연결과.md')]}],
   'handoff':'완성한 05_학습콘텐츠.html을 실제로 눌러 봅니다. 제공된 05_학습구간.html은 작성자 예시이며 새 실행 결과와 구분해요.'},
 'ops-build': {
   'groups':[{'label':'과정 맥락으로 함께 제시할 내 결과','items':[resource('채택한 교수설계 결과'),resource('직접 확인한 학습콘텐츠 HTML')]}],
   'handoff':'계정·DB 초기 준비는 강의 전에 마칩니다. 현장에서는 준비된 운영 화면의 작은 수정과 참여 흐름을 보여 줘요.'},
 'ops': {
   'groups':[{'label':'Codex가 프로젝트에서 읽을 대상','items':[resource('01_운영페이지.html',ops_viewer)]}],
   'handoff':'수정한 문장을 로컬에서 읽고, 변경 파일·GitHub 실행·게시된 화면을 차례로 확인해요.'},
 'ops-summary': {
   'groups':[{'label':'지금 운영 화면에서 내려받은 파일','items':[resource('실제 질문·투표·퀴즈·반응을 내보낸 JSON')]}],
   'handoff':'미해결 질문과 다음 안내 초안을 저장합니다. 지금 응답을 제공된 가상 리더 평가 자료에 합치지 않아요.'},
 'quant': {
   'groups':[
     {'label':'반응을 읽을 때','items':[resource('01_반응설문.csv','../../10_시나리오실습/05_평가/01_반응설문.csv'),resource('01_전체리더_참석현황.csv','../../10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv'),resource('05_변수와분석기준.md','../../10_시나리오실습/05_평가/05_변수와분석기준.md')]},
     {'label':'회귀·PSM·DID를 읽을 때','items':[resource('01_전체리더_사전명부.csv','../../10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv'),resource('02_다면평가_원자료.csv','../../10_시나리오실습/05_평가/02_다면평가_원자료.csv'),resource('03_리더시점_패널.csv','../../10_시나리오실습/05_평가/03_리더시점_패널.csv')]},
     {'label':'별도 RDD 사례를 읽을 때','items':[resource('03_RDD_가상자료.csv','../04_계량평가/03_RDD_가상자료.csv'),resource('04_RDD_변수사전.csv','../04_계량평가/04_RDD_변수사전.csv'),resource('05_방법과출처.md','../04_계량평가/05_방법과출처.md')]},
     {'label':'이미 계산한 결과와 대조할 때','items':[resource('01_발표용요약.json','../04_계량평가/08_결과/01_발표용요약.json'),resource('02_모형별결과.csv','../04_계량평가/08_결과/02_모형별결과.csv'),resource('16_결과읽기.md','../04_계량평가/08_결과/16_결과읽기.md')]}],
   'handoff':'아래 요청문은 방법별 순서로 묶었습니다. 지금 읽는 방법에 해당하는 자료를 첨부하고, 해당 문단을 골라 실행해요.'},
 'text': {
   'groups':[
     {'label':'1. 별도 600문서 원자료','items':[resource('02_가상교육후기.csv','../05_텍스트분석/02_가상교육후기.csv')]},
     {'label':'2. 실제 KOTE 결과','items':[resource('03_KOTE_실행요약.json','../05_텍스트분석/07_실행결과/01_KOTE/03_KOTE_실행요약.json'),resource('01_KOTE_문서별결과.json','../05_텍스트분석/07_실행결과/01_KOTE/01_KOTE_문서별결과.json')]},
     {'label':'3. 실제 STM 결과','items':[resource(name,'../05_텍스트분석/07_실행결과/02_STM/'+name) for name in ['09_STM_실행요약.json','01_토픽_상위단어.csv','04_토픽별대표원문.csv','02_사전경험_토픽비중차이.csv','06_K비교_진단.csv','05_직무별표현_별도모형.csv']]}],
   'handoff':'원문·정서·토픽·공변량을 대조합니다. 실제 생성된 파일만 첨부하고, 원문과 연결한 개선안을 남겨요.'},
 'report': {
   'groups':[
     {'label':'1. 내가 채택·수정한 앞 단계 결과','items':[resource('외부 리서치와 HRD 시사점 결과'),resource('개입 선정과 교수설계 결과'),resource('실제 제작·수정·운영 기록과 내보낸 응답 JSON')]},
     {'label':'2. 평가의 실제 결과 · 서로 다른 사례임을 유지','items':[resource('240명·별도 RDD 계량 결과','../04_계량평가/08_결과/01_발표용요약.json'),resource('계량 결과의 분석 범위','../04_계량평가/08_결과/16_결과읽기.md'),resource('별도 600문서 텍스트 결과','../05_텍스트분석/17_발표용핵심.json')]}],
   'handoff':'없는 결과는 누락으로 표시합니다. 제공된 검토 예시를 사용했다면 작성자 예시라고 밝히고, 실제 수치를 대조해요.'}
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
<footer><div class="source">{s['source'] or 'HRD AI 시연 · 자료와 판단을 이어갑니다.'}</div><span class="state">{escape(s['state'])}</span></footer>
{inline}<template class="notes">{s['note']}</template></section>'''

css=(HERE/'03_화면.css').read_text(encoding='utf-8')
js=(HERE/'04_화면.js').read_text(encoding='utf-8')
prompt_json=json.dumps(prompts,ensure_ascii=False).replace('<','\\u003c')
html='''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="외부 리서치부터 개입 설계, Supabase 운영, 계량·텍스트 평가까지 이어지는 150분 HRD AI 시연 강의"><title>HRD의 판단을 AI와 함께 · 150분 시연</title><style>'''+css+'''</style></head><body>
<a class="skip" href="#slides">강의 화면으로 건너뛰기</a><header class="toolbar"><span class="brand">HRD × AI</span><span id="section-name" class="toolbar-context">도입</span><a href="../02_자료목록.md" target="_blank" rel="noopener">자료 모아보기</a></header>
<main id="slides" class="stage-wrap"><div class="deck">'''+''.join(slide_html(s,i) for i,s in enumerate(slides))+'''</div></main>
<nav class="controls" aria-label="강의 화면 이동"><button id="prev-btn" type="button">이전</button><span id="count" class="count" aria-live="off">1 / '''+str(len(slides))+'''</span><button id="next-btn" type="button" class="primary">다음</button><button id="toc-btn" type="button" aria-haspopup="dialog">목차</button><button id="notes-btn" type="button" aria-haspopup="dialog">메모</button><button id="reading-btn" type="button" aria-pressed="false">읽기 보기</button><button id="fullscreen-btn" type="button">전체 화면</button></nav>
<div id="progress" class="progress" aria-hidden="true"></div><div id="announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div><div id="toast" class="toast" role="status"></div>
<dialog id="toc-dialog" aria-labelledby="toc-title"><div class="modal-head"><h2 id="toc-title">어느 장면으로 갈까요?</h2><button type="button" class="close" data-close>닫기</button></div><div class="modal-body"><p class="hint">방향키·Page Up/Down으로 이동해요. F 전체 화면 · N 메모 · T 목차</p><div id="toc-list"></div></div></dialog>
<dialog id="notes-dialog" aria-labelledby="notes-title"><div class="modal-head"><h2 id="notes-title">발표자 메모</h2><button type="button" class="close" data-close>닫기</button></div><div id="notes-body" class="modal-body"></div></dialog>
<dialog id="prompt-dialog" aria-labelledby="prompt-title"><div class="modal-head"><h2 id="prompt-title">전체 요청문</h2><button type="button" class="close" data-close>닫기</button></div><div class="modal-body"><div id="prompt-inputs" class="prompt-inputs"></div><p id="prompt-handoff" class="prompt-handoff"></p><p id="prompt-status" class="hint" role="status"></p><label class="sr-only" for="prompt-text">복사할 전체 요청문</label><textarea id="prompt-text" readonly spellcheck="false"></textarea></div><div class="modal-actions"><button id="copy-prompt" type="button">전체 복사</button><button id="select-prompt" type="button">전체 선택</button><a id="prompt-source" href="../02_자료목록.md" target="_blank" rel="noopener">자료 원문 열기</a></div></dialog>
<script id="prompt-data" type="application/json">'''+prompt_json+'''</script><script>'''+js+'''</script></body></html>'''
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
