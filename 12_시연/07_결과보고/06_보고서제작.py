#!/usr/bin/env python3
"""가상 AX 교육의 제공 분석 결과를 MD·HTML·DOCX 보고서로 정리한다."""
from pathlib import Path
import argparse,json,html
from urllib.parse import quote

HERE=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument("--without-docx",action="store_true",help="표준 라이브러리로 Markdown과 HTML만 생성")
args=parser.parse_args()
E=json.loads((HERE/"02_준비자료/04_평가요약.json").read_text())
assert E["course_id"]=="SYN_AX_PRODUCTIVITY_2027_01" and E["is_synthetic"]
OUT=HERE/"04_완성자료";OUT.mkdir(parents=True,exist_ok=True)
def num(x):return f"{x:.2f}"
def signed(x):return f"{x:+.2f}"
def interval(x):return f'{num(x["ci95_low"])} ~ {num(x["ci95_high"])}'
sections=[]
def section(title,paras=(),table=None):sections.append({"title":title,"paragraphs":list(paras),"table":table})
section("1. 보고 결론",[
"다음 운영에서는 단계별 연습과 현업 실행 조건을 보강하고, 효과평가의 비교 가능성을 먼저 높일 것을 제안한다. 가상 자료의 계산에서 행동 점수와 건당 처리시간의 개선 방향이 관찰되었지만, 매칭 후에도 사전 특성의 차이가 남아 교육의 인과효과로 확정하기 어렵다.",
"이 문서는 「전사 성과 창출을 위한 우리 팀의 AX 과제 도출 및 수행」을 운영했다고 가정한 학습용 보고서다. 실제 교원그룹 임직원의 기록이나 실제 교육 성과가 아니다. 2027년 교육과 추적평가는 가상 설정이며, 자료와 문서의 제작 기준일은 2026-12-02다.",
f'분석 범위는 가상 리더 {E["population"]["leaders"]}명과 각 리더가 맡은 {E["population"]["teams"]}개 팀이다. 교육 초대 96명 중 90명이 참여했고, 반응 설문에는 72명이 응답했다. 현장 워크숍의 실시간 질문·투표 기록은 이 분석에 합치지 않았다. [자료 4]'
])
section("2. 어떤 요구를 어떻게 교육으로 연결했는가",[
"사전 니즈 응답자 120명 중 자료 취합을 먼저 개선하고 싶다는 응답은 62명(51.7%)이었다. 다만 중요도와 현재 수준의 자기보고 격차는 보고 초안 후보가 더 컸다. 선호 빈도, 업무량, 자료 준비와 실행 조건을 함께 보고 자료 취합을 대표 완성 사례로 선정했다. [자료 1]",
"대표팀의 사전 상태는 월간 보고 20건, 총 44시간이다. 취합 24시간, 초안 12시간, 검토 8시간으로 구성되며 재작업 6시간은 44시간 안에 포함된다. 최종 오류 문서는 4건으로 20%다. 이 사전 수치는 대표팀의 교육 후 성과가 아니다. [자료 1]",
"교육은 과제 도출, 작은 시험 설계, 결과 검토, 정착과 측정의 네 목표를 다룬다. 4차시 12시간 과정 중 30분을 대표 학습구간으로 제작했다. 완성 사례 관찰, 일부 완성 과제, 직접 작성, 기준 검토를 순서대로 배치하고 PPT와 HTML에 같은 사례와 수치를 사용했다. [자료 2]",
"가상 운영 페이지는 교육 공지, 질의응답, 투표와 퀴즈를 제공한다. 개인 실행계획은 HTML에서 작성·저장하며 운영 페이지의 과제 제출과 강사 피드백 기능은 사용하지 않는다. 출결·설문·다면평가 자료는 사전에 생성한 별도 가상 자료다. [자료 3]"
])
reaction_rows=[[i["label"],f'{i["n_valid"]}명',f'{i["n_item_missing"]}명',num(i["mean_1to5"]),f'{i["positive_percent_valid"]:.1f}%'] for i in E["reaction"]["items"]]
section("3. 교육 경험과 적용 준비는 어떠했는가",[
"참여자 90명 중 72명(80.0%)이 응답했다. 문항별 결측을 제외한 유효 응답을 분모로 계산했다. 4~5점 비율은 각 문항 유효 응답자 중 해당 점수를 고른 비율이다. [자료 4]",
"업무 관련성에 비해 진행 속도와 실습의 도움 점수가 낮았다. 다음 운영에서는 완성 사례를 먼저 보여주고, 작은 단위의 연습과 확인 시간을 늘리는 개선안을 검토한다. 이 해석은 자발적 설문 응답자의 경험을 요약한 것이며 실제 행동 변화의 증거를 대신하지 않는다."
],(["문항","유효 응답","결측","평균 / 5","4~5점 비율"],reaction_rows))
section("4. 주관식 의견에서는 무엇을 확인했는가",[
f'72개 응답행 중 실제 의견은 {E["reaction"]["nonempty_comments"]}개다. 키워드 규칙으로 분류한 검토 초안은 긍정 18개, 부정 18개, 혼합 13개, 중립 10개, 판단 유보 9개, 빈 응답 4개다. 이는 모델의 정답 라벨이나 자동 판정이 아니다. [자료 4]',
"키워드 주제 후보는 복수로 부여될 수 있다. 성과 측정 31개, 현업 실험 27개, 자료·권한 19개, 검토·근거 18개, 학습 속도 14개를 원문과 다시 대조한다. 건수 합계를 응답자 수로 해석하지 않는다.",
"새 과정의 68개 의견과 KOTE·구조적 토픽모형(STM) 확장 사례의 600개 문서는 다른 자료다. 확장 사례에서는 감정별 점수, 토픽 대표 원문, 사전 경험이나 직무와의 관계를 읽는 방법을 시연한다. 그 결과를 이번 교육의 만족도나 효과로 옮기지 않는다."
])
b=E["behavior"];r=E["regression"]
section("5. 리더의 행동은 어떻게 달라졌는가",[
"다면평가는 자기평가를 별도로 두고 상사 25%, 동료 25%, 부하 50%로 외부 평가 점수를 계산했다. 평가 항목과 응답자 수의 기준을 충족하지 못한 시점은 결측으로 남겼다. [자료 4]",
f'성향점수를 교육 전 변수로 추정해 30쌍을 매칭했다. 사전과 추적 행동점수가 모두 있는 27쌍, 54명, 18개 운영단위에서 참여집단 변화는 {signed(b["mean_change_treated"])}점, 비교집단 변화는 {signed(b["mean_change_control"])}점이었다. 두 변화의 차이(DID)는 {signed(b["estimate"])}점이며 조건부 95% 구간은 {interval(b)}점이다.',
f'별도의 회귀분석은 완전 관측 219명에서 사전 특성을 조정한 추적 점수의 관련성 {signed(r["estimate"])}점(95% 구간 {interval(r)}점)을 보였다. 회귀의 219명과 매칭 DID의 54명은 서로 다른 분석표본이다.',
"DID 구간은 완전관측 표본, 적합된 성향점수와 고정된 매칭에 조건부다. 회귀 구간은 완전관측 표본과 지정한 회귀모형에 조건부다. 매칭 선택의 불확실성, 관찰하지 못한 동기나 지원, 동시 업무 변화까지 제거한 인과효과 구간은 아니다."
])
p=E["productivity"];q=E["quality"];t=E["throughput"]
section("6. 팀 업무 시간과 품질은 어떻게 달라졌는가",[
"생산성은 사전과 추적 업무기록이 모두 있는 25쌍, 50개 팀, 19개 운영단위에서 분석했다. 같은 정의의 보고 건수를 사용하되 문서 난이도와 업무 구성의 차이가 남을 수 있다. [자료 4]",
f'참여팀의 건당 시간 변화는 {signed(p["mean_change_treated"])}분, 비교팀은 {signed(p["mean_change_control"])}분이었다. 변화 차이는 {signed(p["estimate"])}분/건이다. 이는 가상 기록에서 계산한 처리시간 차이이며 급여나 실제 지출 감소액이 아니다.',
"오류율 차이의 구간은 0을 포함한다. 품질이 확실히 좋아졌거나 나빠지지 않았다는 결론을 이 결과만으로 내리지 않는다. 품질 유지 여부를 판단하려면 사전에 허용할 오류 변화와 확인 방법을 정하고 충분한 기록을 더 확보해야 한다."
],(["지표","변화 차이","조건부 95% 구간"],[
["건당 처리시간",signed(p["estimate"])+"분/건",interval(p)+"분/건"],
["시간당 처리량",signed(t["estimate"])+"건/시간",interval(t)+"건/시간"],
["최종 오류율",signed(q["estimate"])+"%p",interval(q)+"%p"]
]))
section("7. 결과를 어디까지 해석할 수 있는가",[
f'매칭 후 사전 특성 차이의 최대 절대 표준화 차이(|SMD|)는 {E["psm"]["balance_matched"]["max_abs_smd"]:.3f}이다. SMD는 두 집단의 사전 특성 차이를 같은 척도로 비교한 값이다. 가장 큰 차이는 사전 건당 시간이며 업무 표준화, 사전 AI 학습시간 등에도 차이가 남았다. 따라서 “유사한 비교집단을 확보했다”는 전제로 보고하지 않는다.',
"공통 범위에 있는 대상 중에서도 운영단위 일치와 거리 제한 때문에 30쌍만 남았다. 참여자 60명과 비참여자 120명은 매칭 결과에 포함되지 않는다. 이후 행동 분석에서는 3쌍, 생산성 분석에서는 5쌍이 결측으로 더 제외된다. 전체 240명의 결과로 일반화하기 어렵다.",
f'사전 두 시점의 행동 변화 차이는 25쌍·17개 운영단위에서 {signed(E["prepath"]["behavior"]["estimate"])}점(95% 구간 {interval(E["prepath"]["behavior"])}점)이었다. 시간 변화 차이는 25쌍·19개 운영단위에서 {signed(E["prepath"]["productivity"]["estimate"])}분/건(95% 구간 {interval(E["prepath"]["productivity"])}분/건)이었다. 사전 구간이 하나이고, 통계적으로 유의하지 않다고 평행추세가 성립하는 것은 아니다.',
"주요 결과와 보조 결과를 여러 번 비교했지만 다중비교 보정은 수행하지 않았다. 민감도 표는 가정한 차이를 더하거나 뺀 예시이며 실제 편향을 추정한 결과가 아니다. 데이터·seed·매칭 규칙은 원하는 결론에 맞춰 바꾸지 않았다."
])
section("8. 다음 운영의 개선안",[
"아래 내용은 가상 과정의 다음 운영을 위한 제안이다. 실제 담당자 배정, 승인이나 일정 확정을 뜻하지 않는다. 결과를 설명하는 문장과 실행할 조치를 분리해 검토한다."
],(["개선 대상","제안 조치","다음에 확인할 자료"],[
["학습 속도와 연습","완성 사례, 일부 완성, 직접 작성 순서를 유지하고 확인 시간을 확보","짧은 확인 질문, 단계별 소요시간, 미완성 항목"],
["현업 적용 조건","공통 항목·단위, 허용 자료, 접근 승인과 최종검토자 확보","자료 준비 여부, 접근 지연, 예외와 수정 기록"],
["행동 변화","과제 도출·실험·검토·측정 행동을 같은 기준으로 반복 관찰","자기평가와 외부평가 분리, 평가자 구성과 결측"],
["생산성 측정","시간, 처리량, 오류와 문서 난이도를 같은 기간에 기록","전체 시간과 재작업의 중복 여부, 오류 정의"],
["효과평가 설계","참여 선정 이유를 더 수집하고 비교군·시점 확보 방식을 사전 검토","사전 공변량 균형, 관찰 범위, 탈락과 동시 개입"]
]))
section("9. 최종 보고와 다음 판단",[
"현재 보고할 수 있는 내용은 참여와 반응의 기술통계, 특정 완전 관측 표본의 행동·시간·품질 변화 차이, 남아 있는 비교집단 차이와 결측이다. 실제 전사 성과, 확정적 교육 인과효과, 현금 절감이나 투자수익률은 이 자료로 산출하지 않았다.",
"다음 과정으로 확대하기 전에 학습 지원과 현업 실행 조건을 보강하고, 비교 가능성 및 측정 자료의 품질을 개선하는 것이 우선이다. 같은 분석 규칙을 적용한 후 결과와 한계를 함께 재검토한다.",
"RDD 800명은 선발 기준점 인근을 비교하는 별도 가상 사례다. KOTE·STM 600문서와 함께 방법을 넓혀 보는 참고자료로 제공하며, 현재 240명 과정의 사람·팀 식별자와 결합하지 않는다."
])

SOURCES=[
("자료 1  교육요구분석 보고서","12_시연/02_교육요구분석/04_완성자료/01_교육요구분석_보고서.md","01_교육요구분석_보고서.md"),
("자료 2  교육과정 설계안","12_시연/03_교육과정설계/04_완성자료/01_교육과정_설계안.md","02_교육과정_설계안.md"),
("자료 3  가상 교육운영 요약","12_시연/07_결과보고/02_준비자료/03_가상교육운영_요약.json","03_가상교육운영_요약.json"),
("자료 4  실제 계산한 평가 요약","12_시연/06_교육결과분석/04_완성자료/01_평가요약.json","04_평가요약.json"),
("자료 5  실행 코드와 검증","12_시연/06_교육결과분석/06_분석실행.py",None)
]
title="AX 교육 결과와 개선안"
subtitle="전사 성과 창출을 위한 우리 팀의 AX 과제 도출 및 수행"
intro="가상 자료를 실제 계산한 결과를 정리한 보고서 예시"
meta="가상 추적평가 기준일 2027-11-02 / 문서 제작 기준일 2026-12-02"
md=["# "+title,"",subtitle,"","> "+intro+"\n> "+meta,""]
htmlparts=[]
for i,s in enumerate(sections):
 md+=["## "+s["title"],""]
 htmlparts.append('<section id="section-'+str(i+1)+'"><h2>'+html.escape(s["title"])+'</h2>')
 for para in s["paragraphs"]:md+=[para,""];htmlparts.append("<p>"+html.escape(para)+"</p>")
 if s["table"]:
  heads,rows=s["table"];md+=["| "+" | ".join(heads)+" |","|"+"---|"*len(heads)]+["| "+" | ".join(row)+" |"for row in rows]+[""]
  htmlparts.append('<div class="table-wrap" tabindex="0" role="region" aria-label="'+html.escape(s["title"])+' 표"><table><thead><tr>'+''.join("<th scope='col'>"+html.escape(h)+"</th>"for h in heads)+"</tr></thead><tbody>"+''.join("<tr>"+''.join("<td>"+html.escape(c)+"</td>"for c in row)+"</tr>"for row in rows)+"</tbody></table></div>")
 htmlparts.append("</section>")
md+=["## 자료와 재현",""]
for label,path,local in SOURCES:md+=["- ["+label+"]("+(("../02_준비자료/"+local) if local else "../../06_교육결과분석/06_분석실행.py")+")"]
md+=["","이 보고서는 평가 요약 JSON을 읽어 수치를 넣은 검토 예시다. 실제 AI 실행의 원문과 구분한다. 재작성 요청문은 단계 07의 03_AI요청문.md를 사용한다.",""]
(OUT/"01_최종결과보고서.md").write_text("\n".join(md))
links=''.join('<li><a href="'+html.escape(("../02_준비자료/"+local)if local else "../../06_교육결과분석/06_분석실행.py",quote=True)+'">'+html.escape(label)+'</a></li>'for label,path,local in SOURCES)
css='''@font-face{font-family:"Noto Sans KR";src:url("../../../11_시연강의/08_디자인/02_NotoSansKR.woff2") format("woff2");font-weight:100 900;font-display:swap}
:root{color-scheme:light;scroll-padding-top:90px;font-family:"Noto Sans KR",sans-serif;background:#fff;color:#252525}*{box-sizing:border-box}body{margin:0;font-size:17px;line-height:1.85}nav{position:sticky;top:0;background:#ffffffee;border-bottom:1px solid #e4e4e4;padding:12px max(20px,calc((100vw - 1040px)/2));display:flex;flex-wrap:wrap;gap:10px 24px;z-index:2}a{color:#a54400;text-underline-offset:4px}a:focus-visible{outline:3px solid #ff7200;outline-offset:4px}main{max-width:1040px;margin:auto;padding:42px 24px 80px}h1{font-size:clamp(32px,4vw,48px);line-height:1.3;margin:20px 0}h2{font-size:26px;line-height:1.5;margin:0 0 18px}section{padding:34px 0;border-bottom:1px solid #e6e6e6}p{max-width:78ch}.kicker{font-size:15px;color:#a54400;font-weight:700}.subtitle{font-size:22px}.meta{color:#666;font-size:15px}.download{display:inline-block;padding:12px 18px;border:1px solid #a54400;border-radius:8px}.table-wrap{overflow:auto;margin:24px 0}table{border-collapse:collapse;width:100%;min-width:580px;font-size:16px}th,td{padding:13px 14px;border:1px solid #e6e6e6;text-align:left;vertical-align:top}th{background:#faf6f2}footer{padding-top:24px;font-size:15px;color:#555}@media(max-width:500px){main{padding-inline:18px}nav{padding-inline:18px;gap:8px 18px;font-size:15px}h2{font-size:23px}}@media print{nav,.download{display:none}main{max-width:none;padding:0}section{break-inside:auto}h2{break-after:avoid}table{min-width:0}body{font-size:11pt}a{color:inherit;text-decoration:none}}'''
page='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+css+'</style></head><body><nav aria-label="보고서 목차"><a href="../../00_강의안내/02_시연따라보기.html#report">강의 흐름</a><a href="#section-3">평가 결과</a><a href="#section-8">개선안</a><a href="#sources">자료</a></nav><main><header><p class="kicker">'+intro+'</p><h1>'+title+'</h1><p class="subtitle">'+subtitle+'</p><p class="meta">'+meta+'</p><a class="download" href="03_최종결과보고서.docx" download>Word 보고서 내려받기</a></header>'+''.join(htmlparts)+'<section id="sources"><h2>자료와 재현</h2><ul>'+links+'</ul><p>사전 준비한 분석 결과를 읽어 구성한 검토 예시입니다. 전체 과정의 원본 자료와 요청문은 번호순 시연 폴더에서 확인할 수 있습니다.</p></section><footer>SYN_AX_PRODUCTIVITY_2027_01 · 모든 내부 자료는 가상</footer></main></body></html>'
(OUT/"02_최종결과보고서.html").write_text(page)

if not args.without_docx:
 from docx import Document
 from docx.shared import Cm,Pt,RGBColor
 from docx.oxml import OxmlElement
 from docx.oxml.ns import qn
 from docx.opc.constants import RELATIONSHIP_TYPE as RT
 from docx.enum.table import WD_TABLE_ALIGNMENT,WD_CELL_VERTICAL_ALIGNMENT
 doc=Document();sec=doc.sections[0];sec.page_width=Cm(21);sec.page_height=Cm(29.7)
 sec.top_margin=Cm(1.8);sec.bottom_margin=Cm(1.8);sec.left_margin=Cm(2);sec.right_margin=Cm(2)
 for name in ["Normal","Title","Subtitle","Heading 1","Heading 2","Caption","Header","Footer","List Bullet"]:
  st=doc.styles[name];st.font.name="Noto Sans KR";st.font.size=Pt(10.5 if name=="Normal" else 10)
  rf=st._element.get_or_add_rPr().get_or_add_rFonts()
  for key in ["asciiTheme","hAnsiTheme","eastAsiaTheme","cstheme","csTheme"]:
   rf.attrib.pop(qn("w:"+key),None)
  for key in ["ascii","hAnsi","eastAsia","cs"]:rf.set(qn("w:"+key),"Noto Sans KR")
  st.font.color.rgb=RGBColor.from_string("252525")
  st.paragraph_format.space_after=Pt(6);st.paragraph_format.line_spacing=1.15
 doc.styles["Title"].font.size=Pt(23);doc.styles["Title"].font.bold=True
 doc.styles["Heading 1"].font.size=Pt(15);doc.styles["Heading 1"].font.bold=True
 doc.styles["Heading 1"].font.color.rgb=RGBColor.from_string("A54400")
 doc.styles["Heading 1"].paragraph_format.space_before=Pt(14)
 doc.styles["Heading 1"].paragraph_format.keep_with_next=True
 doc.styles["Subtitle"].font.size=Pt(11.5);doc.styles["Subtitle"].font.italic=False
 for border in doc.styles["Title"].element.xpath("./w:pPr/w:pBdr/w:bottom"):border.set(qn("w:val"),"nil")
 doc.add_paragraph(intro,"Caption");doc.add_paragraph(title,"Title");doc.add_paragraph(subtitle,"Subtitle");doc.add_paragraph(meta,"Caption")
 def hyperlink(par,label,url):
  rel=par.part.relate_to(url,RT.HYPERLINK,is_external=True);h=OxmlElement("w:hyperlink");h.set(qn("r:id"),rel)
  rr=OxmlElement("w:r");pr=OxmlElement("w:rPr");c=OxmlElement("w:color");c.set(qn("w:val"),"A54400");pr.append(c);rr.append(pr)
  t=OxmlElement("w:t");t.text=label;rr.append(t);h.append(rr);par._p.append(h)
 for s in sections:
  doc.add_heading(s["title"],1)
  for para in s["paragraphs"]:doc.add_paragraph(para)
  if s["table"]:
   heads,rows=s["table"];tb=doc.add_table(rows=1,cols=len(heads));tb.alignment=WD_TABLE_ALIGNMENT.CENTER;tb.autofit=False
   widths=[3.8,2.5,2.2,2.6,3.9] if len(heads)==5 else [4.0,5.0,8.0]
   if len(heads)==5:widths=[4.5,2.5,2.0,2.5,5.5]
   for i,w in enumerate(widths):tb.columns[i].width=Cm(w)
   for i,h in enumerate(heads):tb.rows[0].cells[i].text=h
   trpr=tb.rows[0]._tr.get_or_add_trPr();repeat=OxmlElement("w:tblHeader");repeat.set(qn("w:val"),"true");trpr.append(repeat)
   for row in rows:
    cells=tb.add_row().cells
    for i,value in enumerate(row):cells[i].text=value
   for ri,row in enumerate(tb.rows):
    no_split=OxmlElement("w:cantSplit");row._tr.get_or_add_trPr().append(no_split)
    for ci,cell in enumerate(row.cells):
     cell.width=Cm(widths[ci]);cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.TOP
     pr=cell._tc.get_or_add_tcPr();borders=OxmlElement("w:tcBorders")
     for edge in ["top","left","bottom","right"]:
      edge_el=OxmlElement("w:"+edge);edge_el.set(qn("w:val"),"single");edge_el.set(qn("w:sz"),"4");edge_el.set(qn("w:color"),"D9D9D9");borders.append(edge_el)
     pr.append(borders)
     mar=OxmlElement("w:tcMar")
     for side in ["top","left","bottom","right"]:
      el=OxmlElement("w:"+side);el.set(qn("w:w"),"85");el.set(qn("w:type"),"dxa");mar.append(el)
     pr.append(mar)
     if ri==0:
      sh=OxmlElement("w:shd");sh.set(qn("w:fill"),"F7F2EE");pr.append(sh)
     for pp in cell.paragraphs:
      pp.paragraph_format.space_after=Pt(3);pp.paragraph_format.line_spacing=1.1
      if ri==0:pp.paragraph_format.keep_with_next=True
      for rr in pp.runs:rr.font.name="Noto Sans KR";rr.font.size=Pt(9.5);rr.font.bold=(ri==0)
   doc.add_paragraph("")
 doc.add_heading("자료와 재현",1)
 for label,path,local in SOURCES:
  pp=doc.add_paragraph();hyperlink(pp,label,"https://01chungee10.github.io/HRDLecture/materials/"+quote(path,safe="/"))
 footer=sec.footer.paragraphs[0];footer.text="AX 교육 결과보고 예시"
 tab=OxmlElement("w:ptab")
 for key,val in [("alignment","right"),("relativeTo","margin"),("leader","none")]:tab.set(qn("w:"+key),val)
 footer.add_run()._r.append(tab);field=OxmlElement("w:fldSimple");field.set(qn("w:instr"),"PAGE");footer._p.append(field)
 doc.core_properties.title=title;doc.core_properties.subject=subtitle;doc.core_properties.author="HRDLecture"
 doc.save(OUT/"03_최종결과보고서.docx")
print(json.dumps({"course_id":E["course_id"],"source":"02_준비자료/04_평가요약.json","results":[p.name for p in sorted(OUT.iterdir()) if p.is_file()]},ensure_ascii=False))

