(()=>{'use strict';
const slides=[...document.querySelectorAll('.slide')], $=id=>document.getElementById(id);
const prompts=JSON.parse($('prompt-data').textContent);
const routes = {
 core: slides.filter(slide => slide.dataset.route === 'core'),
 extension: slides.filter(slide => slide.dataset.route === 'extension')
};
const media = matchMedia('(max-width:760px)');
let current = slideAtAddress() || slides[0];
let reading = media.matches, userModeChosen = false, scrollFrame = 0;
let returnFocus = null, toastTimer;
function announce(message){$('announcer').textContent=message;}
function toast(message){$('toast').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3600);}
function slideAtAddress() {
 return slides.find(slide => '#' + slide.id === location.hash);
}
function pageNumber(slide) {
 const route = routes[slide.dataset.route];
 const prefix = slide.dataset.route === 'extension' ? '심화 ' : '';
 return prefix + (route.indexOf(slide) + 1) + ' / ' + route.length;
}
function adjacent(direction) {
 const route = routes[current.dataset.route];
 const next = route[route.indexOf(current) + direction];
 if (next || current.dataset.route === 'core') return next;
 return direction < 0 ? $('did') : $('joint-reading');
}
function showSlide(slide, {historyMode = 'push', scroll = true, focus = false} = {}) {
 if (!slide) return;
 current = slide;
 const route = routes[slide.dataset.route];
 const extra = slide.dataset.route === 'extension';
 document.body.dataset.route = slide.dataset.route;
 for (const page of slides) {
  const inactive = reading ? page.dataset.route !== slide.dataset.route : page !== slide;
  page.classList.toggle('active', page === slide);
  page.setAttribute('aria-hidden', String(inactive));
  page.inert = inactive;
 }
 $('count').textContent = pageNumber(slide);
 $('section-name').textContent = extra ? '심화 사례' : slide.dataset.section;
 $('prev-btn').disabled = !adjacent(-1);
 $('next-btn').disabled = !adjacent(1);
 $('route-tools').hidden = !extra && slide.id !== 'did';
 $('route-btn').textContent = extra ? '개선안으로' : '심화 사례';
 if (extra) $('route-btn').removeAttribute('aria-haspopup');
 else $('route-btn').setAttribute('aria-haspopup','dialog');
 $('progress').style.width = (100 * (route.indexOf(slide) + 1) / route.length) + '%';
 for (const entry of $('toc-list').querySelectorAll('button')) {
  entry.setAttribute('aria-current', String(entry.dataset.slide === slide.id));
 }
 const hash = '#' + slide.id;
 if (historyMode !== 'none' && hash !== location.hash) {
  if (historyMode === 'push') history.pushState(null, '', hash);
  else history.replaceState(null, '', hash);
 }
 if (reading && scroll) slide.scrollIntoView({behavior:'instant',block:'start'});
 if (focus) slide.querySelector('h1,h2').focus({preventScroll:true});
 announce(pageNumber(slide) + '. ' + slide.dataset.title);
}
function setReading(value) {
 reading = value;
 document.body.classList.toggle('reading', reading);
 $('reading-btn').textContent = reading ? '발표 보기' : '읽기 보기';
 $('reading-btn').setAttribute('aria-pressed', String(reading));
 showSlide(current, {historyMode:'none'});
}
function followScroll() {
 scrollFrame = 0;
 if (!reading || document.querySelector('dialog[open]')) return;
 const route = routes[current.dataset.route];
 const top = document.querySelector('.toolbar').getBoundingClientRect().bottom + 32;
 let active = route[0];
 for (const page of route) {
  if (page.getBoundingClientRect().top > top) break;
  active = page;
 }
 if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight) {
  active = route[route.length - 1];
 }
 if (active !== current) showSlide(active, {historyMode:'replace', scroll:false});
}
window.addEventListener('scroll', () => {
 if (reading && !scrollFrame) scrollFrame = requestAnimationFrame(followScroll);
}, {passive:true});
function showDialog(id,trigger){returnFocus=trigger||document.activeElement;$(id).showModal();const first=$(id).querySelector('button');first?.focus();}
function closeDialog(dialog){dialog.close();}
document.querySelectorAll('dialog').forEach(d=>{d.addEventListener('close',()=>{const target=returnFocus;returnFocus=null;if(target?.isConnected&&!target.closest('[inert]'))target.focus({preventScroll:true});});d.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeDialog(d)));});
function showNotes(trigger){$('notes-title').textContent=`${pageNumber(current)} · ${current.dataset.title}`;$('notes-body').innerHTML=current.querySelector('template.notes').innerHTML;showDialog('notes-dialog',trigger);}
function showToc(trigger, firstId = current.id) {
 showDialog('toc-dialog', trigger);
 const first = $('toc-list').querySelector('[data-slide="' + firstId + '"]');
 if (first) first.focus();
}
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
$('prev-btn').addEventListener('click',()=>showSlide(adjacent(-1)));
$('next-btn').addEventListener('click',()=>showSlide(adjacent(1)));
$('route-btn').addEventListener('click', event => {
 if (current.dataset.route === 'extension') showSlide($('joint-reading'), {focus:true});
 else showToc(event.currentTarget, routes.extension[0].id);
});
$('notes-btn').addEventListener('click',e=>showNotes(e.currentTarget));$('toc-btn').addEventListener('click',e=>showToc(e.currentTarget));
$('reading-btn').addEventListener('click',()=>{userModeChosen=true;setReading(!reading);});
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error('unsupported');}catch{toast('이 브라우저에서는 전체 화면을 열 수 없습니다.');}}
$('fullscreen-btn').addEventListener('click',fullscreen);
document.addEventListener('fullscreenchange',()=>{$('fullscreen-btn').textContent=document.fullscreenElement?'전체 화면 닫기':'전체 화면';});
for (const [routeName, pages] of Object.entries(routes)) {
 const title = document.createElement('h3');
 title.className = 'route-title';
 title.textContent = (routeName === 'core' ? '본 강의' : '심화 사례') + ' ' + pages.length + '장';
 $('toc-list').append(title);
 for (const [index, slide] of pages.entries()) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.slide = slide.id;
  const number = document.createElement('span');
  number.textContent = String(index + 1).padStart(2, '0');
  button.append(number, document.createTextNode(slide.dataset.title));
  button.addEventListener('click', () => {
   returnFocus = null;
   $('toc-dialog').close();
   showSlide(slide, {focus:true});
  });
  $('toc-list').append(button);
 }
}
$('slides').addEventListener('click', event => {
 const link = event.target.closest('a[href^="#"]');
 if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
 const slide = slides.find(page => '#' + page.id === link.hash);
 if (!slide) return;
 event.preventDefault();
 showSlide(slide, {focus:true});
});
const responseGraph = $('ax-clusters-root');
const responseSelect = $('reaction-response-select');
const responsePoints = [...responseGraph.querySelectorAll('[data-response]')];
const responseCards = [...$('reaction-response-cards').querySelectorAll('[data-response-card]')];
function selectResponse(id) {
 responseSelect.value = id;
 for (const point of responsePoints) {
  const selected = point.dataset.response === id;
  point.setAttribute('aria-pressed', String(selected));
  point.setAttribute('tabindex', selected ? '0' : '-1');
 }
 for (const card of responseCards) card.hidden = card.dataset.responseCard !== id;
}
responseSelect.addEventListener('change', () => selectResponse(responseSelect.value));
responseGraph.addEventListener('click', event => {
 const point = event.target.closest('[data-response]');
 if (!point) return;
 selectResponse(point.dataset.response);
 point.focus({preventScroll:true});
});
responseGraph.addEventListener('keydown', event => {
 const point = event.target.closest('[data-response]');
 if (!point || event.altKey || event.ctrlKey || event.metaKey) return;
 const index = responsePoints.indexOf(point);
 let next = index;
 switch (event.key) {
  case 'ArrowRight': case 'ArrowDown': next = (index + 1) % responsePoints.length; break;
  case 'ArrowLeft': case 'ArrowUp': next = (index + responsePoints.length - 1) % responsePoints.length; break;
  case 'Home': next = 0; break;
  case 'End': next = responsePoints.length - 1; break;
  case 'Enter': case ' ': break;
  default: return;
 }
 event.preventDefault();
 const target = responsePoints[next];
 selectResponse(target.dataset.response);
 target.focus({preventScroll:true});
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable=true]'))return;
 const k=e.key.toLowerCase();
 if(['arrowright','arrowdown','pagedown'].includes(k)){e.preventDefault();showSlide(adjacent(1));}
 else if(['arrowleft','arrowup','pageup'].includes(k)){e.preventDefault();showSlide(adjacent(-1));}
 else if(k==='home'){e.preventDefault();showSlide(routes[current.dataset.route][0]);}
 else if(k==='end'){e.preventDefault();showSlide(routes[current.dataset.route].at(-1));}
 else if(k==='f'){e.preventDefault();fullscreen();}
 else if(k==='n'){e.preventDefault();showNotes(document.activeElement);}
 else if(k==='t'){e.preventDefault();showToc(document.activeElement);}
});
window.addEventListener('hashchange', () => {
 const page = slideAtAddress();
 if (page || !location.hash) showSlide(page || slides[0], {historyMode:'none'});
});
media.addEventListener('change',()=>{if(!userModeChosen)setReading(media.matches);});
setReading(reading);
if (reading && location.hash) {
 requestAnimationFrame(() => current.scrollIntoView({behavior:'instant',block:'start'}));
}
})();
