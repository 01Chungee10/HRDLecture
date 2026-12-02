#!/usr/bin/env python3
"""Build a standalone activity from the shared nine-scene design. Standard library only."""
from pathlib import Path
import base64, csv, hashlib, html, io, json
ROOT=Path(__file__).resolve().parents[3]
MODULE=ROOT/"12_시연/04_교육자료제작"
SOURCE=ROOT/"12_시연/03_교육과정설계/04_완성자료/03_교육자료_구성.json"
DESIGN=ROOT/"11_시연강의/08_디자인"
DEST=MODULE/"04_완성자료/02_AX과제선정_학습활동.html"
raw=SOURCE.read_bytes()
data=json.loads(raw)
slides,b=data["slides"],data["baseline"]
assert data["course_id"]=="SYN_AX_PRODUCTIVITY_2027_01"
assert [s["id"] for s in slides]==["AX%02d"%i for i in range(1,10)]
assert sum(s["minutes"] for s in slides)==data["segment"]["minutes"]==30
assert sum(b[k] for k in ["collection_hours","drafting_hours","review_hours"])==b["total_hours"]==44
assert (b["monthly_reports"],b["final_error_documents"],b["rework_hours_included_in_total"])==(20,4,6)
source_hash=hashlib.sha256(raw).hexdigest()
def esc(v): return html.escape(str(v),quote=True)
def button(id_,text,variant="secondary"):
    return '<button type="button" id="%s" data-astryx-variant="%s">%s</button>'%(esc(id_),esc(variant),esc(text))
def field(name,label,hint=""):
    note='<p class="field-hint" id="%s-hint">%s</p>'%(name,esc(hint)) if hint else ""
    aria=' aria-describedby="%s-hint"'%name if hint else ""
    return '<div class="field"><label for="%s">%s</label>%s<textarea id="%s" data-field="%s" rows="3" maxlength="4000"%s></textarea></div>'%(name,esc(label),note,name,name,aria)
def table(v,title):
    heads="".join('<th scope="col">%s</th>'%esc(h) for h in v["headers"])
    rows="".join("<tr>"+"".join(('<th scope="row">%s</th>' if i==0 else "<td>%s</td>")%esc(c) for i,c in enumerate(row))+"</tr>" for row in v["rows"])
    return '<p class="table-hint">좁은 화면에서는 표 안을 좌우로 움직여 읽습니다.</p><div class="table-scroll" role="region" tabindex="0" aria-label="%s 표"><table><caption class="sr-only">%s</caption><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>'%(esc(title),esc(title),heads,rows)
sections=[]; nav=[]
for s in slides:
    sid=s["id"]; tag="h1" if sid=="AX01" else "h2"
    nav.append('<li><a href="#%s"><span class="nav-number">%s</span><span>%s</span></a></li>'%(sid,sid[-2:],esc(s["title"].split(":")[-1].strip())))
    part=['<section class="stage-section" id="%s" tabindex="-1" aria-labelledby="%s-title"><p class="stage-kicker"><span>%s / 09</span><span>%s분</span></p><%s id="%s-title">%s</%s>'%(sid,sid,sid[-2:],s["minutes"],tag,sid,esc(s["title"]),tag)]
    part.append('<ul class="task-list">'+"".join("<li>%s</li>"%esc(t) for t in s["body"])+"</ul>")
    if "table" in s: part.append(table(s["table"],s["title"]))
    if sid=="AX01":
        part.append('<p class="status-tag">작성자가 검토한 학습자료 · 교육용 가상 사례</p><p>가상 과정 2차시의 30분 학습 구간입니다. 현장 HRD 시연 150분과 구분합니다.</p><div class="stage-tools">'+button("download-case","가상 기초자료 받기")+button("download-blank","빈 활동지 받기")+'</div>')
    elif sid=="AX02":
        part.append('<details><summary>수치를 읽을 때 확인할 점</summary><div class="detail-body"><p>%s</p><p>같은 20건의 보고서를 세 단계로 나눠 관찰한 값입니다. 각 행의 보고 건수를 합산하지 않습니다.</p></div></details>'%esc(data["caution"]))
    elif sid=="AX03":
        cards=[]
        for c in data["candidates"]:
            cards.append('<article class="candidate"><h3>%s · %s</h3><p>%s</p><p><strong>시험할 가설</strong><br>%s</p><p><strong>먼저 확인할 조건</strong><br>%s</p></article>'%(esc(c["id"]),esc(c["name"]),esc(c["example"]),esc(c["hypothesis"]),esc(c["unknown"])))
        part.append('<div class="candidate-grid">'+"".join(cards)+'</div><p class="field-hint">준비도와 실행 가능성은 가상 사전 평가값입니다. 합계 점수나 예상 절감률로 자동 선택하지 않습니다.</p>')
    elif sid=="AX04":
        part.append('<p class="example-note">C1을 선택한 완성 예시입니다. 효과가 확인된 결과나 유일한 정답을 뜻하지 않습니다.</p>')
    elif sid=="AX05":
        part.append('<div class="form-stack">'+field("practice_data","1. 초안 작성 전에 확정할 자료")+field("practice_review","2. 사람이 확인할 내용")+field("practice_decision","3. 계속·수정·중단을 정할 기준")+'</div><details><summary>작성한 뒤 확인 예시 열기</summary><div class="detail-body"><ol>'+"".join("<li>%s</li>"%esc(t) for t in s["sample_answer"])+'</ol><p>문구가 같은지를 채점하지 않습니다. 자료·검토·후속 판단 조건이 들어 있는지 비교합니다.</p></div></details>')
    elif sid=="AX06":
        choices="".join('<label class="choice"><input type="radio" name="candidate" data-field="candidate" value="%s"><span>%s · %s</span></label>'%(c["id"],c["id"],esc(c["name"])) for c in data["candidates"])
        part.append('<fieldset><legend>첫 시험에 사용할 과제 하나</legend><div class="choice-grid">'+choices+'</div></fieldset><div class="form-stack">'+field("reason_one","선택 이유 1","업무 영향이나 반복 작업량과 연결합니다.")+field("reason_two","선택 이유 2","자료 준비와 실행 조건을 함께 생각합니다.")+field("unconfirmed","아직 확인할 조건 한 가지")+'</div>')
    elif sid=="AX07":
        part.append('<p class="selection-note" id="chosen-project">앞 장면에서 과제를 선택하면 이곳에 표시됩니다.</p><div class="plan-grid">'+field("plan_scope","과제·범위","바꿀 단계, 사용할 가상 자료와 제외할 예외를 적습니다.")+field("plan_roles","담당·지원","실행자·최종검토자, 4주 일정과 필요한 접근·시간을 적습니다.")+field("plan_measure","확인","누가 언제 작업시간·전체시간·최종 오류를 기록할지 적습니다.")+field("plan_decision","후속 결정","유지·수정·중단 조건과 다음 점검일을 적습니다.")+'</div>')
    elif sid=="AX08":
        checks="".join('<label class="check"><input type="checkbox" data-field="self_%s"><span>%s</span></label>'%(i,esc(t)) for i,t in enumerate(data["assessment_criteria"]))
        part.append('<fieldset><legend>내가 직접 확인한 항목에 표시</legend><div class="form-stack">'+checks+'</div></fieldset><p class="field-hint">이 표시는 자기 확인 기록입니다. 자동 점수나 강사의 검토 결과가 아닙니다.</p>'+field("revision","검토 후 바꾼 한 곳","무엇을 보고, 어느 문장을 어떻게 바꿨는지 적습니다. 수정하지 않았다면 아직 남은 이유를 적습니다."))
    elif sid=="AX09":
        part.append('<div class="plan-grid">'+field("next_indicator","다음 보고 주기에 확인할 지표")+field("next_review","첫 점검 시점과 담당")+'</div><div class="stage-tools">'+button("download-plan","내 실행계획 내려받기","primary")+button("download-json","작성 내용 JSON 받기")+'</div><p id="save-state" role="status">작성 내용은 이 브라우저에 임시 보관합니다. 보관할 결과는 파일로 내려받습니다.</p><p>이 페이지에는 과제 제출·강사 피드백 기능이 없습니다.</p>')
    part.append('<p class="activity-cue"><strong>할 일</strong> '+esc(s["activity"])+'</p></section>')
    sections.append("".join(part))
stream=io.StringIO(newline="")
writer=csv.writer(stream)
writer.writerow(["team_id","as_of","candidate_id","task_name","task_hours_monthly","report_count","flagged_documents","flag_definition","data_readiness","feasibility"])
for c in data["candidates"]:
    writer.writerow([b["team_id"],b["as_of"],c["id"],c["name"],c["current_task_hours"],b["monthly_reports"],c["flagged_documents"],c["flag_type"],c["data_readiness"],c["feasibility"]])
case_csv=stream.getvalue()
payload={"course":data,"caseCSV":case_csv,"sourceHash":source_hash}
theme=(DESIGN/"01_교원테마.css").read_text()
font=base64.b64encode((DESIGN/"02_NotoSansKR.woff2").read_bytes()).decode()
theme=theme.replace("url('02_NotoSansKR.woff2')","url('data:font/woff2;base64,"+font+"')")
styles="\n".join([(DESIGN/"07_AstryxUI.css").read_text(),theme,(DESIGN/"05_Astryx보완.css").read_text(),(ROOT/"12_시연/00_강의안내/08_시연화면.css").read_text()])
styles+="""
.sr-only{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.activity-page .task-list{list-style:disc}
.activity-page .table-scroll{overflow-x:auto;border:1px solid var(--kyowon-border);border-radius:.5rem;margin-block:1rem 1.5rem}
.activity-page table{border-collapse:collapse;inline-size:100%;min-inline-size:31rem}
.activity-page th,.activity-page td{text-align:start;padding:.8rem 1rem;border-block-end:1px solid var(--kyowon-border);vertical-align:top}
.activity-page thead{background:var(--kyowon-soft)}
.activity-page tbody th{font-weight:650}
.activity-page tbody tr:last-child>*{border-block-end:0}
.table-hint,.field-hint{color:var(--kyowon-muted)}
.candidate-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;margin-block:1.5rem}
.candidate{padding:1.25rem;background:var(--kyowon-soft);border-radius:.75rem}
.candidate p:last-child{margin:0}
.example-note,.selection-note{padding:1rem 1.25rem;background:var(--kyowon-orange-soft);border-radius:.5rem}
.form-stack{display:grid;gap:1.5rem;margin-block:1.5rem}
.field{display:grid;gap:.5rem}.field label{font-weight:650}.field p{margin:0}
.plan-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.5rem;margin-block:1.5rem}
.activity-page fieldset{border:1px solid var(--kyowon-border);border-radius:.75rem;padding:1.25rem;margin-block:1.5rem}
.activity-page legend{font-weight:650;padding-inline:.5rem;font-size:1rem}
.choice-grid{display:flex;flex-wrap:wrap;gap:1rem}
.choice,.check{display:flex;gap:.75rem;align-items:flex-start;cursor:pointer}
.choice input,.check input{margin-block-start:.35em;inline-size:1.25rem;block-size:1.25rem;flex-shrink:0;accent-color:var(--kyowon-link)}
.activity-cue{border-inline-start:.2rem solid var(--kyowon-orange);padding-inline-start:1rem;margin-block-start:1.75rem!important}
.activity-page .page-footer details{margin-block:1rem}.activity-page .page-footer pre{font-size:1rem;white-space:pre-wrap;overflow-wrap:anywhere}
@media(max-width:70rem){.candidate-grid{grid-template-columns:minmax(0,1fr)}}
@media(max-width:44rem){.plan-grid{grid-template-columns:minmax(0,1fr)}.activity-page fieldset{padding:1rem}}
"""
script=r"""
(function(){
'use strict';
const payload=JSON.parse(document.getElementById('activity-data').textContent);
const course=payload.course,inputs=Array.from(document.querySelectorAll('[data-field]'));
const key='ax-lab:'+course.course_id+':'+course.segment.id+':v1';
const allowed=new Set(inputs.map(n=>n.dataset.field));
let values={},canStore=true,timer;
try{const saved=JSON.parse(localStorage.getItem(key)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))Object.keys(saved).forEach(k=>{if(allowed.has(k)){if(k==='candidate'){if(['C1','C2','C3'].includes(saved[k]))values[k]=saved[k];}else if(k.startsWith('self_'))values[k]=saved[k]===true;else if(typeof saved[k]==='string')values[k]=saved[k].slice(0,4000);}});}catch(_){canStore=false;}
const byId=id=>document.getElementById(id);
function updateSelection(){const c=course.candidates.find(c=>c.id===values.candidate);byId('chosen-project').textContent=c?'선택한 과제: '+c.id+' · '+c.name:'앞 장면에서 과제를 선택하면 이곳에 표시됩니다.';}
function save(){try{localStorage.setItem(key,JSON.stringify(values));canStore=true;}catch(_){canStore=false;}byId('save-state').textContent=canStore?'현재 입력을 이 브라우저에 임시 보관했습니다. 보관할 결과는 파일로 내려받습니다.':'이 브라우저에서는 임시 보관을 사용할 수 없습니다. 입력한 뒤 파일을 내려받습니다.';}
inputs.forEach(n=>{const k=n.dataset.field;if(n.type==='radio')n.checked=values[k]===n.value;else if(n.type==='checkbox')n.checked=values[k]===true;else n.value=typeof values[k]==='string'?values[k]:'';n.addEventListener(n.type==='checkbox'||n.type==='radio'?'change':'input',()=>{values[k]=n.type==='checkbox'?n.checked:n.value;updateSelection();save();});});
updateSelection();if(!canStore)byId('save-state').textContent='이 브라우저에서는 임시 보관을 사용할 수 없습니다. 입력한 뒤 파일을 내려받습니다.';
function notify(t){byId('toast').textContent=t;byId('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>byId('toast').hidden=true,5000);}
function download(name,type,text){const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('다운로드를 요청했습니다. 내려받은 파일을 열어 내용을 확인합니다.');}
function markdown(blank){const v=blank?{}:values,get=k=>v[k]||'(미작성)',c=course.candidates.find(c=>c.id===v.candidate);
const lines=['# 우리 팀 AX 과제 선정과 실행계획 작성','','교육용 가상 사례 · 개인 활동지','작성 상태: '+(blank?'빈 양식':'사용자가 입력한 내용 · 자동 검토 없음'),'과정: '+course.course_id,'대표팀: AX_T001 · 2027-07-27 사전자료','월 보고 20건, 24+12+8=44시간, 재작업 6시간은 44시간에 포함','최종 오류 문서 4/20건=20%. 사후 효과나 실제 회사 수치가 아님.','','## 일부 완성 과제: C2 보고 초안','확정할 자료: '+get('practice_data'),'사람의 검토: '+get('practice_review'),'후속 판단: '+get('practice_decision'),'','## 선택','과제: '+(c?c.id+' '+c.name:'(미선택)'),'이유 1: '+get('reason_one'),'이유 2: '+get('reason_two'),'확인할 조건: '+get('unconfirmed'),'','## 4주 실행계획','과제·범위: '+get('plan_scope'),'담당·지원: '+get('plan_roles'),'확인: '+get('plan_measure'),'후속 결정: '+get('plan_decision'),'','## 자기 확인'];
course.assessment_criteria.forEach((t,i)=>lines.push('- ['+(v['self_'+i]?'x':' ')+'] '+t));
lines.push('','검토 후 바꾼 곳: '+get('revision'),'','## 다음 점검','지표: '+get('next_indicator'),'시점·담당: '+get('next_review'),'','공통 설계: 03_교육과정설계/04_완성자료/03_교육자료_구성.json','원본 SHA-256: '+payload.sourceHash,'개인 보관용 파일. 서버 제출·자동 채점·강사 피드백을 수행하지 않음.','');return lines.join('\n');}
if(window.HRD_ASTRYX)window.HRD_ASTRYX.upgradeButtons(document.querySelectorAll('button'));
byId('download-case').addEventListener('click',()=>download('03_대표팀_기초자료.csv','text/csv;charset=utf-8','\ufeff'+payload.caseCSV));
byId('download-blank').addEventListener('click',()=>download('04_AX과제선정_빈활동지.md','text/markdown;charset=utf-8',markdown(true)));
byId('download-plan').addEventListener('click',()=>download('03_AX과제선정_내실행계획.md','text/markdown;charset=utf-8',markdown(false)));
byId('download-json').addEventListener('click',()=>download('04_AX과제선정_작성내용.json','application/json;charset=utf-8',JSON.stringify({course_id:course.course_id,segment_id:course.segment.id,status:'사용자 개인 입력 · 자동 검토 없음',saved_at:new Date().toISOString(),source_sha256:payload.sourceHash,values},null,2)));
const sections=Array.from(document.querySelectorAll('.stage-section')),nav=document.querySelector('.toc'),toc=document.querySelector('.toc-shell');let offset=24,queued=false,activeToc=null;
function current(){queued=false;const t=sections.filter(s=>s.getBoundingClientRect().top<=offset+40).slice(-1)[0]||sections[0];nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+t.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});if(activeToc!==t.id){activeToc=t.id;const link=nav.querySelector('[aria-current]'),box=matchMedia('(max-width:56rem)').matches?nav.querySelector('ol'):toc;if(link&&box){const a=link.getBoundingClientRect(),b=box.getBoundingClientRect();if(box.scrollWidth>box.clientWidth&&(a.left<b.left||a.right>b.right))box.scrollTo({left:box.scrollLeft+a.left-b.left-(box.clientWidth-a.width)/2,behavior:'auto'});else if(box.scrollHeight>box.clientHeight&&(a.top<b.top||a.bottom>b.bottom))box.scrollTo({top:box.scrollTop+a.top-b.top-(box.clientHeight-a.height)/2,behavior:'auto'});}}}
function schedule(){if(!queued){queued=true;requestAnimationFrame(current);}}
function measure(){offset=matchMedia('(max-width:56rem)').matches?toc.getBoundingClientRect().height+16:24;document.documentElement.style.setProperty('--ax-anchor',offset+'px');document.body.style.setProperty('--ax-anchor',offset+'px');schedule();}
nav.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const s=sections.find(x=>'#'+x.id===a.hash);if(!s)return;e.preventDefault();history.pushState(null,'',a.hash);s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});s.focus({preventScroll:true});});
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);if(window.ResizeObserver)new ResizeObserver(measure).observe(toc);measure();
if(location.hash){const s=sections.find(x=>'#'+x.id===location.hash);if(s)requestAnimationFrame(()=>s.scrollIntoView({block:'start'}));}
window.AX_ACTIVITY=Object.freeze({courseId:course.course_id,segmentId:course.segment.id,sectionIds:sections.map(s=>s.id),minutes:course.segment.minutes,sourceHash:payload.sourceHash});
})();
"""
bundle=(DESIGN/"06_AstryxUI.js").read_text().replace("</script","<\\/script")
license_text=(DESIGN/"03_OFL.txt").read_text()
document='''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>우리 팀 AX 과제 선정과 실행계획 작성</title><style>'''+styles+'''</style></head>
<body class="ax-page activity-page"><a class="skip-link" href="#AX01">본문으로 이동</a><header class="site-header"><a class="wordmark" href="#AX01">HRD <strong>× AI</strong></a><p>우리 팀 AX 과제 선정 · 학습활동</p></header><div class="page-shell"><aside class="toc-shell"><nav class="toc" aria-label="학습 순서"><p class="eyebrow">30분 학습활동</p><ol>'''+"".join(nav)+'''</ol><p class="toc-hint">목차를 선택하면 해당 내용으로 이동합니다.</p></nav></aside><main>'''+"".join(sections)+'''</main></div>
<footer class="page-footer"><p>현재 자료는 교육용 가상 사전 조건과 작성자 완성 예시입니다. 실제 교육 효과나 사용자 수행 결과를 증명하지 않습니다.</p><details><summary>자료 출처와 사용 안내</summary><p>공통 설계: 03_교육과정설계/04_완성자료/03_교육자료_구성.json</p><p>기초 수치: 02_교육요구분석/02_준비자료/05_가상팀업무_사전기록.csv의 AX_T001 / PRE2. 내려받는 기초자료는 공통 설계에서 추린 학습용 표입니다.</p><p>단일 파일에 Noto Sans KR 글꼴과 기존 Astryx 0.7.17 버튼 구성요소를 함께 담았습니다. 네트워크 접속 없이 열 수 있습니다.</p><p>설계 SHA-256: '''+source_hash+'''</p></details><details><summary>글꼴 이용조건</summary><pre>'''+esc(license_text)+'''</pre></details></footer><p id="toast" class="toast" role="status" aria-live="polite" hidden></p><script id="activity-data" type="application/json">'''+json.dumps(payload,ensure_ascii=False).replace("</","<\\/")+'''</script><script>'''+bundle+'''</script><script>'''+script.replace("</script","<\\/script")+'''</script></body></html>'''
DEST.parent.mkdir(parents=True,exist_ok=True)
DEST.write_text(document,encoding="utf-8")
prep=MODULE/"02_준비자료"; prep.mkdir(parents=True,exist_ok=True)
(prep/"01_교육자료_구성.json").write_bytes(raw)
design_doc=SOURCE.with_name("01_교육과정_설계안.md")
if design_doc.exists(): (prep/"02_교육과정_설계안.md").write_bytes(design_doc.read_bytes())
(prep/"03_대표팀_기초자료.csv").write_text(case_csv,encoding="utf-8-sig")
print(json.dumps({"file":str(DEST.relative_to(ROOT)),"bytes":DEST.stat().st_size,"scenes":len(slides),"minutes":sum(s["minutes"] for s in slides),"source_sha256":source_hash,"single_html":True,"browser_observation":"not performed"},ensure_ascii=False))
