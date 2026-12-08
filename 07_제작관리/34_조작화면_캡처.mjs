import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = new URL(process.env.HRD_CAPTURE_URL || 'https://01chungee10.github.io/HRDLecture/');
const target = resolve('12_시연/00_강의안내/17_조작화면');
await mkdir(target, {recursive: true});

const browser = await chromium.launch({executablePath: process.env.CHROME_EXECUTABLE || undefined});
const context = await browser.newContext({
  viewport: {width: 1280, height: 820},
  deviceScaleFactor: 1.25,
  locale: 'ko-KR',
  permissions: ['clipboard-read', 'clipboard-write'],
  reducedMotion: 'reduce',
});
const main = await context.newPage();
const scenes = {};

async function openResult(stage) {
  const opened = main.waitForEvent('popup');
  await main.locator('#result-' + stage + '-0').click();
  const page = await opened;
  await page.waitForLoadState('domcontentloaded');
  return page;
}

async function capture(stage, filename, alt, caption, page, locator) {
  await page.evaluate(() => document.fonts.ready);
  const png = await locator.screenshot({animations: 'disabled', path: resolve(target, filename)});
  (scenes[stage] ??= []).push({filename, alt, caption, width: png.readUInt32BE(16), height: png.readUInt32BE(20)});
  console.log(filename, png.length);
}

try {
  await main.goto(base.href);
  await main.locator('#start .copy-panel').waitFor();
  await main.locator('#start .copy-panel summary').click();
  await capture('start', '01_첨부확인_요청문.png', '첨부 확인 요청문을 펼친 화면',
    '‘복사할 원문 보기’를 펼쳐 첨부가 잘됐는지 확인할 요청문을 읽습니다.', main, main.locator('#start .copy-panel'));

  await main.locator('#demo-source-research').selectOption({label: '참여자 복습 · ChatGPT Enterprise · ChatGPT Enterprise'});
  await main.locator('#research .copy-panel summary').click();
  await capture('research', '02_교육동향_복습요청문.png', '참여자 복습용 동향 조사 요청문과 붙여넣을 곳',
    '목록에서 ‘참여자 복습’을 고르고, 출처와 발표 날짜를 남기는 조건을 확인합니다.', main, main.locator('#research .copy-panel'));

  const needs = await openResult('needs');
  await needs.locator('#file-list button').filter({hasText: /Excel|엑셀/i}).click();
  assert.match(await needs.locator('#file-evidence').innerText(), /24/);
  await capture('needs', '03_엑셀_근거읽기.png', '엑셀 원자료를 선택해 업무 시트의 시간과 근거를 표시한 화면',
    '엑셀 자료를 선택해 취합 24시간, 초안 12시간, 검토 8시간의 원본 위치를 확인합니다.', needs, needs.locator('#files'));
  await needs.locator('#json-details summary').click();
  assert.match(await needs.locator('#json-code').inputValue(), /requirements/);
  await capture('needs', '04_첫검토_JSON.png', '요구 사항 표 아래 첫 검토 JSON 전문을 펼친 화면',
    '‘첫 검토 JSON 전문 보기’를 열고, 추출한 요구와 근거 위치를 대조합니다.', needs, needs.locator('#requirements'));

  const design = await openResult('design');
  await design.locator('#copy-prompt').click();
  await design.locator('#copy-state').filter({hasText: /복사/}).waitFor();
  assert.match(await design.locator('#copy-state').innerText(), /복사/);
  await capture('design', '05_설계요청문_복사.png', '설계 요청문과 복사 완료 메시지가 표시된 화면',
    '‘요청문 복사’를 누르면 검토한 요구 JSON과 함께 사용할 설계 요청문이 복사됩니다.', design,
    design.locator('section').filter({has: design.getByRole('heading', {name: '설계 요청문', exact: true})}));

  const content = await openResult('content');
  await content.locator('[data-answer="hold"]').click();
  assert.match(await content.locator('#exercise-result').innerText(), /보류/);
  await capture('content', '06_콘텐츠_문항피드백.png', '반품 수량에 보류를 선택하고 피드백을 확인한 화면',
    '수량이 판독되지 않을 때 ‘빈칸으로 두고 보류 표시’를 눌러 학습자에게 보이는 피드백을 검토합니다.', content, content.locator('#image'));

  const ops = await openResult('operations');
  await ops.locator('#operator-link').click();
  await ops.locator('#load-draft').click();
  await ops.locator('#notice-form button[type="submit"]').click();
  assert.match(await ops.locator('#notice-text').innerText(), /원본 대조 활동지/);
  await capture('operations', '07_운영자_공지반영.png', '운영자가 공지 초안을 반영하고 완료 메시지를 확인한 화면',
    '‘초안 예시 불러오기’와 ‘공지에 반영’을 차례로 눌러 참가자 화면의 안내를 바꿉니다.', ops, ops.locator('#operator'));

  const mail = await context.newPage();
  const opsFolder = new URL('./', ops.url());
  await mail.goto(new URL('02_개인화_메일시연.html', opsFolder).href);
  await mail.locator('#recipient').selectOption({index: 1});
  await mail.locator('input[name="mode"][value="reply"]').check();
  assert.match(await mail.locator('#mail-subject').innerText(), /온|답변/);
  await capture('operations', '08_개인별_메일미리보기.png', '수신자와 질문 답변 유형을 골라 개인화 본문을 확인한 화면',
    '받는 사람을 바꾸고 ‘질문 답변’을 선택해 그 사람의 원문 질문과 답장 초안을 비교합니다.', mail, mail.locator('#local-preview'));

  const evaluation = await openResult('evaluation');
  await evaluation.locator('#include-qr').uncheck();
  await evaluation.locator('#include-qr').check();
  await evaluation.locator('#aggregate').click();
  assert.equal(await evaluation.locator('#mean-score').innerText(), '3.00');
  await capture('evaluation', '09_교육응답_다시집계.png', 'QR 설문을 포함해 다시 집계한 응답 지표와 통합표',
    'QR 설문을 다시 포함하고 ‘다시 집계하기’를 눌러 유효 응답과 제외한 제출 건을 확인합니다.', evaluation, evaluation.locator('#evaluation'));

  const report = await openResult('report');
  await report.getByRole('link', {name: '개선안', exact: true}).click();
  assert.equal(new URL(report.url()).hash, '#section-8');
  await capture('report', '10_차기운영_개선안.png', '최종결과보고서에서 연 차기 운영 개선안 표',
    '보고서의 ‘개선안’을 눌러 다음 기수에 바꿀 항목과 담당자를 확인합니다.', report,
    report.getByRole('heading', {name: '8. 차기 운영 개선안'}).locator('..'));

  await writeFile(resolve(target, '00_화면목록.json'), JSON.stringify(scenes, null, 2) + '\n');
} finally {
  await browser.close();
}
