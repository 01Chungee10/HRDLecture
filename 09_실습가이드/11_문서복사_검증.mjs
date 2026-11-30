import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const code = readFileSync(fileURLToPath(new URL('./10_문서복사.js', import.meta.url)), 'utf8');
const source = '한글과 기호 <script> & "quoted"\npy -3.11 "경로/파일.py"\n';

function fixture({ clipboard = 'success', fallback = false, selection = true, missing = false } = {}) {
  const result = { copied: [], selected: false, removed: 0 };
  const target = { textContent: source };
  const notice = { textContent: '' };
  const button = { disabled: false, getAttribute: () => 'code-1', addEventListener: (_, fn) => { result.click = fn; } };
  const document = {
    getElementById: id => id === 'copy-status' ? notice : missing ? null : target,
    querySelectorAll: () => [button],
    createElement: () => ({ value: '', style: {}, setAttribute() {}, select() {}, remove() { result.removed += 1; } }),
    body: { appendChild(field) { result.field = field; } },
    execCommand: command => { assert.equal(command, 'copy'); if (fallback) result.copied.push(result.field.value); return fallback; },
    createRange: () => ({ selectNodeContents(element) { assert.equal(element, target); result.selected = true; } }),
  };
  const window = { isSecureContext: true, getSelection: selection ? () => ({ removeAllRanges() {}, addRange() {} }) : undefined };
  const navigator = { clipboard: clipboard === 'absent' ? undefined : {
    async writeText(text) { if (clipboard === 'reject') throw new Error('Clipboard policy'); result.copied.push(text); },
  } };
  vm.runInNewContext(code, { document, window, navigator });
  return { ...result, result, notice, button };
}

let checks = 0;
async function check(name, options, verify) {
  const state = fixture(options);
  await state.result.click();
  assert.equal(state.button.disabled, false, '버튼이 다시 사용 가능해야 함');
  verify(state);
  checks += 1;
  console.log('PASS ' + name);
}

await check('허용된 Clipboard API는 줄바꿈과 한글 코드를 그대로 복사', {}, s => {
  assert.deepEqual(s.result.copied, [source]);
  assert.match(s.notice.textContent, /코드를 복사했습니다/);
  assert.equal(s.result.removed, 0);
});
await check('Clipboard API가 없으면 임시 입력으로 복사 후 정리', { clipboard: 'absent', fallback: true }, s => {
  assert.deepEqual(s.result.copied, [source]);
  assert.equal(s.result.removed, 1);
});
await check('권한 거부와 대체 복사 실패는 수동 선택으로 안내', { clipboard: 'reject' }, s => {
  assert.deepEqual(s.result.copied, []);
  assert.equal(s.result.selected, true);
  assert.equal(s.result.removed, 1);
  assert.match(s.notice.textContent, /Ctrl\+C/);
});
await check('선택 API가 없는 경우에도 직접 복사 방법 안내', { clipboard: 'absent', selection: false }, s => {
  assert.match(s.notice.textContent, /직접 선택/);
  assert.equal(s.result.selected, false);
});
await check('복사 대상이 없으면 성공으로 보고하지 않음', { missing: true }, s => {
  assert.deepEqual(s.result.copied, []);
  assert.match(s.notice.textContent, /찾지 못했습니다/);
});
console.log(JSON.stringify({ result: 'PASS', checks, scope: '실제 스크립트와 메모리 DOM 대역의 복사 로직. 브라우저 권한·UI 클릭은 별도 확인.' }));
