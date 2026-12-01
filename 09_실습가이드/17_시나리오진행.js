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
    return typeof path === 'string' && /^(10_시나리오실습|11_시연강의|08_실습산출물)\//.test(path) && !/[\\\x00\r\n?#:%]/.test(path) && path.split('/').every(part => part && part !== '..' && part !== '.' && !part.startsWith('.'));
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
})();
