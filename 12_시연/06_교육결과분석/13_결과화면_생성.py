#!/usr/bin/env python3
"""Thin static reading page built only from executed AX results; no browser calculation."""
from pathlib import Path
import csv, html, json
HERE=Path(__file__).resolve().parent;OUT=HERE/"04_완성자료"
def e(x):return html.escape(str(x),quote=True)
def ci(r,unit=""):return f'{r["estimate"]:+.2f}{unit} <span class="sub">95% 구간 {r["ci95_low"]:+.2f}~{r["ci95_high"]:+.2f}{unit}</span>'
def table(headers,rows):
    return '<div class="table-wrap"><table><thead><tr>'+''.join(f'<th scope="col">{e(x)}</th>' for x in headers)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{e(x)}</td>' for x in row)+'</tr>' for row in rows)+'</tbody></table></div>'
def main():
    s=json.loads((OUT/"01_평가요약.json").read_text());r=s["reaction"];b=s["behavior"];p=s["productivity"];q=s["quality"];ps=s["psm"];reg=s["regression"]
    reaction=table(["질문","평균 /5","유효 응답","결측","4~5점"],[[x["label"],f'{x["mean_1to5"]:.2f}',x["n_valid"],x["n_item_missing"],f'{x["positive_percent_valid"]:.1f}%'] for x in r["items"]])
    profile=json.loads((HERE/"15_후기프로파일/02_분석요약.json").read_text())
    clusters=table(["후기 프로파일","서로 다른 문장","응답 건수","대표 ID"],[
        [item["name"],item["n_unique"],item["n_responses"],item["representative_id"]] for item in profile["profiles"]
    ])
    rows=list(csv.DictReader((OUT/"07_공변량균형.csv").open(encoding="utf-8-sig")))
    names={"pre_minutes_per_report":"사전 분/보고건","process_standard_1to5":"업무 표준화","prior_ai_hours":"사전 AI 학습시간","pre_ax_score":"사전 행동점수","leader_tenure_years":"리더 경력","data_access_1to5":"자료 접근","manager_support_1to5":"관리자 지원","team_size":"팀 규모"}
    selected=sorted([x for x in rows if x["sample"]=="matched" and x["variable"] in names],key=lambda x:abs(float(x["smd"])),reverse=True)
    balance=table(["사전 특성","참여 평균","대조 평균","표준화 차이"],[[names[x["variable"]],f'{float(x["treated_mean"]):.2f}',f'{float(x["control_mean"]):.2f}',f'{float(x["smd"]):+.3f}'] for x in selected])
    methods=table(["방법과 질문","표본","추정치","95% 구간"],[
        ["회귀: 사전 특성을 조정한 추적 점수의 참여 관련성",f'{reg["n"]}명 · {reg["n_unit_clusters"]}단위',f'{reg["estimate"]:+.2f}점',f'{reg["ci95_low"]:+.2f}~{reg["ci95_high"]:+.2f}'],
        ["PSM 사후 비교: 같은 짝의 추적 점수 차이",f'{b["n_complete_pairs"]}쌍 · {b["n_unit_clusters"]}단위',f'{s["matched_post"]["estimate"]:+.2f}점',f'{s["matched_post"]["ci95_low"]:+.2f}~{s["matched_post"]["ci95_high"]:+.2f}'],
        ["PSM 이후 DID: 같은 짝의 변화 차이",f'{b["n_complete_pairs"]}쌍 · {b["n_unit_clusters"]}단위',f'{b["estimate"]:+.2f}점',f'{b["ci95_low"]:+.2f}~{b["ci95_high"]:+.2f}']])
    productivity=table(["지표","참여 변화","대조 변화","변화 차이","95% 구간"],[
        ["분/보고건",f'{p["mean_change_treated"]:+.2f}',f'{p["mean_change_control"]:+.2f}',f'{p["estimate"]:+.2f}',f'{p["ci95_low"]:+.2f}~{p["ci95_high"]:+.2f}'],
        ["최종 오류율(%p)",f'{q["mean_change_treated"]:+.2f}',f'{q["mean_change_control"]:+.2f}',f'{q["estimate"]:+.2f}',f'{q["ci95_low"]:+.2f}~{q["ci95_high"]:+.2f}']])
    page='''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AX 교육 평가 질문별 결과</title>
<link rel="stylesheet" href="../../../11_시연강의/08_디자인/01_교원테마.css">
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#fff;color:#333;font:17px/1.8 var(--font-family-body,'Noto Sans KR',sans-serif)}
main{width:min(1060px,calc(100% - 40px));margin:auto}a{color:#934000;text-underline-offset:4px}header{padding:32px 0 26px}
h1{font-size:clamp(29px,4.4vw,44px);line-height:1.35;letter-spacing:-.035em;margin:14px 0 18px;max-width:900px}h2{font-size:clamp(24px,3vw,31px);line-height:1.45;letter-spacing:-.025em;margin:0 0 18px}h3{font-size:19px;margin:22px 0 8px}
p{margin:12px 0}.kicker{font-size:14px;font-weight:700;color:#934000;letter-spacing:.02em}.small{font-size:14px;color:#666}
.meta{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0}.meta span{font-size:13px;border:1px solid #ddd;border-radius:20px;padding:3px 11px}
.intro{max-width:860px}.notice{border-left:4px solid #ff7200;padding:12px 17px;background:#fff3e8;border-radius:0 10px 10px 0;font-size:16px}
nav{position:sticky;top:0;z-index:5;background:rgba(255,255,255,.98);border-bottom:1px solid #ddd;display:flex;flex-wrap:wrap;gap:4px 13px;padding:8px 0}
nav a{font-size:15px;text-decoration:none;padding:8px 4px;min-height:44px}
section{padding:32px 0;border-bottom:1px solid #e5e5e5;scroll-margin-top:92px}
.question{display:flex;align-items:flex-start;gap:14px}.number{flex-shrink:0;color:#934000;font-size:15px;font-weight:700;padding-top:7px}
.result{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:24px 0}.metric{background:#f7f7f7;border-radius:12px;padding:18px}
.metric strong{display:block;font-size:28px;line-height:1.35;color:#1a1818;font-weight:650}.metric span{font-size:14px;color:#666}
.statement{font-size:22px;font-weight:650;line-height:1.65;margin:20px 0}.sub{display:block;font-size:15px;font-weight:400;color:#555}.limit{font-size:16px;border-left:3px solid #999;padding:6px 16px;margin:20px 0}
.next{background:#fff8f2;border-radius:10px;padding:16px 20px;margin:20px 0}.next strong{display:block;color:#934000;margin-bottom:5px}
details{border:1px solid #dedede;border-radius:10px;margin:14px 0;padding:0 18px}summary{padding:15px 0;cursor:pointer;font-weight:600;min-height:52px}details[open]{padding-bottom:18px}
.table-wrap{overflow-x:auto;max-width:100%;margin:15px 0}table{width:100%;border-collapse:collapse;font-size:15px;min-width:550px}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #ddd;padding:11px 12px}th{font-weight:650;background:#f7f7f7}
figure{margin:24px 0 12px}figure img{display:block;max-width:100%;width:100%;height:auto;border:1px solid #eee}figcaption{font-size:14px;color:#666;margin:8px 0}
.links{display:flex;gap:9px 18px;flex-wrap:wrap;margin:14px 0}.links a{font-size:15px}.actions{display:flex;gap:12px;flex-wrap:wrap;margin:24px 0}.button{border-radius:8px;border:1px solid #ccc;padding:11px 18px;text-decoration:none;color:#333;font-weight:600;display:inline-block}.button.primary{background:#ff7200;border-color:#ff7200;color:#1a1818}
ul{padding-left:22px}li{margin:8px 0}footer{padding:28px 0 50px;color:#666;font-size:14px}
@media(max-width:650px){main{width:calc(100% - 28px)}header{padding-top:22px}.result{grid-template-columns:1fr}.metric{padding:14px 17px;display:flex;align-items:center;gap:18px}.metric strong{font-size:25px;min-width:100px}.metric span{font-size:14px}nav{flex-wrap:nowrap;overflow-x:auto}nav a{white-space:nowrap;font-size:14px}section{padding:25px 0}details{padding:0 12px}.statement{font-size:21px}.question{gap:9px}.notice{font-size:15px}.actions .button{width:100%;text-align:center}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}@media print{nav{position:static}details{break-inside:avoid}.actions{display:none}section{break-inside:avoid}body{font-size:12pt}header{padding-top:0}}
</style></head><body><main>
<header><a class="small" href="../../00_강의안내/02_시연따라보기.html#evaluation">← 실습 흐름으로 돌아갑니다</a>
<p class="kicker">06 · 교육 결과분석</p><h1>AX 교육 평가 결과 및 개선안</h1>
<p class="intro">교육 반응·리더 행동·팀 생산성 평가 및 차기 운영 개선안</p>
<div class="meta"><span>가상 AX 과정</span><span>240명 = 240팀 · 24개 운영단위</span><span>실제 코드 실행 결과</span></div>
<p class="notice">해석 범위: 완전관측 표본의 조건부 비교, 매칭 후 잔여 불균형 및 결측 고려</p></header>
<nav aria-label="평가 질문 목차"><a href="#reaction">교육 경험</a><a href="#profiles">후기 프로파일</a><a href="#comparison">비교 조건</a><a href="#behavior">리더 행동</a><a href="#productivity">시간과 품질</a><a href="#improve">개선과 보고</a></nav>
'''
    page+=f'''<section id="reaction"><div class="question"><span class="number">질문 1</span><h2>교육 반응 및 현업 적용 준비도</h2></div>
<div class="result"><div class="metric"><strong>72 / 90명</strong><span>반응 응답 · 응답률 80%</span></div><div class="metric"><strong>{r["items"][0]["mean_1to5"]:.2f} / 5</strong><span>업무 관련성 · 유효 72명</span></div><div class="metric"><strong>{r["items"][3]["mean_1to5"]:.2f} / 5</strong><span>진행 속도 · 유효 67명</span></div></div>
<p>주요 결과: 업무 관련성 대비 진행 속도·실습 도움의 낮은 평가. 화면 전환·초기 수행 어려움에 관한 원문 검토</p>
<p class="limit"><strong>해석조건</strong> 응답자 72명의 경험 및 적용 계획. 미응답 18명·문항별 결측·집단별 사전 특성 차이 고려</p>
<div class="next"><strong>개선안</strong>한 화면·한 행동, 수행 후 확인 시간 확보, 원문·수치 대조 반복 연습, 자료 권한·실험 시간 사전 확보</div>
<details><summary>문항별 결과와 원문을 자세히 봅니다</summary>{reaction}
<figure><img src="20_반응.svg" alt="가상 반응 설문 다섯 문항의 평균. 업무 관련성 3.85, 실습 도움 3.44, 명확성 3.60, 속도 3.18, 적용 계획 3.47점."><figcaption>문항별 평균·유효 응답 수·분포</figcaption></figure>
<p>키워드 분류 초안: 유효 원문 68건(긍정 18·부정 18·혼합 13·중립 10·불확실 9건), 빈 응답 4건. 주제 복수 집계 및 원문 대조 필요</p>
<p>미응답 편향: 응답자·미응답자 사전 행동점수 평균 44.16점·39.46점, 추가 검토 필요</p>
<div class="links"><a href="03_반응_문항별집계.csv" download>문항별 표 저장</a><a href="04_반응_원문검토초안.csv" download>원문과 검토 초안 저장</a></div></details></section>
<section id="profiles"><h2>후기에 나타난 경험과 필요한 지원</h2>
<p>유효 후기 {profile["n_valid"]}건 중 서로 다른 문장 {profile["n_unique"]}개에 KOTE 감정분석과 임베딩 기반 군집분석 적용. 동일 문장의 결과를 원래 응답 ID에 연결</p>
<p>감정 후보와 원문을 대조한 뒤, 비슷한 내용을 담은 문장을 묶어 학습 활동·현업 지원의 개선 지점 확인</p>
{clusters}<p class="limit">서로 다른 문장 {profile["n_unique"]}개의 탐색적 분류. 군집명·지원 조치는 작성자의 검토 제안이며 참여자 개개인의 특성 추정에는 사용 불가</p>
<div class="actions"><a class="button primary" href="../15_후기프로파일/01_후기프로파일.html#run-clusters">Python으로 후기 군집 계산하기</a><a class="button" href="../15_후기프로파일/01_후기프로파일.html">대표 원문과 후속 조치 확인</a></div></section>
<section id="comparison"><div class="question"><span class="number">비교 조건</span><h2>비교집단 구성 및 균형 진단</h2></div>
<p>교육 전 특성 기반 성향점수 추정(참여 90명·미참여 150명), 동일 운영단위 내 근접 매칭 <strong>{ps["n_pairs"]}쌍</strong></p>
<p class="statement">매칭 후 잔여 불균형<span class="sub">가장 큰 |SMD| {ps["balance_matched"]["max_abs_smd"]:.3f} · 사전 보고 1건당 소요시간</span></p>
<p class="limit"><strong>해석조건</strong> 사전 업무시간·업무 표준화·AI 학습시간의 잔여 차이 고려</p>
<div class="next"><strong>평가 설계 개선안</strong>교육 전 비교 가능 팀 확보, 업무 난이도·기존 자동화·관리자 지원·동시 업무 변화 기록, 비교 기준 사전 설정</div>
<details><summary>표본 흐름과 잔여 차이를 확인합니다</summary>
<p>전역 공통 지지영역: 참여 90명·미참여 141명, 로짓 칼리퍼 {ps["caliper_logit"]:.6f}. 매칭 제외: 참여 60명(동일 단위·가용 대조군 제한), 대조군 120명(전역 범위 밖 9명·매칭 미선택 111명)</p>
{balance}<figure><img src="21_균형.svg" alt="매칭 전후 표준화 차이. 사전 분/보고건의 차이가 매칭 후 0.695로 남아 비교집단의 균형이 불충분함."><figcaption>사전 특성의 잔여 차이 점검 기준: |SMD| 0.10</figcaption></figure>
<p>완전관측 표본의 최대 |SMD|: 행동 {ps["balance_behavior_complete"]["max_abs_smd"]:.3f}, 생산성 {ps["balance_productivity_complete"]["max_abs_smd"]:.3f}. 결측 제외 후 균형 재점검</p>
<div class="links"><a href="05_성향점수와선택상태.csv" download>선택·제외 상태 저장</a><a href="06_고정매칭쌍.csv" download>매칭 쌍 저장</a><a href="07_공변량균형.csv" download>전체 균형표 저장</a></div></details></section>
<section id="behavior"><div class="question"><span class="number">질문 2</span><h2>리더 행동 변화</h2></div>
<p class="statement">외부 행동점수의 변화 차이 {ci(b,"점")}</p>
<p>완전관측 27쌍·54명·18개 운영단위. 참여집단 {b["treated_mean_pre"]:.2f}→{b["treated_mean_post"]:.2f}점, 대조집단 {b["control_mean_pre"]:.2f}→{b["control_mean_post"]:.2f}점. 상사·동료·부하 외부평가 및 자기평가 분리</p>
<p class="limit"><strong>해석조건</strong> 매칭 30쌍 중 결측 3쌍 제외. 잔여 불균형·평정자 변화·미측정 동기 및 지원·단위 내 학습 확산 검토</p>
<div class="next"><strong>개선안</strong>O1 과제 도출·O2 실험 설계·O3 근거 검토·O4 정착 및 측정의 관찰 기회 확보, 평정자·결측 사유 지속 기록</div>
<details><summary>변화 그림과 회귀·PSM·DID의 차이를 봅니다</summary>
<figure><img src="22_행동변화.svg" alt="27개 완전관측 쌍에서 참여 집단의 외부 행동점수가 43.44에서 48.51, 대조 집단은 42.32에서 43.95로 변함."><figcaption>행동점수 0~100점, 동일 표본의 변화 차이 비교</figcaption></figure>
{methods}<p>회귀: 사전 특성 조정 후 추적 시점 관련성. PSM 사후 비교·DID: 동일 27쌍의 추적 점수 차이·변화 차이</p>
<p>사전 경로: 두 사전 시점 관측 25쌍의 변화 차이 {s["prepath"]["behavior"]["estimate"]:+.2f}점(95% 구간 {s["prepath"]["behavior"]["ci95_low"]:+.2f}~{s["prepath"]["behavior"]["ci95_high"]:+.2f}점). 교육 후 평행추세 검토를 위한 추가 근거 필요</p>
<p class="small">추론 조건: 고정 모형·매칭·완전관측 표본 기준 운영단위 군집 CR1·t(G−1) 근사 95% 구간. 성향점수 추정·매칭 선택의 불확실성 추가 검토</p>
<div class="links"><a href="08_질문별_변화차이.csv" download>변화 차이 표 저장</a><a href="09_회귀계수.csv" download>회귀 결과 저장</a><a href="18_다면과목표별_기술통계.csv" download>역할·목표별 결과 저장</a></div></details></section>
<section id="productivity"><div class="question"><span class="number">질문 3</span><h2>팀 생산성 및 품질 변화</h2></div>
<p class="statement">보고 1건당 시간의 변화 차이 {ci(p,"분")}</p>
<p>분석 표본: 월간 기록 완전관측 25쌍·50팀·19개 운영단위. 음수는 비교집단 대비 더 큰 소요시간 감소 방향. 업무 범위·오류·처리량의 동시 검토</p>
<p class="limit"><strong>해석조건</strong> 오류율 변화 차이 {q["estimate"]:+.2f}%p(95% 구간 {q["ci95_low"]:+.2f}~{q["ci95_high"]:+.2f}%p), 0 포함에 따른 품질 변화 방향 불확실성, 시간 지표의 잔여 사전 불균형</p>
<div class="next"><strong>개선안</strong>품질 비열등성 허용 한계·오류 정의·업무 난이도 사전 설정 및 추가 보고 주기 기록. 작업 여력과 비용 효과 판단 구분, 비용 구조·업무 배치 자료 확보</div>
<details><summary>팀별 시간·오류의 분모와 추적 조건을 확인합니다</summary>
{productivity}<figure><img src="23_생산성변화.svg" alt="25개 완전관측 쌍의 보고 1건당 시간 변화. 참여팀 128.75에서 110.56분, 대조팀 115.00에서 109.03분."><figcaption>분/보고건 = 총 투입시간×60÷보고 건수(재작업 시간 포함)</figcaption></figure>
<p>팀별 동일 가중치 적용. 오류율 = 오류 보고 건수÷보고 건수×100, 변화 단위 %p. 매칭 30쌍 중 결측 5쌍 제외</p>
<p>동일 생산성 표본의 사전 경로 차이 {s["prepath"]["productivity"]["estimate"]:+.2f}분(95% 구간 {s["prepath"]["productivity"]["ci95_low"]:+.2f}~{s["prepath"]["productivity"]["ci95_high"]:+.2f}분). 교육 후 비교 경로 검증을 위한 추가 시점·업무 조건 확인</p>
<div class="links"><a href="17_생산성_완전관측쌍.csv" download>팀 비교표 저장</a><a href="10_표본과결측.csv" download>시점별 결측표 저장</a><a href="15_가정민감도.csv" download>가정 민감도 표 저장</a></div></details></section>
'''
    page+='''<section id="improve"><div class="question"><span class="number">다음 결정</span><h2>차기 운영 개선 및 후속 검증</h2></div>
<p>담당 역할·확인 시점 협의 및 운영 계획 반영</p>
<div class="next"><strong>교육 방식</strong>한 화면·한 행동, 수행 후 확인 시간, 오류 수정 단위 연습 강화. 문항별 반응·단계별 질문 기반 재점검</div>
<div class="next"><strong>업무 환경</strong>자료 접근권한·공통 양식 사전 준비, 관리자와 현업 실험 시간 합의</div>
<div class="next"><strong>평가 설계</strong>교육 전 비교 가능 팀·측정 기준 확보, 시점별 결측 관리, 추가 주기의 시간·처리량·오류 동시 추적</div>
<details><summary>최종 보고서에 넘길 파일과 검토 조건</summary>
<ul><li>01_평가요약.json과 질문별 해설에서 실제 수치·표본을 가져옵니다.</li><li>후기 프로파일에서 선택한 출처 ID와 검토한 지원 조치를 평가 메모에 남깁니다.</li><li>업무지표와 연결할 때는 반응, 행동, 팀 생산성의 표본·측정 범위를 확인합니다.</li><li>매칭 후 잔여 불균형과 완전관측 탈락을 본문에 포함합니다.</li><li>이번 결과로 결정할 일과 추가 자료를 모은 뒤 결정할 일을 구분합니다.</li><li>새 목표와 비용 판단에 필요한 자료를 추가 확인 항목으로 적습니다.</li></ul>
<div class="links"><a href="01_평가요약.json" download>분석 요약 JSON 저장</a><a href="02_질문별_결과해설.md" download>질문별 해설 저장</a><a href="../03_AI요청문.md">분석·개선 요청문</a><a href="../02_준비자료/07_변수와분석기준.md">변수와 방법 기준</a></div></details>
<details><summary>선택 확장: 기존 KOTE·STM 600건과 RDD 800명</summary>
<p>KOTE·STM과 RDD는 별도 가상 자료로 분석한 확장사례입니다. 강의에서는 결과와 해석조건을 읽고, 재실행은 각 폴더의 안내를 따릅니다.</p>
<ul><li><strong>TEXT600:</strong> 가상 후기 600건의 감정별 점수, 주제, 공변량과의 관계를 읽습니다.</li><li><strong>RDD800:</strong> 가상 800명 중 지원 필요 점수 60점의 배정 기준 주변 314명을 비교합니다.</li></ul>
<div class="links"><a href="../06_확장사례/00_확장사례_안내.md">별도 사례의 읽는 순서</a><a href="../../../11_시연강의/05_텍스트분석/10_텍스트결과보기.html">기존 KOTE·STM 결과 화면</a><a href="../06_확장사례/02_RDD800_기존실행본/08_결과/13_RDD기준점.png">기존 RDD 그림</a><a href="26_확장사례요약.json" download>기존 실행본 요약</a></div></details>
<div class="actions"><a class="button primary" href="../../07_결과보고/04_완성자료/02_최종결과보고서.html">07 · 최종 보고서로 이어갑니다</a><a class="button" href="../05_직접실행하기.md">내 자료 폴더에서 다시 실행합니다</a></div></section>
<footer><p>학습용 가상 과정 SYN_AX_PRODUCTIVITY_2027_01 · seed 2026120201</p>
<div class="links"><a href="14_실제실행기록.json">새 분석 실행기록</a><a href="25_통합검증기록.json">재현·조인 검증</a><a href="../06_확장사례/00_복사검증.json">기존 확장사례 복사 검증</a><a href="../06_분석실행.py" download>실행 코드 저장</a></div>
</footer></main></body></html>
'''
    (OUT/"02_평가질문별결과.html").write_text(page,encoding="utf-8")
    print("Static question/result/limitation/improvement page built from executed summary.")
if __name__=="__main__":main()