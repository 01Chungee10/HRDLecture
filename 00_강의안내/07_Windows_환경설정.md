# Windows 환경설정: PowerShell → Codex CLI → HRD 실습

**상태: Windows 11 x64·설치 지원 기준 사용자 확인**
**공식 문서 확인일: 2026-11-30**

이 문서는 처음 실습하는 사람이 Windows PowerShell에서 도구를 설치하고, 회사 계정으로 Codex CLI에 로그인하고, HRDLecture를 Clone해 가상자료 읽기·쓰기까지 확인하는 순서다. Codex CLI를 주 작업 도구로 사용하고 VS Code에서 파일과 수정 내용을 확인한다.

**Windows 11 x64와 회사 설치 지원을 수업 표준으로 사용하는 것은 사용자 확인을 마쳤다. 회사 환경이 바뀌면 별도로 안내한다.** 실제 참가 PC의 도구 설치·Enterprise SSO·로컬 Codex 권한·샌드박스·DRM/DLP·네트워크는 수업 전 사전 점검으로 확인한다. 기준 확인만으로 각 PC의 설치나 로그인까지 완료된 것은 아니다. 아래 설치 명령은 **Windows 11 x64, Windows PowerShell 5.1**을 기준으로 한다. Windows 10, ARM64, 32비트 셸이면 설치 전에 멈추고 회사 IT와 별도 환경을 확인한다. 공개 WinGet 또는 설치가 차단된 경우에도 회사 승인이 확인되기 전에는 다른 다운로드 경로로 넘어가지 않는다.

사전 준비는 수업 전에 진행한다. 예상 준비 시간은 30~60분이며, 회사 설치 지원 일정과 다운로드 대기 시간은 별도다. 이 문서의 명령은 자동 실행되지 않는다. 한 블록을 실행하고 기대 결과를 확인한 다음 블록으로 이동한다.

## 사용할 도구와 고정 기준

| 도구 | 기준 | 실습에서 하는 일 |
|---|---|---|
| Windows | Windows 11 x64, 회사 승인 업데이트 | 로컬 실행 환경 |
| Windows PowerShell | 5.1, 64비트 | 설치·버전 확인·로컬 명령 실행 |
| Python | **3.11.9 정확한 버전** | 자료 검사·선택형 로컬 서버 |
| Node.js | **26.13.1 LTS** | npm 설치·개발 코드 검사 |
| Git for Windows | 회사 승인 안정 버전 | 저장소 Clone·수정 상태 확인 |
| Visual Studio Code | 회사 승인 Stable | 파일 확인·편집·PowerShell 터미널 |
| Codex CLI | **0.166.0 리허설 기준** | 자료 읽기·코드 작성·실행·검토 |
| 브라우저 | 회사가 허용한 브라우저 | 로그인·실습 화면 확인 |

Node.js 26.13.1은 확인일 현재 공식 LTS 다운로드 기준이다. Codex CLI 0.166.0은 이 수업의 고정 리허설 버전이며 최신이라는 뜻이 아니다. Python은 이미 설치된 다른 3.11 패치를 임의로 내리지 않는다. Git·VS Code의 정확한 패치 번호는 고정하지 않고 회사 승인 Stable을 사용한다. [근거: S1~S8]

## 실행 장소를 구분한다

| 표시 | 붙여 넣을 곳 |
|---|---|
| Windows PowerShell | 시작 메뉴에서 연 Windows PowerShell의 PS 프롬프트 |
| VS Code의 Windows PowerShell | VS Code 하단 터미널의 PS 프롬프트 |
| Codex 입력창 | Codex를 실행한 뒤 보이는 대화 입력칸 |
| 브라우저 주소창 | 브라우저 위쪽 주소 입력칸 |
| 메뉴 조작 안내 | 화면에서 직접 선택하는 순서; 셸에 실행하지 않음 |

npm과 Codex 명령은 Windows용 .cmd 파일을 명시한다. 실행 정책을 전역으로 바꾸거나 TLS 검사를 끄는 단계는 없다. PowerShell 7이 설치돼 있어도 Windows PowerShell 5.1을 함께 사용할 수 있다. 한글을 포함한 별도 .ps1 파일을 5.1에서 실행할 때는 UTF-8 BOM 인코딩을 확인한다. 아래 명령을 터미널에 직접 붙여 넣는 과정에는 .ps1 파일 생성이 필요 없다. [근거: S9~S11]

## 순서대로 준비하기
### 1. 회사 PC 조건과 PowerShell을 확인한다

실행 장소: Windows 시작 메뉴 → Windows PowerShell → 일반 권한 창. Windows 11 x64와 회사 설치 지원 기준은 사용자 확인을 마쳤으며, 환경이 바뀌면 별도로 안내한다. 각 참가 PC에서는 Windows PowerShell 5.1·WinGet·설치 권한을 먼저 점검한다. 관리자 승인이 필요한 단계는 회사 설치 지원 절차를 따르고, Enterprise 로컬 Codex 권한·SSO·다운로드와 인증 연결·실습 폴더의 DRM/DLP 동작도 수업 전에 확인한다. 아래 진단은 PC 기본 조건을 확인하므로 계정·정책·연결의 실제 점검은 이어지는 단계에서 수행한다. Windows 10·ARM64·32비트 셸이면 설치 전에 멈추고 담당자에게 환경별 안내를 받는다. 정책을 바꾸거나 다른 설치 경로로 임의 우회하지 않는다.

**Windows PowerShell · PC 진단**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $PSVersionTable.PSVersion
    $hrdOs = Get-CimInstance -ClassName Win32_OperatingSystem -ErrorAction Stop
    $hrdCpu = Get-CimInstance -ClassName Win32_Processor -ErrorAction Stop | Select-Object -First 1
    $hrdOs | Select-Object Caption, Version, BuildNumber, OSArchitecture
    $hrdCpu | Select-Object Name, Architecture
    if ($PSVersionTable.PSVersion.Major -ne 5 -or $PSVersionTable.PSVersion.Minor -ne 1) { throw 'STOP: Open Windows PowerShell 5.1.' }
    if ($hrdOs.Caption -notmatch 'Windows 11' -or $hrdCpu.Architecture -ne 9 -or [IntPtr]::Size -ne 8) { throw 'STOP: This guide requires Windows 11 x64 and a 64-bit shell. Ask IT.' }
    Get-ExecutionPolicy -List
    Get-Command winget -ErrorAction Stop
    winget --version
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Ask IT to prepare WinGet.' }
    Write-Output 'PC_BASELINE_OK - company approval must be checked separately.'
}
```

**기대 결과:** PowerShell 5.1, Windows 11, CPU Architecture 9, WinGet 버전과 PC_BASELINE_OK가 보인다. 이 출력은 해당 PC의 기본 조건 확인이며, 도구 설치·SSO·Codex 접근 성공은 뒤의 단계에서 확인한다. WinGet 준비나 해당 PC의 설치 권한에 문제가 있으면 회사 설치 지원 절차로 해결한 뒤 진행한다.


### 2. Python 3.11.9를 정확히 설치한다

실행 장소: 같은 Windows PowerShell 창. 회사가 허용한 설치만 진행한다. 아래 코드는 기존 Python 3.11 버전을 먼저 확인한다. 3.11.17 등 다른 패치가 있으면 자동 변경하지 않고 멈춘다. Python 3.11이 이미 있는데 런처가 없거나 여러 배포판이 섞여 있으면 IT가 설치 상태를 먼저 정리한다. 설치가 필요할 때는 WinGet에서 3.11.9를 조회한 뒤 같은 버전을 지정한다. 목록에 없거나 설치가 차단되면 문서 부록 A의 공식 설치 파일 경로를 IT와 확인한다.

**Windows PowerShell · 기존 버전 확인 및 고정 설치**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdPython311 = $null
    if (Get-Command py.exe -ErrorAction SilentlyContinue) {
        $hrdPython311 = & py.exe -3.11 -c "import sys; print('.'.join(map(str, sys.version_info[:3])))" 2>$null
        if ($LASTEXITCODE -ne 0) { $hrdPython311 = $null }
    }
    if ($hrdPython311 -and $hrdPython311.Trim() -ne '3.11.9') { throw 'STOP: Another Python 3.11 patch is installed. Ask IT; do not downgrade automatically.' }
    if ($hrdPython311 -and $hrdPython311.Trim() -eq '3.11.9') {
        Write-Output 'Python 3.11.9 is already installed.'
    } else {
        winget show --id Python.Python.3.11 --exact --source winget --version 3.11.9
        if ($LASTEXITCODE -ne 0) { throw 'STOP: Python 3.11.9 is not available from this source. Ask IT.' }
        winget install --id Python.Python.3.11 --exact --source winget --version 3.11.9 --architecture x64 --scope user
        if ($LASTEXITCODE -ne 0) { throw 'STOP: Python installation did not complete. Check the displayed error with IT.' }
    }
}
```

**기대 결과:** 이미 설치된 Python 3.11.9를 확인하거나 해당 버전 설치가 완료된다. 설치 후 실제 버전 검사는 6단계의 새 PowerShell에서 한다. 다른 3.11 패치가 보이면 현재 버전을 보존하고 담당자와 해결한다.


### 3. Node.js 26.13.1 LTS를 설치한다

실행 장소: 같은 Windows PowerShell 창. Node.js는 Codex의 npm 설치와 뒤의 개발 코드 검사에 사용한다. 기존 Node가 다른 버전이면 회사 승인 기준을 확인한 뒤 진행한다. 아래 코드는 기존 버전을 임의 교체하지 않는다. WinGet에서 26.13.1을 조회할 수 있을 때만 설치한다. 해당 버전이 없으면 문서 부록 A의 공식 MSI를 IT가 승인한 경우에만 사용한다.

**Windows PowerShell · Node.js 버전 조회 및 설치**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdNodeVersion = $null
    if (Get-Command node.exe -ErrorAction SilentlyContinue) { $hrdNodeVersion = & node.exe --version }
    if ($hrdNodeVersion -and $hrdNodeVersion.Trim() -ne 'v26.13.1') { throw 'STOP: A different Node.js version is installed. Ask IT before changing it.' }
    if ($hrdNodeVersion -and $hrdNodeVersion.Trim() -eq 'v26.13.1') {
        Write-Output 'Node.js v26.13.1 is already installed.'
    } else {
        winget show --id OpenJS.NodeJS.LTS --exact --source winget --version 26.13.1
        if ($LASTEXITCODE -ne 0) { throw 'STOP: Node.js 26.13.1 is not available from this source. Ask IT.' }
        winget install --id OpenJS.NodeJS.LTS --exact --source winget --version 26.13.1 --architecture x64
        if ($LASTEXITCODE -ne 0) { throw 'STOP: Node.js installation did not complete. Check the displayed error with IT.' }
    }
}
```

**기대 결과:** Node.js 26.13.1 설치가 완료되거나 같은 버전이 이미 설치되어 있다는 메시지가 나온다. 관리자 승인 창이 나오면 회사가 정한 승인 절차를 따른다.


### 4. Git for Windows를 설치한다

실행 장소: 같은 Windows PowerShell 창. Git은 저장소를 Clone하고 내 수정 상태를 확인하는 도구다. 회사가 승인한 안정 버전을 사용한다. 이미 Git 명령이 있으면 아래 코드는 해당 설치를 유지한다. 설치가 실패하면 다음 프로그램 설치로 넘어가지 않고 표시된 오류를 확인한다.

**Windows PowerShell · Git for Windows 설치**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Get-Command git.exe -ErrorAction SilentlyContinue)) {
        winget install --id Git.Git --exact --source winget
        if ($LASTEXITCODE -ne 0) { throw 'STOP: Git installation did not complete. Ask IT.' }
    }
    Write-Output 'GIT_INSTALL_STEP_DONE - verify the executable in the new terminal later.'
}
```

**기대 결과:** Git 설치가 완료되거나 기존 Git 설치를 유지한다. GIT_INSTALL_STEP_DONE이 나오면 다음 VS Code 설치로 이동한다. 실제 버전과 실행 경로는 새 터미널에서 다시 확인한다.


### 5. VS Code를 설치한다

실행 장소: 같은 Windows PowerShell 창. VS Code는 파일을 읽고 수정하고 PowerShell 터미널을 여는 IDE다. 회사가 승인한 Stable 버전을 사용한다. 사용자 범위 설치를 지정하며, 이미 code.cmd 명령이 있으면 해당 설치를 유지한다.

**Windows PowerShell · VS Code Stable 사용자 설치**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Get-Command code.cmd -ErrorAction SilentlyContinue)) {
        winget install --id Microsoft.VisualStudioCode --exact --source winget --scope user
        if ($LASTEXITCODE -ne 0) { throw 'STOP: VS Code installation did not complete. Ask IT.' }
    }
    Write-Output 'Close PowerShell and VS Code. Reopen Windows PowerShell before the version checks.'
}
```

**기대 결과:** VS Code 설치가 완료된다. 다음 단계 전에 열려 있는 PowerShell과 VS Code를 닫아 새 설치 경로가 반영되도록 한다.


### 6. 새 PowerShell에서 필수 도구의 버전을 검증한다

실행 장소: 설치 창을 닫고 다시 연 Windows PowerShell 5.1. 시작 메뉴에서 Windows PowerShell을 새로 연다. 이 단계는 설치 성공 메시지와 실제 실행 버전을 대조한다. Python과 Node는 지정 버전까지 확인하고, Git과 VS Code는 안정 버전 형식 및 실행 경로를 확인한다. VERSION_CHECK_OK가 나오기 전에는 다음 단계로 가지 않는다.

**Windows PowerShell · 버전과 실행 경로 검사**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $PSVersionTable.PSVersion
    py -3.11 --version
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Python launcher cannot start Python 3.11.' }
    py -3.11 -c "import sys; assert sys.version_info[:3] == (3, 11, 9), sys.version; print('PYTHON_OK', sys.executable)"
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Python must be exactly 3.11.9.' }
    $hrdNodeVersion = node.exe --version
    $hrdNodeVersion
    if ($LASTEXITCODE -ne 0 -or $hrdNodeVersion.Trim() -ne 'v26.13.1') { throw 'STOP: Node.js must be v26.13.1.' }
    npm.cmd --version
    if ($LASTEXITCODE -ne 0) { throw 'STOP: npm.cmd is unavailable.' }
    $hrdGitVersion = git.exe --version
    $hrdGitVersion
    if ($LASTEXITCODE -ne 0 -or $hrdGitVersion -notmatch '^git version \d+\.\d+\.\d+') { throw 'STOP: Check Git for Windows.' }
    $hrdCodeVersion = code.cmd --version
    $hrdCodeVersion
    if ($LASTEXITCODE -ne 0 -or $hrdCodeVersion[0] -notmatch '^\d+\.\d+\.\d+$') { throw 'STOP: Check the approved stable VS Code installation.' }
    Get-Command py.exe, node.exe, npm.cmd, git.exe, code.cmd | Select-Object Name, Source
    Write-Output 'VERSION_CHECK_OK'
}
```

**기대 결과:** Python 3.11.9, PYTHON_OK, v26.13.1, npm 숫자 버전, git version으로 시작하는 버전, VS Code의 버전·커밋·아키텍처, VERSION_CHECK_OK가 나온다. 명령을 찾지 못하면 새 창인지와 회사 승인 설치 경로를 확인한다.


### 7. Codex CLI 0.166.0을 설치한다

실행 장소: 버전 검증을 마친 Windows PowerShell. 이 수업의 리허설 기준은 Codex CLI 0.166.0이다. 최신 버전을 뜻하지 않는다. 다른 방식의 Codex가 이미 설치되어 있으면 먼저 IT에 실행 경로를 확인해 중복 설치를 피한다. npm과 Codex는 .cmd 명령을 명시하므로 PowerShell 실행 정책을 변경하지 않는다.

**Windows PowerShell · 기존 Codex 경로 확인**

```powershell
Get-Command codex, codex.cmd -All -ErrorAction SilentlyContinue | Select-Object Name, Source
```

**Windows PowerShell · 회사 승인 후 npm 설치**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    npm.cmd install -g @openai/codex@0.166.0
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Codex installation did not complete. Ask IT.' }
    Write-Output 'Close this window and reopen Windows PowerShell.'
}
```

**기대 결과:** npm 설치가 오류 없이 끝난다. Codex의 전역 npm 설치 위치는 계정별로 다를 수 있다. 다음 단계의 새 창에서 실제 버전과 경로를 확인한다.


### 8. Codex에서 회사 계정으로 로그인한다

실행 장소: 다시 연 Windows PowerShell 5.1과 로그인용 브라우저. 먼저 Codex 버전이 0.166.0인지 확인한다. 로그인 창에서는 회사의 ChatGPT Enterprise 계정과 대상 워크스페이스를 선택하고 SSO를 완료한다. 로컬 Codex 사용 권한은 관리자가 허용해야 한다. 로그인 오류를 해결하기 위해 개인 API 키를 대신 입력하거나 인증 정보를 채팅에 붙이지 않는다.

**Windows PowerShell · Codex 버전 확인 및 브라우저 로그인**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdCodexVersion = codex.cmd --version
    $hrdCodexVersion
    if ($LASTEXITCODE -ne 0 -or $hrdCodexVersion.Trim() -ne 'codex-cli 0.166.0') { throw 'STOP: Check the approved Codex 0.166.0 installation.' }
    Get-Command codex.cmd | Select-Object Name, Source
    codex.cmd login
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Complete the approved company login flow before continuing.' }
    codex.cmd login status
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Codex login is not complete.' }
}
```

**기대 결과:** codex-cli 0.166.0과 ChatGPT 로그인 상태가 확인된다. 브라우저에서 회사 워크스페이스를 선택했는지 확인한다. 세션 안의 최종 워크스페이스와 권한은 12단계에서 다시 확인한다.


### 9. 교육용 저장소의 공개 여부를 확인한다

실행 장소: Windows PowerShell에서 브라우저를 열고 브라우저에서 확인. 원본 HRDLecture는 교육용 공개 저장소다. 수강생별 GitHub 초대·로그인·토큰 없이 파일을 조회하고 Clone할 수 있다. 주소의 파일 목록이 로그인 없이 보이는지 시크릿/InPrivate 창에서도 확인한다. 404·Repository not found 또는 연결 오류가 나오면 주소를 다시 확인하고, 사내 GitHub 접속·프록시·네트워크 정책과 실제 오류를 강사·IT에 확인한다. 저장소 접근을 해결하기 위해 비공개 초대나 개인 토큰을 요청하지 않는다.

**Windows PowerShell · 저장소 주소 열기**

```powershell
Start-Process 'https://github.com/01chungee10/HRDLecture'
```

**브라우저 · 직접 확인할 항목**

```text
새 시크릿/InPrivate 창에서 같은 저장소 주소를 연다.
로그인 없이 파일 목록이 보이는지 확인한다.
00_시작하기.md와 09_실습가이드 폴더가 보이면 다음으로 이동한다.
보이지 않으면 주소와 사내 GitHub 접속·네트워크 정책을 확인하고 실제 오류를 강사·IT에 전달한다.
```

**기대 결과:** 공개 원본 주소에서 교육자료 파일 목록이 GitHub 로그인 없이 보인다. 파일 목록을 확인한 뒤 Clone 단계로 이동한다. 접속이 실패하면 주소와 회사 네트워크를 확인하고 실제 오류를 해결한 뒤 진행한다.


### 10. HRDLecture를 Clone하고 개인 브랜치를 만든다

실행 장소: Windows PowerShell. 기본 작업 위치는 사용자 폴더 아래 Github/HRDLecture다. 이 위치가 회사에서 승인한 로컬 작업 폴더인지 확인한다. 경로 변수 이름은 hrdWorkspace와 hrdRoot를 사용한다. 같은 이름의 폴더가 있으면 코드는 멈추므로 지우지 말고 문서 부록 B에서 기존 복제본의 위치를 확인한다. Clone 실패 시 현재 폴더와 오류를 확인한 뒤 강사에게 문의한다.

**Windows PowerShell · 경로 확인과 Clone**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdWorkspace = Join-Path $env:USERPROFILE 'Github'
    $hrdRoot = Join-Path $hrdWorkspace 'HRDLecture'
    if (-not (Test-Path -LiteralPath $hrdWorkspace)) { New-Item -ItemType Directory -Path $hrdWorkspace -ErrorAction Stop | Out-Null }
    if (Test-Path -LiteralPath $hrdRoot) { throw 'STOP: HRDLecture already exists. Review the existing folder; do not delete it.' }
    git.exe clone -- 'https://github.com/01chungee10/HRDLecture.git' $hrdRoot
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Clone failed. Check publication status and the displayed error.' }
    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop
    git.exe switch -c practice/my-hrd
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Check the branch state before continuing.' }
    git.exe status --short --branch
    code.cmd .
}
```

**기대 결과:** Github/HRDLecture에 파일이 생기고 Git 상태에 practice/my-hrd 브랜치가 보인다. VS Code가 이 폴더를 연다. Clone만으로 원격 저장소에 변경이 올라가지 않는다.


### 11. VS Code의 Windows PowerShell 터미널을 준비한다

실행 장소: 방금 열린 VS Code. 왼쪽 탐색기에 HRDLecture 파일이 보이는지 확인한다. 작업공간 신뢰 안내가 나오면 강사가 배포한 저장소인지 확인하고 회사 정책에 맞게 선택한다. 터미널 기본 프로필을 Windows PowerShell로 고른 뒤 새 터미널을 만든다. PowerShell 7이 열렸다면 같은 작업공간에서 Windows PowerShell 5.1 프로필로 다시 연다. 이어서 설치·변경을 하지 않는 자동 환경 점검을 실행한다. 이 도구의 통과는 로그인·샌드박스·DRM 검증을 대신하지 않는다.

**VS Code · 메뉴 조작 안내**

```text
Ctrl+Shift+P → Terminal: Select Default Profile → Windows PowerShell
Terminal(터미널) 메뉴 → New Terminal(새 터미널)
하단의 터미널 이름과 PS로 시작하는 프롬프트를 확인한다.
```

**VS Code의 Windows PowerShell · 실행 위치 확인**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $PSVersionTable.PSVersion
    if ($PSVersionTable.PSVersion.Major -ne 5 -or $PSVersionTable.PSVersion.Minor -ne 1) { throw 'STOP: Select Windows PowerShell 5.1 in VS Code.' }
    $hrdWorkspace = Join-Path $env:USERPROFILE 'Github'
    $hrdRoot = Join-Path $hrdWorkspace 'HRDLecture'
    if (-not (Test-Path -LiteralPath (Join-Path $hrdRoot '.git'))) { throw 'STOP: Check the cloned HRDLecture folder.' }
    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop
    Get-Location
    git.exe status --short --branch
}
```

**VS Code의 Windows PowerShell · 자동 환경 점검**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    py -3.11 '09_실습가이드/08_환경점검.py'
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Resolve the environment checks before starting Codex.' }
}
```

**기대 결과:** PowerShell 버전이 5.1이고 현재 위치가 Github/HRDLecture이며 practice/my-hrd 브랜치가 보인다. 이후 실습용 셸 명령은 이 저장소 루트에서 실행한다. 자동 환경 점검의 필수 항목이 모두 통과하고 종료 코드가 0이어야 한다.


### 12. Codex를 시작하고 작업공간 권한을 확인한다

실행 장소: VS Code의 Windows PowerShell에서 시작한 뒤 Codex 입력창. 먼저 셸 명령을 실행하고, Codex 화면이 열린 다음 상태 명령을 입력한다. Codex를 주 작업 도구로 사용하고 VS Code에서 파일과 수정 내용을 확인한다. Windows 샌드박스 초기 설정이나 관리자 승인이 요구되면 회사가 승인한 절차를 따른다. 정책 오류가 나면 샌드박스를 해제하지 말고 문서의 IT 부록을 전달한다.

**VS Code의 Windows PowerShell · Codex 시작**

```powershell
codex.cmd --sandbox workspace-write --ask-for-approval on-request
```

**Codex 입력창 · 세션 상태 확인**

```text
/status
```

**기대 결과:** Codex 화면에서 대상 회사 워크스페이스, HRDLecture 작업 위치, 유효 권한을 확인한다. workspace-write와 on-request를 요청했어도 관리 정책이 우선한다. read-only 또는 설정 실패 상태이면 쓰기 확인 전에 강사·IT와 해결한다.


### 13. Codex가 가상자료를 실제로 읽는지 확인한다

실행 장소: 열린 Codex 입력창. 아래는 PowerShell 명령이 아니라 Codex에 보낼 요청문이다. 지정한 설명 파일만 읽어 자료의 성격을 확인한다. 파일을 읽지 못했는데 성공했다고 응답하면 오류와 실제 실행 결과를 확인한다.

**Codex 입력창 · 읽기 확인 요청문**

```text
HRDLecture 실습 환경의 읽기 권한을 확인해 주세요.
현재 작업 폴더를 확인하고, 06_공통자료/00_가상데이터_설명.md만 읽어 주세요.
자료가 가상임을 보여 주는 근거와 파일의 행 단위·식별자 의미를 3문장으로 설명해 주세요.
Python 실행은 py -3.11을 명시하고 sys.version_info[:3]가 (3, 11, 9)인지 실제로 확인해 주세요.
어떤 명령과 파일 읽기에 성공했는지, 무엇이 아직 미확인인지 구분해 주세요.
지금은 파일 생성·수정, 패키지 설치, 외부 전송을 하지 마세요.
```

**기대 결과:** Codex가 지정 파일에 근거한 가상자료 설명과 행 단위·식별자 의미, 실제 Python 3.11.9 실행 확인을 보여 준다. 파일에서 확인할 수 없는 정보는 추정하지 않고 미확인으로 남긴다.


### 14. Codex의 가상 파일 쓰기 권한을 확인한다

실행 장소: 같은 Codex 입력창. 원본 교육자료 대신 08_실습산출물 안에 내용이 정해진 FAKE 확인 파일 하나를 만든다. 파일이 이미 있으면 덮어쓰지 않고 현재 내용을 확인한다. 승인 요청이 나오면 요청 경로와 작업 내용이 아래 범위인지 확인한다. 회사 정책으로 거부되면 중단하고 담당자에게 표시된 오류를 전달한다.

**Codex 입력창 · FAKE 파일 쓰기 요청문**

```text
가상자료만 사용해 작업 폴더의 쓰기 권한을 확인해 주세요.
08_실습산출물/00_환경확인_FAKE.txt 파일을 UTF-8로 새로 만들어 주세요.
파일 내용은 다음 두 줄로 합니다.
HRD_SETUP_FAKE
This is synthetic training data.
같은 파일이 이미 있으면 덮어쓰지 말고 읽어서 내용이 같은지 알려 주세요.
08_실습산출물 폴더가 없으면 저장소 안에 그 폴더만 만들어 주세요.
원본 파일, 다른 산출물, Git 설정은 수정하지 마세요.
생성 후 파일을 다시 읽고, 실제 성공 여부와 경로를 알려 주세요.
```

**기대 결과:** 지정된 FAKE 파일이 생성되고 Codex의 다시 읽기 결과에 두 줄이 보인다. 이 파일은 환경 확인용이며 준비 단계의 별도 제출물로 채점하지 않는다.


### 15. 새 터미널에서 쓰기 결과를 직접 확인한다

실행 장소: VS Code에서 + 버튼 또는 터미널 메뉴로 추가한 Windows PowerShell 터미널. Codex가 켜진 터미널은 그대로 두고 새 셸을 하나 연다. AI의 완료 메시지와 실제 파일을 대조한다.

**VS Code의 새 Windows PowerShell · FAKE 결과 읽기**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdRoot = Join-Path (Join-Path $env:USERPROFILE 'Github') 'HRDLecture'
    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop
    $hrdSmokePath = Join-Path $hrdRoot '08_실습산출물\00_환경확인_FAKE.txt'
    if (-not (Test-Path -LiteralPath $hrdSmokePath -PathType Leaf)) { throw 'STOP: The FAKE check file is missing.' }
    Get-Content -LiteralPath $hrdSmokePath -Encoding UTF8 -ErrorAction Stop
    git.exe status --short --untracked-files=all -- '08_실습산출물/00_환경확인_FAKE.txt'
}
```

**기대 결과:** HRD_SETUP_FAKE와 This is synthetic training data.가 보인다. 새로 만든 파일이면 Git 상태에 해당 파일이 미추적 파일로 나타난다. 파일 내용을 읽지 못하면 DRM/DLP와 Windows 파일 권한을 IT가 확인한다.


### 16. 로컬 실습 가이드를 연다

실행 장소: 15단계의 VS Code Windows PowerShell. 아래 명령은 Clone한 HTML을 기본 브라우저로 연다. 로컬 파일 열기가 회사 정책에 의해 제한된 경우에만 17단계의 로컬 서버를 사용한다. 이 화면은 명령을 자동 실행하지 않으므로 버튼으로 복사한 뒤 안내된 실행 장소에 붙여 넣는다.

**VS Code의 Windows PowerShell · 실습 가이드 열기**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdRoot = Join-Path (Join-Path $env:USERPROFILE 'Github') 'HRDLecture'
    $hrdGuide = Join-Path $hrdRoot '09_실습가이드\01_실습페이지.html'
    if (-not (Test-Path -LiteralPath $hrdGuide -PathType Leaf)) { throw 'STOP: The guide HTML file is missing.' }
    Start-Process -FilePath $hrdGuide
}
```

**기대 결과:** 브라우저에서 00 준비부터 06 적용까지 7단계가 보인다. 자료 링크, 명령·요청문 복사, 체크·메모 입력을 확인한다. 첫 화면은 브라우저만으로 열 수 있다.


### 17. 필요할 때만 Python 로컬 서버를 사용한다

실행 장소: VS Code의 별도 Windows PowerShell 터미널. 직접 HTML 열기가 제한되어 있고 회사가 로컬 서버 사용을 허용한 경우에 진행한다. Python 표준라이브러리만 사용하므로 가상환경, pip 설치, PyPI 접속은 필요 없다. 서버 터미널은 켜 둔 채 브라우저를 연다. 끝낼 때 그 터미널에서 Ctrl+C로 종료한다. 기본 포트 충돌은 문서 부록 B를 참고한다.

**VS Code의 Windows PowerShell · 로컬 서버 실행**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdRoot = Join-Path (Join-Path $env:USERPROFILE 'Github') 'HRDLecture'
    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop
    py -3.11 '09_실습가이드/05_로컬실행.py'
}
```

**브라우저 주소창 · 같은 PC에서 열 주소**

```text
http://127.0.0.1:8765/
```

**기대 결과:** 터미널에 HRD AI 실습실 주소가 표시되고 같은 PC의 브라우저에서 가이드가 열린다. 서버는 이 Clone의 파일을 읽기 전용으로 보여 주며 참가자들의 결과를 한곳에 합치지 않는다.


### 18. 준비를 마치고 01 요구분석으로 이동한다

실행 장소: 브라우저의 실습 가이드, VS Code, Codex 입력창. 이제 브라우저에서 01 요구분석을 선택하고 목표·입력자료·할 일·판단 기준을 확인한다. 해당 단계의 요청문을 Codex 입력창에 붙여 넣고 VS Code에서 실제 결과를 확인한다. 아래 명령으로 전체 흐름 문서를 함께 열 수 있다. R 설치와 전체 데이터 재생성은 기본 실습의 선행조건이 아니다. 평가 단계는 제공 분석결과를 읽고 해석하는 경로로 진행한다.

**VS Code의 Windows PowerShell · 전체 흐름 문서 열기**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdRoot = Join-Path (Join-Path $env:USERPROFILE 'Github') 'HRDLecture'
    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop
    code.cmd '00_강의안내/06_Clone후_단계별실습.md'
}
```

**브라우저와 Codex · 다음 실습 순서**

```text
브라우저: 01 요구분석 → 목표와 입력자료 확인 → 요청문 복사
Codex 입력창: 복사한 요청문 전달 → 제시된 근거와 초안 검토
VS Code: 08_실습산출물의 실제 결과 파일 확인
브라우저: 판단·수정 내용을 메모하고 확인한 항목만 체크
```

**기대 결과:** 준비 도구 확인과 FAKE 읽기·쓰기 검증을 마친 뒤 요구분석을 시작한다. 원본·예시답안을 보존하고 개인 결과는 지정된 경로에 저장한다.

## 준비 완료 점검

- [ ] 확인된 Windows 11 x64·설치 지원 기준에 따라 참가 PC의 실행 환경과 로컬 Codex 권한을 점검했다.
- [ ] Python 3.11.9, Node.js 26.13.1, Codex CLI 0.166.0을 실제 명령으로 확인했다.
- [ ] Git for Windows와 VS Code Stable이 실행된다.
- [ ] 회사 ChatGPT Enterprise 워크스페이스로 로그인했다.
- [ ] 공개된 원본 저장소를 Clone하고 practice/my-hrd 브랜치를 확인했다.
- [ ] VS Code의 PowerShell에서 Codex 작업 위치와 권한을 확인했다.
- [ ] Codex의 가상자료 읽기·FAKE 파일 쓰기와 직접 다시 읽기를 확인했다.
- [ ] [실습페이지](../09_실습가이드/01_실습페이지.html)를 열고 01 요구분석으로 이동할 수 있다.

이 체크는 직접 확인한 사실만 표시한다. 가이드가 설치·로그인·파일을 자동 검증했다는 뜻이 아니다. 준비 단계의 공식 제출물은 없으며 FAKE 파일은 환경 확인용이다.

## R과 추가 Python 패키지의 범위

기본 실습은 Python 표준라이브러리와 이미 제공된 파일을 사용한다. 가상환경 생성, pip 설치, PyPI 연결은 기본 준비의 필수 조건이 아니다. 추가 패키지가 필요한 작업을 나중에 선택할 때 해당 패키지의 설치·접속을 별도로 승인받는다.

평가 단계는 [제공 분석결과](../05_평가/06_분석결과/00_결과요약.md)를 확인하고 근거를 해석하는 것이 기본 경로다. R 설치는 선행조건이 아니다. R로 전체 분석을 다시 실행하면 제공 결과 파일이 바뀔 수 있으므로 강사·중급자 재현 경로로 따로 다룬다. 준비 단계에서 전체 데이터 재생성 명령을 실행하지 않는다.

## 부록 A. 회사가 승인한 공식 설치 파일 대체 경로

<details>
<summary>IT 승인 후에만 펼쳐 사용할 Python·Node 공식 설치 파일 경로</summary>

WinGet에 고정 버전이 없거나 공개 WinGet을 사용하지 않는 조직에서, IT가 공식 설치 파일 사용을 승인한 경우의 대안이다. WinGet 차단이 다운로드·설치 허용을 의미하지 않는다. 아래 코드는 **Windows 11 x64가 확인된 PC**에서 사용한다. 기존 Python 3.11.17 등 다른 패치가 있으면 2단계의 확인에서 멈추고 IT의 처리 결정을 따른다.

### A1. Python 3.11.9 공식 x64 설치 파일

**실행 장소: IT가 허용한 Windows PowerShell.** 사용자 범위 Python과 런처, pip를 설치한다. 공식 파일의 서명이 유효하지 않으면 실행하지 않는다. [근거: S17]

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdPythonInstaller = Join-Path $env:TEMP 'python-3.11.9-amd64.exe'
    Invoke-WebRequest -UseBasicParsing -Uri 'https://www.python.org/ftp/python/3.11.9/python-3.11.9-amd64.exe' -OutFile $hrdPythonInstaller -ErrorAction Stop
    $hrdPythonSignature = Get-AuthenticodeSignature -LiteralPath $hrdPythonInstaller
    if ($hrdPythonSignature.Status -ne 'Valid') { throw 'STOP: Python installer signature is not valid. Ask IT.' }
    $hrdPythonInstall = Start-Process -FilePath $hrdPythonInstaller -ArgumentList @('/passive', 'InstallAllUsers=0', 'InstallLauncherAllUsers=0', 'PrependPath=1', 'Include_pip=1') -Wait -PassThru
    $hrdPythonInstall.ExitCode
    if ($hrdPythonInstall.ExitCode -notin @(0, 3010)) { throw 'STOP: Python installer returned an error.' }
}
```

**기대 결과:** 서명이 유효하고 설치 종료 코드가 0이다. 3010이면 재시작이 필요하므로 회사 절차에 따른다. 새 PowerShell을 열어 6단계의 Python 정확 버전 검증을 수행한다. ARM64 설치 파일은 Python 3.11.9 공식 페이지에서 실험 상태로 표시되므로 이 x64 안내를 대신 적용하지 않는다. [근거: S1~S2]

### A2. Node.js 26.13.1 공식 x64 MSI

**실행 장소: IT가 허용한 Windows PowerShell.** 관리자 승인 요청은 회사 절차에 따른다. 설치 창에서는 Node.js와 npm 기본 구성을 확인해 완료한다.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdNodeInstaller = Join-Path $env:TEMP 'node-v26.13.1-x64.msi'
    Invoke-WebRequest -UseBasicParsing -Uri 'https://nodejs.org/dist/v26.13.1/node-v26.13.1-x64.msi' -OutFile $hrdNodeInstaller -ErrorAction Stop
    $hrdNodeSignature = Get-AuthenticodeSignature -LiteralPath $hrdNodeInstaller
    if ($hrdNodeSignature.Status -ne 'Valid') { throw 'STOP: Node.js installer signature is not valid. Ask IT.' }
    $hrdNodeArguments = @('/i', ('"{0}"' -f $hrdNodeInstaller))
    $hrdNodeInstall = Start-Process -FilePath 'msiexec.exe' -ArgumentList $hrdNodeArguments -Wait -PassThru
    $hrdNodeInstall.ExitCode
    if ($hrdNodeInstall.ExitCode -notin @(0, 3010)) { throw 'STOP: Node.js installer returned an error.' }
}
```

**기대 결과:** 설치 종료 코드 0을 확인한다. 3010이면 회사 절차에 따라 재시작한다. 새 PowerShell에서 6단계의 Node와 npm 버전 검증을 수행한다. Node 공식 릴리스 페이지에 x64와 ARM64 파일이 별도로 있으므로 CPU에 맞는 파일은 IT가 선택한다. [근거: S3~S4]

</details>

## 부록 B. 자주 멈추는 지점

### B1. HRDLecture 폴더가 이미 있다

**실행 장소: Windows PowerShell.** 아래 명령은 기존 파일을 지우거나 다시 Clone하지 않고 위치·원본 주소·수정 상태를 읽는다.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdRoot = Join-Path (Join-Path $env:USERPROFILE 'Github') 'HRDLecture'
    if (-not (Test-Path -LiteralPath (Join-Path $hrdRoot '.git'))) { throw 'STOP: This folder is not the expected Git clone. Ask the instructor.' }
    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop
    git.exe remote get-url origin
    git.exe status --short --branch
}
```

**기대 결과:** 원본 주소가 아래와 일치하고 기존 수정 상태를 확인할 수 있다.

```text
https://github.com/01chungee10/HRDLecture.git
```

현재 수정 내용과 원본 주소가 맞는지 강사와 확인한 뒤, 이미 만든 개인 브랜치로 이어갈 수 있다. 브랜치가 없을 때만 새로 만든다.

**실행 장소: 확인을 마친 같은 PowerShell, HRDLecture 루트.**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    git.exe show-ref --verify --quiet refs/heads/practice/my-hrd
    if ($LASTEXITCODE -eq 0) {
        git.exe switch practice/my-hrd
    } else {
        git.exe switch -c practice/my-hrd
    }
    if ($LASTEXITCODE -ne 0) { throw 'STOP: Check existing changes and branch state with the instructor.' }
    git.exe status --short --branch
    code.cmd .
}
```

**기대 결과:** 기존 수정 파일을 보존한 채 practice/my-hrd가 표시된다. 브랜치 전환이 막히면 오류를 확인하며 강제 전환·초기화·파일 삭제를 하지 않는다.

### B2. npm 또는 Codex를 실행하면 스크립트 정책 오류가 난다

**실행 장소: Windows PowerShell.** .ps1 대신 아래 .cmd 명령이 선택되는지 확인한다.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    Get-ExecutionPolicy -List
    Get-Command npm.cmd, codex.cmd -All -ErrorAction SilentlyContinue | Select-Object Name, Source
    npm.cmd --version
    codex.cmd --version
}
```

**기대 결과:** 설치 경로와 버전이 나온다. .cmd도 차단되면 회사의 앱 실행 정책 문제를 IT가 확인한다. MachinePolicy·UserPolicy 설정을 바꾸거나 전역 실행 정책을 해제하지 않는다. [근거: S9~S10]

### B3. 브라우저 로그인 반환이 막힌다

Device Code 로그인은 조직 관리자가 허용한 경우에만 사용할 수 있다. 허용 여부가 미확인이면 IT에 먼저 확인한다.

**실행 장소: 허용을 확인한 Windows PowerShell.**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    codex.cmd login --device-auth
    codex.cmd login status
}
```

**기대 결과:** CLI가 제공하는 로그인 주소·일회용 코드를 본인 브라우저에서 사용해 로그인하고 ChatGPT 인증 상태를 확인한다. 코드를 채팅에 전달하지 않는다. 회사 SSO 또는 워크스페이스 권한 오류는 이 명령만으로 해결되지 않을 수 있다. [근거: S12~S13]

### B4. 로컬 서버의 8765 포트가 사용 중이다

**실행 장소: HRDLecture 루트의 Windows PowerShell.**

```powershell
py -3.11 '09_실습가이드/05_로컬실행.py' --port 8766
```

**브라우저 주소창:**

```text
http://127.0.0.1:8766/
```

**기대 결과:** 새 주소에서 가이드가 열린다. 다른 프로그램을 강제로 종료할 필요는 없다. 종료할 때는 서버 터미널에서 Ctrl+C를 누른다.

### B5. Codex 대화를 끝내고 PowerShell로 돌아간다

**실행 장소: Codex 입력창.** 대화를 종료할 때 아래 명령을 입력한다.

```text
/exit
```

**기대 결과:** Codex 화면이 닫히고 PS로 시작하는 PowerShell 프롬프트로 돌아온다. 실습 중에는 Codex 터미널을 유지하고 별도 PowerShell 터미널에서 파일·브라우저를 확인해도 된다.

## 부록 C. IT 담당자용 Codex Windows 확인

<details>
<summary>Enterprise 권한·네트워크·MXC 및 기존 샌드박스 확인</summary>

### C1. 계정과 회사 PC 확인 범위

Windows 11 x64·설치 지원 기준은 사용자 확인을 마쳤다. 아래 표는 각 참가 PC와 계정에서 실제로 수행할 사전 점검 범위이며, 설치·로그인·권한 검증 완료 기록이 아니다. 회사 환경이 바뀌면 별도로 안내한다.

| 항목 | 확인할 결과 |
|---|---|
| 회사 계정 | 대상 Enterprise 워크스페이스의 구성원·좌석·SSO 로그인 확인 |
| 로컬 Codex | 관리 화면의 Allow members to use Codex locally 또는 Allow members to use Codex and Work Locally 허용 |
| 설치 범위 | Node·Git 설치 승인, Python·VS Code 사용자 설치 허용, npm global prefix의 계정과 쓰기 권한 |
| GitHub | 교육용 원본의 공개 파일 조회·Clone 허용 |
| 다운로드 | python.org, nodejs.org, 공식 Git/VS Code 배포, WinGet 소스, npm registry와 배포 파일 연결 |
| 모델 연결 | ChatGPT 인증과 TCP 443의 HTTPS·WebSocket 연결 |
| 파일 정책 | 승인된 실습 폴더에서 가상 .md·.txt·.py·.json·.csv·.html·.js 파일 읽기·생성·수정 가능 여부 |

워크스페이스 구성원이라는 사실과 로컬 실행 권한은 별개다. API 키 인증은 API 조직 정책을 따르므로 이 수업의 Enterprise 로그인 흐름과 임의 교체하지 않는다. 기본 Python 실습에는 PyPI 연결이 필요하지 않다. [근거: S12~S14]

### C2. Windows 샌드박스 확인

공식 문서는 지원 장치에서 MXC를 권장하고, 지원되지 않거나 정책으로 비활성화된 장치에서는 승인된 elevated 방식을 기존 대안으로 설명한다. MXC 기능은 Windows 11 24H2 빌드 26100.9278 또는 25H2 빌드 26200.9278에서 도입되었으며 빌드 번호만으로 실제 사용 가능성을 보장하지 않는다. 기본 참가자 절차는 설정 파일을 강제로 바꾸지 않고 Codex의 실제 권한·읽기·쓰기 결과를 확인한다.

**실행 장소: IT가 확인하는 Windows PowerShell, HRDLecture 루트. Codex CLI 0.162.0 이상.** 저장된 설정을 변경하지 않고 MXC 실행을 한 번 진단한다.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    codex.cmd -c windows.sandbox=mxc sandbox --include-managed-config --permission-profile :workspace -- cmd.exe /d /c echo MXC_OK
    $LASTEXITCODE
}
```

**기대 결과:** MXC_OK와 종료 코드 0. 지원 기능이나 관리 정책 때문에 실패하면 승인된 기존 샌드박스 준비 여부를 IT가 확인한다. elevated 초기 준비는 관리자 승인이 필요하지만 이후 사용자의 실습은 일반 권한 터미널에서 진행한다. unelevated는 네트워크 격리가 더 약하므로 조직이 허용한 경우에만 검토한다. 상세 준비 명령은 [공식 Windows 샌드박스 문서](https://learn.chatgpt.com/docs/windows/windows-sandbox)를 따른다. [근거: S15]

**실행 장소: Codex 입력창.**

```text
/status
/debug-config
```

**기대 결과:** 유효 작업공간·권한과 관리 설정을 확인한다. 경로를 읽지 못하면 Windows 파일 권한·유효 관리 설정·DRM/DLP를 함께 확인한다. 정책을 해제하는 방식으로 통과시키지 않는다.

### C3. 사내 네트워크 진단

Codex는 일반 HTTPS 외에 ChatGPT 대상의 보안 WebSocket 연결을 사용한다. 브라우저가 웹페이지를 열 수 있어도 모델 스트리밍이 차단될 수 있다. 프록시·TLS 검사·장시간 연결 제한은 IT가 공식 OpenAI 네트워크 문서와 대조한다. 사내 CA가 필요한 경우 관리자가 제공한 PEM 경로를 아래에 지정한다. 예시 경로는 실제 파일로 확인한 뒤 사용한다. [근거: S12, S16]

**실행 장소: IT가 제공한 CA 파일이 있는 Windows PowerShell.**

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $hrdCaBundle = 'C:\CompanyApproved\certificates\corporate-root-ca.pem'
    if (-not (Test-Path -LiteralPath $hrdCaBundle -PathType Leaf)) { throw 'STOP: Set the actual IT-provided PEM path.' }
    $env:CODEX_CA_CERTIFICATE = $hrdCaBundle
    codex.cmd login
}
```

**기대 결과:** IT가 제공한 인증서를 사용해 정상 인증이 진행된다. 이 환경변수는 현재 PowerShell과 그 하위 프로세스에 적용된다. 인증서 검증을 비활성화하는 설정은 사용하지 않는다.

</details>

## 공식 근거와 확인 범위

모든 링크의 확인일은 **2026-11-30**이다. 아래는 공식 문서·배포 경로 확인이며 실제 회사 Windows 장비의 설치 성공 증거가 아니다. WinGet 소스의 고정 버전 제공 여부는 참가 PC에서 조회한다.

| ID | 공식 자료 | 이 문서에서 확인한 내용 |
|---|---|---|
| S1 | [Python 3.11.9 배포](https://www.python.org/downloads/release/python-3119/) | 정확한 버전, x64 설치 파일, ARM64 실험 상태 |
| S2 | [Python 3.11 Windows 설치](https://docs.python.org/3.11/using/windows.html) | 사용자 설치·런처·설치 옵션·Python 버전 선택 |
| S3 | [Node.js 다운로드](https://nodejs.org/en/download) | 확인일의 26.13.1 LTS |
| S4 | [Node.js 26.13.1 공식 릴리스](https://nodejs.org/en/blog/release/v26.13.1) | 고정 버전 x64·ARM64 MSI |
| S5 | [Microsoft WinGet 설치 옵션](https://learn.microsoft.com/en-us/windows/package-manager/winget/install) · [조회 옵션](https://learn.microsoft.com/en-us/windows/package-manager/winget/show) | ID·정확 일치·버전·소스·아키텍처·범위 선택 |
| S6 | [Git for Windows 설치](https://git-scm.com/install/windows) | Git.Git 설치 명령·공식 설치 경로 |
| S7 | [VS Code Windows 설치](https://code.visualstudio.com/docs/setup/windows) | User/System 범위·PATH·새 터미널 |
| S8 | [Codex CLI 공식 설치](https://learn.chatgpt.com/docs/codex/cli) · [0.166.0 릴리스](https://github.com/openai/codex/releases/tag/rust-v0.166.0) · [기업 Windows 배포](https://learn.chatgpt.com/docs/enterprise/windows-deployment) | npm 설치·명시 버전 고정·설치 계정 |
| S9 | [PowerShell 명령 우선순위](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_command_precedence) | 명시한 실행 파일 선택 |
| S10 | [PowerShell 실행 정책](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies) | 실행 정책·그룹 정책 우선순위 |
| S11 | [PowerShell 문자 인코딩](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding) · [Windows의 PowerShell 설치](https://learn.microsoft.com/en-us/powershell/scripting/install/install-powershell-on-windows) | 5.1의 비ASCII 스크립트 인코딩·5.1과 7의 병행 |
| S12 | [Codex 인증](https://learn.chatgpt.com/docs/auth) | ChatGPT 로그인·상태·Device Code·사내 CA |
| S13 | [워크스페이스 역할과 권한](https://learn.chatgpt.com/docs/enterprise/roles-and-workspace-permissions) | 로컬 Codex 접근 권한 |
| S14 | [Codex 승인과 보안](https://learn.chatgpt.com/docs/agent-approvals-security) | workspace-write·on-request·유효 권한 |
| S15 | [Codex Windows 샌드박스](https://learn.chatgpt.com/docs/windows/windows-sandbox) | MXC·기존 elevated·진단 명령·Windows 지원 |
| S16 | [OpenAI 네트워크 권장사항](https://help.openai.com/en/articles/9247338-network-recommendations-for-chatgpt-errors-on-web-and-apps) | 사내 인증·HTTPS·TCP 443 WebSocket |
| S17 | [PowerShell 서명 확인](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/get-authenticodesignature?view=powershell-5.1) | 공식 설치 파일의 Authenticode 상태 확인 |

이후 실습은 [Clone 후 단계별 실습](06_Clone후_단계별실습.md)과 [실습페이지](../09_실습가이드/01_실습페이지.html)에서 이어간다.
