window.HRD_GUIDE = {
  "version": 1,
  "title": "HRD AI 실습실",
  "subtitle": "Windows PowerShell · Codex CLI · VS Code에서 첫 행동부터 한 단계씩",
  "course": {
    "id": "SYN_COURSE_AI_LEADER_2026_01",
    "title": "AI로 판단·코칭·협업을 개선하는 리더 업무활용 과정",
    "population": 240,
    "attended": 90,
    "absent": 150,
    "completed": 74,
    "partial": 16,
    "invited": 96,
    "noShow": 6,
    "notInvited": 144
  },
  "repository": {
    "url": "https://github.com/01chungee10/HRDLecture",
    "cloneUrl": "https://github.com/01chungee10/HRDLecture.git",
    "private": false,
    "targetVisibility": "public",
    "publicationStatus": "public"
  },
  "steps": [
    {
      "id": "setup",
      "number": "00",
      "title": "준비 · Windows와 Codex CLI",
      "duration": "수업 전 · 30~60분 + 회사 PC 사전 점검",
      "goal": "Windows PowerShell에서 필수 도구를 확인하고, Codex CLI로 가상자료 읽기·쓰기를 검증한 뒤 개인 작업 브랜치에서 실습을 시작한다.",
      "goals": [
        "Python 3.11.9·Node.js 26.13.1·Codex CLI 0.166.0과 Git·VS Code의 실제 실행을 확인한다.",
        "회사 Enterprise 워크스페이스와 승인된 Windows 샌드박스에서 Codex를 사용한다.",
        "HRDLecture를 Clone하고 FAKE 파일 확인을 거쳐 01 요구분석으로 이동한다."
      ],
      "context": "Windows 11 x64·설치 지원 기준은 사용자 확인을 마쳤다. 회사 환경이 바뀌면 별도로 안내한다. Windows PowerShell 5.1을 사용하며 실제 참가 PC의 설치·Enterprise SSO·로컬 Codex 권한·샌드박스·DRM/DLP·네트워크는 수업 전 사전 점검으로 확인한다. 저장소는 교육용 공개 원본이며 GitHub 초대나 로그인 없이 파일 목록을 확인하고 Clone한다. 이 가이드는 HRD 업무를 ADDIE 순서로 연습한다. 공개 사업 맥락을 참고했으며 개인·조직·요청·출결·평가는 모두 가상이다. 실제 특강 학습자 6명·180분과 사례의 가상 리더 240명·4차시×3시간=12시간은 다른 대상이다.",
      "inputs": [
        {
          "label": "Windows 환경설정 상세·문제 해결",
          "path": "00_강의안내/07_Windows_환경설정.md",
          "description": "설치부터 로그인·Clone·권한 확인까지, 공식 설치 파일 대체 경로와 IT 확인 항목.",
          "role": "reference"
        },
        {
          "label": "Clone 후 전체 실습 흐름",
          "path": "00_강의안내/06_Clone후_단계별실습.md",
          "description": "준비를 마친 뒤 요구분석부터 적용까지 진행하는 순서.",
          "role": "reference"
        },
        {
          "label": "가상 데이터와 점수의 의미",
          "path": "06_공통자료/00_가상데이터_설명.md",
          "description": "파일의 행 단위, 식별자, 결측, 실제 자료와의 경계를 확인한다.",
          "role": "reference"
        },
        {
          "label": "하나의 가상 교육과정",
          "path": "06_공통자료/05_가상교육과정.csv",
          "description": "과정 ID·12시간·대상 240명·초대 계획 96명을 확인한다.",
          "role": "reference"
        }
      ],
      "actions": [
        {
          "title": "1. 회사 PC 조건과 PowerShell을 확인한다",
          "body": "실행 장소: Windows 시작 메뉴 → Windows PowerShell → 일반 권한 창. Windows 11 x64와 회사 설치 지원 기준은 사용자 확인을 마쳤으며, 환경이 바뀌면 별도로 안내한다. 각 참가 PC에서는 Windows PowerShell 5.1·WinGet·설치 권한을 먼저 점검한다. 관리자 승인이 필요한 단계는 회사 설치 지원 절차를 따르고, Enterprise 로컬 Codex 권한·SSO·다운로드와 인증 연결·실습 폴더의 DRM/DLP 동작도 수업 전에 확인한다. 아래 진단은 PC 기본 조건을 확인하므로 계정·정책·연결의 실제 점검은 이어지는 단계에서 수행한다. Windows 10·ARM64·32비트 셸이면 설치 전에 멈추고 담당자에게 환경별 안내를 받는다. 정책을 바꾸거나 다른 설치 경로로 임의 우회하지 않는다.",
          "commands": [
            {
              "label": "Windows PowerShell · PC 진단",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $PSVersionTable.PSVersion\n    $hrdOs = Get-CimInstance -ClassName Win32_OperatingSystem -ErrorAction Stop\n    $hrdCpu = Get-CimInstance -ClassName Win32_Processor -ErrorAction Stop | Select-Object -First 1\n    $hrdOs | Select-Object Caption, Version, BuildNumber, OSArchitecture\n    $hrdCpu | Select-Object Name, Architecture\n    if ($PSVersionTable.PSVersion.Major -ne 5 -or $PSVersionTable.PSVersion.Minor -ne 1) { throw 'STOP: Open Windows PowerShell 5.1.' }\n    if ($hrdOs.Caption -notmatch 'Windows 11' -or $hrdCpu.Architecture -ne 9 -or [IntPtr]::Size -ne 8) { throw 'STOP: This guide requires Windows 11 x64 and a 64-bit shell. Ask IT.' }\n    Get-ExecutionPolicy -List\n    Get-Command winget -ErrorAction Stop\n    winget --version\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: Ask IT to prepare WinGet.' }\n    Write-Output 'PC_BASELINE_OK - company approval must be checked separately.'\n}"
            }
          ],
          "expected": "PowerShell 5.1, Windows 11, CPU Architecture 9, WinGet 버전과 PC_BASELINE_OK가 보인다. 이 출력은 해당 PC의 기본 조건 확인이며, 도구 설치·SSO·Codex 접근 성공은 뒤의 단계에서 확인한다. WinGet 준비나 해당 PC의 설치 권한에 문제가 있으면 회사 설치 지원 절차로 해결한 뒤 진행한다."
        },
        {
          "title": "2. Python 3.11.9를 정확히 설치한다",
          "body": "실행 장소: 같은 Windows PowerShell 창. 회사가 허용한 설치만 진행한다. 아래 코드는 기존 Python 3.11 버전을 먼저 확인한다. 3.11.17 등 다른 패치가 있으면 자동 변경하지 않고 멈춘다. Python 3.11이 이미 있는데 런처가 없거나 여러 배포판이 섞여 있으면 IT가 설치 상태를 먼저 정리한다. 설치가 필요할 때는 WinGet에서 3.11.9를 조회한 뒤 같은 버전을 지정한다. 목록에 없거나 설치가 차단되면 문서 부록 A의 공식 설치 파일 경로를 IT와 확인한다.",
          "commands": [
            {
              "label": "Windows PowerShell · 기존 버전 확인 및 고정 설치",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $hrdPython311 = $null\n    if (Get-Command py.exe -ErrorAction SilentlyContinue) {\n        $hrdPython311 = & py.exe -3.11 -c \"import sys; print('.'.join(map(str, sys.version_info[:3])))\" 2>$null\n        if ($LASTEXITCODE -ne 0) { $hrdPython311 = $null }\n    }\n    if ($hrdPython311 -and $hrdPython311.Trim() -ne '3.11.9') { throw 'STOP: Another Python 3.11 patch is installed. Ask IT; do not downgrade automatically.' }\n    if ($hrdPython311 -and $hrdPython311.Trim() -eq '3.11.9') {\n        Write-Output 'Python 3.11.9 is already installed.'\n    } else {\n        winget show --id Python.Python.3.11 --exact --source winget --version 3.11.9\n        if ($LASTEXITCODE -ne 0) { throw 'STOP: Python 3.11.9 is not available from this source. Ask IT.' }\n        winget install --id Python.Python.3.11 --exact --source winget --version 3.11.9 --architecture x64 --scope user\n        if ($LASTEXITCODE -ne 0) { throw 'STOP: Python installation did not complete. Check the displayed error with IT.' }\n    }\n}"
            }
          ],
          "expected": "이미 설치된 Python 3.11.9를 확인하거나 해당 버전 설치가 완료된다. 설치 후 실제 버전 검사는 6단계의 새 PowerShell에서 한다. 다른 3.11 패치가 보이면 현재 버전을 보존하고 담당자와 해결한다."
        },
        {
          "title": "3. Node.js 26.13.1 LTS를 설치한다",
          "body": "실행 장소: 같은 Windows PowerShell 창. Node.js는 Codex의 npm 설치와 뒤의 개발 코드 검사에 사용한다. 기존 Node가 다른 버전이면 회사 승인 기준을 확인한 뒤 진행한다. 아래 코드는 기존 버전을 임의 교체하지 않는다. WinGet에서 26.13.1을 조회할 수 있을 때만 설치한다. 해당 버전이 없으면 문서 부록 A의 공식 MSI를 IT가 승인한 경우에만 사용한다.",
          "commands": [
            {
              "label": "Windows PowerShell · Node.js 버전 조회 및 설치",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $hrdNodeVersion = $null\n    if (Get-Command node.exe -ErrorAction SilentlyContinue) { $hrdNodeVersion = & node.exe --version }\n    if ($hrdNodeVersion -and $hrdNodeVersion.Trim() -ne 'v26.13.1') { throw 'STOP: A different Node.js version is installed. Ask IT before changing it.' }\n    if ($hrdNodeVersion -and $hrdNodeVersion.Trim() -eq 'v26.13.1') {\n        Write-Output 'Node.js v26.13.1 is already installed.'\n    } else {\n        winget show --id OpenJS.NodeJS.LTS --exact --source winget --version 26.13.1\n        if ($LASTEXITCODE -ne 0) { throw 'STOP: Node.js 26.13.1 is not available from this source. Ask IT.' }\n        winget install --id OpenJS.NodeJS.LTS --exact --source winget --version 26.13.1 --architecture x64\n        if ($LASTEXITCODE -ne 0) { throw 'STOP: Node.js installation did not complete. Check the displayed error with IT.' }\n    }\n}"
            }
          ],
          "expected": "Node.js 26.13.1 설치가 완료되거나 같은 버전이 이미 설치되어 있다는 메시지가 나온다. 관리자 승인 창이 나오면 회사가 정한 승인 절차를 따른다."
        },
        {
          "title": "4. Git for Windows를 설치한다",
          "body": "실행 장소: 같은 Windows PowerShell 창. Git은 저장소를 Clone하고 내 수정 상태를 확인하는 도구다. 회사가 승인한 안정 버전을 사용한다. 이미 Git 명령이 있으면 아래 코드는 해당 설치를 유지한다. 설치가 실패하면 다음 프로그램 설치로 넘어가지 않고 표시된 오류를 확인한다.",
          "commands": [
            {
              "label": "Windows PowerShell · Git for Windows 설치",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Get-Command git.exe -ErrorAction SilentlyContinue)) {\n        winget install --id Git.Git --exact --source winget\n        if ($LASTEXITCODE -ne 0) { throw 'STOP: Git installation did not complete. Ask IT.' }\n    }\n    Write-Output 'GIT_INSTALL_STEP_DONE - verify the executable in the new terminal later.'\n}"
            }
          ],
          "expected": "Git 설치가 완료되거나 기존 Git 설치를 유지한다. GIT_INSTALL_STEP_DONE이 나오면 다음 VS Code 설치로 이동한다. 실제 버전과 실행 경로는 새 터미널에서 다시 확인한다."
        },
        {
          "title": "5. VS Code를 설치한다",
          "body": "실행 장소: 같은 Windows PowerShell 창. VS Code는 파일을 읽고 수정하고 PowerShell 터미널을 여는 IDE다. 회사가 승인한 Stable 버전을 사용한다. 사용자 범위 설치를 지정하며, 이미 code.cmd 명령이 있으면 해당 설치를 유지한다.",
          "commands": [
            {
              "label": "Windows PowerShell · VS Code Stable 사용자 설치",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Get-Command code.cmd -ErrorAction SilentlyContinue)) {\n        winget install --id Microsoft.VisualStudioCode --exact --source winget --scope user\n        if ($LASTEXITCODE -ne 0) { throw 'STOP: VS Code installation did not complete. Ask IT.' }\n    }\n    Write-Output 'Close PowerShell and VS Code. Reopen Windows PowerShell before the version checks.'\n}"
            }
          ],
          "expected": "VS Code 설치가 완료된다. 다음 단계 전에 열려 있는 PowerShell과 VS Code를 닫아 새 설치 경로가 반영되도록 한다."
        },
        {
          "title": "6. 새 PowerShell에서 필수 도구의 버전을 검증한다",
          "body": "실행 장소: 설치 창을 닫고 다시 연 Windows PowerShell 5.1. 시작 메뉴에서 Windows PowerShell을 새로 연다. 이 단계는 설치 성공 메시지와 실제 실행 버전을 대조한다. Python과 Node는 지정 버전까지 확인하고, Git과 VS Code는 안정 버전 형식 및 실행 경로를 확인한다. VERSION_CHECK_OK가 나오기 전에는 다음 단계로 가지 않는다.",
          "commands": [
            {
              "label": "Windows PowerShell · 버전과 실행 경로 검사",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $PSVersionTable.PSVersion\n    py -3.11 --version\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: Python launcher cannot start Python 3.11.' }\n    py -3.11 -c \"import sys; assert sys.version_info[:3] == (3, 11, 9), sys.version; print('PYTHON_OK', sys.executable)\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: Python must be exactly 3.11.9.' }\n    $hrdNodeVersion = node.exe --version\n    $hrdNodeVersion\n    if ($LASTEXITCODE -ne 0 -or $hrdNodeVersion.Trim() -ne 'v26.13.1') { throw 'STOP: Node.js must be v26.13.1.' }\n    npm.cmd --version\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: npm.cmd is unavailable.' }\n    $hrdGitVersion = git.exe --version\n    $hrdGitVersion\n    if ($LASTEXITCODE -ne 0 -or $hrdGitVersion -notmatch '^git version \\d+\\.\\d+\\.\\d+') { throw 'STOP: Check Git for Windows.' }\n    $hrdCodeVersion = code.cmd --version\n    $hrdCodeVersion\n    if ($LASTEXITCODE -ne 0 -or $hrdCodeVersion[0] -notmatch '^\\d+\\.\\d+\\.\\d+$') { throw 'STOP: Check the approved stable VS Code installation.' }\n    Get-Command py.exe, node.exe, npm.cmd, git.exe, code.cmd | Select-Object Name, Source\n    Write-Output 'VERSION_CHECK_OK'\n}"
            }
          ],
          "expected": "Python 3.11.9, PYTHON_OK, v26.13.1, npm 숫자 버전, git version으로 시작하는 버전, VS Code의 버전·커밋·아키텍처, VERSION_CHECK_OK가 나온다. 명령을 찾지 못하면 새 창인지와 회사 승인 설치 경로를 확인한다."
        },
        {
          "title": "7. Codex CLI 0.166.0을 설치한다",
          "body": "실행 장소: 버전 검증을 마친 Windows PowerShell. 이 수업의 리허설 기준은 Codex CLI 0.166.0이다. 최신 버전을 뜻하지 않는다. 다른 방식의 Codex가 이미 설치되어 있으면 먼저 IT에 실행 경로를 확인해 중복 설치를 피한다. npm과 Codex는 .cmd 명령을 명시하므로 PowerShell 실행 정책을 변경하지 않는다.",
          "commands": [
            {
              "label": "Windows PowerShell · 기존 Codex 경로 확인",
              "language": "powershell",
              "code": "Get-Command codex, codex.cmd -All -ErrorAction SilentlyContinue | Select-Object Name, Source"
            },
            {
              "label": "Windows PowerShell · 회사 승인 후 npm 설치",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    npm.cmd install -g @openai/codex@0.166.0\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: Codex installation did not complete. Ask IT.' }\n    Write-Output 'Close this window and reopen Windows PowerShell.'\n}"
            }
          ],
          "expected": "npm 설치가 오류 없이 끝난다. Codex의 전역 npm 설치 위치는 계정별로 다를 수 있다. 다음 단계의 새 창에서 실제 버전과 경로를 확인한다."
        },
        {
          "title": "8. Codex에서 회사 계정으로 로그인한다",
          "body": "실행 장소: 다시 연 Windows PowerShell 5.1과 로그인용 브라우저. 먼저 Codex 버전이 0.166.0인지 확인한다. 로그인 창에서는 회사의 ChatGPT Enterprise 계정과 대상 워크스페이스를 선택하고 SSO를 완료한다. 로컬 Codex 사용 권한은 관리자가 허용해야 한다. 로그인 오류를 해결하기 위해 개인 API 키를 대신 입력하거나 인증 정보를 채팅에 붙이지 않는다.",
          "commands": [
            {
              "label": "Windows PowerShell · Codex 버전 확인 및 브라우저 로그인",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $hrdCodexVersion = codex.cmd --version\n    $hrdCodexVersion\n    if ($LASTEXITCODE -ne 0 -or $hrdCodexVersion.Trim() -ne 'codex-cli 0.166.0') { throw 'STOP: Check the approved Codex 0.166.0 installation.' }\n    Get-Command codex.cmd | Select-Object Name, Source\n    codex.cmd login\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: Complete the approved company login flow before continuing.' }\n    codex.cmd login status\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: Codex login is not complete.' }\n}"
            }
          ],
          "expected": "codex-cli 0.166.0과 ChatGPT 로그인 상태가 확인된다. 브라우저에서 회사 워크스페이스를 선택했는지 확인한다. 세션 안의 최종 워크스페이스와 권한은 12단계에서 다시 확인한다."
        },
        {
          "title": "9. 교육용 저장소의 공개 여부를 확인한다",
          "body": "실행 장소: Windows PowerShell에서 브라우저를 열고 브라우저에서 확인. 원본 HRDLecture는 교육용 공개 저장소다. 수강생별 GitHub 초대·로그인·토큰 없이 파일을 조회하고 Clone할 수 있다. 주소의 파일 목록이 로그인 없이 보이는지 시크릿/InPrivate 창에서도 확인한다. 404·Repository not found 또는 연결 오류가 나오면 주소를 다시 확인하고, 사내 GitHub 접속·프록시·네트워크 정책과 실제 오류를 강사·IT에 확인한다. 저장소 접근을 해결하기 위해 비공개 초대나 개인 토큰을 요청하지 않는다.",
          "commands": [
            {
              "label": "Windows PowerShell · 저장소 주소 열기",
              "language": "powershell",
              "code": "Start-Process 'https://github.com/01chungee10/HRDLecture'"
            },
            {
              "label": "브라우저 · 직접 확인할 항목",
              "language": "text",
              "code": "새 시크릿/InPrivate 창에서 같은 저장소 주소를 연다.\n로그인 없이 파일 목록이 보이는지 확인한다.\n00_시작하기.md와 09_실습가이드 폴더가 보이면 다음으로 이동한다.\n보이지 않으면 주소와 사내 GitHub 접속·네트워크 정책을 확인하고 실제 오류를 강사·IT에 전달한다."
            }
          ],
          "expected": "공개 원본 주소에서 교육자료 파일 목록이 GitHub 로그인 없이 보인다. 파일 목록을 확인한 뒤 Clone 단계로 이동한다. 접속이 실패하면 주소와 회사 네트워크를 확인하고 실제 오류를 해결한 뒤 진행한다."
        },
        {
          "title": "10. HRDLecture를 Clone하고 개인 브랜치를 만든다",
          "body": "실행 장소: Windows PowerShell. 기본 작업 위치는 사용자 폴더 아래 Github/HRDLecture다. 이 위치가 회사에서 승인한 로컬 작업 폴더인지 확인한다. 경로 변수 이름은 hrdWorkspace와 hrdRoot를 사용한다. 같은 이름의 폴더가 있으면 코드는 멈추므로 지우지 말고 문서 부록 B에서 기존 복제본의 위치를 확인한다. Clone 실패 시 현재 폴더와 오류를 확인한 뒤 강사에게 문의한다.",
          "commands": [
            {
              "label": "Windows PowerShell · 경로 확인과 Clone",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $hrdWorkspace = Join-Path $env:USERPROFILE 'Github'\n    $hrdRoot = Join-Path $hrdWorkspace 'HRDLecture'\n    if (-not (Test-Path -LiteralPath $hrdWorkspace)) { New-Item -ItemType Directory -Path $hrdWorkspace -ErrorAction Stop | Out-Null }\n    if (Test-Path -LiteralPath $hrdRoot) { throw 'STOP: HRDLecture already exists. Review the existing folder; do not delete it.' }\n    git.exe clone -- 'https://github.com/01chungee10/HRDLecture.git' $hrdRoot\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: Clone failed. Check publication status and the displayed error.' }\n    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop\n    git.exe switch -c practice/my-hrd\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: Check the branch state before continuing.' }\n    git.exe status --short --branch\n    code.cmd .\n}"
            }
          ],
          "expected": "Github/HRDLecture에 파일이 생기고 Git 상태에 practice/my-hrd 브랜치가 보인다. VS Code가 이 폴더를 연다. Clone만으로 원격 저장소에 변경이 올라가지 않는다."
        },
        {
          "title": "11. VS Code의 Windows PowerShell 터미널을 준비한다",
          "body": "실행 장소: 방금 열린 VS Code. 왼쪽 탐색기에 HRDLecture 파일이 보이는지 확인한다. 작업공간 신뢰 안내가 나오면 강사가 배포한 저장소인지 확인하고 회사 정책에 맞게 선택한다. 터미널 기본 프로필을 Windows PowerShell로 고른 뒤 새 터미널을 만든다. PowerShell 7이 열렸다면 같은 작업공간에서 Windows PowerShell 5.1 프로필로 다시 연다. 이어서 설치·변경을 하지 않는 자동 환경 점검을 실행한다. 이 도구의 통과는 로그인·샌드박스·DRM 검증을 대신하지 않는다.",
          "commands": [
            {
              "label": "VS Code · 메뉴 조작 안내",
              "language": "text",
              "code": "Ctrl+Shift+P → Terminal: Select Default Profile → Windows PowerShell\nTerminal(터미널) 메뉴 → New Terminal(새 터미널)\n하단의 터미널 이름과 PS로 시작하는 프롬프트를 확인한다."
            },
            {
              "label": "VS Code의 Windows PowerShell · 실행 위치 확인",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $PSVersionTable.PSVersion\n    if ($PSVersionTable.PSVersion.Major -ne 5 -or $PSVersionTable.PSVersion.Minor -ne 1) { throw 'STOP: Select Windows PowerShell 5.1 in VS Code.' }\n    $hrdWorkspace = Join-Path $env:USERPROFILE 'Github'\n    $hrdRoot = Join-Path $hrdWorkspace 'HRDLecture'\n    if (-not (Test-Path -LiteralPath (Join-Path $hrdRoot '.git'))) { throw 'STOP: Check the cloned HRDLecture folder.' }\n    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop\n    Get-Location\n    git.exe status --short --branch\n}"
            },
            {
              "label": "VS Code의 Windows PowerShell · 자동 환경 점검",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    py -3.11 '09_실습가이드/08_환경점검.py'\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: Resolve the environment checks before starting Codex.' }\n}"
            }
          ],
          "expected": "PowerShell 버전이 5.1이고 현재 위치가 Github/HRDLecture이며 practice/my-hrd 브랜치가 보인다. 이후 실습용 셸 명령은 이 저장소 루트에서 실행한다. 자동 환경 점검의 필수 항목이 모두 통과하고 종료 코드가 0이어야 한다."
        },
        {
          "title": "12. Codex를 시작하고 작업공간 권한을 확인한다",
          "body": "실행 장소: VS Code의 Windows PowerShell에서 시작한 뒤 Codex 입력창. 먼저 셸 명령을 실행하고, Codex 화면이 열린 다음 상태 명령을 입력한다. Codex를 주 작업 도구로 사용하고 VS Code에서 파일과 수정 내용을 확인한다. Windows 샌드박스 초기 설정이나 관리자 승인이 요구되면 회사가 승인한 절차를 따른다. 정책 오류가 나면 샌드박스를 해제하지 말고 문서의 IT 부록을 전달한다.",
          "commands": [
            {
              "label": "VS Code의 Windows PowerShell · Codex 시작",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            },
            {
              "label": "Codex 입력창 · 세션 상태 확인",
              "language": "text",
              "code": "/status"
            }
          ],
          "expected": "Codex 화면에서 대상 회사 워크스페이스, HRDLecture 작업 위치, 유효 권한을 확인한다. workspace-write와 on-request를 요청했어도 관리 정책이 우선한다. read-only 또는 설정 실패 상태이면 쓰기 확인 전에 강사·IT와 해결한다."
        },
        {
          "title": "13. Codex가 가상자료를 실제로 읽는지 확인한다",
          "body": "실행 장소: 열린 Codex 입력창. 아래는 PowerShell 명령이 아니라 Codex에 보낼 요청문이다. 지정한 설명 파일만 읽어 자료의 성격을 확인한다. 파일을 읽지 못했는데 성공했다고 응답하면 오류와 실제 실행 결과를 확인한다.",
          "commands": [
            {
              "label": "Codex 입력창 · 읽기 확인 요청문",
              "language": "text",
              "code": "HRDLecture 실습 환경의 읽기 권한을 확인해 주세요.\n현재 작업 폴더를 확인하고, 06_공통자료/00_가상데이터_설명.md만 읽어 주세요.\n자료가 가상임을 보여 주는 근거와 파일의 행 단위·식별자 의미를 3문장으로 설명해 주세요.\nPython 실행은 py -3.11을 명시하고 sys.version_info[:3]가 (3, 11, 9)인지 실제로 확인해 주세요.\n어떤 명령과 파일 읽기에 성공했는지, 무엇이 아직 미확인인지 구분해 주세요.\n지금은 파일 생성·수정, 패키지 설치, 외부 전송을 하지 마세요."
            }
          ],
          "expected": "Codex가 지정 파일에 근거한 가상자료 설명과 행 단위·식별자 의미, 실제 Python 3.11.9 실행 확인을 보여 준다. 파일에서 확인할 수 없는 정보는 추정하지 않고 미확인으로 남긴다."
        },
        {
          "title": "14. Codex의 가상 파일 쓰기 권한을 확인한다",
          "body": "실행 장소: 같은 Codex 입력창. 원본 교육자료 대신 08_실습산출물 안에 내용이 정해진 FAKE 확인 파일 하나를 만든다. 파일이 이미 있으면 덮어쓰지 않고 현재 내용을 확인한다. 승인 요청이 나오면 요청 경로와 작업 내용이 아래 범위인지 확인한다. 회사 정책으로 거부되면 중단하고 담당자에게 표시된 오류를 전달한다.",
          "commands": [
            {
              "label": "Codex 입력창 · FAKE 파일 쓰기 요청문",
              "language": "text",
              "code": "가상자료만 사용해 작업 폴더의 쓰기 권한을 확인해 주세요.\n08_실습산출물/00_환경확인_FAKE.txt 파일을 UTF-8로 새로 만들어 주세요.\n파일 내용은 다음 두 줄로 합니다.\nHRD_SETUP_FAKE\nThis is synthetic training data.\n같은 파일이 이미 있으면 덮어쓰지 말고 읽어서 내용이 같은지 알려 주세요.\n08_실습산출물 폴더가 없으면 저장소 안에 그 폴더만 만들어 주세요.\n원본 파일, 다른 산출물, Git 설정은 수정하지 마세요.\n생성 후 파일을 다시 읽고, 실제 성공 여부와 경로를 알려 주세요."
            }
          ],
          "expected": "지정된 FAKE 파일이 생성되고 Codex의 다시 읽기 결과에 두 줄이 보인다. 이 파일은 환경 확인용이며 준비 단계의 별도 제출물로 채점하지 않는다."
        },
        {
          "title": "15. 새 터미널에서 쓰기 결과를 직접 확인한다",
          "body": "실행 장소: VS Code에서 + 버튼 또는 터미널 메뉴로 추가한 Windows PowerShell 터미널. Codex가 켜진 터미널은 그대로 두고 새 셸을 하나 연다. AI의 완료 메시지와 실제 파일을 대조한다.",
          "commands": [
            {
              "label": "VS Code의 새 Windows PowerShell · FAKE 결과 읽기",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $hrdRoot = Join-Path (Join-Path $env:USERPROFILE 'Github') 'HRDLecture'\n    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop\n    $hrdSmokePath = Join-Path $hrdRoot '08_실습산출물\\00_환경확인_FAKE.txt'\n    if (-not (Test-Path -LiteralPath $hrdSmokePath -PathType Leaf)) { throw 'STOP: The FAKE check file is missing.' }\n    Get-Content -LiteralPath $hrdSmokePath -Encoding UTF8 -ErrorAction Stop\n    git.exe status --short --untracked-files=all -- '08_실습산출물/00_환경확인_FAKE.txt'\n}"
            }
          ],
          "expected": "HRD_SETUP_FAKE와 This is synthetic training data.가 보인다. 새로 만든 파일이면 Git 상태에 해당 파일이 미추적 파일로 나타난다. 파일 내용을 읽지 못하면 DRM/DLP와 Windows 파일 권한을 IT가 확인한다."
        },
        {
          "title": "16. 로컬 실습 가이드를 연다",
          "body": "실행 장소: 15단계의 VS Code Windows PowerShell. 아래 명령은 Clone한 HTML을 기본 브라우저로 연다. 로컬 파일 열기가 회사 정책에 의해 제한된 경우에만 17단계의 로컬 서버를 사용한다. 이 화면은 명령을 자동 실행하지 않으므로 버튼으로 복사한 뒤 안내된 실행 장소에 붙여 넣는다.",
          "commands": [
            {
              "label": "VS Code의 Windows PowerShell · 실습 가이드 열기",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $hrdRoot = Join-Path (Join-Path $env:USERPROFILE 'Github') 'HRDLecture'\n    $hrdGuide = Join-Path $hrdRoot '09_실습가이드\\01_실습페이지.html'\n    if (-not (Test-Path -LiteralPath $hrdGuide -PathType Leaf)) { throw 'STOP: The guide HTML file is missing.' }\n    Start-Process -FilePath $hrdGuide\n}"
            }
          ],
          "expected": "브라우저에서 00 준비부터 06 적용까지 7단계가 보인다. 자료 링크, 명령·요청문 복사, 체크·메모 입력을 확인한다. 첫 화면은 브라우저만으로 열 수 있다."
        },
        {
          "title": "17. 필요할 때만 Python 로컬 서버를 사용한다",
          "body": "실행 장소: VS Code의 별도 Windows PowerShell 터미널. 직접 HTML 열기가 제한되어 있고 회사가 로컬 서버 사용을 허용한 경우에 진행한다. Python 표준라이브러리만 사용하므로 가상환경, pip 설치, PyPI 접속은 필요 없다. 서버 터미널은 켜 둔 채 브라우저를 연다. 끝낼 때 그 터미널에서 Ctrl+C로 종료한다. 기본 포트 충돌은 문서 부록 B를 참고한다.",
          "commands": [
            {
              "label": "VS Code의 Windows PowerShell · 로컬 서버 실행",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $hrdRoot = Join-Path (Join-Path $env:USERPROFILE 'Github') 'HRDLecture'\n    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop\n    py -3.11 '09_실습가이드/05_로컬실행.py'\n}"
            },
            {
              "label": "브라우저 주소창 · 같은 PC에서 열 주소",
              "language": "text",
              "code": "http://127.0.0.1:8765/"
            }
          ],
          "expected": "터미널에 HRD AI 실습실 주소가 표시되고 같은 PC의 브라우저에서 가이드가 열린다. 서버는 이 Clone의 파일을 읽기 전용으로 보여 주며 참가자들의 결과를 한곳에 합치지 않는다."
        },
        {
          "title": "18. 준비를 마치고 01 요구분석으로 이동한다",
          "body": "실행 장소: 브라우저의 실습 가이드, VS Code, Codex 입력창. 이제 브라우저에서 01 요구분석을 선택하고 목표·입력자료·할 일·판단 기준을 확인한다. 해당 단계의 요청문을 Codex 입력창에 붙여 넣고 VS Code에서 실제 결과를 확인한다. 아래 명령으로 전체 흐름 문서를 함께 열 수 있다. R 설치와 전체 데이터 재생성은 기본 실습의 선행조건이 아니다. 평가 단계는 제공 분석결과를 읽고 해석하는 경로로 진행한다.",
          "commands": [
            {
              "label": "VS Code의 Windows PowerShell · 전체 흐름 문서 열기",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    $hrdRoot = Join-Path (Join-Path $env:USERPROFILE 'Github') 'HRDLecture'\n    Set-Location -LiteralPath $hrdRoot -ErrorAction Stop\n    code.cmd '00_강의안내/06_Clone후_단계별실습.md'\n}"
            },
            {
              "label": "브라우저와 Codex · 다음 실습 순서",
              "language": "text",
              "code": "브라우저: 01 요구분석 → 목표와 입력자료 확인 → 요청문 복사\nCodex 입력창: 복사한 요청문 전달 → 제시된 근거와 초안 검토\nVS Code: 08_실습산출물의 실제 결과 파일 확인\n브라우저: 판단·수정 내용을 메모하고 확인한 항목만 체크"
            }
          ],
          "expected": "준비 도구 확인과 FAKE 읽기·쓰기 검증을 마친 뒤 요구분석을 시작한다. 원본·예시답안을 보존하고 개인 결과는 지정된 경로에 저장한다."
        }
      ],
      "prompt": "Windows PowerShell 5.1에서 HRDLecture 실습 준비를 도와 주세요.\n기준은 Windows 11 x64, Python 3.11.9 정확한 버전, Node.js 26.13.1 LTS,\nGit for Windows, VS Code, Codex CLI 0.166.0입니다.\n먼저 내가 완료한 단계와 실제 오류·버전 출력·현재 작업 폴더를 확인해 주세요.\n회사 PC의 관리자 승인, Enterprise 로컬 Codex 권한, SSO, 네트워크, DRM/DLP가\n확인되었는지는 추정하지 말고 미확인으로 구분해 주세요.\n다른 Python 3.11 패치를 자동 제거하거나 다운그레이드하지 마세요.\n셸 명령은 Windows PowerShell용으로 제시하고 npm.cmd와 codex.cmd를 사용하세요.\n셸에 입력할 명령과 Codex에 보낼 요청문을 구분해 주세요.\n저장소는 교육용 공개 원본이며 URL은 https://github.com/01chungee10/HRDLecture.git 입니다.\nGitHub 초대·로그인·토큰 없이 파일 조회와 Clone을 안내해 주세요.\n404나 연결 오류가 나면 주소·회사 네트워크·실제 오류를 확인해 주세요.\n기본 작업 폴더는 사용자 폴더 아래 Github/HRDLecture이며 브랜치는 practice/my-hrd입니다.\n기존 폴더·파일·브랜치를 지우지 말고 다음 행동 하나씩, 실행 장소와 기대 결과를 설명해 주세요.\n실행 정책·TLS 검사·Windows 샌드박스·회사 정책을 해제하지 마세요.\nCodex 로그인과 상태 확인, 가상자료 읽기, 08_실습산출물/00_환경확인_FAKE.txt 쓰기를 확인한 뒤\n09_실습가이드/01_실습페이지.html을 열어 01 요구분석으로 안내해 주세요.\n기본 경로는 Python 표준라이브러리를 쓰며 venv·pip·R 설치를 선행조건으로 두지 마세요.\n실제로 확인된 성공과 아직 확인하지 못한 항목을 나누어 알려 주세요.",
      "output": {
        "path": "",
        "templatePath": "",
        "starter": ""
      },
      "checks": [
        {
          "id": "setup-environment",
          "label": "확인된 Windows 11 x64·설치 지원 기준에 따라 참가 PC의 PowerShell 5.1·WinGet과 설치 권한을 점검했다."
        },
        {
          "id": "setup-versions",
          "label": "Python 3.11.9·Node.js 26.13.1·Codex CLI 0.166.0과 Git·VS Code 버전을 실제로 확인했다."
        },
        {
          "id": "setup-access",
          "label": "회사 Codex 로그인과 로컬 사용 권한, 교육용 저장소의 공개 파일 목록을 확인했다."
        },
        {
          "id": "setup-clone",
          "label": "Clone한 HRDLecture에서 practice/my-hrd 브랜치를 확인했다."
        },
        {
          "id": "setup-codex",
          "label": "VS Code의 PowerShell에서 Codex를 시작하고 회사 워크스페이스·작업 위치·유효 권한을 확인했다."
        },
        {
          "id": "setup-smoke",
          "label": "Codex가 가상자료를 읽고 FAKE 파일을 썼으며 새 터미널에서 그 파일을 직접 확인했다."
        },
        {
          "id": "setup-open",
          "label": "로컬 HTML 또는 허용된 로컬 서버로 가이드를 열고 7단계 이동·자료 열기를 직접 확인했다."
        },
        {
          "id": "setup-scope",
          "label": "실제 학습자 6명·180분과 가상 리더 240명·12시간을 구분했다."
        }
      ],
      "notes": [
        "Windows 11 x64·설치 지원 기준은 사용자 확인을 마쳤으며 회사 환경이 바뀌면 별도로 안내한다. 설치 절차의 공식 문서는 2026-11-30 확인했다. 실제 참가 PC의 설치·SSO·샌드박스·DRM·네트워크는 수업 전 사전 점검으로 확인하며, 기준 확인만으로 완료 처리하지 않는다.",
        "수업의 실제 180분은 도입 10 + 요구분석 25 + 설계 20 + 개발 35 + 휴식 10 + 운영 20 + 평가 45 + 적용 15다. 준비는 수업 전 작업이다.",
        "화면의 체크와 완료 표시는 본인의 확인 기록이다. 가이드는 명령을 대신 실행하거나 파일 존재·답안·코드를 자동 채점하지 않는다.",
        "메모와 진행상태는 이 브라우저의 로컬 저장공간에 남는다. 브라우저·파일 위치·접속주소가 바뀌면 이어지지 않을 수 있으므로 결과를 내려받아 08_실습산출물에 저장한다.",
        "이 문서는 교육용 공개 원본 저장소의 주소를 안내한다. 수강생별 GitHub 초대 없이 파일을 조회하고 Clone한다. Pages 게시 완료 여부는 배포 결과와 실제 접속으로 별도 확인한다.",
        "평가 실습은 제공 분석결과를 읽는 경로가 기본이다. R 설치와 전체 데이터 재생성, 추가 Python 패키지 설치는 별도로 선택하는 재현 작업이다."
      ]
    },
    {
      "id": "analysis",
      "number": "01",
      "title": "요구분석 · 근거와 가정",
      "duration": "25분 · 입력 확인 5분 + 초안 10분 + 판단 5분 + 저장 확인 5분",
      "goal": "사전 자료 3개를 읽어 근거·가정·미확인을 구분한 요구분석 결과 파일 1개를 저장한다.",
      "context": "가상 사례의 시간을2026-07-27에 둔다. 리더240명과 요청8건의 사전 정보만 읽는다. 교육을 원한다는 요청은 현재 수행 격차나 원인을 입증하지 않는다. 화면 전체에 보이는 운영 결과도 지금의 요구분석 근거로 사용하지 않는다.",
      "inputs": [
        {
          "label": "공개 사업 맥락과 가상 조직",
          "path": "01_요구분석/01_사업과조직_배경.md",
          "description": "공개 사업 정보와 창작한 조직·업무 문제의 경계.",
          "role": "input"
        },
        {
          "label": "전체리더 사전명부",
          "path": "01_요구분석/02_전체리더_사전명부.csv",
          "description": "240명·8개 맥락별30명·기준일과 사전 특성.",
          "role": "input"
        },
        {
          "label": "교육요구 요청8건",
          "path": "01_요구분석/03_교육요구_요청.csv",
          "description": "request_id별 원하는 행동과 추가 확인 질문.",
          "role": "input"
        },
        {
          "label": "요구분석 작성양식",
          "path": "01_요구분석/05_요구분석_작성양식.md",
          "description": "근거·가정·교육 외 조치를 적는 원본 양식.",
          "role": "template"
        },
        {
          "label": "요구분석 실습 상세",
          "path": "01_요구분석/04_요구분석_실습.md",
          "description": "3분 판단 과제와 과장된 초안 수정 예.",
          "role": "reference"
        },
        {
          "label": "내 답안과 비교할 예시",
          "path": "01_요구분석/06_요구분석_예시답안.md",
          "description": "직접 작성한 뒤 우선순위·근거·보류한 주장을 비교한다.",
          "role": "answer"
        }
      ],
      "actions": [
        {
          "title": "1. 사전 입력과 시작 위치를 확인한다",
          "body": "작업 위치: HRDLecture를 연 VS Code → 터미널 → 새 터미널의 PowerShell. 아래 코드를 붙여넣어 루트 파일과 사전 CSV만 확인한다. Get-Location이 다른 폴더면 00 준비에서 연 HRDLecture 폴더로 돌아온다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '01_요구분석/01_사업과조직_배경.md'\n    Assert-HrdFile '01_요구분석/02_전체리더_사전명부.csv'\n    Assert-HrdFile '01_요구분석/03_교육요구_요청.csv'\n\n    Get-Location\n    Test-Path -LiteralPath \"00_시작하기.md\"\n    code.cmd --reuse-window \"01_요구분석/01_사업과조직_배경.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n    $hrdBaseline = @(Import-Csv -LiteralPath \"01_요구분석/02_전체리더_사전명부.csv\" -Encoding UTF8 -ErrorAction Stop)\n    $hrdRequests = @(Import-Csv -LiteralPath \"01_요구분석/03_교육요구_요청.csv\" -Encoding UTF8 -ErrorAction Stop)\n    [pscustomobject]@{Leaders=$hrdBaseline.Count; UniqueLeaders=@($hrdBaseline.leader_id | Sort-Object -Unique).Count; DuplicateIds=@($hrdBaseline | Group-Object leader_id | Where-Object Count -gt 1).Count; Requests=$hrdRequests.Count}\n    $hrdBaseline | Group-Object baseline_date | Select-Object Name,Count\n    $hrdBaseline | Group-Object business_context_code | Select-Object Name,Count\n    $hrdRequests | Select-Object request_id,business_context_code,fictional_request | Format-List\n}"
            }
          ],
          "expected": "루트 확인은 True, 기준일은 2026-07-27, 리더 240명·고유 ID 240개·중복 0개, 맥락 8개가 각각 30명, 요청 8건이 표시된다."
        },
        {
          "title": "2. Codex CLI를 연다",
          "body": "작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트가 아니면 Codex를 시작하지 않는다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n\n    Get-Location\n    codex.cmd --sandbox workspace-write --ask-for-approval on-request\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다."
        },
        {
          "title": "3. 사전 근거로 요구분석 파일을 작성한다",
          "body": "작업 위치: 직전에 연 Codex 대화 입력창. 아래 요청 전체를 붙여넣고 실행한다. 이 단계에서 쓰는 파일은 08의 요구분석 결과 하나다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "현재 VS Code에서 연 HRDLecture 저장소를 사용하는 Codex CLI다.\n가상 과정 ID는 SYN_COURSE_AI_LEADER_2026_01이며 사례 기준일은 2026-07-27이다.\n다음 파일을 직접 읽어라. 요구분석 근거는 이 사전 자료 3개로 제한한다.\n- 01_요구분석/01_사업과조직_배경.md\n- 01_요구분석/02_전체리더_사전명부.csv\n- 01_요구분석/03_교육요구_요청.csv\n작성 구조만 참고할 파일: 01_요구분석/05_요구분석_작성양식.md\n쓰기 허용 파일: 08_실습산출물/01_요구분석_내결과.md\n그 파일이 있으면 먼저 읽고 내가 작성한 판단을 보존하며 보완하라.\n\nleader_id 고유 수, 중복, baseline_date, business_context_code별 수, request_id 수를 실제로 확인하라.\n가상 리더 240명·8개 맥락별 30명과 실제 HRD 특강 학습자 6명을 구분하라.\n모든 집계에는 사용 파일·열·분모를 적고 실행하지 못한 확인은 미확인으로 남겨라.\n8월 출결·수료·사후 퀴즈·POST 평가·분석결과와 교수자 자료는 읽거나 추측하지 마라.\n요청은 원하는 변화이며 현재 수행 실패나 원인을 입증한 자료가 아니다.\n\n공통 요구를 최대 4개 우선순위로 묶어 다음 표를 작성하라.\n요청 ID / 원하는 행동 / 확인한 사실·요청·설계 가정 / 미확인 격차와 원인 /\n교육에서 연습할 일 / 교육 외 조치·담당 역할 / 추가 확인 질문.\n8개 맥락에서 달리 쓸 과제 소재와 공통으로 유지할 행동을 구분하라.\n교육 외 확인사항 3개 이상, 설계에 넘길 범위와 아직 주장할 수 없는 내용을 적어라.\n공개 사업 맥락을 실제 기업의 조직구조·역량 부족·교육효과로 해석하지 마라.\n\n초안을 위 쓰기 허용 파일에 실제로 저장하고 저장 경로와 핵심 판단을 보여라.\n내가 검토할 쟁점 1개를 질문하라. 내가 뒤이어 수정 판단을 보내면 같은 파일에 반영하라.\n다른 원본·CSV·예시답안은 수정하지 마라. Git 커밋과 외부 전송은 수행하지 마라."
            }
          ],
          "expected": "Codex가 지정된 사전 파일을 읽고 08_실습산출물/01_요구분석_내결과.md를 저장한다. 표에 요청 ID와 사실·요청·가정·미확인이 구분되어 있다."
        },
        {
          "title": "4. 원인 단정 한 문장을 사람의 판단으로 고친다",
          "body": "작업 위치: 같은 Codex 대화 입력창. SYN_REQ_06의 요청과 초안 행을 직접 비교한 뒤 아래 수정 요청을 보낸다. 실제 수행 격차를 입증한 것처럼 쓴 문장이 있는지 판단하고 수정 전후와 이유를 남긴다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "SYN_REQ_06의 원문과 방금 작성한 행을 다시 대조해 주세요.\n내 판단: 교육 요청만으로 현재 수행 실패나 그 원인을 확정할 수 없습니다.\n이를 단정한 문장이 있으면 미확인으로 고치고, 교육에서 연습할 행동 1개·교육 외 조치 1개·추가 질문 1개를 제시해 주세요.\n요청 원문과 연결한 수정 전→수정 후·수정 이유를\n08_실습산출물/01_요구분석_내결과.md의 마지막에 기록하고 저장해 주세요.\n단정한 문장이 없었다면 확인한 행과 유지한 이유를 기록해 주세요."
            }
          ],
          "expected": "교육에서 연습할 행동 1개, 교육 외 조치 1개, 추가 질문 1개와 내가 고친 이유가 같은 결과 파일에 기록된다."
        },
        {
          "title": "5. Codex를 종료하고 PowerShell로 돌아온다",
          "body": "작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.",
          "commands": [
            {
              "label": "Codex 대화의 종료 명령",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "VS Code 터미널에 PS ...\\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다."
        },
        {
          "title": "6. 저장한 파일을 열고 변경 범위를 확인한다",
          "body": "작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/01_요구분석_내결과.md'\n\n    Test-Path -LiteralPath \"08_실습산출물/01_요구분석_내결과.md\"\n    Get-Content -LiteralPath \"08_실습산출물/01_요구분석_내결과.md\" -Encoding UTF8 -ErrorAction Stop\n    code.cmd --reuse-window \"08_실습산출물/01_요구분석_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n    git status --short --untracked-files=all\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff -- \"08_실습산출물/01_요구분석_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --cached -- \"08_실습산출물/01_요구분석_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --name-only -- \"01_요구분석\" \"04_운영\" \"05_평가\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다."
        },
        {
          "title": "7. 내 결과를 예시와 비교해 설계로 넘긴다",
          "body": "작업 위치: VS Code PowerShell에서 아래 두 파일을 열고 편집기에서 비교한다. 내 결과를 먼저 읽은 뒤 예시의 우선순위와 다른 이유를 한 문장 적고 Ctrl+S로 저장한다. 예시를 사용했다면 그 사실을 결과에 표시한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/01_요구분석_내결과.md'\n    Assert-HrdFile '01_요구분석/06_요구분석_예시답안.md'\n\n    code.cmd --reuse-window \"08_실습산출물/01_요구분석_내결과.md\" \"01_요구분석/06_요구분석_예시답안.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n    Get-Content -LiteralPath \"08_실습산출물/01_요구분석_내결과.md\" -Encoding UTF8 -ErrorAction Stop\n}"
            }
          ],
          "expected": "내 결과에 설계로 넘길 행동·요청 ID·교육 외 확인 질문이 있고, 예시와 다른 판단의 이유가 남아 있다."
        }
      ],
      "prompt": "현재 VS Code에서 연 HRDLecture 저장소를 사용하는 Codex CLI다.\n가상 과정 ID는 SYN_COURSE_AI_LEADER_2026_01이며 사례 기준일은 2026-07-27이다.\n다음 파일을 직접 읽어라. 요구분석 근거는 이 사전 자료 3개로 제한한다.\n- 01_요구분석/01_사업과조직_배경.md\n- 01_요구분석/02_전체리더_사전명부.csv\n- 01_요구분석/03_교육요구_요청.csv\n작성 구조만 참고할 파일: 01_요구분석/05_요구분석_작성양식.md\n쓰기 허용 파일: 08_실습산출물/01_요구분석_내결과.md\n그 파일이 있으면 먼저 읽고 내가 작성한 판단을 보존하며 보완하라.\n\nleader_id 고유 수, 중복, baseline_date, business_context_code별 수, request_id 수를 실제로 확인하라.\n가상 리더 240명·8개 맥락별 30명과 실제 HRD 특강 학습자 6명을 구분하라.\n모든 집계에는 사용 파일·열·분모를 적고 실행하지 못한 확인은 미확인으로 남겨라.\n8월 출결·수료·사후 퀴즈·POST 평가·분석결과와 교수자 자료는 읽거나 추측하지 마라.\n요청은 원하는 변화이며 현재 수행 실패나 원인을 입증한 자료가 아니다.\n\n공통 요구를 최대 4개 우선순위로 묶어 다음 표를 작성하라.\n요청 ID / 원하는 행동 / 확인한 사실·요청·설계 가정 / 미확인 격차와 원인 /\n교육에서 연습할 일 / 교육 외 조치·담당 역할 / 추가 확인 질문.\n8개 맥락에서 달리 쓸 과제 소재와 공통으로 유지할 행동을 구분하라.\n교육 외 확인사항 3개 이상, 설계에 넘길 범위와 아직 주장할 수 없는 내용을 적어라.\n공개 사업 맥락을 실제 기업의 조직구조·역량 부족·교육효과로 해석하지 마라.\n\n초안을 위 쓰기 허용 파일에 실제로 저장하고 저장 경로와 핵심 판단을 보여라.\n내가 검토할 쟁점 1개를 질문하라. 내가 뒤이어 수정 판단을 보내면 같은 파일에 반영하라.\n다른 원본·CSV·예시답안은 수정하지 마라. Git 커밋과 외부 전송은 수행하지 마라.",
      "output": {
        "path": "08_실습산출물/01_요구분석_내결과.md",
        "templatePath": "01_요구분석/05_요구분석_작성양식.md",
        "starter": "# 01 요구분석 내 결과\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료 성격: 공개 사업 맥락을 참고한 전량 가상 사례\n- 분석 기준일: 2026-07-27\n- 대상·규모: [가상 리더 수 / 맥락별 수 / 실제 특강과의 구분]\n- 사용한 입력 파일·열: [ ]\n\n## 공통 요구와 우선순위\n\n| 우선순위 | 요청 ID·근거 구분 | 원하는 행동 | 확인한 내용 / 미확인 사항 | 교육 활동 | 교육 외 조치 | 추가 확인 질문 |\n|---|---|---|---|---|---|---|\n| A01 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| A02 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| A03 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| A04 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n\n## 공통 학습과 맥락별 사례\n\n- 공통으로 연습할 행동: [ ]\n- 8개 맥락의 선택 사례: [ ]\n- 교육 외 확인사항 3개 이상: [ ]\n\n## 내 판단과 다음 단계\n\n- Codex 문장 수정 전 → 수정 후: [ ]\n- 수정 이유·근거 ID: [ ]\n- 설계에 넘길 범위: [ ]\n- 아직 주장할 수 없는 내용: [ ]\n- 완료 / 보완 필요와 이유: [ ]\n"
      },
      "checks": [
        {
          "id": "analysis-time",
          "label": "7/27까지의 사전 입력만 사용했고240명·8개 맥락을 확인했다."
        },
        {
          "id": "analysis-evidence",
          "label": "우선순위에 요청ID를 붙이고 사실·요청·가정·미확인을 구분했다."
        },
        {
          "id": "analysis-action",
          "label": "교육 행동과 교육 외 조치·추가 질문을 각각 적었다."
        },
        {
          "id": "analysis-save",
          "label": "내가 고친 문장·이유와 설계로 넘길 범위를01_요구분석_내결과.md에 저장했다."
        }
      ],
      "notes": [
        "사전 단계의 근거는 지정한 3개 입력뿐이다. 가이드에 먼저 보이는 운영 인원이나 평가 결과를 요구분석 근거로 되돌려 쓰지 않는다.",
        "복사한 요청문은 Codex 대화에 입력한다. PowerShell은 명령을 실행하는 곳이며 한국어 요청문을 붙여넣는 곳이 아니다.",
        "예시답안은 직접 초안을 만든 다음 비교한다. 예시를 참고한 범위와 내 판단을 구분한다."
      ]
    },
    {
      "id": "design",
      "number": "02",
      "title": "설계 · 목표와 평가 연결",
      "duration": "20분 · 입력 3분 + 초안 8분 + 목표 수정 4분 + 확인 5분",
      "goal": "내 요구분석을 행동목표·과제·평가로 연결하여 4차시 12시간의 과정기획 파일 1개를 저장한다.",
      "context": "내 요구분석표를 받아7/27까지의 사전 정보로 가상 과정을 기획한다. 8/3·4·6·7에 각3시간, 계획 초대96명이다. 사전에는 출결 규칙을 정하고 운영 후의 실제 인원은 다음 단계에서 확인한다.",
      "inputs": [
        {
          "label": "가상 과정 설계서",
          "path": "02_설계/01_교육과정_설계서.md",
          "description": "4차시·12시간·목표와 개발로 넘길 요구.",
          "role": "input"
        },
        {
          "label": "목표·활동·평가 정렬표",
          "path": "02_설계/02_목표활동평가_정렬표.md",
          "description": "네 행동목표의 과제·판정기준·현업 문항 연결.",
          "role": "input"
        },
        {
          "label": "다면평가 문항8개",
          "path": "02_설계/03_다면평가_문항.csv",
          "description": "q01~q08의 행동과 가상 척도 표시.",
          "role": "input"
        },
        {
          "label": "다섯 측정시점",
          "path": "02_설계/04_측정시점_계획.csv",
          "description": "PRE3을 주 사전, POST2를 주 사후로 삼는 일정.",
          "role": "input"
        },
        {
          "label": "참석과 수료의 사전 규칙",
          "path": "02_설계/08_참석과수료_판정기준.md",
          "description": "설계에서는1~3절만 사용한다. 4~6절 집계는 운영 후 자료.",
          "role": "input"
        },
        {
          "label": "한 장 기획안 작성양식",
          "path": "02_설계/06_한장기획안_작성양식.md",
          "description": "목표·시간표·평가·개발 요구를 담는 양식.",
          "role": "template"
        },
        {
          "label": "필요할 때 쓸 이전 단계 예시",
          "path": "01_요구분석/06_요구분석_예시답안.md",
          "description": "내 요구분석이 없을 때만 예시 입력이라고 표시한다.",
          "role": "reference"
        },
        {
          "label": "내 기획안과 비교할 예시",
          "path": "02_설계/07_한장기획안_예시답안.md",
          "description": "직접 쓴 목표·과제·기준과 비교한다.",
          "role": "answer"
        }
      ],
      "actions": [
        {
          "title": "1. 요구분석 결과와 사전 설계 입력을 연다",
          "body": "작업 위치: VS Code의 PowerShell, HRDLecture 저장소 루트. 이전 결과가 없으면 01 단계로 돌아가 실제 파일을 저장한다. 참석 판정 문서는 아래 코드가 출력하는 1~3절만 설계 입력으로 사용한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/01_요구분석_내결과.md'\n    Assert-HrdFile '02_설계/01_교육과정_설계서.md'\n    Assert-HrdFile '02_설계/02_목표활동평가_정렬표.md'\n    Assert-HrdFile '02_설계/08_참석과수료_판정기준.md'\n    Assert-HrdFile '02_설계/04_측정시점_계획.csv'\n\n    Test-Path -LiteralPath \"08_실습산출물/01_요구분석_내결과.md\"\n    Get-Content -LiteralPath \"08_실습산출물/01_요구분석_내결과.md\" -Encoding UTF8 -ErrorAction Stop\n    code.cmd --reuse-window \"02_설계/01_교육과정_설계서.md\" \"02_설계/02_목표활동평가_정렬표.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n    $hrdRuleText = Get-Content -LiteralPath \"02_설계/08_참석과수료_판정기준.md\" -Raw -Encoding UTF8 -ErrorAction Stop\n    ($hrdRuleText -split '(?m)^## 4\\.')[0]\n    Import-Csv -LiteralPath \"02_설계/04_측정시점_계획.csv\" -Encoding UTF8 -ErrorAction Stop | Format-Table -AutoSize\n}"
            }
          ],
          "expected": "내 요구분석 파일이 존재하고, 사전 규칙에서 참석시간>0과 수료 9.6시간 이상을 읽을 수 있다. 운영 후 집계는 이 단계에 사용하지 않는다."
        },
        {
          "title": "2. Codex CLI를 연다",
          "body": "작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트와 필요한 앞 단계 결과가 없거나 비어 있거나 읽히지 않으면 Codex를 시작하지 않는다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/01_요구분석_내결과.md'\n\n    Get-Location\n    codex.cmd --sandbox workspace-write --ask-for-approval on-request\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다."
        },
        {
          "title": "3. 요구와 목표를 연결한 기획안을 저장한다",
          "body": "작업 위치: Codex 대화 입력창. 아래 요청을 붙여넣고, 실제로 저장했다고 보고한 경로가 이번 단계의 결과 경로인지 확인한다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소에서 내 요구분석을 다음 단계의 기획안으로 연결하라.\n먼저 08_실습산출물/01_요구분석_내결과.md의 존재와 내용을 확인하라.\n파일이 없으면 초안을 꾸며 이어가지 말고 01 단계를 먼저 완료해야 한다고 알려라.\n내 결과를 읽은 다음 아래 설계 입력을 직접 읽어라.\n- 02_설계/01_교육과정_설계서.md\n- 02_설계/02_목표활동평가_정렬표.md\n- 02_설계/03_다면평가_문항.csv\n- 02_설계/04_측정시점_계획.csv\n- 02_설계/08_참석과수료_판정기준.md의 1~3절 사전 규칙만\n- 02_설계/06_한장기획안_작성양식.md의 작성 구조\n쓰기 허용 파일: 08_실습산출물/02_과정기획_내결과.md\n기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완하라.\n\n과정 ID는 SYN_COURSE_AI_LEADER_2026_01이다.\n사례 시점은 2026-07-27이며 가상 리더 240명·8개 맥락별 30명, 초대 계획은 96명이다.\n8/3·4·6·7 각 180분, 4차시 합계 720분=12시간으로 기획하라.\n실제 HRD 특강 6명·180분과 구분하고 미래 실제 출결·사후 결과를 기획 근거로 쓰지 마라.\n요구 ID→행동목표→차시 활동→산출물→판정 기준→q문항 ID를 4행으로 연결하라.\n목표에는 조건·관찰할 수 있는 행동·산출물을 넣고 각 차시의 활동 시간 합을 확인하라.\n출결상 수료(9.6시간 이상), 과제 성취, 현업 행동 평가를 따로 적어라.\nPRE1·PRE2·PRE3·POST1·POST2의 날짜를 원본 계획에서 확인하라.\n자기평가와 외부 다면평가를 분리하고 문항이 가상 척도임을 표시하라.\n개발에 넘길 것은 과정 정보·일정·자료·질문/과제 화면과 미답변 목록·건수·답변 후 갱신 요구다.\n교육 외 확인사항과 설계 가정을 남겨라.\n\n위 쓰기 허용 파일에 기획안 초안을 실제로 저장하고 저장 경로와 검토할 목표 1개를 보여라.\n내가 보내는 목표 수정 판단을 같은 파일에 반영하라. 원본·CSV·앞 단계 결과는 수정하지 마라.\nGit 커밋과 외부 전송은 수행하지 마라.\n앞 단계 결과 08_실습산출물/01_요구분석_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라."
            }
          ],
          "expected": "08_실습산출물/02_과정기획_내결과.md에 목표 4행, 4차시 일정, 활동별 시간, 판정기준과 개발 요구가 저장된다."
        },
        {
          "title": "4. 추상적인 목표를 수행 가능한 목표로 고친다",
          "body": "작업 위치: 같은 Codex 대화 입력창. 초안의 목표 하나를 읽고 아래 수정 기준이 자신의 요구분석에 맞는지 판단한다. 맞지 않으면 요청문의 행동과 산출물만 자신의 판단으로 바꾸어 보낸다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "목표 중 \"이해한다\"처럼 관찰하기 어려운 표현이 있으면 하나를 골라 다음 기준으로 고쳐 주세요.\n내 수정 기준: 가상 업무 사례와 AI 초안이 주어졌을 때, 근거 2개와 예외 조건 1개를 확인하고 판단 메모를 작성한다.\n내 요구분석의 요청 ID와 연결이 맞는지 먼저 확인하고, 맞지 않으면 그 이유와 적합한 행동목표를 제시해 주세요.\n수정 전→수정 후, 산출물의 확인 기준, 내가 채택할 때 확인할 이유를 같은 기획안에 기록해 주세요.\n각 차시 180분·전체 720분도 다시 확인해 08_실습산출물/02_과정기획_내결과.md에 저장해 주세요."
            }
          ],
          "expected": "수정한 목표에 조건·행동·산출물·확인 기준이 있고 수정 이유가 기록된다. 네 차시는 각각 180분, 전체는 720분이다."
        },
        {
          "title": "5. Codex를 종료하고 PowerShell로 돌아온다",
          "body": "작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.",
          "commands": [
            {
              "label": "Codex 대화의 종료 명령",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "VS Code 터미널에 PS ...\\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다."
        },
        {
          "title": "6. 저장한 파일을 열고 변경 범위를 확인한다",
          "body": "작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/02_과정기획_내결과.md'\n\n    Test-Path -LiteralPath \"08_실습산출물/02_과정기획_내결과.md\"\n    Get-Content -LiteralPath \"08_실습산출물/02_과정기획_내결과.md\" -Encoding UTF8 -ErrorAction Stop\n    code.cmd --reuse-window \"08_실습산출물/02_과정기획_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n    git status --short --untracked-files=all\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff -- \"08_실습산출물/02_과정기획_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --cached -- \"08_실습산출물/02_과정기획_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --name-only -- \"01_요구분석\" \"02_설계\" \"04_운영\" \"05_평가\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다."
        }
      ],
      "prompt": "HRDLecture 저장소에서 내 요구분석을 다음 단계의 기획안으로 연결하라.\n먼저 08_실습산출물/01_요구분석_내결과.md의 존재와 내용을 확인하라.\n파일이 없으면 초안을 꾸며 이어가지 말고 01 단계를 먼저 완료해야 한다고 알려라.\n내 결과를 읽은 다음 아래 설계 입력을 직접 읽어라.\n- 02_설계/01_교육과정_설계서.md\n- 02_설계/02_목표활동평가_정렬표.md\n- 02_설계/03_다면평가_문항.csv\n- 02_설계/04_측정시점_계획.csv\n- 02_설계/08_참석과수료_판정기준.md의 1~3절 사전 규칙만\n- 02_설계/06_한장기획안_작성양식.md의 작성 구조\n쓰기 허용 파일: 08_실습산출물/02_과정기획_내결과.md\n기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완하라.\n\n과정 ID는 SYN_COURSE_AI_LEADER_2026_01이다.\n사례 시점은 2026-07-27이며 가상 리더 240명·8개 맥락별 30명, 초대 계획은 96명이다.\n8/3·4·6·7 각 180분, 4차시 합계 720분=12시간으로 기획하라.\n실제 HRD 특강 6명·180분과 구분하고 미래 실제 출결·사후 결과를 기획 근거로 쓰지 마라.\n요구 ID→행동목표→차시 활동→산출물→판정 기준→q문항 ID를 4행으로 연결하라.\n목표에는 조건·관찰할 수 있는 행동·산출물을 넣고 각 차시의 활동 시간 합을 확인하라.\n출결상 수료(9.6시간 이상), 과제 성취, 현업 행동 평가를 따로 적어라.\nPRE1·PRE2·PRE3·POST1·POST2의 날짜를 원본 계획에서 확인하라.\n자기평가와 외부 다면평가를 분리하고 문항이 가상 척도임을 표시하라.\n개발에 넘길 것은 과정 정보·일정·자료·질문/과제 화면과 미답변 목록·건수·답변 후 갱신 요구다.\n교육 외 확인사항과 설계 가정을 남겨라.\n\n위 쓰기 허용 파일에 기획안 초안을 실제로 저장하고 저장 경로와 검토할 목표 1개를 보여라.\n내가 보내는 목표 수정 판단을 같은 파일에 반영하라. 원본·CSV·앞 단계 결과는 수정하지 마라.\nGit 커밋과 외부 전송은 수행하지 마라.\n앞 단계 결과 08_실습산출물/01_요구분석_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라.",
      "output": {
        "path": "08_실습산출물/02_과정기획_내결과.md",
        "templatePath": "02_설계/06_한장기획안_작성양식.md",
        "starter": "# 02 과정기획 내 결과\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료 성격: 전량 가상 교육 사례\n- 기획 기준: 2026-07-27까지의 사전 근거\n- 요구분석 입력: [내 결과 파일 / 예시 입력이면 명시]\n- 가상 대상: 240명, 8개 맥락별 30명 / 초대 계획 96명\n- 실제 특강과의 구분: [HRD 학습자 6명·180분 / 가상 리더 과정 12시간]\n\n## 목표·활동·평가의 연결\n\n| 목표·요구 ID | 행동목표 | 차시·활동 | 산출물 | 관찰 가능한 판정 기준 | 현업 문항 |\n|---|---|---|---|---|---|\n| O1 | [ ] | [ ] | [ ] | [ ] | q01·q02 |\n| O2 | [ ] | [ ] | [ ] | [ ] | q03·q04 |\n| O3 | [ ] | [ ] | [ ] | [ ] | q05·q06 |\n| O4 | [ ] | [ ] | [ ] | [ ] | q07·q08 |\n\n## 네 차시 일정\n\n| 날짜 | 시간 | 활동 배분 | 산출물 |\n|---|---:|---|---|\n| 2026-08-03 | 180분 | [ ] | [ ] |\n| 2026-08-04 | 180분 | [ ] | [ ] |\n| 2026-08-06 | 180분 | [ ] | [ ] |\n| 2026-08-07 | 180분 | [ ] | [ ] |\n| 합계 | 720분=12시간 | | |\n\n## 운영·평가·개발 전달\n\n- 참석·수료 판정: [ ]\n- 과제 성취 확인과 출결의 구분: [ ]\n- PRE1·PRE2·PRE3·POST1·POST2 날짜와 평가 목적: [ ]\n- 자기평가와 외부 다면평가의 구분: [ ]\n- 개발할 화면 정보와 미답변 기능 목적: [ ]\n- 교육 외 확인사항·설계 가정: [ ]\n- 내가 고친 목표 / 고친 이유: [ ]\n"
      },
      "checks": [
        {
          "id": "design-align",
          "label": "요구ID→목표→활동→산출물→판정기준→문항을 연결했다."
        },
        {
          "id": "design-time",
          "label": "4차시×180분=720분과 사전·사후5개 측정시점을 확인했다."
        },
        {
          "id": "design-measure",
          "label": "출결 수료·과제 성취·현업 행동을 구분했고 미래 결과를 기획 근거로 쓰지 않았다."
        },
        {
          "id": "design-save",
          "label": "수정 이유와 개발 요구를02_과정기획_내결과.md에 저장했다."
        }
      ],
      "notes": [
        "수료 기준 9.6시간은 9시간 36분이다. 화면에서 반올림한 표시값으로 수료를 판정하지 않는다.",
        "내 요구분석 파일이 없는 경우의 기본 경로는 01 단계로 돌아가 작성하는 것이다. 강사 안내로 예시를 사용했다면 기획안에 예시 입력 사용을 명시한다.",
        "초대 계획 96명은 사전 계획이다. 실제 참석·수료 수와 교육효과는 이 단계의 설계 근거가 아니다."
      ]
    },
    {
      "id": "development",
      "number": "03",
      "title": "개발 · 미답변 기능 추가",
      "duration": "35분 · 사본 3분 + 기능 추가 12분 + 코드 검사 5분 + 화면 관찰 10분 + 기록 5분",
      "goal": "기본 HTML의 사본에 미답변 필터 하나를 추가하고, 코드 검사·브라우저 관찰을 구분한 기록 파일을 저장한다.",
      "context": "가상 과정 시작 전의 화면을 개발하되, 기능 확인용으로 운영 종료 상태를 담은 가상 데이터를 미리 연다. 240명·참석90명·불참150명은 검증용 데이터이며 앞 단계의 사전 근거로 되돌려 쓰지 않는다.",
      "inputs": [
        {
          "label": "운영 웹 요구명세",
          "path": "03_개발/01_운영웹_요구명세.md",
          "description": "사용자 불편과 D01~D10 완료 기준.",
          "role": "input"
        },
        {
          "label": "기본 화면",
          "path": "03_개발/02_기본화면.html",
          "description": "전체 질문을 볼 수 있지만 미답변 필터는 없는 시작 화면.",
          "role": "input"
        },
        {
          "label": "공통 화면 데이터",
          "path": "03_개발/06_실습화면_데이터.js",
          "description": "명부와 질문의 고정 입력. HTML과 같은 폴더에 둔다.",
          "role": "input"
        },
        {
          "label": "기능 추가 실습",
          "path": "03_개발/03_기능추가_실습.md",
          "description": "실습A~D 수정 위치와 질문 처리 순서. 이 가이드에서는 내수정 사본만 고친다.",
          "role": "reference"
        },
        {
          "label": "브라우저 기능 점검표",
          "path": "03_개발/05_기능확인_체크리스트.md",
          "description": "코드 검사와 실제 클릭·저장·다운로드 관찰을 분리한다.",
          "role": "reference"
        },
        {
          "label": "기존 Node 코드 검사",
          "path": "03_개발/07_기능검증.mjs",
          "description": "00 준비에서 설치한 Node.js로 개인 사본의 실제 코드와 자료 계약을 검사한다.",
          "role": "reference"
        },
        {
          "label": "비교용 완성 화면",
          "path": "03_개발/04_완성화면.html",
          "description": "직접 만든 결과와 비교하거나 시연 검토 경로에서 사용한다.",
          "role": "answer"
        }
      ],
      "actions": [
        {
          "title": "1. 기본 화면을 같은 폴더의 개인 사본으로 복사한다",
          "body": "작업 위치: VS Code PowerShell, HRDLecture 저장소 루트. 이전 기획안이 존재하는지 확인하고 아래 복사 명령을 실행한다. 기존 내수정 파일이 있으면 덮어쓰지 않고 이어서 사용한다. 앞 단계 기획안이 없거나 비어 있거나 읽기·복사가 실패하면 블록이 멈춘다. 오류를 해결한 뒤 다시 실행하며 빈 편집기에서 완료 처리하지 않는다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/02_과정기획_내결과.md'\n    Assert-HrdFile '03_개발/02_기본화면.html'\n    Assert-HrdFile '03_개발/06_실습화면_데이터.js'\n    Assert-HrdFile '03_개발/01_운영웹_요구명세.md'\n\n    Test-Path -LiteralPath \"08_실습산출물/02_과정기획_내결과.md\"\n    Get-Content -LiteralPath \"08_실습산출물/02_과정기획_내결과.md\" -Encoding UTF8 -ErrorAction Stop\n    if (-not (Test-Path -LiteralPath \"03_개발/02_기본화면_내수정.html\")) {\n      Copy-Item -LiteralPath \"03_개발/02_기본화면.html\" -Destination \"03_개발/02_기본화면_내수정.html\" -ErrorAction Stop\n    } else {\n      Write-Output \"기존 내수정 파일을 보존합니다. 그 파일에서 이어서 진행하세요.\"\n    }\n    Assert-HrdFile '03_개발/02_기본화면_내수정.html'\n    code.cmd --reuse-window \"03_개발/01_운영웹_요구명세.md\" \"03_개발/02_기본화면_내수정.html\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "03_개발/02_기본화면_내수정.html이 존재한다. 같은 03 폴더의 데이터 JS를 읽는 경로가 유지되고 원본 HTML은 그대로다."
        },
        {
          "title": "2. Codex CLI를 연다",
          "body": "작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트와 필요한 앞 단계 결과가 없거나 비어 있거나 읽히지 않으면 Codex를 시작하지 않는다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/02_과정기획_내결과.md'\n\n    Get-Location\n    codex.cmd --sandbox workspace-write --ask-for-approval on-request\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다."
        },
        {
          "title": "3. Codex에 미답변 기능 하나를 추가하게 한다",
          "body": "작업 위치: Codex 대화 입력창. 아래 요구를 붙여넣는다. 오류가 나면 실제 오류와 같은 후보 파일 경로로 수정하게 하며 기존 기본·완성 파일을 대신 덮어쓰지 않는다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소에서 기본 화면의 개인 사본에 미답변 질문 필터를 추가해 주세요.\n먼저 아래 파일을 직접 읽어 기존 구조를 확인하세요.\n- 08_실습산출물/02_과정기획_내결과.md\n- 03_개발/01_운영웹_요구명세.md\n- 03_개발/02_기본화면_내수정.html\n- 03_개발/06_실습화면_데이터.js\n- 03_개발/03_기능추가_실습.md\n- 03_개발/05_기능확인_체크리스트.md\n- 03_개발/07_기능검증.mjs\n내수정 HTML이 없으면 멈추고 같은 폴더에 기본 화면을 복사하는 단계로 안내하세요.\n수정할 코드는 03_개발/02_기본화면_내수정.html 하나입니다.\n기록할 Markdown은 08_실습산출물/03_기능수정_내기록.md 하나입니다.\n기본 원본 02_기본화면.html, 비교용 04_완성화면.html, 공통 데이터와 CSV는 보존하세요.\n\n실습 A·B·C·D 표식과 filterQuestions()/renderQuestions() 흐름을 읽으세요.\n1. 전체 질문/미답변 버튼, 실제 건수, aria-pressed 선택 표시를 추가하세요.\n2. 전체는 type==='question'인 5건, 미답변은 질문이면서 answered===false인 3건입니다.\n3. 미답변에서 답변 1건 저장 후 목록·버튼·요약이 즉시 3→2로 바뀌게 하세요.\n4. 전체로 돌아가면 같은 질문 ID에 답변이 있고 전체 5건을 유지해야 합니다.\n5. 모두 답변하면 0건과 다음 행동 안내를 보이세요. 과제 1건은 질문 건수에서 제외하세요.\n공백 답변 거부, 확인 후 초기화, 기존 CSV·검색·명부·선택형 답변 보존을 유지하세요.\n같은 폴더의 ./06_실습화면_데이터.js를 classic script로 읽는 file:// 실행을 유지하세요.\n외부 패키지·CDN·서버·API는 추가하지 마세요.\n과정 ID SYN_COURSE_AI_LEADER_2026_01과 고정 집계 240=90+150, 90=74+16, 150=6+144, 초대 96을 유지하세요.\n\nHTML을 저장한 뒤 다음 기존 검사만 실행하세요.\nnode \"03_개발/07_기능검증.mjs\" --candidate \"03_개발/02_기본화면_내수정.html\"\n실행한 명령·종료 결과·수정 이유를 기록 파일에 실제로 저장하세요.\n미실행이면 미실행이라고 쓰고 오류를 숨기지 마세요. 새 검사 파일을 만들지 마세요.\n브라우저 클릭·다운로드·저장 정책은 아직 미검증으로 남기고 제가 관찰해 채울 항목을 마련하세요.\n기존 기록이 있으면 먼저 읽고 보존하세요. Git 커밋과 외부 전송은 수행하지 마세요.\n앞 단계 결과 08_실습산출물/02_과정기획_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라."
            }
          ],
          "expected": "후보 HTML에 미답변 버튼·필터·건수 갱신·0건 안내가 추가되고, 08_실습산출물/03_기능수정_내기록.md에 변경 이유와 실제 검사 결과가 저장된다."
        },
        {
          "title": "4. Codex를 종료하고 PowerShell로 돌아온다",
          "body": "작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.",
          "commands": [
            {
              "label": "Codex 대화의 종료 명령",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "VS Code 터미널에 PS ...\\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다."
        },
        {
          "title": "5. 내 수정본을 기존 Node 검사로 확인한다",
          "body": "작업 위치: Codex 종료 후 VS Code PowerShell, HRDLecture 저장소 루트. 00 준비에서 Node.js를 설치한 상태다. 아래 명령의 --candidate가 내수정 HTML을 가리키는지 확인한다. 실패하면 실제 출력에서 실패 항목을 읽고 Codex에 같은 파일 수정을 요청한다. 종료코드가 0이 아니면 이 블록은 중단된다. 정상 후보를 확인하기 전에는 후보 구현이 통과했다고 기록하지 않는다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '03_개발/07_기능검증.mjs'\n    Assert-HrdFile '03_개발/02_기본화면_내수정.html'\n\n    node --version\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: node failed. Read the error before continuing.' }\n    node \"03_개발/07_기능검증.mjs\" --candidate \"03_개발/02_기본화면_내수정.html\"\n    $hrdCandidateExit = $LASTEXITCODE\n    Write-Output \"후보 검사 종료코드: $hrdCandidateExit\"\n    if ($hrdCandidateExit -ne 0) { throw 'STOP: Candidate check failed. Fix the same candidate or explicitly choose example-only review.' }\n}"
            }
          ],
          "expected": "검사가 PASS 항목을 출력하고 마지막 종료코드가 0이다. 이 결과는 코드·자료 계약 검사이며 실제 클릭이나 다운로드의 통과를 뜻하지 않는다."
        },
        {
          "title": "6. 브라우저에서 3→2→0을 관찰하고 기록한다",
          "body": "작업 위치: VS Code PowerShell에서 기본 경로 명령으로 내수정 HTML과 기존 기록 파일을 열고 브라우저로 이동한다. 실제 관찰값을 VS Code 기록 파일에 적고 Ctrl+S로 저장한다. 구현을 마치지 못한 경우에만 선택 경로에서 EXAMPLE을 입력해 완성 예시를 연다. Enter만 누르면 예시는 열리지 않는다. 예시를 관찰했으면 실제 파일 경로와 예시검토만 수행·내수정 구현 미완료를 기록한다. 두 경로를 모두 순서대로 실행할 필요는 없다. 기록 파일이 아직 없으면 앞의 2번 명령으로 Codex를 다시 열어 실제 수행 범위와 미검증 항목을 보내 이 단계 기록을 먼저 저장하게 한 뒤, /exit로 돌아와 확인한다.",
          "commands": [
            {
              "label": "기본 경로 · PowerShell · 내수정 HTML만 열기",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '03_개발/02_기본화면_내수정.html'\n    Assert-HrdFile '08_실습산출물/03_기능수정_내기록.md'\n\n    $hrdPreview = (Resolve-Path -LiteralPath '03_개발/02_기본화면_내수정.html' -ErrorAction Stop).Path\n    Write-Output \"OPENING_CANDIDATE: $hrdPreview\"\n    Start-Process -FilePath $hrdPreview -ErrorAction Stop\n    code.cmd --reuse-window \"08_실습산출물/03_기능수정_내기록.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n}"
            },
            {
              "label": "브라우저에서 따라 할 순서 · 기록용 복사",
              "language": "text",
              "code": "브라우저 관찰 순서\n1. 질문·과제 탭 → 답변 초기화 → 확인.\n2. 전체 질문 5, 미답변 3, 과제 1을 확인한다.\n3. 미답변 버튼 → 첫 질문 ID와 리더 ID를 기록한다.\n4. 그 질문의 원문에 맞는 답변을 작성·저장한다.\n5. 목록·버튼·요약이 모두 미답변 2인지 확인한다.\n6. 전체 질문으로 돌아가 5건과 같은 질문 ID의 답변을 확인한다.\n7. 남은 두 질문에 답하고 미답변 0건 안내를 확인한다.\n8. 초기화를 취소하면 유지되는지, 다시 초기화하고 확인하면 3건으로 돌아오는지 확인한다.\n9. 공백 답변 저장이 거부되는지 확인한다.\n10. 열었던 파일·브라우저·날짜·관찰값·미검증 항목을 기록 파일에 쓰고 Ctrl+S로 저장한다."
            },
            {
              "label": "선택 경로 · 미완성일 때만 EXAMPLE 입력 · 완성 예시 열기",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n\n    $hrdExampleChoice = Read-Host 'Type EXAMPLE only to review the provided example; press Enter to skip'\n    if ($hrdExampleChoice -cne 'EXAMPLE') {\n        Write-Output 'SKIPPED: The provided example was not opened.'\n        return\n    }\n    Assert-HrdFile '03_개발/04_완성화면.html'\n    $hrdExamplePreview = (Resolve-Path -LiteralPath '03_개발/04_완성화면.html' -ErrorAction Stop).Path\n    Write-Output \"EXAMPLE_ONLY: $hrdExamplePreview\"\n    Write-Output 'Record this as example-only observation. It does not validate your candidate HTML.'\n    Start-Process -FilePath $hrdExamplePreview -ErrorAction Stop\n}"
            }
          ],
          "expected": "내수정 경로를 관찰했을 때만 그 파일의 동작 결과로 기록한다. 예시 경로를 선택했다면 EXAMPLE_ONLY와 실제 파일 경로를 기록하고 내수정 구현의 통과로 바꾸지 않는다. 선택한 화면에서 전체 질문 5·미답변 3·과제 1, 답변 후 3→2→0, 같은 질문 ID의 답변, 공백 거부·초기화 결과와 미검증 범위를 확인한다."
        },
        {
          "title": "7. 저장한 파일을 열고 변경 범위를 확인한다",
          "body": "작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/03_기능수정_내기록.md'\n\n    Test-Path -LiteralPath \"08_실습산출물/03_기능수정_내기록.md\"\n    Get-Content -LiteralPath \"08_실습산출물/03_기능수정_내기록.md\" -Encoding UTF8 -ErrorAction Stop\n    code.cmd --reuse-window \"08_실습산출물/03_기능수정_내기록.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n    git status --short --untracked-files=all\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff -- \"08_실습산출물/03_기능수정_내기록.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --cached -- \"08_실습산출물/03_기능수정_내기록.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --name-only -- \"03_개발/02_기본화면.html\" \"03_개발/04_완성화면.html\" \"03_개발/06_실습화면_데이터.js\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff -- \"03_개발/02_기본화면_내수정.html\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다."
        }
      ],
      "prompt": "HRDLecture 저장소에서 기본 화면의 개인 사본에 미답변 질문 필터를 추가해 주세요.\n먼저 아래 파일을 직접 읽어 기존 구조를 확인하세요.\n- 08_실습산출물/02_과정기획_내결과.md\n- 03_개발/01_운영웹_요구명세.md\n- 03_개발/02_기본화면_내수정.html\n- 03_개발/06_실습화면_데이터.js\n- 03_개발/03_기능추가_실습.md\n- 03_개발/05_기능확인_체크리스트.md\n- 03_개발/07_기능검증.mjs\n내수정 HTML이 없으면 멈추고 같은 폴더에 기본 화면을 복사하는 단계로 안내하세요.\n수정할 코드는 03_개발/02_기본화면_내수정.html 하나입니다.\n기록할 Markdown은 08_실습산출물/03_기능수정_내기록.md 하나입니다.\n기본 원본 02_기본화면.html, 비교용 04_완성화면.html, 공통 데이터와 CSV는 보존하세요.\n\n실습 A·B·C·D 표식과 filterQuestions()/renderQuestions() 흐름을 읽으세요.\n1. 전체 질문/미답변 버튼, 실제 건수, aria-pressed 선택 표시를 추가하세요.\n2. 전체는 type==='question'인 5건, 미답변은 질문이면서 answered===false인 3건입니다.\n3. 미답변에서 답변 1건 저장 후 목록·버튼·요약이 즉시 3→2로 바뀌게 하세요.\n4. 전체로 돌아가면 같은 질문 ID에 답변이 있고 전체 5건을 유지해야 합니다.\n5. 모두 답변하면 0건과 다음 행동 안내를 보이세요. 과제 1건은 질문 건수에서 제외하세요.\n공백 답변 거부, 확인 후 초기화, 기존 CSV·검색·명부·선택형 답변 보존을 유지하세요.\n같은 폴더의 ./06_실습화면_데이터.js를 classic script로 읽는 file:// 실행을 유지하세요.\n외부 패키지·CDN·서버·API는 추가하지 마세요.\n과정 ID SYN_COURSE_AI_LEADER_2026_01과 고정 집계 240=90+150, 90=74+16, 150=6+144, 초대 96을 유지하세요.\n\nHTML을 저장한 뒤 다음 기존 검사만 실행하세요.\nnode \"03_개발/07_기능검증.mjs\" --candidate \"03_개발/02_기본화면_내수정.html\"\n실행한 명령·종료 결과·수정 이유를 기록 파일에 실제로 저장하세요.\n미실행이면 미실행이라고 쓰고 오류를 숨기지 마세요. 새 검사 파일을 만들지 마세요.\n브라우저 클릭·다운로드·저장 정책은 아직 미검증으로 남기고 제가 관찰해 채울 항목을 마련하세요.\n기존 기록이 있으면 먼저 읽고 보존하세요. Git 커밋과 외부 전송은 수행하지 마세요.\n앞 단계 결과 08_실습산출물/02_과정기획_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라.",
      "output": {
        "path": "08_실습산출물/03_기능수정_내기록.md",
        "templatePath": "",
        "starter": "# 03 기능수정 내 기록\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료 성격: 전량 가상 / 한 기기 실습\n- 사용자 불편과 요청한 기능: [ ]\n- 수정한 파일: 03_개발/02_기본화면_내수정.html\n- 주요 변경·이유: [ ]\n- 기본·완성 원본과 공통 데이터 보존 여부: [ ]\n\n## 실제 브라우저 관찰\n\n- 브라우저·관찰 날짜·열었던 파일: [ ]\n- 처음 전체 질문 / 미답변 / 과제: [ ]\n- 답변한 질문 ID / 리더 ID / 답변 요지: [ ]\n- 답변 후 전체 질문 / 미답변: [ ]\n- 모두 답변 후 0건 안내: [ ]\n- 공백 답변 거부·초기화 취소/확인: [ ]\n- CSV 다운로드·좁은 화면·키보드·저장 정책: [실제 확인 / 미검증 구분]\n\n## 자동 코드 검사와 판단\n\n- 실행한 명령·시각: [미실행이면 미실행]\n- 실제 종료 결과·출력: [ ]\n- 자동 코드 검사로 확인되지 않은 브라우저 항목: [ ]\n- 예시 화면 검토만 했다면 그 범위: [ ]\n- 판정: [합격 / 보완 필요]\n- 운영 단계에 넘길 주의사항: [ ]\n"
      },
      "checks": [
        {
          "id": "development-copy",
          "label": "같은03폴더의 내수정 사본을 사용하고 원본 HTML·데이터를 보존했다."
        },
        {
          "id": "development-behavior",
          "label": "실제 화면에서 질문5·과제1을 구분하고 미답변3→2→0·목록 갱신을 관찰했다."
        },
        {
          "id": "development-evidence",
          "label": "코드 자동 검사와 실제 브라우저 관찰·미검증을 구분했다."
        },
        {
          "id": "development-save",
          "label": "수정본 구현 또는 예시검토 범위를03_기능수정_내기록.md에 저장했다."
        }
      ],
      "notes": [
        "03_개발/02_기본화면_내수정.html은 원본과 같은 03 폴더에 둔다. 개발 기록 하나만 08_실습산출물에 저장한다.",
        "완성 예시를 관찰한 결과와 내수정 HTML의 구현 완료는 구분한다. 코드 검사·실제 브라우저 관찰·미검증을 각각 기록한다.",
        "브라우저의 질문 답변은 이 한 기기의 연습 상태다. 여러 학습자의 답변을 모으는 서버나 실제 학습관리시스템은 아니다.",
        "실제 특강에서는 개발 35분이 끝난 뒤 10분 휴식하고 운영 단계로 이동한다."
      ]
    },
    {
      "id": "operations",
      "number": "04",
      "title": "운영 · 인원과 질문 처리",
      "duration": "20분 · 인원 3분 + 화면·CSV 7분 + 운영일지 7분 + 저장 확인 3분",
      "goal": "실제 참석과 수료의 분모를 확인하고, 질문 처리와 대상별 공지 초안을 운영일지 파일 1개에 저장한다.",
      "context": "이제 가상 과정의8월 운영이 끝난 시점이다. 전체240명에서 초대·참석·수료를 각각 확인한다. 만든 미답변 기능을 운영자로 사용한다. 실습의 답변은 로컬 화면 기록이고 공지는 작성한 초안이다.",
      "inputs": [
        {
          "label": "전체리더 참석현황",
          "path": "04_운영/01_전체리더_참석현황.csv",
          "description": "240명의 초대·실제 참석·수료와 사전 특성 정본.",
          "role": "input"
        },
        {
          "label": "교육참석자 명부",
          "path": "04_운영/02_교육참석자_명부.csv",
          "description": "참석90명 안에 수료74명·부분참석16명이 포함된다.",
          "role": "input"
        },
        {
          "label": "교육불참자 명부",
          "path": "04_운영/03_교육불참자_명부.csv",
          "description": "불참150명=초대후불참6명+미초대144명.",
          "role": "input"
        },
        {
          "label": "출결수료 기록",
          "path": "04_운영/04_출결수료_기록.csv",
          "description": "실제 참석시간>0,수료≥9.6시간 규칙을 확인한다.",
          "role": "input"
        },
        {
          "label": "차시별 출결",
          "path": "04_운영/05_차시별출결_기록.csv",
          "description": "리더×4차시960행. 차시 시간 합과 전체 시간을 비교한다.",
          "role": "input"
        },
        {
          "label": "최초 질문과 과제6건",
          "path": "04_운영/09_질문과과제_운영기록.csv",
          "description": "원본은 초기 상태다. 화면에서 답변한 뒤의 CSV와 시점을 구분한다.",
          "role": "input"
        },
        {
          "label": "안내·공지 초안",
          "path": "04_운영/06_안내와공지_문안.md",
          "description": "부분참석16명·초대후불참6명 등 대상에 맞는 문안을 고른다.",
          "role": "reference"
        },
        {
          "label": "운영 점검표",
          "path": "04_운영/10_운영점검표.md",
          "description": "명부·질문·공지·실제 수행 여부를 점검한다.",
          "role": "reference"
        },
        {
          "label": "비교용 운영일지",
          "path": "04_운영/08_운영일지_예시답안.md",
          "description": "기대값의 예시다. 실제 관찰 증거와 구분한다.",
          "role": "answer"
        },
        {
          "label": "운영에 사용할 완성 화면",
          "path": "03_개발/04_완성화면.html",
          "description": "내 수정본이 준비되지 않았으면 이 화면에서 운영을 연습한다.",
          "role": "reference"
        }
      ],
      "actions": [
        {
          "title": "1. 원본 CSV에서 인원과 분모를 확인한다",
          "body": "작업 위치: VS Code PowerShell, HRDLecture 저장소 루트. 아래 명령은 운영 파일을 읽어 집계만 한다. 출결 규칙과 실제 집계를 대조한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '04_운영/01_전체리더_참석현황.csv'\n\n    $hrdLeaders = @(Import-Csv -LiteralPath \"04_운영/01_전체리더_참석현황.csv\" -Encoding UTF8 -ErrorAction Stop)\n    $hrdInvited = @($hrdLeaders | Where-Object invited_to_course -eq '1')\n    $hrdAttended = @($hrdLeaders | Where-Object attended -eq '1')\n    $hrdAbsent = @($hrdLeaders | Where-Object attended -eq '0')\n    $hrdCompleted = @($hrdAttended | Where-Object completed -eq '1')\n    [pscustomobject]@{Total=$hrdLeaders.Count; Invited=$hrdInvited.Count; Attended=$hrdAttended.Count; Absent=$hrdAbsent.Count; Completed=$hrdCompleted.Count; Partial=@($hrdAttended | Where-Object completed -eq '0').Count; InvitedAbsent=@($hrdAbsent | Where-Object invited_to_course -eq '1').Count; NotInvited=@($hrdLeaders | Where-Object invited_to_course -eq '0').Count} | Format-List\n    [pscustomobject]@{AttendanceOfAll=[math]::Round(100*$hrdAttended.Count/$hrdLeaders.Count,2); AttendanceOfInvited=[math]::Round(100*$hrdAttended.Count/$hrdInvited.Count,2); CompletionOfAttended=[math]::Round(100*$hrdCompleted.Count/$hrdAttended.Count,2)} | Format-List\n}"
            }
          ],
          "expected": "전체 240, 초대 96, 참석 90, 불참 150, 수료 74, 부분참석 16, 초대후불참 6, 미초대 144가 표시된다. 참석률 37.50%·초대자 참석률 93.75%·참석자 수료율 82.22%는 서로 다른 분모다."
        },
        {
          "title": "2. 운영 화면에서 질문 한 건을 처리한다",
          "body": "작업 위치: PowerShell에서 기본 경로 명령으로 내수정 HTML을 연다. 내수정 파일이 없거나 미완성이라면 기본 경로의 성공으로 진행하지 말고, 선택 경로에서 EXAMPLE을 입력해 완성 예시를 연다. Enter만 누르면 예시는 열리지 않는다. 두 경로 중 실제로 연 파일을 관찰 메모에 기록한다. 화면의 질문·과제 탭 → 답변 초기화 → 확인 후 한 건만 답하고, 명부 탭에서 참석 조건으로 조회해 CSV를 내려받는다.",
          "commands": [
            {
              "label": "기본 경로 · PowerShell · 내수정 HTML만 열기",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '03_개발/02_기본화면_내수정.html'\n\n    $hrdPreview = (Resolve-Path -LiteralPath '03_개발/02_기본화면_내수정.html' -ErrorAction Stop).Path\n    Write-Output \"OPENING_CANDIDATE: $hrdPreview\"\n    Start-Process -FilePath $hrdPreview -ErrorAction Stop\n}"
            },
            {
              "label": "브라우저에서 따라 하고 복사해 둘 관찰 양식",
              "language": "text",
              "code": "운영 화면 관찰 메모\n- 실제 연 파일: [내수정 / 완성 예시]\n- 질문·과제 탭에서 답변 초기화 → 확인\n- 답변한 질문 ID / 리더 ID: [화면의 값]\n- 질문 원문 요지 / 내 답변 / 다음 행동: [직접 입력한 내용]\n- 전체 질문 전→후: [관찰값]\n- 미답변 전→후: [관찰값]\n- 명부 탭 → 참석 선택 → 사업 맥락 전체·검색어 없음 → CSV 내보내기\n- 다운로드 파일 전체 경로: [실제 받은 경로]\n- 확인하지 못한 행동: [미검증으로 기록]"
            },
            {
              "label": "선택 경로 · 미완성일 때만 EXAMPLE 입력 · 완성 예시 열기",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n\n    $hrdExampleChoice = Read-Host 'Type EXAMPLE only to review the provided example; press Enter to skip'\n    if ($hrdExampleChoice -cne 'EXAMPLE') {\n        Write-Output 'SKIPPED: The provided example was not opened.'\n        return\n    }\n    Assert-HrdFile '03_개발/04_완성화면.html'\n    $hrdExamplePreview = (Resolve-Path -LiteralPath '03_개발/04_완성화면.html' -ErrorAction Stop).Path\n    Write-Output \"EXAMPLE_ONLY: $hrdExamplePreview\"\n    Write-Output 'Record this as example-only observation. It does not validate your candidate HTML.'\n    Start-Process -FilePath $hrdExamplePreview -ErrorAction Stop\n}"
            }
          ],
          "expected": "선택한 실제 화면의 파일 경로를 기록한다. 시작 미답변 3에서 한 건 답변 후 2, 전체 질문 5 유지 여부를 관찰하고 질문 ID·리더 ID·답변을 남긴다. 완성 예시를 사용했다면 예시검토로 표시하며 그 결과를 내수정 HTML의 통과로 기록하지 않는다."
        },
        {
          "title": "3. 다운로드한 CSV의 실제 자료 행 수를 확인한다",
          "body": "작업 위치: 브라우저 다운로드를 끝낸 뒤 VS Code PowerShell, 저장소 루트. 다운로드 목록에서 실제 파일의 전체 경로를 복사하고 Read-Host 질문에 붙여넣는다. 파일을 받지 못했으면 Enter만 눌러 미검증으로 남긴다. 경로를 입력했는데 파일이 없거나 비어 있거나 DRM 때문에 읽지 못하면 오류에서 멈춘다. 해결 전에는 행 수를 미검증으로 기록한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n\n    $hrdCsvPath = (Read-Host \"다운로드한 참석 CSV의 전체 경로를 붙여넣으세요. 없으면 Enter\").Trim().Trim('\"')\n    if ([string]::IsNullOrWhiteSpace($hrdCsvPath)) {\n        Write-Output 'CSV download and row count: NOT VERIFIED'\n        return\n    }\n    Assert-HrdFile $hrdCsvPath\n    $hrdExportRows = @(Import-Csv -LiteralPath $hrdCsvPath -Encoding UTF8 -ErrorAction Stop)\n    if ($hrdExportRows.Count -eq 0) { throw 'STOP: The downloaded CSV has no data rows. Record it as not verified.' }\n    Write-Output \"헤더를 제외한 자료 행 수: $($hrdExportRows.Count)\"\n    $hrdExportRows | Select-Object -First 2 | Format-List\n}"
            }
          ],
          "expected": "정해진 조건으로 받은 CSV는 헤더를 제외한 자료 90행이다. 다른 조건이면 실제 조건·행 수를 기록한다. Enter로 건너뛰면 NOT VERIFIED가 표시된다. 경로·읽기 오류가 나면 성공으로 기록하지 않고 미검증으로 남긴다."
        },
        {
          "title": "4. Codex CLI를 연다",
          "body": "작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트와 필요한 앞 단계 결과가 없거나 비어 있거나 읽히지 않으면 Codex를 시작하지 않는다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/03_기능수정_내기록.md'\n\n    Get-Location\n    codex.cmd --sandbox workspace-write --ask-for-approval on-request\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다."
        },
        {
          "title": "5. 운영일지와 대상별 공지 초안을 저장한다",
          "body": "작업 위치: Codex 대화 입력창. 아래 요청을 붙여넣는다. 공지는 이 연습 파일의 초안으로 작성한다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소의 단일 가상 과정 SYN_COURSE_AI_LEADER_2026_01에 대한 운영일지를 작성해 주세요.\n이제 8월 운영 종료 시점입니다. 아래 운영 파일을 직접 읽으세요.\n- 04_운영/01_전체리더_참석현황.csv의 초대·출결·수료 열\n- 04_운영/02_교육참석자_명부.csv\n- 04_운영/03_교육불참자_명부.csv\n- 04_운영/04_출결수료_기록.csv\n- 04_운영/05_차시별출결_기록.csv\n- 04_운영/09_질문과과제_운영기록.csv\n- 04_운영/06_안내와공지_문안.md\n- 08_실습산출물/03_기능수정_내기록.md\n04_운영/01 파일의 사후 퀴즈·추적 평가 열은 이 운영 판단에 사용하지 마세요.\n쓰기 허용 파일: 08_실습산출물/04_운영일지_내결과.md\n기존 결과가 있으면 먼저 읽고 내 관찰을 보존하며 보완하세요.\n\n원본을 집계하여 240=90+150, 초대 96=90+6, 참석 90=74+16, 불참 150=6+144를 확인하세요.\n참석은 attendance_hours>0, 수료는 총 12시간 중 9.6시간 이상입니다.\n집계마다 파일·사용 열을, 비율마다 분자·분모를 적으세요.\n전체 대비 참석 90/240, 초대자 중 참석 90/96, 참석자 중 수료 74/90을 구분하세요.\n차시별 출결 960행과 합산 시간·출결 판정의 관계도 확인 가능한 범위에서 설명하세요.\n\n운영일지에 인원·판정기준·분모, 명부 내보내기 조건과 실제 행 수,\n질문 ID·리더 ID·답변·다음 행동, 질문/미답변 전후 수를 기록할 칸을 만드세요.\n현재 화면에서 제가 관찰한 값은 뒤이어 보내겠습니다. 원본 CSV의 초기값을 새 관찰인 것처럼 쓰지 마세요.\n부분참석·미수료 16명과 초대 후 불참 6명에게 서로 다른 공지 초안을 쓰세요.\n확정되지 않은 시간·담당·지원은 [확정 필요]로 남기고 발송 상태는 미발송 / 문안 작성만으로 적으세요.\n실제 수행·제안·미검증과 평가 단계로 넘길 질문을 구분하세요.\n위 쓰기 허용 파일에 초안을 실제로 저장하고, 추가로 필요한 제 화면 관찰 항목을 보여 주세요.\n원본 CSV·출결·점수는 수정하지 마세요. 메시지 발송, 외부 전송, Git 커밋은 수행하지 마세요.\n앞 단계 결과 08_실습산출물/03_기능수정_내기록.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라."
            }
          ],
          "expected": "08_실습산출물/04_운영일지_내결과.md가 저장되고 부분참석 16명과 초대 후 불참 6명의 안내 이유·문안이 구분된다. 실제 화면 관찰 칸은 확인한 값만 채운다."
        },
        {
          "title": "6. 직접 관찰한 값으로 운영일지를 완성한다",
          "body": "작업 위치: 같은 Codex 대화 입력창. 아래 대괄호를 앞의 실제 관찰값으로 바꾼 뒤 전송한다. 실행하지 못한 항목은 미검증이라고 입력한다. 기대값만 보고 실제 수행한 것처럼 채우지 않는다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "제 실제 운영 관찰을 반영해 08_실습산출물/04_운영일지_내결과.md를 저장해 주세요.\n사용 화면: [실제로 연 파일]\n답변한 질문 ID / 리더 ID: [실제 값]\n질문 요지 / 내가 저장한 답변 / 다음 행동: [실제 내용]\n전체 질문 전→후: [실제 값 또는 미검증]\n미답변 전→후: [실제 값 또는 미검증]\n명부 내보내기 조건 / 자료 행 수: [실제 값 또는 미검증]\n추가 미검증 항목: [내용]\n공지는 문안 작성만 했고 발송하지 않았습니다.\n제 관찰과 원본 CSV의 초기 상태를 구분하고, 기대값과 다르면 보완 필요로 남겨 주세요."
            }
          ],
          "expected": "질문 ID·리더 ID·답변·실제 전후 값·다운로드 행 수·사용 화면과 미검증 항목이 운영일지에 남는다."
        },
        {
          "title": "7. Codex를 종료하고 PowerShell로 돌아온다",
          "body": "작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.",
          "commands": [
            {
              "label": "Codex 대화의 종료 명령",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "VS Code 터미널에 PS ...\\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다."
        },
        {
          "title": "8. 저장한 파일을 열고 변경 범위를 확인한다",
          "body": "작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/04_운영일지_내결과.md'\n\n    Test-Path -LiteralPath \"08_실습산출물/04_운영일지_내결과.md\"\n    Get-Content -LiteralPath \"08_실습산출물/04_운영일지_내결과.md\" -Encoding UTF8 -ErrorAction Stop\n    code.cmd --reuse-window \"08_실습산출물/04_운영일지_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n    git status --short --untracked-files=all\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff -- \"08_실습산출물/04_운영일지_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --cached -- \"08_실습산출물/04_운영일지_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --name-only -- \"04_운영\" \"05_평가\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다."
        }
      ],
      "prompt": "HRDLecture 저장소의 단일 가상 과정 SYN_COURSE_AI_LEADER_2026_01에 대한 운영일지를 작성해 주세요.\n이제 8월 운영 종료 시점입니다. 아래 운영 파일을 직접 읽으세요.\n- 04_운영/01_전체리더_참석현황.csv의 초대·출결·수료 열\n- 04_운영/02_교육참석자_명부.csv\n- 04_운영/03_교육불참자_명부.csv\n- 04_운영/04_출결수료_기록.csv\n- 04_운영/05_차시별출결_기록.csv\n- 04_운영/09_질문과과제_운영기록.csv\n- 04_운영/06_안내와공지_문안.md\n- 08_실습산출물/03_기능수정_내기록.md\n04_운영/01 파일의 사후 퀴즈·추적 평가 열은 이 운영 판단에 사용하지 마세요.\n쓰기 허용 파일: 08_실습산출물/04_운영일지_내결과.md\n기존 결과가 있으면 먼저 읽고 내 관찰을 보존하며 보완하세요.\n\n원본을 집계하여 240=90+150, 초대 96=90+6, 참석 90=74+16, 불참 150=6+144를 확인하세요.\n참석은 attendance_hours>0, 수료는 총 12시간 중 9.6시간 이상입니다.\n집계마다 파일·사용 열을, 비율마다 분자·분모를 적으세요.\n전체 대비 참석 90/240, 초대자 중 참석 90/96, 참석자 중 수료 74/90을 구분하세요.\n차시별 출결 960행과 합산 시간·출결 판정의 관계도 확인 가능한 범위에서 설명하세요.\n\n운영일지에 인원·판정기준·분모, 명부 내보내기 조건과 실제 행 수,\n질문 ID·리더 ID·답변·다음 행동, 질문/미답변 전후 수를 기록할 칸을 만드세요.\n현재 화면에서 제가 관찰한 값은 뒤이어 보내겠습니다. 원본 CSV의 초기값을 새 관찰인 것처럼 쓰지 마세요.\n부분참석·미수료 16명과 초대 후 불참 6명에게 서로 다른 공지 초안을 쓰세요.\n확정되지 않은 시간·담당·지원은 [확정 필요]로 남기고 발송 상태는 미발송 / 문안 작성만으로 적으세요.\n실제 수행·제안·미검증과 평가 단계로 넘길 질문을 구분하세요.\n위 쓰기 허용 파일에 초안을 실제로 저장하고, 추가로 필요한 제 화면 관찰 항목을 보여 주세요.\n원본 CSV·출결·점수는 수정하지 마세요. 메시지 발송, 외부 전송, Git 커밋은 수행하지 마세요.\n앞 단계 결과 08_실습산출물/03_기능수정_내기록.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라.",
      "output": {
        "path": "08_실습산출물/04_운영일지_내결과.md",
        "templatePath": "",
        "starter": "# 04 운영일지 내 결과\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료 성격: 전량 가상 / 한 기기 실습\n- 확인한 파일과 기록 시점: [ ]\n- 전체 / 초대 / 참석 / 불참: [ ]\n- 수료 / 부분참석 미수료: [ ]\n- 초대 후 불참 / 미초대: [ ]\n- 참석·수료 판단 기준: [ ]\n- 보고할 비율과 분자·분모: [ ]\n- 내보낸 명부 조건 / 자료 행 수: [ ]\n\n## 질문 응답\n\n- 질문 ID / 리더 ID: [ ]\n- 원문 요지 / 답변 / 다음 행동: [ ]\n- 전체 질문 수 전 → 후: [ ]\n- 미답변 수 전 → 후: [ ]\n- 실제 화면 관찰과 원본 CSV 시점의 구분: [ ]\n\n## 공지와 다음 판단\n\n- 공지 대상 / 해당 인원 / 요청 행동: [ ]\n- 공지 초안: [ ]\n- 확정할 사항: [ ]\n- 발송 상태: 미발송 / 문안 작성만\n- 실제 수행 / 제안 / 미검증: [ ]\n- 평가 단계로 넘길 질문: [ ]\n"
      },
      "checks": [
        {
          "id": "operations-counts",
          "label": "240/96/90/150/74/16/6/144의 관계와 참석·수료 규칙을 설명했다."
        },
        {
          "id": "operations-export",
          "label": "비율의 분모와 참석 CSV90행을 직접 확인했거나 미검증으로 기록했다."
        },
        {
          "id": "operations-answer",
          "label": "질문ID·리더ID·답변·미답변3→2의 실제 관찰을 기록했다."
        },
        {
          "id": "operations-save",
          "label": "대상별 공지·미발송 상태·후속 질문을04_운영일지_내결과.md에 저장했다."
        }
      ],
      "notes": [
        "초대 96명, 참석 90명, 수료 74명은 서로 다른 집단이다. 부분참석 16명은 참석자에 포함되고 초대 후 불참 6명은 불참자에 포함된다.",
        "출결·수료는 운영 지표다. 교육의 효과는 다음 평가 단계에서 별도 자료와 비교 조건을 확인한다.",
        "로컬 화면의 답변 저장은 원본 CSV 변경이나 다른 참여자와의 동기화를 뜻하지 않는다. 공지는 미발송 초안으로 남긴다."
      ]
    },
    {
      "id": "evaluation",
      "number": "05",
      "title": "평가 · 수치와 한계 보고",
      "duration": "45분 · 결과표 10분 + 원문 8분 + 보고 15분 + 판단·확인 12분",
      "goal": "제공된 R 분석 결과 CSV와 주관식 원문을 대조해 표본·점수·한계·실무 조치를 담은 평가보고 파일 1개를 저장한다.",
      "context": "이제11/2 추적 자료까지 확보했다. 실제 참석90명·불참150명을 출발점으로 하되 매칭·결측 뒤의 최종 분석대상을 구분한다. 준비된 결과표로 실습을 끝낼 수 있다. 평가를 위해 R을 새로 설치하거나 결과를 재계산할 필요는 없다.",
      "inputs": [
        {
          "label": "평가설계 명세",
          "path": "05_평가/01_평가설계_명세.md",
          "description": "점수·PSM·DID·결측·불확실성의 고정 규칙.",
          "role": "input"
        },
        {
          "label": "전체리더 참석현황",
          "path": "04_운영/01_전체리더_참석현황.csv",
          "description": "참석90·불참150의 정의와 사전 특성.",
          "role": "input"
        },
        {
          "label": "참석·불참 기술통계",
          "path": "05_평가/06_분석결과/10_참석불참_기술통계.csv",
          "description": "인원·유효점수·분모를 구분한다.",
          "role": "input"
        },
        {
          "label": "주관식 원문",
          "path": "05_평가/05_원자료/01_주관식의견.csv",
          "description": "comment_id·form_id·leader_id·wave_id로 원문을 찾는다.",
          "role": "input"
        },
        {
          "label": "선정된 주관식8개 사례",
          "path": "05_평가/06_분석결과/11_주관식_코딩예시.csv",
          "description": "전수 빈도표가 아니다. 모든 예시는EDU맥락이며 참석 관련3건·불참 관련5건.",
          "role": "reference"
        },
        {
          "label": "매칭요약",
          "path": "05_평가/06_분석결과/08_매칭요약.csv",
          "description": "scope=global에서33쌍과 제외 범위를 읽는다.",
          "role": "input"
        },
        {
          "label": "매칭 후 공변량균형",
          "path": "05_평가/06_분석결과/03_공변량균형.csv",
          "description": "연속형7변수의 전후 SMD와 남은 차이.",
          "role": "input"
        },
        {
          "label": "주 분석 최종표본 균형",
          "path": "05_평가/06_분석결과/09_최종표본균형.csv",
          "description": "결측 후26쌍 표본에서의 잔여 불균형.",
          "role": "input"
        },
        {
          "label": "DID와 민감도 결과",
          "path": "05_평가/06_분석결과/05_DID결과.csv",
          "description": "primary_post2와 사전·동일평가자 비교를 읽는다.",
          "role": "input"
        },
        {
          "label": "결측과 탈락",
          "path": "05_평가/06_분석결과/07_결측탈락.csv",
          "description": "내 점수·짝의 점수·공통표본 제한을 구분한다.",
          "role": "input"
        },
        {
          "label": "평가보고 작성양식",
          "path": "05_평가/04_결과보고_작성양식.md",
          "description": "최종 표본·점수 차이·진단·원문 근거·조치를 적는다.",
          "role": "template"
        },
        {
          "label": "수치 정본 요약",
          "path": "05_평가/06_분석결과/00_결과요약.md",
          "description": "보고 수치는 이 요약과 근거 CSV로 다시 확인한다.",
          "role": "reference"
        },
        {
          "label": "평가보고 예시답안",
          "path": "05_평가/06_분석결과/12_한장결과보고_예시답안.md",
          "description": "직접 쓴 보고 문장의 단위·표본·과장 여부를 비교한다.",
          "role": "answer"
        }
      ],
      "actions": [
        {
          "title": "1. 주 분석 표본과 점수 차이를 원본 결과표에서 읽는다",
          "body": "작업 위치: VS Code PowerShell, HRDLecture 저장소 루트. 제공된 결과를 읽는 단계이므로 R 설치나 실행 없이 진행한다. CSV 행 조건과 열 이름을 함께 읽는다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '05_평가/01_평가설계_명세.md'\n    Assert-HrdFile '05_평가/06_분석결과/00_결과요약.md'\n    Assert-HrdFile '05_평가/06_분석결과/08_매칭요약.csv'\n    Assert-HrdFile '05_평가/06_분석결과/05_DID결과.csv'\n\n    code.cmd --reuse-window \"05_평가/01_평가설계_명세.md\" \"05_평가/06_분석결과/00_결과요약.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n    Import-Csv -LiteralPath \"05_평가/06_분석결과/08_매칭요약.csv\" -Encoding UTF8 -ErrorAction Stop | Where-Object scope -eq 'global' | Format-List\n    $hrdDid = @(Import-Csv -LiteralPath \"05_평가/06_분석결과/05_DID결과.csv\" -Encoding UTF8 -ErrorAction Stop)\n    $hrdDid | Where-Object comparison_id -eq 'primary_post2' | Select-Object comparison_id,n_matched_pairs_fixed,n_complete_pairs,n_leaders_analyzed,n_unit_clusters,mean_change_attendee,mean_change_nonattendee,did_points,ci95_low,ci95_high | Format-List\n}"
            }
          ],
          "expected": "scope=global에서 고정 33쌍, primary_post2에서 완전 26쌍·52명·19단위가 표시된다. 변화는 약 6.49점과 2.51점, 차이는 3.98점, 조건부 95% 구간은 1.94~6.02점이다."
        },
        {
          "title": "2. 진단표와 선정 의견 두 건의 원문을 대조한다",
          "body": "작업 위치: 같은 VS Code PowerShell, 저장소 루트. 아래 코드는 저장된 진단과 의견을 읽기만 한다. 출력된 의견 ID와 참석 여부를 나란히 확인한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '05_평가/06_분석결과/03_공변량균형.csv'\n    Assert-HrdFile '05_평가/06_분석결과/09_최종표본균형.csv'\n    Assert-HrdFile '05_평가/06_분석결과/07_결측탈락.csv'\n    Assert-HrdFile '05_평가/06_분석결과/05_DID결과.csv'\n    Assert-HrdFile '05_평가/06_분석결과/11_주관식_코딩예시.csv'\n    Assert-HrdFile '05_평가/05_원자료/01_주관식의견.csv'\n\n    $hrdBalance = @(Import-Csv -LiteralPath \"05_평가/06_분석결과/03_공변량균형.csv\" -Encoding UTF8 -ErrorAction Stop | Where-Object variable_type -eq 'continuous')\n    $hrdFinalBalance = @(Import-Csv -LiteralPath \"05_평가/06_분석결과/09_최종표본균형.csv\" -Encoding UTF8 -ErrorAction Stop)\n    $hrdBalance | Select-Object variable,smd_before,smd_after,abs_smd_after_gt_0_10 | Format-Table -AutoSize\n    $hrdFinalBalance | Select-Object variable,smd_primary_complete,abs_smd_primary_gt_0_10 | Format-Table -AutoSize\n    Import-Csv -LiteralPath \"05_평가/06_분석결과/07_결측탈락.csv\" -Encoding UTF8 -ErrorAction Stop | Where-Object comparison_id -eq 'primary_post2' | Format-List\n    Import-Csv -LiteralPath \"05_평가/06_분석결과/05_DID결과.csv\" -Encoding UTF8 -ErrorAction Stop | Select-Object comparison_id,n_complete_pairs,did_points,ci95_low,ci95_high | Format-Table -AutoSize\n    $hrdCommentIds = @('SYN_COMMENT_00138','SYN_COMMENT_00014')\n    Import-Csv -LiteralPath \"05_평가/06_분석결과/11_주관식_코딩예시.csv\" -Encoding UTF8 -ErrorAction Stop | Where-Object { $_.comment_id -in $hrdCommentIds } | Select-Object comment_id,form_id,leader_id,attended,wave_id,evidence_excerpt,illustrative_code | Format-List\n    Import-Csv -LiteralPath \"05_평가/05_원자료/01_주관식의견.csv\" -Encoding UTF8 -ErrorAction Stop | Where-Object { $_.comment_id -in $hrdCommentIds } | Select-Object comment_id,form_id,leader_id,wave_id,comment_text | Format-List\n}"
            }
          ],
          "expected": "연속형 7변수 중 |SMD|>0.10인 항목은 매칭 직후 1개, 최종표본 5개다. SYN_COMMENT_00138은 불참 리더에 관한 지원 요구이며 00014는 관찰 부족이다. 두 사례를 전체 의견 빈도로 일반화하지 않는다."
        },
        {
          "title": "3. Codex CLI를 연다",
          "body": "작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트와 필요한 앞 단계 결과가 없거나 비어 있거나 읽히지 않으면 Codex를 시작하지 않는다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/04_운영일지_내결과.md'\n\n    Get-Location\n    codex.cmd --sandbox workspace-write --ask-for-approval on-request\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다."
        },
        {
          "title": "4. 근거 파일을 지정해 평가보고 초안을 저장한다",
          "body": "작업 위치: Codex 대화 입력창. 아래 요청으로 정량 결과와 주관식 근거를 한 보고서에 연결한다. 준비된 수치의 읽기와 설명에 집중한다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소의 준비된 R 분석 결과와 주관식 원문으로 한 장 평가보고를 작성하라.\n기준 명세: 05_평가/01_평가설계_명세.md\n정량 입력은 다음 파일을 직접 읽어라.\n- 04_운영/01_전체리더_참석현황.csv\n- 05_평가/06_분석결과/10_참석불참_기술통계.csv\n- 05_평가/06_분석결과/08_매칭요약.csv\n- 05_평가/06_분석결과/03_공변량균형.csv\n- 05_평가/06_분석결과/09_최종표본균형.csv\n- 05_평가/06_분석결과/05_DID결과.csv\n- 05_평가/06_분석결과/07_결측탈락.csv\n- 05_평가/06_분석결과/00_결과요약.md\n주관식 입력:\n- 05_평가/06_분석결과/11_주관식_코딩예시.csv\n- 05_평가/05_원자료/01_주관식의견.csv\n작성 구조: 05_평가/04_결과보고_작성양식.md\n운영에서 넘긴 질문: 08_실습산출물/04_운영일지_내결과.md\n쓰기 허용 파일: 08_실습산출물/05_평가보고_내결과.md\n원본과 분석결과는 읽기만 하라. R 실행·통계 재계산·패키지 설치·모형 조정은 하지 마라.\n기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완하라.\n\n첫 문장에 전량 가상 사례이며 실제 기업의 교육효과가 아님을 밝혀라.\n수료 74명만이 아니라 실제 참석 90명과 불참 150명에서 시작하는 비교다.\n매칭요약 scope=global과 DID comparison_id=primary_post2를 직접 읽어\n고정 매칭쌍·완전쌍·분석 리더·운영단위 수를 제시하라.\nmean_change_attendee, mean_change_nonattendee, did_points, ci95_low, ci95_high를\n파일·행 조건·열과 함께 쓰고 0~100 척도의 점수 차이를 백분율로 바꾸지 마라.\n연속형 7변수의 매칭 직후와 최종표본 균형을 대조해 남은 차이를 적어라.\n결측으로 제외된 쌍, 두 사전 비교, 동일 22쌍의 동일평가자/전체평가자 민감도를 구분하라.\n조건부 구간은 운영단위 CR1·t(G-1)이며 추정 PS·고정 매칭·완전관측 표본에 조건부다.\nPS 추정과 매칭 선택의 모든 불확실성을 반영하지 않는다고 밝혀라.\n사전 비교의 비유의성은 평행추세의 증명이 아니며 전체 240명의 확정적 인과효과로 일반화하지 마라.\n\n주관식 SYN_COMMENT_00138과 SYN_COMMENT_00014를 원문과 대조하라.\ncomment_id·form_id·leader_id·wave_id·실제 참석 여부를 보존하라.\n00138의 지원 요구를 교육 참석자의 수강 피드백으로 바꾸지 마라.\n00014의 관찰 부족을 부정평가나 무효과로 단정하지 마라.\n선정 8건은 모두 EDU 맥락·참석 관련 3건/불참 관련 5건이며 전수 빈도·대표표본이 아니다.\n짧은 원문 근거, 구체적인 지원 제안 1개, 추가 확인자료 1개를 연결하라.\n확인하지 못한 값은 확인 필요로 남겨라.\n위 쓰기 허용 파일에 보고 초안을 실제로 저장하고 검토할 해석 1개를 보여라.\n내가 뒤이어 보내는 판단을 같은 파일에 반영하라. Git 커밋과 외부 전송은 수행하지 마라.\n앞 단계 결과 08_실습산출물/04_운영일지_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라."
            }
          ],
          "expected": "08_실습산출물/05_평가보고_내결과.md에 수치·파일·행·열, 최종표본, 조건부 구간, 잔여 불균형과 결측, 원문 2건, 지원 제안과 추가 확인자료가 저장된다."
        },
        {
          "title": "5. 인과효과와 백분율의 과장을 고친다",
          "body": "작업 위치: 같은 Codex 대화 입력창. 3.98의 단위, 실제 분석대상, 구간의 조건을 원본 결과와 대조한 뒤 아래 검토 요청을 보낸다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "방금 평가보고를 다음 제 판단으로 다시 검토해 주세요.\n3.98은 백분율이 아니라 0~100 척도의 점수 차이입니다.\n주 결과는 고정 33쌍 중 PRE3·POST2가 완전한 26쌍·52명·19단위에 관한 비교입니다.\n전체 240명의 확정적인 교육 인과효과나 평행추세의 증명으로 쓰면 안 됩니다.\n조건부 95% 구간에 PS 추정·매칭 선택의 모든 불확실성이 포함되지 않는다는 점을 남겨 주세요.\n선정된 의견 8건으로 전체 빈도·대표성을 주장하지 않고, 불참 리더의 지원 요구를 수강 피드백으로 바꾸지 마세요.\n문제가 있는 문장을 수정하고 수정 전→수정 후·근거 파일과 이유를\n08_실습산출물/05_평가보고_내결과.md에 저장해 주세요.\n이미 적절한 문장이면 확인한 표현과 유지 이유를 기록해 주세요."
            }
          ],
          "expected": "보고서는 3.98점이라는 변화 차이와 완전 26쌍의 분석범위를 유지한다. 확정적 인과효과·전체 240명 일반화·평행추세 증명·선정 의견의 전체 빈도라는 표현이 제거되거나 제한이 명시된다."
        },
        {
          "title": "6. Codex를 종료하고 PowerShell로 돌아온다",
          "body": "작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.",
          "commands": [
            {
              "label": "Codex 대화의 종료 명령",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "VS Code 터미널에 PS ...\\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다."
        },
        {
          "title": "7. 저장한 파일을 열고 변경 범위를 확인한다",
          "body": "작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/05_평가보고_내결과.md'\n\n    Test-Path -LiteralPath \"08_실습산출물/05_평가보고_내결과.md\"\n    Get-Content -LiteralPath \"08_실습산출물/05_평가보고_내결과.md\" -Encoding UTF8 -ErrorAction Stop\n    code.cmd --reuse-window \"08_실습산출물/05_평가보고_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n    git status --short --untracked-files=all\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff -- \"08_실습산출물/05_평가보고_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --cached -- \"08_실습산출물/05_평가보고_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --name-only -- \"04_운영\" \"05_평가\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다."
        }
      ],
      "prompt": "HRDLecture 저장소의 준비된 R 분석 결과와 주관식 원문으로 한 장 평가보고를 작성하라.\n기준 명세: 05_평가/01_평가설계_명세.md\n정량 입력은 다음 파일을 직접 읽어라.\n- 04_운영/01_전체리더_참석현황.csv\n- 05_평가/06_분석결과/10_참석불참_기술통계.csv\n- 05_평가/06_분석결과/08_매칭요약.csv\n- 05_평가/06_분석결과/03_공변량균형.csv\n- 05_평가/06_분석결과/09_최종표본균형.csv\n- 05_평가/06_분석결과/05_DID결과.csv\n- 05_평가/06_분석결과/07_결측탈락.csv\n- 05_평가/06_분석결과/00_결과요약.md\n주관식 입력:\n- 05_평가/06_분석결과/11_주관식_코딩예시.csv\n- 05_평가/05_원자료/01_주관식의견.csv\n작성 구조: 05_평가/04_결과보고_작성양식.md\n운영에서 넘긴 질문: 08_실습산출물/04_운영일지_내결과.md\n쓰기 허용 파일: 08_실습산출물/05_평가보고_내결과.md\n원본과 분석결과는 읽기만 하라. R 실행·통계 재계산·패키지 설치·모형 조정은 하지 마라.\n기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완하라.\n\n첫 문장에 전량 가상 사례이며 실제 기업의 교육효과가 아님을 밝혀라.\n수료 74명만이 아니라 실제 참석 90명과 불참 150명에서 시작하는 비교다.\n매칭요약 scope=global과 DID comparison_id=primary_post2를 직접 읽어\n고정 매칭쌍·완전쌍·분석 리더·운영단위 수를 제시하라.\nmean_change_attendee, mean_change_nonattendee, did_points, ci95_low, ci95_high를\n파일·행 조건·열과 함께 쓰고 0~100 척도의 점수 차이를 백분율로 바꾸지 마라.\n연속형 7변수의 매칭 직후와 최종표본 균형을 대조해 남은 차이를 적어라.\n결측으로 제외된 쌍, 두 사전 비교, 동일 22쌍의 동일평가자/전체평가자 민감도를 구분하라.\n조건부 구간은 운영단위 CR1·t(G-1)이며 추정 PS·고정 매칭·완전관측 표본에 조건부다.\nPS 추정과 매칭 선택의 모든 불확실성을 반영하지 않는다고 밝혀라.\n사전 비교의 비유의성은 평행추세의 증명이 아니며 전체 240명의 확정적 인과효과로 일반화하지 마라.\n\n주관식 SYN_COMMENT_00138과 SYN_COMMENT_00014를 원문과 대조하라.\ncomment_id·form_id·leader_id·wave_id·실제 참석 여부를 보존하라.\n00138의 지원 요구를 교육 참석자의 수강 피드백으로 바꾸지 마라.\n00014의 관찰 부족을 부정평가나 무효과로 단정하지 마라.\n선정 8건은 모두 EDU 맥락·참석 관련 3건/불참 관련 5건이며 전수 빈도·대표표본이 아니다.\n짧은 원문 근거, 구체적인 지원 제안 1개, 추가 확인자료 1개를 연결하라.\n확인하지 못한 값은 확인 필요로 남겨라.\n위 쓰기 허용 파일에 보고 초안을 실제로 저장하고 검토할 해석 1개를 보여라.\n내가 뒤이어 보내는 판단을 같은 파일에 반영하라. Git 커밋과 외부 전송은 수행하지 마라.\n앞 단계 결과 08_실습산출물/04_운영일지_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라.",
      "output": {
        "path": "08_실습산출물/05_평가보고_내결과.md",
        "templatePath": "05_평가/04_결과보고_작성양식.md",
        "starter": "# 05 평가보고 내 결과\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료: 전량 교육용 가상 자료 / 실제 기업의 교육효과가 아님\n- 평가 질문: 실제 참석 리더와 비교 가능한 불참 리더의 점수 변화는 얼마나 다른가?\n- 전체 / 참석 / 불참 / 수료의 관계: [ ]\n- 고정 매칭쌍 / 주 비교 완전쌍 / 분석 리더 수 / 운영단위 수: [ ]\n\n## 주 결과와 근거\n\n| 항목 | 확인한 값 | 파일·행 조건·열 |\n|---|---|---|\n| 참석자의 PRE3→POST2 변화 | [ ]점 | [ ] |\n| 불참자의 PRE3→POST2 변화 | [ ]점 | [ ] |\n| 두 변화의 차이 | [ ]점 | [ ] |\n| 조건부 95% 구간 | [ ]~[ ]점 | [ ] |\n| 매칭 후 잔여 불균형 | [ ] | [ ] |\n| 완전표본 균형·결측 | [ ] | [ ] |\n| 사전 변화·같은 표본 평가자 민감도 | [ ] | [ ] |\n\n## 주관식 원문과 지원 요구\n\n- comment_id / form_id / leader_id / wave_id / 참석 여부: [ ]\n- 짧은 원문 근거와 해석: [ ]\n- 반례·혼합 의견 또는 관찰 부족의 해석: [ ]\n- 선정된 8개 예시의 범위와 대표성 한계: [ ]\n\n## 판단과 다음 조치\n\n- 근거에 맞춘 보고 문장: [ ]\n- 잔여 불균형·결측·실제 참석 선택의 한계: [ ]\n- 조건부 구간에 포함되지 않는 불확실성: [ ]\n- 구체적인 업무 지원 1개 / 추가 확인할 자료 1개: [ ]\n- Codex 초안에서 고친 문장 / 수정 이유: [ ]\n"
      },
      "checks": [
        {
          "id": "evaluation-sample",
          "label": "참석90/불참150→매칭33쌍→완전26쌍·52명·19단위를 근거표로 확인했다."
        },
        {
          "id": "evaluation-points",
          "label": "3.98점과 조건부95%구간1.94~6.02점을 파일·행·열로 확인했다."
        },
        {
          "id": "evaluation-diagnostics",
          "label": "잔여 불균형·결측·사전 경로·평가자·조건부구간의 한계를 적었다."
        },
        {
          "id": "evaluation-qualitative",
          "label": "주관식2건의 원문ID·시점·참석 여부를 확인하고 선정8건을 전체 빈도로 일반화하지 않았다."
        },
        {
          "id": "evaluation-save",
          "label": "지원 제안과 추가 확인자료를 포함해05_평가보고_내결과.md를 저장했다."
        }
      ],
      "notes": [
        "이 45분 실습은 제공된 R 분석결과를 읽고 평가보고를 작성하는 과정이다. R은 필수가 아니며 기본 실습에서 통계를 재계산하지 않는다.",
        "수치 정본은 CSV이며 화면 설명은 소수 둘째 자리로 반올림한 값이다. 매칭 직후 균형과 결측 뒤 최종표본 균형은 별도로 확인한다.",
        "리더 240명, 리더×시점 1,200행, 평가자 폼 10,800개를 구분한다. 점수 빈칸을 0점으로 바꾸지 않는다.",
        "R 재현을 따로 원하는 경우는 Clone 후 단계별 실습 문서의 수업 밖 선택 절차를 사용한다. 미설치라면 결과표 읽기만으로 이 단계를 마칠 수 있다."
      ]
    },
    {
      "id": "finish",
      "number": "06",
      "title": "정리 · 현업 적용계획",
      "duration": "15분 · 결과 연결 5분 + 적용계획 7분 + 최종 확인 3분",
      "goal": "저장된 5개 결과의 인계 관계를 확인하고 내 업무에서 실행할 행동 하나를 적용계획 파일에 저장한다.",
      "context": "ADDIE의 각 단계에서 AI가 만든 초안과 사람이 확인한 판단을 돌아본다. 실제 특강 학습자는 자신의 HRD 업무를 고르고,가상 리더240명의 결과와 자신의 조직에 관한 사실을 구분한다.",
      "inputs": [
        {
          "label": "참고: 요구분석 예시",
          "path": "01_요구분석/06_요구분석_예시답안.md",
          "description": "근거·가정·추가 질문을 다시 확인할 때만 사용.",
          "role": "reference"
        },
        {
          "label": "참고: 기획안 예시",
          "path": "02_설계/07_한장기획안_예시답안.md",
          "description": "요구에서 목표·평가·개발로 연결되는지 확인.",
          "role": "reference"
        },
        {
          "label": "참고: 개발 점검 기준",
          "path": "03_개발/05_기능확인_체크리스트.md",
          "description": "자동 코드 검사와 브라우저 관찰의 차이를 확인.",
          "role": "reference"
        },
        {
          "label": "참고: 운영 점검 기준",
          "path": "04_운영/10_운영점검표.md",
          "description": "실제 수행·초안·미검증의 구분을 확인.",
          "role": "reference"
        },
        {
          "label": "참고: 결과보고 예시",
          "path": "05_평가/06_분석결과/12_한장결과보고_예시답안.md",
          "description": "최종표본·수치·한계와 다음 조치의 연결을 확인.",
          "role": "reference"
        }
      ],
      "actions": [
        {
          "title": "1. 결과 5개의 실제 존재와 본문을 확인한다",
          "body": "작업 위치: VS Code PowerShell, HRDLecture 저장소 루트. 없는 결과가 보이면 해당 단계에서 이어서 작성하거나 적용계획에 미완료로 표시한다. 빈 파일을 만들어 완료 처리하지 않는다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n\n    $hrdStageFiles = @(\n        '08_실습산출물/01_요구분석_내결과.md',\n        '08_실습산출물/02_과정기획_내결과.md',\n        '08_실습산출물/03_기능수정_내기록.md',\n        '08_실습산출물/04_운영일지_내결과.md',\n        '08_실습산출물/05_평가보고_내결과.md'\n    )\n    foreach ($hrdStageFile in $hrdStageFiles) {\n        if (-not (Test-Path -LiteralPath $hrdStageFile -PathType Leaf)) {\n            [pscustomobject]@{Path=$hrdStageFile; State='INCOMPLETE_MISSING'}\n            continue\n        }\n        $hrdSavedBody = Get-Content -LiteralPath $hrdStageFile -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdSavedBody)) {\n            [pscustomobject]@{Path=$hrdStageFile; State='INCOMPLETE_EMPTY'}\n            continue\n        }\n        [pscustomobject]@{Path=$hrdStageFile; State='READABLE_REVIEW_REQUIRED'}\n        $hrdSavedBody\n    }\n}"
            }
          ],
          "expected": "누락은 INCOMPLETE_MISSING, 빈 파일은 INCOMPLETE_EMPTY, 읽힌 본문은 READABLE_REVIEW_REQUIRED로 표시된다. 읽기 성공은 내용 완료 판정이 아니다. DRM 등 읽기 오류는 블록을 중단하므로 확인 전에는 해당 결과를 완료로 표시하지 않는다."
        },
        {
          "title": "2. Codex CLI를 연다",
          "body": "작업 위치: HRDLecture 폴더를 연 VS Code의 PowerShell 터미널. 현재 경로 끝이 HRDLecture인지 확인한 다음 실행한다. 00 준비에서 Codex 로그인까지 완료한 상태를 전제로 한다. Codex 입력창이 나타나면 다음 행동의 요청문을 그 대화 입력창에 붙여넣는다. 저장소 루트가 아니면 Codex를 시작하지 않는다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n\n    Get-Location\n    codex.cmd --sandbox workspace-write --ask-for-approval on-request\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: codex.cmd failed. Read the error before continuing.' }\n}"
            }
          ],
          "expected": "PowerShell의 PS ...> 대신 Codex 대화 입력창이 보인다. 로그인·설치 오류가 나면 00 준비의 실제 오류 해결 절차를 먼저 완료한다."
        },
        {
          "title": "3. 결과를 연결한 적용계획 초안을 저장한다",
          "body": "작업 위치: Codex 대화 입력창. 아래 요청을 붙여넣는다. 앞의 5개 결과는 읽기만 하고 적용계획 파일 하나를 작성한다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소에서 내가 작성한 결과 5개를 순서대로 검토하라.\n- 08_실습산출물/01_요구분석_내결과.md\n- 08_실습산출물/02_과정기획_내결과.md\n- 08_실습산출물/03_기능수정_내기록.md\n- 08_실습산출물/04_운영일지_내결과.md\n- 08_실습산출물/05_평가보고_내결과.md\n쓰기 허용 파일: 08_실습산출물/06_적용계획_내결과.md\n기존 적용계획이 있으면 먼저 읽고 내 판단을 보존하며 보완하라.\n없는 결과를 만들어 완료로 표시하지 말고 파일별 존재·직접실행·예시검토·미검증을 구분하라.\n이전 결과 파일은 수정하지 마라.\n\n요구분석의 요청 근거가 설계의 행동목표·과제·평가로 이어지는지,\n개발 완료기준이 실제 운영 관찰과 연결되는지,\n평가보고가 최종표본·점수단위·조건부구간·진단·원문 근거를 지키는지 확인하라.\n가상 과정 ID SYN_COURSE_AI_LEADER_2026_01의 리더 240명·12시간과\n실제 특강 학습자 6명·180분을 구분하라.\n가상 교육의 수치를 실제 조직의 교육효과로 옮기지 마라.\n\n내 업무 적용계획에는 아래 항목을 넣어라.\n업무·문제 / 필요한 입력과 사용 허용 범위 / Codex CLI에 맡길 일 /\n사람이 판단할 일 / 산출물 / 완료 기준 / 첫 실행일 / 점검 역할과 방법 /\n아직 확인할 조건과 수정 기준.\n업무 선택과 날짜·담당은 내가 이어서 보내겠다. 그 전에는 [확인 필요]로 남겨라.\n실제 개인정보를 요청하거나 추가하지 마라. 자동 검사·본인 체크·브라우저 관찰을 구분하라.\n위 쓰기 허용 파일에 검토표와 적용계획 초안을 실제로 저장하라.\nGit 커밋·외부 전송·메시지 발송·자동 일정 예약은 수행하지 마라."
            }
          ],
          "expected": "08_실습산출물/06_적용계획_내결과.md에 단계 간 인계 관계, 미완료·예시검토·미검증 범위와 적용계획 초안이 저장된다."
        },
        {
          "title": "4. 내가 실행할 업무 하나와 완료 기준을 정한다",
          "body": "작업 위치: 같은 Codex 대화 입력창. 대괄호를 자신의 업무 유형과 판단으로 바꾸어 보낸다. 실제 이름·연락처·고객정보 대신 익명 자료의 종류와 점검할 역할을 쓴다. 미정 날짜는 확인 필요로 남긴다.",
          "commands": [
            {
              "label": "Codex 대화에 붙여넣기 · PowerShell 명령 아님",
              "language": "text",
              "code": "적용할 업무: [내 업무 유형 한 가지]\n현재 문제와 첫 행동: [구체적인 내용]\n사용할 수 있는 입력자료: [익명화한 자료 종류와 사용 허용 범위]\nCodex CLI에 맡길 일: [초안 작성·분류·기능 수정 등 한 가지]\n내가 직접 확인할 것: [근거·수치·행동 또는 기능]\n남길 산출물과 완료 기준: [파일과 관찰 가능한 기준]\n첫 실행일: [직접 정한 날짜 또는 확인 필요]\n점검 역할과 방법: [개인 이름 대신 역할과 방법]\n위 판단을 08_실습산출물/06_적용계획_내결과.md에 반영하고 저장해 주세요.\n이것은 적용계획이며 해당 업무를 이미 수행했다고 쓰지 마세요.\n미완료 단계와 추가 확인할 조건을 그대로 남겨 주세요."
            }
          ],
          "expected": "선택 업무 1개에 입력·Codex 요청·사람 판단·산출물·완료 기준·첫 행동·점검 역할이 연결된다. 계획 작성과 실제 실행은 구분된다."
        },
        {
          "title": "5. Codex를 종료하고 PowerShell로 돌아온다",
          "body": "작업 위치: 현재 실행 중인 Codex 대화 입력창. 요청한 저장이 끝난 것을 확인하고 아래 명령을 입력한다. 명령 실행 중이면 완료를 기다린다.",
          "commands": [
            {
              "label": "Codex 대화의 종료 명령",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "VS Code 터미널에 PS ...\\HRDLecture> 프롬프트가 다시 보인다. 그때부터 다음 PowerShell 명령을 실행한다."
        },
        {
          "title": "6. 저장한 파일을 열고 변경 범위를 확인한다",
          "body": "작업 위치: Codex를 종료한 뒤 VS Code의 PowerShell 터미널, HRDLecture 저장소 루트. 결과 파일의 존재·비어 있지 않음·실제 읽기를 검사한 뒤 편집기를 연다. 없거나 비어 있거나 DRM 때문에 읽을 수 없으면 블록이 멈추므로 저장·권한 문제를 해결한다. 읽힌 본문에서 이 단계의 실제 판단과 미검증 범위를 확인하고, 수정한 내용은 Ctrl+S로 저장한다. 새 파일은 Git 추적 전이라 diff가 비어도 정상이다. status의 ??와 실제 본문을 함께 확인한다.",
          "commands": [
            {
              "label": "VS Code 터미널 · PowerShell · 저장소 루트",
              "language": "powershell",
              "code": "& {\n    $ErrorActionPreference = 'Stop'\n    if (-not (Test-Path -LiteralPath '00_시작하기.md' -PathType Leaf) -or -not (Test-Path -LiteralPath '.git')) {\n        throw 'STOP: Open the cloned HRDLecture repository root before continuing.'\n    }\n    function Assert-HrdFile([string]$hrdPathToCheck) {\n        if (-not (Test-Path -LiteralPath $hrdPathToCheck -PathType Leaf)) {\n            throw \"STOP: Required file is missing: $hrdPathToCheck\"\n        }\n        $hrdCheckedText = Get-Content -LiteralPath $hrdPathToCheck -Raw -Encoding UTF8 -ErrorAction Stop\n        if ([string]::IsNullOrWhiteSpace($hrdCheckedText)) {\n            throw \"STOP: Required file is empty: $hrdPathToCheck\"\n        }\n    }\n    Assert-HrdFile '08_실습산출물/06_적용계획_내결과.md'\n\n    Test-Path -LiteralPath \"08_실습산출물/06_적용계획_내결과.md\"\n    Get-Content -LiteralPath \"08_실습산출물/06_적용계획_내결과.md\" -Encoding UTF8 -ErrorAction Stop\n    code.cmd --reuse-window \"08_실습산출물/06_적용계획_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: code.cmd failed. Read the error before continuing.' }\n    git status --short --untracked-files=all\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff -- \"08_실습산출물/06_적용계획_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    git diff --cached -- \"08_실습산출물/06_적용계획_내결과.md\"\n    if ($LASTEXITCODE -ne 0) { throw 'STOP: git failed. Read the error before continuing.' }\n    Get-ChildItem -LiteralPath \"08_실습산출물\" -File | Select-Object Name,Length,LastWriteTime\n    if (Test-Path -LiteralPath '03_개발/02_기본화면_내수정.html' -PathType Leaf) {\n        Assert-HrdFile '03_개발/02_기본화면_내수정.html'\n        Write-Output 'CANDIDATE_PRESENT: Check whether the record says implemented or example-only.'\n    } elseif (Test-Path -LiteralPath '08_실습산출물/03_기능수정_내기록.md' -PathType Leaf) {\n        Assert-HrdFile '08_실습산출물/03_기능수정_내기록.md'\n        Write-Output 'NO_CANDIDATE: Confirm explicit example-only / not-implemented status in the development record.'\n        Get-Content -LiteralPath '08_실습산출물/03_기능수정_내기록.md' -Encoding UTF8 -ErrorAction Stop\n    } else {\n        Write-Output 'INCOMPLETE_DEVELOPMENT: Neither candidate nor development record exists. Keep this stage incomplete in the plan.'\n    }\n}"
            }
          ],
          "expected": "필수 결과 파일의 읽기 검사를 통과한 뒤 실제 본문이 보인다. 본문에 판단과 미검증 범위가 기록되어야 하며 파일이 있다는 사실만으로 완료 처리하지 않는다. 원본 변경이나 명령 오류가 발견되면 해결 전에는 다음 단계의 완료로 넘기지 않는다."
        }
      ],
      "prompt": "HRDLecture 저장소에서 내가 작성한 결과 5개를 순서대로 검토하라.\n- 08_실습산출물/01_요구분석_내결과.md\n- 08_실습산출물/02_과정기획_내결과.md\n- 08_실습산출물/03_기능수정_내기록.md\n- 08_실습산출물/04_운영일지_내결과.md\n- 08_실습산출물/05_평가보고_내결과.md\n쓰기 허용 파일: 08_실습산출물/06_적용계획_내결과.md\n기존 적용계획이 있으면 먼저 읽고 내 판단을 보존하며 보완하라.\n없는 결과를 만들어 완료로 표시하지 말고 파일별 존재·직접실행·예시검토·미검증을 구분하라.\n이전 결과 파일은 수정하지 마라.\n\n요구분석의 요청 근거가 설계의 행동목표·과제·평가로 이어지는지,\n개발 완료기준이 실제 운영 관찰과 연결되는지,\n평가보고가 최종표본·점수단위·조건부구간·진단·원문 근거를 지키는지 확인하라.\n가상 과정 ID SYN_COURSE_AI_LEADER_2026_01의 리더 240명·12시간과\n실제 특강 학습자 6명·180분을 구분하라.\n가상 교육의 수치를 실제 조직의 교육효과로 옮기지 마라.\n\n내 업무 적용계획에는 아래 항목을 넣어라.\n업무·문제 / 필요한 입력과 사용 허용 범위 / Codex CLI에 맡길 일 /\n사람이 판단할 일 / 산출물 / 완료 기준 / 첫 실행일 / 점검 역할과 방법 /\n아직 확인할 조건과 수정 기준.\n업무 선택과 날짜·담당은 내가 이어서 보내겠다. 그 전에는 [확인 필요]로 남겨라.\n실제 개인정보를 요청하거나 추가하지 마라. 자동 검사·본인 체크·브라우저 관찰을 구분하라.\n위 쓰기 허용 파일에 검토표와 적용계획 초안을 실제로 저장하라.\nGit 커밋·외부 전송·메시지 발송·자동 일정 예약은 수행하지 마라.",
      "output": {
        "path": "08_실습산출물/06_적용계획_내결과.md",
        "templatePath": "",
        "starter": "# 06 적용계획 내 결과\n\n- 정리 날짜: [ ]\n- 실습 사례: SYN_COURSE_AI_LEADER_2026_01 / 전량 가상\n\n## 다섯 산출물 인계\n\n| 단계 | 내 파일 | 확인한 근거 | 보완할 점 |\n|---|---|---|---|\n| 요구분석 | 01_요구분석_내결과.md | [ ] | [ ] |\n| 설계 | 02_과정기획_내결과.md | [ ] | [ ] |\n| 개발 | 03_기능수정_내기록.md | [ ] | [ ] |\n| 운영 | 04_운영일지_내결과.md | [ ] | [ ] |\n| 평가 | 05_평가보고_내결과.md | [ ] | [ ] |\n\n## 현업에서 시도할 한 가지\n\n- 선택한 업무·문제: [실제 개인정보 없이 업무 유형만]\n- 필요한 입력자료와 사용 허용 범위: [ ]\n- Codex CLI에 요청할 일: [ ]\n- 사람이 검토·판단할 일: [ ]\n- 남길 산출물과 완료 기준: [ ]\n- 첫 실행일 / 점검할 역할 / 확인 방법: [ ]\n- 아직 확인할 조건과 중단·수정 기준: [ ]\n\n## 완료 상태\n\n- 실제로 수행한 단계: [ ]\n- 예시 검토로 대신한 단계와 범위: [ ]\n- 자동 코드 검사 증거: [실행 명령·결과 / 미실행]\n- 실제 브라우저 관찰: [ ]\n- 미검증·남은 질문: [ ]\n- 내 파일을 08_실습산출물에 저장했는지: [ ]\n"
      },
      "checks": [
        {
          "id": "finish-chain",
          "label": "다섯 결과의 인계 관계와 미완료·예시검토 범위를 확인했다."
        },
        {
          "id": "finish-next",
          "label": "업무1개의 입력·AI 요청·사람 판단·산출물·완료기준·첫 행동을 적었다."
        },
        {
          "id": "finish-files",
          "label": "작성한 결과의 본문과 구현 사본 또는 예시검토·미구현 기록을 확인하고 적용계획을 파일로 저장했다."
        },
        {
          "id": "finish-evidence",
          "label": "본인 체크·코드 검사·브라우저 관찰·미검증을 분리해 남겼다."
        }
      ],
      "notes": [
        "최종 확인은 작성한 결과의 실제 본문과 수행 경로를 기준으로 한다. 구현한 경우 내수정 HTML을 확인하고, 완성 화면만 본 경우 예시검토·내수정 미구현을 기록한다. 파일이 없는 단계는 미완료로 남기며 빈 파일을 만들어 맞추지 않는다.",
        "가이드의 완료 체크는 학습자의 진행 기록이다. 자동 채점·파일 제출·외부 게시가 이루어진 것으로 해석하지 않는다.",
        "재개할 때는 같은 HRDLecture 폴더를 VS Code로 열고 08 결과의 마지막 작성 내용을 먼저 읽는다. 개인 결과의 로컬 Git 커밋은 문서의 선택 절차다."
      ]
    }
  ]
};
