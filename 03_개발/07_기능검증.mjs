#!/usr/bin/env node
/**
 * FAKE / SYN_COURSE_AI_LEADER_2026_01
 * 실제 HTML의 공개 순수 함수를 실행해 자료 계약·조회·응답·CSV를 검증한다.
 * DOM 클릭, localStorage의 브라우저 정책, 다운로드·레이아웃은 별도 관찰 대상이다.
 * 실행: node 07_기능검증.mjs [--candidate ./02_기본화면_내수정.html]
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const COURSE_ID = 'SYN_COURSE_AI_LEADER_2026_01';
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--candidate')) {
  console.error('사용법: node 07_기능검증.mjs [--candidate ./수정파일.html]');
  process.exit(2);
}
const normalized = value => JSON.parse(JSON.stringify(value));
let passed = 0;
function check(label, fn) {
  fn();
  passed += 1;
  console.log('PASS ' + label);
}
function read(name) {return fs.readFileSync(path.join(directory,name),'utf8');}
function loadHtml(filename) {
  const html = fs.readFileSync(filename,'utf8');
  const matches = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const external = matches.filter(match => /\bsrc=/.test(match[1]));
  assert.equal(external.length,1,'데이터 파일 하나만 classic script로 읽어야 합니다.');
  assert.match(external[0][1],/src=["']\.\/06_실습화면_데이터\.js["']/);
  assert.doesNotMatch(html,/<script[^>]+type=["']module["']/i);
  assert.doesNotMatch(html,/\bfetch\s*\(|XMLHttpRequest|WebSocket|\bimport\s*\(/);
  assert.doesNotMatch(html,/(?:src|href)=["']https?:\/\//i);
  const context = vm.createContext({window:{}});
  let logicFound=false;
  for (const match of matches) {
    if (/\bsrc=/.test(match[1])) continue;
    const script=new vm.Script(match[2],{filename:path.basename(filename)});
    if (/\bid=["']hrd-logic["']/.test(match[1])) {
      script.runInContext(context);
      logicFound=true;
    }
  }
  assert.equal(logicFound,true,'공개 순수 함수 스크립트가 있어야 합니다.');
  assert.ok(context.window.HRDLogic);
  return {html,logic:context.window.HRDLogic};
}
function parseCsv(text) {
  const input=text.replace(/^\uFEFF/,'');
  const rows=[];
  let row=[],value='',quoted=false;
  for(let i=0;i<input.length;i++) {
    const char=input[i];
    if(char==='"') {
      if(quoted && input[i+1]==='"') {value+='"';i++;}
      else quoted=!quoted;
    } else if(char===',' && !quoted) {row.push(value);value='';}
    else if((char==='\r'||char==='\n') && !quoted) {
      if(char==='\r' && input[i+1]==='\n') i++;
      row.push(value);rows.push(row);row=[];value='';
    } else value+=char;
  }
  assert.equal(quoted,false,'CSV의 따옴표가 닫혀야 합니다.');
  if(value || row.length) {row.push(value);rows.push(row);}
  return rows;
}

try {
  const dataContext=vm.createContext({window:{}});
  new vm.Script(read('06_실습화면_데이터.js'),{filename:'06_실습화면_데이터.js'}).runInContext(dataContext);
  const data=normalized(dataContext.window.HRD_DATA);
  const starter=loadHtml(path.join(directory,'02_기본화면.html'));
  const completed=loadHtml(path.join(directory,'04_완성화면.html'));
  const L=completed.logic;
  check('두 HTML 스크립트 문법·classic data script·외부 요청 없는 구조',() => {
    assert.match(starter.html,/FAKE/);
    assert.match(completed.html,/FAKE/);
    assert.match(starter.html,/const MODE = 'starter'/);
    assert.match(completed.html,/const MODE = 'completed'/);
    assert.doesNotMatch(starter.html,/<button[^>]+data-question-filter=/);
    assert.match(completed.html,/<button[^>]+data-question-filter="all"/);
    assert.match(completed.html,/<button[^>]+data-question-filter="unanswered"/);
  });
  check('단일 가상 과정·240명 고유 리더·12시간·8/3~8/7',() => {
    assert.equal(data.course.course_id,COURSE_ID);
    assert.equal(data.course.title,'AI로 판단·코칭·협업을 개선하는 리더 업무활용 과정');
    assert.equal(data.course.scheduled_hours,12);
    assert.equal(data.course.start_date,'2026-08-03');
    assert.equal(data.course.end_date,'2026-08-07');
    assert.equal(data.leaders.length,240);
    assert.equal(new Set(data.leaders.map(row=>row.leader_id)).size,240);
    for(const row of data.leaders) {
      assert.equal(row.course_id,COURSE_ID);
      assert.equal(row.is_synthetic,1);
      assert.ok(Number.isFinite(row.attendance_hours));
      assert.ok(row.attendance_hours>=0 && row.attendance_hours<=12);
      const attendee=row.attendance_hours>0;
      assert.equal(row.attended,Number(attendee));
      assert.equal(row.attendance_status,attendee?'참석':'불참');
      assert.equal(row.completion_status,!attendee?'not_attended':row.attendance_hours>=9.6?'completed':'not_completed');
      if(attendee) assert.equal(row.invited_to_course,1);
    }
  });
  check('인원 계약 240/96/90/150/74/16/6/144',() => {
    const expected={total:240,invited:96,attended:90,absent:150,completed:74,partial:16,invitedAbsent:6,notInvited:144};
    assert.deepEqual(normalized(L.summarizeLeaders(data.leaders)),expected);
    assert.deepEqual(normalized(starter.logic.summarizeLeaders(data.leaders)),expected);
  });
  check('명부 실제 필터 7종·부분참석을 참석으로 포함',() => {
    const expected={all:240,attended:90,absent:150,completed:74,partial:16,invited_absent:6,not_invited:144};
    for(const logic of [starter.logic,L]) {
      for(const [status,count] of Object.entries(expected)) assert.equal(logic.filterLeaders(data.leaders,{status}).length,count,status);
      const attendedIds=new Set(logic.filterLeaders(data.leaders,{status:'attended'}).map(row=>row.leader_id));
      for(const row of logic.filterLeaders(data.leaders,{status:'partial'})) assert.ok(attendedIds.has(row.leader_id));
    }
  });
  check('사업·검색 교집합·한국어 검색·0명 결과',() => {
    const target=data.leaders.find(row=>row.attended===1);
    const found=L.filterLeaders(data.leaders,{status:'attended',context:target.business_context_code,query:target.leader_id.toLowerCase()});
    assert.equal(found.length,1);
    assert.equal(found[0].leader_id,target.leader_id);
    assert.equal(L.filterLeaders(data.leaders,{query:'존재하지_않는_가상리더_9999'}).length,0);
    const label=L.contextLabel(target.business_context_code);
    assert.equal(L.filterLeaders(data.leaders,{query:label}).length,data.leaders.filter(row=>row.business_context_code===target.business_context_code).length);
    assert.equal(L.filterLeaders(data.leaders,{status:'absent',query:target.leader_id}).length,0);
  });
  check('질문5·답변2·미답변3·과제1 및 실제 참석자 ID 연결',() => {
    assert.equal(data.posts.length,6);
    assert.equal(new Set(data.posts.map(post=>post.post_id)).size,6);
    assert.deepEqual(normalized(L.questionCounts(data.posts)),{total:5,unanswered:3,answered:2,assignments:1});
    const ids=new Map(data.leaders.map(row=>[row.leader_id,row]));
    for(const post of data.posts) {
      assert.equal(post.course_id,COURSE_ID);
      assert.equal(post.is_synthetic,1);
      assert.equal(typeof post.answered,'boolean');
      assert.ok(ids.has(post.leader_id));
      assert.equal(ids.get(post.leader_id).attended,1);
    }
    assert.equal(data.posts[0].post_id,'SYN_POST_001');
    assert.equal(data.posts[0].leader_id,'SYN_L001');
  });
  check('기본은 전체5만 조회·완성은 실제 미답변3 조회',() => {
    assert.equal(starter.logic.filterQuestions(data.posts,'all').length,5);
    assert.equal(starter.logic.filterQuestions(data.posts,'unanswered').length,5);
    assert.equal(L.filterQuestions(data.posts,'all').length,5);
    const unanswered=L.filterQuestions(data.posts,'unanswered');
    assert.equal(unanswered.length,3);
    assert.ok(unanswered.every(post=>post.type==='question' && !post.answered));
  });
  function testCompleteBehavior(logic) {
    const before=JSON.stringify(data.posts);
    const target=logic.filterQuestions(data.posts,'unanswered')[0];
    assert.ok(target);
    const answered=logic.applyAnswer(data.posts,target.post_id,'  제공된 기준 자료와 조건·기한을 먼저 대조해 보세요.  ');
    assert.equal(JSON.stringify(data.posts),before,'답변은 입력 원자료를 변경하지 않아야 합니다.');
    assert.equal(logic.filterQuestions(answered,'unanswered').length,2);
    assert.equal(logic.filterQuestions(answered,'all').length,5);
    assert.deepEqual(normalized(logic.questionCounts(answered)),{total:5,unanswered:2,answered:3,assignments:1});
    assert.equal(answered.find(post=>post.post_id===target.post_id).answer,'제공된 기준 자료와 조건·기한을 먼저 대조해 보세요.');
    let allAnswered=answered;
    for(const post of logic.filterQuestions(answered,'unanswered')) allAnswered=logic.applyAnswer(allAnswered,post.post_id,'해당 질문의 다음 행동을 확인합니다.');
    assert.equal(logic.filterQuestions(allAnswered,'unanswered').length,0);
    assert.equal(logic.filterQuestions(allAnswered,'all').length,5);
    assert.equal(logic.questionCounts(allAnswered).assignments,1);
    assert.throws(()=>logic.applyAnswer(data.posts,target.post_id,' \n\t '),/답변 내용을/);
    const assignment=data.posts.find(post=>post.type==='assignment');
    assert.throws(()=>logic.applyAnswer(data.posts,assignment.post_id,'답변'),/질문을 찾을/);
    assert.throws(()=>logic.applyAnswer(data.posts,'UNKNOWN','답변'),/질문을 찾을/);
  }
  check('답변 저장으로 3→2→0·전체5 유지·입력 원자료 불변·공백 거부',() => testCompleteBehavior(L));
  check('저장 답변 재적용·새 fixture 보존·다른 과정·과제·삭제 ID 제외',() => {
    const first=data.posts[0];
    const overrides=[
      {course_id:COURSE_ID,post_id:first.post_id,answer:'저장한 실습 답변'},
      {course_id:'OTHER_COURSE',post_id:data.posts[1].post_id,answer:'적용하면 안 됨'},
      {course_id:COURSE_ID,post_id:'REMOVED_POST',answer:'삭제된 ID'},
      {course_id:COURSE_ID,post_id:data.posts[5].post_id,answer:'과제에는 답변 적용 안 함'},
      {course_id:COURSE_ID,post_id:data.posts[2].post_id,answer:'  '}
    ];
    const revised=data.posts.map(post=>({...post}));
    revised[0].body+=' (검증용 문구 수정)';
    revised.push({...first,post_id:'TEST_NEW_QUESTION',body:'검증용 신규 질문',answered:false,answer:''});
    const result=L.mergeAnswers(revised,overrides,COURSE_ID);
    assert.equal(result.length,7);
    assert.equal(result[0].body,revised[0].body);
    assert.equal(result[0].answer,'저장한 실습 답변');
    assert.equal(result[1].answered,false);
    assert.equal(result[2].answered,false);
    assert.equal(result[5].answered,false);
    assert.equal(result[6].answered,false);
    assert.equal(L.filterQuestions(result,'unanswered').length,3);
    assert.equal(revised[0].answered,false);
  });
  check('CSV 한글·쉼표·따옴표·줄바꿈·BOM·수식 시작 문자',() => {
    const rows=[{id:'SYN_TEST',body:'한글, "인용"\n다음 줄'},{id:'SYN_FORMULA',body:'=1+1'},{id:'SYN_NUMBER',body:-2}];
    const csv=L.toCsv(rows,['id','body']);
    assert.equal(csv.charCodeAt(0),0xFEFF);
    const parsed=parseCsv(csv);
    assert.deepEqual(parsed,[['id','body'],['SYN_TEST','한글, "인용"\n다음 줄'],['SYN_FORMULA',"'=1+1"],['SYN_NUMBER','-2']]);
  });
  check('명부 필터 전체를 CSV 직렬화·참석90/불참150·게시글6',() => {
    for(const [status,count] of [['all',240],['attended',90],['absent',150]]) {
      const rows=L.filterLeaders(data.leaders,{status});
      const parsed=parseCsv(L.toCsv(rows,['leader_id','attended','attendance_hours','completion_status']));
      assert.equal(parsed.length-1,count);
    }
    assert.equal(parseCsv(L.toCsv(data.posts,['post_id','type','body','answered','answer'])).length-1,6);
  });
  if(args.length) {
    const candidate=loadHtml(path.resolve(args[1]));
    check('개인 수정본: 필터 버튼과 완성 동작 3→2→0',() => {
      assert.match(candidate.html,/<button[^>]+data-question-filter="unanswered"/);
      assert.equal(candidate.logic.filterQuestions(data.posts,'unanswered').length,3);
      testCompleteBehavior(candidate.logic);
    });
  }
  console.log('\n' + passed + '개 검사 통과. 코드·자료 계약 검증 완료.');
  console.log('미검증: 실제 브라우저 DOM 클릭, file:// localStorage, CSV 다운로드 수신, 화면 폭·200% 확대·RTL·스크린샷.');
  console.log('브라우저 확인은 05_기능확인_체크리스트.md에 별도 기록하세요.');
} catch(error) {
  console.error('\nFAIL ' + error.message);
  if(error.stack) console.error(error.stack);
  process.exitCode=1;
}
