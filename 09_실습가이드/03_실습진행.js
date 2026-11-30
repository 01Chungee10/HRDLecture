(function (root) {
  "use strict";

  const STATE_VERSION = 3;
  const LOCAL_CONFIG = Object.freeze({ mode: "local", resourceBase: "../", documentBase: null });
  const WEB_CONFIG = Object.freeze({ mode: "web", resourceBase: "materials/", documentBase: "reading/" });
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object || {}, key);
  const safeKey = (key) => typeof key === "string" && key !== "__proto__" && key !== "prototype" && key !== "constructor";
  const stepsOf = (guide) => guide && Array.isArray(guide.steps) ? guide.steps : [];
  const sourceFile = (path) => /\.(?:py|ps1|js|mjs|r|json|html)$/i.test(path);

  function isSafeRepoPath(path) {
    if (typeof path !== "string" || !path || path.trim() !== path) return false;
    if (/[%\\?#:\u0000-\u001f\u007f]/.test(path) || path.startsWith("/") || path.startsWith("~")) return false;
    return path.split("/").every((part) => part !== "" && part !== "." && part !== "..");
  }

  function encodeRepoPath(path) {
    if (!isSafeRepoPath(path)) throw new TypeError("저장소 안의 상대 경로만 사용할 수 있습니다.");
    return path.split("/").map((part) => encodeURIComponent(part)).join("/");
  }

  function normalizeConfig(config) {
    const source = config && config.mode === "web" ? WEB_CONFIG : LOCAL_CONFIG;
    return { mode: source.mode, resourceBase: source.resourceBase, documentBase: source.documentBase };
  }

  function resourceHref(path, config, purpose) {
    const encoded = encodeRepoPath(path);
    const settings = normalizeConfig(config);
    const intent = purpose || "read";
    const readableCode = sourceFile(path) && !/\.html$/i.test(path);
    if (settings.mode === "web" && (intent === "source" || (intent === "read" && (/\.md$/i.test(path) || readableCode)))) {
      return settings.documentBase + encoded + ".html";
    }
    return settings.resourceBase + encoded;
  }

  function sourceOpenCommand(path) {
    if (!isSafeRepoPath(path)) throw new TypeError("저장소 안의 상대 경로만 사용할 수 있습니다.");
    const literalPath = path.replace(/`/g, "``").replace(/\$/g, "`$").replace(/"/g, '`"');
    return 'code.cmd "' + literalPath + '"';
  }

  function storageKeyFor(guide) {
    return "hrd-guide-v3:" + (guide && guide.course ? String(guide.course.id || "") : "");
  }

  function repositoryNotice(repository) {
    if (repository && repository.private === false) return { label: "공개 학습 저장소", body: "공유받은 저장소 주소에서 자료를 확인하고 Clone하세요." };
    if (repository && repository.publicationStatus === "awaiting-history-cleanup") return { label: "공개 준비 중", body: "공개 준비 중입니다. 공유받은 저장소 주소를 확인하세요. 파일이 보이지 않으면 안내가 갱신된 뒤 Clone을 진행하세요." };
    return { label: "저장소 주소 확인", body: "공유받은 저장소 주소에서 파일이 보이는지 확인한 뒤 Clone을 진행하세요." };
  }

  function promptIsAction(step) {
    return !!(step && typeof step.prompt === "string" && step.prompt && Array.isArray(step.actions) && step.actions.some((action) => Array.isArray(action.commands) && action.commands.some((command) => command.code === step.prompt)));
  }

  function clampActionIndex(index, step) {
    const total = step && Array.isArray(step.actions) ? step.actions.length : 0;
    if (!Number.isInteger(index)) return 0;
    return Math.max(0, Math.min(index, Math.max(0, total - 1)));
  }

  function createState(guide) {
    return { version: STATE_VERSION, courseId: guide && guide.course ? String(guide.course.id || "") : "", currentStep: stepsOf(guide)[0] ? stepsOf(guide)[0].id : "", actionIds: {}, checks: {}, notes: {} };
  }

  function actionIdAt(step, index) {
    const action = step && Array.isArray(step.actions) ? step.actions[index] : null;
    return action ? (typeof action.id === "string" && safeKey(action.id) ? action.id : step.id + "-legacy-" + index) : null;
  }

  function legacyActionIndex(step, index) {
    const actions = step && Array.isArray(step.actions) ? step.actions : [];
    const originalIndices = actions.map((action) => action.legacyIndex).filter(Number.isInteger);
    if (!originalIndices.length) return clampActionIndex(index, step);
    const bounded = Math.max(0, Math.min(index, Math.max(...originalIndices)));
    const mapped = actions.findIndex((action) => action.legacyIndex === bounded);
    return mapped < 0 ? 0 : mapped;
  }

  function normalizeState(value, guide) {
    const state = createState(guide);
    if (!value || typeof value !== "object" || Array.isArray(value) || ![1, 2, STATE_VERSION].includes(value.version) || value.courseId !== state.courseId) return state;
    const steps = stepsOf(guide);
    if (steps.some((step) => step.id === value.currentStep)) state.currentStep = value.currentStep;
    steps.forEach((step) => {
      if (safeKey(step.id) && value.version === STATE_VERSION && own(value.actionIds, step.id)) {
        const found = (step.actions || []).findIndex((action, index) => actionIdAt(step, index) === value.actionIds[step.id]);
        if (found >= 0) state.actionIds[step.id] = actionIdAt(step, found);
      } else if (safeKey(step.id) && value.version < STATE_VERSION && own(value.actionIndices, step.id) && Number.isInteger(value.actionIndices[step.id])) {
        const mapped = actionIdAt(step, legacyActionIndex(step, value.actionIndices[step.id]));
        if (mapped !== null) state.actionIds[step.id] = mapped;
      }
      if (safeKey(step.id) && own(value.notes, step.id) && typeof value.notes[step.id] === "string") state.notes[step.id] = value.notes[step.id];
      (Array.isArray(step.checks) ? step.checks : []).forEach((check) => {
        if (safeKey(check.id) && own(value.checks, check.id) && value.checks[check.id] === true) state.checks[check.id] = true;
      });
    });
    return state;
  }

  function parseState(raw, guide) {
    try { return normalizeState(JSON.parse(raw), guide); } catch (_) { return createState(guide); }
  }

  function withStep(value, stepId, guide) {
    const state = normalizeState(value, guide);
    if (stepsOf(guide).some((step) => step.id === stepId)) state.currentStep = stepId;
    return state;
  }

  function getActionIndex(value, stepId, guide) {
    const step = stepsOf(guide).find((item) => item.id === stepId);
    const state = normalizeState(value, guide);
    const selected = safeKey(stepId) && own(state.actionIds, stepId) ? state.actionIds[stepId] : null;
    const index = step ? (step.actions || []).findIndex((action, position) => actionIdAt(step, position) === selected) : -1;
    return Math.max(0, index);
  }

  function withActionIndex(value, stepId, index, guide) {
    const state = normalizeState(value, guide);
    const step = stepsOf(guide).find((item) => item.id === stepId);
    if (step && safeKey(stepId) && Number.isInteger(index)) {
      const selected = actionIdAt(step, clampActionIndex(index, step));
      if (selected !== null) state.actionIds[stepId] = selected;
    }
    return state;
  }

  function moveAction(value, stepId, difference, guide) {
    if (!Number.isInteger(difference)) return normalizeState(value, guide);
    return withActionIndex(value, stepId, getActionIndex(value, stepId, guide) + difference, guide);
  }

  function withCheck(value, checkId, checked, guide) {
    const state = normalizeState(value, guide);
    const known = stepsOf(guide).some((step) => (step.checks || []).some((check) => check.id === checkId));
    if (known && safeKey(checkId)) {
      if (checked === true) state.checks[checkId] = true;
      else delete state.checks[checkId];
    }
    return state;
  }

  function withNote(value, stepId, text, guide) {
    const state = normalizeState(value, guide);
    if (safeKey(stepId) && typeof text === "string" && stepsOf(guide).some((step) => step.id === stepId)) state.notes[stepId] = text;
    return state;
  }

  function getNote(state, step) {
    if (own(state && state.notes, step.id) && typeof state.notes[step.id] === "string") return state.notes[step.id];
    return step.output && typeof step.output.starter === "string" ? step.output.starter : "";
  }

  function summarizeProgress(value, guide) {
    const state = normalizeState(value, guide);
    const result = { checked: 0, total: 0, percent: 0, completedSteps: 0, totalSteps: stepsOf(guide).length, byStep: {} };
    stepsOf(guide).forEach((step) => {
      const checks = Array.isArray(step.checks) ? step.checks : [];
      const checked = checks.filter((check) => state.checks[check.id] === true).length;
      const complete = checks.length > 0 && checked === checks.length;
      if (safeKey(step.id)) result.byStep[step.id] = { checked: checked, total: checks.length, complete: complete };
      result.checked += checked;
      result.total += checks.length;
      if (complete) result.completedSteps += 1;
    });
    result.percent = result.total ? Math.round(result.checked / result.total * 100) : 0;
    return result;
  }

  function stepFromHash(hash, guide) {
    let id;
    try { id = decodeURIComponent(String(hash || "").replace(/^#/, "")); } catch (_) { return null; }
    const step = stepsOf(guide).find((item) => item.id === id || item.number === id);
    return step ? step.id : null;
  }

  function exportMarkdown(value, guide) {
    const state = normalizeState(value, guide);
    const progress = summarizeProgress(state, guide);
    const lines = ["# " + (guide.title || "HRD AI 실습실") + " — 전체 실습 기록", "", "- 과정: " + (guide.course && guide.course.title || ""), "- 과정 ID: " + state.courseId, "- 자기점검: " + progress.checked + " / " + progress.total + "개 확인", "- 이 기록은 학습자가 직접 작성·확인했습니다. 코드 실행이나 검증 통과를 자동으로 판정한 결과가 아닙니다.", ""];
    stepsOf(guide).forEach((step) => {
      lines.push("---", "", "## " + step.number + " · " + step.title, "", "### 목표", "", step.goal || "", "");
      if (Array.isArray(step.actions) && step.actions.length) lines.push("- 안내 위치: 실행 " + (getActionIndex(state, step.id, guide) + 1) + " / " + step.actions.length + " (실행 성공 여부와는 별개)", "");
      if (step.output && step.output.path) lines.push("- 산출물 저장 위치: `" + step.output.path + "`", "");
      lines.push("### 나의 기록", "", getNote(state, step) || "아직 작성한 내용이 없습니다.", "", "### 자기점검", "");
      (step.checks || []).forEach((check) => lines.push("- [" + (state.checks[check.id] === true ? "x" : " ") + "] " + check.label));
      lines.push("");
    });
    return lines.join("\n");
  }

  function escapeHTML(text) {
    return String(text == null ? "" : text).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  }

  root.HRDGuideLogic = Object.freeze({ isSafeRepoPath, encodeRepoPath, normalizeConfig, resourceHref, sourceFile, sourceOpenCommand, storageKeyFor, repositoryNotice, promptIsAction, createState, normalizeState, parseState, withStep, getActionIndex, withActionIndex, moveAction, withCheck, withNote, getNote, summarizeProgress, stepFromHash, exportMarkdown, escapeHTML });

  // Classic scripts and textContent keep the local file independent of a server.
  if (!root.document) return;
  const document = root.document;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();

  function boot() {
    const byId = (id) => document.getElementById(id);
    const guide = root.HRD_GUIDE;
    if (!guide || !Array.isArray(guide.steps) || !guide.steps.length || !guide.course) {
      const error = byId("loading-state");
      if (error) error.textContent = "실습 콘텐츠를 불러오지 못했습니다. 01_실습페이지.html, 02_화면.css, 03_실습진행.js, 04_단계콘텐츠.js가 같은 폴더에 있는지 확인한 뒤 다시 열어 주세요.";
      return;
    }

    const config = normalizeConfig(root.HRD_SITE_CONFIG);
    const storageKey = storageKeyFor(guide);
    let state = createState(guide);
    let storageAvailable = true;
    let feedbackTimer;
    let lastCopyTrigger = null;
    let migratedRecord = false;

    const element = (tag, className, text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined && text !== null) node.textContent = String(text);
      return node;
    };

    function notify(message) {
      const feedback = byId("feedback");
      root.clearTimeout(feedbackTimer);
      feedback.textContent = message;
      feedback.hidden = false;
      feedbackTimer = root.setTimeout(() => { feedback.hidden = true; }, 5000);
    }

    function storageFailure(message) {
      storageAvailable = false;
      const warning = byId("storage-warning");
      warning.textContent = message || "이 브라우저에서 기록을 저장할 수 없습니다. 현재 화면에서는 계속 작성할 수 있지만 새로고침하거나 닫으면 사라질 수 있습니다. ‘전체 기록 내려받기’로 파일을 보관하세요.";
      warning.hidden = false;
      updateSaveStatus();
    }

    function updateSaveStatus() {
      const status = byId("save-status");
      status.replaceChildren(element("span", "status-dot"), document.createTextNode(storageAvailable ? "이 브라우저에 저장됨" : "현재 화면에서만 보관"));
      status.firstChild.setAttribute("aria-hidden", "true");
      const noteStatus = byId("note-save-status");
      if (noteStatus) noteStatus.textContent = storageAvailable ? "편집 내용은 이 브라우저에 자동 저장됩니다." : "자동 저장을 사용할 수 없습니다. 파일을 내려받아 보관하세요.";
    }

    function persist() {
      try {
        root.localStorage.setItem(storageKey, JSON.stringify(state));
        storageAvailable = true;
        byId("storage-warning").hidden = true;
        updateSaveStatus();
      } catch (_) { storageFailure(); }
    }

    try {
      let saved = root.localStorage.getItem(storageKey);
      if (saved === null) {
        for (const version of [2, 1]) {
          const earlier = root.localStorage.getItem("hrd-guide-v" + version + ":" + state.courseId);
          if (earlier === null) continue;
          try {
            const candidate = JSON.parse(earlier);
            if (candidate && candidate.courseId === state.courseId && candidate.version === version) {
              saved = earlier;
              migratedRecord = true;
              break;
            }
          } catch (_) { /* Keep unreadable old data intact. */ }
        }
      }
      if (saved !== null) {
        state = parseState(saved, guide);
        try { JSON.parse(saved); } catch (_) {
          byId("storage-warning").textContent = "저장된 기록의 형식을 읽지 못해 새 실습 기록으로 열었습니다. 내려받아 둔 기록이 있다면 내용을 복사해 복원할 수 있습니다.";
          byId("storage-warning").hidden = false;
        }
      }
    } catch (_) { storageFailure(); }

    const initialHash = stepFromHash(root.location.hash, guide);
    if (initialHash) state = withStep(state, initialHash, guide);
    byId("site-title").textContent = guide.title || "HRD AI 실습실";
    byId("case-heading").textContent = guide.course.title;
    byId("case-description").textContent = guide.subtitle || "가상 사례 자료를 확인하고, 단계마다 나의 산출물을 남깁니다.";
    byId("population-count").textContent = String(guide.course.population);
    byId("step-count").textContent = guide.steps.length + "단계";
    byId("environment-label").textContent = config.mode === "web" ? "웹 실습 가이드" : "로컬 실습 가이드";
    byId("repository-status").textContent = repositoryNotice(guide.repository).label;
    try {
      const repository = new URL(guide.repository.url);
      if (repository.protocol === "https:" && repository.hostname === "github.com") byId("repository-link").href = repository.href;
    } catch (_) { /* The static link remains available when optional metadata is absent. */ }

    function copyButton(text, label, className) {
      const button = element("button", className || "copy-button", label || "복사");
      button.type = "button";
      button.addEventListener("click", () => copyText(text, button));
      return button;
    }

    function showManualCopy(text, trigger) {
      const dialog = byId("manual-copy-dialog");
      const field = byId("manual-copy-text");
      lastCopyTrigger = trigger;
      field.value = text;
      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
        dialog.setAttribute("role", "dialog");
        dialog.scrollIntoView({ block: "center" });
      }
      field.focus();
      field.select();
      field.setSelectionRange(0, text.length);
    }

    async function copyText(text, trigger) {
      try {
        if (!root.navigator.clipboard || typeof root.navigator.clipboard.writeText !== "function") throw new Error("clipboard unavailable");
        await root.navigator.clipboard.writeText(text);
        notify("복사했습니다. 사용할 곳에 붙여넣어 주세요.");
      } catch (_) { showManualCopy(text, trigger); }
    }

    byId("close-copy-dialog").addEventListener("click", () => {
      const dialog = byId("manual-copy-dialog");
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
      if (lastCopyTrigger && lastCopyTrigger.isConnected) lastCopyTrigger.focus();
    });
    byId("manual-copy-dialog").addEventListener("close", () => { if (lastCopyTrigger && lastCopyTrigger.isConnected) lastCopyTrigger.focus(); });
    byId("select-copy-text").addEventListener("click", () => { byId("manual-copy-text").focus(); byId("manual-copy-text").select(); });

    function download(text, filename) {
      try {
        const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const anchor = element("a");
        anchor.href = url;
        anchor.download = filename;
        anchor.hidden = true;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        root.setTimeout(() => URL.revokeObjectURL(url), 30000);
        notify("파일 내려받기를 요청했습니다. 브라우저의 다운로드 목록을 확인해 주세요.");
      } catch (_) {
        notify("다운로드를 시작하지 못했습니다. 내용을 복사해 Markdown 파일로 저장해 주세요.");
        showManualCopy(text, document.activeElement);
      }
    }

    function renderNavigation() {
      const navigation = byId("step-nav");
      const select = byId("step-select");
      navigation.replaceChildren();
      select.replaceChildren();
      guide.steps.forEach((step) => {
        const item = element("li");
        const link = element("a", "step-link");
        link.href = "#" + encodeURIComponent(step.id);
        link.dataset.stepId = step.id;
        link.dataset.fullTitle = step.title;
        link.append(element("span", "nav-number", step.number), element("span", "nav-title", step.title.split(" · ")[0]), element("span", "nav-state"));
        link.lastChild.setAttribute("aria-hidden", "true");
        link.addEventListener("click", (event) => { if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) { event.preventDefault(); goTo(step.id, true); } });
        item.appendChild(link);
        navigation.appendChild(item);
        const option = element("option", "", step.number + " · " + step.title);
        option.value = step.id;
        select.appendChild(option);
      });
    }

    function updateProgress() {
      const progress = summarizeProgress(state, guide);
      byId("progress-count").textContent = progress.checked + " / " + progress.total;
      byId("overall-progress").max = Math.max(progress.total, 1);
      byId("overall-progress").value = progress.checked;
      byId("overall-progress").setAttribute("aria-valuetext", "자기점검 " + progress.total + "개 중 " + progress.checked + "개 직접 확인");
      byId("progress-description").textContent = "전체 " + progress.totalSteps + "단계 중 " + progress.completedSteps + "단계의 자기점검을 모두 확인했습니다.";
      byId("step-select").value = state.currentStep;
      byId("step-nav").querySelectorAll(".step-link").forEach((link) => {
        const id = link.dataset.stepId;
        const completed = progress.byStep[id].complete;
        if (id === state.currentStep) link.setAttribute("aria-current", "step");
        else link.removeAttribute("aria-current");
        link.querySelector(".nav-state").textContent = completed ? "✓" : "";
        link.setAttribute("aria-label", link.querySelector(".nav-number").textContent + " " + link.dataset.fullTitle + (completed ? ", 자기점검 모두 확인" : ""));
      });
      const current = progress.byStep[state.currentStep];
      byId("footer-progress").textContent = "이 단계 자기점검 " + current.checked + " / " + current.total;
      const inlineCount = byId("step-check-count");
      if (inlineCount) inlineCount.textContent = current.checked + " / " + current.total + "개 확인";
    }

    function section(title, intro, id) {
      const container = element("section", "content-section");
      const heading = element("div", "section-heading");
      const text = element("h2", "", title);
      text.id = id;
      container.setAttribute("aria-labelledby", id);
      heading.appendChild(text);
      container.appendChild(heading);
      if (intro) container.appendChild(element("p", "section-intro", intro));
      return container;
    }

    function focusSection(id) {
      const heading = byId(id);
      if (!heading) return;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: "start", behavior: "auto" });
    }

    function materialList(items) {
      const list = element("ul", "materials-list");
      const roles = { input: "실습자료", template: "작성양식", answer: "예시답안", reference: "참고자료" };
      items.forEach((item) => {
        const row = element("li", "material-row");
        const body = element("div");
        const title = element("div");
        title.append(element("span", "material-role", roles[item.role] || "자료"), element("span", "material-title", item.label));
        body.appendChild(title);
        if (item.description) body.appendChild(element("p", "material-description", item.description));
        body.appendChild(element("p", "file-path material-path", item.path));
        const actions = element("div", "material-actions");
        try {
          const isApp = /\.html$/i.test(item.path);
          const isCode = sourceFile(item.path);
          const open = element("a", "", isApp ? "화면 열기" : isCode ? config.mode === "web" ? "소스 보기" : "파일 열기" : config.mode === "web" && /\.md$/i.test(item.path) ? "읽기" : "열기");
          open.href = resourceHref(item.path, config, config.mode === "web" && isCode && !isApp ? "source" : "read");
          open.target = "_blank";
          open.rel = "noopener noreferrer";
          open.setAttribute("aria-label", item.label + " 새 탭에서 열기");
          actions.appendChild(open);
          if (isApp && config.mode === "web") {
            const source = element("a", "", "소스 보기");
            source.href = resourceHref(item.path, config, "source");
            source.target = "_blank";
            source.rel = "noopener noreferrer";
            source.setAttribute("aria-label", item.label + " 소스 보기");
            actions.appendChild(source);
          }
          const secondary = isApp && config.mode === "web" ? element("details", "material-options") : actions;
          if (secondary !== actions) {
            secondary.appendChild(element("summary", "", "자료 옵션"));
            actions.appendChild(secondary);
          }
          if (config.mode === "web") {
            const original = element("a", "", "자료 내려받기");
            original.href = resourceHref(item.path, config, "download");
            original.download = item.path.split("/").pop();
            original.setAttribute("aria-label", item.label + " 배포 자료 내려받기");
            secondary.appendChild(original);
          }
          const copyPath = copyButton(item.path, "경로 복사");
          copyPath.setAttribute("aria-label", item.label + " 파일 경로 복사");
          secondary.appendChild(copyPath);
        } catch (_) { actions.appendChild(element("span", "material-description", "자료 경로를 확인해 주세요.")); }
        row.append(body, actions);
        if (config.mode === "local" && sourceFile(item.path) && isSafeRepoPath(item.path)) {
          const source = element("details", "local-source-disclosure");
          source.append(element("summary", "", "VS Code에서 소스 열기"), element("p", "", "Clone한 HRDLecture 폴더의 Windows PowerShell에서 아래 명령을 실행하세요. VS Code에서 열린 파일을 Ctrl+A로 전체 선택한 뒤 Ctrl+C로 소스를 복사할 수 있습니다."));
          const command = sourceOpenCommand(item.path);
          const box = element("div", "command");
          const toolbar = element("div", "command-toolbar");
          const copy = copyButton(command, "명령 복사");
          copy.setAttribute("aria-label", item.label + " VS Code에서 소스 열기 명령 복사");
          toolbar.append(element("span", "command-label", "Windows PowerShell · HRDLecture 폴더"), copy);
          const pre = element("pre");
          pre.tabIndex = 0;
          pre.setAttribute("aria-label", item.label + " VS Code에서 소스 열기 명령");
          pre.appendChild(element("code", "language-powershell", command));
          box.append(toolbar, pre);
          source.appendChild(box);
          row.appendChild(source);
        }
        list.appendChild(row);
      });
      return list;
    }

    function renderMaterials(step, body) {
      const inputs = Array.isArray(step.inputs) ? step.inputs : [];
      if (!inputs.length) return;
      const container = section("이 단계의 자료", "실행 안내에서 필요한 자료를 찾아 여세요. 경로는 Clone한 HRDLecture 폴더를 기준으로 합니다.", "materials-heading");
      const primary = inputs.filter((item) => item.role !== "answer");
      const answers = inputs.filter((item) => item.role === "answer");
      container.appendChild(materialList(primary));
      if (answers.length) {
        const details = element("details", "answer-disclosure");
        details.append(element("summary", "", "작성 후 비교할 예시답안 · " + answers.length + "개"), element("p", "", "먼저 나의 판단을 적고, 예시와 근거를 비교해 보세요. 예시답안은 비교용 참고자료입니다."), materialList(answers));
        container.appendChild(details);
      }
      body.appendChild(container);
    }

    function renderActions(step, body) {
      if (!Array.isArray(step.actions) || !step.actions.length) return;
      const container = section("한 화면 · 한 행동", "현재 화면을 확인한 뒤 이번 행동 하나를 수행하세요. 화면이 다르면 ‘막혔을 때’를 펼치세요.", "actions-heading");
      container.classList.add("execution-section");
      const overview = element("div", "execution-overview");
      const position = element("strong", "execution-position");
      position.id = "action-position";
      position.setAttribute("role", "status");
      const outline = element("details", "execution-outline");
      outline.appendChild(element("summary", "", "전체 행동 · 원하는 위치로 이동"));
      const list = element("ol", "execution-outline-list");
      list.id = "action-outline";
      let lastGroup = "";
      step.actions.forEach((action, index) => {
        if (action.group && action.group !== lastGroup) {
          list.appendChild(element("li", "execution-outline-group", action.group));
          lastGroup = action.group;
        }
        const item = element("li");
        const button = element("button", "execution-outline-button", (index + 1) + ". " + action.title.replace(/^\d+[.)]\s*/, "") + (action.optional ? " · 선택" : ""));
        button.type = "button";
        button.dataset.actionIndex = String(index);
        button.addEventListener("click", () => { outline.open = false; selectAction(step, index); });
        item.appendChild(button);
        list.appendChild(item);
      });
      outline.appendChild(list);
      overview.append(position, outline);
      const current = element("div", "current-action");
      current.id = "action-card";
      const shortcuts = element("div", "execution-shortcuts");
      const materials = element("button", "text-button", "이 단계 자료 보기");
      materials.type = "button";
      materials.addEventListener("click", () => focusSection("materials-heading"));
      const review = element("button", "text-button", "산출물·자기점검 보기");
      review.type = "button";
      review.addEventListener("click", () => focusSection("notes-heading"));
      if (step.inputs && step.inputs.length) shortcuts.appendChild(materials);
      shortcuts.appendChild(review);
      container.append(overview, current, shortcuts);
      body.appendChild(container);
    }

    function selectAction(step, index) {
      state = withActionIndex(state, step.id, index, guide);
      persist();
      renderActionCard(step, true);
    }

    function moveCurrentAction(step, difference) {
      state = moveAction(state, step.id, difference, guide);
      persist();
      renderActionCard(step, true);
    }

    function renderLocationMap(action) {
      const map = element("details", "location-map");
      map.appendChild(element("summary", "", "입력 위치 그림 보기"));
      const diagram = element("div", "location-map-grid");
      const current = action.surface === "editor" ? "editor" : action.terminal === "ai" ? "ai" : action.terminal === "server" ? "server" : "command";
      const aiDescription = action.terminal === "ai" && action.surface === "powershell" ? "지금은 PS …> · Codex 시작 전" : "실행 중인 Codex에 요청 입력";
      const places = [["browser", "웹브라우저", "안내 읽기 · 화면 조작"], ["editor", "VS Code 화면", "파일 · 메뉴 · 명령 팔레트"], ["command", "명령 실행 · 터미널", "PS …> 에 PowerShell 명령 입력"], ["ai", "AI 대화 · 터미널", aiDescription]];
      if (action.terminal === "server") places.push(["server", "가이드 서버 · 선택 터미널", "서버 실행 유지 · 종료는 Ctrl+C"]);
      places.forEach(([surface, name, description]) => {
        const item = element("div", "location-map-item" + (surface === current ? " is-current" : ""));
        item.append(element("strong", "", name), element("span", "", description));
        if (surface === current) item.appendChild(element("span", "location-map-current", "지금 사용할 곳"));
        diagram.appendChild(item);
      });
      map.append(diagram, element("p", "location-map-caption", "위치 설명도 · 실제 프로그램 캡처가 아닙니다. 선택할 프로그램과 입력칸을 구분하세요."));
      return map;
    }

    function renderActionCard(step, focus) {
      const card = byId("action-card");
      if (!card || !Array.isArray(step.actions) || !step.actions.length) return;
      const index = getActionIndex(state, step.id, guide);
      const action = step.actions[index];
      const last = index === step.actions.length - 1;
      card.replaceChildren();
      card.dataset.surface = action.surface || "windows";
      card.dataset.actionId = action.id || "";
      byId("action-position").textContent = "행동 " + (index + 1) + " / " + step.actions.length + (action.group ? " · " + action.group : "");
      byId("action-outline").querySelectorAll("button").forEach((button) => {
        if (Number(button.dataset.actionIndex) === index) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
      const title = element("h3", "action-title", action.title.replace(/^\d+[.)]\s*/, ""));
      title.id = "action-title";
      title.tabIndex = -1;
      const location = element("p", "action-location");
      const locationText = typeof action.location === "string" && action.location.trim() ? action.location : (action.commands || []).map((command) => command.label).filter(Boolean).join(" / ") || "실습 가이드와 단계 자료";
      const surfaceNames = {powershell: "⌨ PowerShell 명령", codex: "✦ Codex 대화", browser: "↗ 웹브라우저", editor: "▤ VS Code", windows: "▣ Windows 화면"};
      location.append(element("strong", "surface-label", surfaceNames[action.surface] || "실행 장소"), document.createTextNode(locationText));
      card.append(title, location);
      if (action.optional) {
        const optional = element("div", "optional-action");
        optional.appendChild(element("p", "", "선택 행동 · 이 상황에 해당할 때 진행하세요."));
        const destination = action.skipTo && step.actions.findIndex((candidate) => candidate.id === action.skipTo);
        if (Number.isInteger(destination) && destination >= 0) {
          const skip = element("button", "button button-secondary", action.skipLabel || "필요하지 않으면 건너뛰기 →");
          skip.type = "button";
          skip.addEventListener("click", () => selectAction(step, destination));
          optional.appendChild(skip);
        }
        card.appendChild(optional);
      }
      if (action.before) {
        const before = element("p", "action-before");
        before.append(element("strong", "", "시작 화면"), document.createTextNode(action.before));
        card.appendChild(before);
      }
      card.appendChild(element("p", "action-description", action.body));
      if (action.why) card.appendChild(element("p", "action-why", action.why));
      if (["powershell", "codex", "editor"].includes(action.surface) && action.terminal !== "standalone") card.appendChild(renderLocationMap(action));
      const visual = action.visual;
      if (visual && typeof visual.path === "string" && /^12_설명용이미지\/[A-Za-z0-9가-힣_\-]+\.png$/.test(visual.path)) {
        const figure = element("figure", "action-visual");
        const image = element("img", "action-visual-image");
        image.src = visual.path.split("/").map(encodeURIComponent).join("/");
        image.alt = visual.alt;
        image.loading = "lazy";
        const caption = element("figcaption", "action-visual-caption", visual.caption);
        if (visual.sourceUrl) {
          try {
            const source = new URL(visual.sourceUrl);
            if (source.protocol === "https:") {
              const link = element("a", "", "공식 출처 보기 ↗");
              link.href = source.href;
              link.target = "_blank";
              link.rel = "noopener noreferrer";
              caption.append(document.createTextNode(" "), link);
            }
          } catch (_) { /* A missing source link does not hide the image caption. */ }
        }
        figure.append(image, caption);
        card.appendChild(figure);
      }
      if (Array.isArray(action.links)) {
        const links = element("div", "action-links");
        action.links.forEach((item) => {
          let url;
          try { url = new URL(item.url); } catch (_) { return; }
          if (url.protocol !== "https:") return;
          const link = element("a", "button button-secondary", item.label + " ↗");
          link.href = url.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          links.appendChild(link);
        });
        card.appendChild(links);
      }
      (action.commands || []).forEach((command, commandIndex) => {
        const box = element("div", "command");
        const toolbar = element("div", "command-toolbar");
        const label = element("span", "command-label", command.label || "실행 명령");
        label.id = "command-label-" + index + "-" + commandIndex;
        const copy = copyButton(command.code, action.surface === "codex" ? "AI 대화에 넣을 내용 복사" : command.language === "powershell" ? "명령 복사" : "내용 복사");
        copy.setAttribute("aria-label", action.title + " — " + (command.label || "명령") + " 복사");
        toolbar.append(label, copy);
        const pre = element("pre");
        pre.tabIndex = 0;
        pre.setAttribute("aria-labelledby", label.id);
        pre.appendChild(element("code", "language-" + (command.language || "text"), command.code));
        box.append(toolbar, pre);
        card.appendChild(box);
      });
      if (action.outputExample) {
        const sample = element("div", "output-example");
        sample.append(element("p", "output-example-label", "출력 예시 · 입력하거나 복사하지 마세요"), element("pre", "", action.outputExample));
        card.appendChild(sample);
      }
      if (action.expected) {
        const expected = element("p", "expected");
        expected.append(element("strong", "", "다음으로 가기 전에 확인"), document.createTextNode(action.expected));
        card.appendChild(expected);
      }
      if (Array.isArray(action.recovery) && action.recovery.length) {
        const recovery = element("details", "action-recovery");
        recovery.appendChild(element("summary", "", "막혔을 때 · 화면이 다르거나 이미 완료한 경우"));
        action.recovery.forEach((item) => {
          const entry = element("div", "recovery-entry");
          entry.append(element("h4", "", item.symptom), element("p", "", item.instruction));
          const destination = item.target && step.actions.findIndex((candidate) => candidate.id === item.target);
          if (Number.isInteger(destination) && destination >= 0) {
            const jump = element("button", "text-button", "해당 안내로 이동 → " + step.actions[destination].title.replace(/^\d+[.)]\s*/, ""));
            jump.type = "button";
            jump.addEventListener("click", () => selectAction(step, destination));
            entry.appendChild(jump);
          }
          recovery.appendChild(entry);
        });
        card.appendChild(recovery);
      }
      const confirmation = element("p", "execution-confirmation", "아래 버튼은 안내 위치만 옮깁니다. 실행 결과는 직접 확인하고, 자기점검 항목은 따로 체크하세요.");
      const controls = element("div", "execution-controls");
      const previous = element("button", "button button-secondary", "← 이전 행동");
      previous.type = "button";
      previous.disabled = index === 0;
      previous.addEventListener("click", () => moveCurrentAction(step, -1));
      const next = element("button", "button button-primary", last ? "산출물·자기점검으로 →" : "다음 행동 →");
      next.type = "button";
      next.addEventListener("click", () => {
        if (last) {
          focusSection("notes-heading");
          notify(step.output && step.output.path ? "산출물을 작성하고 아래 자기점검 항목을 직접 확인하세요." : "준비 메모를 남기고 아래 자기점검 항목을 직접 확인하세요.");
        } else moveCurrentAction(step, 1);
      });
      controls.append(previous, next);
      if (last) card.appendChild(element("p", "execution-followup", "이 단계의 마지막 실행입니다. 결과를 확인한 뒤 아래에 기록을 남기고 자기점검을 진행하세요."));
      card.append(confirmation, controls);
      if (focus) { title.focus({ preventScroll: true }); byId("actions-heading").scrollIntoView({ block: "start", behavior: "auto" }); }
    }

    function renderPrompt(step, body) {
      if (!step.prompt || promptIsAction(step)) return;
      const container = section("이 단계의 AI 요청", "실행 중 필요한 요청은 위에서 복사하세요. 단계 전체의 요청을 다시 보려면 아래를 펼치세요.", "prompt-heading");
      const disclosure = element("details", "prompt-disclosure");
      disclosure.appendChild(element("summary", "", "단계 전체 프롬프트 보기"));
      const panel = element("div", "prompt-panel");
      panel.appendChild(element("pre", "", step.prompt));
      const toolbar = element("div", "prompt-toolbar");
      toolbar.append(element("p", "", "복사만 제공하며, AI 서비스로 자동 전송하지 않습니다."), copyButton(step.prompt, "프롬프트 복사", "button button-secondary"));
      panel.appendChild(toolbar);
      disclosure.appendChild(panel);
      container.appendChild(disclosure);
      body.appendChild(container);
    }

    function renderNotes(step, body) {
      const output = step.output || {};
      const hasOutput = typeof output.path === "string" && output.path !== "";
      const container = section(hasOutput ? "나의 기록 · 파일 저장과 별도" : "사전 준비 메모", hasOutput ? "Codex가 만든 실제 파일은 VS Code에서 확인하세요. 이곳은 웹 메모이며, PC의 결과 파일과 자동으로 연결되지 않습니다." : "진행 중 확인한 내용이나 해결할 질문을 적어 두세요.", "notes-heading");
      const label = element("label", "note-label", hasOutput ? "작성 내용 · Markdown" : "준비 메모");
      label.htmlFor = "notes-editor";
      const editor = element("textarea", "notes-editor");
      editor.id = "notes-editor";
      editor.value = getNote(state, step);
      editor.spellcheck = false;
      editor.placeholder = "확인한 내용: …\n나의 판단과 근거: …\n다음에 확인할 질문: …";
      editor.setAttribute("aria-describedby", "note-save-status");
      editor.addEventListener("input", () => { state = withNote(state, step.id, editor.value, guide); persist(); });
      container.append(label, editor);
      const toolbar = element("div", "note-toolbar");
      const saveInfo = element("div");
      const status = element("p", "note-save-status");
      status.id = "note-save-status";
      saveInfo.appendChild(status);
      if (hasOutput) {
        const destination = element("p", "note-destination", "VS Code에서 확인할 실제 결과 파일");
        destination.appendChild(element("br"));
        destination.appendChild(element("code", "file-path", output.path));
        saveInfo.appendChild(destination);
      }
      const save = element("button", "button button-secondary", "이 웹 메모 내려받기");
      save.type = "button";
      save.addEventListener("click", () => {
        const text = getNote(state, step);
        const filename = step.number + "_웹메모.md";
        download(text.endsWith("\n") ? text : text + "\n", filename);
      });
      toolbar.append(saveInfo, save);
      container.appendChild(toolbar);
      const help = element("details", "note-help");
      help.append(element("summary", "", "웹 메모와 결과 파일의 차이"), element("p", "", "이 웹 메모는 브라우저에 보관되며 내려받으면 다운로드 폴더에 별도 파일로 저장됩니다. Codex가 저장한 실제 결과는 위 경로에서 직접 여세요. 메모를 결과에 반영하려면 두 파일의 본문을 비교한 뒤 필요한 내용만 옮기세요."));
      if (output.starter) {
        const starter = element("button", "button button-secondary", "빈 작성양식 내려받기");
        starter.type = "button";
        starter.addEventListener("click", () => { const filename = hasOutput && isSafeRepoPath(output.path) ? output.path.split("/").pop() : step.number + "_작성양식.md"; download(output.starter, filename); });
        help.appendChild(starter);
      }
      container.appendChild(help);
      body.appendChild(container);
    }

    function renderChecks(step, body) {
      const checks = Array.isArray(step.checks) ? step.checks : [];
      if (!checks.length) return;
      const container = section("완료 전 자기점검", "실제로 수행한 항목을 직접 체크하세요. 이 화면은 명령을 실행하거나 결과의 정답 여부를 자동 판정하지 않습니다.", "checks-heading");
      const count = element("span", "section-count");
      count.id = "step-check-count";
      container.firstChild.appendChild(count);
      const list = element("ul", "checks-list");
      checks.forEach((check) => {
        const item = element("li", "check-item");
        const label = element("label");
        const input = element("input");
        input.type = "checkbox";
        input.checked = state.checks[check.id] === true;
        input.dataset.checkId = check.id;
        input.addEventListener("change", () => { state = withCheck(state, check.id, input.checked, guide); persist(); updateProgress(); });
        label.append(input, element("span", "", check.label));
        item.appendChild(label);
        list.appendChild(item);
      });
      container.appendChild(list);
      body.appendChild(container);
    }

    function renderStep(focus) {
      const index = guide.steps.findIndex((step) => step.id === state.currentStep);
      const step = guide.steps[index];
      const planning = ["setup", "analysis", "design"].includes(step.id);
      byId("case-second-label").textContent = planning ? "과정 구성" : "참석";
      byId("attended-count").textContent = planning ? "4" : String(guide.course.attended);
      byId("case-second-unit").textContent = planning ? "차시" : "명";
      byId("case-third-label").textContent = planning ? "계획 시간" : "미참석";
      byId("absent-count").textContent = planning ? "12" : String(guide.course.absent);
      byId("case-third-unit").textContent = planning ? "시간" : "명";
      document.title = step.number + " " + step.title + " · " + guide.title;
      byId("step-number").textContent = "STEP " + step.number;
      byId("step-duration").textContent = step.duration || "";
      byId("step-duration").hidden = !step.duration;
      byId("current-position").textContent = "현재 " + (index + 1) + " / " + guide.steps.length + "단계";
      byId("step-title").textContent = step.title;
      byId("step-goal").textContent = step.goal;
      byId("step-context").textContent = step.context;
      const outcome = byId("step-outcome");
      outcome.replaceChildren();
      if (step.output && step.output.path) {
        outcome.appendChild(element("span", "outcome-label", "이번 단계에서 남길 파일"));
        const row = element("div", "output-path-row");
        row.append(element("code", "file-path", step.output.path), copyButton(step.output.path, "경로 복사"));
        outcome.appendChild(row);
      } else if (index === 0 && guide.repository) {
        const notice = repositoryNotice(guide.repository);
        outcome.append(element("span", "outcome-label", notice.label), element("p", "", notice.body));
      }
      const body = byId("step-body");
      body.replaceChildren();
      renderActions(step, body);
      renderMaterials(step, body);
      renderPrompt(step, body);
      renderNotes(step, body);
      renderChecks(step, body);
      if (Array.isArray(step.notes) && step.notes.length) {
        const notes = section("기억할 점", "", "reminders-heading");
        const list = element("ul", "notes-list");
        step.notes.forEach((note) => list.appendChild(element("li", "", note)));
        notes.appendChild(list);
        body.appendChild(notes);
      }
      byId("previous-step").disabled = index === 0;
      byId("previous-step").setAttribute("aria-label", index > 0 ? "이전 단계: " + guide.steps[index - 1].title : "이전 단계 없음");
      byId("next-step").textContent = index === guide.steps.length - 1 ? "전체 기록 내려받기" : "다음 단계 · " + guide.steps[index + 1].number + " " + guide.steps[index + 1].title.split(" · ")[0] + " →";
      byId("next-step").setAttribute("aria-label", index === guide.steps.length - 1 ? "전체 실습 기록 Markdown 내려받기" : "다음 단계: " + guide.steps[index + 1].title);
      byId("loading-state").hidden = true;
      byId("step-content").hidden = false;
      renderActionCard(step, false);
      updateProgress();
      updateSaveStatus();
      if (focus) { byId("step-title").focus({ preventScroll: true }); byId("main-content").scrollIntoView({ block: "start", behavior: "auto" }); }
    }

    function goTo(stepId, focus) {
      if (!guide.steps.some((step) => step.id === stepId)) return;
      const changed = state.currentStep !== stepId;
      state = withStep(state, stepId, guide);
      persist();
      const hash = "#" + encodeURIComponent(stepId);
      if (root.location.hash !== hash) {
        try { root.history.pushState(null, "", hash); } catch (_) { root.location.hash = hash; }
      }
      if (changed || focus) renderStep(focus);
    }

    function exportAll() { download(exportMarkdown(state, guide), "HRD_AI_전체실습기록.md"); }
    byId("export-all").addEventListener("click", exportAll);
    byId("step-select").addEventListener("change", (event) => goTo(event.target.value, true));
    byId("previous-step").addEventListener("click", () => { const index = guide.steps.findIndex((step) => step.id === state.currentStep); if (index > 0) goTo(guide.steps[index - 1].id, true); });
    byId("next-step").addEventListener("click", () => { const index = guide.steps.findIndex((step) => step.id === state.currentStep); if (index < guide.steps.length - 1) goTo(guide.steps[index + 1].id, true); else exportAll(); });
    byId("reset-progress").addEventListener("click", () => {
      if (!root.confirm("현재 실습의 실행 위치, 메모와 자기점검 기록을 초기화할까요? 필요한 기록은 먼저 ‘전체 기록 내려받기’로 보관하세요. 내려받은 파일은 삭제되지 않습니다.")) return;
      state = createState(guide);
      persist();
      try { root.history.replaceState(null, "", "#" + encodeURIComponent(state.currentStep)); } catch (_) { root.location.hash = "#" + encodeURIComponent(state.currentStep); }
      renderStep(true);
      notify("브라우저의 실습 기록을 초기화했습니다.");
    });
    root.addEventListener("hashchange", () => {
      const stepId = stepFromHash(root.location.hash, guide);
      if (stepId && stepId !== state.currentStep) { state = withStep(state, stepId, guide); persist(); renderStep(true); }
    });
    renderNavigation();
    renderStep(false);
    if (migratedRecord) {
      persist();
      notify("이전 메모와 자기점검을 보존하고 안내 위치를 새 행동에 연결했습니다. 새 안내의 시작 화면을 확인하세요.");
    }
    try { root.history.replaceState(null, "", "#" + encodeURIComponent(state.currentStep)); } catch (_) { /* file:// can restrict History API; the saved current step still works. */ }
  }
})(typeof window !== "undefined" ? window : globalThis);
