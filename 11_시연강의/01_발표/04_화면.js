(()=>{'use strict';
const slides=[...document.querySelectorAll('.slide')], $=id=>document.getElementById(id);
const prompts=JSON.parse($('prompt-data').textContent);
let current=0,returnFocus=null,toastTimer,readerObserver;
const media=matchMedia('(max-width:760px)');
let reading=media.matches,userModeChosen=false;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function announce(message){$('announcer').textContent=message;}
function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').textContent='',3600);}
function currentIndexFromHash(){let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return current;}const i=slides.findIndex(s=>s.id===id);return i<0?current:i;}
function update(index,{hash=true,focus=false,scroll=false}={}){
 current=Math.max(0,Math.min(slides.length-1,index));
 slides.forEach((s,i)=>{s.classList.toggle('active',i===current);s.setAttribute('aria-hidden',String(!reading&&i!==current));s.inert=!reading&&i!==current;});
 const s=slides[current];$('count').textContent=`${current+1} / ${slides.length}`;
 $('section-name').textContent=s.dataset.section;$('prev-btn').disabled=current===0;$('next-btn').disabled=current===slides.length-1;
 $('progress').style.width=`${100*(current+1)/slides.length}%`;
 document.querySelectorAll('#toc-list button').forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
 if(hash&&location.hash!==`#${s.id}`)history.replaceState(null,'',`#${s.id}`);
 if(reading&&scroll)s.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
 if(focus)s.querySelector('h1,h2').focus({preventScroll:true});
 announce(`${current+1} / ${slides.length}. ${s.dataset.title}`);
}
function setReading(value,{scroll=true}={}){
 reading=value;document.body.classList.toggle('reading',reading);$('reading-btn').textContent=reading?'발표 보기':'읽기 보기';$('reading-btn').setAttribute('aria-pressed',String(reading));
 readerObserver?.disconnect();
 update(current,{scroll:reading&&scroll});
 if(reading){readerObserver=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>Math.abs(a.boundingClientRect.top-70)-Math.abs(b.boundingClientRect.top-70));if(visible.length){const i=slides.indexOf(visible[0].target);if(i!==current)update(i,{hash:true});}},{rootMargin:'-65px 0px -60% 0px',threshold:0});slides.forEach(s=>readerObserver.observe(s));}
}
function showDialog(id,trigger){returnFocus=trigger||document.activeElement;$(id).showModal();const first=$(id).querySelector('button');first?.focus();}
function closeDialog(dialog){dialog.close();}
document.querySelectorAll('dialog').forEach(d=>{d.addEventListener('close',()=>{const target=returnFocus;returnFocus=null;if(target?.isConnected&&!target.closest('[inert]'))target.focus({preventScroll:true});});d.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeDialog(d)));});
function showNotes(trigger){$('notes-title').textContent=`${current+1}. ${slides[current].dataset.title}`;$('notes-body').innerHTML=slides[current].querySelector('template.notes').innerHTML;showDialog('notes-dialog',trigger);}
function showToc(trigger){showDialog('toc-dialog',trigger);}
function showPrompt(id,trigger){const p=prompts[id];if(!p)return;$('prompt-title').textContent=p.title+' · '+p.target;$('prompt-dialog').dataset.key=id;$('prompt-text').value=p.text;$('prompt-source').href=p.source;$('prompt-source').hidden=!p.source;
 const box=$('prompt-inputs');box.replaceChildren();
 (p.groups||[]).forEach(group=>{const section=document.createElement('section');section.className='input-group';const title=document.createElement('h3');title.textContent=group.label;const list=document.createElement('ul');group.items.forEach(item=>{const li=document.createElement('li');if(item.href){const a=document.createElement('a');a.href=item.href;a.target='_blank';a.rel='noopener';a.textContent=item.name;li.append(a);}else{li.textContent=item.name;li.className='my-result';}list.append(li);});section.append(title,list);box.append(section);});
 $('prompt-handoff').textContent=p.handoff||'';$('prompt-handoff').hidden=!p.handoff;
 $('prompt-status').textContent=p.target+'에 붙여넣을 내용';showDialog('prompt-dialog',trigger);}
async function copyItem(key,trigger) {
 const item=prompts[key];
 try {
  await navigator.clipboard.writeText(item.text);
  const status='복사 완료 · '+item.target+'에 붙여넣으세요.';
  if($('prompt-dialog').open)$('prompt-status').textContent=status;
  toast(status);
 } catch {
  if(!$('prompt-dialog').open)showPrompt(key,trigger);
  const field=$('prompt-text');
  field.focus();
  field.select();
  $('prompt-status').textContent='본문을 선택했습니다. Ctrl+C 또는 ⌘C로 복사한 뒤 '+item.target+'에 붙여넣으세요.';
 }
}
document.querySelectorAll('[data-copy-key]').forEach(b=>b.addEventListener('click',()=>copyItem(b.dataset.copyKey,b)));
document.querySelectorAll('[data-prompt]').forEach(b=>b.addEventListener('click',()=>showPrompt(b.dataset.prompt,b)));
$('copy-prompt').addEventListener('click',e=>copyItem($('prompt-dialog').dataset.key,e.currentTarget));
$('select-prompt').addEventListener('click',()=>{$('prompt-text').focus();$('prompt-text').select();$('prompt-status').textContent='선택한 본문을 Ctrl+C 또는 Command+C로 복사하세요.';});
$('prev-btn').addEventListener('click',()=>update(current-1,{scroll:true}));$('next-btn').addEventListener('click',()=>update(current+1,{scroll:true}));
$('notes-btn').addEventListener('click',e=>showNotes(e.currentTarget));$('toc-btn').addEventListener('click',e=>showToc(e.currentTarget));
$('reading-btn').addEventListener('click',()=>{userModeChosen=true;setReading(!reading);});
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error('unsupported');}catch{toast('이 브라우저에서는 전체 화면을 열 수 없습니다.');}}
$('fullscreen-btn').addEventListener('click',fullscreen);
document.addEventListener('fullscreenchange',()=>{$('fullscreen-btn').textContent=document.fullscreenElement?'전체 화면 닫기':'전체 화면';});
slides.forEach((s,i)=>{const b=document.createElement('button');b.type='button';const n=document.createElement('span');n.textContent=String(i+1).padStart(2,'0');b.append(n,document.createTextNode(s.dataset.title));b.onclick=()=>{returnFocus=null;$('toc-dialog').close();update(i,{scroll:true,focus:true});};$('toc-list').append(b);});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable=true]'))return;
 const k=e.key.toLowerCase();
 if(['arrowright','arrowdown','pagedown'].includes(k)){e.preventDefault();update(current+1,{scroll:true});}
 else if(['arrowleft','arrowup','pageup'].includes(k)){e.preventDefault();update(current-1,{scroll:true});}
 else if(k==='home'){e.preventDefault();update(0,{scroll:true});}
 else if(k==='end'){e.preventDefault();update(slides.length-1,{scroll:true});}
 else if(k==='f'){e.preventDefault();fullscreen();}
 else if(k==='n'){e.preventDefault();showNotes(document.activeElement);}
 else if(k==='t'){e.preventDefault();showToc(document.activeElement);}
});
window.addEventListener('hashchange',()=>update(currentIndexFromHash(),{hash:false,scroll:reading}));
media.addEventListener('change',()=>{if(!userModeChosen)setReading(media.matches);});
current=currentIndexFromHash();setReading(reading,{scroll:false});update(current,{hash:false});
if(reading&&location.hash)requestAnimationFrame(()=>slides[current].scrollIntoView({block:'start'}));
})();
