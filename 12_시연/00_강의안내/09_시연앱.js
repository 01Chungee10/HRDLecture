(function(){
'use strict';
const scriptURL = document.currentScript && document.currentScript.src;
const repoBase = new URL('../../', scriptURL || location.href);
const flow = window.AX_DEMO_FLOW;
const $ = id => document.getElementById(id);
const stateNames = {author_example:'작성자 완성 예시',executed:'실제 실행 결과',template:'빈 작성 양식',draft:'검토 전 초안',provided:'준비 자료'};
let toastTimer, copyOrigin;
function el(tag, text, className){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(className)n.className=className;return n;}
function validPath(path){return typeof path==='string' && /^(12_시연|11_시연강의)\//.test(path) && !/[\\\u0000\r\n?#:]/.test(path) && path.split('/').every(p=>p && p!=='.' && p!=='..');}
function resourceURL(path){return validPath(path) ? new URL(path.split('/').map(encodeURIComponent).join('/'),repoBase).href : '';}
function viewURL(path){if(validPath(path)&&path.endsWith('.md')&&repoBase.protocol!=='file:'&&repoBase.pathname.endsWith('/materials/'))return new URL('../reading/'+path.split('/').map(encodeURIComponent).join('/')+'.html',repoBase).href;return resourceURL(path);}
function asFile(value){return typeof value==='string'?{path:value,label:value.split('/').pop()}:value;}
function fileList(values,compact=false){const list=el('ul',null,'file-list');(values||[]).forEach(value=>{const f=asFile(value);if(!f||!validPath(f.path))return;const row=el('li',null,'file-row');const a=el('a',f.label||f.path.split('/').pop());a.href=resourceURL(f.path);a.target='_blank';a.rel='noopener noreferrer';row.append(a);if(!compact)row.append(el('code',f.path));if(f.kind&&!compact)row.append(el('p',f.kind));list.append(row);});return list;}
function button(id,label,action,variant='secondary'){const b=el('button',label);b.id=id;b.type='button';b.dataset.action=action;b.dataset.astryxVariant=variant;return b;}
function disclosure(title){const d=el('details');d.append(el('summary',title));const body=el('div',null,'detail-body');d.append(body);return {d,body};}
function requestParts(prompt){const list=Array.isArray(prompt?.sections)&&prompt.sections.length?prompt.sections:prompt?.text?[{label:'기본 요청',text:prompt.text}]:[];return list.filter(x=>x&&typeof x.text==='string'&&x.text.trim()).map((x,i)=>({label:String(x.label||('요청 '+(i+1))),text:x.text}));}
function labelState(value){return stateNames[value]||value||'준비 자료';}
function resultLink(result,stage,index){const f=asFile(result);if(!f || !validPath(f.path))return null;const wrap=el('div',null,'file-row');const b=button('result-'+stage.id+'-'+index,f.label||'완성 결과 보기','open',index===0?'primary':'secondary');b.dataset.href=viewURL(f.path);wrap.append(b);wrap.append(el('p',labelState(f.status),'status-tag'));return wrap;}
function renderStage(stage){
const section=el('section',null,'stage-section');section.id=stage.id;section.tabIndex=-1;section.setAttribute('aria-labelledby',stage.id+'-title');
const kicker=el('p',null,'stage-kicker');kicker.append(el('span',stage.number));if(Number.isFinite(stage.minutes))kicker.append(el('span',stage.minutes+'분'));section.append(kicker);
const heading=el(stage.id==='start'?'h1':'h2',stage.title);heading.id=stage.id+'-title';section.append(heading);
if(stage.goal)section.append(el('p',stage.goal,'stage-goal'));
if(stage.id==='start'){const w=flow.workshop||{};if(flow.title)section.append(el('p','가상 교육 사례 · '+flow.title,'course-context'));section.append(el('p','워크숍 · '+[w.date,w.start&&w.end?w.start+'–'+w.end:'',Number.isFinite(w.minutes)?w.minutes+'분':''].filter(Boolean).join(' · ')));section.append(el('p','강의 후에는 ChatGPT Enterprise에서 실제 파일을 첨부해 같은 흐름을 따라갈 수 있습니다.'));}
const tasks=Array.isArray(stage.task)?stage.task:stage.task?[stage.task]:[];if(tasks.length){const list=el('ol',null,'task-list');tasks.forEach(t=>list.append(el('li',t)));section.append(list);}
const results=stage.results||[];
if(results.length){const zone=el('div',null,'result-zone');zone.append(el('h3','미리 준비한 결과'));const first=resultLink(results[0],stage,0);if(first)zone.append(first);if(results.length>1){const more=disclosure('함께 볼 결과 '+(results.length-1)+'개');results.slice(1).forEach((r,i)=>{const item=resultLink(r,stage,i+1);if(item)more.body.append(item);});zone.append(more.d);}section.append(zone);}
if(stage.inputs && stage.inputs.length){const material=disclosure('사용할 자료 · '+stage.inputs.length+'개');material.body.append(fileList(stage.inputs));material.body.append(el('p','파일명을 채팅에 적는 것만으로 첨부되지는 않습니다. 첨부 메뉴에서 실제 파일을 선택합니다.'));section.append(material.d);}
if(stage.prompt && (stage.prompt.path || requestParts(stage.prompt).length)){
const parts=requestParts(stage.prompt),request=disclosure('AI 요청문'+(parts.length>1?' · '+parts.length+'개':''));
if(stage.prompt.path)request.body.append(fileList([stage.prompt.path]));
parts.forEach((part,index)=>{const group=parts.length>1?disclosure((index+1)+'. '+part.label):null,body=group?group.body:request.body;const b=button('copy-'+stage.id+'-'+index,'이 요청문 전체 복사','copy');b.dataset.stage=stage.id;b.dataset.promptIndex=String(index);b.setAttribute('aria-label',stage.title+' · '+part.label+' 전체 복사');body.append(b);const pre=el('pre',part.text,'prompt-text');pre.tabIndex=0;pre.setAttribute('aria-label',stage.title+' · '+part.label+' 전문');body.append(pre);if(group)request.body.append(group.d);});
section.append(request.d);
}
const help=disclosure('직접 따라 하기');const guides=[];if(stage.guide)guides.push({label:'진행안내',path:stage.guide});if(stage.reproduce)guides.push({label:'직접 실행 절차',path:stage.reproduce});if(guides.length){help.body.append(fileList(guides));help.body.append(el('p','미리 준비한 예시와 직접 실행한 결과를 구분하고, 내 판단을 결과 파일에 기록합니다.'));section.append(help.d);}
if(stage.nextFiles && stage.nextFiles.length){const next=el('div',null,'handoff');next.append(el('h3',stage.id==='report'?'보관할 파일':'다음에 사용할 파일'));next.append(fileList(stage.nextFiles,true));section.append(next);}
const breakMinutes=stage.breakAfterMinutes||(flow.break?.afterStage===stage.id?flow.break.minutes:0);if(breakMinutes)section.append(el('p',breakMinutes+'분 휴식 후 교육운영을 이어갑니다.','break-note'));
return section;
}
function notify(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,5000);}
async function copyText(text){try{if(!navigator.clipboard || !window.isSecureContext)throw new Error('manual');await navigator.clipboard.writeText(text);notify('전체 요청문을 복사했습니다. 실제 파일을 첨부한 대화에 붙여넣습니다.');}catch(_){copyOrigin=document.activeElement;$('copy-text').value=text;if(typeof $('copy-dialog').showModal==='function')$('copy-dialog').showModal();else $('copy-dialog').setAttribute('open','');$('copy-text').focus();$('copy-text').select();}}
if(!flow || !Array.isArray(flow.stages)){$('loading').textContent='시연 흐름 자료를 불러오지 못했습니다. 같은 폴더의 07_시연흐름.js 파일을 확인합니다.';return;}
const stages=flow.stages.filter(s=>s && /^[a-z][a-z0-9_-]*$/.test(s.id));const nav=$('toc-list');const main=$('stage-list');
stages.forEach(stage=>{const li=el('li');const a=el('a');a.href='#'+stage.id;a.append(el('span',stage.number,'nav-number'),el('span',stage.navTitle||stage.title));li.append(a);nav.append(li);main.append(renderStage(stage));});
$('loading').hidden=true;
if(window.HRD_ASTRYX)window.HRD_ASTRYX.upgradeButtons(document.querySelectorAll('button'));
document.addEventListener('click',event=>{const target=event.target.closest('button');if(!target)return;if(target.id==='close-copy'){if(typeof $('copy-dialog').close==='function')$('copy-dialog').close();else $('copy-dialog').removeAttribute('open');return;}if(target.dataset.action==='copy'){const stage=stages.find(s=>s.id===target.dataset.stage);const part=stage&&requestParts(stage.prompt)[Number(target.dataset.promptIndex||0)];if(part)void copyText(part.text);}if(target.dataset.action==='open'&&target.dataset.href){const a=el('a');a.href=target.dataset.href;a.target='_blank';a.rel='noopener noreferrer';a.click();}});
$('copy-dialog').addEventListener('close',()=>{if(copyOrigin)copyOrigin.focus();});
const sections=Array.from(document.querySelectorAll('.stage-section'));
let offset=24,queued=false,activeToc=null;
function setCurrent(){queued=false;const current=sections.filter(s=>s.getBoundingClientRect().top<=offset+40).slice(-1)[0]||sections[0];if(!current)return;nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});if(activeToc!==current.id){activeToc=current.id;const link=nav.querySelector('[aria-current]'),box=matchMedia('(max-width:56rem)').matches?nav:document.querySelector('.toc-shell');if(link&&box){const a=link.getBoundingClientRect(),b=box.getBoundingClientRect();if(box.scrollWidth>box.clientWidth&&(a.left<b.left||a.right>b.right))box.scrollTo({left:box.scrollLeft+a.left-b.left-(box.clientWidth-a.width)/2,behavior:'auto'});else if(box.scrollHeight>box.clientHeight&&(a.top<b.top||a.bottom>b.bottom))box.scrollTo({top:box.scrollTop+a.top-b.top-(box.clientHeight-a.height)/2,behavior:'auto'});}}}
function schedule(){if(!queued){queued=true;requestAnimationFrame(setCurrent);}}
function measure(){offset=matchMedia('(max-width:56rem)').matches?document.querySelector('.toc-shell').getBoundingClientRect().height+16:24;document.documentElement.style.setProperty('--ax-anchor',offset+'px');document.body.style.setProperty('--ax-anchor',offset+'px');schedule();}
nav.addEventListener('click',event=>{const a=event.target.closest('a');if(!a)return;const section=sections.find(s=>'#'+s.id===a.hash);if(!section)return;event.preventDefault();history.pushState(null,'',a.hash);section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});section.focus({preventScroll:true});});
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);if(window.ResizeObserver)new ResizeObserver(measure).observe(document.querySelector('.toc-shell'));measure();
if(location.hash){const section=sections.find(s=>'#'+s.id===location.hash);if(section)requestAnimationFrame(()=>section.scrollIntoView({block:'start'}));}
window.AX_DEMO_UI=Object.freeze({repoBase:repoBase.href,resourceURL,stageIds:stages.map(s=>s.id)});
})();