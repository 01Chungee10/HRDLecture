#!/usr/bin/env node
/** Enterprise 파일 연결·원문 프롬프트·실제 이벤트 로직 검사. 실제 브라우저/계정 검사는 별개. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const sha=p=>createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const normal=x=>JSON.parse(JSON.stringify(x));
const content=read('09_실습가이드/16_시나리오콘텐츠.js');
const app=read('09_실습가이드/17_시나리오진행.js');
const html=read('09_실습가이드/01_실습페이지.html');
const context=vm.createContext({window:{}});
new vm.Script(content).runInContext(context);
new vm.Script(app).runInContext(context);
const data=context.window.HRD_ENTERPRISE,U=context.window.HRD_ENTERPRISE_UTILS;
const workflow=JSON.parse(read(data.sourceManifest));
const allowed=new Set(JSON.parse(read('09_실습가이드/06_공개자료_목록.json')).files.map(f=>f.path));
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS '+name)}

test('일곱 단계와 180분, 원본 명세 해시',()=>{
  assert.deepEqual(normal(data.stages.map(s=>s.id)),['setup','analysis','design','development','operations','evaluation','report']);
  assert.equal(data.courseId,'SYN_COURSE_AI_LEADER_2027_01');
  assert.equal(data.workflowSha256,sha(data.sourceManifest));
  assert.equal(data.stages.reduce((n,s)=>n+s.minutes,0)+data.breakMinutes,180);
  assert.equal(data.stages.find(s=>s.id==='development').breakAfterMinutes,data.breakMinutes);
  const ids=data.stages.flatMap(s=>s.actions.map(a=>a.id));assert.equal(ids.length,new Set(ids).size);
  for(const s of data.stages)for(const a of s.actions)for(const k of ['id','title','body','location','expected'])assert.ok(typeof a[k]==='string'&&a[k].trim(),s.id+'/'+a.id+'/'+k);
});
test('모든 제공 파일 존재·공개 범위·개인 결과의 순방향 연결',()=>{
  const created=new Set();
  for(const s of workflow.stages){
    const phases=s.promptSteps||[s];
    for(const phase of phases){
      for(const p of phase.provided||[]){assert.ok(fs.statSync(path.join(root,p)).isFile(),p);assert.ok(allowed.has(p),'공개 입력 누락 '+p);}
      for(const p of phase.previousOutputs||[])assert.ok(created.has(p),'선행 산출물 없음 '+p);
      for(const choice of phase.previousOutputChoices||[])for(const p of choice.oneOf)assert.ok(created.has(p),'선행 형식 없음 '+p);
      for(const p of phase.outputs||[]){assert.match(p,/^08_실습산출물\/01_Enterprise\/\d{2}_/);assert.ok(!allowed.has(p),'개인 결과를 공개 목록에 넣음');created.add(p);}
      for(const choice of phase.outputChoices||[])for(const p of choice.oneOf)created.add(p);
    }
  }
  assert.ok(created.has('08_실습산출물/01_Enterprise/06_최종결과보고서.md'));
});
test('실제 프롬프트 원문과 화면 복사 내용 일치',()=>{
  for(const [p,record] of Object.entries(data.prompts)){
    const blocks=[...read(p).matchAll(/```text\s*\n([\s\S]*?)\n```/g)].map(m=>m[1]);
    assert.equal(record.text,blocks[0]);assert.equal(record.revision,blocks[1]||'');assert.equal(record.sourceSha256,sha(p));assert.ok(allowed.has(p));
  }
  const p='10_시나리오실습/06_프롬프트/03_콘텐츠제작.md';
  assert.match(U.promptText(p,'PowerPoint'),/^선택 형식: PowerPoint/);
  assert.equal(U.promptText(p,'HTML'),data.prompts[p].text);
});
test('단계별 필수 첨부 누락 방지와 평가의 두 대화 분리',()=>{
  for(const s of data.stages){
    const promptActions=s.actions.filter(a=>a.type==='prompt');
    const phases=s.promptSteps||[{path:s.prompts[0],provided:s.provided,previousOutputs:s.previousOutputs}];
    assert.equal(promptActions.length,phases.length);
    phases.forEach((phase,i)=>{assert.equal(promptActions[i].promptPath,phase.path);assert.deepEqual(normal(promptActions[i].provided),normal(phase.provided));assert.deepEqual(normal(promptActions[i].previousOutputs),normal(phase.previousOutputs||[]));});
  }
  const s=data.stages.find(s=>s.id==='evaluation'), phases=s.promptSteps;
  assert.equal(phases.length,2);assert.ok(phases[1].previousOutputs.includes(phases[0].outputs[0]));
  for(const phase of phases)assert.ok(phase.provided.length+phase.previousOutputs.length<=10);
  const reaction=s.actions.find(a=>a.id==='evaluation-reaction-review');assert.doesNotMatch(reaction.checks.join(' '),/DID|매칭/);
});
test('사전·운영·평가 시점 경계와 외부 실제 자료 구분',()=>{
  const analysis=data.stages.find(s=>s.id==='analysis');
  assert.ok(analysis.provided.some(p=>p.includes('01_외부환경')));
  assert.ok(!analysis.provided.some(p=>/04_운영데이터|05_평가|07_예시결과/.test(p)));
  const ops=data.stages.find(s=>s.id==='operations');
  assert.ok(ops.provided.some(p=>p.endsWith('07_운영종료_스냅샷.csv')));
  assert.ok(!ops.provided.some(p=>p.endsWith('01_전체리더_참석현황.csv')));
  const source=JSON.parse(read('10_시나리오실습/01_외부환경/05_출처목록.json'));
  assert.equal(source.sources_are_real,true);
  for(const item of source.sources)for(const f of item.files){assert.equal(sha(f.path),f.sha256);assert.equal(fs.statSync(path.join(root,f.path)).size,f.bytes);}
});
test('개인 파일 링크 금지·경로 이탈 차단·web/file 경로',()=>{
  for(const p of ['../x','/etc/passwd','10_시나리오실습/../x','10_시나리오실습/%2e/x','10_시나리오실습/a?x','https://x.invalid/a','10_시나리오실습/.x','10_시나리오실습/a\\b'])assert.equal(U.validPath(p),false,p);
  const p=workflow.stages[1].provided[0],encoded=p.split('/').map(encodeURIComponent).join('/');
  assert.equal(U.resourceHref(p,'web',true),'reading/'+encoded+'.html');assert.equal(U.resourceHref(p,'local',true),'../'+encoded);
  assert.equal(U.resourceHref('08_실습산출물/01_Enterprise/01_요구분석_내결과.md','web',false),'');
});
test('저장 상태 복원·잘못된 상태 정리·이전 v3 기록과 분리',()=>{
  assert.notEqual(U.storageKey,'hrd-guide-v3:SYN_COURSE_AI_LEADER_2026_01');
  const first=data.stages[1].actions[0].id;
  const state=U.normalizeState({...normal(U.initialState()),stage:'analysis',checks:{[first]:true,bogus:true},notes:{analysis:'내 근거'},decisions:{analysis:'hold'},actionIds:{analysis:first},contentFormat:'PowerPoint'});
  assert.equal(state.notes.analysis,'내 근거');assert.equal(state.decisions.analysis,'hold');assert.equal(state.checks[first],true);assert.equal(state.checks.bogus,undefined);
  const moved=U.changeLocation(state,'design');assert.equal(moved.stage,'design');assert.deepEqual(normal(moved.checks),normal(state.checks));assert.equal(moved.notes.analysis,'내 근거');
  for(const invalid of ['{broken',null,[],{version:3},{version:1,courseId:'OTHER'}])assert.deepEqual(normal(U.normalizeState(invalid)),normal(U.initialState()));
  const exportText=U.exportNotes(state);assert.match(exportText,/실행 증거와 별개/);assert.match(exportText,/내 근거/);assert.match(exportText,/보류/);
});
test('정적 HTML 연결점·오프라인 실행 자산·설명 그림 표기',()=>{
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
  const bindings=[...app.matchAll(/\$\('([^']+)'\)/g)].map(m=>m[1]);for(const id of bindings)assert.ok(ids.includes(id),id);
  assert.match(html,/<html lang="ko"/);assert.match(html,/<noscript>/);assert.match(html,/19_이전실습페이지.html/);
  assert.doesNotMatch(app,/\bfetch\s*\(|XMLHttpRequest|WebSocket/);
  assert.match(app,/실제 ChatGPT 화면 캡처가 아니에요/);
  const css=read('09_실습가이드/18_시나리오화면.css');assert.doesNotMatch(css,/@import|url\(\s*["']?https?:/);
});

function memoryUI(seed,blockedStorage=false,uiData=data){
  const nodes=new Map(),records=new Map(seed?[[U.storageKey,JSON.stringify(seed)]]:[]),copied=[],downloads=[];
  class Node{
    constructor(id='',tag='div'){this.id=id;this.tagName=tag.toUpperCase();this.listeners={};this.dataset={};this.value='';this.checked=false;this.hidden=false;this.open=false;this.disabled=false;this.textContent='';this.innerHTML='';}
    addEventListener(type,fn){(this.listeners[type]||=[]).push(fn)}
    async dispatch(type,target=this){for(const fn of this.listeners[type]||[])await fn({target,preventDefault(){}})}
    click(){if(this.tagName==='A')downloads.push({href:this.href,name:this.download});else if(!this.disabled)return this.dispatch('click')}
    focus(){document.activeElement=this}select(){this.selected=true}showModal(){this.open=true}close(){this.open=false;this.dispatch('close')}closest(tag){return tag==='button'&&this.tagName==='BUTTON'?this:null}setAttribute(k,v){this[k]=v}removeAttribute(k){this[k]=false}append(){}remove(){}
  }
  for(const id of [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]))nodes.set(id,new Node(id,/button/.test(id)?'button':'div'));
  for(const id of ['previous-action','next-action','previous-stage','next-stage','export-notes','reset-notes','close-copy','select-copy','start-lesson','open-overview'])nodes.get(id).tagName='BUTTON';
  const document={getElementById:id=>nodes.get(id)||null,body:new Node('body'),activeElement:null,createElement:tag=>new Node('',tag)};
  const location={hash:''},events={};
  const localStorage={getItem:k=>{if(blockedStorage)throw Error('blocked');return records.get(k)||null},setItem:(k,v)=>{if(blockedStorage)throw Error('blocked');records.set(k,v)}};
  const window={HRD_ENTERPRISE:normal(uiData),document,isSecureContext:true,HRD_SITE_CONFIG:{mode:'local'},confirm:()=>false,addEventListener:(type,fn)=>events[type]=fn};
  const history={replaceState:(_a,_b,hash)=>location.hash=hash};
  const navigator={clipboard:{writeText:async text=>copied.push(text)}};
  const url={createObjectURL:()=> 'blob:test-export',revokeObjectURL:()=>{}};
  const c=vm.createContext({window,document,location,history,localStorage,navigator,URL:url,Blob,setTimeout:()=>1,clearTimeout:()=>{}});
  new vm.Script(app).runInContext(c,{timeout:3000});
  return {get:id=>nodes.get(id),window,records,copied,downloads,focusedId:()=>document.activeElement?.id||null,state:()=>JSON.parse(records.get(U.storageKey)||'null'),go:async id=>{location.hash='#'+id;await events.hashchange()},target:(dataset)=>{const n=new Node('','button');n.dataset=dataset;return n}};
}
const ui=memoryUI();
await ui.get('next-action').click();
test('실제 다음 행동 이벤트가 완료를 만들지 않음',()=>{assert.equal(Object.keys(ui.state().checks).length,0);assert.equal(ui.state().actionIds.setup,'setup-open-vscode');});
await ui.get('action-content').dispatch('click',ui.target({jump:'setup-find-file'}));
test('이미 Clone한 사람의 파일 찾기 이동',()=>{const setup=data.stages.find(s=>s.id==='setup');assert.equal(ui.state().actionIds.setup,'setup-find-file');assert.equal(ui.get('action-count').textContent,(setup.actions.findIndex(a=>a.id==='setup-find-file')+1)+' / '+setup.actions.length+' 행동');});
ui.get('action-check').checked=true;await ui.get('action-check').dispatch('change');
await ui.go('design');ui.get('note').value='가상 인터뷰 I03을 보고 보류';await ui.get('note').dispatch('input');ui.get('decision').value='hold';await ui.get('decision').dispatch('change');
test('체크·판단·메모의 이벤트 저장과 복원',()=>{const restored=memoryUI(ui.state());assert.equal(restored.get('note').value,'가상 인터뷰 I03을 보고 보류');assert.equal(restored.get('decision').value,'hold');assert.equal(ui.state().checks['setup-find-file'],true);});
await ui.get('action-content').dispatch('click',ui.target({copyPrompt:'10_시나리오실습/06_프롬프트/01_요구분석.md',revision:'0'}));
test('실제 복사 이벤트는 원문을 전달',()=>{assert.equal(ui.copied.at(-1),data.prompts['10_시나리오실습/06_프롬프트/01_요구분석.md'].text)});
ui.window.isSecureContext=false;await ui.get('action-content').dispatch('click',ui.target({copyPath:'10_시나리오실습/02_가상니즈/02_교육요구_요청.csv'}));
test('자동 복사 불가 시 수동 선택 대화상자',()=>{assert.equal(ui.get('copy-dialog').open,true);assert.equal(ui.get('copy-text').value,'10_시나리오실습/02_가상니즈/02_교육요구_요청.csv');});
await ui.get('export-notes').click();
test('메모 다운로드 요청과 저장 차단 시 안내',()=>{assert.equal(ui.downloads.at(-1).name,'00_Enterprise_내확인과메모.md');const blocked=memoryUI(null,true);assert.equal(blocked.get('storage-warning').hidden,false);assert.equal(blocked.get('lesson').hidden,false);});
test('모든 실제 화면 행동이 메모리 DOM에서 렌더링됨',()=>{
  for(const stage of data.stages)for(const action of stage.actions){const seed=normal(U.initialState());seed.stage=stage.id;seed.actionIds[stage.id]=action.id;const page=memoryUI(seed);assert.equal(page.get('action-title').textContent,action.title);assert.ok(page.get('action-content').innerHTML.includes('action-copy'));assert.equal(page.get('action-check').checked,false);}
});

const evaluation=data.stages.find(s=>s.id==='evaluation');
const navigationSeed={...normal(U.initialState()),stage:'evaluation',actionIds:{evaluation:'evaluation-reaction-start'},checks:{'setup-find-file':true},notes:{evaluation:'분모를 원문과 대조한 뒤 보류'},decisions:{evaluation:'hold'}};
const navigation=memoryUI(navigationSeed);
test('초기 표시가 저장된 행동을 유지하고 임의로 초점을 이동하지 않음',()=>{
  assert.equal(navigation.get('action-select').value,'evaluation-reaction-start');
  assert.equal(navigation.focusedId(),null);
  assert.deepEqual(navigation.state(),navigationSeed);
  assert.match(navigation.get('workshop-summary').textContent,/180분/);
});
navigation.get('action-select').value='evaluation-psm_did-prompt';await navigation.get('action-select').dispatch('change');
test('행동 직접 선택은 원하는 요청문으로 이동하고 체크·판단·메모를 보존',()=>{
  const state=navigation.state();assert.equal(state.actionIds.evaluation,'evaluation-psm_did-prompt');
  assert.deepEqual(state.checks,navigationSeed.checks);assert.deepEqual(state.notes,navigationSeed.notes);assert.deepEqual(state.decisions,navigationSeed.decisions);
  assert.equal(navigation.focusedId(),'action-title');assert.match(navigation.get('action-select').innerHTML,/evaluation-psm_did-prompt" selected>[^<]*\(현재\)/);
  assert.equal(navigation.get('action-count').textContent,(evaluation.actions.findIndex(a=>a.id==='evaluation-psm_did-prompt')+1)+' / '+evaluation.actions.length+' 행동');
});
const selectedState=normal(navigation.state());navigation.get('action-select').value='design-design-prompt';await navigation.get('action-select').dispatch('change');
test('다른 단계의 행동을 현재 단계 선택값으로 넣어도 진도를 바꾸지 않음',()=>assert.deepEqual(navigation.state(),selectedState));
const milestone=evaluation.milestones.find(m=>m.actionId==='evaluation-reaction-chart');
assert.ok(milestone,'평가의 반응 그래프 바로가기');
await navigation.get('milestone-nav').dispatch('click',navigation.target({actionId:milestone.actionId}));
test('목적 바로가기는 현재 위치만 표시하고 미확인 행동을 완료로 만들지 않음',()=>{
  assert.equal(navigation.state().actionIds.evaluation,milestone.actionId);
  assert.match(navigation.get('milestone-nav').innerHTML,/data-action-id="evaluation-reaction-chart" aria-current="step"/);
  assert.ok(navigation.get('milestone-nav').innerHTML.includes('aria-label="바로가기: '+U.escape(milestone.label)+'"'));
  assert.deepEqual(navigation.state().checks,navigationSeed.checks);assert.equal(navigation.get('action-check').checked,false);
});
const beforeOverview=normal(navigation.state());await navigation.get('open-overview').click();
test('파일·결과 버튼이 목록을 직접 열고 학습 기록을 바꾸지 않음',()=>{
  assert.equal(navigation.get('stage-overview').open,true);assert.equal(navigation.get('open-overview')['aria-expanded'],'true');assert.equal(navigation.focusedId(),'overview-title');assert.deepEqual(navigation.state(),beforeOverview);
});
navigation.get('stage-overview').open=false;await navigation.get('stage-overview').dispatch('toggle');
test('파일 목록 자체를 접어도 숨겨진 제목에 초점을 남기지 않음',()=>{
  assert.equal(navigation.get('stage-overview').open,false);assert.equal(navigation.get('open-overview')['aria-expanded'],'false');assert.equal(navigation.focusedId(),'open-overview');
});
test('제공 그래프는 명시된 예시로만 연결되고 내 실행으로 기록되지 않음',()=>{
  const action=evaluation.actions.find(a=>a.id===milestone.actionId),markup=navigation.get('action-content').innerHTML;
  assert.equal(action.type,'visualization');assert.ok(markup.includes(action.resultFile));for(const question of action.questions)assert.ok(markup.includes(U.escape(question)));
  assert.ok(markup.includes(U.resourceHref(action.examplePath,'local',true)));assert.match(markup,/제공 예시를 읽음 \/ 직접 미실행/);
  assert.match(markup,/<details class="recovery-panel"><summary>실행하지 못했다면/);assert.deepEqual(navigation.state().checks,navigationSeed.checks);
});
navigation.get('action-select').value='evaluation-reaction-prompt';await navigation.get('action-select').dispatch('change');
const reactionPrompt=evaluation.actions.find(a=>a.id==='evaluation-reaction-prompt');
await navigation.get('action-content').dispatch('click',navigation.target({copyPrompt:reactionPrompt.promptPath,revision:'0'}));
test('요청문은 요약과 접힌 전문을 보여 주며 복사는 전문 그대로 전달',()=>{
  const markup=navigation.get('action-content').innerHTML;assert.ok(markup.includes(U.escape(reactionPrompt.requestBrief.ai)));assert.ok(markup.includes(U.escape(reactionPrompt.requestBrief.learner)));
  assert.match(markup,/<details class="prompt-source"><summary>/);assert.ok(markup.includes(U.escape(data.prompts[reactionPrompt.promptPath].text)));
  assert.equal(navigation.copied.at(-1),data.prompts[reactionPrompt.promptPath].text);assert.deepEqual(navigation.state().checks,navigationSeed.checks);
});
await navigation.go('report');
test('선택 산출물은 생성 여부를 전제로 안내하고 개인 파일의 가짜 링크를 만들지 않음',()=>{
  const report=data.stages.find(s=>s.id==='report'),markup=navigation.get('overview-content').innerHTML;
  assert.match(markup,/생성되었다면 함께 보관할 파일/);assert.match(markup,/생성되었다면 함께 대조할 내 파일/);
  for(const p of [...report.optionalOutputs,...report.optionalPreviousOutputs])assert.ok(markup.includes(U.escape(p)),p);
  for(const [,href]of markup.matchAll(/href="([^"]*)"/g)){assert.ok(href);assert.ok(!decodeURIComponent(href).includes('08_실습산출물/'),href);}
});
test('예시 재개는 명시된 사본 경로와 실제 안내 파일을 사용',()=>{
  const report=data.stages.find(s=>s.id==='report'),markup=navigation.get('overview-content').innerHTML;
  assert.ok(markup.includes(U.resourceHref(data.recoveryGuide,'local',true)));
  for(const item of report.recoveryCopies){assert.ok(markup.includes(U.resourceHref(item.source,'local',true)));assert.ok(markup.includes(U.escape(item.target)));}
  assert.match(markup,/제공 예시로 재개함/);assert.match(markup,/내가 직접 수행한 범위/);assert.match(markup,/사본을 다시 연 뒤 다음 대화에 첨부/);
});
const previousShape=normal(data);delete previousShape.recoveryGuide;
for(const stage of previousShape.stages){delete stage.milestones;delete stage.learningFocus;delete stage.recoveryCopies;for(const action of stage.actions)delete action.requestBrief;}
test('추가 설명 데이터가 없는 기존 형식에서도 저장된 기록으로 이어짐',()=>{
  const fallback=memoryUI(navigationSeed,false,previousShape);assert.equal(fallback.get('milestone-nav').hidden,true);assert.equal(fallback.get('stage-goal').hidden,false);assert.deepEqual(fallback.state(),navigationSeed);assert.equal(fallback.focusedId(),null);
});
const args=process.argv.slice(2);
if(args.length){assert.equal(args[0],'--site-dir');assert.equal(args.length,2);const site=path.resolve(args[1]);test('빌드된 메인 화면과 Enterprise 자산의 실제 일치',()=>{for(const p of ['16_시나리오콘텐츠.js','17_시나리오진행.js','18_시나리오화면.css'])assert.equal(fs.readFileSync(path.join(site,p),'utf8'),read('09_실습가이드/'+p));assert.match(fs.readFileSync(path.join(site,'index.html'),'utf8'),/window.HRD_SITE_CONFIG=/);assert.ok(fs.existsSync(path.join(site,'19_이전실습페이지.html')));});}
console.log(JSON.stringify({result:'PASS',groups:passed,stages:data.stages.length,actions:data.stages.reduce((n,s)=>n+s.actions.length,0),scope:'Source contracts and memory DOM events; not actual browser UI, Enterprise attachments or downloads.'}));
