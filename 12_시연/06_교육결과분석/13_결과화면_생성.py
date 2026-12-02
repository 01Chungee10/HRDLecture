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
<p class="kicker">06 · 교육 결과분석</p><h1>결과를 읽고,<br>다음 교육에서 바꿀 일을 정합니다</h1>
<p class="intro">교육 경험, 리더 행동, 팀 업무 성과를 각각 살펴봅니다. 결과 옆에서 비교 조건과 한계를 확인한 뒤 개선안을 작성합니다.</p>
<div class="meta"><span>새 가상 AX 과정</span><span>240명 = 240팀 · 24개 운영단위</span><span>실제 코드 실행 결과</span></div>
<p class="notice">이번 비교에는 사전 특성의 차이가 남아 있습니다. 긍정적인 수치가 보여도 교육의 인과효과나 조직 전체의 비용 절감으로 확정하지 않습니다.</p></header>
<nav aria-label="평가 질문 목차"><a href="#reaction">교육 경험</a><a href="#comparison">비교 조건</a><a href="#behavior">리더 행동</a><a href="#productivity">시간과 품질</a><a href="#improve">개선과 보고</a></nav>
'''
    page+=f'''<section id="reaction"><div class="question"><span class="number">질문 1</span><h2>교육 경험과 현업 적용 준비는 어떠했나요?</h2></div>
<div class="result"><div class="metric"><strong>72 / 90명</strong><span>반응 응답 · 응답률 80%</span></div><div class="metric"><strong>{r["items"][0]["mean_1to5"]:.2f} / 5</strong><span>업무 관련성 · 유효 72명</span></div><div class="metric"><strong>{r["items"][3]["mean_1to5"]:.2f} / 5</strong><span>진행 속도 · 유효 67명</span></div></div>
<p>업무 관련성보다 진행 속도와 실습의 도움에 대한 평가가 낮았습니다. 화면 전환과 첫 단계의 어려움을 언급한 원문을 함께 확인합니다.</p>
<p class="limit"><strong>해석할 때 확인합니다.</strong> 미응답 18명과 항목 결측이 있습니다. 반응은 응답자의 경험과 계획이며 행동 변화의 증거가 아닙니다. 응답자와 미응답자의 사전 조건도 다릅니다.</p>
<div class="next"><strong>다음 운영에서는</strong>한 화면에서 행동 하나를 안내하고 실행 후 멈춥니다. 원문과 수치를 대조하는 짧은 연습을 반복하며 자료 권한과 실험 시간을 교육 전에 확인합니다.</div>
<details><summary>문항별 결과와 원문을 자세히 봅니다</summary>{reaction}
<figure><img src="20_반응.svg" alt="가상 반응 설문 다섯 문항의 평균. 업무 관련성 3.85, 실습 도움 3.44, 명확성 3.60, 속도 3.18, 적용 계획 3.47점."><figcaption>평균만 보지 않고 문항별 유효 응답 수와 분포를 함께 읽습니다.</figcaption></figure>
<p>원문 68건의 키워드 분류는 검토 초안입니다. 긍정 18·부정 18·혼합 13·중립 10·불확실 9건이며 원문 빈칸이 4건 있습니다. 주제는 중복될 수 있습니다. 이 72명 자료에 KOTE를 실행한 결과가 아닙니다.</p>
<p>응답자와 미응답자의 사전 행동점수 평균은 44.16점과 39.46점입니다. 이 차이는 응답 편향을 검토할 이유이며 보정을 완료했다는 뜻은 아닙니다.</p>
<div class="links"><a href="03_반응_문항별집계.csv" download>문항별 표 저장</a><a href="04_반응_원문검토초안.csv" download>원문과 검토 초안 저장</a></div></details></section>
<section id="comparison"><div class="question"><span class="number">비교 조건</span><h2>누구와 누구를 비교했나요?</h2></div>
<p>참여 90명과 미참여 150명에서 교육 전 특성만 사용해 성향점수를 계산했습니다. 같은 운영단위 안에서 가까운 사람을 고르는 규칙으로 <strong>{ps["n_pairs"]}쌍</strong>이 만들어졌습니다.</p>
<p class="statement">매칭 후에도 사전 차이가 큽니다.<span class="sub">가장 큰 |SMD| {ps["balance_matched"]["max_abs_smd"]:.3f} · 사전 보고 1건당 소요시간</span></p>
<p class="limit"><strong>잘 맞춰진 비교집단이라고 부르기 어렵습니다.</strong> 사전 업무시간뿐 아니라 업무 표준화와 사전 AI 학습시간에도 차이가 남습니다. 아래 행동·생산성 결과는 이 한계를 가진 조건부 비교입니다.</p>
<div class="next"><strong>다음 평가에서는</strong>비교할 팀을 교육 전에 더 확보하고 업무 난이도·기존 자동화·관리자 지원·동시 업무 변화를 기록합니다. 비교 기준을 결과를 보기 전에 정합니다.</div>
<details><summary>표본 흐름과 잔여 차이를 확인합니다</summary>
<p>전역 공통 범위에는 참여 90명·미참여 141명이 있습니다. 칼리퍼는 로짓 {ps["caliper_logit"]:.6f}입니다. 같은 운영단위 조건과 가까운 대조군의 수가 제한되어 참여 60명은 매칭되지 않았습니다. 대조군 120명 중 9명은 전역 범위 밖, 111명은 선택되지 않았습니다.</p>
{balance}<figure><img src="21_균형.svg" alt="매칭 전후 표준화 차이. 사전 분/보고건의 차이가 매칭 후 0.695로 남아 비교집단의 균형이 불충분함."><figcaption>0.10은 점검 기준이며 인과 타당성을 보장하는 경계가 아닙니다.</figcaption></figure>
<p>행동 완전관측 표본의 최대 |SMD|는 {ps["balance_behavior_complete"]["max_abs_smd"]:.3f}, 생산성 표본은 {ps["balance_productivity_complete"]["max_abs_smd"]:.3f}입니다. 결측으로 표본이 줄어든 뒤에도 다시 확인했습니다.</p>
<div class="links"><a href="05_성향점수와선택상태.csv" download>선택·제외 상태 저장</a><a href="06_고정매칭쌍.csv" download>매칭 쌍 저장</a><a href="07_공변량균형.csv" download>전체 균형표 저장</a></div></details></section>
<section id="behavior"><div class="question"><span class="number">질문 2</span><h2>리더의 행동은 어떻게 달라졌나요?</h2></div>
<p class="statement">외부 행동점수의 변화 차이 {ci(b,"점")}</p>
<p>같은 27쌍·54명·18개 운영단위에서 참여 집단은 {b["treated_mean_pre"]:.2f}→{b["treated_mean_post"]:.2f}점, 대조 집단은 {b["control_mean_pre"]:.2f}→{b["control_mean_post"]:.2f}점으로 변했습니다. 외부 점수에는 상사·동료·부하 평정을 사용하며 자기평가는 따로 봅니다.</p>
<p class="limit"><strong>점수 변화가 교육만의 효과라는 뜻은 아닙니다.</strong> 매칭 30쌍 중 추적 점수가 부족한 3쌍이 제외되었습니다. 잔여 불균형, 평정자 변화, 미측정 동기·지원, 같은 단위 안의 학습 확산이 남습니다.</p>
<div class="next"><strong>다음 운영에서는</strong>O1 과제 도출, O2 실험 설계, O3 근거 검토, O4 정착·측정의 관찰 기회를 명확히 하고 평정자와 누락 사유를 계속 기록합니다.</div>
<details><summary>변화 그림과 회귀·PSM·DID의 차이를 봅니다</summary>
<figure><img src="22_행동변화.svg" alt="27개 완전관측 쌍에서 참여 집단의 외부 행동점수가 43.44에서 48.51, 대조 집단은 42.32에서 43.95로 변함."><figcaption>행동점수는 0~100점입니다. 같은 표본의 변화 차이를 비교합니다.</figcaption></figure>
{methods}<p>회귀는 사전 특성을 조정한 추적 시점의 관련성입니다. PSM 사후 비교와 DID는 같은 완전관측 27쌍을 사용하지만 각각 사후 차이와 변화 차이를 묻습니다. 어느 방법도 잔여 불균형을 없었다고 만들지 않습니다.</p>
<p>주 표본 중 사전 두 시점까지 관측된 25쌍의 사전 경로 차이는 {s["prepath"]["behavior"]["estimate"]:+.2f}점입니다. 95% 구간은 {s["prepath"]["behavior"]["ci95_low"]:+.2f}~{s["prepath"]["behavior"]["ci95_high"]:+.2f}점입니다. 유의하지 않다고 평행추세를 증명한 것은 아닙니다.</p>
<p class="small">구간은 운영단위 군집 CR1과 t(G−1)로 계산했습니다. 성향점수·매칭 선택까지 포함한 불확실성이 아니며 군집 수가 제한된 근사입니다.</p>
<div class="links"><a href="08_질문별_변화차이.csv" download>변화 차이 표 저장</a><a href="09_회귀계수.csv" download>회귀 결과 저장</a><a href="18_다면과목표별_기술통계.csv" download>역할·목표별 결과 저장</a></div></details></section>
<section id="productivity"><div class="question"><span class="number">질문 3</span><h2>팀 업무 시간과 품질은 어떻게 달라졌나요?</h2></div>
<p class="statement">보고 1건당 시간의 변화 차이 {ci(p,"분")}</p>
<p>월간 기록이 모두 있는 25쌍·50팀·19개 운영단위를 비교했습니다. 음수는 비교집단보다 소요시간이 더 감소한 방향입니다. 같은 범위의 보고 업무인지, 오류와 처리량은 어떤지 함께 봅니다.</p>
<p class="limit"><strong>시간 감소와 품질 유지의 결론을 구분합니다.</strong> 오류율 변화 차이는 {q["estimate"]:+.2f}%p이며 구간 {q["ci95_low"]:+.2f}~{q["ci95_high"]:+.2f}%p는 0을 포함합니다. 품질 개선이나 품질 비열등성을 확정할 수 없습니다. 사전 시간에도 큰 불균형이 남습니다.</p>
<div class="next"><strong>다음 운영에서는</strong>오류의 정의와 업무 난이도를 고정하고 추가 보고 주기의 기록을 모읍니다. 시간 감소는 작업 여력으로 읽으며 인건비 절감이나 ROI로 바로 환산하지 않습니다.</div>
<details><summary>팀별 시간·오류의 분모와 추적 조건을 확인합니다</summary>
{productivity}<figure><img src="23_생산성변화.svg" alt="25개 완전관측 쌍의 보고 1건당 시간 변화. 참여팀 128.75에서 110.56분, 대조팀 115.00에서 109.03분."><figcaption>분/보고건은 총 투입시간×60÷보고 건수입니다. 재작업 시간은 총시간에 이미 포함되어 있습니다.</figcaption></figure>
<p>각 팀을 같은 비중으로 비교합니다. 오류율은 팀의 오류 보고 건수÷보고 건수×100이며 변화 단위는 %p입니다. 모든 보고를 한꺼번에 합친 가중 오류율과는 다른 질문입니다. 매칭 30쌍 중 5쌍의 월간 기록이 부족했습니다.</p>
<p>같은 생산성 표본의 사전 경로 차이는 {s["prepath"]["productivity"]["estimate"]:+.2f}분, 구간 {s["prepath"]["productivity"]["ci95_low"]:+.2f}~{s["prepath"]["productivity"]["ci95_high"]:+.2f}분입니다. 두 사전 시점의 한 구간만으로 교육 후의 비교 경로를 보장할 수 없습니다.</p>
<div class="links"><a href="17_생산성_완전관측쌍.csv" download>팀 비교표 저장</a><a href="10_표본과결측.csv" download>시점별 결측표 저장</a><a href="15_가정민감도.csv" download>가정 민감도 표 저장</a></div></details></section>
'''
    page+='''<section id="improve"><div class="question"><span class="number">다음 결정</span><h2>무엇을 바꾸고 무엇을 더 확인할까요?</h2></div>
<p>아래는 이미 시행한 조치가 아니라 결과에 연결한 개선 제안입니다. 담당 역할과 확인 시점을 정해 다음 운영 계획에 넣습니다.</p>
<div class="next"><strong>교육 방식</strong>한 화면·한 행동의 안내, 실행 뒤 멈춤, 잘못된 결과를 고치는 짧은 연습을 보완합니다. 문항별 반응과 단계별 질문으로 다시 확인합니다.</div>
<div class="next"><strong>업무 환경</strong>자료 접근권한과 공통 양식을 사전에 준비하고 관리자와 현업 실험 시간을 합의합니다. 교육만으로 해결하기 어려운 조건을 따로 관리합니다.</div>
<div class="next"><strong>평가 설계</strong>교육 전에 비교 가능한 팀과 측정 기준을 확보하고 시점별 누락을 줄입니다. 시간·처리량·오류를 추가 주기에 걸쳐 함께 추적합니다.</div>
<details><summary>최종 보고서에 넘길 파일과 검토 조건</summary>
<ul><li>01_평가요약.json과 질문별 해설에서 실제 수치·표본을 가져옵니다.</li><li>반응, 행동, 팀 생산성을 별도 문단으로 씁니다.</li><li>매칭 후 잔여 불균형과 완전관측 탈락을 본문에 포함합니다.</li><li>이번 결과로 결정할 일과 추가 자료를 모은 뒤 결정할 일을 구분합니다.</li><li>실제 비용 절감액이나 새로운 성과 목표를 근거 없이 만들지 않습니다.</li></ul>
<div class="links"><a href="01_평가요약.json" download>분석 요약 JSON 저장</a><a href="02_질문별_결과해설.md" download>질문별 해설 저장</a><a href="../03_AI요청문.md">분석·개선 요청문</a><a href="../02_준비자료/07_변수와분석기준.md">변수와 방법 기준</a></div></details>
<details><summary>선택 확장: 기존 KOTE·STM 600건과 RDD 800명</summary>
<p>두 사례는 원래의 입력·코드·결과를 그대로 복사한 기존 실행본입니다. 이번 AX240의 새 분석과 결합하지 않습니다. 150분 강의에서는 결과와 조건을 읽고 모델 설치·전체 재실행은 선택 확장으로 둡니다.</p>
<ul><li><strong>TEXT600:</strong> 가상 후기 600건의 다중 감정과 주제입니다. 새 반응 72명과 다른 코퍼스이며 감정 점수는 만족도 점수가 아닙니다.</li><li><strong>RDD800:</strong> 지원 필요 점수 60점의 배정 기준을 가진 별도 800명입니다. AX240에는 이 기준이 없습니다. 기존 주 결과는 기준점 근처 314명의 국소 비교입니다.</li></ul>
<div class="links"><a href="../06_확장사례/00_확장사례_안내.md">별도 사례의 읽는 순서</a><a href="../../../11_시연강의/05_텍스트분석/10_텍스트결과보기.html">기존 KOTE·STM 결과 화면</a><a href="../06_확장사례/02_RDD800_기존실행본/08_결과/13_RDD기준점.png">기존 RDD 그림</a><a href="26_확장사례요약.json" download>기존 실행본 요약</a></div></details>
<div class="actions"><a class="button primary" href="../../07_결과보고/04_완성자료/02_최종결과보고서.html">07 · 최종 보고서로 이어갑니다</a><a class="button" href="../05_직접실행하기.md">내 자료 폴더에서 다시 실행합니다</a></div></section>
<footer><p>학습용 가상 과정 SYN_AX_PRODUCTIVITY_2027_01 · 새 독립 자료 seed 2026120201 · 원본과 실행 기록을 확인할 수 있습니다.</p>
<div class="links"><a href="14_실제실행기록.json">새 분석 실행기록</a><a href="25_통합검증기록.json">재현·조인 검증</a><a href="../06_확장사례/00_복사검증.json">기존 확장사례 복사 검증</a><a href="../06_분석실행.py" download>실행 코드 저장</a></div>
<p>통계 구간과 검증 통과는 교육의 인과효과나 도구의 타당성 인증을 뜻하지 않습니다.</p></footer></main></body></html>
'''
    (OUT/"02_평가질문별결과.html").write_text(page,encoding="utf-8")
    print("Static question/result/limitation/improvement page built from executed summary.")
if __name__=="__main__":main()
