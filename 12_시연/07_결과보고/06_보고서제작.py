#!/usr/bin/env python3
"""가상 AX 교육의 제공 분석 결과를 MD·HTML·DOCX 보고서로 정리한다."""
from pathlib import Path
import argparse,json,html,csv
from urllib.parse import quote

HERE=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument("--without-docx",action="store_true",help="표준 라이브러리로 Markdown과 HTML만 생성")
args=parser.parse_args()
E=json.loads((HERE/"02_준비자료/04_평가요약.json").read_text())
profiles=json.loads((HERE/"02_준비자료/07_후기프로파일_분석요약.json").read_text())
profile_rows=profiles["profiles"]
assert profiles["n_valid"]==E["reaction"]["nonempty_comments"]
top_labels=" · ".join(f'{row["label"]} {row["n_responses"]}건' for row in profiles["kote"]["top_labels"][:3])
assert E["course_id"]=="SYN_AX_PRODUCTIVITY_2027_01" and E["is_synthetic"]
with (HERE/"02_준비자료/06_반응_원문검토초안.csv").open(encoding="utf-8-sig",newline="") as source_csv:
 feedback={row["response_id"]:row for row in csv.DictReader(source_csv)}
comment_rows=[[rid,feedback[rid]["comment"],reading] for rid,reading in [
 ("AX_S004","실습 유용성 인정 및 확인 시간 부족 지적"),
 ("AX_S012","자료 접근권한·표준 양식의 현업 적용 선행조건 제시"),
 ("AX_S007","교육 참여·양식 확인에 대한 중립적 활동 기록")
]]
OUT=HERE/"04_완성자료";OUT.mkdir(parents=True,exist_ok=True)
def num(x):return f"{x:.2f}"
def signed(x):return f"{x:+.2f}"
def interval(x):return f'{num(x["ci95_low"])} ~ {num(x["ci95_high"])}'
sections=[]
def section(title,paras=(),table=None):sections.append({"title":title,"paragraphs":list(paras),"table":table})
section("1. 핵심 결론",[
"개선 방향: 단계별 연습·확인 시간 확대, 자료 접근 및 현업 실험 지원, 비교집단 구성 보완",
"주요 결과: 외부 행동점수 개선 및 건당 처리시간 감소 방향의 변화 차이 관찰. 잔여 사전 불균형·결측을 고려한 조건부 비교",
f'대상 및 참여: 가상 리더 {E["population"]["leaders"]}명·{E["population"]["teams"]}개 팀, 초대 96명·참여 90명·반응 응답 72명 [자료 4]'
])
section("2. 교육요구 및 과정 설계",[
"경영 과제의 출발점: 장평순 회장의 학습 데이터 기반 학습관리·상담 정교화 강조, 그룹의 현업 AX 과제 발굴·검증 사례 확산 계획(교원그룹, 2026-10-08) [자료 9]",
"가상 적용 가설: 반복 보고의 자료 취합 시간을 줄이면서 오류를 관리하는 팀 과제의 검증 및 공유. 그룹 공개 방향을 바탕으로 구성한 교육 시나리오 [자료 1]",
"우선 과제: 자료 취합(C1). 사전 니즈 조사 120명 중 62명(51.7%) 선호, 보고 초안(C2)의 중요도-현재수준 격차 최대. 선호·업무량·자료 준비도·실행 조건 종합 검토 [자료 1]",
"대표팀 기준: 월간 보고 20건·총 44시간(취합 24시간·초안 12시간·검토 8시간, 재작업 6시간 포함), 최종 오류 4건(20%) [자료 1]",
"교육 구성: 과제 도출·실험 설계·결과 검토·정착 및 측정의 4개 목표. 4차시·12시간, 대표 제작 구간 30분. 완성 사례 → 일부 완성 → 직접 작성 → 기준 검토, PPTX·HTML 공통 사례 및 수치 [자료 2]",
"운영 기능: 교육 공지·질의응답·투표·퀴즈, HTML 개인 실행계획 작성 및 파일 저장 [자료 3]"
])
reaction_rows=[[i["label"],f'{i["n_valid"]}명',f'{i["n_item_missing"]}명',num(i["mean_1to5"]),f'{i["positive_percent_valid"]:.1f}%'] for i in E["reaction"]["items"]]
section("3. 교육 반응 및 적용 준비도",[
"응답 현황: 참여자 90명 중 72명(80.0%), 문항별 유효 응답을 분모로 평균·4~5점 비율 산출 [자료 4]",
"주요 결과: 업무 관련성 대비 진행 속도·실습 도움의 낮은 평가",
"개선 방향: 완성 사례 선행, 소단위 연습 및 결과 확인 시간 확대"
],(["문항","유효 응답","결측","평균 / 5","4~5점 비율"],reaction_rows))
section("4. 주관식 의견 분석",[
f'분석 대상: 72개 응답행 중 유효 의견 {E["reaction"]["nonempty_comments"]}개. 키워드 규칙 기반 분류 초안: 긍정 18개·부정 18개·혼합 13개·중립 10개·판단 유보 9개·빈 응답 4개 [자료 4]',
"주요 주제 후보(키워드 복수 집계): 성과 측정 31개·현업 실험 27개·자료 및 권한 19개·검토 및 근거 18개·학습 속도 14개. 원문 대조 및 라벨 검토 필요 [자료 6]",
f'KOTE 감정 후보: 유효 {profiles["n_valid"]}건의 서로 다른 문장 {profiles["n_unique"]}개에 적용. 임계값 {profiles["kote"]["threshold"]} 기준 상위 라벨 {top_labels}. 기준 통과 라벨 복수 집계. ‘없음’은 모델의 독립 라벨로 다른 감정과 동시 산출 가능 [자료 7·8]',
f'지원 요구 탐색: 문장 임베딩 기반 {profiles["clustering"]["k"]}개 군집(실루엣 {profiles["clustering"]["silhouette"]:.2f}). 낮은 군집 분리도와 반복 문구를 고려한 원문 대조. 주제명·지원안은 가상 응답의 탐색적 해석 [자료 7·8]',
"군집별 응답 분포: "+" · ".join(f'{item["name"]} {item["n_responses"]}건(서로 다른 {item["n_unique"]}문장)' for item in profile_rows)
],(["응답 ID","원문","해석 요지"],comment_rows))
b=E["behavior"];r=E["regression"]
section("5. 리더 행동 변화",[
"측정 기준: 자기평가 분리, 외부평가 상사 25%·동료 25%·부하 50% 가중치, 평가 항목·응답자 수 기준 미충족 시점의 결측 처리 [자료 4]",
f'PSM-DID: 교육 전 변수 기반 30쌍 매칭, 사전·추적 완전관측 27쌍·54명·18개 운영단위. 참여집단 {signed(b["mean_change_treated"])}점, 비교집단 {signed(b["mean_change_control"])}점, 변화 차이 {signed(b["estimate"])}점(조건부 95% 구간 {interval(b)}점)',
f'회귀분석: 완전관측 219명, 사전 특성 조정 후 추적 점수의 참여 관련성 {signed(r["estimate"])}점(95% 구간 {interval(r)}점). DID 54명과 별도 분석표본'
])
p=E["productivity"];q=E["quality"];t=E["throughput"]
section("6. 팀 생산성 및 품질 변화",[
"분석 표본: 사전·추적 완전관측 25쌍·50개 팀·19개 운영단위. 동일 보고 건수 정의 적용, 문서 난이도·업무 구성 차이 가능성 [자료 4]",
f'건당 처리시간 변화: 참여팀 {signed(p["mean_change_treated"])}분, 비교팀 {signed(p["mean_change_control"])}분, 변화 차이 {signed(p["estimate"])}분/건. 보고 업무의 건당 작업 여력 변화',
"품질 판단: 오류율 차이의 구간에 0 포함, 변화 방향 불확실. 품질 비열등성 판단을 위한 허용 오류 변화·확인 방법 사전 설정 및 추가 기록 수집"
],(["지표","변화 차이","조건부 95% 구간"],[
["건당 처리시간",signed(p["estimate"])+"분/건",interval(p)+"분/건"],
["시간당 처리량",signed(t["estimate"])+"건/시간",interval(t)+"건/시간"],
["최종 오류율",signed(q["estimate"])+"%p",interval(q)+"%p"]
]))
section("7. 해석 조건 및 추가 검증",[
f'공변량 균형: 매칭 후 최대 |SMD| {E["psm"]["balance_matched"]["max_abs_smd"]:.3f}(사전 특성의 표준화 집단 차이). 보고시간·업무 표준화·AI 학습시간의 잔여 불균형',
"표본 제한: 매칭 단계 참여자 60명·비참여자 120명 제외, 결과별 결측으로 행동 3쌍·생산성 5쌍 제외. 각 완전관측 표본에 한정한 해석",
f'사전 경로: 행동 25쌍·17개 운영단위 {signed(E["prepath"]["behavior"]["estimate"])}점(95% 구간 {interval(E["prepath"]["behavior"])}점), 시간 25쌍·19개 운영단위 {signed(E["prepath"]["productivity"]["estimate"])}분/건(95% 구간 {interval(E["prepath"]["productivity"])}분/건). 사전 1개 구간 및 추가 근거 기반 평행추세 검토 필요',
"추론 조건: 지정 모형·고정 매칭·완전관측 표본에 조건부인 95% 구간. 미측정 동기·지원, 평정자 변화, 단위 내 확산, 동시 업무 변화 및 매칭 선택 불확실성",
"보조 분석: 다중비교 보정 전 탐색 결과, 가정한 편향 기반 민감도 비교. 비용 효과 판단을 위한 비용 구조·추가 업무 배치 자료 확보 필요"
])
section("8. 차기 운영 개선안",[
"실행 계획: 담당 역할·확인 시점의 협의 및 운영 계획 반영"
],(["개선 대상","제안 조치","확인 지표·자료"],[
*[[row["name"]+" ("+row["representative_id"]+")",row["owner"]+" · "+row["action"],row["indicator"]] for row in profile_rows],
["학습 속도·연습","완성 사례 → 일부 완성 → 직접 작성 유지, 확인 시간 확보","확인 질문·단계별 소요시간·미완성 항목"],
["현업 적용 조건","공통 항목·단위, 허용 자료, 접근 승인 및 최종검토자 확보","자료 준비 여부·접근 지연·예외 및 수정 기록"],
["행동 변화","과제 도출·실험·검토·측정 행동의 동일 기준 반복 관찰","자기·외부평가 분리, 평가자 구성 및 결측"],
["생산성 측정","시간·처리량·오류·문서 난이도의 동일 기간 기록","전체 시간·재작업 중복 여부 및 오류 정의"],
["효과평가 설계","참여 선정 이유 추가 수집, 비교집단·측정 시점 확보 방식 사전 검토","사전 공변량 균형·관찰 범위·탈락 및 동시 개입"]
]))
section("9. 후속 의사결정",[
"차기 운영 제안: HRBP와 현업 책임자의 우선 과제 합의. 대표 후기·예외 원문 검토 후 교육 담당자의 연습 방식 조정 또는 자료 소유 부서의 권한·양식 보완",
"사업지표 확인: 다음 보고 주기의 건당 처리시간·최종 오류율 동시 기록. 미측정 지표는 현업과 별도 확인(교육사업의 상담 정정·재안내 건수, 타 팀의 검증 사례 재사용 건수)",
"추가 검증 후 결정: 비교집단·측정 자료 보완 및 동일 분석 규칙 적용 후 과정 확대 여부 판단"
])

SOURCES=[
("자료 1  교육요구분석 보고서","12_시연/02_교육요구분석/04_완성자료/01_교육요구분석_보고서.md","01_교육요구분석_보고서.md"),
("자료 2  교육과정 설계안","12_시연/03_교육과정설계/04_완성자료/01_교육과정_설계안.md","02_교육과정_설계안.md"),
("자료 3  가상 교육운영 요약","12_시연/07_결과보고/02_준비자료/03_가상교육운영_요약.json","03_가상교육운영_요약.json"),
("자료 4  실제 계산한 평가 요약","12_시연/06_교육결과분석/04_완성자료/01_평가요약.json","04_평가요약.json"),
("자료 5  실행 코드와 검증","12_시연/06_교육결과분석/06_분석실행.py",None),
("자료 6  반응 원문과 검토 초안","12_시연/07_결과보고/02_준비자료/06_반응_원문검토초안.csv","06_반응_원문검토초안.csv"),
("자료 7  후기 분석 요약","12_시연/06_교육결과분석/15_후기프로파일/02_분석요약.json","07_후기프로파일_분석요약.json"),
("자료 8  원문별 모델 결과","12_시연/06_교육결과분석/15_후기프로파일/03_후기별결과.csv","08_후기별_모델결과.csv"),
("자료 9  교원그룹 뉴스룸, 장평순 회장의 AI 전환 방향(2026-10-08)","https://www.kyowon.co.kr/Media/News_detail?nttId=1376",None)
]
def source_url(path,local):
 if path.startswith("https://"):
  return path
 return "../02_준비자료/"+local if local else "../../06_교육결과분석/06_분석실행.py"

title="AX 교육 결과 및 개선안"
subtitle="전사 성과 창출을 위한 우리 팀의 AX 과제 도출 및 수행"
intro="가상 AX 과정 결과보고 예시"
meta="가상 추적평가 기준일 2027-11-02 / 자료 개정일 2026-12-04"
md=["# "+title,"",subtitle,"","> "+intro+"\n> "+meta,""]
htmlparts=[]
for i,s in enumerate(sections):
 md+=["## "+s["title"],""]
 htmlparts.append('<section id="section-'+str(i+1)+'"><h2>'+html.escape(s["title"])+'</h2>')
 if s["paragraphs"]:
  md+=["- "+para for para in s["paragraphs"]]+[""]
  htmlparts.append('<ul class="report-points">'+''.join("<li>"+html.escape(para)+"</li>" for para in s["paragraphs"])+"</ul>")
 if s["table"]:
  heads,rows=s["table"];md+=["| "+" | ".join(heads)+" |","|"+"---|"*len(heads)]+["| "+" | ".join(row)+" |"for row in rows]+[""]
  htmlparts.append('<div class="table-wrap" tabindex="0" role="region" aria-label="'+html.escape(s["title"])+' 표"><table><thead><tr>'+''.join("<th scope='col'>"+html.escape(h)+"</th>"for h in heads)+"</tr></thead><tbody>"+''.join("<tr>"+''.join("<td>"+html.escape(c)+"</td>"for c in row)+"</tr>"for row in rows)+"</tbody></table></div>")
 htmlparts.append("</section>")
md+=["## 자료와 재현",""]
for label,path,local in SOURCES:md+=["- ["+label+"]("+source_url(path,local)+")"]
md+=["","- 재작성: 단계 07의 03_AI요청문.md 및 상기 자료",""]
(OUT/"01_최종결과보고서.md").write_text("\n".join(md))
links=''.join('<li><a href="'+html.escape(source_url(path,local),quote=True)+'">'+html.escape(label)+'</a></li>'for label,path,local in SOURCES)
css='''@font-face{font-family:"Noto Sans KR";src:url("../../../11_시연강의/08_디자인/02_NotoSansKR.woff2") format("woff2");font-weight:100 900;font-display:swap}
:root{color-scheme:light;scroll-padding-top:90px;font-family:"Noto Sans KR",sans-serif;background:#fff;color:#252525}*{box-sizing:border-box}body{margin:0;font-size:17px;line-height:1.85}nav{position:sticky;top:0;background:#ffffffee;border-bottom:1px solid #e4e4e4;padding:12px max(20px,calc((100vw - 1040px)/2));display:flex;flex-wrap:wrap;gap:10px 24px;z-index:2}a{color:#a54400;text-underline-offset:4px}a:focus-visible{outline:3px solid #ff7200;outline-offset:4px}main{max-width:1040px;margin:auto;padding:42px 24px 80px}h1{font-size:clamp(32px,4vw,48px);line-height:1.3;margin:20px 0}h2{font-size:26px;line-height:1.5;margin:0 0 18px}section{padding:34px 0;border-bottom:1px solid #e6e6e6}p{max-width:78ch}.report-points{padding-left:1.4em;margin:0 0 18px;max-width:90ch}.report-points li{margin:0 0 9px;padding-left:.2em}.kicker{font-size:15px;color:#a54400;font-weight:700}.subtitle{font-size:22px}.meta{color:#666;font-size:15px}.download{display:inline-block;padding:12px 18px;border:1px solid #a54400;border-radius:8px}.table-wrap{overflow:auto;margin:24px 0}table{border-collapse:collapse;width:100%;min-width:580px;font-size:16px}th,td{padding:13px 14px;border:1px solid #e6e6e6;text-align:left;vertical-align:top}th{background:#faf6f2}footer{padding-top:24px;font-size:15px;color:#555}@media(max-width:500px){main{padding-inline:18px}nav{padding-inline:18px;gap:8px 18px;font-size:15px}h2{font-size:23px}}@media print{nav,.download{display:none}main{max-width:none;padding:0}section{break-inside:auto}h2{break-after:avoid}table{min-width:0}body{font-size:11pt}a{color:inherit;text-decoration:none}}'''
page='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+css+'</style></head><body><nav aria-label="보고서 목차"><a href="../../00_강의안내/02_시연따라보기.html#report">강의 흐름</a><a href="#section-3">평가 결과</a><a href="#section-8">개선안</a><a href="#sources">자료</a></nav><main><header><p class="kicker">'+intro+'</p><h1>'+title+'</h1><p class="subtitle">'+subtitle+'</p><p class="meta">'+meta+'</p><a class="download" href="03_최종결과보고서.docx" download>Word 보고서 내려받기</a></header>'+''.join(htmlparts)+'<section id="sources"><h2>자료와 재현</h2><ul>'+links+'</ul><p>재작성 자료·요청문: 07_결과보고 폴더</p></section><footer>SYN_AX_PRODUCTIVITY_2027_01 · 모든 내부 자료는 가상</footer></main></body></html>'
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
  for para in s["paragraphs"]:doc.add_paragraph(para,"List Bullet")
  if s["table"]:
   heads,rows=s["table"];tb=doc.add_table(rows=1,cols=len(heads));tb.alignment=WD_TABLE_ALIGNMENT.CENTER;tb.autofit=False
   widths=[3.8,2.5,2.2,2.6,3.9] if len(heads)==5 else [4.0,5.0,8.0]
   if len(heads)==5:widths=[4.5,2.5,2.0,2.5,5.5]
   if heads==["응답 ID","원문","해석 요지"]:widths=[2.5,7.8,6.7]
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
 pp=doc.add_paragraph()
 for i,(label,path,local) in enumerate(SOURCES):
  if i:pp.add_run("   ")
  hyperlink(pp,label,path if path.startswith("https://") else "https://01chungee10.github.io/HRDLecture/materials/"+quote(path,safe="/"))
 footer=sec.footer.paragraphs[0];footer.text="AX 교육 결과보고 예시"
 tab=OxmlElement("w:ptab")
 for key,val in [("alignment","right"),("relativeTo","margin"),("leader","none")]:tab.set(qn("w:"+key),val)
 footer.add_run()._r.append(tab);field=OxmlElement("w:fldSimple");field.set(qn("w:instr"),"PAGE");footer._p.append(field)
 doc.core_properties.title=title;doc.core_properties.subject=subtitle;doc.core_properties.author="HRDLecture"
 doc.save(OUT/"03_최종결과보고서.docx")
print(json.dumps({"course_id":E["course_id"],"source":"02_준비자료/04_평가요약.json","results":[p.name for p in sorted(OUT.iterdir()) if p.is_file()]},ensure_ascii=False))