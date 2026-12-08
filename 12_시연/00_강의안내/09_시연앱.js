(function(){
'use strict';
const scriptURL = document.currentScript && document.currentScript.src;
const repoBase = new URL('../../', scriptURL || location.href);
const flow = window.AX_DEMO_FLOW;
const $ = id => document.getElementById(id);
const stateNames = {author_example:'완성 예시',executed:'실제 실행 결과',template:'빈 작성 양식',draft:'검토 전 초안',provided:'준비 자료'};
let toastTimer, copyOrigin;
function el(tag, text, className){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(className)n.className=className;return n;}
function validPath(path){return typeof path==='string' && /^(12_시연|11_시연강의)\//.test(path) && !/[\\\u0000\r\n?#:]/.test(path) && path.split('/').every(p=>p && p!=='.' && p!=='..');}
function resourceURL(path){return validPath(path) ? new URL(path.split('/').map(encodeURIComponent).join('/'),repoBase).href : '';}
function viewURL(path){if(validPath(path)&&path.endsWith('.md')&&repoBase.protocol!=='file:'&&repoBase.pathname.endsWith('/materials/'))return new URL('../reading/'+path.split('/').map(encodeURIComponent).join('/')+'.html',repoBase).href;return resourceURL(path);}
function asFile(value){return typeof value==='string'?{path:value,label:value.split('/').pop()}:value;}
function fileList(values, compact=false) {
  const list = el('ul', null, 'file-list');
  for (const value of values || []) {
    const f = asFile(value);
    if (!f || !validPath(f.path)) continue;
    const filename = f.filename || f.path.split('/').pop();
    const row = el('li', null, 'file-row');
    const a = el('a', f.label || filename);
    a.href = viewURL(f.path);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    if (f.description) a.title = f.description;
    row.append(a);
    if (!f.path.endsWith('.html')) {
      const download = el('a', '내려받기', 'file-download');
      download.href = resourceURL(f.path);
      download.download = filename;
      download.setAttribute('aria-label', filename + ' 내려받기');
      row.append(download);
    }
    if (!compact && f.kind) row.append(el('p', f.kind.toUpperCase()));
    list.append(row);
  }
  return list;
}
function button(id,label,action,variant='secondary'){const b=el('button',label);b.id=id;b.type='button';b.dataset.action=action;b.dataset.astryxVariant=variant;return b;}
function disclosure(title){const d=el('details');d.append(el('summary',title));const body=el('div',null,'detail-body');d.append(body);return {d,body};}
function requestParts(prompt){const list=Array.isArray(prompt?.sections)&&prompt.sections.length?prompt.sections:prompt?.text?[{label:'기본 요청',text:prompt.text}]:[];return list.filter(x=>x&&typeof x.text==='string'&&x.text.trim()).map((x,i)=>({label:String(x.label||('요청 '+(i+1))),text:x.text}));}
function labelState(value){return stateNames[value]||value||'준비 자료';}
function resultLink(result,stage,index){const f=asFile(result);if(!f || !validPath(f.path))return null;const wrap=el('div',null,'file-row');const b=button('result-'+stage.id+'-'+index,f.label||'완성 결과 보기','open',index===0?'primary':'secondary');b.dataset.href=viewURL(f.path);if(f.description)b.title=f.description;if(/\.(pptx|docx|xlsx)$/i.test(f.path))b.dataset.download=f.filename;wrap.append(b);wrap.append(el('p',labelState(f.status),'status-tag'));return wrap;}
function copyPanel(stage) {
  const prompts = requestParts(stage.prompt).map(part => {
    const target = part.text.startsWith('$literature-review') ? 'Codex 입력창' :
      stage.id==='start' || part.label.includes('Enterprise') ? 'ChatGPT Enterprise' : 'ChatGPT Enterprise · Codex 입력창';
    return {...part, target, source: stage.prompt.path, kind: '요청문'};
  });
  const snippets = stage.snippets || [];
  const commands = snippets.filter(part => part.kind !== 'python').map(part => ({...part, source: stage.reproduce}));
  const python = snippets.filter(part => part.kind === 'python');
  const choices = [...prompts, ...commands, ...python];
  const panel = el('div',null,'copy-panel');
  const title = el('h3',python.length ? '요청문과 실행 코드' : '요청문과 실행 명령');
  const label = el('label','복사할 항목');
  const select = el('select');
  select.id='demo-source-'+stage.id;
  select.dataset.demoSource=stage.id;
  label.htmlFor=select.id;
  for (const [kind, entries] of [['AI 요청문',prompts],['Python 코드',python],['실행 명령',commands]]) {
    if (!entries.length) continue;
    const group = el('optgroup');
    group.label=kind;
    for (const entry of entries) {
      const option=el('option',entry.label+' · '+entry.target);
      option.value=String(choices.indexOf(entry));
      group.append(option);
    }
    select.append(group);
  }
  const tools=el('div',null,'demo-copy-tools');
  const copy=button('copy-'+stage.id,'선택 항목 복사','copy','primary');
  const hint=el('p',null,'copy-destination');
  const preview=disclosure('복사할 원문 보기');
  const code=el('pre',null,'prompt-text');
  code.tabIndex=0;
  const source=el('a','사용법과 원문 열기');
  source.target='_blank';source.rel='noopener noreferrer';
  function update() {
    const choice=choices[Number(select.value)];
    code.textContent=choice.text;
    hint.textContent='붙여넣을 곳 · '+choice.target+(choice.instructions ? ' — '+choice.instructions : '');
    source.href=viewURL(choice.source);
  }
  select.addEventListener('change',update);
  panel.addEventListener('click',event=>{
    if (!event.target.closest('button[data-action="copy"]')) return;
    const choice=choices[Number(select.value)];
    void copyText(choice.text,choice.target);
  });
  preview.body.append(code,source);
  tools.append(select,copy);
  panel.append(title,label,tools,hint,preview.d);
  update();
  return panel;
}
function renderScreenshots(stage){
  const entries=(stage.screenshots || []).filter(shot=>validPath(shot.path));
  if(!entries.length)return null;
  const section=el('section',null,'operation-screens');
  section.id=stage.id+'-screenshots';
  const heading=el('h3','실제 앱 조작 화면');
  heading.id=section.id+'-title';
  section.setAttribute('aria-labelledby',heading.id);
  section.append(heading);
  for(const shot of entries){
    const figure=el('figure');
    const original=el('a');
    original.href=resourceURL(shot.path);
    original.target='_blank';
    original.rel='noopener noreferrer';
    original.setAttribute('aria-label',shot.alt+' 원본 크기로 열기');
    const img=el('img');
    img.width=shot.width;
    img.height=shot.height;
    img.alt=shot.alt;
    img.loading='lazy';
    img.decoding='async';
    img.src=original.href;
    original.append(img);
    figure.append(original,el('figcaption',shot.caption));
    section.append(figure);
  }
  return section;
}
function renderStage(stage){
const section=el('section',null,'stage-section');section.id=stage.id;section.tabIndex=-1;section.setAttribute('aria-labelledby',stage.id+'-title');
const kicker=el('p',null,'stage-kicker');kicker.append(el('span',stage.number));if(Number.isFinite(stage.minutes))kicker.append(el('span',stage.minutes+'분'));section.append(kicker);
const heading=el(stage.id==='start'?'h1':'h2',stage.title);heading.id=stage.id+'-title';section.append(heading);
if(stage.goal)section.append(el('p',stage.goal,'stage-goal'));
if(stage.id==='start'){const w=flow.workshop||{};if(flow.title)section.append(el('p','2027년 팀장 교육 · '+flow.title,'course-context'));section.append(el('p','월간 보고, 설문, 평가 기록은 교육을 위해 구성한 실습용 데이터입니다.'));section.append(el('p','워크숍 · '+[w.date,w.start&&w.end?w.start+'–'+w.end:'',Number.isFinite(w.minutes)?w.minutes+'분':''].filter(Boolean).join(' · ')));section.append(el('p','복습할 때는 ChatGPT Enterprise에 아래 자료를 첨부하세요. 직접 작성한 결과를 다음 단계에 사용합니다.'));}
const tasks=Array.isArray(stage.task)?stage.task:stage.task?[stage.task]:[];if(tasks.length){tasks.forEach(t=>section.append(el('p',t,'stage-description')));}
if(stage.inputs && stage.inputs.length){const material=disclosure('사용할 자료 · '+stage.inputs.length+'개');material.body.append(fileList(stage.inputs));if(stage.id==='evaluation')material.body.append(el('p','Python으로 실행할 때는 코드에 적힌 폴더에 설문과 벡터 파일을 넣으세요.'));section.append(material.d);}
if(requestParts(stage.prompt).length || stage.snippets?.length)section.append(copyPanel(stage));
const results=stage.results||[];
if(results.length){const zone=el('div',null,'result-zone');zone.append(el('h3','미리 준비한 결과'));const first=resultLink(results[0],stage,0);if(first)zone.append(first);if(results.length>1){const more=disclosure('함께 볼 결과 '+(results.length-1)+'개');results.slice(1).forEach((r,i)=>{const item=resultLink(r,stage,i+1);if(item)more.body.append(item);});zone.append(more.d);}section.append(zone);}
const screenshots=renderScreenshots(stage);
if(screenshots)section.append(screenshots);
const help=disclosure('직접 따라 하기');const guides=[];if(stage.guide)guides.push({label:stage.guide.split('/').pop().replace(/\.md$/, ''),path:stage.guide});if(stage.reproduce)guides.push({label:stage.reproduce.split('/').pop().replace(/\.md$/, ''),path:stage.reproduce});if(guides.length){help.body.append(fileList(guides));section.append(help.d);}
if(stage.nextFiles && stage.nextFiles.length){const next=el('div',null,'handoff');next.append(el('h3',stage.id==='report'?'차기 설계에 사용할 파일':'다음 단계에 쓸 파일'));next.append(fileList(stage.nextFiles,true));section.append(next);}
const breakMinutes=stage.breakAfterMinutes||(flow.break?.afterStage===stage.id?flow.break.minutes:0);if(breakMinutes)section.append(el('p',breakMinutes+'분 휴식 후 교육운영을 이어갑니다.','break-note'));
return section;
}
function notify(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,5000);}
async function copyText(text,destination){try{if(!navigator.clipboard || !window.isSecureContext)throw new Error('manual');await navigator.clipboard.writeText(text);notify(destination+'에 붙여넣을 내용을 복사했습니다.');}catch(_){copyOrigin=document.activeElement;$('copy-text').value=text;if(typeof $('copy-dialog').showModal==='function')$('copy-dialog').showModal();else $('copy-dialog').setAttribute('open','');$('copy-text').focus();$('copy-text').select();}}
if(!flow || !Array.isArray(flow.stages)){$('loading').textContent='시연 흐름 자료를 불러오지 못했습니다. 같은 폴더의 07_시연흐름.js 파일을 확인합니다.';return;}
const stages=flow.stages.filter(s=>s && /^[a-z][a-z0-9_-]*$/.test(s.id));const nav=$('toc-list');const main=$('stage-list');
stages.forEach(stage=>{const li=el('li');const a=el('a');a.href='#'+stage.id;a.append(el('span',stage.number,'nav-number'),el('span',stage.navTitle||stage.title));li.append(a);nav.append(li);main.append(renderStage(stage));});
$('loading').hidden=true;
if(window.HRD_ASTRYX)window.HRD_ASTRYX.upgradeButtons(document.querySelectorAll('button'));
document.addEventListener('click',event=>{const target=event.target.closest('button');if(!target)return;if(target.id==='close-copy'){if(typeof $('copy-dialog').close==='function')$('copy-dialog').close();else $('copy-dialog').removeAttribute('open');return;}if(target.dataset.action==='open'&&target.dataset.href){const a=el('a');a.href=target.dataset.href;a.target='_blank';a.rel='noopener noreferrer';if(target.dataset.download)a.download=target.dataset.download;a.click();}});
$('copy-dialog').addEventListener('close',()=>{if(copyOrigin)copyOrigin.focus();});
const sections=Array.from(document.querySelectorAll('.stage-section'));
let offset=24,queued=false,activeToc=null;
function setCurrent(){queued=false;const current=sections.filter(s=>s.getBoundingClientRect().top<=offset+40).slice(-1)[0]||sections[0];if(!current)return;nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});if(activeToc!==current.id){activeToc=current.id;const link=nav.querySelector('[aria-current]'),box=matchMedia('(max-width:56rem)').matches?nav:document.querySelector('.toc-shell');if(link&&box){const a=link.getBoundingClientRect(),b=box.getBoundingClientRect();if(box.scrollWidth>box.clientWidth&&(a.left<b.left||a.right>b.right))box.scrollTo({left:box.scrollLeft+a.left-b.left-(box.clientWidth-a.width)/2,behavior:'auto'});else if(box.scrollHeight>box.clientHeight&&(a.top<b.top||a.bottom>b.bottom))box.scrollTo({top:box.scrollTop+a.top-b.top-(box.clientHeight-a.height)/2,behavior:'auto'});}}}
function schedule(){if(!queued){queued=true;requestAnimationFrame(setCurrent);}}
function measure(){offset=matchMedia('(max-width:56rem)').matches?document.querySelector('.toc-shell').getBoundingClientRect().height+16:24;document.documentElement.style.setProperty('--ax-anchor',offset+'px');document.body.style.setProperty('--ax-anchor',offset+'px');schedule();}
nav.addEventListener('click',event=>{const a=event.target.closest('a');if(!a)return;const section=sections.find(s=>'#'+s.id===a.hash);if(!section)return;event.preventDefault();history.pushState(null,'',a.hash);section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});section.focus({preventScroll:true});});
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);if(window.ResizeObserver)new ResizeObserver(measure).observe(document.querySelector('.toc-shell'));measure();
if(location.hash){const target=$(location.hash.slice(1));if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
window.AX_DEMO_UI=Object.freeze({repoBase:repoBase.href,resourceURL,stageIds:stages.map(s=>s.id)});
})();