#!/usr/bin/env node
/**
 * 가이드의 실제 classic script와 공개 순수 함수를 실행하는 계약 검사.
 * 실행: node 09_실습가이드/07_가이드기능_검증.mjs [--site-dir _site]
 * 브라우저 DOM 클릭·file:// 저장 정책·클립보드·다운로드·화면은 별도 관찰 대상.
 * 원본 자료를 수정하지 않고 Node 내장 모듈과 메모리 fixture만 사용한다.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, '..');
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--site-dir')) {
  console.error('사용법: node 09_실습가이드/07_가이드기능_검증.mjs [--site-dir _site]');
  process.exit(2);
}
const siteDirectory = args.length ? path.resolve(args[1]) : null;
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const normalized = value => JSON.parse(JSON.stringify(value));
const IDS = ['setup', 'analysis', 'design', 'development', 'operations', 'evaluation', 'finish'];
const LEGACY_COUNTS = {setup: 18, analysis: 7, design: 6, development: 7, operations: 8, evaluation: 7, finish: 6};
const COURSE_ID = 'SYN_COURSE_AI_LEADER_2026_01';
const OUTPUTS = {
  setup: '',
  analysis: '08_실습산출물/01_요구분석_내결과.md',
  design: '08_실습산출물/02_과정기획_내결과.md',
  development: '08_실습산출물/03_기능수정_내기록.md',
  operations: '08_실습산출물/04_운영일지_내결과.md',
  evaluation: '08_실습산출물/05_평가보고_내결과.md',
  finish: '08_실습산출물/06_적용계획_내결과.md'
};
const TEMPLATES = {
  analysis: '01_요구분석/05_요구분석_작성양식.md',
  design: '02_설계/06_한장기획안_작성양식.md',
  evaluation: '05_평가/04_결과보고_작성양식.md'
};
const CONFIGS = {
  local: {mode: 'local', resourceBase: '../', documentBase: null},
  web: {mode: 'web', resourceBase: 'materials/', documentBase: 'reading/'}
};
const ADDITIONAL_PUBLIC_INPUTS = new Set([
  '00_강의안내/07_Windows_환경설정.md',
  '00_강의안내/06_Clone후_단계별실습.md',
  '00_강의안내/08_선택설정과재현.md',
  '09_실습가이드/08_환경점검.py',
  '09_실습가이드/13_실습도우미.py',
  'AGENTS.md'
]);
let passed = 0;
function check(label, fn) {
  fn();
  passed += 1;
  console.log('PASS ' + label);
}
function text(value, name, allowEmpty = false) {
  assert.equal(typeof value, 'string', name + '은 문자열이어야 합니다.');
  if (!allowEmpty) assert.ok(value.trim(), name + '은 비어 있으면 안 됩니다.');
}
function loadScripts(folder) {
  const context = vm.createContext({window: {}, console});
  for (const filename of ['04_단계콘텐츠.js', '03_실습진행.js']) {
    new vm.Script(fs.readFileSync(path.join(folder, filename), 'utf8'), {filename}).runInContext(context, {timeout: 1500});
  }
  assert.ok(context.window.HRD_GUIDE, 'window.HRD_GUIDE가 필요합니다.');
  assert.ok(context.window.HRDGuideLogic, 'window.HRDGuideLogic이 필요합니다.');
  return {guide: normalized(context.window.HRD_GUIDE), logic: context.window.HRDGuideLogic};
}
function attributes(fragment) {
  return Object.fromEntries([...fragment.matchAll(/([\w:-]+)\s*=\s*(["'])([\s\S]*?)\2/g)].map(match => [match[1].toLowerCase(), match[3]]));
}
function publicSource(relative, allowlist) {
  assert.ok(allowlist.has(relative), '공개 목록에 없는 가이드 입력: ' + relative);
  assert.ok(/^(?:01_요구분석|02_설계|03_개발|04_운영|05_평가|06_공통자료)\//.test(relative) || ADDITIONAL_PUBLIC_INPUTS.has(relative), '학습 자료 범위 밖의 입력: ' + relative);
  const target = fs.realpathSync(path.join(root, relative));
  assert.ok(target.startsWith(fs.realpathSync(root) + path.sep), '저장소 밖의 입력: ' + relative);
  assert.ok(fs.statSync(target).isFile(), '입력 파일 없음: ' + relative);
}
function staticPage(html, app) {
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const external = scripts.filter(match => attributes(match[1]).src);
  assert.deepEqual(external.map(match => path.posix.basename(attributes(match[1]).src)), ['04_단계콘텐츠.js', '03_실습진행.js']);
  for (const script of scripts) {
    assert.notEqual((attributes(script[1]).type || '').toLowerCase(), 'module');
    if (!attributes(script[1]).src) new vm.Script(script[2], {filename: 'inline-config'});
  }
  assert.doesNotMatch(html + app, /\bfetch\s*\(|XMLHttpRequest|WebSocket|\bimport\s*\(/, '핵심 가이드는 네트워크 요청 없이 열려야 합니다.');
  for (const match of html.matchAll(/<(script|link|img|iframe)\b([^>]*)>/gi)) {
    const attrs = attributes(match[2]);
    const reference = attrs.src || attrs.href;
    if (reference) assert.doesNotMatch(reference, /^(?:[a-z][a-z\d+.-]*:|\/\/|\/)/i, '실행 자산은 로컬 상대 경로여야 합니다.');
  }
  const ids = [...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML id 중복');
  const staticIds = new Set(ids);
  const templateIds = new Set([...app.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)].map(match => match[1]));
  for (const match of app.matchAll(/\bsection\([^\n;]*,\s*["']([^"']+)["']\s*\)/g)) templateIds.add(match[1]);
  const references = [...app.matchAll(/\b(?:byId|getElementById)\(\s*["']([^"']+)["']\s*\)/g)].map(match => match[1]);
  assert.ok(references.length, '정적 DOM 연결점이 있어야 합니다.');
  for (const id of references) assert.ok(staticIds.has(id) || templateIds.has(id), '가이드 HTML/생성 템플릿에 없는 DOM 연결점: ' + id);
  assert.match(html, /<html\b[^>]*\blang=["']ko["']/i);
  assert.match(html, /name=["']viewport["']/i);
  assert.match(html, /<noscript\b/i);
  return {staticIds: ids.length, staticBindings: new Set(references).size};
}

try {
  const {guide, logic: L} = loadScripts(directory);
  const manifest = JSON.parse(read('09_실습가이드/06_공개자료_목록.json'));
  assert.equal(manifest.version, 1);
  assert.ok(Array.isArray(manifest.files));
  const allowlist = new Set(manifest.files.map(entry => entry.path));
  assert.equal(allowlist.size, manifest.files.length);
  const content = read('09_실습가이드/04_단계콘텐츠.js');
  const app = read('09_실습가이드/03_실습진행.js');
  const html = read('09_실습가이드/01_실습페이지.html');
  const allChecks = guide.steps.flatMap(step => step.checks.map(item => item.id));
  const allActionIds = guide.steps.flatMap(step => step.actions.map(action => action.id));
  const imageSources = JSON.parse(read('09_실습가이드/15_화면출처.json'));
  let pageCounts;

  check('7단계 순서·고유 ID·한 행동의 시작 화면/결과/복구·이관 위치 계약', () => {
    assert.equal(guide.version, 1);
    text(guide.title, 'title');
    text(guide.subtitle, 'subtitle');
    assert.deepEqual(guide.steps.map(step => step.id), IDS);
    assert.deepEqual(guide.steps.map(step => step.number), ['00', '01', '02', '03', '04', '05', '06']);
    assert.equal(new Set(allChecks).size, allChecks.length, '체크 ID는 단계 전체에서 고유해야 합니다.');
    assert.equal(new Set(allActionIds).size, allActionIds.length, '안정 행동 ID는 단계 전체에서 고유해야 합니다.');
    for (const step of guide.steps) {
      for (const field of ['title', 'duration', 'goal', 'context', 'prompt']) text(step[field], step.id + '.' + field);
      assert.ok(Array.isArray(step.inputs), step.id + ' inputs');
      assert.ok(Array.isArray(step.actions) && step.actions.length > 0, step.id + ' actions');
      assert.ok(Array.isArray(step.checks) && step.checks.length > 0, step.id + ' checks');
      assert.ok(Array.isArray(step.notes), step.id + ' notes');
      assert.deepEqual([...new Set(step.actions.map(action => action.legacyIndex))].sort((a, b) => a - b),
        Array.from({length: LEGACY_COUNTS[step.id]}, (_, index) => index), step.id + '의 기존 모든 행동 위치에 이관 대상이 필요합니다.');
      for (const input of step.inputs) {
        for (const field of ['label', 'path', 'description']) text(input[field], step.id + '.input.' + field);
        assert.ok(['input', 'template', 'answer', 'reference'].includes(input.role), '잘못된 입력 역할');
        publicSource(input.path, allowlist);
      }
      for (const action of step.actions) {
        assert.match(action.id, /^[a-z][a-z0-9_-]+$/, '안정 행동 ID는 숫자 순번 대신 이름으로 지정합니다.');
        assert.ok(!['__proto__', 'prototype', 'constructor'].includes(action.id), '예약어는 행동 ID로 사용할 수 없습니다.');
        assert.ok(Number.isInteger(action.legacyIndex) && action.legacyIndex >= 0 && action.legacyIndex < LEGACY_COUNTS[step.id]);
        for (const field of ['title', 'before', 'body', 'why', 'expected']) text(action[field], action.id + '.' + field);
        assert.ok(['windows', 'browser', 'editor', 'powershell', 'codex'].includes(action.surface), action.id + '의 입력 화면 유형');
        if (action.location !== undefined) text(action.location, step.id + '.action.location');
        if (['powershell', 'codex'].includes(action.surface)) {
          assert.ok(['standalone', 'command', 'ai', 'server'].includes(action.terminal), action.id + '에 사용할 터미널이 필요합니다.');
          text(action.location, action.id + '.location');
          if (action.surface === 'codex') assert.equal(action.terminal, 'ai', 'Codex 입력은 AI 대화 터미널에서 해야 합니다.');
          if (action.terminal === 'standalone') {
            assert.match(action.location, /Windows PowerShell/);
            assert.doesNotMatch(action.location, /VS\s*Code|AI 대화|명령 실행 터미널/);
          } else if (action.terminal === 'command') {
            assert.match(action.location, /명령 실행/);
            assert.doesNotMatch(action.location, /AI 대화/, '명령 실행 터미널을 AI 대화 탭으로 안내하면 안 됩니다.');
          } else if (action.terminal === 'ai') {
            assert.match(action.location, /AI 대화/);
            assert.doesNotMatch(action.location, /명령 실행 터미널/, 'AI 대화 터미널을 명령 실행 탭으로 안내하면 안 됩니다.');
          } else {
            assert.match(action.location, /가이드 서버/);
            assert.doesNotMatch(action.location, /AI 대화|명령 실행 터미널/, '가이드 서버는 전용 터미널에서 실행해야 합니다.');
          }
        }
        if (action.outputExample !== undefined) text(action.outputExample, action.id + '.outputExample');
        if (action.optional !== undefined) assert.equal(typeof action.optional, 'boolean');
        if (action.skipTo !== undefined) {
          assert.equal(action.optional, true, '건너뛰기 버튼을 제공하는 행동은 선택 행동이어야 합니다.');
          assert.ok(step.actions.some(candidate => candidate.id === action.skipTo), action.id + '의 건너뛰기 목적지가 없습니다: ' + action.skipTo);
          assert.notEqual(action.skipTo, action.id, '건너뛰기 대상은 현재 행동과 달라야 합니다.');
          text(action.skipLabel, action.id + '.skipLabel');
        } else assert.equal(action.skipLabel, undefined, '건너뛰기 라벨에는 목적지가 필요합니다.');
        assert.ok(Array.isArray(action.recovery) && action.recovery.length > 0, action.id + '의 복구 안내가 필요합니다.');
        for (const recovery of action.recovery) {
          text(recovery.symptom, action.id + '.recovery.symptom');
          text(recovery.instruction, action.id + '.recovery.instruction');
          if (recovery.target !== undefined) assert.ok(step.actions.some(candidate => candidate.id === recovery.target), action.id + '의 복구 이동 대상이 없습니다: ' + recovery.target);
        }
        if (action.visual !== undefined) {
          const visual = action.visual;
          assert.match(visual.path, /^12_설명용이미지\/[A-Za-z0-9가-힣_\-]+\.png$/);
          for (const field of ['alt', 'caption']) text(visual[field], 'visual.' + field);
          if (visual.next !== undefined) text(visual.next, 'visual.next');
          if (visual.steps !== undefined) {
            assert.ok(Array.isArray(visual.steps));
            visual.steps.forEach(instruction => text(instruction, 'visual.steps'));
          }
          const original = fs.readFileSync(path.join(directory, visual.path));
          assert.equal(original.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
          if (siteDirectory) assert.deepEqual(fs.readFileSync(path.join(siteDirectory, visual.path)), original);
        }
        assert.ok(Array.isArray(action.commands), 'commands는 빈 배열 또는 명령 배열입니다.');
        assert.ok(action.commands.length <= 1, action.id + '는 한 행동에 복사할 명령을 하나만 제공합니다.');
        for (const command of action.commands) {
          text(command.label, 'command.label');
          assert.ok(['powershell', 'text'].includes(command.language), 'Windows 실습 명령은 PowerShell 또는 복사용 텍스트여야 합니다.');
          text(command.code, 'command.code');
          assert.equal(action.surface, command.language === 'powershell' ? 'powershell' : 'codex', action.id + '의 명령과 입력 화면이 다릅니다.');
          if (action.terminal === 'ai') {
            assert.match(command.label, /AI 대화/, '명령 상자 라벨도 AI 대화 터미널을 가리켜야 합니다.');
            assert.doesNotMatch(command.label, /명령 실행/, 'AI 대화 터미널 명령에 다른 탭 이름을 붙이면 안 됩니다.');
          }
          if (command.language === 'powershell' && /^codex\.cmd(?:\s*$|\s+--sandbox\b)/i.test(command.code.trim())) {
            assert.equal(action.terminal, 'ai', action.id + '의 대화형 Codex 시작은 AI 대화 터미널에서 실행해야 합니다.');
          }
        }
      }
      for (const item of step.checks) {
        assert.match(item.id, /^[a-z][a-z0-9_-]+$/i);
        text(item.label, 'check.label');
      }
      for (const note of step.notes) text(note, 'note');
    }
  });

  check('생성 이미지 1개·공식 VS Code 참고 화면 2개·출처/PNG/hash/캡션 구분', () => {
    assert.equal(imageSources.version, 1);
    assert.ok(Array.isArray(imageSources.images));
    const sources = new Map(imageSources.images.map(item => [item.path, item]));
    assert.equal(sources.size, imageSources.images.length, '화면 출처 경로 중복');
    assert.equal(imageSources.images.filter(item => item.kind === 'generated').length, 1);
    assert.equal(imageSources.images.filter(item => item.kind === 'official-document').length, 2);
    assert.equal(imageSources.images.length, 3, '이번 가이드에는 검토된 세 이미지만 사용합니다.');
    const used = new Set();
    for (const action of guide.steps.flatMap(step => step.actions)) {
      if (!action.visual) continue;
      const visual = action.visual;
      const source = sources.get(visual.path);
      assert.ok(source, '출처 기록이 없는 이미지: ' + visual.path);
      used.add(visual.path);
      const bytes = fs.readFileSync(path.join(directory, visual.path));
      assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
      assert.equal(bytes.subarray(12, 16).toString(), 'IHDR');
      assert.ok(bytes.readUInt32BE(16) > 0 && bytes.readUInt32BE(20) > 0, 'PNG의 실제 크기가 필요합니다.');
      assert.equal(bytes.length, source.bytes, visual.path + '의 파일 크기');
      assert.match(source.sha256, /^[a-f0-9]{64}$/);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), source.sha256, visual.path + '의 실제 SHA-256');
      for (const field of ['caption', 'limitation', 'checkedOn']) text(source[field], 'image source.' + field);
      assert.match(source.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
      if (source.kind === 'generated') {
        assert.equal(source.sourceUrl, null);
        assert.equal(source.imageUrl, null);
        assert.match(visual.caption, /설명용 재현 화면/);
        assert.match(visual.caption, /생성/);
        assert.match(visual.caption, /실제 Windows 캡처가 아닙니다/);
      } else {
        for (const reference of [source.sourceUrl, source.imageUrl, visual.sourceUrl]) {
          const url = new URL(reference);
          assert.equal(url.protocol, 'https:');
          assert.equal(url.hostname, 'code.visualstudio.com', '공식 VS Code 문서의 원본 주소여야 합니다.');
        }
        const captionSource = new URL(visual.sourceUrl);
        const registrySource = new URL(source.sourceUrl);
        assert.equal(captionSource.origin + captionSource.pathname, registrySource.origin + registrySource.pathname, '화면에 연결한 공식 출처가 기록과 다릅니다.');
        assert.match(visual.caption, /공식 문서/);
        assert.match(visual.caption, /직접 캡처가 아닙니다/);
        assert.doesNotMatch(visual.caption, /AI 생성|설명용 재현 화면/);
      }
    }
    assert.deepEqual([...used].sort(), [...sources.keys()].sort(), '화면 출처 기록과 실제 사용 이미지가 같아야 합니다.');
    assert.ok(![...used].some(relative => /Python_공식설치/.test(relative)), 'Python 3.8 참고 이미지를 3.11.9 설치 안내에 사용하면 안 됩니다.');
  });

  check('240/90/150·74/16·96/6/144와 기존 가상 JS 자료 일치', () => {
    assert.equal(guide.course.id, COURSE_ID);
    assert.deepEqual(Object.fromEntries(['population', 'attended', 'absent', 'completed', 'partial', 'invited', 'noShow', 'notInvited'].map(key => [key, guide.course[key]])),
      {population: 240, attended: 90, absent: 150, completed: 74, partial: 16, invited: 96, noShow: 6, notInvited: 144});
    const context = vm.createContext({window: {}});
    new vm.Script(read('03_개발/06_실습화면_데이터.js')).runInContext(context, {timeout: 1500});
    const data = normalized(context.window.HRD_DATA);
    assert.equal(data.course.course_id, guide.course.id);
    const leaders = data.leaders;
    assert.equal(leaders.length, guide.course.population);
    assert.equal(leaders.filter(row => row.attended === 1).length, guide.course.attended);
    assert.equal(leaders.filter(row => row.attended === 0).length, guide.course.absent);
    assert.equal(leaders.filter(row => row.completion_status === 'completed').length, guide.course.completed);
    assert.equal(leaders.filter(row => row.attended === 1 && row.completion_status !== 'completed').length, guide.course.partial);
    assert.equal(leaders.filter(row => row.invited_to_course === 1).length, guide.course.invited);
    assert.equal(leaders.filter(row => row.invited_to_course === 1 && row.attended === 0).length, guide.course.noShow);
    assert.equal(leaders.filter(row => row.invited_to_course === 0).length, guide.course.notInvited);
  });

  check('실제 180분 진행과 사전 준비·가상 12시간 과정 구분', () => {
    assert.match(guide.steps[0].duration, /사전|수업\s*전/);
    const minutes = guide.steps.slice(1).map(step => Number(step.duration.match(/^(\d+)분/)?.[1]));
    assert.deepEqual(minutes, [25, 20, 35, 20, 45, 15]);
    assert.equal(minutes.reduce((sum, value) => sum + value, 0) + 10 + 10, 180);
    const setupText = JSON.stringify(guide.steps[0]);
    assert.match(setupText, /도입\s*10/);
    assert.match(setupText, /휴식\s*10/);
    assert.match(setupText, /12시간/);
  });

  check('각 단계 08 산출물·기존 원본 양식·빈 시작 양식', () => {
    for (const step of guide.steps) {
      assert.equal(step.output.path, OUTPUTS[step.id], step.id + ' 산출물');
      text(step.output.templatePath, 'output.templatePath', true);
      text(step.output.starter, 'output.starter', step.id === 'setup');
      if (step.id === 'setup') {
        assert.equal(step.output.templatePath, '');
        assert.equal(step.output.starter, '');
      } else {
        assert.match(step.output.starter, /^#\s/m);
        if (TEMPLATES[step.id]) assert.equal(step.output.templatePath, TEMPLATES[step.id]);
        if (step.output.templatePath) publicSource(step.output.templatePath, allowlist);
      }
    }
    const designText = JSON.stringify(guide.steps.find(step => step.id === 'design'));
    assert.ok(designText.includes(OUTPUTS.analysis), '설계가 앞 단계의 내 요구분석 결과를 사용해야 합니다.');
    const finishText = JSON.stringify(guide.steps.at(-1));
    assert.ok(finishText.includes('08_실습산출물'));
    for (const id of ['analysis', 'design', 'development', 'operations', 'evaluation']) {
      assert.ok(finishText.includes(path.posix.basename(OUTPUTS[id])), '마무리에서 확인할 산출물 누락: ' + OUTPUTS[id]);
    }
  });

  check('저장소 공개 범위·clone→cd→개인 브랜치·개인 수정본 경로', () => {
    assert.equal(typeof guide.repository.private, 'boolean');
    const repository = new URL(guide.repository.url);
    assert.equal(repository.origin, 'https://github.com');
    assert.match(repository.pathname, /^\/01chungee10\/[A-Za-z0-9_.-]+$/);
    assert.equal(repository.username + repository.password + repository.search + repository.hash, '');
    assert.equal(guide.repository.cloneUrl, guide.repository.url + '.git');
    const repositoryAnchor = [...html.matchAll(/<a\b([^>]*)>/gi)].map(match => attributes(match[1])).find(attrs => attrs.id === 'repository-link');
    assert.equal(repositoryAnchor?.href, guide.repository.url, '정적 저장소 링크와 가이드 메타데이터가 같아야 합니다.');
    const setup = guide.steps[0];
    const setupText = JSON.stringify(setup);
    if (guide.repository.publicationStatus === 'awaiting-history-cleanup') {
      assert.equal(guide.repository.private, true, '이력 정리 대기 중에는 현재 공개 여부를 true로 기록해야 합니다.');
      assert.equal(guide.repository.targetVisibility, 'public');
      assert.ok(/공개\s*(?:준비|예정)/.test(setupText), '현재 상태는 공개 준비 중 또는 공개 예정으로 안내해야 합니다.');
      assert.doesNotMatch(setupText, /초대받은 GitHub|참여자별 접근 권한|초대 수락/, '공개 준비 안내를 이전 비공개 초대 방식으로 설명하면 안 됩니다.');
    } else if (guide.repository.private) {
      assert.match(setupText, /비공개|private/i);
      assert.match(setupText, /권한|접근/);
    } else {
      assert.match(setupText, /공개|교육용/);
    }
    assert.match(setupText, /Repository not found/i);
    const commands = setup.actions.flatMap(action => action.commands);
    for (const language of ['powershell']) {
      const sequence = commands.filter(command => command.language === language).map(command => command.code).join('\n');
      const clone = sequence.match(/git(?:\.exe)?\s+clone(?:\s+--)?\s+["']?(https:\/\/github\.com\/01chungee10\/[\w.-]+\.git)["']?(?:[ \t]+(\$[A-Za-z][\w]*|["']?HRDLecture["']?))?[ \t]*$/m);
      const enter = sequence.match(/(?:cd|Set-Location(?:\s+-LiteralPath)?)\s+(\$[A-Za-z][\w]*|["']?HRDLecture["']?)/);
      const branch = sequence.match(/git(?:\.exe)?\s+switch -c\s+["']?practice\/my-hrd["']?/);
      assert.ok(clone && enter && branch, language + '의 clone→cd→branch 명령이 필요합니다.');
      assert.equal(clone[1], guide.repository.cloneUrl, '안내한 저장소를 실제로 Clone해야 합니다.');
      assert.ok(clone.index < enter.index && enter.index < branch.index, language + '의 clone→cd→branch 순서 오류');
      const destination = (clone[2] || path.posix.basename(repository.pathname)).replace(/["']/g, '');
      assert.equal(enter[1].replace(/["']/g, ''), destination, 'Clone한 목적 폴더와 실제 이동 폴더가 같아야 합니다.');
      if (destination.startsWith('$')) {
        const variable = destination.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        assert.ok(new RegExp(variable + '\\s*=\\s*Join-Path[^\\n]+["\']HRDLecture["\']').test(sequence.slice(0, clone.index)), 'Clone 목적 변수는 HRDLecture 폴더로 설정되어야 합니다.');
      } else assert.equal(destination, 'HRDLecture');
    }
    assert.ok(setupText.includes('09_실습가이드/01_실습페이지.html'), '복제 후 열 가이드 경로가 필요합니다.');
    assert.doesNotMatch(content + app + html, /(?:github_pat_|ghp_|gho_|ghu_|ghs_)[a-zA-Z0-9_]{10,}/);
    const developmentStep = guide.steps.find(step => step.id === 'development');
    const development = JSON.stringify(developmentStep);
    assert.match(development, /03_개발\/02_기본화면_내수정\.html/);
    assert.match(development, /--candidate[^\n]*03_개발\/02_기본화면_내수정\.html/);
    assert.match(development, /03_개발\/06_실습화면_데이터\.js/);
    const developmentCommands = developmentStep.actions.flatMap(action => action.commands).map(command => command.code);
    assert.ok(developmentCommands.some(code => /^py -3\.11 ["']09_실습가이드\/13_실습도우미\.py["'] prepare-development$/.test(code.trim())), '개인 수정본을 보존하는 실습 도우미 복사 명령이 필요합니다.');
    assert.match(development, /03_개발\/02_기본화면\.html/);
    assert.match(development, /같은 폴더/);
    assert.match(development, /기존[^\n]*보존|이미[^\n]*덮어쓰지|있으면[^\n]*보존/, '재실행해도 기존 개인 사본을 보존함을 안내해야 합니다.');
    publicSource('09_실습가이드/13_실습도우미.py', allowlist);
    // 도우미의 실제 사본 생성·재실행 보존 동작은 14_실습도우미_검증.py에서 검사합니다.
    assert.ok(developmentCommands.some(code => /node(?:\.exe)?\s+["']?03_개발\/07_기능검증\.mjs["']?\s+--candidate\s+["']?(?:\.\/)?03_개발\/02_기본화면_내수정\.html/.test(code)), '실제 개인 수정본을 지정한 기능 검증 명령이 필요합니다.');
  });

  check('Windows 필수 준비·고정 도구 버전·준비 중/공개 상태 안내', () => {
    const setup = guide.steps[0];
    const setupText = JSON.stringify(setup);
    assert.match(setupText, /PowerShell/);
    assert.match(setupText, /Python/i);
    assert.match(setupText, /3\.11\.9/);
    assert.match(setupText, /Node(?:\.js)?/i);
    assert.match(setupText, /26\.13\.1/);
    assert.match(setupText, /Codex/i);
    assert.match(setupText, /0\.166\.0/);
    assert.match(setupText, /VS\s*Code|Visual Studio Code/i);
    assert.match(setupText, /필수/);
    assert.ok(setup.inputs.some(input => input.path === '00_강의안내/07_Windows_환경설정.md'));
    assert.ok(setupText.includes('09_실습가이드/08_환경점검.py'));
    assert.ok(setup.actions.every(action => action.commands.every(command => command.language === 'powershell' || command.language === 'text')));
    const pending = normalized(L.repositoryNotice({private: true, targetVisibility: 'public', publicationStatus: 'awaiting-history-cleanup'}));
    assert.equal(pending.label, '공개 준비 중');
    assert.match(pending.body, /공유받은 저장소 주소/);
    assert.doesNotMatch(pending.body, /초대/);
    const published = normalized(L.repositoryNotice({private: false, targetVisibility: 'public'}));
    assert.equal(published.label, '공개 학습 저장소');
    assert.doesNotMatch(published.body, /공개 준비|초대/);
    assert.notEqual(L.repositoryNotice({private: true}).label, published.label, '실제 private 상태를 공개 완료처럼 표시하면 안 됩니다.');
  });

  check('단계별 실제 자료/개인 결과 읽기·다운로드 CSV 도우미 명령 연결', () => {
    const prefix = 'py -3.11 "09_실습가이드/13_실습도우미.py" ';
    for (const step of guide.steps.slice(1)) {
      const commands = step.actions.flatMap(action => action.commands).filter(command => command.language === 'powershell').map(command => command.code.trim());
      assert.ok(commands.includes(prefix + 'result ' + step.id), step.id + '에서 실제 개인 결과 파일을 읽는 명령이 필요합니다.');
      if (step.id !== 'development') assert.ok(commands.includes(prefix + 'inspect ' + step.id), step.id + '에서 실제 단계 자료를 읽는 명령이 필요합니다.');
    }
    const operations = guide.steps.find(step => step.id === 'operations');
    const csvCommand = prefix + 'csv (Read-Host "CSV file path")';
    const positions = ['operations-ask-csv-path', 'operations-copy-csv-path', 'operations-paste-csv-path'].map(id => {
      const index = operations.actions.findIndex(action => action.id === id);
      assert.ok(index >= 0, '실제 CSV 경로 확인 행동이 없습니다: ' + id);
      return index;
    });
    const [ask, copy, paste] = positions;
    assert.ok(ask < copy && copy < paste, 'Read-Host 명령 실행 → 실제 경로 복사 → 붙여넣기 순서로 클립보드를 보존해야 합니다.');
    assert.ok(operations.actions[ask].commands.some(command => command.code.trim() === csvCommand), '먼저 실행할 카드에 실제 CSV 경로를 입력받는 도우미 명령이 필요합니다.');
    for (const action of operations.actions.slice(copy + 1, paste)) {
      assert.equal(action.commands.length, 0, action.id + ': CSV 경로 복사 뒤에는 다른 명령을 복사해 경로를 덮으면 안 됩니다.');
    }
  });

  check('file:// classic script·로컬 자산·정적 HTML 연결점', () => {
    pageCounts = staticPage(html, app);
    const css = read('09_실습가이드/02_화면.css');
    assert.doesNotMatch(css, /@import\b|url\(\s*["']?(?:https?:|\/\/)/i);
    assert.match(html, /HRD_SITE_CONFIG/);
    for (const match of html.matchAll(/<(script|link)\b([^>]*)>/gi)) {
      const attrs = attributes(match[2]);
      const reference = attrs.src || attrs.href;
      if (reference) assert.ok(fs.existsSync(path.resolve(directory, reference)), '없는 로컬 자산: ' + reference);
    }
  });

  check('경로 검증·한글 URL 인코딩·local/web 읽기/소스/다운로드 분리', () => {
    const relative = '01_요구분석/05_요구분석_작성양식.md';
    assert.equal(L.isSafeRepoPath(relative), true);
    const encoded = relative.split('/').map(encodeURIComponent).join('/');
    assert.equal(L.encodeRepoPath(relative), encoded);
    for (const unsafe of ['', '../07_제작관리/01_의뢰교류.md', '/etc/passwd', '01_요구분석/../07_제작관리/x', '01_요구분석/./x', '01_요구분석\\x', 'https://example.com/x', 'javascript:alert(1)', '01_요구분석/%2e%2e/x', '01_요구분석/x?query', '01_요구분석/x#fragment']) {
      assert.equal(L.isSafeRepoPath(unsafe), false, unsafe);
      assert.throws(() => L.encodeRepoPath(unsafe), {name: 'TypeError'});
    }
    assert.deepEqual(normalized(L.normalizeConfig(CONFIGS.local)), CONFIGS.local);
    assert.deepEqual(normalized(L.normalizeConfig(CONFIGS.web)), CONFIGS.web);
    assert.equal(L.resourceHref(relative, CONFIGS.local), '../' + encoded);
    assert.equal(L.resourceHref(relative, CONFIGS.web), 'reading/' + encoded + '.html');
    assert.equal(L.resourceHref(relative, CONFIGS.web, 'download'), 'materials/' + encoded);
    assert.equal(L.resourceHref(relative, CONFIGS.web, 'source'), 'reading/' + encoded + '.html');
    const csv = '04_운영/01_전체리더_참석현황.csv';
    assert.equal(L.resourceHref(csv, CONFIGS.web), 'materials/' + csv.split('/').map(encodeURIComponent).join('/'));
    const codePaths = ['09_실습가이드/08_환경점검.py', '09_실습가이드/13_실습도우미.py', '01_요구분석/환경확인.ps1', '03_개발/06_실습화면_데이터.js', '03_개발/07_기능검증.mjs', '05_평가/03_PSM_DID_분석.R', '06_공통자료/04_생성기록.json', '03_개발/02_기본화면.html'];
    for (const codePath of codePaths) {
      const encodedCode = codePath.split('/').map(encodeURIComponent).join('/');
      assert.equal(L.sourceFile(codePath), true, codePath);
      assert.equal(L.resourceHref(codePath, CONFIGS.local, 'source'), '../' + encodedCode);
      assert.equal(L.sourceOpenCommand(codePath), 'code.cmd "' + codePath + '"', '로컬 소스는 VS Code에서 여는 복사 명령을 제공해야 합니다.');
      assert.equal(L.resourceHref(codePath, CONFIGS.web, 'source'), 'reading/' + encodedCode + '.html');
      assert.equal(L.resourceHref(codePath, CONFIGS.web, 'download'), 'materials/' + encodedCode);
      assert.equal(L.resourceHref(codePath, CONFIGS.web, 'read'), /\.html$/i.test(codePath) ? 'materials/' + encodedCode : 'reading/' + encodedCode + '.html');
    }
    assert.equal(L.sourceFile(csv), false);
    assert.equal(L.sourceFile(relative), false);
    assert.equal(L.sourceOpenCommand('03_개발/값$와`인용".html'), 'code.cmd "03_개발/값`$와``인용`".html"');
    assert.throws(() => L.sourceOpenCommand('../outside.html'), {name: 'TypeError'});
    for (const bad of [null, {}, {mode: 'bogus'}, {mode: 'web', resourceBase: 'https://example.com/', documentBase: '../../'}]) {
      const config = normalized(L.normalizeConfig(bad));
      assert.ok(['local', 'web'].includes(config.mode));
      assert.deepEqual(config, CONFIGS[config.mode], '설정은 두 지원 모드의 로컬 경로를 사용해야 합니다.');
    }
  });

  check('새 시작·잘못된 JSON/버전/다른 과정 저장자료 안전 복구', () => {
    const initial = normalized(L.createState(guide));
    assert.deepEqual(initial, {version: 3, courseId: COURSE_ID, currentStep: 'setup', actionIds: {}, checks: {}, notes: {}});
    assert.equal(L.storageKeyFor(guide), 'hrd-guide-v3:' + COURSE_ID);
    assert.doesNotMatch(app, /localStorage\s*\.\s*(?:clear|removeItem)\s*\(/, 'v1을 포함한 기존 저장공간을 지우면 안 됩니다.');
    for (const raw of [undefined, null, '', '{broken', 'null', '[]', '42', '"text"', JSON.stringify({...initial, version: 999, checks: {[allChecks[0]]: true}}), JSON.stringify({...initial, courseId: 'OTHER_COURSE', checks: {[allChecks[0]]: true}})]) {
      assert.deepEqual(normalized(L.parseState(raw, guide)), initial);
    }
    const fixture = JSON.parse(JSON.stringify({...initial, currentStep: 'REMOVED_STEP', checks: {[allChecks[0]]: true, [allChecks[1]]: 'true', UNKNOWN: true}, notes: {analysis: '내 메모', design: 123, REMOVED_STEP: '삭제된 단계'}}));
    Object.defineProperty(fixture.checks, '__proto__', {value: {polluted: true}, enumerable: true});
    const restored = normalized(L.normalizeState(fixture, guide));
    assert.equal(restored.currentStep, 'setup');
    assert.deepEqual(restored.checks, {[allChecks[0]]: true});
    assert.deepEqual(restored.notes, {analysis: '내 메모'});
    assert.equal({}.polluted, undefined);
    assert.equal(fixture.currentStep, 'REMOVED_STEP', '복원은 입력 객체를 변경하면 안 됩니다.');
  });

  check('v1/v2의 모든 59개 위치→첫 분할 행동 이관·메모/자가점검 보존', () => {
    const notes = Object.fromEntries(guide.steps.map(step => [step.id, step.id + '의 이전 메모\n직접 읽고 확인한 내용']));
    const checks = Object.fromEntries(guide.steps.map(step => [step.checks[0].id, true]));
    for (const version of [1, 2]) {
      const base = {version, courseId: COURSE_ID, currentStep: 'design', notes, checks};
      const noPosition = normalized(L.parseState(JSON.stringify(base), guide));
      assert.equal(noPosition.version, 3);
      assert.equal(noPosition.currentStep, 'design');
      assert.deepEqual(noPosition.notes, notes, '행동 위치가 없던 v1 메모도 이관해야 합니다.');
      assert.deepEqual(noPosition.checks, checks);
      assert.deepEqual(noPosition.actionIds, {});
      let visited = 0;
      for (const step of guide.steps) {
        for (let legacyIndex = 0; legacyIndex < LEGACY_COUNTS[step.id]; legacyIndex += 1) {
          const old = {...base, currentStep: step.id, actionIndices: {[step.id]: legacyIndex}};
          const before = JSON.stringify(old);
          const migrated = normalized(L.parseState(before, guide));
          const firstSplitIndex = step.actions.findIndex(action => action.legacyIndex === legacyIndex);
          assert.ok(firstSplitIndex >= 0, step.id + '의 이관 행동 없음: ' + legacyIndex);
          assert.equal(migrated.version, 3);
          assert.equal(migrated.currentStep, step.id);
          assert.deepEqual(migrated.actionIds, {[step.id]: step.actions[firstSplitIndex].id}, 'v' + version + ' ' + step.id + ' 기존 ' + legacyIndex + '번째 위치는 첫 분할 행동이어야 합니다.');
          assert.equal(L.getActionIndex(migrated, step.id, guide), firstSplitIndex);
          assert.deepEqual(migrated.notes, notes);
          assert.deepEqual(migrated.checks, checks);
          assert.equal(JSON.stringify(old), before, '이관 과정이 이전 저장 객체를 변경하면 안 됩니다.');
          assert.ok(!Object.hasOwn(migrated, 'actionIndices'));
          assert.deepEqual(normalized(L.parseState(JSON.stringify(migrated), guide)), migrated);
          visited += 1;
        }
      }
      assert.equal(visited, 59, '모든 이전 단계·행동 위치를 검사해야 합니다.');
      const damaged = {...base, actionIndices: {setup: 999999, analysis: -4, design: '2', development: 1.5, REMOVED_STEP: 9}};
      Object.defineProperty(damaged.actionIndices, '__proto__', {value: {polluted: true}, enumerable: true});
      const restored = normalized(L.normalizeState(damaged, guide));
      assert.deepEqual(restored.actionIds, {
        setup: guide.steps[0].actions.find(action => action.legacyIndex === LEGACY_COUNTS.setup - 1).id,
        analysis: guide.steps[1].actions.find(action => action.legacyIndex === 0).id
      }, '기존 범위 밖 정수는 마지막/첫 그룹으로 보정하고 비정수는 제외해야 합니다.');
      assert.deepEqual(restored.notes, notes);
      assert.deepEqual(restored.checks, checks);
      assert.equal({}.polluted, undefined);
    }
  });

  check('v3 안정 ID·행동 삽입/순서 변경 후 복원·삭제/잘못된 ID 안전 복구', () => {
    let state = L.createState(guide);
    state = L.withNote(state, 'analysis', '위치가 바뀌어도 남는 메모', guide);
    state = L.withCheck(state, allChecks[0], true, guide);
    for (const step of guide.steps) state = L.withActionIndex(state, step.id, Math.floor(step.actions.length / 2), guide);
    const before = JSON.stringify(state);
    const changedGuide = normalized(guide);
    for (const step of changedGuide.steps) {
      step.actions.unshift({...step.actions[0], id: step.id + '-inserted-fixture'});
      step.actions.reverse();
    }
    const restored = normalized(L.parseState(before, changedGuide));
    assert.deepEqual(restored.actionIds, normalized(state.actionIds), '행동 추가와 순서 변경은 저장된 ID를 바꾸면 안 됩니다.');
    assert.deepEqual(restored.notes, normalized(state.notes));
    assert.deepEqual(restored.checks, normalized(state.checks));
    for (const step of changedGuide.steps) {
      const expected = step.actions.findIndex(action => action.id === state.actionIds[step.id]);
      assert.equal(L.getActionIndex(restored, step.id, changedGuide), expected, '이전 숫자 순번이 아니라 같은 행동 ID를 복원해야 합니다.');
    }
    assert.equal(JSON.stringify(state), before);
    const removedGuide = normalized(guide);
    removedGuide.steps[1].actions = removedGuide.steps[1].actions.filter(action => action.id !== state.actionIds.analysis);
    const removed = normalized(L.parseState(before, removedGuide));
    assert.ok(!Object.hasOwn(removed.actionIds, 'analysis'));
    assert.equal(L.getActionIndex(removed, 'analysis', removedGuide), 0, '삭제된 행동 ID는 첫 행동으로 복구해야 합니다.');
    assert.deepEqual(removed.notes, normalized(state.notes));
    assert.deepEqual(removed.checks, normalized(state.checks));
    for (const invalid of ['REMOVED_ACTION', guide.steps[1].actions[0].id, '__proto__', 'constructor', '', 0, null, true, {}, []]) {
      const damaged = {...state, actionIds: {setup: invalid, REMOVED_STEP: 'unknown'}};
      Object.defineProperty(damaged.actionIds, '__proto__', {value: {polluted: true}, enumerable: true});
      const safe = normalized(L.normalizeState(damaged, guide));
      assert.deepEqual(safe.actionIds, {}, '잘못된 행동 ID나 다른 단계의 ID는 복원하면 안 됩니다.');
      assert.equal(L.getActionIndex(safe, 'setup', guide), 0);
      assert.deepEqual(safe.notes, normalized(state.notes));
      assert.deepEqual(safe.checks, normalized(state.checks));
      assert.equal({}.polluted, undefined);
    }
    const inherited = {...state, actionIds: Object.create({setup: guide.steps[0].actions[1].id})};
    assert.deepEqual(normalized(L.normalizeState(inherited, guide).actionIds), {}, '상속된 위치 값은 사용자 기록이 아닙니다.');
  });

  check('첫 실행·이전/다음 경계·단계별 위치 복원·자가점검 독립성', () => {
    const initial = L.createState(guide);
    for (const step of guide.steps) assert.equal(L.getActionIndex(initial, step.id, guide), 0, step.id + '는 첫 실행에서 시작해야 합니다.');
    let state = initial;
    const savedNote = '실제 실행 결과\n한글 파일명과 따옴표: "요구분석"\n다음에 확인할 내용: 아직 미확인';
    state = L.withNote(state, 'analysis', savedNote, guide);
    state = L.withCheck(state, guide.steps[1].checks[0].id, true, guide);
    const before = normalized(L.summarizeProgress(state, guide));
    for (const step of guide.steps) {
      state = L.withStep(state, step.id, guide);
      for (const action of step.actions.filter(item => item.skipTo)) {
        const destination = step.actions.findIndex(item => item.id === action.skipTo);
        const skipped = L.withActionIndex(state, step.id, destination, guide);
        assert.equal(L.getActionIndex(skipped, step.id, guide), destination, '건너뛰기는 지정한 행동으로 이동해야 합니다.');
        assert.deepEqual(normalized(skipped.checks), normalized(state.checks), '선택 행동 건너뛰기는 자기점검을 자동으로 완료하면 안 됩니다.');
        assert.deepEqual(normalized(skipped.notes), normalized(state.notes), '선택 행동 건너뛰기는 작성 메모를 바꾸면 안 됩니다.');
      }
      for (let index = 1; index < step.actions.length; index += 1) {
        state = L.moveAction(state, step.id, 1, guide);
        assert.equal(L.getActionIndex(state, step.id, guide), index, step.id + '의 실행을 빠짐없이 차례대로 방문해야 합니다.');
      }
      state = L.moveAction(state, step.id, 1, guide);
      assert.equal(L.getActionIndex(state, step.id, guide), step.actions.length - 1, '마지막 실행 뒤로 넘어가면 안 됩니다.');
      assert.equal(state.currentStep, step.id, '마지막 실행 이동이 다음 단계로 자동 전환되면 안 됩니다.');
    }
    for (const step of guide.steps) {
      state = L.withStep(state, step.id, guide);
      assert.equal(L.getActionIndex(state, step.id, guide), step.actions.length - 1, '단계를 오가도 실행 위치가 남아야 합니다.');
    }
    assert.deepEqual(normalized(L.summarizeProgress(state, guide)), before, '안내 이동이 실행 성공이나 자기점검으로 집계되면 안 됩니다.');
    assert.equal(L.getNote(state, guide.steps[1]), savedNote);
    assert.deepEqual(normalized(L.parseState(JSON.stringify(state), guide)), normalized(state));
    const setup = guide.steps[0];
    const lastState = state;
    state = L.withActionIndex(state, setup.id, -100, guide);
    assert.equal(L.getActionIndex(state, setup.id, guide), 0);
    state = L.moveAction(state, setup.id, -1, guide);
    assert.equal(L.getActionIndex(state, setup.id, guide), 0, '첫 실행 이전으로 넘어가면 안 됩니다.');
    assert.equal(L.getActionIndex(lastState, setup.id, guide), setup.actions.length - 1, '실행 이동은 입력 상태를 변경하면 안 됩니다.');
    assert.equal(L.getActionIndex(initial, setup.id, guide), 0);
    for (const index of [NaN, Infinity, 1.5, '2', null, undefined]) assert.deepEqual(normalized(L.withActionIndex(state, setup.id, index, guide)), normalized(state));
    assert.deepEqual(normalized(L.withActionIndex(state, 'REMOVED_STEP', 2, guide)), normalized(state));
    assert.deepEqual(normalized(L.moveAction(state, setup.id, '1', guide)), normalized(state));
    assert.deepEqual(normalized(L.withStep(state, 'evaluation', guide).checks), normalized(state.checks), '체크가 없더라도 자료 검토용 단계 이동을 막으면 안 됩니다.');
    const noActions = {...guide, steps: [{...setup, actions: []}]};
    assert.equal(L.getActionIndex(L.withActionIndex(L.createState(noActions), setup.id, 9, noActions), setup.id, noActions), 0);
  });

  check('실행 안의 동일 프롬프트 중복 제거·한글 원문 보존', () => {
    const prompt = '이 자료로 요구분석을 도와주세요.\n파일: "01_요구분석/한글자료.md"\n확인된 사실과 가정을 구분하세요.';
    const fixture = {prompt, actions: [{commands: [{label: 'VS Code · Codex 채팅', language: 'text', code: prompt}]}]};
    assert.equal(L.promptIsAction(fixture), true);
    assert.equal(L.promptIsAction({prompt, actions: [{commands: [{code: prompt + '\n다른 요청'}]}]}), false);
    assert.equal(L.promptIsAction({prompt: '', actions: []}), false);
    assert.equal(L.promptIsAction(null), false);
    assert.equal(fixture.actions[0].commands[0].code, prompt, '중복 판단 중 복사할 원문을 수정하면 안 됩니다.');
    for (const step of guide.steps.slice(1)) assert.equal(L.promptIsAction(step), true, step.id + '의 AI 요청은 실행 순서 안에서 복사할 수 있어야 합니다.');
  });

  check('단계별 체크·해제·100%·체크 없는 단계 처리', () => {
    const initial = L.createState(guide);
    let state = initial;
    assert.deepEqual(normalized(L.summarizeProgress(state, guide)), {
      checked: 0, total: allChecks.length, percent: 0, completedSteps: 0, totalSteps: guide.steps.length,
      byStep: Object.fromEntries(guide.steps.map(step => [step.id, {checked: 0, total: step.checks.length, complete: false}]))
    });
    const first = guide.steps[0];
    for (const item of first.checks) state = L.withCheck(state, item.id, true, guide);
    let progress = normalized(L.summarizeProgress(state, guide));
    assert.equal(progress.byStep.setup.complete, true);
    assert.equal(progress.completedSteps, 1);
    assert.equal(progress.checked, first.checks.length);
    for (const id of allChecks) state = L.withCheck(state, id, true, guide);
    progress = normalized(L.summarizeProgress(state, guide));
    assert.equal(progress.checked, allChecks.length);
    assert.equal(progress.percent, 100);
    assert.equal(progress.completedSteps, 7);
    const unchecked = L.withCheck(state, first.checks[0].id, false, guide);
    assert.equal(L.summarizeProgress(unchecked, guide).checked, allChecks.length - 1);
    assert.equal(L.summarizeProgress(unchecked, guide).completedSteps, 6);
    assert.equal(L.summarizeProgress(initial, guide).checked, 0, '체크 함수가 입력 상태를 변경하면 안 됩니다.');
    assert.deepEqual(normalized(L.withCheck(state, 'UNKNOWN', true, guide)), normalized(state));
    const empty = {...guide, steps: [{...guide.steps[0], checks: []}]};
    const emptyProgress = L.summarizeProgress(L.createState(empty), empty);
    assert.equal(emptyProgress.total, 0);
    assert.equal(emptyProgress.percent, 0);
    assert.equal(emptyProgress.completedSteps, 0, '체크가 없는 단계가 자동 완료되면 안 됩니다.');
  });

  check('단계 전환·한글 메모·직렬화 왕복·알 수 없는 입력 제외', () => {
    const initial = L.createState(guide);
    const analysis = guide.steps.find(step => step.id === 'analysis');
    const design = guide.steps.find(step => step.id === 'design');
    const note = '분석 근거\n- 요청 ID: SYN_REQ_01\n- 다음에 확인할 것: <조건> & "기간"';
    let state = L.withStep(initial, 'analysis', guide);
    state = L.withNote(state, 'analysis', note, guide);
    state = L.withCheck(state, guide.steps[1].checks[0].id, true, guide);
    assert.equal(state.currentStep, 'analysis');
    assert.equal(L.getNote(state, analysis), note);
    assert.equal(L.getNote(state, design), design.output.starter, '미작성 단계에는 빈 시작 양식이 보여야 합니다.');
    assert.equal(L.getNote(initial, analysis), analysis.output.starter, '메모 함수가 입력 상태를 변경하면 안 됩니다.');
    assert.deepEqual(normalized(L.parseState(JSON.stringify(state), guide)), normalized(state));
    assert.deepEqual(normalized(L.withStep(state, 'REMOVED_STEP', guide)), normalized(state));
    assert.deepEqual(normalized(L.withNote(state, 'REMOVED_STEP', '남기지 않음', guide)), normalized(state));
    const cleared = L.withNote(state, 'analysis', '', guide);
    assert.equal(L.getNote(cleared, analysis), '', '사용자가 지운 메모에 시작 양식을 다시 넣으면 안 됩니다.');
    assert.equal(L.getNote(state, analysis), note);
  });

  check('7단계 hash 경로·잘못된 주소의 안전한 fallback', () => {
    for (const id of IDS) assert.equal(L.stepFromHash('#' + id, guide), id);
    for (const bad of ['', '#', '#unknown', '#%E0%A4%A', '#../../07_제작관리', '#__proto__', '#constructor']) {
      assert.equal(L.stepFromHash(bad, guide), null, bad);
    }
  });

  check('메모 Markdown 내보내기·자가 확인 표시·HTML 텍스트 이스케이프', () => {
    let state = L.createState(guide);
    state = L.withNote(state, 'analysis', '선택한 요구: SYN_REQ_01\n검토한 근거: 사전 명부', guide);
    state = L.withCheck(state, guide.steps[1].checks[0].id, true, guide);
    const markdown = L.exportMarkdown(state, guide);
    text(markdown, 'exportMarkdown');
    assert.ok(markdown.includes(COURSE_ID));
    assert.ok(markdown.includes('선택한 요구: SYN_REQ_01'));
    assert.ok(markdown.includes('검토한 근거: 사전 명부'));
    assert.match(markdown, /\[[xX]\]/);
    assert.match(markdown, /\[ \]/);
    assert.match(markdown, /자가|스스로|직접|확인/);
    for (const step of guide.steps) assert.ok(markdown.includes(step.title), '내보내기 단계 누락: ' + step.title);
    const escaped = L.escapeHTML('<img src=x onerror="alert(1)"> & \'한글\'');
    assert.doesNotMatch(escaped, /[<>]/);
    assert.ok(escaped.includes('&lt;') && escaped.includes('&gt;') && escaped.includes('&amp;') && escaped.includes('&quot;'));
  });

  if (siteDirectory) {
    check('실제 공개 묶음에서도 동일한 classic script·가이드·경로 함수', () => {
      const built = loadScripts(siteDirectory);
      assert.deepEqual(built.guide, guide);
      assert.equal(fs.readFileSync(path.join(siteDirectory, '03_실습진행.js'), 'utf8'), app, '공개 묶음이 최신 실행 순서 UI와 같아야 합니다.');
      assert.equal(fs.readFileSync(path.join(siteDirectory, '02_화면.css'), 'utf8'), read('09_실습가이드/02_화면.css'), '공개 묶음이 최신 화면 스타일과 같아야 합니다.');
      const published = fs.readFileSync(path.join(siteDirectory, 'index.html'), 'utf8');
      staticPage(published, fs.readFileSync(path.join(siteDirectory, '03_실습진행.js'), 'utf8'));
      const configContext = vm.createContext({window: {}});
      for (const match of published.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        if (!attributes(match[1]).src) new vm.Script(match[2]).runInContext(configContext, {timeout: 1000});
      }
      assert.deepEqual(normalized(configContext.window.HRD_SITE_CONFIG), CONFIGS.web);
      for (const step of guide.steps) for (const input of step.inputs) {
        for (const purpose of built.logic.sourceFile(input.path) ? ['read', 'source', 'download'] : ['read', 'download']) {
          const href = built.logic.resourceHref(input.path, CONFIGS.web, purpose);
          assert.doesNotMatch(href, /^(?:\/|[a-z][a-z\d+.-]*:)/i);
          const file = path.resolve(siteDirectory, decodeURIComponent(href));
          assert.ok(file.startsWith(siteDirectory + path.sep));
          assert.ok(fs.statSync(file).isFile(), '공개 자료 연결 없음: ' + href);
        }
      }
    });
  }
  console.log('\n' + JSON.stringify({result: 'PASS', checks: passed, steps: guide.steps.length, selfChecks: allChecks.length,
    guideInputs: guide.steps.reduce((sum, step) => sum + step.inputs.length, 0), ...pageCounts}));
  console.log('미검증: 실제 브라우저 DOM 클릭, file:// localStorage 정책, 저장 차단 알림, 클립보드·파일 다운로드, 새로고침·뒤로가기, 모바일·확대·스크린샷.');
  console.log('체크는 학습자의 자가 확인이며 코드·산출물의 자동 채점이 아닙니다. 실제 화면 관찰은 별도로 기록하세요.');
} catch (error) {
  console.error('\nFAIL ' + error.message);
  if (error.stack) console.error(error.stack);
  process.exitCode = 1;
}
