(function () {
  'use strict';
  const data = window.HRD_ENTERPRISE;
  if (!data || !Array.isArray(data.stages)) return;
  const escape = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const base = path => path.split('/').pop();
  const stageIds = data.stages.map(stage => stage.id);
  const actions = new Map(data.stages.flatMap(stage => stage.actions.map(a => [a.id, a])));
  const key = 'hrd-enterprise-v1:' + data.courseId;

  function validPath(path) {
    return typeof path === 'string' && /^(10_시나리오실습|08_실습산출물)\//.test(path) && !/[\\\x00\r\n?#:%]/.test(path) && path.split('/').every(part => part && part !== '..' && part !== '.' && !part.startsWith('.'));
  }
  function resourceHref(path, mode, read) {
    if (!validPath(path) || path.startsWith('08_실습산출물/')) return '';
    const encoded = path.split('/').map(encodeURIComponent).join('/');
    if (mode !== 'web') return '../' + encoded;
    return read && /\.(md|txt|py|json|js|r|mjs)$/i.test(path) ? 'reading/' + encoded + '.html' : 'materials/' + encoded;
  }
  function initialState() {
    return {version:1, courseId:data.courseId, stage:'setup', actionIds:{}, checks:{}, notes:{}, decisions:{}, contentFormat:'HTML'};
  }
  function normalizeState(raw) {
    const clean = initialState();
    try { if (typeof raw === 'string') raw = JSON.parse(raw); } catch (_) { return clean; }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.version !== 1 || raw.courseId !== data.courseId) return clean;
    if (stageIds.includes(raw.stage)) clean.stage = raw.stage;
    if (raw.contentFormat === 'PowerPoint') clean.contentFormat = 'PowerPoint';
    for (const stage of data.stages) {
      if (raw.actionIds && stage.actions.some(action => action.id === raw.actionIds[stage.id])) clean.actionIds[stage.id] = raw.actionIds[stage.id];
      if (raw.notes && typeof raw.notes[stage.id] === 'string') clean.notes[stage.id] = raw.notes[stage.id].slice(0, 20000);
      if (raw.decisions && ['accept','revise','hold'].includes(raw.decisions[stage.id])) clean.decisions[stage.id] = raw.decisions[stage.id];
      for (const action of stage.actions) if (raw.checks && raw.checks[action.id] === true) clean.checks[action.id] = true;
    }
    return clean;
  }
  function changeLocation(state, stageId, actionId) {
    const next = normalizeState(state);
    if (!stageIds.includes(stageId)) return next;
    next.stage = stageId;
    if (actionId && data.stages.find(s => s.id === stageId).actions.some(a => a.id === actionId)) next.actionIds[stageId] = actionId;
    return next;
  }
  function promptText(path, format) {
    const prompt = data.prompts[path];
    if (!prompt) return '';
    return format === 'PowerPoint' ? prompt.text.replace(/^선택 형식: HTML/, '선택 형식: PowerPoint') : prompt.text;
  }
  function exportNotes(state) {
    const clean = normalizeState(state);
    const lines = ['# HRD Enterprise 실습의 내 확인과 메모', '', '과정: ' + data.courseId, '', '> 이 파일은 안내에서 직접 표시한 확인과 메모입니다. ChatGPT 결과 파일·실행 증거와 별개입니다.', ''];
    for (const stage of data.stages) {
      lines.push('## ' + stage.number + ' ' + stage.label, '', '내 판단: ' + ({accept:'채택', revise:'수정', hold:'보류'}[clean.decisions[stage.id]] || '미선택'), '', clean.notes[stage.id] || '(메모 없음)', '', '직접 확인했다고 표시한 항목:', '');
      const checked = stage.actions.filter(a => clean.checks[a.id]);
      lines.push(...(checked.length ? checked.map(a => '- [x] ' + a.title + ' (' + a.id + ')') : ['- 아직 표시하지 않았습니다.']), '');
    }
    return lines.join('\n');
  }
  window.HRD_ENTERPRISE_UTILS = {validPath, resourceHref, initialState, normalizeState, changeLocation, promptText, exportNotes, storageKey:key, escape};
  if (!window.document || !document.getElementById('lesson')) return;

  const $ = id => document.getElementById(id);
  const mode = window.HRD_SITE_CONFIG && window.HRD_SITE_CONFIG.mode === 'web' ? 'web' : 'local';
  let state = initialState(), storageWorks = true, toastTimer = null, copyOrigin = null;
  try { state = normalizeState(localStorage.getItem(key)); } catch (_) { storageWorks = false; }
  function storageWarning() {
    $('storage-warning').hidden = false;
    $('storage-warning').textContent = '이 브라우저에 기록을 보관하지 못하고 있어요. 현재 화면에서는 계속 진행할 수 있어요. 창을 닫기 전에 메모 파일을 내려받아 주세요.';
  }
  function save() {
    if (storageWorks) try { localStorage.setItem(key, JSON.stringify(state)); } catch (_) { storageWorks = false; }
    if (!storageWorks) storageWarning();
  }
  function toast(message) {
    $('toast').textContent = message; $('toast').hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 5000);
  }
  async function copy(text, origin) {
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('manual');
      await navigator.clipboard.writeText(text);
      toast('복사했어요. 안내한 입력창으로 옮겨 붙여넣어 주세요.');
    } catch (_) {
      copyOrigin = origin || document.activeElement;
      $('copy-text').value = text;
      if (typeof $('copy-dialog').showModal === 'function') $('copy-dialog').showModal();
      else $('copy-dialog').setAttribute('open','');
      $('copy-text').focus(); $('copy-text').select();
    }
  }
  function links(path) {
    const raw = resourceHref(path, mode, false), read = resourceHref(path, mode, true);
    if (!raw) return '';
    return '<a class="button quiet small" href="' + escape(raw) + '" download="' + escape(base(path)) + '">파일 내려받기 ↓</a>' + (/\.csv$/i.test(path) ? '<span class="fine">내려받은 CSV는 VS Code에서 열어 보세요.</span>' : '<a href="' + escape(read) + '" target="_blank" rel="noopener noreferrer">내용 먼저 보기 ↗</a>');
  }
  function fileCard(path, own, real, outputFile) {
    const kind = outputFile ? '이번에 저장할 내 결과' : own ? '내가 앞에서 저장한 결과' : real ? '실제 외부 자료 · 제공 범위 확인' : /\.csv$/i.test(path) ? '수업용 가상 자료' : '강의에서 제공하는 파일';
    return '<div class="file-card"><span class="file-kind' + (own ? ' own' : '') + '">' + kind + '</span><h4>' + escape(base(path)) + '</h4><code>' + escape(path) + '</code><div class="file-tools"><button type="button" class="button quiet small" data-copy-path="' + escape(path) + '">저장소 안 경로 복사</button>' + (own ? '' : links(path)) + '</div><p class="fine">' + (outputFile ? 'ChatGPT 응답에서 내려받거나 본문을 저장한 뒤, 이 위치의 파일을 다시 열어 보세요.' : own ? '이 파일은 제공 자료가 아니에요. 내가 저장한 PC 폴더에서 직접 골라 주세요.' : 'Clone한 폴더에서 이 파일을 고르세요. 여기서 내려받았다면 PC에 저장된 파일을 ChatGPT에 직접 첨부해 주세요.') + '</p></div>';
  }
  function diagram(kind, path) {
    if (kind === 'save') return '<figure class="micro-figure"><figcaption>파일 위치를 이해하는 설명 그림이에요. 실제 화면 캡처가 아니에요.</figcaption><div class="mock-chat"><b>HRDLecture</b><p class="mini-path">08_실습산출물 → 01_Enterprise → 내 결과 파일</p><p class="mock-footer">ChatGPT에서 내려받기 → 이 폴더로 옮기기 → 파일 다시 열기</p></div></figure>';
    return '<figure class="micro-figure"><figcaption>첨부와 입력 위치를 설명한 그림이에요. 실제 ChatGPT 화면 캡처가 아니에요.</figcaption><div class="mock-chat"><div class="mock-chips"><span>' + (kind === 'attach' ? '① + 메뉴 → 사진 및 파일 추가' : '① 첨부 완료 · ' + escape(path ? base(path) : '자료 파일')) + '</span></div><div class="mock-input"><b>+</b> ② 파일이 붙은 것을 보고 여기에 프롬프트를 넣어요.</div><p class="mock-footer">③ 파일명과 요청문을 확인한 뒤 보내기</p></div></figure>';
  }
  function pathList(paths, own) {
    if (!paths || !paths.length) return '<p class="fine">이 단계에는 없어요.</p>';
    return '<ul class="resource-list">' + paths.map(path => '<li>' + (own ? '<b class="own">내 파일 · ' + escape(base(path)) + '</b>' : '<a href="' + escape(resourceHref(path, mode, true)) + '" target="_blank" rel="noopener noreferrer">' + escape(base(path)) + ' ↗</a>') + '<small>' + escape(path) + '</small></li>').join('') + '</ul>';
  }
  function recoveryPanel(stage) {
    const examples = stage.recoveryExamples || [];
    const copies = (stage.recoveryCopies || []).filter(item => validPath(item.source) && item.source.startsWith('10_시나리오실습/') && validPath(item.target) && item.target.startsWith('08_실습산출물/'));
    if (!examples.length && !copies.length) return '';
    let result = '<details class="recovery-panel"><summary>진행이 막히면 제공 예시로 이어갈게요</summary><p class="fine">내 초안을 먼저 만들고 비교해 주세요. 예시는 내 수행 결과와 구분하고, 사전 분석의 추가 관측값으로 사용하지 않아요.</p><ol class="instruction-list"><li>지금 필요한 제공 예시를 열어 내용을 읽어요.</li><li>내 결과 폴더에 사본을 저장하고, 첫머리에 “제공 예시로 재개함. 내가 직접 수행한 범위: … / 내가 수정한 판단: …”을 남겨요.</li><li>사본을 다시 연 뒤 다음 대화에 첨부해요. HTML 이름을 바꾸었다면 연결한 콘텐츠의 파일명도 확인해 주세요.</li></ol>';
    if (copies.length) result += '<div class="table-scroll"><table class="simple-table"><caption>제공 예시를 내 결과 폴더에 사본으로 저장할 때</caption><thead><tr><th scope="col">먼저 읽을 제공 예시</th><th scope="col">사본으로 저장할 내 파일</th></tr></thead><tbody>' + copies.map(item => '<tr><td><a href="' + escape(resourceHref(item.source, mode, true)) + '" target="_blank" rel="noopener noreferrer">' + escape(base(item.source)) + ' ↗</a></td><td><code>' + escape(item.target) + '</code></td></tr>').join('') + '</tbody></table></div>';
    if (examples.length) result += pathList(examples, false);
    const guide = resourceHref(data.recoveryGuide, mode, true);
    if (guide) result += '<p><a href="' + escape(guide) + '" target="_blank" rel="noopener noreferrer">예시를 내 파일로 저장하는 자세한 안내 ↗</a></p>';
    return result + '</details>';
  }
  function optionalOutputs(stage) {
    return stage.optionalOutputs && stage.optionalOutputs.length ? '<details class="optional-files"><summary>생성되었다면 함께 보관할 파일</summary><p class="fine">ChatGPT가 실제로 만든 파일이 있을 때만 내려받아 같은 결과 폴더에 보관해요. 없으면 미생성으로 남기고 다음으로 갈 수 있어요.</p>' + pathList(stage.optionalOutputs, true) + '</details>' : '';
  }
  function overview(stage) {
    let result = '<p class="fine">이번 단계의 목표: ' + escape(stage.goal) + '</p>';
    if (stage.learningFocus && stage.learningFocus.demonstration) result += '<p class="demonstration"><b>강사와 함께 볼 것</b> ' + escape(stage.learningFocus.demonstration) + '</p>';
    result += '<h3>이번 단계에서 사용할 제공 자료</h3>' + pathList(stage.provided, false) + '<h3>앞 단계에서 가져올 내 결과</h3>' + pathList(stage.previousOutputs, true);
    for (const choice of stage.previousOutputChoices || []) result += '<p class="fine">아래에서는 실제로 만든 한 파일만 가져와요.</p>' + pathList(choice.oneOf, true);
    if (stage.optionalPreviousOutputs && stage.optionalPreviousOutputs.length) result += '<details class="optional-files"><summary>생성되었다면 함께 대조할 내 파일</summary><p class="fine">앞에서 실제로 만든 파일이 있을 때 필요한 것만 추가로 첨부해요. 파일이 없으면 수행한 것으로 쓰지 않고 그 상태를 남겨요.</p>' + pathList(stage.optionalPreviousOutputs, true) + '</details>';
    result += '<h3>이번에 저장할 내 결과</h3>' + pathList(stage.outputs, true);
    for (const choice of stage.outputChoices || []) result += '<p class="fine">선택한 형식 하나도 함께 저장해요.</p>' + pathList(choice.oneOf, true);
    result += optionalOutputs(stage);
    if (stage.id === 'analysis') result += '<h3>보도자료의 원래 편집 화면도 볼까요?</h3>' + links('10_시나리오실습/01_외부환경/04_고용노동부_AI기초역량_2026_보도자료원본.pdf');
    result += recoveryPanel(stage);
    const optionalProvided = [...new Set([...(stage.optionalProvided || []), ...(stage.promptSteps || []).flatMap(phase => phase.optionalProvided || [])])];
    if (optionalProvided.length) result += '<h3>더 살펴볼 제공 자료</h3>' + pathList(optionalProvided, false);
    return result;
  }
  function promptPanel(path, revision) {
    const record = data.prompts[path];
    if (!record) return '';
    const text = revision ? record.revision : promptText(path, state.contentFormat);
    if (!text) return '';
    const source = '<pre tabindex="0" aria-label="복사할 요청문 전문"><code>' + escape(text) + '</code></pre>';
    return '<div class="prompt-panel"><div class="prompt-toolbar"><span>' + (revision ? '고칠 부분을 적고 보내는 요청문' : 'ChatGPT 입력창에 넣을 요청문') + '</span><button type="button" class="button small" data-copy-prompt="' + escape(path) + '" data-revision="' + (revision ? '1' : '0') + '">프롬프트 복사</button></div>' + (revision ? source : '<details class="prompt-source"><summary>보낼 요청문 전문을 볼게요</summary>' + source + '</details>') + '</div>';
  }
  function renderAction(action, stage) {
    let output = '<p class="action-copy">' + escape(action.body) + '</p>';
    if (action.phaseTitle) output += '<p class="phase-note">' + escape(action.phaseTitle) + (action.inputNumber ? ' · 제공 자료 ' + action.inputNumber + ' / ' + action.inputTotal : '') + '</p>';
    if (action.type === 'phase') {
      const phase = action.phase;
      output += '<div class="table-scroll"><table class="simple-table"><thead><tr><th>어디에서 가져오나요?</th><th>첨부할 파일</th></tr></thead><tbody><tr><td>내 PC의 앞 단계 결과</td><td>' + escape((phase.previousOutputs || []).map(base).join(', ') || '이 단계는 없어요') + '</td></tr><tr><td>Clone한 제공 자료</td><td>' + escape((phase.provided || []).map(base).join(', ')) + '</td></tr></tbody></table></div>';
      output += '<p class="fine">한 번에 고르기 어렵다면 하나씩 붙이면 돼요. 파일명만 채팅에 입력하지 말고 실제 파일을 선택해 주세요.</p>';
    }
    if (action.path) output += fileCard(action.path, !!action.own || action.type === 'save', !!action.real, action.type === 'save');
    if (action.type === 'choice' || action.type === 'savechoice') output += action.choices.map(path => fileCard(path, true, false, action.type === 'savechoice')).join('');
    if (action.type === 'prompt') {
      const all = [...(action.previousOutputs || []), ...(action.provided || [])];
      if (action.requestBrief) output += '<dl class="request-brief">' + (action.requestBrief.ai ? '<div><dt>AI에 부탁할 일</dt><dd>' + escape(action.requestBrief.ai) + '</dd></div>' : '') + (action.requestBrief.learner ? '<div><dt>내가 확인할 것</dt><dd>' + escape(action.requestBrief.learner) + '</dd></div>' : '') + '</dl>';
      output += '<details><summary>첨부 파일명 ' + all.length + '개' + ((action.previousOutputChoices || []).length ? '와 선택 콘텐츠' : '') + '를 다시 확인할게요</summary><ul class="checklist">' + all.map(path => '<li>' + escape(base(path)) + '</li>').join('') + (action.previousOutputChoices || []).map(c => '<li>' + escape(c.oneOf.map(base).join(' 또는 ')) + '</li>').join('') + '</ul></details>';
      if (action.formatChoice) output += '<div class="branch-note"><label for="content-format">이번에는 어떤 형식으로 만들까요?</label><select id="content-format"><option value="HTML"' + (state.contentFormat === 'HTML' ? ' selected' : '') + '>브라우저에서 여는 HTML</option><option value="PowerPoint"' + (state.contentFormat === 'PowerPoint' ? ' selected' : '') + '>발표와 설명에 쓰는 PowerPoint</option></select><p class="fine">하나를 고르면 아래 요청문의 선택 형식도 바뀌어요. 실제 파일 생성이 안 되면 완전한 본문·코드로 이어가고 미완료 범위를 기록해요.</p></div>';
      output += promptPanel(action.promptPath, false);
      output += '<p class="prompt-hint">한 번의 응답이 완료를 뜻하지는 않아요. 다음 화면에서 근거와 결과를 같이 살펴볼게요.</p>';
    }
    if (action.type === 'review') {
      output += '<ul class="checklist">' + action.checks.map(check => '<li>' + escape(check) + '</li>').join('') + '</ul>';
      output += '<details><summary>고칠 부분이 있으면 이 요청문을 사용할게요</summary><p class="fine">대괄호 안에는 내가 확인한 문제와 이유를 적어 주세요.</p>' + promptPanel(action.promptPath, true) + '</details>';
    }
    if (action.type === 'visualization') {
      output += '<div class="file-card"><span class="file-kind own">내가 실행해 만든 결과에서 찾을 파일</span><h4>' + escape(action.resultFile) + '</h4><p class="fine">ChatGPT가 실제로 생성한 파일을 내려받아 열어 주세요. 아래 제공 예시를 읽은 것과 구분해요.</p></div><ul class="checklist">' + (action.questions || []).map(question => '<li>' + escape(question) + '</li>').join('') + '</ul>';
      if (resourceHref(action.examplePath, mode, true)) output += '<details class="recovery-panel"><summary>실행하지 못했다면 제공 그래프를 읽어볼게요</summary><p class="fine">이 파일은 강의에서 제공하는 예시예요. 읽었다면 “제공 예시를 읽음 / 직접 미실행”을 기록해요. 예시를 열었다고 내 분석 실행이 완료되지는 않아요.</p><div class="file-tools">' + links(action.examplePath) + '</div></details>';
    }
    if (action.type === 'comparison') {
      output += '<figure class="micro-figure"><figcaption>비교의 순서를 설명한 그림이에요. 실제 분석 결과나 인과효과의 증명이 아니에요.</figcaption><div class="mock-chat"><h4>① 먼저, 누구와 비교할까요? · PSM</h4><p>교육 전 특성이 비슷한 참석자와 불참자를 찾아 짝을 지어요.</p><p class="mini-path">사전 특성 확인 → 성향점수 추정 → 비교 가능한 짝 → 남은 차이 점검</p></div><div class="mock-chat" style="margin-top:14px"><h4>② 그다음, 얼마나 달라졌나요? · DID</h4><table class="simple-table"><thead><tr><th>집단</th><th>먼저 구할 변화</th></tr></thead><tbody><tr><td>참석자</td><td>교육 뒤 점수 − 교육 전 점수 = A</td></tr><tr><td>불참자</td><td>같은 기간의 뒤 점수 − 앞 점수 = B</td></tr></tbody></table><p class="mock-footer"><b>두 변화의 차이 = A − B</b><br>같은 시기의 변화까지 함께 살펴보는 비교예요.</p></div></figure><p class="branch-note">짝을 지었다고 모든 차이가 없어지는 것은 아니에요. 남은 불균형, 점수가 빠진 사람, 교육 전 변화 경로와 평가자 구성도 함께 확인할 거예요.</p>';
    }
    if (action.type === 'handoff') {
      output += '<h4>마지막으로 직접 확인한 것을 돌아볼게요</h4><ul class="checklist">' + (action.checks || []).map(check => '<li>' + escape(check) + '</li>').join('') + '</ul>';
      output += pathList(action.outputs, true);
      for (const choice of action.outputChoices || []) output += pathList(choice.oneOf, true);
      output += optionalOutputs(stage);
      if (action.breakMinutes) output += '<div class="branch-note">여기에서 ' + action.breakMinutes + '분 쉬어갈게요. 파일 저장을 마친 뒤 다음 운영 단계에서 다시 만나요.</div>';
      if (action.nextStage) output += '<p><b>다음은 ‘' + escape(action.nextStage) + '’예요.</b></p>';
      output += recoveryPanel(stage);
    }
    if (action.copy) output += '<div class="file-card"><code>' + escape(action.copy) + '</code><div class="file-tools"><button type="button" class="button quiet small" data-copy-action="' + escape(action.id) + '">이 내용 복사</button></div></div>';
    if (action.diagram) output += diagram(action.diagram, action.path);
    if (action.note) output += '<p class="branch-note">' + escape(action.note) + '</p>';
    if (action.links) output += '<div class="result-links">' + action.links.filter(link => /^https:\/\//.test(link.url)).map(link => '<a href="' + escape(link.url) + '" target="_blank" rel="noopener noreferrer">' + escape(link.label) + ' ↗</a>').join('') + '</div>';
    if (action.legacy) output += '<p class="fine"><a href="19_이전실습페이지.html#setup" target="_blank" rel="noopener noreferrer">Git·VS Code 설치의 자세한 안내 ↗</a></p>';
    if (action.jump) output += '<button class="button quiet" type="button" data-jump="' + escape(action.jump) + '">' + escape(action.jumpLabel) + '</button>';
    return output;
  }
  function current() {
    const stage = data.stages.find(stage => stage.id === state.stage) || data.stages[0];
    const actionIndex = Math.max(0, stage.actions.findIndex(action => action.id === state.actionIds[stage.id]));
    return {stage, action:stage.actions[actionIndex], actionIndex, stageIndex:data.stages.indexOf(stage)};
  }
  function actionNavigation(stage, actionIndex) {
    $('action-select').innerHTML = stage.actions.map((action, index) => {
      const detail = action.path || action.promptPath;
      return '<option value="' + escape(action.id) + '"' + (index === actionIndex ? ' selected' : '') + '>' + (index + 1) + '. ' + escape(action.title) + (detail ? ' · ' + escape(base(detail)) : '') + (index === actionIndex ? ' (현재)' : '') + '</option>';
    }).join('');
    $('action-select').value = stage.actions[actionIndex].id;
    const milestones = (stage.milestones || []).map(item => ({...item, index:stage.actions.findIndex(action => action.id === item.actionId)})).filter(item => item.index >= 0 && typeof item.label === 'string').sort((a, b) => a.index - b.index);
    const active = milestones.filter(item => item.index <= actionIndex).slice(-1)[0];
    $('milestone-nav').hidden = !milestones.length;
    $('milestone-nav').innerHTML = milestones.map(item => '<button type="button" class="milestone-button" data-action-id="' + escape(item.actionId) + '"' + (active === item ? ' aria-current="step"' : '') + ' aria-label="바로가기: ' + escape(item.label) + '">' + escape(item.label) + '</button>').join('');
  }
  function progress() {
    let completed = 0;
    for (const actionId of actions.keys()) if (state.checks[actionId]) completed++;
    $('progress').max = actions.size; $('progress').value = completed;
    $('progress-text').textContent = '직접 확인한 항목 ' + completed + ' / ' + actions.size + '개';
    $('stage-nav').innerHTML = data.stages.map(stage => {
      const count = stage.actions.filter(a => state.checks[a.id]).length;
      return '<li><a href="#' + stage.id + '"' + (stage.id === state.stage ? ' aria-current="step"' : '') + '><span class="nav-number">' + stage.number + '</span><span class="nav-copy"><b>' + escape(stage.label) + '</b><small>' + stage.minutes + '분 · 직접 확인 ' + count + '/' + stage.actions.length + '</small></span><span class="nav-check" aria-hidden="true">' + (count === stage.actions.length ? '✓' : '→') + '</span></a></li>';
    }).join('');
  }
  function render(focus) {
    const {stage, action, actionIndex, stageIndex} = current();
    $('loading').hidden = true; $('lesson').hidden = false;
    $('stage-select').value = stage.id;
    $('stage-number').textContent = 'STEP ' + stage.number;
    $('stage-time').textContent = '함께 ' + stage.minutes + '분';
    $('stage-position').textContent = (stageIndex + 1) + ' / ' + data.stages.length + '단계';
    $('stage-title').textContent = stage.title; $('stage-goal').textContent = stage.goal;
    const focusCopy = stage.learningFocus;
    const hasFocus = !!(focusCopy && (focusCopy.decision || focusCopy.practice));
    $('stage-goal').hidden = hasFocus; $('learning-focus').hidden = !hasFocus;
    $('learning-focus').innerHTML = hasFocus ? (focusCopy.decision ? '<p><b>생각할 질문</b><span>' + escape(focusCopy.decision) + '</span></p>' : '') + (focusCopy.practice ? '<p><b>직접 해볼 일</b><span>' + escape(focusCopy.practice) + '</span></p>' : '') : '';
    const prev = stage.previousOutputs && stage.previousOutputs.length ? '내 앞 단계 결과' : '제공 자료';
    $('handoff-strip').innerHTML = '<span class="handoff-chip">' + prev + '</span><span aria-hidden="true">→</span><span class="handoff-chip">첨부하고 판단하기</span><span aria-hidden="true">→</span><span class="handoff-chip">' + (stage.outputs.length ? escape(base(stage.outputs[stage.outputs.length-1])) : '파일 읽기 확인') + '</span>';
    $('overview-content').innerHTML = overview(stage);
    $('open-overview').setAttribute('aria-expanded', String($('stage-overview').open));
    actionNavigation(stage, actionIndex);
    $('action-location').textContent = action.location;
    $('action-count').textContent = (actionIndex + 1) + ' / ' + stage.actions.length + ' 행동';
    $('action-title').textContent = action.title; $('action-content').innerHTML = renderAction(action, stage);
    $('action-expected').textContent = action.expected; $('action-check').checked = !!state.checks[action.id];
    $('previous-action').disabled = actionIndex === 0;
    $('next-action').textContent = actionIndex + 1 === stage.actions.length ? (stageIndex+1===data.stages.length ? '이 단계의 확인을 마쳤어요' : '다음 단계로 →') : '다음 행동 →';
    $('next-action').disabled = stageIndex + 1 === data.stages.length && actionIndex + 1 === stage.actions.length;
    $('previous-stage').disabled = stageIndex === 0; $('next-stage').disabled = stageIndex + 1 === data.stages.length;
    $('note').value = state.notes[stage.id] || ''; $('decision').value = state.decisions[stage.id] || '';
    progress(); save();
    if (focus) $('action-title').focus({preventScroll:false});
  }
  function go(stageId, actionId, focus) {
    if (!stageIds.includes(stageId)) return;
    state = changeLocation(state, stageId, actionId);
    if (location.hash !== '#' + stageId) history.replaceState(null, '', '#' + stageId);
    $('stage-overview').open = false;
    render(focus);
  }
  $('workshop-summary').textContent = data.stages.length + '단계 · ' + data.workshopMinutes + '분 (휴식 ' + data.breakMinutes + '분 포함)';
  $('stage-total').textContent = data.stages.length + '단계';
  $('schedule-caption').textContent = '실습 ' + (data.workshopMinutes - data.breakMinutes) + '분 + 휴식 ' + data.breakMinutes + '분';
  $('session-schedule').innerHTML = data.stages.map(stage => '<tr><th scope="row">' + escape(stage.number + ' ' + stage.label) + '</th><td>' + stage.minutes + '분</td></tr>' + (stage.breakAfterMinutes ? '<tr class="schedule-break"><th scope="row">잠깐 쉬어가기</th><td>' + stage.breakAfterMinutes + '분</td></tr>' : '')).join('');
  $('stage-select').innerHTML = data.stages.map(stage => '<option value="' + stage.id + '">' + stage.number + ' ' + escape(stage.label) + ' · ' + stage.minutes + '분</option>').join('');
  $('start-lesson').addEventListener('click', () => $('action-title').focus({preventScroll:false}));
  $('stage-select').addEventListener('change', event => go(event.target.value, null, true));
  $('action-select').addEventListener('change', event => {
    const stage = current().stage;
    if (stage.actions.some(action => action.id === event.target.value)) go(stage.id, event.target.value, true);
  });
  $('milestone-nav').addEventListener('click', event => {
    const button = event.target.closest('button'), stage = current().stage;
    if (button && (stage.milestones || []).some(item => item.actionId === button.dataset.actionId)) go(stage.id, button.dataset.actionId, true);
  });
  $('open-overview').addEventListener('click', () => {
    const opened = !$('stage-overview').open;
    $('stage-overview').open = opened; $('open-overview').setAttribute('aria-expanded', String(opened));
    (opened ? $('overview-title') : $('open-overview')).focus({preventScroll:false});
  });
  $('stage-overview').addEventListener('toggle', () => {
    const opened = $('stage-overview').open;
    $('open-overview').setAttribute('aria-expanded', String(opened));
    if (!opened && document.activeElement === $('overview-title')) $('open-overview').focus({preventScroll:true});
  });
  window.addEventListener('hashchange', () => { if (stageIds.includes(location.hash.slice(1))) go(location.hash.slice(1), null, true); });
  $('previous-action').addEventListener('click', () => { const c=current(); if(c.actionIndex>0)go(c.stage.id,c.stage.actions[c.actionIndex-1].id,true); });
  $('next-action').addEventListener('click', () => { const c=current(); if(c.actionIndex+1<c.stage.actions.length)go(c.stage.id,c.stage.actions[c.actionIndex+1].id,true); else if(c.stageIndex+1<data.stages.length)go(data.stages[c.stageIndex+1].id,null,true); });
  $('previous-stage').addEventListener('click', () => { const c=current(); if(c.stageIndex>0)go(data.stages[c.stageIndex-1].id,null,true); });
  $('next-stage').addEventListener('click', () => { const c=current(); if(c.stageIndex+1<data.stages.length)go(data.stages[c.stageIndex+1].id,null,true); });
  $('action-check').addEventListener('change', event => { const id=current().action.id; if(event.target.checked)state.checks[id]=true; else delete state.checks[id]; save(); progress(); });
  $('note').addEventListener('input', event => { state.notes[state.stage]=event.target.value.slice(0,20000); save(); });
  $('decision').addEventListener('change', event => { state.decisions[state.stage]=event.target.value; save(); });
  $('action-content').addEventListener('click', event => {
    const button=event.target.closest('button'); if(!button)return;
    if(button.dataset.copyPath)copy(button.dataset.copyPath,button);
    if(button.dataset.copyAction && actions.has(button.dataset.copyAction))copy(actions.get(button.dataset.copyAction).copy,button);
    if(button.dataset.copyPrompt && data.prompts[button.dataset.copyPrompt])copy(button.dataset.revision==='1'?data.prompts[button.dataset.copyPrompt].revision:promptText(button.dataset.copyPrompt,state.contentFormat),button);
    if(button.dataset.jump && actions.has(button.dataset.jump))go(state.stage,button.dataset.jump,true);
  });
  $('action-content').addEventListener('change', event => { if(event.target.id==='content-format'){state.contentFormat=event.target.value==='PowerPoint'?'PowerPoint':'HTML';render(false);} });
  $('close-copy').addEventListener('click', () => { if(typeof $('copy-dialog').close==='function')$('copy-dialog').close();else $('copy-dialog').removeAttribute('open');if(copyOrigin)copyOrigin.focus(); });
  $('copy-dialog').addEventListener('close', () => { if(copyOrigin)copyOrigin.focus(); });
  $('select-copy').addEventListener('click', () => { $('copy-text').focus();$('copy-text').select(); });
  $('export-notes').addEventListener('click', () => {
    const blob=new Blob([exportNotes(state)],{type:'text/markdown;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download='00_Enterprise_내확인과메모.md';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('메모 다운로드를 요청했어요. 다운로드 폴더에서 파일을 확인해 주세요.');
  });
  $('reset-notes').addEventListener('click', () => {
    if(!window.confirm('이 Enterprise 안내의 체크와 메모를 지울까요? 내 PC 결과 파일과 이전 Codex 안내 기록은 그대로 남아요.'))return;
    state=initialState();save();go('setup',null,true);toast('이 안내의 기록을 초기화했어요.');
  });
  if(stageIds.includes(location.hash.slice(1)))state.stage=location.hash.slice(1);
  if(!storageWorks)storageWarning();
  render(false);
})();
