# Clone 후 단계별 실습 — Windows · VS Code · Codex CLI

**이 문서는 처음 Clone한 학습자가 VS Code의 PowerShell과 Codex CLI를 오가며, ADDIE의 5단계와 적용계획을 실제 파일로 남기는 실행 안내다.** [실습페이지](../09_실습가이드/01_실습페이지.html)와 같은 순서로 진행한다. 각 행동에 작업 위치, 복사할 내용, 확인할 결과가 있다.

아직 도구 설치·Clone·Codex 로그인을 하지 않았다면 [07_Windows_환경설정.md](07_Windows_환경설정.md)의 **00 준비를 먼저 끝낸다.** 수업 환경은 Windows PowerShell 5.1, Python **3.11.9**, Git, Node.js, VS Code, Codex CLI다. Python 실습에는 표준 라이브러리를 사용하며, 평가 45분은 제공된 R 분석결과를 읽어 완료한다.

## 시작 전에: 두 입력창을 구분한다

| 표시된 위치 | 붙여넣을 내용 | 다음 상태 |
|---|---|---|
| VS Code → 터미널의 `PS ...\HRDLecture>` | `powershell` 코드 블록 | 명령의 실행 결과가 나타남 |
| `codex.cmd ...` 실행 후 Codex 대화 입력창 | “Codex 대화에 붙여넣기” 요청문 | Codex가 지정 파일을 읽고 초안·코드를 저장함 |
| Codex 대화 입력창에서 `/exit` | 종료 명령 한 줄 | PowerShell의 `PS ...>`로 돌아옴 |
| 브라우저의 개발·운영 화면 | 설명된 버튼과 입력란 조작 | 실제 건수·답변·다운로드 변화를 관찰함 |
| VS Code 편집기 | 결과 검토·사람의 판단 수정 후 `Ctrl+S` | 파일 본문에 수정 내용이 저장됨 |

한 행동씩 실행하고 **기대 결과를 확인한 다음** 넘어간다. PowerShell 블록은 & { ... } 전체를 한 번에 붙여넣는다. 필수 파일의 누락·빈 내용·읽기 오류 또는 명령 실패에서 멈추면 해결 전에는 다음 행동을 완료로 처리하지 않는다. 터미널 명령과 Codex 요청문은 서로 다른 입력창에 붙여넣는다. 모든 단계의 요청은 VS Code에서 실행한 Codex CLI 입력창에 보낸다.

### 00 준비가 완료됐는지 확인

**작업 위치:** Windows에서 연 VS Code의 PowerShell 터미널. 준비 문서의 기본 Clone 위치는 사용자 폴더 아래 `Github\HRDLecture`다. 이미 다른 위치를 회사 승인 아래 사용한다면 아래 hrdRepoPath 값만 그 실제 경로로 바꾼 뒤 블록 전체를 실행한다. 폴더 이동·버전 검사 실패 시 브라우저를 열지 않고 멈춘다.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdRepoPath = Join-Path (Join-Path $env:USERPROFILE 'Github') 'HRDLecture'
    if (-not (Test-Path -LiteralPath $hrdRepoPath -PathType Container)) { throw 'STOP: The approved HRDLecture folder does not exist.' }
    Set-Location -LiteralPath $hrdRepoPath -ErrorAction Stop
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) { throw 'STOP: This is not the cloned repository root.' }
    Get-Location
    git status --short --branch
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Git status failed.' }
    py -3.11 '09_실습가이드/08_환경점검.py'
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Resolve the environment checks in 00 preparation.' }
    $hrdGuidePath = '09_실습가이드/01_실습페이지.html'
    $hrdGuideText = Get-Content -LiteralPath $hrdGuidePath -Raw -Encoding UTF8 -ErrorAction Stop
    if ([string]::IsNullOrWhiteSpace($hrdGuideText)) { throw 'STOP: The guide file is empty.' }
    Start-Process -FilePath (Resolve-Path -LiteralPath $hrdGuidePath -ErrorAction Stop).Path -ErrorAction Stop
}
```

**기대 결과:** 현재 폴더 끝이 `HRDLecture`, 브랜치는 `practice/my-hrd`, Python은 **3.11.9**다. 환경 점검의 필수 항목이 모두 통과하고 브라우저에 00~06 안내가 열린다. 이 자동 점검은 Codex 로그인·실제 샌드박스 권한을 대신 확인하지 않는다. Python 버전이 다르거나 명령을 찾지 못하면 준비 문서의 해당 도구 설치·터미널 다시 열기 절차를 먼저 완료한다. Codex 로그인은 00 준비에서 완료한 상태여야 한다.

`Test-Path`의 `True`는 파일 존재만 확인한다. `Get-Content`와 편집기로 본문을 열어 판단이 기록되어 있는지 확인한다. 처음 만든 결과 파일은 Git 추적 전이므로 `git status`에 `??`로 표시되며 `git diff`는 비어 있을 수 있다.

## 학습 목표와 파일 인계

실제 특강은 HRD 담당자 **6명·180분**이다. 사례는 `SYN_COURSE_AI_LEADER_2026_01` 하나이며 **가상 리더 240명·8개 맥락별 30명·4차시 12시간**이다. 과정명은 “AI로 판단·코칭·협업을 개선하는 리더 업무활용 과정”이다. 공개 사업 맥락을 참고한 전량 가상 자료이며 실제 기업의 인원·문제·교육효과를 진단한 자료가 아니다.

| 단계 | 시간 | 이번 단계의 목표 | 다음 단계에 넘기는 결과 |
|---|---:|---|---|
| 01 요구분석 | 25분 | 요청의 근거·가정·미확인을 구분 | `08_실습산출물/01_요구분석_내결과.md` |
| 02 설계 | 20분 | 행동목표·과제·평가를 정렬 | `08_실습산출물/02_과정기획_내결과.md` |
| 03 개발 | 35분 | 기본 화면 사본에 미답변 기능 추가 | `08_실습산출물/03_기능수정_내기록.md` |
| 04 운영 | 20분 | 출결의 분모와 실제 질문 처리 기록 | `08_실습산출물/04_운영일지_내결과.md` |
| 05 평가 | 45분 | 결과표·원문에 근거한 평가보고 | `08_실습산출물/05_평가보고_내결과.md` |
| 06 적용 | 15분 | 내 업무의 다음 행동 하나 결정 | `08_실습산출물/06_적용계획_내결과.md` |

위 160분에 도입 10분과 개발 후 휴식 10분을 더해 180분이다. 준비는 수업 전에 마친다. 강사 시연과 짧은 판단 활동을 포함한 시간이며, 개인이 모든 코딩·분석을 독립 수행하면 추가 시간이 필요할 수 있다.

개발 코드 사본은 상대경로를 유지하도록 `03_개발/02_기본화면_내수정.html`에 둔다. 매 단계의 판단 기록은 위 표의 **08 결과 파일 하나**에 저장한다. 원본 HTML·CSV·분석결과는 읽기 자료다.

### 사례 시점에 맞는 입력만 사용

| 단계 | 사례 속 시점 | 이번 판단에 사용하는 입력 |
|---|---|---|
| 요구분석·설계 | 2026-07-27까지 | 배경·사전명부·요청·사전 설계 규칙 |
| 개발 | 과정 전 화면 준비 | 화면 검사에 필요한 가상 운영 종료 데이터 |
| 운영 | 8월 가상 과정 운영 후 | 출결·질문·과제와 실제 로컬 관찰 |
| 평가 | 11월 2일 추적 후 | 제공된 분석결과·주관식 원문 |

설계의 초대 96명은 계획이다. 운영 결과의 참석 90명·불참 150명·수료 74명·부분참석 16명·초대 후 불참 6명·미초대 144명은 사전 요구분석의 근거로 되돌려 쓰지 않는다.

## 01 요구분석 · 근거와 가정

**목표:** 사전 자료 3개를 읽어 근거·가정·미확인을 구분한 요구분석 결과 파일 1개를 저장한다.

**시간:** 25분 · 입력 확인 5분 + 초안 10분 + 판단 5분 + 저장 확인 5분

**사례 시점:** 가상 사례의 시간을2026-07-27에 둔다. 리더240명과 요청8건의 사전 정보만 읽는다. 교육을 원한다는 요청은 현재 수행 격차나 원인을 입증하지 않는다. 화면 전체에 보이는 운영 결과도 지금의 요구분석 근거로 사용하지 않는다.

**저장할 파일:** `08_실습산출물/01_요구분석_내결과.md`

### 1. 사전 입력과 시작 위치를 확인한다

작업 위치: HRDLecture를 연 VS Code → 터미널 → 새 터미널의 PowerShell. 아래 코드를 붙여넣어 루트 파일과 사전 CSV만 확인한다. Get-Location이 다른 폴더면 00 준비에서 연 HRDLecture 폴더로 돌아온다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '01_요구분석/01_사업과조직_배경.md'
    Assert-HrdFile '01_요구분석/02_전체리더_사전명부.csv'
    Assert-HrdFile '01_요구분석/03_교육요구_요청.csv'

    Get-Location
    Test-Path -LiteralPath "00_시작하기.md"
    code.cmd --reuse-window "01_요구분석/01_사업과조직_배경.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
    $hrdBaseline = @(Import-Csv -LiteralPath "01_요구분석/02_전체리더_사전명부.csv" -Encoding UTF8 -ErrorAction Stop)
    $hrdRequests = @(Import-Csv -LiteralPath "01_요구분석/03_교육요구_요청.csv" -Encoding UTF8 -ErrorAction Stop)
    [pscustomobject]@{Leaders=$hrdBaseline.Count; UniqueLeaders=@($hrdBaseline.leader_id | Sort-Object -Unique).Count; DuplicateIds=@($hrdBaseline | Group-Object leader_id | Where-Object Count -gt 1).Count; Requests=$hrdRequests.Count}
    $hrdBaseline | Group-Object baseline_date | Select-Object Name,Count
    $hrdBaseline | Group-Object business_context_code | Select-Object Name,Count
    $hrdRequests | Select-Object request_id,business_context_code,fictional_request | Format-List
}
```

**확인할 결과:** 루트 확인은 True, 기준일은 2026-07-27, 리더 240명·고유 ID 240개·중복 0개, 맥락 8개가 각각 30명, 요청 8건이 표시된다.

### 2. Codex CLI를 연다

작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트가 아니면 Codex를 시작하지 않는다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }

    Get-Location
    codex.cmd --sandbox workspace-write --ask-for-approval on-request
    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }
}
```

**확인할 결과:** PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다.

### 3. 사전 근거로 요구분석 파일을 작성한다

작업 위치: 직전에 연 Codex 대화 입력창. 아래 요청 전체를 붙여넣고 실행한다. 이 단계에서 쓰는 파일은 08의 요구분석 결과 하나다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
현재 VS Code에서 연 HRDLecture 저장소를 사용하는 Codex CLI다.
가상 과정 ID는 SYN_COURSE_AI_LEADER_2026_01이며 사례 기준일은 2026-07-27이다.
다음 파일을 직접 읽어라. 요구분석 근거는 이 사전 자료 3개로 제한한다.
- 01_요구분석/01_사업과조직_배경.md
- 01_요구분석/02_전체리더_사전명부.csv
- 01_요구분석/03_교육요구_요청.csv
작성 구조만 참고할 파일: 01_요구분석/05_요구분석_작성양식.md
쓰기 허용 파일: 08_실습산출물/01_요구분석_내결과.md
그 파일이 있으면 먼저 읽고 내가 작성한 판단을 보존하며 보완하라.

leader_id 고유 수, 중복, baseline_date, business_context_code별 수, request_id 수를 실제로 확인하라.
가상 리더 240명·8개 맥락별 30명과 실제 HRD 특강 학습자 6명을 구분하라.
모든 집계에는 사용 파일·열·분모를 적고 실행하지 못한 확인은 미확인으로 남겨라.
8월 출결·수료·사후 퀴즈·POST 평가·분석결과와 교수자 자료는 읽거나 추측하지 마라.
요청은 원하는 변화이며 현재 수행 실패나 원인을 입증한 자료가 아니다.

공통 요구를 최대 4개 우선순위로 묶어 다음 표를 작성하라.
요청 ID / 원하는 행동 / 확인한 사실·요청·설계 가정 / 미확인 격차와 원인 /
교육에서 연습할 일 / 교육 외 조치·담당 역할 / 추가 확인 질문.
8개 맥락에서 달리 쓸 과제 소재와 공통으로 유지할 행동을 구분하라.
교육 외 확인사항 3개 이상, 설계에 넘길 범위와 아직 주장할 수 없는 내용을 적어라.
공개 사업 맥락을 실제 기업의 조직구조·역량 부족·교육효과로 해석하지 마라.

초안을 위 쓰기 허용 파일에 실제로 저장하고 저장 경로와 핵심 판단을 보여라.
내가 검토할 쟁점 1개를 질문하라. 내가 뒤이어 수정 판단을 보내면 같은 파일에 반영하라.
다른 원본·CSV·예시답안은 수정하지 마라. Git 커밋과 외부 전송은 수행하지 마라.
```

**확인할 결과:** Codex가 지정된 사전 파일을 읽고 08_실습산출물/01_요구분석_내결과.md를 저장한다. 표에 요청 ID와 사실·요청·가정·미확인이 구분되어 있다.

### 4. 원인 단정 한 문장을 사람의 판단으로 고친다

작업 위치: 같은 Codex 대화 입력창. SYN_REQ_06의 요청과 초안 행을 직접 비교한 뒤 아래 수정 요청을 보낸다. 실제 수행 격차를 입증한 것처럼 쓴 문장이 있는지 판단하고 수정 전후와 이유를 남긴다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
SYN_REQ_06의 원문과 방금 작성한 행을 다시 대조해 주세요.
내 판단: 교육 요청만으로 현재 수행 실패나 그 원인을 확정할 수 없습니다.
이를 단정한 문장이 있으면 미확인으로 고치고, 교육에서 연습할 행동 1개·교육 외 조치 1개·추가 질문 1개를 제시해 주세요.
요청 원문과 연결한 수정 전→수정 후·수정 이유를
08_실습산출물/01_요구분석_내결과.md의 마지막에 기록하고 저장해 주세요.
단정한 문장이 없었다면 확인한 행과 유지한 이유를 기록해 주세요.
```

**확인할 결과:** 교육에서 연습할 행동 1개, 교육 외 조치 1개, 추가 질문 1개와 내가 고친 이유가 같은 결과 파일에 기록된다.

### 5. Codex를 종료하고 PowerShell로 돌아온다

작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.

**Codex 대화의 종료 명령**

```text
/exit
```

**확인할 결과:** VS Code 터미널에 PS ...\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다.

### 6. 저장한 파일을 열고 변경 범위를 확인한다

작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/01_요구분석_내결과.md'

    Test-Path -LiteralPath "08_실습산출물/01_요구분석_내결과.md"
    Get-Content -LiteralPath "08_실습산출물/01_요구분석_내결과.md" -Encoding UTF8 -ErrorAction Stop
    code.cmd --reuse-window "08_실습산출물/01_요구분석_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
    git status --short --untracked-files=all
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff -- "08_실습산출물/01_요구분석_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --cached -- "08_실습산출물/01_요구분석_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --name-only -- "01_요구분석" "04_운영" "05_평가"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
}
```

**확인할 결과:** 필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다.

### 7. 내 결과를 예시와 비교해 설계로 넘긴다

작업 위치: VS Code PowerShell에서 아래 두 파일을 열고 편집기에서 비교한다. 내 결과를 먼저 읽은 뒤 예시의 우선순위와 다른 이유를 한 문장 적고 Ctrl+S로 저장한다. 예시를 사용했다면 그 사실을 결과에 표시한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/01_요구분석_내결과.md'
    Assert-HrdFile '01_요구분석/06_요구분석_예시답안.md'

    code.cmd --reuse-window "08_실습산출물/01_요구분석_내결과.md" "01_요구분석/06_요구분석_예시답안.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
    Get-Content -LiteralPath "08_실습산출물/01_요구분석_내결과.md" -Encoding UTF8 -ErrorAction Stop
}
```

**확인할 결과:** 내 결과에 설계로 넘길 행동·요청 ID·교육 외 확인 질문이 있고, 예시와 다른 판단의 이유가 남아 있다.

### 단계 완료 기준

- 7/27까지의 사전 입력만 사용했고240명·8개 맥락을 확인했다.
- 우선순위에 요청ID를 붙이고 사실·요청·가정·미확인을 구분했다.
- 교육 행동과 교육 외 조치·추가 질문을 각각 적었다.
- 내가 고친 문장·이유와 설계로 넘길 범위를01_요구분석_내결과.md에 저장했다.

사전 단계의 근거는 지정한 3개 입력뿐이다. 가이드에 먼저 보이는 운영 인원이나 평가 결과를 요구분석 근거로 되돌려 쓰지 않는다.

복사한 요청문은 Codex 대화에 입력한다. PowerShell은 명령을 실행하는 곳이며 한국어 요청문을 붙여넣는 곳이 아니다.

예시답안은 직접 초안을 만든 다음 비교한다. 예시를 참고한 범위와 내 판단을 구분한다.

## 02 설계 · 목표와 평가 연결

**목표:** 내 요구분석을 행동목표·과제·평가로 연결하여 4차시 12시간의 과정기획 파일 1개를 저장한다.

**시간:** 20분 · 입력 3분 + 초안 8분 + 목표 수정 4분 + 확인 5분

**사례 시점:** 내 요구분석표를 받아7/27까지의 사전 정보로 가상 과정을 기획한다. 8/3·4·6·7에 각3시간, 계획 초대96명이다. 사전에는 출결 규칙을 정하고 운영 후의 실제 인원은 다음 단계에서 확인한다.

**저장할 파일:** `08_실습산출물/02_과정기획_내결과.md`

### 1. 요구분석 결과와 사전 설계 입력을 연다

작업 위치: VS Code의 PowerShell, HRDLecture 저장소 루트. 이전 결과가 없으면 01 단계로 돌아가 실제 파일을 저장한다. 참석 판정 문서는 아래 코드가 출력하는 1~3절만 설계 입력으로 사용한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/01_요구분석_내결과.md'
    Assert-HrdFile '02_설계/01_교육과정_설계서.md'
    Assert-HrdFile '02_설계/02_목표활동평가_정렬표.md'
    Assert-HrdFile '02_설계/08_참석과수료_판정기준.md'
    Assert-HrdFile '02_설계/04_측정시점_계획.csv'

    Test-Path -LiteralPath "08_실습산출물/01_요구분석_내결과.md"
    Get-Content -LiteralPath "08_실습산출물/01_요구분석_내결과.md" -Encoding UTF8 -ErrorAction Stop
    code.cmd --reuse-window "02_설계/01_교육과정_설계서.md" "02_설계/02_목표활동평가_정렬표.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
    $hrdRuleText = Get-Content -LiteralPath "02_설계/08_참석과수료_판정기준.md" -Raw -Encoding UTF8 -ErrorAction Stop
    ($hrdRuleText -split '(?m)^## 4\.')[0]
    Import-Csv -LiteralPath "02_설계/04_측정시점_계획.csv" -Encoding UTF8 -ErrorAction Stop | Format-Table -AutoSize
}
```

**확인할 결과:** 내 요구분석 파일이 존재하고, 사전 규칙에서 참석시간>0과 수료 9.6시간 이상을 읽을 수 있다. 운영 후 집계는 이 단계에 사용하지 않는다.

### 2. Codex CLI를 연다

작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트와 필요한 앞 단계 결과가 없거나 비어 있거나 읽히지 않으면 Codex를 시작하지 않는다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/01_요구분석_내결과.md'

    Get-Location
    codex.cmd --sandbox workspace-write --ask-for-approval on-request
    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }
}
```

**확인할 결과:** PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다.

### 3. 요구와 목표를 연결한 기획안을 저장한다

작업 위치: Codex 대화 입력창. 아래 요청을 붙여넣고, 실제로 저장했다고 보고한 경로가 이번 단계의 결과 경로인지 확인한다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
HRDLecture 저장소에서 내 요구분석을 다음 단계의 기획안으로 연결하라.
먼저 08_실습산출물/01_요구분석_내결과.md의 존재와 내용을 확인하라.
파일이 없으면 초안을 꾸며 이어가지 말고 01 단계를 먼저 완료해야 한다고 알려라.
내 결과를 읽은 다음 아래 설계 입력을 직접 읽어라.
- 02_설계/01_교육과정_설계서.md
- 02_설계/02_목표활동평가_정렬표.md
- 02_설계/03_다면평가_문항.csv
- 02_설계/04_측정시점_계획.csv
- 02_설계/08_참석과수료_판정기준.md의 1~3절 사전 규칙만
- 02_설계/06_한장기획안_작성양식.md의 작성 구조
쓰기 허용 파일: 08_실습산출물/02_과정기획_내결과.md
기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완하라.

과정 ID는 SYN_COURSE_AI_LEADER_2026_01이다.
사례 시점은 2026-07-27이며 가상 리더 240명·8개 맥락별 30명, 초대 계획은 96명이다.
8/3·4·6·7 각 180분, 4차시 합계 720분=12시간으로 기획하라.
실제 HRD 특강 6명·180분과 구분하고 미래 실제 출결·사후 결과를 기획 근거로 쓰지 마라.
요구 ID→행동목표→차시 활동→산출물→판정 기준→q문항 ID를 4행으로 연결하라.
목표에는 조건·관찰할 수 있는 행동·산출물을 넣고 각 차시의 활동 시간 합을 확인하라.
출결상 수료(9.6시간 이상), 과제 성취, 현업 행동 평가를 따로 적어라.
PRE1·PRE2·PRE3·POST1·POST2의 날짜를 원본 계획에서 확인하라.
자기평가와 외부 다면평가를 분리하고 문항이 가상 척도임을 표시하라.
개발에 넘길 것은 과정 정보·일정·자료·질문/과제 화면과 미답변 목록·건수·답변 후 갱신 요구다.
교육 외 확인사항과 설계 가정을 남겨라.

위 쓰기 허용 파일에 기획안 초안을 실제로 저장하고 저장 경로와 검토할 목표 1개를 보여라.
내가 보내는 목표 수정 판단을 같은 파일에 반영하라. 원본·CSV·앞 단계 결과는 수정하지 마라.
Git 커밋과 외부 전송은 수행하지 마라.
앞 단계 결과 08_실습산출물/01_요구분석_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라.
```

**확인할 결과:** 08_실습산출물/02_과정기획_내결과.md에 목표 4행, 4차시 일정, 활동별 시간, 판정기준과 개발 요구가 저장된다.

### 4. 추상적인 목표를 수행 가능한 목표로 고친다

작업 위치: 같은 Codex 대화 입력창. 초안의 목표 하나를 읽고 아래 수정 기준이 자신의 요구분석에 맞는지 판단한다. 맞지 않으면 요청문의 행동과 산출물만 자신의 판단으로 바꾸어 보낸다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
목표 중 "이해한다"처럼 관찰하기 어려운 표현이 있으면 하나를 골라 다음 기준으로 고쳐 주세요.
내 수정 기준: 가상 업무 사례와 AI 초안이 주어졌을 때, 근거 2개와 예외 조건 1개를 확인하고 판단 메모를 작성한다.
내 요구분석의 요청 ID와 연결이 맞는지 먼저 확인하고, 맞지 않으면 그 이유와 적합한 행동목표를 제시해 주세요.
수정 전→수정 후, 산출물의 확인 기준, 내가 채택할 때 확인할 이유를 같은 기획안에 기록해 주세요.
각 차시 180분·전체 720분도 다시 확인해 08_실습산출물/02_과정기획_내결과.md에 저장해 주세요.
```

**확인할 결과:** 수정한 목표에 조건·행동·산출물·확인 기준이 있고 수정 이유가 기록된다. 네 차시는 각각 180분, 전체는 720분이다.

### 5. Codex를 종료하고 PowerShell로 돌아온다

작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.

**Codex 대화의 종료 명령**

```text
/exit
```

**확인할 결과:** VS Code 터미널에 PS ...\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다.

### 6. 저장한 파일을 열고 변경 범위를 확인한다

작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/02_과정기획_내결과.md'

    Test-Path -LiteralPath "08_실습산출물/02_과정기획_내결과.md"
    Get-Content -LiteralPath "08_실습산출물/02_과정기획_내결과.md" -Encoding UTF8 -ErrorAction Stop
    code.cmd --reuse-window "08_실습산출물/02_과정기획_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
    git status --short --untracked-files=all
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff -- "08_실습산출물/02_과정기획_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --cached -- "08_실습산출물/02_과정기획_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --name-only -- "01_요구분석" "02_설계" "04_운영" "05_평가"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
}
```

**확인할 결과:** 필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다.

### 단계 완료 기준

- 요구ID→목표→활동→산출물→판정기준→문항을 연결했다.
- 4차시×180분=720분과 사전·사후5개 측정시점을 확인했다.
- 출결 수료·과제 성취·현업 행동을 구분했고 미래 결과를 기획 근거로 쓰지 않았다.
- 수정 이유와 개발 요구를02_과정기획_내결과.md에 저장했다.

수료 기준 9.6시간은 9시간 36분이다. 화면에서 반올림한 표시값으로 수료를 판정하지 않는다.

내 요구분석 파일이 없는 경우의 기본 경로는 01 단계로 돌아가 작성하는 것이다. 강사 안내로 예시를 사용했다면 기획안에 예시 입력 사용을 명시한다.

초대 계획 96명은 사전 계획이다. 실제 참석·수료 수와 교육효과는 이 단계의 설계 근거가 아니다.

## 03 개발 · 미답변 기능 추가

**목표:** 기본 HTML의 사본에 미답변 필터 하나를 추가하고, 코드 검사·브라우저 관찰을 구분한 기록 파일을 저장한다.

**시간:** 35분 · 사본 3분 + 기능 추가 12분 + 코드 검사 5분 + 화면 관찰 10분 + 기록 5분

**사례 시점:** 가상 과정 시작 전의 화면을 개발하되, 기능 확인용으로 운영 종료 상태를 담은 가상 데이터를 미리 연다. 240명·참석90명·불참150명은 검증용 데이터이며 앞 단계의 사전 근거로 되돌려 쓰지 않는다.

**저장할 파일:** `08_실습산출물/03_기능수정_내기록.md`

### 1. 기본 화면을 같은 폴더의 개인 사본으로 복사한다

작업 위치: VS Code PowerShell, HRDLecture 저장소 루트. 이전 기획안이 존재하는지 확인하고 아래 복사 명령을 실행한다. 기존 내수정 파일이 있으면 덮어쓰지 않고 이어서 사용한다. 앞 단계 기획안이 없거나 비어 있거나 읽기·복사가 실패하면 블록이 멈춘다. 오류를 해결한 뒤 다시 실행하며 빈 편집기에서 완료 처리하지 않는다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/02_과정기획_내결과.md'
    Assert-HrdFile '03_개발/02_기본화면.html'
    Assert-HrdFile '03_개발/06_실습화면_데이터.js'
    Assert-HrdFile '03_개발/01_운영웹_요구명세.md'

    Test-Path -LiteralPath "08_실습산출물/02_과정기획_내결과.md"
    Get-Content -LiteralPath "08_실습산출물/02_과정기획_내결과.md" -Encoding UTF8 -ErrorAction Stop
    if (-not (Test-Path -LiteralPath "03_개발/02_기본화면_내수정.html")) {
      Copy-Item -LiteralPath "03_개발/02_기본화면.html" -Destination "03_개발/02_기본화면_내수정.html" -ErrorAction Stop
    } else {
      Write-Output "기존 내수정 파일을 보존합니다. 그 파일에서 이어서 진행하세요."
    }
    Assert-HrdFile '03_개발/02_기본화면_내수정.html'
    code.cmd --reuse-window "03_개발/01_운영웹_요구명세.md" "03_개발/02_기본화면_내수정.html"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
}
```

**확인할 결과:** 03_개발/02_기본화면_내수정.html이 존재한다. 같은 03 폴더의 데이터 JS를 읽는 경로가 유지되고 원본 HTML은 그대로다.

### 2. Codex CLI를 연다

작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트와 필요한 앞 단계 결과가 없거나 비어 있거나 읽히지 않으면 Codex를 시작하지 않는다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/02_과정기획_내결과.md'

    Get-Location
    codex.cmd --sandbox workspace-write --ask-for-approval on-request
    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }
}
```

**확인할 결과:** PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다.

### 3. Codex에 미답변 기능 하나를 추가하게 한다

작업 위치: Codex 대화 입력창. 아래 요구를 붙여넣는다. 오류가 나면 실제 오류와 같은 후보 파일 경로로 수정하게 하며 기존 기본·완성 파일을 대신 덮어쓰지 않는다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
HRDLecture 저장소에서 기본 화면의 개인 사본에 미답변 질문 필터를 추가해 주세요.
먼저 아래 파일을 직접 읽어 기존 구조를 확인하세요.
- 08_실습산출물/02_과정기획_내결과.md
- 03_개발/01_운영웹_요구명세.md
- 03_개발/02_기본화면_내수정.html
- 03_개발/06_실습화면_데이터.js
- 03_개발/03_기능추가_실습.md
- 03_개발/05_기능확인_체크리스트.md
- 03_개발/07_기능검증.mjs
내수정 HTML이 없으면 멈추고 같은 폴더에 기본 화면을 복사하는 단계로 안내하세요.
수정할 코드는 03_개발/02_기본화면_내수정.html 하나입니다.
기록할 Markdown은 08_실습산출물/03_기능수정_내기록.md 하나입니다.
기본 원본 02_기본화면.html, 비교용 04_완성화면.html, 공통 데이터와 CSV는 보존하세요.

실습 A·B·C·D 표식과 filterQuestions()/renderQuestions() 흐름을 읽으세요.
1. 전체 질문/미답변 버튼, 실제 건수, aria-pressed 선택 표시를 추가하세요.
2. 전체는 type==='question'인 5건, 미답변은 질문이면서 answered===false인 3건입니다.
3. 미답변에서 답변 1건 저장 후 목록·버튼·요약이 즉시 3→2로 바뀌게 하세요.
4. 전체로 돌아가면 같은 질문 ID에 답변이 있고 전체 5건을 유지해야 합니다.
5. 모두 답변하면 0건과 다음 행동 안내를 보이세요. 과제 1건은 질문 건수에서 제외하세요.
공백 답변 거부, 확인 후 초기화, 기존 CSV·검색·명부·선택형 답변 보존을 유지하세요.
같은 폴더의 ./06_실습화면_데이터.js를 classic script로 읽는 file:// 실행을 유지하세요.
외부 패키지·CDN·서버·API는 추가하지 마세요.
과정 ID SYN_COURSE_AI_LEADER_2026_01과 고정 집계 240=90+150, 90=74+16, 150=6+144, 초대 96을 유지하세요.

HTML을 저장한 뒤 다음 기존 검사만 실행하세요.
node "03_개발/07_기능검증.mjs" --candidate "03_개발/02_기본화면_내수정.html"
실행한 명령·종료 결과·수정 이유를 기록 파일에 실제로 저장하세요.
미실행이면 미실행이라고 쓰고 오류를 숨기지 마세요. 새 검사 파일을 만들지 마세요.
브라우저 클릭·다운로드·저장 정책은 아직 미검증으로 남기고 제가 관찰해 채울 항목을 마련하세요.
기존 기록이 있으면 먼저 읽고 보존하세요. Git 커밋과 외부 전송은 수행하지 마세요.
앞 단계 결과 08_실습산출물/02_과정기획_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라.
```

**확인할 결과:** 후보 HTML에 미답변 버튼·필터·건수 갱신·0건 안내가 추가되고, 08_실습산출물/03_기능수정_내기록.md에 변경 이유와 실제 검사 결과가 저장된다.

### 4. Codex를 종료하고 PowerShell로 돌아온다

작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.

**Codex 대화의 종료 명령**

```text
/exit
```

**확인할 결과:** VS Code 터미널에 PS ...\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다.

### 5. 내 수정본을 기존 Node 검사로 확인한다

작업 위치: Codex 종료 후 VS Code PowerShell, HRDLecture 저장소 루트. 00 준비에서 Node.js를 설치한 상태다. 아래 명령의 --candidate가 내수정 HTML을 가리키는지 확인한다. 실패하면 실제 출력에서 실패 항목을 읽고 Codex에 같은 파일 수정을 요청한다. 종료코드가 0이 아니면 이 블록은 중단된다. 정상 후보를 확인하기 전에는 후보 구현이 통과했다고 기록하지 않는다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '03_개발/07_기능검증.mjs'
    Assert-HrdFile '03_개발/02_기본화면_내수정.html'

    node --version
    if ($LASTEXITCODE -ne 0) { throw 'STOP: node failed. Read the error before continuing.' }
    node "03_개발/07_기능검증.mjs" --candidate "03_개발/02_기본화면_내수정.html"
    $hrdCandidateExit = $LASTEXITCODE
    Write-Output "후보 검사 종료코드: $hrdCandidateExit"
    if ($hrdCandidateExit -ne 0) { throw 'STOP: Candidate check failed. Fix the same candidate or explicitly choose example-only review.' }
}
```

**확인할 결과:** 검사가 PASS 항목을 출력하고 마지막 종료코드가 0이다. 이 결과는 코드·자료 계약 검사이며 실제 클릭이나 다운로드의 통과를 뜻하지 않는다.

### 6. 브라우저에서 3→2→0을 관찰하고 기록한다

작업 위치: VS Code PowerShell에서 기본 경로 명령으로 내수정 HTML과 기존 기록 파일을 열고 브라우저로 이동한다. 실제 관찰값을 VS Code 기록 파일에 적고 Ctrl+S로 저장한다. 구현을 마치지 못한 경우에만 선택 경로에서 EXAMPLE을 입력해 완성 예시를 연다. Enter만 누르면 예시는 열리지 않는다. 예시를 관찰했으면 실제 파일 경로와 예시검토만 수행·내수정 구현 미완료를 기록한다. 두 경로를 모두 순서대로 실행할 필요는 없다. 기록 파일이 아직 없으면 앞의 2번 명령으로 Codex를 다시 열어 실제 수행 범위와 미검증 항목을 보내 이 단계 기록을 먼저 저장하게 한 뒤, /exit로 돌아와 확인한다.

**기본 경로 · PowerShell · 내수정 HTML만 열기**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '03_개발/02_기본화면_내수정.html'
    Assert-HrdFile '08_실습산출물/03_기능수정_내기록.md'

    $hrdPreview = (Resolve-Path -LiteralPath '03_개발/02_기본화면_내수정.html' -ErrorAction Stop).Path
    Write-Output "OPENING_CANDIDATE: $hrdPreview"
    Start-Process -FilePath $hrdPreview -ErrorAction Stop
    code.cmd --reuse-window "08_실습산출물/03_기능수정_내기록.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
}
```

**브라우저에서 따라 할 순서 · 기록용 복사**

```text
브라우저 관찰 순서
1. 질문·과제 탭 → 답변 초기화 → 확인.
2. 전체 질문 5, 미답변 3, 과제 1을 확인한다.
3. 미답변 버튼 → 첫 질문 ID와 리더 ID를 기록한다.
4. 그 질문의 원문에 맞는 답변을 작성·저장한다.
5. 목록·버튼·요약이 모두 미답변 2인지 확인한다.
6. 전체 질문으로 돌아가 5건과 같은 질문 ID의 답변을 확인한다.
7. 남은 두 질문에 답하고 미답변 0건 안내를 확인한다.
8. 초기화를 취소하면 유지되는지, 다시 초기화하고 확인하면 3건으로 돌아오는지 확인한다.
9. 공백 답변 저장이 거부되는지 확인한다.
10. 열었던 파일·브라우저·날짜·관찰값·미검증 항목을 기록 파일에 쓰고 Ctrl+S로 저장한다.
```

**선택 경로 · 미완성일 때만 EXAMPLE 입력 · 완성 예시 열기**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }

    $hrdExampleChoice = Read-Host 'Type EXAMPLE only to review the provided example; press Enter to skip'
    if ($hrdExampleChoice -cne 'EXAMPLE') {
        Write-Output 'SKIPPED: The provided example was not opened.'
        return
    }
    Assert-HrdFile '03_개발/04_완성화면.html'
    $hrdExamplePreview = (Resolve-Path -LiteralPath '03_개발/04_완성화면.html' -ErrorAction Stop).Path
    Write-Output "EXAMPLE_ONLY: $hrdExamplePreview"
    Write-Output 'Record this as example-only observation. It does not validate your candidate HTML.'
    Start-Process -FilePath $hrdExamplePreview -ErrorAction Stop
}
```

**확인할 결과:** 내수정 경로를 관찰했을 때만 그 파일의 동작 결과로 기록한다. 예시 경로를 선택했다면 EXAMPLE_ONLY와 실제 파일 경로를 기록하고 내수정 구현의 통과로 바꾸지 않는다. 선택한 화면에서 전체 질문 5·미답변 3·과제 1, 답변 후 3→2→0, 같은 질문 ID의 답변, 공백 거부·초기화 결과와 미검증 범위를 확인한다.

### 7. 저장한 파일을 열고 변경 범위를 확인한다

작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/03_기능수정_내기록.md'

    Test-Path -LiteralPath "08_실습산출물/03_기능수정_내기록.md"
    Get-Content -LiteralPath "08_실습산출물/03_기능수정_내기록.md" -Encoding UTF8 -ErrorAction Stop
    code.cmd --reuse-window "08_실습산출물/03_기능수정_내기록.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
    git status --short --untracked-files=all
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff -- "08_실습산출물/03_기능수정_내기록.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --cached -- "08_실습산출물/03_기능수정_내기록.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --name-only -- "03_개발/02_기본화면.html" "03_개발/04_완성화면.html" "03_개발/06_실습화면_데이터.js"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff -- "03_개발/02_기본화면_내수정.html"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
}
```

**확인할 결과:** 필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다.

### 단계 완료 기준

- 같은03폴더의 내수정 사본을 사용하고 원본 HTML·데이터를 보존했다.
- 실제 화면에서 질문5·과제1을 구분하고 미답변3→2→0·목록 갱신을 관찰했다.
- 코드 자동 검사와 실제 브라우저 관찰·미검증을 구분했다.
- 수정본 구현 또는 예시검토 범위를03_기능수정_내기록.md에 저장했다.

03_개발/02_기본화면_내수정.html은 원본과 같은 03 폴더에 둔다. 개발 기록 하나만 08_실습산출물에 저장한다.

완성 예시를 관찰한 결과와 내수정 HTML의 구현 완료는 구분한다. 코드 검사·실제 브라우저 관찰·미검증을 각각 기록한다.

브라우저의 질문 답변은 이 한 기기의 연습 상태다. 여러 학습자의 답변을 모으는 서버나 실제 학습관리시스템은 아니다.

실제 특강에서는 개발 35분이 끝난 뒤 10분 휴식하고 운영 단계로 이동한다.

## 04 운영 · 인원과 질문 처리

**목표:** 실제 참석과 수료의 분모를 확인하고, 질문 처리와 대상별 공지 초안을 운영일지 파일 1개에 저장한다.

**시간:** 20분 · 인원 3분 + 화면·CSV 7분 + 운영일지 7분 + 저장 확인 3분

**사례 시점:** 이제 가상 과정의8월 운영이 끝난 시점이다. 전체240명에서 초대·참석·수료를 각각 확인한다. 만든 미답변 기능을 운영자로 사용한다. 실습의 답변은 로컬 화면 기록이고 공지는 작성한 초안이다.

**저장할 파일:** `08_실습산출물/04_운영일지_내결과.md`

### 1. 원본 CSV에서 인원과 분모를 확인한다

작업 위치: VS Code PowerShell, HRDLecture 저장소 루트. 아래 명령은 운영 파일을 읽어 집계만 한다. 출결 규칙과 실제 집계를 대조한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '04_운영/01_전체리더_참석현황.csv'

    $hrdLeaders = @(Import-Csv -LiteralPath "04_운영/01_전체리더_참석현황.csv" -Encoding UTF8 -ErrorAction Stop)
    $hrdInvited = @($hrdLeaders | Where-Object invited_to_course -eq '1')
    $hrdAttended = @($hrdLeaders | Where-Object attended -eq '1')
    $hrdAbsent = @($hrdLeaders | Where-Object attended -eq '0')
    $hrdCompleted = @($hrdAttended | Where-Object completed -eq '1')
    [pscustomobject]@{Total=$hrdLeaders.Count; Invited=$hrdInvited.Count; Attended=$hrdAttended.Count; Absent=$hrdAbsent.Count; Completed=$hrdCompleted.Count; Partial=@($hrdAttended | Where-Object completed -eq '0').Count; InvitedAbsent=@($hrdAbsent | Where-Object invited_to_course -eq '1').Count; NotInvited=@($hrdLeaders | Where-Object invited_to_course -eq '0').Count} | Format-List
    [pscustomobject]@{AttendanceOfAll=[math]::Round(100*$hrdAttended.Count/$hrdLeaders.Count,2); AttendanceOfInvited=[math]::Round(100*$hrdAttended.Count/$hrdInvited.Count,2); CompletionOfAttended=[math]::Round(100*$hrdCompleted.Count/$hrdAttended.Count,2)} | Format-List
}
```

**확인할 결과:** 전체 240, 초대 96, 참석 90, 불참 150, 수료 74, 부분참석 16, 초대후불참 6, 미초대 144가 표시된다. 참석률 37.50%·초대자 참석률 93.75%·참석자 수료율 82.22%는 서로 다른 분모다.

### 2. 운영 화면에서 질문 한 건을 처리한다

작업 위치: PowerShell에서 기본 경로 명령으로 내수정 HTML을 연다. 내수정 파일이 없거나 미완성이라면 기본 경로의 성공으로 진행하지 말고, 선택 경로에서 EXAMPLE을 입력해 완성 예시를 연다. Enter만 누르면 예시는 열리지 않는다. 두 경로 중 실제로 연 파일을 관찰 메모에 기록한다. 화면의 질문·과제 탭 → 답변 초기화 → 확인 후 한 건만 답하고, 명부 탭에서 참석 조건으로 조회해 CSV를 내려받는다.

**기본 경로 · PowerShell · 내수정 HTML만 열기**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '03_개발/02_기본화면_내수정.html'

    $hrdPreview = (Resolve-Path -LiteralPath '03_개발/02_기본화면_내수정.html' -ErrorAction Stop).Path
    Write-Output "OPENING_CANDIDATE: $hrdPreview"
    Start-Process -FilePath $hrdPreview -ErrorAction Stop
}
```

**브라우저에서 따라 하고 복사해 둘 관찰 양식**

```text
운영 화면 관찰 메모
- 실제 연 파일: [내수정 / 완성 예시]
- 질문·과제 탭에서 답변 초기화 → 확인
- 답변한 질문 ID / 리더 ID: [화면의 값]
- 질문 원문 요지 / 내 답변 / 다음 행동: [직접 입력한 내용]
- 전체 질문 전→후: [관찰값]
- 미답변 전→후: [관찰값]
- 명부 탭 → 참석 선택 → 사업 맥락 전체·검색어 없음 → CSV 내보내기
- 다운로드 파일 전체 경로: [실제 받은 경로]
- 확인하지 못한 행동: [미검증으로 기록]
```

**선택 경로 · 미완성일 때만 EXAMPLE 입력 · 완성 예시 열기**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }

    $hrdExampleChoice = Read-Host 'Type EXAMPLE only to review the provided example; press Enter to skip'
    if ($hrdExampleChoice -cne 'EXAMPLE') {
        Write-Output 'SKIPPED: The provided example was not opened.'
        return
    }
    Assert-HrdFile '03_개발/04_완성화면.html'
    $hrdExamplePreview = (Resolve-Path -LiteralPath '03_개발/04_완성화면.html' -ErrorAction Stop).Path
    Write-Output "EXAMPLE_ONLY: $hrdExamplePreview"
    Write-Output 'Record this as example-only observation. It does not validate your candidate HTML.'
    Start-Process -FilePath $hrdExamplePreview -ErrorAction Stop
}
```

**확인할 결과:** 선택한 실제 화면의 파일 경로를 기록한다. 시작 미답변 3에서 한 건 답변 후 2, 전체 질문 5 유지 여부를 관찰하고 질문 ID·리더 ID·답변을 남긴다. 완성 예시를 사용했다면 예시검토로 표시하며 그 결과를 내수정 HTML의 통과로 기록하지 않는다.

### 3. 다운로드한 CSV의 실제 자료 행 수를 확인한다

작업 위치: 브라우저 다운로드를 끝낸 뒤 VS Code PowerShell, 저장소 루트. 다운로드 목록에서 실제 파일의 전체 경로를 복사하고 Read-Host 질문에 붙여넣는다. 파일을 받지 못했으면 Enter만 눌러 미검증으로 남긴다. 경로를 입력했는데 파일이 없거나 비어 있거나 DRM 때문에 읽지 못하면 오류에서 멈춘다. 해결 전에는 행 수를 미검증으로 기록한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }

    $hrdCsvPath = (Read-Host "다운로드한 참석 CSV의 전체 경로를 붙여넣으세요. 없으면 Enter").Trim().Trim('"')
    if ([string]::IsNullOrWhiteSpace($hrdCsvPath)) {
        Write-Output 'CSV download and row count: NOT VERIFIED'
        return
    }
    Assert-HrdFile $hrdCsvPath
    $hrdExportRows = @(Import-Csv -LiteralPath $hrdCsvPath -Encoding UTF8 -ErrorAction Stop)
    if ($hrdExportRows.Count -eq 0) { throw 'STOP: The downloaded CSV has no data rows. Record it as not verified.' }
    Write-Output "헤더를 제외한 자료 행 수: $($hrdExportRows.Count)"
    $hrdExportRows | Select-Object -First 2 | Format-List
}
```

**확인할 결과:** 정해진 조건으로 받은 CSV는 헤더를 제외한 자료 90행이다. 다른 조건이면 실제 조건·행 수를 기록한다. Enter로 건너뛰면 NOT VERIFIED가 표시된다. 경로·읽기 오류가 나면 성공으로 기록하지 않고 미검증으로 남긴다.

### 4. Codex CLI를 연다

작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트와 필요한 앞 단계 결과가 없거나 비어 있거나 읽히지 않으면 Codex를 시작하지 않는다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/03_기능수정_내기록.md'

    Get-Location
    codex.cmd --sandbox workspace-write --ask-for-approval on-request
    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }
}
```

**확인할 결과:** PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다.

### 5. 운영일지와 대상별 공지 초안을 저장한다

작업 위치: Codex 대화 입력창. 아래 요청을 붙여넣는다. 공지는 이 연습 파일의 초안으로 작성한다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
HRDLecture 저장소의 단일 가상 과정 SYN_COURSE_AI_LEADER_2026_01에 대한 운영일지를 작성해 주세요.
이제 8월 운영 종료 시점입니다. 아래 운영 파일을 직접 읽으세요.
- 04_운영/01_전체리더_참석현황.csv의 초대·출결·수료 열
- 04_운영/02_교육참석자_명부.csv
- 04_운영/03_교육불참자_명부.csv
- 04_운영/04_출결수료_기록.csv
- 04_운영/05_차시별출결_기록.csv
- 04_운영/09_질문과과제_운영기록.csv
- 04_운영/06_안내와공지_문안.md
- 08_실습산출물/03_기능수정_내기록.md
04_운영/01 파일의 사후 퀴즈·추적 평가 열은 이 운영 판단에 사용하지 마세요.
쓰기 허용 파일: 08_실습산출물/04_운영일지_내결과.md
기존 결과가 있으면 먼저 읽고 내 관찰을 보존하며 보완하세요.

원본을 집계하여 240=90+150, 초대 96=90+6, 참석 90=74+16, 불참 150=6+144를 확인하세요.
참석은 attendance_hours>0, 수료는 총 12시간 중 9.6시간 이상입니다.
집계마다 파일·사용 열을, 비율마다 분자·분모를 적으세요.
전체 대비 참석 90/240, 초대자 중 참석 90/96, 참석자 중 수료 74/90을 구분하세요.
차시별 출결 960행과 합산 시간·출결 판정의 관계도 확인 가능한 범위에서 설명하세요.

운영일지에 인원·판정기준·분모, 명부 내보내기 조건과 실제 행 수,
질문 ID·리더 ID·답변·다음 행동, 질문/미답변 전후 수를 기록할 칸을 만드세요.
현재 화면에서 제가 관찰한 값은 뒤이어 보내겠습니다. 원본 CSV의 초기값을 새 관찰인 것처럼 쓰지 마세요.
부분참석·미수료 16명과 초대 후 불참 6명에게 서로 다른 공지 초안을 쓰세요.
확정되지 않은 시간·담당·지원은 [확정 필요]로 남기고 발송 상태는 미발송 / 문안 작성만으로 적으세요.
실제 수행·제안·미검증과 평가 단계로 넘길 질문을 구분하세요.
위 쓰기 허용 파일에 초안을 실제로 저장하고, 추가로 필요한 제 화면 관찰 항목을 보여 주세요.
원본 CSV·출결·점수는 수정하지 마세요. 메시지 발송, 외부 전송, Git 커밋은 수행하지 마세요.
앞 단계 결과 08_실습산출물/03_기능수정_내기록.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라.
```

**확인할 결과:** 08_실습산출물/04_운영일지_내결과.md가 저장되고 부분참석 16명과 초대 후 불참 6명의 안내 이유·문안이 구분된다. 실제 화면 관찰 칸은 확인한 값만 채운다.

### 6. 직접 관찰한 값으로 운영일지를 완성한다

작업 위치: 같은 Codex 대화 입력창. 아래 대괄호를 앞의 실제 관찰값으로 바꾼 뒤 전송한다. 실행하지 못한 항목은 미검증이라고 입력한다. 기대값만 보고 실제 수행한 것처럼 채우지 않는다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
제 실제 운영 관찰을 반영해 08_실습산출물/04_운영일지_내결과.md를 저장해 주세요.
사용 화면: [실제로 연 파일]
답변한 질문 ID / 리더 ID: [실제 값]
질문 요지 / 내가 저장한 답변 / 다음 행동: [실제 내용]
전체 질문 전→후: [실제 값 또는 미검증]
미답변 전→후: [실제 값 또는 미검증]
명부 내보내기 조건 / 자료 행 수: [실제 값 또는 미검증]
추가 미검증 항목: [내용]
공지는 문안 작성만 했고 발송하지 않았습니다.
제 관찰과 원본 CSV의 초기 상태를 구분하고, 기대값과 다르면 보완 필요로 남겨 주세요.
```

**확인할 결과:** 질문 ID·리더 ID·답변·실제 전후 값·다운로드 행 수·사용 화면과 미검증 항목이 운영일지에 남는다.

### 7. Codex를 종료하고 PowerShell로 돌아온다

작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.

**Codex 대화의 종료 명령**

```text
/exit
```

**확인할 결과:** VS Code 터미널에 PS ...\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다.

### 8. 저장한 파일을 열고 변경 범위를 확인한다

작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/04_운영일지_내결과.md'

    Test-Path -LiteralPath "08_실습산출물/04_운영일지_내결과.md"
    Get-Content -LiteralPath "08_실습산출물/04_운영일지_내결과.md" -Encoding UTF8 -ErrorAction Stop
    code.cmd --reuse-window "08_실습산출물/04_운영일지_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
    git status --short --untracked-files=all
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff -- "08_실습산출물/04_운영일지_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --cached -- "08_실습산출물/04_운영일지_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --name-only -- "04_운영" "05_평가"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
}
```

**확인할 결과:** 필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다.

### 단계 완료 기준

- 240/96/90/150/74/16/6/144의 관계와 참석·수료 규칙을 설명했다.
- 비율의 분모와 참석 CSV90행을 직접 확인했거나 미검증으로 기록했다.
- 질문ID·리더ID·답변·미답변3→2의 실제 관찰을 기록했다.
- 대상별 공지·미발송 상태·후속 질문을04_운영일지_내결과.md에 저장했다.

초대 96명, 참석 90명, 수료 74명은 서로 다른 집단이다. 부분참석 16명은 참석자에 포함되고 초대 후 불참 6명은 불참자에 포함된다.

출결·수료는 운영 지표다. 교육의 효과는 다음 평가 단계에서 별도 자료와 비교 조건을 확인한다.

로컬 화면의 답변 저장은 원본 CSV 변경이나 다른 참여자와의 동기화를 뜻하지 않는다. 공지는 미발송 초안으로 남긴다.

## 05 평가 · 수치와 한계 보고

**목표:** 제공된 R 분석 결과 CSV와 주관식 원문을 대조해 표본·점수·한계·실무 조치를 담은 평가보고 파일 1개를 저장한다.

**시간:** 45분 · 결과표 10분 + 원문 8분 + 보고 15분 + 판단·확인 12분

**사례 시점:** 이제11/2 추적 자료까지 확보했다. 실제 참석90명·불참150명을 출발점으로 하되 매칭·결측 뒤의 최종 분석대상을 구분한다. 준비된 결과표로 실습을 끝낼 수 있다. 평가를 위해 R을 새로 설치하거나 결과를 재계산할 필요는 없다.

**저장할 파일:** `08_실습산출물/05_평가보고_내결과.md`

### 1. 주 분석 표본과 점수 차이를 원본 결과표에서 읽는다

작업 위치: VS Code PowerShell, HRDLecture 저장소 루트. 제공된 결과를 읽는 단계이므로 R 설치나 실행 없이 진행한다. CSV 행 조건과 열 이름을 함께 읽는다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '05_평가/01_평가설계_명세.md'
    Assert-HrdFile '05_평가/06_분석결과/00_결과요약.md'
    Assert-HrdFile '05_평가/06_분석결과/08_매칭요약.csv'
    Assert-HrdFile '05_평가/06_분석결과/05_DID결과.csv'

    code.cmd --reuse-window "05_평가/01_평가설계_명세.md" "05_평가/06_분석결과/00_결과요약.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
    Import-Csv -LiteralPath "05_평가/06_분석결과/08_매칭요약.csv" -Encoding UTF8 -ErrorAction Stop | Where-Object scope -eq 'global' | Format-List
    $hrdDid = @(Import-Csv -LiteralPath "05_평가/06_분석결과/05_DID결과.csv" -Encoding UTF8 -ErrorAction Stop)
    $hrdDid | Where-Object comparison_id -eq 'primary_post2' | Select-Object comparison_id,n_matched_pairs_fixed,n_complete_pairs,n_leaders_analyzed,n_unit_clusters,mean_change_attendee,mean_change_nonattendee,did_points,ci95_low,ci95_high | Format-List
}
```

**확인할 결과:** scope=global에서 고정 33쌍, primary_post2에서 완전 26쌍·52명·19단위가 표시된다. 변화는 약 6.49점과 2.51점, 차이는 3.98점, 조건부 95% 구간은 1.94~6.02점이다.

### 2. 진단표와 선정 의견 두 건의 원문을 대조한다

작업 위치: 같은 VS Code PowerShell, 저장소 루트. 아래 코드는 저장된 진단과 의견을 읽기만 한다. 출력된 의견 ID와 참석 여부를 나란히 확인한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '05_평가/06_분석결과/03_공변량균형.csv'
    Assert-HrdFile '05_평가/06_분석결과/09_최종표본균형.csv'
    Assert-HrdFile '05_평가/06_분석결과/07_결측탈락.csv'
    Assert-HrdFile '05_평가/06_분석결과/05_DID결과.csv'
    Assert-HrdFile '05_평가/06_분석결과/11_주관식_코딩예시.csv'
    Assert-HrdFile '05_평가/05_원자료/01_주관식의견.csv'

    $hrdBalance = @(Import-Csv -LiteralPath "05_평가/06_분석결과/03_공변량균형.csv" -Encoding UTF8 -ErrorAction Stop | Where-Object variable_type -eq 'continuous')
    $hrdFinalBalance = @(Import-Csv -LiteralPath "05_평가/06_분석결과/09_최종표본균형.csv" -Encoding UTF8 -ErrorAction Stop)
    $hrdBalance | Select-Object variable,smd_before,smd_after,abs_smd_after_gt_0_10 | Format-Table -AutoSize
    $hrdFinalBalance | Select-Object variable,smd_primary_complete,abs_smd_primary_gt_0_10 | Format-Table -AutoSize
    Import-Csv -LiteralPath "05_평가/06_분석결과/07_결측탈락.csv" -Encoding UTF8 -ErrorAction Stop | Where-Object comparison_id -eq 'primary_post2' | Format-List
    Import-Csv -LiteralPath "05_평가/06_분석결과/05_DID결과.csv" -Encoding UTF8 -ErrorAction Stop | Select-Object comparison_id,n_complete_pairs,did_points,ci95_low,ci95_high | Format-Table -AutoSize
    $hrdCommentIds = @('SYN_COMMENT_00138','SYN_COMMENT_00014')
    Import-Csv -LiteralPath "05_평가/06_분석결과/11_주관식_코딩예시.csv" -Encoding UTF8 -ErrorAction Stop | Where-Object { $_.comment_id -in $hrdCommentIds } | Select-Object comment_id,form_id,leader_id,attended,wave_id,evidence_excerpt,illustrative_code | Format-List
    Import-Csv -LiteralPath "05_평가/05_원자료/01_주관식의견.csv" -Encoding UTF8 -ErrorAction Stop | Where-Object { $_.comment_id -in $hrdCommentIds } | Select-Object comment_id,form_id,leader_id,wave_id,comment_text | Format-List
}
```

**확인할 결과:** 연속형 7변수 중 |SMD|>0.10인 항목은 매칭 직후 1개, 최종표본 5개다. SYN_COMMENT_00138은 불참 리더에 관한 지원 요구이며 00014는 관찰 부족이다. 두 사례를 전체 의견 빈도로 일반화하지 않는다.

### 3. Codex CLI를 연다

작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트와 필요한 앞 단계 결과가 없거나 비어 있거나 읽히지 않으면 Codex를 시작하지 않는다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/04_운영일지_내결과.md'

    Get-Location
    codex.cmd --sandbox workspace-write --ask-for-approval on-request
    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }
}
```

**확인할 결과:** PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다.

### 4. 근거 파일을 지정해 평가보고 초안을 저장한다

작업 위치: Codex 대화 입력창. 아래 요청으로 정량 결과와 주관식 근거를 한 보고서에 연결한다. 준비된 수치의 읽기와 설명에 집중한다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
HRDLecture 저장소의 준비된 R 분석 결과와 주관식 원문으로 한 장 평가보고를 작성하라.
기준 명세: 05_평가/01_평가설계_명세.md
정량 입력은 다음 파일을 직접 읽어라.
- 04_운영/01_전체리더_참석현황.csv
- 05_평가/06_분석결과/10_참석불참_기술통계.csv
- 05_평가/06_분석결과/08_매칭요약.csv
- 05_평가/06_분석결과/03_공변량균형.csv
- 05_평가/06_분석결과/09_최종표본균형.csv
- 05_평가/06_분석결과/05_DID결과.csv
- 05_평가/06_분석결과/07_결측탈락.csv
- 05_평가/06_분석결과/00_결과요약.md
주관식 입력:
- 05_평가/06_분석결과/11_주관식_코딩예시.csv
- 05_평가/05_원자료/01_주관식의견.csv
작성 구조: 05_평가/04_결과보고_작성양식.md
운영에서 넘긴 질문: 08_실습산출물/04_운영일지_내결과.md
쓰기 허용 파일: 08_실습산출물/05_평가보고_내결과.md
원본과 분석결과는 읽기만 하라. R 실행·통계 재계산·패키지 설치·모형 조정은 하지 마라.
기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완하라.

첫 문장에 전량 가상 사례이며 실제 기업의 교육효과가 아님을 밝혀라.
수료 74명만이 아니라 실제 참석 90명과 불참 150명에서 시작하는 비교다.
매칭요약 scope=global과 DID comparison_id=primary_post2를 직접 읽어
고정 매칭쌍·완전쌍·분석 리더·운영단위 수를 제시하라.
mean_change_attendee, mean_change_nonattendee, did_points, ci95_low, ci95_high를
파일·행 조건·열과 함께 쓰고 0~100 척도의 점수 차이를 백분율로 바꾸지 마라.
연속형 7변수의 매칭 직후와 최종표본 균형을 대조해 남은 차이를 적어라.
결측으로 제외된 쌍, 두 사전 비교, 동일 22쌍의 동일평가자/전체평가자 민감도를 구분하라.
조건부 구간은 운영단위 CR1·t(G-1)이며 추정 PS·고정 매칭·완전관측 표본에 조건부다.
PS 추정과 매칭 선택의 모든 불확실성을 반영하지 않는다고 밝혀라.
사전 비교의 비유의성은 평행추세의 증명이 아니며 전체 240명의 확정적 인과효과로 일반화하지 마라.

주관식 SYN_COMMENT_00138과 SYN_COMMENT_00014를 원문과 대조하라.
comment_id·form_id·leader_id·wave_id·실제 참석 여부를 보존하라.
00138의 지원 요구를 교육 참석자의 수강 피드백으로 바꾸지 마라.
00014의 관찰 부족을 부정평가나 무효과로 단정하지 마라.
선정 8건은 모두 EDU 맥락·참석 관련 3건/불참 관련 5건이며 전수 빈도·대표표본이 아니다.
짧은 원문 근거, 구체적인 지원 제안 1개, 추가 확인자료 1개를 연결하라.
확인하지 못한 값은 확인 필요로 남겨라.
위 쓰기 허용 파일에 보고 초안을 실제로 저장하고 검토할 해석 1개를 보여라.
내가 뒤이어 보내는 판단을 같은 파일에 반영하라. Git 커밋과 외부 전송은 수행하지 마라.
앞 단계 결과 08_실습산출물/04_운영일지_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라.
```

**확인할 결과:** 08_실습산출물/05_평가보고_내결과.md에 수치·파일·행·열, 최종표본, 조건부 구간, 잔여 불균형과 결측, 원문 2건, 지원 제안과 추가 확인자료가 저장된다.

### 5. 인과효과와 백분율의 과장을 고친다

작업 위치: 같은 Codex 대화 입력창. 3.98의 단위, 실제 분석대상, 구간의 조건을 원본 결과와 대조한 뒤 아래 검토 요청을 보낸다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
방금 평가보고를 다음 제 판단으로 다시 검토해 주세요.
3.98은 백분율이 아니라 0~100 척도의 점수 차이입니다.
주 결과는 고정 33쌍 중 PRE3·POST2가 완전한 26쌍·52명·19단위에 관한 비교입니다.
전체 240명의 확정적인 교육 인과효과나 평행추세의 증명으로 쓰면 안 됩니다.
조건부 95% 구간에 PS 추정·매칭 선택의 모든 불확실성이 포함되지 않는다는 점을 남겨 주세요.
선정된 의견 8건으로 전체 빈도·대표성을 주장하지 않고, 불참 리더의 지원 요구를 수강 피드백으로 바꾸지 마세요.
문제가 있는 문장을 수정하고 수정 전→수정 후·근거 파일과 이유를
08_실습산출물/05_평가보고_내결과.md에 저장해 주세요.
이미 적절한 문장이면 확인한 표현과 유지 이유를 기록해 주세요.
```

**확인할 결과:** 보고서는 3.98점이라는 변화 차이와 완전 26쌍의 분석범위를 유지한다. 확정적 인과효과·전체 240명 일반화·평행추세 증명·선정 의견의 전체 빈도라는 표현이 제거되거나 제한이 명시된다.

### 6. Codex를 종료하고 PowerShell로 돌아온다

작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.

**Codex 대화의 종료 명령**

```text
/exit
```

**확인할 결과:** VS Code 터미널에 PS ...\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다.

### 7. 저장한 파일을 열고 변경 범위를 확인한다

작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/05_평가보고_내결과.md'

    Test-Path -LiteralPath "08_실습산출물/05_평가보고_내결과.md"
    Get-Content -LiteralPath "08_실습산출물/05_평가보고_내결과.md" -Encoding UTF8 -ErrorAction Stop
    code.cmd --reuse-window "08_실습산출물/05_평가보고_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
    git status --short --untracked-files=all
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff -- "08_실습산출물/05_평가보고_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --cached -- "08_실습산출물/05_평가보고_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --name-only -- "04_운영" "05_평가"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
}
```

**확인할 결과:** 필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다.

### 단계 완료 기준

- 참석90/불참150→매칭33쌍→완전26쌍·52명·19단위를 근거표로 확인했다.
- 3.98점과 조건부95%구간1.94~6.02점을 파일·행·열로 확인했다.
- 잔여 불균형·결측·사전 경로·평가자·조건부구간의 한계를 적었다.
- 주관식2건의 원문ID·시점·참석 여부를 확인하고 선정8건을 전체 빈도로 일반화하지 않았다.
- 지원 제안과 추가 확인자료를 포함해05_평가보고_내결과.md를 저장했다.

이 45분 실습은 제공된 R 분석결과를 읽고 평가보고를 작성하는 과정이다. R은 필수가 아니며 기본 실습에서 통계를 재계산하지 않는다.

수치 정본은 CSV이며 화면 설명은 소수 둘째 자리로 반올림한 값이다. 매칭 직후 균형과 결측 뒤 최종표본 균형은 별도로 확인한다.

리더 240명, 리더×시점 1,200행, 평가자 폼 10,800개를 구분한다. 점수 빈칸을 0점으로 바꾸지 않는다.

R 재현을 따로 원하는 경우는 Clone 후 단계별 실습 문서의 수업 밖 선택 절차를 사용한다. 미설치라면 결과표 읽기만으로 이 단계를 마칠 수 있다.

## 06 정리 · 현업 적용계획

**목표:** 저장된 5개 결과의 인계 관계를 확인하고 내 업무에서 실행할 행동 하나를 적용계획 파일에 저장한다.

**시간:** 15분 · 결과 연결 5분 + 적용계획 7분 + 최종 확인 3분

**사례 시점:** ADDIE의 각 단계에서 AI가 만든 초안과 사람이 확인한 판단을 돌아본다. 실제 특강 학습자는 자신의 HRD 업무를 고르고,가상 리더240명의 결과와 자신의 조직에 관한 사실을 구분한다.

**저장할 파일:** `08_실습산출물/06_적용계획_내결과.md`

### 1. 결과 5개의 실제 존재와 본문을 확인한다

작업 위치: VS Code PowerShell, HRDLecture 저장소 루트. 없는 결과가 보이면 해당 단계에서 이어서 작성하거나 적용계획에 미완료로 표시한다. 빈 파일을 만들어 완료 처리하지 않는다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }

    $hrdStageFiles = @(
        '08_실습산출물/01_요구분석_내결과.md',
        '08_실습산출물/02_과정기획_내결과.md',
        '08_실습산출물/03_기능수정_내기록.md',
        '08_실습산출물/04_운영일지_내결과.md',
        '08_실습산출물/05_평가보고_내결과.md'
    )
    foreach ($hrdStageFile in $hrdStageFiles) {
        if (-not (Test-Path -LiteralPath $hrdStageFile -PathType Leaf)) {
            [pscustomobject]@{Path=$hrdStageFile; State='INCOMPLETE_MISSING'}
            continue
        }
        $hrdSavedBody = Get-Content -LiteralPath $hrdStageFile -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdSavedBody)) {
            [pscustomobject]@{Path=$hrdStageFile; State='INCOMPLETE_EMPTY'}
            continue
        }
        [pscustomobject]@{Path=$hrdStageFile; State='READABLE_REVIEW_REQUIRED'}
        $hrdSavedBody
    }
}
```

**확인할 결과:** 누락은 INCOMPLETE_MISSING, 빈 파일은 INCOMPLETE_EMPTY, 읽힌 본문은 READABLE_REVIEW_REQUIRED로 표시된다. 읽기 성공은 내용 완료 판정이 아니다. DRM 등 읽기 오류는 블록을 중단하므로 확인 전에는 해당 결과를 완료로 표시하지 않는다.

### 2. Codex CLI를 연다

작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트가 아니면 Codex를 시작하지 않는다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }

    Get-Location
    codex.cmd --sandbox workspace-write --ask-for-approval on-request
    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }
}
```

**확인할 결과:** PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다.

### 3. 결과를 연결한 적용계획 초안을 저장한다

작업 위치: Codex 대화 입력창. 아래 요청을 붙여넣는다. 앞의 5개 결과는 읽기만 하고 적용계획 파일 하나를 작성한다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
HRDLecture 저장소에서 내가 작성한 결과 5개를 순서대로 검토하라.
- 08_실습산출물/01_요구분석_내결과.md
- 08_실습산출물/02_과정기획_내결과.md
- 08_실습산출물/03_기능수정_내기록.md
- 08_실습산출물/04_운영일지_내결과.md
- 08_실습산출물/05_평가보고_내결과.md
쓰기 허용 파일: 08_실습산출물/06_적용계획_내결과.md
기존 적용계획이 있으면 먼저 읽고 내 판단을 보존하며 보완하라.
없는 결과를 만들어 완료로 표시하지 말고 파일별 존재·직접실행·예시검토·미검증을 구분하라.
이전 결과 파일은 수정하지 마라.

요구분석의 요청 근거가 설계의 행동목표·과제·평가로 이어지는지,
개발 완료기준이 실제 운영 관찰과 연결되는지,
평가보고가 최종표본·점수단위·조건부구간·진단·원문 근거를 지키는지 확인하라.
가상 과정 ID SYN_COURSE_AI_LEADER_2026_01의 리더 240명·12시간과
실제 특강 학습자 6명·180분을 구분하라.
가상 교육의 수치를 실제 조직의 교육효과로 옮기지 마라.

내 업무 적용계획에는 아래 항목을 넣어라.
업무·문제 / 필요한 입력과 사용 허용 범위 / Codex CLI에 맡길 일 /
사람이 판단할 일 / 산출물 / 완료 기준 / 첫 실행일 / 점검 역할과 방법 /
아직 확인할 조건과 수정 기준.
업무 선택과 날짜·담당은 내가 이어서 보내겠다. 그 전에는 [확인 필요]로 남겨라.
실제 개인정보를 요청하거나 추가하지 마라. 자동 검사·본인 체크·브라우저 관찰을 구분하라.
위 쓰기 허용 파일에 검토표와 적용계획 초안을 실제로 저장하라.
Git 커밋·외부 전송·메시지 발송·자동 일정 예약은 수행하지 마라.
```

**확인할 결과:** 08_실습산출물/06_적용계획_내결과.md에 단계 간 인계 관계, 미완료·예시검토·미검증 범위와 적용계획 초안이 저장된다.

### 4. 내가 실행할 업무 하나와 완료 기준을 정한다

작업 위치: 같은 Codex 대화 입력창. 대괄호를 자신의 업무 유형과 판단으로 바꾸어 보낸다. 실제 이름·연락처·고객정보 대신 익명 자료의 종류와 점검할 역할을 쓴다. 미정 날짜는 확인 필요로 남긴다.

**Codex 대화에 붙여넣기 · PowerShell 명령 아님**

```text
적용할 업무: [내 업무 유형 한 가지]
현재 문제와 첫 행동: [구체적인 내용]
사용할 수 있는 입력자료: [익명화한 자료 종류와 사용 허용 범위]
Codex CLI에 맡길 일: [초안 작성·분류·기능 수정 등 한 가지]
내가 직접 확인할 것: [근거·수치·행동 또는 기능]
남길 산출물과 완료 기준: [파일과 관찰 가능한 기준]
첫 실행일: [직접 정한 날짜 또는 확인 필요]
점검 역할과 방법: [개인 이름 대신 역할과 방법]
위 판단을 08_실습산출물/06_적용계획_내결과.md에 반영하고 저장해 주세요.
이것은 적용계획이며 해당 업무를 이미 수행했다고 쓰지 마세요.
미완료 단계와 추가 확인할 조건을 그대로 남겨 주세요.
```

**확인할 결과:** 선택 업무 1개에 입력·Codex 요청·사람 판단·산출물·완료 기준·첫 행동·점검 역할이 연결된다. 계획 작성과 실제 실행은 구분된다.

### 5. Codex를 종료하고 PowerShell로 돌아온다

작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.

**Codex 대화의 종료 명령**

```text
/exit
```

**확인할 결과:** VS Code 터미널에 PS ...\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다.

### 6. 저장한 파일을 열고 변경 범위를 확인한다

작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.

**VS Code 터미널 · PowerShell · 저장소 루트**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/06_적용계획_내결과.md'

    Test-Path -LiteralPath "08_실습산출물/06_적용계획_내결과.md"
    Get-Content -LiteralPath "08_실습산출물/06_적용계획_내결과.md" -Encoding UTF8 -ErrorAction Stop
    code.cmd --reuse-window "08_실습산출물/06_적용계획_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }
    git status --short --untracked-files=all
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff -- "08_실습산출물/06_적용계획_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --cached -- "08_실습산출물/06_적용계획_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    Get-ChildItem -LiteralPath "08_실습산출물" -File | Select-Object Name,Length,LastWriteTime
    if (Test-Path -LiteralPath '03_개발/02_기본화면_내수정.html' -PathType Leaf) {
        Assert-HrdFile '03_개발/02_기본화면_내수정.html'
        Write-Output 'CANDIDATE_PRESENT: Check whether the record says implemented or example-only.'
    } elseif (Test-Path -LiteralPath '08_실습산출물/03_기능수정_내기록.md' -PathType Leaf) {
        Assert-HrdFile '08_실습산출물/03_기능수정_내기록.md'
        Write-Output 'NO_CANDIDATE: Confirm explicit example-only / not-implemented status in the development record.'
        Get-Content -LiteralPath '08_실습산출물/03_기능수정_내기록.md' -Encoding UTF8 -ErrorAction Stop
    } else {
        Write-Output 'INCOMPLETE_DEVELOPMENT: Neither candidate nor development record exists. Keep this stage incomplete in the plan.'
    }
}
```

**확인할 결과:** 필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다.

### 단계 완료 기준

- 다섯 결과의 인계 관계와 미완료·예시검토 범위를 확인했다.
- 업무1개의 입력·AI 요청·사람 판단·산출물·완료기준·첫 행동을 적었다.
- 작성한 결과의 본문과 구현 사본 또는 예시검토·미구현 기록을 확인하고 적용계획을 파일로 저장했다.
- 본인 체크·코드 검사·브라우저 관찰·미검증을 분리해 남겼다.

최종 확인은 작성한 결과의 실제 본문과 수행 경로를 기준으로 한다. 구현한 경우 내수정 HTML을 확인하고, 완성 화면만 본 경우 예시검토·내수정 미구현을 기록한다. 파일이 없는 단계는 미완료로 남기며 빈 파일을 만들어 맞추지 않는다.

가이드의 완료 체크는 학습자의 진행 기록이다. 자동 채점·파일 제출·외부 게시가 이루어진 것으로 해석하지 않는다.

재개할 때는 같은 HRDLecture 폴더를 VS Code로 열고 08 결과의 마지막 작성 내용을 먼저 읽는다. 개인 결과의 로컬 Git 커밋은 문서의 선택 절차다.

## 중단했다가 이어가기

**작업 위치:** VS Code에서 같은 `HRDLecture` 폴더를 열고 PowerShell 터미널을 연다. 브라우저 체크보다 실제 결과 파일을 먼저 확인한다.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '09_실습가이드/01_실습페이지.html'

    Get-Location
    git status --short --branch
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    Get-ChildItem -LiteralPath "08_실습산출물" -File | Select-Object Name,Length,LastWriteTime
    Start-Process (Resolve-Path -LiteralPath "09_실습가이드/01_실습페이지.html").Path
}
```

**기대 결과:** 개인 브랜치와 결과 파일 목록이 보이고 가이드가 열린다. 마지막 결과의 본문을 읽고 그다음 단계부터 계속한다. 결과가 존재해도 내용이 비어 있거나 확인되지 않은 상태라면 그 단계에서 이어간다.

| 마지막으로 확인한 상태 | 이어갈 작업 |
|---|---|
| 환경·Clone·Codex 로그인 완료 | 01 요구분석 |
| 요구분석 파일 본문 저장 | 02 설계에서 그 파일 읽기 |
| 기획안 저장 | 03 개발 사본 만들기 |
| 기능 추가가 미완성 | 03에서 수정 계속 또는 완성 예시 관찰 범위 기록 |
| 기능 기록 완료 | 04에서 답변 초기화 후 새 운영 관찰 |
| R이 설치되어 있지 않음 | 05의 준비된 결과표 읽기 그대로 진행 |
| 01~05 결과 저장 | 06 적용계획 |

가이드의 메모와 체크는 해당 브라우저의 기록이다. 주소·브라우저·기기가 달라지면 이어지지 않을 수 있다. Codex가 저장한 결과 파일을 실제 산출물로 확인한다. 브라우저 메모를 내려받아 사용할 때는 기존 결과를 덮어쓰기 전에 내용을 비교한다.

## 선택: 개인 결과를 로컬 Git 커밋으로 남기기

수업의 필수 완료 기준은 결과 파일과 실제 관찰 기록이다. Git 이력을 남기고 싶다면 **작성한 파일 하나**부터 검토한다. 아래 예시는 요구분석 결과다.

**작업 위치:** Codex가 종료된 VS Code PowerShell, `HRDLecture` 저장소 루트.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/01_요구분석_내결과.md'

    Get-Content -LiteralPath "08_실습산출물/01_요구분석_내결과.md" -Encoding UTF8 -ErrorAction Stop
    git status --short --untracked-files=all
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git add -- "08_실습산출물/01_요구분석_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git diff --cached -- "08_실습산출물/01_요구분석_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
}
```

**기대 결과:** 가상 사례와 내 판단을 쓴 해당 파일만 검토할 수 있다. 실제 이름·연락처·내부 자료를 추가하지 않았는지 본문을 확인한다. 검토한 뒤 아래 명령을 별도로 실행한다.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }
    Assert-HrdFile '08_실습산출물/01_요구분석_내결과.md'

    git commit -m "practice: 요구분석 결과 기록" -- "08_실습산출물/01_요구분석_내결과.md"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
    git log -1 --oneline
    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }
}
```

**기대 결과:** 이 컴퓨터의 개인 브랜치에 해당 결과 파일의 커밋이 생성된다. 다른 결과는 실제 저장한 파일 경로와 커밋 설명을 바꾸어 같은 방식으로 기록한다. 커밋이 실패하면 블록이 멈추고 기존 로그를 성공 증거처럼 출력하지 않는다. 작성자 정보가 없다는 오류가 나오면 자신의 Git 작성자 설정을 확인한 뒤 진행한다.

## 수업 밖 선택: 설치된 R로 별도 폴더에 재현하기

**이 절차는 05 평가 45분에 포함되지 않는다.** 제공된 결과표를 읽어 보고서를 작성했다면 평가 실습을 완료할 수 있다. R이 이미 설치된 학습자가 별도로 재현을 원할 때만 실행한다. 기존 분석 코드는 base R로 실행하며 이 안내는 패키지를 자동 설치하지 않는다.

### 1. 설치 여부만 확인

**작업 위치:** VS Code PowerShell, `HRDLecture` 저장소 루트.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }

    $hrdRscript = Get-Command Rscript.exe -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($null -eq $hrdRscript) {
        Write-Output 'Rscript is not available. Continue with the provided evaluation tables.'
        return
    }
    & $hrdRscript.Source --version
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Rscript version check failed. Continue with the provided evaluation tables.' }
}
```

**기대 결과:** Rscript 버전 또는 미설치 안내가 표시된다. 미설치 상태는 기본 실습의 실패가 아니다. 설치되어 있어도 PATH에서 찾지 못한다면 설치 환경을 별도로 확인한 뒤 진행한다.

### 2. 재현을 선택했을 때만 별도 결과 경로로 실행

**작업 위치:** VS Code의 PowerShell, 저장소 루트. 아래 블록도 Rscript 위치를 새로 확인하므로 이전 블록의 변수에 의존하지 않는다. `08_실습산출물/07_선택_R재현`이 이미 있으면 아래 명령은 보존하고 재실행하지 않는다. 분석 모형·seed·caliper·원자료를 바꾸지 않는다.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {
        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'
    }
    function Assert-HrdFile([string]$hrdPathToCheck) {
        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {
            throw "STOP: Required file is missing: $hrdPathToCheck"
        }
        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {
            throw "STOP: Required file is empty: $hrdPathToCheck"
        }
    }

    $hrdRscript = Get-Command Rscript.exe -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($null -eq $hrdRscript) {
        Write-Output 'SKIPPED: Rscript is unavailable; use the provided evaluation tables.'
        return
    }
    $hrdROutput = '08_실습산출물/07_선택_R재현'
    if (Test-Path -LiteralPath $hrdROutput) {
        Write-Output 'SKIPPED: The existing optional R output folder is preserved. Inspect it before any rerun.'
        return
    }
    Assert-HrdFile '05_평가/03_PSM_DID_분석.R'
    Assert-HrdFile '04_운영/01_전체리더_참석현황.csv'
    Assert-HrdFile '05_평가/05_원자료/02_리더시점_패널.csv'
    & $hrdRscript.Source '05_평가/03_PSM_DID_분석.R' '.' $hrdROutput
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Optional R reproduction failed. Record the error; use the provided tables.' }
    $hrdRResult = Join-Path $hrdROutput '05_DID결과.csv'
    Assert-HrdFile $hrdRResult
    $hrdRPrimary = @(Import-Csv -LiteralPath $hrdRResult -Encoding UTF8 -ErrorAction Stop | Where-Object comparison_id -eq 'primary_post2')
    if ($hrdRPrimary.Count -ne 1) { throw 'STOP: The optional R output does not contain exactly one primary result.' }
    $hrdRPrimary | Format-List
}
```

**기대 결과:** 성공 시 별도 폴더에 분석 CSV가 생기고 고정 33쌍·완전 26쌍·19단위의 주 결과를 읽을 수 있다. 기본 실습의 `05_평가/06_분석결과`는 그대로 유지된다. 재현 실행과 결과표를 읽어 작성한 해석을 기록에서 구분한다.
