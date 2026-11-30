(function () {
  "use strict";
  var notice = document.getElementById("copy-status");

  function say(message) {
    if (notice) notice.textContent = message;
  }

  function selectCode(element) {
    if (!window.getSelection || !document.createRange) return false;
    var selection = window.getSelection();
    if (!selection) return false;
    var range = document.createRange();
    range.selectNodeContents(element);
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  }

  async function copy(element) {
    var value = element.textContent;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch (_) { /* file:// 또는 조직의 클립보드 정책에서는 수동 복사를 안내한다. */ }
    }
    var field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.setAttribute("aria-label", "복사할 코드");
    field.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.appendChild(field);
    field.select();
    var copied = false;
    try { copied = Boolean(document.execCommand && document.execCommand("copy")); }
    catch (_) { copied = false; }
    field.remove();
    return copied;
  }

  document.querySelectorAll("button[data-copy-code]").forEach(function (button) {
    button.addEventListener("click", async function () {
      var element = document.getElementById(button.getAttribute("data-copy-code"));
      if (!element) {
        say("복사할 코드를 찾지 못했습니다. 페이지를 새로 열어 주세요.");
        return;
      }
      button.disabled = true;
      try {
        if (await copy(element)) {
          say("코드를 복사했습니다. 안내된 실행 위치에 붙여넣으세요.");
        } else if (selectCode(element)) {
          say("브라우저가 자동 복사를 허용하지 않아 코드를 선택했습니다. Ctrl+C로 복사하세요.");
        } else {
          say("브라우저가 자동 복사를 허용하지 않습니다. 코드 블록을 직접 선택하고 Ctrl+C로 복사하세요.");
        }
      } finally {
        button.disabled = false;
      }
    });
  });
}());
