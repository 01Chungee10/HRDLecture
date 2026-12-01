/* Supabase 연결 상태와 로컬 화면 미리보기를 구분하는 강의용 클라이언트. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pollLabels=['요구분석','콘텐츠','교육운영','평가'];
  let client=null,channel=null,room=null,snapshot=null,preview=false,pending=false,refreshSerial=0,epoch=0,authenticated=false,realtime=false;
  const configKey='hrd_demo_public_config_v1';
  const storage={getItem:k=>{try{return sessionStorage.getItem(k)}catch{return null}},setItem:(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}},removeItem:k=>{try{sessionStorage.removeItem(k)}catch{}}};
  const notify=(s,error=false)=>{$('notice').textContent=s;$('notice').className=error?'error':''};
  const state=(s,kind='')=>{$('connection').textContent=s;$('connection').className='state '+kind};
  function config(){try{return JSON.parse(localStorage.getItem(configKey)||'{}')}catch{return {}}}
  const preset=window.HRD_DEMO_PUBLIC_CONFIG||{},saved=preset.url&&preset.key?preset:config();$('project-url').value=saved.url||'';$('publishable-key').value=saved.key||'';
  const code=new URL(location.href).searchParams.get('room');if(code)$('join-code').value=code;
  function validKey(key){return /^sb_publishable_[A-Za-z0-9_-]+$/.test(key)}
  function saveConfig(value){try{localStorage.setItem(configKey,JSON.stringify(value))}catch{}}
  function setSettings(show){$('connection-panel').hidden=!show;$('settings-toggle').setAttribute('aria-expanded',String(show))}
  $('settings-toggle').onclick=()=>setSettings($('connection-panel').hidden);
  async function action(fn){if(pending)return;pending=true;try{await fn()}catch(e){notify(e.message||String(e),true)}finally{pending=false}}
  async function rpc(name,args={}){if(!client)throw Error('먼저 Supabase에 연결해 주세요.');const {data,error}=await client.rpc('hrd_demo_'+name,args);if(error)throw Error(error.message);return data}
  async function connect(){
    const url=$('project-url').value.trim().replace(/\/$/,''),key=$('publishable-key').value.trim();
    if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url))throw Error('Supabase 프로젝트의 https 주소를 확인해 주세요.');
    if(!validKey(key))throw Error('sb_publishable_로 시작하는 공개용 키를 사용해 주세요. 비밀 키는 입력하지 않습니다.');
    if(!window.HRDSupabase?.createClient)throw Error('Supabase 클라이언트 파일을 찾을 수 없어요. 준비 안내를 확인해 주세요.');
    epoch++;refreshSerial++;authenticated=false;realtime=false;$('room-forms').hidden=true;
    if(channel&&client)await client.removeChannel(channel);
    channel=null;room=null;snapshot=null;preview=false;$('room').hidden=true;
    client=window.HRDSupabase.createClient(url,key,{auth:{storage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'hrd-demo-'+new URL(url).hostname}});
    state('연결을 확인하고 있어요');
    try{
      const {data:existing,error:sessionError}=await client.auth.getSession();if(sessionError)throw sessionError;
      if(!existing.session){const {error}=await client.auth.signInAnonymously();if(error)throw error}
      const {data:verified,error:verifyError}=await client.auth.getUser();if(verifyError||!verified.user)throw verifyError||Error('참여 세션을 확인하지 못했어요.');
      authenticated=true;saveConfig({url,key});$('room-forms').hidden=false;state('Supabase에 연결했어요','live');notify('참여 코드를 넣거나 새 시연방을 만들어 주세요.');
      if(preset.url&&preset.key){$('config-form').hidden=true;$('config-note').hidden=true;$('settings-toggle').textContent='참여 안내';$('connect-title').textContent='참여 코드와 별칭을 적어 주세요.';$('connect-title').nextElementSibling.textContent='진행자가 안내한 코드로 같은 화면에 참여합니다.';}
    }catch(e){authenticated=false;state('연결을 확인해 주세요','warn');$('room-forms').hidden=true;throw Error('익명 참여 연결을 확인해 주세요: '+(e.message||e));}
  }
  $('config-form').onsubmit=e=>{e.preventDefault();action(connect)};
  $('join-form').onsubmit=e=>{e.preventDefault();action(async()=>{room=await rpc('join',{p_code:$('join-code').value,p_alias:$('join-alias').value});await enter()})};
  $('create-form').onsubmit=e=>{e.preventDefault();action(async()=>{room=await rpc('create',{p_title:$('new-title').value,p_alias:$('host-alias').value});await enter()})};
  async function enter(){epoch++;const entered=epoch;preview=false;realtime=false;state('같은 방의 새 소식을 연결하고 있어요');await refresh();setSettings(false);if(channel)await client.removeChannel(channel);channel=client.channel('hrd-room-'+room.id).on('system','*',payload=>{
      if(epoch!==entered||payload.extension!=='postgres_changes')return;
      if(payload.status==='ok'){realtime=true;state('서버 연결 · 실시간으로 함께 보고 있어요','live');refresh().catch(e=>notify(e.message,true))}
      else{realtime=false;state('실시간 연결을 다시 확인해 주세요','warn')}
    }).on('postgres_changes',{event:'UPDATE',schema:'public',table:'hrd_demo_events',filter:'room_id=eq.'+room.id},()=>{if(epoch===entered)refresh().catch(e=>notify(e.message,true))}).subscribe(status=>{
      if(epoch!==entered)return;
      if(status==='SUBSCRIBED'&&!realtime){state('서버 연결 · 실시간 새 소식을 준비하고 있어요')}
      else if(['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status)){realtime=false;state('실시간 연결을 다시 확인해 주세요','warn');notify('저장된 결과는 남아 있어요. 연결을 확인한 뒤 참여 코드를 다시 입력해 주세요.',true)}
    });notify('참여했어요. 질문이나 투표를 남겨 보세요.');}
  async function refresh(){if(!room||preview)return;const serial=++refreshSerial,started=epoch,requestedRoom=room.id,requestedClient=client;const data=await rpc('snapshot',{p_room:requestedRoom});if(serial!==refreshSerial||epoch!==started||client!==requestedClient||room?.id!==requestedRoom||preview)return;snapshot=data;render()}
  const count=(kind,value)=>snapshot.counts.filter(x=>x.kind===kind&&(value===undefined||x.value===value)).reduce((a,b)=>a+Number(b.n),0);
  function choices(id,kind,labels){
    const container=$(id);
    if(!container.children.length){labels.forEach(([value,label,aria])=>{const b=document.createElement('button');b.type='button';b.dataset.kind=kind;b.dataset.value=value;b.textContent=label;if(aria)b.setAttribute('aria-label',aria);container.append(b)})}
    for(const b of container.children){b.setAttribute('aria-pressed',String(snapshot.mine[kind]===Number(b.dataset.value)));b.disabled=!snapshot.open}
  }
  function render(){if(!snapshot)return;$('room').hidden=false;$('room-title').textContent=snapshot.title;$('room-code').textContent=snapshot.code;$('member-count').textContent=(preview?'예시 ':'')+snapshot.members+'명';$('close-room').hidden=preview||!snapshot.host||!snapshot.open;$('room-kind').textContent=preview?'화면 미리보기 · 이 브라우저 안에서만 바뀝니다':snapshot.open?'서버에 저장되는 실제 시연':'응답을 마친 시연';
    const drafts=new Map([...document.querySelectorAll('.answer-form')].map(f=>[f.dataset.id,f.querySelector('textarea').value]));
    const active=document.activeElement;const focused=active?.matches('.answer-form textarea')?{id:active.closest('form').dataset.id,start:active.selectionStart,end:active.selectionEnd}:null;
    $('questions').innerHTML=snapshot.questions.length?snapshot.questions.map(q=>`<article class="question"><div class="meta"><span>${escape(q.alias)}</span><button type="button" class="secondary" data-vote="${escape(q.id)}" ${q.voted||!snapshot.open?'disabled':''}>같이 궁금해요 ${Number(q.votes)}</button></div><p>${escape(q.body)}</p>${q.answer?'<p class="answer"><strong>진행자 답변</strong><br>'+escape(q.answer)+'</p>':''}${snapshot.host&&snapshot.open?'<form class="answer-form" data-id="'+escape(q.id)+'"><label>답변<textarea rows="2" maxlength="1200" required>'+escape(drafts.get(q.id)??q.answer)+'</textarea></label><button type="submit">답변 저장</button></form>':''}</article>`).join(''):'<p class="muted">첫 질문을 기다리고 있어요.</p>';
    if(focused){const t=[...document.querySelectorAll('.answer-form')].find(f=>f.dataset.id===focused.id)?.querySelector('textarea');if(t){t.focus({preventScroll:true});t.setSelectionRange(focused.start,focused.end)}}
    choices('poll-options','poll',pollLabels.map((label,value)=>[value,label]));
    const total=count('poll');$('poll-results').innerHTML=pollLabels.map((x,i)=>`<div class="bar-row"><span>${x}</span><div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${total?100*count('poll',i)/total:0}%"></div></div><span>${count('poll',i)}명</span></div>`).join('')+`<p class="small">응답 ${total}명 / 참여 ${snapshot.members}명</p>`;
    choices('quiz-options','quiz',['말할 수 있어요','행동을 따로 확인해야 해요'].map((label,value)=>[value,label]));
    $('quiz-feedback').textContent=snapshot.mine.quiz===undefined?'선택하면 함께 생각할 설명이 나와요.':snapshot.mine.quiz===1?'맞아요. 수업에 대한 반응과 현업 행동은 다른 자료로 확인해요.':'만족도는 수업에 대한 반응이에요. 현업 행동이 바뀌었는지는 별도로 확인해 볼게요.';
    choices('reaction-options','reaction',[1,2,3,4,5].map(value=>[value,String(value),`도움 정도 ${value}점`]));
    const n=count('reaction'),sum=snapshot.counts.filter(x=>x.kind==='reaction').reduce((a,b)=>a+b.value*b.n,0);$('reaction-summary').textContent=n?`응답 ${n}명 · 평균 ${(sum/n).toFixed(2)}점 / 5점`:'1점은 도움이 적음, 5점은 도움이 큼을 뜻해요.';
    $('question').disabled=!snapshot.open;$('question-form').querySelector('button').disabled=!snapshot.open;
  }
  function localResponse(kind,value){const old=snapshot.mine[kind];if(old!==undefined){const row=snapshot.counts.find(x=>x.kind===kind&&x.value===old);if(row)row.n--}let row=snapshot.counts.find(x=>x.kind===kind&&x.value===value);if(!row){row={kind,value,n:0};snapshot.counts.push(row)}row.n++;snapshot.mine[kind]=value;render();notify('미리보기 화면에서 반영했어요. 서버에는 저장하지 않았어요.')}
  document.addEventListener('click',e=>{const response=e.target.closest('button[data-kind]'),vote=e.target.closest('button[data-vote]');if(response)action(async()=>{const kind=response.dataset.kind,value=Number(response.dataset.value);if(preview)return localResponse(kind,value);await rpc('respond',{p_room:room.id,p_kind:kind,p_value:value});await refresh();notify('응답을 서버에 저장했어요.')});if(vote)action(async()=>{if(preview){const q=snapshot.questions.find(x=>x.id===vote.dataset.vote);if(q&&!q.voted){q.votes++;q.voted=true;render()}return}await rpc('vote',{p_room:room.id,p_question:vote.dataset.vote});await refresh()})});
  document.addEventListener('submit',e=>{const f=e.target.closest('.answer-form');if(!f)return;e.preventDefault();action(async()=>{const value=f.querySelector('textarea').value;if(preview){snapshot.questions.find(x=>x.id===f.dataset.id).answer=value;render();notify('미리보기 답변을 바꿨어요. 서버에는 저장하지 않았어요.');return}await rpc('answer',{p_room:room.id,p_question:f.dataset.id,p_answer:value});await refresh();notify('진행자 답변을 서버에 저장했어요.')})});
  $('question-form').onsubmit=e=>{e.preventDefault();action(async()=>{const submitted=$('question').value,value=submitted.trim();if(value.length<2)throw Error('질문을 두 글자 이상 적어 주세요.');if(preview)snapshot.questions.push({id:crypto.randomUUID(),body:value,answer:'',alias:'미리보기 참여자',votes:0,voted:false});else await rpc('post',{p_room:room.id,p_body:value});if($('question').value===submitted)$('question').value='';if(preview){render();notify('미리보기 질문을 추가했어요. 서버에는 저장하지 않았어요.')}else{await refresh();notify('질문을 서버에 저장했어요.')}})};
  $('preview').onclick=()=>action(async()=>{epoch++;refreshSerial++;preview=true;realtime=false;if(channel&&client)await client.removeChannel(channel);channel=null;room=null;snapshot={title:'AI와 함께하는 리더의 판단',code:'미리보기',members:6,host:true,open:true,questions:[{id:'example-1',alias:'참여자 가',body:'AI가 추천한 교육이 실제 문제를 해결할지 어떻게 확인하나요?',answer:'수행 격차와 원인을 먼저 확인하고, 연습이 필요한 행동과 업무 환경을 함께 살펴봐요.',votes:2,voted:false}],counts:[{kind:'poll',value:0,n:2},{kind:'poll',value:2,n:2},{kind:'poll',value:3,n:1}],mine:{}};state('화면 미리보기 · 서버에 저장하지 않아요','warn');setSettings(false);render();notify('질문과 투표를 눌러 보세요. 다른 사람의 화면과 동기화되지 않는 미리보기입니다.')});
  $('close-room').onclick=()=>action(async()=>{if(preview)return;await rpc('close',{p_room:room.id});await refresh();notify('응답을 마쳤어요. 기록은 계속 확인할 수 있어요.')});
  async function copy(text){try{await navigator.clipboard.writeText(text);notify('참여 주소를 복사했어요.')}catch{const d=$('copy-dialog');d.querySelector('textarea').value=text;d.showModal();d.querySelector('textarea').select()}}
  $('copy-close').onclick=()=>$('copy-dialog').close();
  $('share-room').onclick=()=>{if(preview){notify('실시간으로 함께 보려면 연결 설정에서 Supabase에 연결해 주세요.');return}const url=new URL(location.href);url.searchParams.set('room',room.code);copy(url.href)};
  $('export').onclick=()=>{if(!snapshot)return;const result={kind:preview?'local_preview_only':'live_demo_snapshot',exported_at:new Date().toISOString(),synthetic_course_id:null,note:'지금 운영 화면의 집계·질문 기록. 240명 가상 리더 평가와 별도.',...snapshot};const blob=new Blob([JSON.stringify(result,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=preview?'운영화면_미리보기.json':'운영시연_실제기록.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('현재 화면의 집계와 질문 기록을 내려받았어요.')};
  window.HRD_OPERATION_DEMO={version:1,getState:()=>({preview,roomId:room?.id||null,connected:authenticated&&!preview,realtime,hasSnapshot:!!snapshot})};
  if(preset.url&&validKey(preset.key)){action(connect)}
})();
