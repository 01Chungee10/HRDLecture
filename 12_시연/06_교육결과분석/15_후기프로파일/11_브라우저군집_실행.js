// Execute the displayed clustering snippet against the two downloadable inputs.
(() => {
  const button = document.getElementById("run-python-cluster");
  const status = document.getElementById("cluster-run-status");
  const output = document.getElementById("cluster-run-output");
  const download = document.getElementById("cluster-run-download");
  const runtimeBase = new URL(button.dataset.runtimeUrl || "12_Pyodide/", document.baseURI).href;
  let runtime;
  let resultURL;

  async function initializePython() {
    if (typeof window.loadPyodide !== "function") {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = runtimeBase + "pyodide.js";
        script.onload = resolve;
        script.onerror = () => {
          script.remove();
          reject(new Error("Python 실행 환경을 내려받을 수 없습니다."));
        };
        document.head.append(script);
      });
    }
    return window.loadPyodide({ indexURL: runtimeBase });
  }

  async function readInput(selector) {
    const url = document.querySelector(selector).href;
    const filename = decodeURIComponent(new URL(url).pathname.split("/").pop());
    const response = await fetch(url, { mode: "same-origin" });
    if (!response.ok) throw new Error(filename + " 읽기 실패 (HTTP " + response.status + ")");
    return { filename, bytes: new Uint8Array(await response.arrayBuffer()) };
  }

  button.addEventListener("click", async () => {
    if (location.protocol === "file:") {
      status.textContent = "로컬 HTML에서는 아래의 Python 코드와 입력 파일 두 개를 같은 폴더에 저장해 실행하세요. 공개 강의 페이지에서는 바로 실행할 수 있습니다.";
      return;
    }
    button.disabled = true;
    output.hidden = true;
    output.textContent = "";
    download.hidden = true;
    download.removeAttribute("href");
    if (resultURL) URL.revokeObjectURL(resultURL);
    try {
      if (!runtime) {
        status.textContent = "브라우저용 Python 환경을 내려받는 중…";
        runtime = await initializePython();
      }
      status.textContent = "가상 반응설문과 문장 임베딩을 읽는 중…";
      const inputs = await Promise.all([readInput("[data-survey-input]"), readInput("[data-embedding-input]")]);
      for (const { filename, bytes } of inputs) runtime.FS.writeFile(filename, bytes);
      status.textContent = "Python으로 군집을 계산하는 중…";
      const lines = [];
      runtime.setStdout({ batched: line => lines.push(line) });
      runtime.setStderr({ batched: line => lines.push(line) });
      const scope = runtime.runPython("dict(__name__='__main__')");
      try {
        await runtime.runPythonAsync(document.getElementById("cluster-python").textContent, { globals: scope });
      } finally {
        scope.destroy();
        output.textContent = lines.join("\n");
      }
      const csv = runtime.FS.readFile("후기군집실습/문장별_군집.csv");
      resultURL = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      download.href = resultURL;
      download.hidden = false;
      output.hidden = false;
      status.textContent = "계산 완료. 아래에서 군집별 건수와 대표 문장을 확인하세요.";
    } catch (error) {
      output.textContent += (output.textContent ? "\n" : "") + String(error);
      output.hidden = false;
      status.textContent = "실행을 마치지 못했습니다. 다시 누르거나 아래의 코드와 입력 파일로 로컬 Python에서 실행하세요.";
    } finally {
      button.disabled = false;
    }
  });
})();
