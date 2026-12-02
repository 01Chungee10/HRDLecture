#!/usr/bin/env node
/** Enterprise 콘텐츠·파일·상태 코어와 스크롤 앱 연결 계약. React 이벤트와 실제 브라우저 검사는 별개. */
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
const core=read('09_실습가이드/17_시나리오진행.js');
const html=read('09_실습가이드/01_실습페이지.html');
const context=vm.createContext({window:{}});
new vm.Script(content).runInContext(context);
new vm.Script(core).runInContext(context);
const data=context.window.HRD_ENTERPRISE,U=context.window.HRD_ENTERPRISE_UTILS;
const workflow=JSON.parse(read(data.sourceManifest));
const allowed=new Set(JSON.parse(read('09_실습가이드/06_공개자료_목록.json')).files.map(f=>f.path));
const args=process.argv.slice(2);
let coreOnly=false,siteDir=null;
while(args.length){
  const option=args.shift();
  if(option==='--core-only'){assert.equal(coreOnly,false,'중복 --core-only');coreOnly=true;}
  else if(option==='--site-dir'){assert.equal(siteDir,null,'중복 --site-dir');assert.ok(args.length&& !args[0].startsWith('--'),'--site-dir 다음에 빌드 경로가 필요합니다.');siteDir=path.resolve(args.shift());}
  else assert.fail('알 수 없는 옵션: '+option);
}
assert.ok(!(coreOnly&&siteDir),'--site-dir 검사는 --core-only와 함께 생략할 수 없습니다.');

// D13 정본 4d982eb5c50baf47e0e5ce0ef3a1c7d7c3834ff2의 저장된 action ID 계약.
// UI 표현을 바꾸어도 기존 ID·단계 소속·순서를 바꾸지 않는다.
const D13_ACTION_IDS={
  setup:'setup-workspace setup-open-vscode setup-palette setup-clone-choice setup-clone-url setup-clone-folder setup-clone-open setup-find-file setup-path setup-attach-menu setup-attach-file setup-setup-prompt setup-read-answer setup-result-folder setup-handoff'.split(' '),
  analysis:'analysis-analysis-start analysis-analysis-input-1 analysis-analysis-input-2 analysis-analysis-input-3 analysis-analysis-input-4 analysis-analysis-input-5 analysis-analysis-input-6 analysis-analysis-input-7 analysis-analysis-input-8 analysis-analysis-input-9 analysis-analysis-prompt analysis-analysis-review analysis-analysis-save-1 analysis-handoff'.split(' '),
  design:'design-design-start design-design-own-1 design-design-input-1 design-design-input-2 design-design-prompt design-design-review design-design-save-1 design-handoff'.split(' '),
  development:'development-development-start development-development-own-1 development-development-input-1 development-development-input-2 development-development-prompt development-development-review development-development-save-1 development-development-save-choice-1 development-revise-content development-reopen-content development-handoff'.split(' '),
  operations:'operations-operations-start operations-operations-own-1 operations-operations-own-2 operations-operations-choice-1 operations-operations-input-1 operations-operations-input-2 operations-operations-input-3 operations-operations-input-4 operations-operations-input-5 operations-operations-prompt operations-operations-review operations-operations-save-1 operations-operations-save-2 operations-open-page operations-open-content operations-board-structure operations-live-check operations-handoff'.split(' '),
  evaluation:'evaluation-reaction-start evaluation-reaction-own-1 evaluation-reaction-input-1 evaluation-reaction-input-2 evaluation-reaction-input-3 evaluation-reaction-input-4 evaluation-reaction-prompt evaluation-reaction-review evaluation-reaction-chart evaluation-reaction-save-1 evaluation-psm_did-start evaluation-compare-meaning evaluation-psm_did-own-1 evaluation-psm_did-own-2 evaluation-psm_did-input-1 evaluation-psm_did-input-2 evaluation-psm_did-input-3 evaluation-psm_did-input-4 evaluation-psm_did-input-5 evaluation-psm_did-input-6 evaluation-psm_did-prompt evaluation-psm_did-review evaluation-psm_did-chart evaluation-psm_did-save-1 evaluation-handoff'.split(' '),
  report:'report-report-start report-report-own-1 report-report-own-2 report-report-own-3 report-report-own-4 report-report-own-5 report-report-input-1 report-report-input-2 report-report-prompt report-report-review report-report-save-1 report-handoff'.split(' ')
};
const originalIds=Object.values(D13_ACTION_IDS).flat();
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS '+name)}
function publicFile(p){assert.ok(U.validPath(p),p);assert.ok(fs.statSync(path.join(root,p)).isFile(),p);assert.ok(allowed.has(p),'공개 입력 누락 '+p);}
function ownFile(p){assert.match(p,/^08_실습산출물\/01_Enterprise\/\d{2}_/);assert.ok(!allowed.has(p),'개인 결과를 공개 목록에 넣음');}

test('일곱 단계와 180분, 원본 명세 해시',()=>{
  assert.deepEqual(normal(data.stages.map(s=>s.id)),['setup','analysis','design','development','operations','evaluation','report']);
  assert.equal(data.courseId,'SYN_COURSE_AI_LEADER_2027_01');
  assert.equal(data.workflowSha256,sha(data.sourceManifest));
  assert.equal(data.stages.reduce((n,s)=>n+s.minutes,0)+data.breakMinutes,180);
  assert.equal(data.stages.find(s=>s.id==='development').breakAfterMinutes,data.breakMinutes);
  for(const s of data.stages)for(const a of s.actions)for(const k of ['id','title','body','location','expected'])assert.ok(typeof a[k]==='string'&&a[k].trim(),s.id+'/'+a.id+'/'+k);
});
test('D13의 103개 action ID·단계 소속·기존 순서 보존',()=>{
  assert.equal(originalIds.length,103);assert.equal(new Set(originalIds).size,103);
  const currentIds=data.stages.flatMap(s=>s.actions.map(a=>a.id));assert.equal(currentIds.length,103);assert.equal(new Set(currentIds).size,103);
  for(const stage of data.stages)assert.deepEqual(normal(stage.actions.map(a=>a.id)),D13_ACTION_IDS[stage.id],stage.id);
});
test('모든 제공 파일·개인 산출물의 순방향 연결과 선택 산출물 구분',()=>{
  const created=new Set();
  for(const s of workflow.stages){
    const phases=s.promptSteps||[s];
    for(const phase of phases){
      for(const p of [...(phase.provided||[]),...(phase.optionalProvided||[])])publicFile(p);
      for(const p of phase.previousOutputs||[])assert.ok(created.has(p),'선행 산출물 없음 '+p);
      for(const choice of phase.previousOutputChoices||[])for(const p of choice.oneOf)assert.ok(created.has(p),'선행 형식 없음 '+p);
      for(const p of phase.outputs||[]){ownFile(p);created.add(p);}
      for(const choice of phase.outputChoices||[])for(const p of choice.oneOf){ownFile(p);created.add(p);}
    }
    for(const p of s.optionalPreviousOutputs||[])assert.ok(created.has(p),'선행 선택 산출물 없음 '+p);
    for(const p of s.optionalOutputs||[]){ownFile(p);created.add(p);}
  }
  assert.ok(created.has('08_실습산출물/01_Enterprise/06_최종결과보고서.md'));
});
test('실제 프롬프트 원문·수정문·해시와 선택 형식의 정확한 복사 계약',()=>{
  for(const [p,record] of Object.entries(data.prompts)){
    const blocks=[...read(p).matchAll(/```text\s*\n([\s\S]*?)\n```/g)].map(m=>m[1]);
    assert.equal(record.text,blocks[0]);assert.equal(record.revision,blocks[1]||'');assert.equal(record.sourceSha256,sha(p));publicFile(p);
    assert.equal(U.promptText(p,'HTML'),record.text);
    assert.equal(U.promptText(p,'PowerPoint'),record.text.replace(/^선택 형식: HTML/,'선택 형식: PowerPoint'));
  }
  const p='10_시나리오실습/06_프롬프트/03_콘텐츠제작.md';assert.match(U.promptText(p,'PowerPoint'),/^선택 형식: PowerPoint/);
  assert.equal(U.promptText('없는 요청문','HTML'),'');
});
test('단계별 필수 첨부 누락 방지와 평가의 두 대화 분리',()=>{
  for(const s of data.stages){
    const promptActions=s.actions.filter(a=>a.type==='prompt');
    const phases=s.promptSteps||[{path:s.prompts[0],provided:s.provided,previousOutputs:s.previousOutputs}];
    assert.equal(promptActions.length,phases.length);
    phases.forEach((phase,i)=>{assert.equal(promptActions[i].promptPath,phase.path);assert.deepEqual(normal(promptActions[i].provided),normal(phase.provided));assert.deepEqual(normal(promptActions[i].previousOutputs),normal(phase.previousOutputs||[]));});
  }
  const s=data.stages.find(s=>s.id==='evaluation'),phases=s.promptSteps;
  assert.equal(phases.length,2);assert.ok(phases[1].previousOutputs.includes(phases[0].outputs[0]));
  for(const phase of phases)assert.ok(phase.provided.length+phase.previousOutputs.length<=10);
  assert.doesNotMatch(s.actions.find(a=>a.id==='evaluation-reaction-review').checks.join(' '),/DID|매칭/);
});
test('사전·운영·평가 시점 경계와 외부 실제 자료 구분',()=>{
  const analysis=data.stages.find(s=>s.id==='analysis');
  assert.ok(analysis.provided.some(p=>p.includes('01_외부환경')));
  assert.ok(!analysis.provided.some(p=>/04_운영데이터|05_평가|07_예시결과/.test(p)));
  const ops=data.stages.find(s=>s.id==='operations');assert.ok(ops.provided.some(p=>p.endsWith('07_운영종료_스냅샷.csv')));assert.ok(!ops.provided.some(p=>p.endsWith('01_전체리더_참석현황.csv')));
  const source=JSON.parse(read('10_시나리오실습/01_외부환경/05_출처목록.json'));assert.equal(source.sources_are_real,true);
  for(const item of source.sources)for(const f of item.files){assert.equal(sha(f.path),f.sha256);assert.equal(fs.statSync(path.join(root,f.path)).size,f.bytes);}
});
test('개인 파일 링크 금지·경로 이탈 차단·web/file 경로',()=>{
  for(const p of [undefined,null,'../x','/etc/passwd','10_시나리오실습/../x','10_시나리오실습/%2e/x','10_시나리오실습/a?x','10_시나리오실습/a#x','https://x.invalid/a','10_시나리오실습/.x','10_시나리오실습/a\\b']){assert.equal(U.validPath(p),false,String(p));assert.equal(U.resourceHref(p,'web',true),'');}
  const p=workflow.stages[1].provided[0],encoded=p.split('/').map(encodeURIComponent).join('/');
  assert.equal(U.resourceHref(p,'web',true),'reading/'+encoded+'.html');assert.equal(U.resourceHref(p,'web',false),'materials/'+encoded);assert.equal(U.resourceHref(p,'local',true),'../'+encoded);
  const csv=workflow.stages[0].provided[0],encodedCsv=csv.split('/').map(encodeURIComponent).join('/');assert.equal(U.resourceHref(csv,'web',true),'materials/'+encodedCsv);
  const lecture='11_시연강의/01_발표/01_시연슬라이드.html';publicFile(lecture);
  assert.equal(decodeURIComponent(U.resourceHref(lecture,'web',false)),'materials/'+lecture,'첫 화면의 새 강의 버튼은 빈 주소가 아니어야 함');
  assert.equal(decodeURIComponent(U.resourceHref(lecture,'local',false)),'../'+lecture,'Clone한 안내에서도 같은 강의로 이동');
  assert.equal(U.resourceHref('11_시연강의/../private/a','web',false),'');
  for(const mode of ['web','local'])for(const readMode of [true,false])assert.equal(U.resourceHref('08_실습산출물/01_Enterprise/01_요구분석_내결과.md',mode,readMode),'');
});
test('HTML로 표시할 때의 이스케이프와 원래 학습자 메모의 구분',()=>{
  const text='<img src=x onerror="alert(1)"> & \'인용\'';
  assert.equal(U.escape(text),'&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &#39;인용&#39;');assert.equal(U.escape(null),'');assert.equal(U.escape(undefined),'');
  const state=U.normalizeState({...normal(U.initialState()),notes:{analysis:text}});assert.equal(state.notes.analysis,text,'저장할 메모 원문은 바꾸지 않음');assert.doesNotMatch(U.escape(state.notes.analysis),/<img/);
});
test('예시 재개는 명시된 공개 원본과 개인 사본 경로를 사용',()=>{
  assert.equal(data.recoveryGuide,workflow.recovery_guide);publicFile(data.recoveryGuide);
  for(const stage of data.stages){
    for(const p of stage.recoveryExamples||[])publicFile(p);
    const outputs=new Set([...(stage.outputs||[]),...(stage.outputChoices||[]).flatMap(choice=>choice.oneOf)]);
    for(const item of stage.recoveryCopies||[]){publicFile(item.source);ownFile(item.target);assert.ok(outputs.has(item.target),'이 단계에서 만들지 않는 사본 '+item.target);}
    for(const item of stage.milestones||[])assert.ok(stage.actions.some(action=>action.id===item.actionId),'같은 단계에 없는 바로가기 '+item.actionId);
  }
});
test('분석 그림의 실제 결과 파일명과 제공 예시 출처 구분',()=>{
  const charts=data.stages.find(s=>s.id==='evaluation').actions.filter(a=>a.type==='visualization');assert.equal(charts.length,2);
  assert.deepEqual(normal(charts.map(a=>a.resultFile)),['18_반응분포_시각화.html','19_DID변화_시각화.html']);
  for(const chart of charts){assert.equal(chart.path,undefined,'제공 예시를 내 결과 path로 쓰지 않음');assert.equal(chart.examplePath,'10_시나리오실습/05_평가/08_분석결과/'+chart.resultFile);publicFile(chart.examplePath);assert.ok(chart.questions.length>=2);}
});
test('Enterprise v1 저장 키·초기 상태·이전 Codex 기록 분리',()=>{
  assert.equal(U.storageKey,'hrd-enterprise-v1:SYN_COURSE_AI_LEADER_2027_01');assert.notEqual(U.storageKey,'hrd-guide-v3:SYN_COURSE_AI_LEADER_2026_01');
  assert.deepEqual(normal(U.initialState()),{version:1,courseId:'SYN_COURSE_AI_LEADER_2027_01',stage:'setup',actionIds:{},checks:{},notes:{},decisions:{},contentFormat:'HTML'});
});
test('103개 기존 위치의 체크·메모·판단·형식 복원 및 이동의 비완료 의미',()=>{
  const seed=normal(U.initialState());seed.contentFormat='PowerPoint';seed.checks=Object.fromEntries(originalIds.map(id=>[id,true]));
  data.stages.forEach((s,index)=>{seed.actionIds[s.id]=s.actions.at(-1).id;seed.notes[s.id]='기존 메모 '+s.id+' · 근거 I03과 보류 이유';seed.decisions[s.id]=['accept','revise','hold'][index%3];});
  for(const stage of data.stages)for(const action of stage.actions){
    const existing=normal(seed);existing.stage=stage.id;existing.actionIds[stage.id]=action.id;
    assert.deepEqual(normal(U.normalizeState(JSON.stringify(existing))),existing,action.id);
    const before=JSON.stringify(existing),moved=normal(U.changeLocation(existing,stage.id,action.id));assert.deepEqual(moved,existing);assert.equal(JSON.stringify(existing),before,'이전 객체를 변경하지 않음');
    const fresh=normal(U.changeLocation(U.initialState(),stage.id,action.id));assert.deepEqual(fresh.checks,{});assert.deepEqual(fresh.notes,{});assert.deepEqual(fresh.decisions,{});assert.equal(fresh.actionIds[stage.id],action.id);
  }
});
test('손상되거나 다른 과정의 상태 정리와 알 수 없는 행동 제외',()=>{
  for(const invalid of ['{broken',null,[],{version:3},{version:1,courseId:'OTHER'}])assert.deepEqual(normal(U.normalizeState(invalid)),normal(U.initialState()));
  const first=data.stages.find(s=>s.id==='analysis').actions[0].id;
  const state=normal(U.normalizeState({...normal(U.initialState()),stage:'analysis',checks:{[first]:true,bogus:true,'setup-workspace':'true'},actionIds:{analysis:first,setup:first},notes:{analysis:'a'.repeat(20001),setup:3},decisions:{analysis:'hold',setup:'done'},contentFormat:'unknown'}));
  assert.deepEqual(state.checks,{[first]:true});assert.deepEqual(state.actionIds,{analysis:first});assert.equal(state.notes.analysis.length,20000);assert.equal(state.notes.setup,undefined);assert.deepEqual(state.decisions,{analysis:'hold'});assert.equal(state.contentFormat,'HTML');
  assert.deepEqual(normal(U.changeLocation(state,'없는 단계')),state);assert.deepEqual(normal(U.changeLocation(state,'analysis','setup-workspace')),state);
});
test('메모 내보내기는 학습자가 남긴 확인과 판단만 포함',()=>{
  const state=normal(U.initialState());state.checks['setup-find-file']=true;state.notes.analysis='가상 인터뷰 I03을 보고 보류';state.decisions.analysis='hold';
  const exported=U.exportNotes(state);assert.match(exported,/실행 증거와 별개/);assert.match(exported,/가상 인터뷰 I03을 보고 보류/);assert.match(exported,/내 판단: 보류/);assert.match(exported,/\(setup-find-file\)/);assert.equal([...exported.matchAll(/^- \[x\]/gm)].length,1);
  assert.doesNotMatch(exported,/- \[x\][^\n]*evaluation-reaction-chart/);assert.deepEqual(normal(U.normalizeState(state)),state);
});
test('코어는 DOM·저장소·클립보드를 건드리지 않고 유틸리티만 노출',()=>{
  const source=normal(data),isolatedWindow={HRD_ENTERPRISE:source};
  for(const name of ['document','localStorage','navigator','location','history'])Object.defineProperty(isolatedWindow,name,{get(){assert.fail('코어가 브라우저 기능에 접근: '+name)}});
  const isolated=vm.createContext({window:isolatedWindow});new vm.Script(core).runInContext(isolated);
  assert.deepEqual(Object.keys(isolatedWindow).sort(),['HRD_ENTERPRISE','HRD_ENTERPRISE_UTILS']);
  assert.deepEqual(Object.keys(isolatedWindow.HRD_ENTERPRISE_UTILS).sort(),['changeLocation','escape','exportNotes','initialState','normalizeState','promptText','resourceHref','storageKey','validPath']);assert.deepEqual(source,normal(data));
  const empty=vm.createContext({window:{}});new vm.Script(core).runInContext(empty);assert.equal(empty.window.HRD_ENTERPRISE_UTILS,undefined);
});

function checkScrollShell(shell){
  const ids=[...shell.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);assert.ok(ids.includes('course-flow'),'스크롤 앱 mount course-flow');assert.match(shell,/<html lang="ko"/);assert.match(shell,/<noscript>/);
  const tags=[...shell.matchAll(/<script\b[^>]*\bsrc=(["'])([^"']+)\1[^>]*>/gi)];
  const sources=tags.map(m=>m[2]),required=['16_시나리오콘텐츠.js','17_시나리오진행.js','22_스크롤앱.js'];
  const positions=required.map(source=>{assert.equal(sources.filter(s=>s===source).length,1,source);const index=sources.indexOf(source);assert.doesNotMatch(tags[index][0],/\basync(?:\s|=|>)/i,source+'는 순서를 보존해야 함');return index;});
  assert.ok(positions[0]<positions[1]&&positions[1]<positions[2],'콘텐츠 → 상태 코어 → 스크롤 앱 순서');
  assert.match(shell,/<link\b[^>]*href=["']23_스크롤앱\.css["'][^>]*>/);assert.ok(sources.every(source=>!/^https?:\/\//.test(source)),'스크립트는 로컬 배포 자산 사용');
}
if(!coreOnly){
  test('스크롤 앱 HTML mount·스크립트 순서·로컬 스타일 연결',()=>{
    checkScrollShell(html);
    for(const file of ['22_스크롤앱.js','23_스크롤앱.css'])assert.ok(fs.statSync(path.join(root,'09_실습가이드',file)).isFile(),file);
    assert.doesNotMatch(read('09_실습가이드/23_스크롤앱.css'),/@import|url\(\s*["']?https?:/);
  });
}else console.log('SKIP HTML/앱 자산 연결: --core-only는 콘텐츠·상태 계약만 검사합니다.');
if(siteDir){
  test('빌드된 Enterprise 스크롤 앱과 콘텐츠·코어의 실제 일치',()=>{
    for(const p of ['16_시나리오콘텐츠.js','17_시나리오진행.js','22_스크롤앱.js','23_스크롤앱.css'])assert.equal(fs.readFileSync(path.join(siteDir,p),'utf8'),read('09_실습가이드/'+p),p);
    const index=fs.readFileSync(path.join(siteDir,'enterprise.html'),'utf8');checkScrollShell(index);assert.match(index,/window.HRD_SITE_CONFIG=/);assert.ok(fs.existsSync(path.join(siteDir,'19_이전실습페이지.html')));
  });
}
console.log(JSON.stringify({result:'PASS',groups:passed,stages:data.stages.length,actions:originalIds.length,coreOnly,scope:'Content, file handoff, state/path/escaping utilities and optional static app wiring; not React events, browser UI, Enterprise attachments or downloads.'}));
