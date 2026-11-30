window.HRD_GUIDE = {
  "version": 1,
  "title": "HRD AI 실습실",
  "subtitle": "지금 사용할 화면 → 한 가지 행동 → 결과 읽기 → 막혔을 때 돌아가기",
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
      "context": "Windows 11 x64와 회사 설치 지원 기준을 사용합니다. 이미 설치된 도구는 버전을 확인해 해당 설치를 건너뛰세요. 실제 참가 PC의 설치·SSO·Codex 권한·DRM/DLP는 각 PC에서 확인합니다. 재현 화면과 공식 문서 이미지는 출처와 범위를 표시했습니다. 실제 특강은 HRD 담당자 6명·180분(도입 10분·휴식 10분 포함), 가상 교육은 리더 240명·12시간입니다.",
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
          "id": "setup-start-menu",
          "legacyIndex": 0,
          "title": "Windows 시작 메뉴를 엽니다",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Windows 바탕화면이 보입니다.",
          "body": "키보드의 Windows 키를 한 번 누르세요.",
          "expected": "시작 메뉴와 검색할 수 있는 영역이 나타납니다.",
          "why": "명령 입력 창을 찾습니다.",
          "commands": [],
          "group": "PowerShell 시작",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-search-powershell",
          "legacyIndex": 0,
          "title": "Windows PowerShell을 검색합니다",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "시작 메뉴가 열려 있습니다.",
          "body": "Windows PowerShell이라고 입력하세요.",
          "expected": "검색 결과에 Windows PowerShell 앱이 보입니다. ISE나 PowerShell 7과 이름을 구분하세요.",
          "why": "이 수업은 Windows PowerShell 5.1을 기준으로 합니다.",
          "commands": [],
          "group": "PowerShell 시작",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-open-powershell",
          "legacyIndex": 0,
          "title": "Windows PowerShell을 엽니다",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Windows PowerShell 검색 결과가 선택되어 있습니다.",
          "body": "검색 결과의 열기를 클릭하세요.",
          "expected": "PS …>가 있는 일반 권한 창이 열립니다.",
          "why": "명령을 입력할 장소를 직접 확인합니다.",
          "commands": [],
          "group": "PowerShell 시작",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "visual": {
            "path": "12_설명용이미지/01_PowerShell_실행.png",
            "alt": "Windows 11 설명용 재현 화면: 시작 버튼(1), Windows PowerShell 검색창(2), 열기 버튼(3).",
            "caption": "설명용 재현 화면 · AI 생성 이미지로 실제 Windows 캡처가 아닙니다. Windows 버전과 회사 설정에 따라 화면이 다를 수 있습니다.",
            "steps": [],
            "next": "이 카드에서는 검색한 Windows PowerShell을 여는 행동만 합니다. 다음 카드에서 버전을 확인합니다."
          }
        },
        {
          "id": "setup-powershell-version",
          "legacyIndex": 0,
          "title": "PowerShell 버전을 읽습니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "명령을 실행하고 Major와 Minor 열을 읽으세요.",
          "expected": "Major 5, Minor 1이면 다음으로 갑니다.",
          "why": "같은 이름의 다른 셸과 구분합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "$PSVersionTable.PSVersion"
            }
          ],
          "group": "PowerShell 시작",
          "recovery": [
            {
              "symptom": "5.1이 아닙니다.",
              "instruction": "Windows PowerShell 앱을 일반 권한으로 다시 여세요.",
              "target": "setup-search-powershell"
            }
          ],
          "outputExample": "출력 모양 예시\nMajor  Minor\n5      1",
          "terminal": "standalone"
        },
        {
          "id": "setup-system-about",
          "legacyIndex": 0,
          "title": "PC 정보 화면을 엽니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "Windows 설정의 정보 화면이 열립니다.",
          "why": "참가 PC의 운영체제와 프로세서를 확인합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "Start-Process \"ms-settings:about\""
            }
          ],
          "group": "PC 조건 확인",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-system-check",
          "legacyIndex": 0,
          "title": "Windows 11과 x64를 확인합니다",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "설정 → 시스템 → 정보가 열려 있습니다.",
          "body": "Windows 사양과 시스템 종류를 읽으세요.",
          "expected": "Windows 11, 64비트 운영 체제, x64 기반 프로세서를 확인합니다.",
          "why": "뒤의 x64 설치 파일을 사용할 수 있는 PC인지 판단합니다.",
          "commands": [],
          "group": "PC 조건 확인",
          "recovery": [
            {
              "symptom": "Windows 10·ARM64·32비트 환경입니다.",
              "instruction": "설치를 진행하지 말고 담당자에게 환경별 안내를 요청하세요."
            },
            {
              "symptom": "설치 권한이나 Codex 사용 가능 여부를 모르겠습니다.",
              "instruction": "회사 설치 지원 담당자에게 확인하세요. 이 화면만으로 설치·SSO·DRM/DLP가 확인되지는 않습니다."
            }
          ]
        },
        {
          "id": "setup-winget-version",
          "legacyIndex": 0,
          "title": "WinGet 실행 여부를 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "PowerShell로 돌아와 아래 명령을 실행하세요.",
          "expected": "v로 시작하는 WinGet 버전이 표시됩니다.",
          "why": "뒤의 환경 점검에 필요한 도구를 확인합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "winget --version"
            }
          ],
          "group": "PC 조건 확인",
          "recovery": [
            {
              "symptom": "winget 명령을 찾을 수 없습니다.",
              "instruction": "회사 설치 지원 담당자에게 WinGet 준비를 요청하세요. 실행 정책을 임의로 변경하지 않습니다."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-python-check",
          "legacyIndex": 1,
          "title": "Python이 이미 있는지 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "아래 명령으로 Python 3.11 버전을 확인하세요.",
          "expected": "Python 3.11.9이면 설치를 건너뛰고 Node.js 확인으로 갑니다. 설치가 없으면 다음 카드로 갑니다.",
          "why": "기존 설치를 덮어쓰거나 자동으로 낮추지 않습니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "py -3.11 --version"
            }
          ],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "Python 3.11.9가 이미 나옵니다.",
              "instruction": "Node.js 확인으로 이동하세요.",
              "target": "setup-node-check"
            },
            {
              "symptom": "다른 3.11 패치가 나옵니다.",
              "instruction": "기존 설치를 보존하고 담당자와 수업 버전 사용 방법을 확인하세요."
            },
            {
              "symptom": "py 또는 Python 3.11을 찾을 수 없습니다.",
              "instruction": "기존 설치가 없다면 다음의 공식 설치 파일을 내려받으세요."
            }
          ],
          "outputExample": "수업 기준 출력\nPython 3.11.9",
          "terminal": "standalone"
        },
        {
          "id": "setup-python-download",
          "legacyIndex": 1,
          "title": "Python 3.11.9 파일을 내려받습니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "Python을 설치해야 하는 상태입니다.",
          "body": "공식 x64 설치 파일 링크를 클릭하세요.",
          "expected": "python-3.11.9-amd64.exe의 다운로드가 완료됩니다.",
          "why": "상단의 최신 설치 관리자 대신 지정 버전 파일을 선택합니다.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "버전 페이지에서 다른 설치 관리자가 보입니다.",
              "instruction": "Files 표의 Windows installer (64-bit)를 선택하세요. 파일 이름과 버전을 확인합니다."
            }
          ],
          "links": [
            {
              "label": "Python 3.11.9 x64 설치 파일",
              "url": "https://www.python.org/ftp/python/3.11.9/python-3.11.9-amd64.exe"
            },
            {
              "label": "버전 페이지의 Files 확인",
              "url": "https://www.python.org/downloads/release/python-3119/"
            }
          ]
        },
        {
          "id": "setup-python-download-list",
          "legacyIndex": 1,
          "title": "내려받은 Python 파일을 찾습니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "설치 파일을 내려받았습니다.",
          "body": "Ctrl+J를 눌러 다운로드 목록을 여세요.",
          "expected": "python-3.11.9-amd64.exe가 보입니다.",
          "why": "파일을 저장한 위치를 확인합니다.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-python-open",
          "legacyIndex": 1,
          "title": "Python 설치 파일을 실행합니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "다운로드 목록에 정확한 파일이 보입니다.",
          "body": "python-3.11.9-amd64.exe의 열기를 클릭하세요.",
          "expected": "Python 3.11.9 설치 화면이 나타납니다.",
          "why": "다운로드와 설치 실행을 구분합니다.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-python-path",
          "legacyIndex": 1,
          "title": "Python PATH 옵션을 선택합니다",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Python 설치의 첫 화면입니다.",
          "body": "Add python.exe to PATH 항목을 선택하세요. py 런처는 회사의 사용자 설치 기준을 따릅니다.",
          "expected": "PATH 옵션에 체크가 표시됩니다.",
          "why": "터미널에서 실행 파일을 찾을 경로를 준비합니다.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-python-install",
          "legacyIndex": 1,
          "title": "Python 설치를 시작합니다",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "설치 옵션을 확인했습니다.",
          "body": "Install Now를 클릭하세요.",
          "expected": "설치 진행 뒤 Setup was successful이 나타납니다.",
          "why": "완료 문구를 직접 확인합니다.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "Modify 또는 Repair만 보입니다.",
              "instruction": "현재 설치를 변경하지 말고 버전부터 확인하세요.",
              "target": "setup-python-check"
            },
            {
              "symptom": "설치 실패나 권한 요청에서 멈춥니다.",
              "instruction": "오류를 보존하고 회사 설치 지원 담당자와 해결하세요."
            }
          ]
        },
        {
          "id": "setup-python-finish",
          "legacyIndex": 1,
          "title": "Python 완료 창을 닫습니다",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Setup was successful이 보입니다.",
          "body": "Close를 클릭하세요.",
          "expected": "설치 창이 닫힙니다. 실제 버전은 새 PowerShell에서 다시 확인합니다.",
          "why": "설치 프로그램 완료와 실제 실행을 따로 확인합니다.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-node-check",
          "legacyIndex": 2,
          "title": "Node.js가 이미 있는지 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "v26.13.1이면 Git 확인으로 갑니다. 설치가 없으면 다음 카드로 갑니다.",
          "why": "Codex와 개발 검사에 필요한 실행 환경을 준비합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "node --version"
            }
          ],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "v26.13.1이 이미 나옵니다.",
              "instruction": "Git 확인으로 이동하세요.",
              "target": "setup-git-check"
            },
            {
              "symptom": "다른 버전이 나옵니다.",
              "instruction": "기존 업무 환경을 보존하고 담당자와 수업 버전 적용 방법을 확인하세요."
            },
            {
              "symptom": "명령을 찾을 수 없습니다.",
              "instruction": "설치가 없다면 다음 카드로 진행하세요. 설치 직후라면 새 PowerShell에서 확인합니다."
            }
          ],
          "outputExample": "수업 기준 출력\nv26.13.1",
          "terminal": "standalone"
        },
        {
          "id": "setup-node-download",
          "legacyIndex": 2,
          "title": "Node.js 설치 파일을 내려받습니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "Node.js 설치가 필요한 상태입니다.",
          "body": "공식 x64 MSI 링크를 클릭하세요.",
          "expected": "node-v26.13.1-x64.msi 다운로드가 완료됩니다.",
          "why": "정확한 버전과 CPU 종류에 맞는 파일을 사용합니다.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "links": [
            {
              "label": "Node.js 26.13.1 x64 MSI",
              "url": "https://nodejs.org/dist/v26.13.1/node-v26.13.1-x64.msi"
            },
            {
              "label": "공식 릴리스",
              "url": "https://nodejs.org/en/blog/release/v26.13.1"
            }
          ]
        },
        {
          "id": "setup-node-open",
          "legacyIndex": 2,
          "title": "Node.js 설치 파일을 실행합니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "다운로드가 완료됐습니다.",
          "body": "Ctrl+J의 다운로드 목록에서 node-v26.13.1-x64.msi를 여세요.",
          "expected": "Node.js Setup 시작 화면이 나타납니다.",
          "why": "공식 파일 이름을 확인하고 실행합니다.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-node-welcome",
          "legacyIndex": 2,
          "title": "Node.js: 시작 화면",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Node.js Setup이 보입니다.",
          "body": "Next를 클릭하세요.",
          "expected": "사용권 안내 화면이 보입니다.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행합니다.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-node-license",
          "legacyIndex": 2,
          "title": "Node.js: 사용권 안내",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "End-User License Agreement이 보입니다.",
          "body": "내용을 확인하고 회사에서 허용한 설치라면 동의 항목을 선택한 뒤 Next로 이동하세요.",
          "expected": "설치 위치 화면이 보입니다.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행합니다.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-node-folder",
          "legacyIndex": 2,
          "title": "Node.js: 설치 위치",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Destination Folder이 보입니다.",
          "body": "회사 지정 경로 또는 기본 경로를 확인하고 Next를 클릭하세요.",
          "expected": "구성 요소 화면이 보입니다.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행합니다.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-node-components",
          "legacyIndex": 2,
          "title": "Node.js: 구성 요소",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Custom Setup이 보입니다.",
          "body": "Node.js runtime, npm, PATH를 포함한 기본 구성을 유지하고 Next를 클릭하세요.",
          "expected": "추가 도구 또는 설치 준비 화면이 보입니다.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행합니다.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-node-extra-tools",
          "legacyIndex": 2,
          "title": "Node.js: 추가 빌드 도구",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Tools for Native Modules이 보입니다.",
          "body": "추가 도구 자동 설치를 선택하지 않고 Next를 클릭하세요. 이 화면이 없으면 다음 카드로 갑니다.",
          "expected": "설치 준비 화면이 보입니다.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행합니다.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-node-install",
          "legacyIndex": 2,
          "title": "Node.js: 설치 시작",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Ready to install이 보입니다.",
          "body": "Install을 클릭하세요. 관리자 승인이 필요하면 회사 절차를 따릅니다.",
          "expected": "설치 진행 뒤 완료 화면이 보입니다.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행합니다.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-node-finish",
          "legacyIndex": 2,
          "title": "Node.js: 설치 완료",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Completed the Node.js Setup Wizard이 보입니다.",
          "body": "Finish를 클릭하세요.",
          "expected": "설치 창이 닫히고 바탕화면이 보입니다.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행합니다.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-git-check",
          "legacyIndex": 3,
          "title": "Git이 이미 있는지 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "git version으로 시작하는 결과가 보이면 회사 승인 버전인지 확인하고 VS Code 확인으로 갑니다.",
          "why": "공개 원본을 내 PC로 복제할 도구를 준비합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "git --version"
            }
          ],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "Git 버전이 이미 보입니다.",
              "instruction": "VS Code 확인으로 이동하세요.",
              "target": "setup-vscode-check"
            },
            {
              "symptom": "git 명령을 찾을 수 없습니다.",
              "instruction": "설치가 없다면 다음 카드로 진행하세요. 설치 직후라면 새 PowerShell에서 확인합니다."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-git-download",
          "legacyIndex": 3,
          "title": "Git for Windows를 내려받습니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "Git 설치가 필요한 상태입니다.",
          "body": "공식 페이지에서 Windows x64 설치 파일을 선택하세요.",
          "expected": "Git-버전-64-bit.exe 다운로드가 완료됩니다. 실제 버전은 회사 승인 기준을 따릅니다.",
          "why": "파일 이름과 설치 대상을 확인합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "links": [
            {
              "label": "Git for Windows 공식 설치",
              "url": "https://git-scm.com/install/windows"
            }
          ]
        },
        {
          "id": "setup-git-open",
          "legacyIndex": 3,
          "title": "Git 설치 파일을 실행합니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "Git 파일 다운로드가 완료됐습니다.",
          "body": "다운로드 목록에서 받은 Git 설치 파일을 여세요.",
          "expected": "Git Setup과 사용권 안내가 나타납니다.",
          "why": "설치 화면의 제목을 보고 현재 위치를 확인합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-git-license",
          "legacyIndex": 3,
          "title": "Git: 사용권 안내",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Information 또는 GNU General Public License이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "안내를 확인하고 Next를 클릭하세요.",
          "expected": "설치 위치 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-folder",
          "legacyIndex": 3,
          "title": "Git: 설치 위치",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Destination Location이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "회사 지정 경로 또는 기본 경로를 확인하고 Next를 클릭하세요.",
          "expected": "구성 요소 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-components",
          "legacyIndex": 3,
          "title": "Git: 구성 요소",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Components이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "회사 지정 구성 또는 기본 선택을 유지하고 Next를 클릭하세요.",
          "expected": "시작 메뉴 폴더 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-start-menu",
          "legacyIndex": 3,
          "title": "Git: 시작 메뉴 폴더",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Start Menu Folder이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "기본 이름을 유지하고 Next를 클릭하세요.",
          "expected": "Git 기본 편집기 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-editor",
          "legacyIndex": 3,
          "title": "Git: 기본 편집기",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Choosing the default editor used by Git이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "회사 지정 편집기 또는 기본값을 유지하고 Next를 클릭하세요. 이번 실습에서 Git이 별도 편집기를 여는 명령은 사용하지 않습니다.",
          "expected": "초기 브랜치 이름 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-initial-branch",
          "legacyIndex": 3,
          "title": "Git: 초기 브랜치 이름",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Adjusting the name of the initial branch이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "기본 선택을 유지하고 Next를 클릭하세요. 이 실습은 기존 저장소를 Clone합니다.",
          "expected": "PATH 환경 선택 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-path",
          "legacyIndex": 3,
          "title": "Git: PowerShell에서 Git 실행",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Adjusting your PATH environment이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "Git from the command line and also from 3rd-party software를 선택하고 Next로 이동하세요.",
          "expected": "SSH 실행 파일 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-ssh",
          "legacyIndex": 3,
          "title": "Git: SSH 실행 파일",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Choosing the SSH executable이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "기본 선택을 유지하고 Next를 클릭하세요. 실습 Clone 주소는 HTTPS입니다.",
          "expected": "HTTPS 설정 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-https",
          "legacyIndex": 3,
          "title": "Git: HTTPS 설정",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Choosing HTTPS transport backend이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "회사 지정 인증서 설정을 따르고 Next를 클릭하세요. 지정이 없으면 기본값을 유지합니다.",
          "expected": "줄바꿈 처리 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-line-endings",
          "legacyIndex": 3,
          "title": "Git: 줄바꿈 처리",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Configuring the line ending conversions이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "기본 선택을 유지하고 Next를 클릭하세요.",
          "expected": "Git Bash 터미널 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-terminal",
          "legacyIndex": 3,
          "title": "Git: Git Bash 터미널",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Configuring the terminal emulator이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "기본 선택을 유지하고 Next를 클릭하세요. 수업은 Windows PowerShell에서 진행합니다.",
          "expected": "git pull 동작 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-pull",
          "legacyIndex": 3,
          "title": "Git: git pull 동작",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Choose the default behavior of git pull이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "기본 선택을 유지하고 Next를 클릭하세요.",
          "expected": "자격 증명 도우미 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-credentials",
          "legacyIndex": 3,
          "title": "Git: 자격 증명 도우미",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Choose a credential helper이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "회사 지정 설정 또는 기본값을 유지하고 Next를 클릭하세요. 공개 자료 Clone에는 로그인이 필요하지 않습니다.",
          "expected": "추가 옵션 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-extra",
          "legacyIndex": 3,
          "title": "Git: 추가 옵션",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Configuring extra options이 보입니다. 설치 버전에 따라 일부 화면은 생략될 수 있습니다.",
          "body": "기본 선택을 유지하고 Install을 클릭하세요. 추가 화면이 나오면 회사 지정값을 확인합니다.",
          "expected": "설치 진행 및 완료 화면이 나타납니다. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동하세요.",
          "why": "현재 선택을 확인하고 한 화면씩 진행합니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없습니다.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행하세요. 회사에서 설치를 제공했다면 버전만 확인합니다."
            }
          ]
        },
        {
          "id": "setup-git-finish",
          "legacyIndex": 3,
          "title": "Git 설치를 마칩니다",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Completing the Git Setup Wizard가 보입니다.",
          "body": "Launch Git Bash와 릴리스 노트 열기를 해제한 뒤 Finish를 클릭하세요.",
          "expected": "설치 창이 닫힙니다.",
          "why": "정해진 PowerShell 입력 장소로 돌아갑니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-check",
          "legacyIndex": 4,
          "title": "VS Code가 이미 있는지 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "버전·커밋·아키텍처가 나오면 설치를 건너뛰고 새 PowerShell을 준비합니다.",
          "why": "VS Code 명령이 실제 실행되는지 확인합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "code.cmd --version"
            }
          ],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "버전 정보가 이미 보입니다.",
              "instruction": "새 PowerShell을 준비하세요.",
              "target": "setup-new-powershell"
            },
            {
              "symptom": "명령을 찾을 수 없습니다.",
              "instruction": "설치가 없다면 다음 카드로 진행하세요. 설치돼 있다면 새 PowerShell에서 확인합니다."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-vscode-download",
          "legacyIndex": 4,
          "title": "VS Code 설치 파일을 내려받습니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "VS Code 설치가 필요한 상태입니다.",
          "body": "공식 다운로드 페이지에서 Windows의 User Installer x64를 선택하세요.",
          "expected": "VSCodeUserSetup-x64-버전.exe 다운로드가 완료됩니다. 회사가 System Installer를 지정하면 그 안내를 따릅니다.",
          "why": "Windows x64 안정 버전의 사용자 설치를 준비합니다.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "links": [
            {
              "label": "VS Code 공식 다운로드",
              "url": "https://code.visualstudio.com/download"
            },
            {
              "label": "Windows 설치 안내",
              "url": "https://code.visualstudio.com/docs/setup/windows"
            }
          ]
        },
        {
          "id": "setup-vscode-open",
          "legacyIndex": 4,
          "title": "VS Code 설치 파일을 실행합니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "다운로드 목록에 받은 VS Code 파일이 있습니다.",
          "body": "해당 파일의 열기를 클릭하세요.",
          "expected": "Visual Studio Code Setup이 나타납니다.",
          "why": "프로그램 이름과 설치 범위를 확인합니다.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-license",
          "legacyIndex": 4,
          "title": "VS Code: 사용권 안내",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "License Agreement입니다.",
          "body": "내용을 확인하고 동의할 수 있으면 I accept the agreement를 선택한 뒤 Next로 이동하세요.",
          "expected": "설치 위치 화면을 확인합니다.",
          "why": "현재 화면의 선택을 확인하고 진행합니다.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-folder",
          "legacyIndex": 4,
          "title": "VS Code: 설치 위치",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Destination Location입니다.",
          "body": "회사 지정 경로 또는 기본 경로를 확인하고 Next를 클릭하세요.",
          "expected": "시작 메뉴 폴더 화면을 확인합니다.",
          "why": "현재 화면의 선택을 확인하고 진행합니다.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-start-menu",
          "legacyIndex": 4,
          "title": "VS Code: 시작 메뉴 이름",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Start Menu Folder입니다.",
          "body": "기본 이름을 유지하고 Next를 클릭하세요.",
          "expected": "추가 작업 또는 CLI 선택 화면을 확인합니다.",
          "why": "현재 화면의 선택을 확인하고 진행합니다.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-copilot-cli",
          "legacyIndex": 4,
          "title": "VS Code: 추가 CLI 선택",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Copilot CLI 선택 화면이 있는 경우입니다.",
          "body": "Don’t add the copilot command를 선택하고 다음으로 이동하세요. 해당 화면이 없으면 다음 카드로 갑니다.",
          "expected": "추가 작업 또는 설치 준비 화면을 확인합니다.",
          "why": "이번 실습의 AI 도구인 Codex는 뒤에서 별도로 설치합니다.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-path",
          "legacyIndex": 4,
          "title": "VS Code: PATH 옵션",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Additional Tasks입니다.",
          "body": "Add to PATH가 선택되어 있는지 확인하고 Next를 클릭하세요.",
          "expected": "Ready to Install 화면을 확인합니다.",
          "why": "현재 화면의 선택을 확인하고 진행합니다.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-install",
          "legacyIndex": 4,
          "title": "VS Code: 설치 시작",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Ready to Install입니다.",
          "body": "Install을 클릭하세요.",
          "expected": "설치 진행 뒤 완료 화면을 확인합니다.",
          "why": "현재 화면의 선택을 확인하고 진행합니다.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-finish",
          "legacyIndex": 4,
          "title": "VS Code: 설치 완료",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Completing the Visual Studio Code Setup Wizard입니다.",
          "body": "Finish를 클릭하세요. VS Code가 열리면 시작 화면으로 두세요.",
          "expected": "설치 창이 닫힘을 확인합니다.",
          "why": "현재 화면의 선택을 확인하고 진행합니다.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-new-powershell",
          "legacyIndex": 5,
          "title": "새 PowerShell 창을 엽니다",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "도구 설치를 마쳤습니다.",
          "body": "이전 PowerShell을 닫고 Windows 검색에서 Windows PowerShell을 다시 여세요.",
          "expected": "새 PS …>가 보입니다. 열려 있던 VS Code도 저장할 내용이 없다면 닫아 새 경로를 반영합니다.",
          "why": "설치 전부터 열려 있던 창에는 새 실행 경로가 반영되지 않을 수 있습니다.",
          "commands": [],
          "group": "설치 결과 확인",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-verify-python",
          "legacyIndex": 5,
          "title": "Python 정확한 버전을 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "명령을 실행하고 출력과 수업 기준을 비교하세요.",
          "expected": "Python 3.11.9이 보여야 합니다. 오류나 다른 고정 버전이면 해결한 뒤 진행하세요.",
          "why": "설치 결과를 실제 프로그램 실행으로 확인합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "py -3.11 --version"
            }
          ],
          "group": "설치 결과 확인",
          "recovery": [
            {
              "symptom": "명령을 찾지 못하거나 기준과 다릅니다.",
              "instruction": "새 창인지 확인하고 해당 도구의 설치 확인으로 돌아가세요.",
              "target": "setup-python-check"
            }
          ],
          "outputExample": "확인할 출력: Python 3.11.9",
          "terminal": "standalone"
        },
        {
          "id": "setup-verify-node",
          "legacyIndex": 5,
          "title": "Node.js 버전을 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "명령을 실행하고 출력과 수업 기준을 비교하세요.",
          "expected": "v26.13.1이 보여야 합니다. 오류나 다른 고정 버전이면 해결한 뒤 진행하세요.",
          "why": "설치 결과를 실제 프로그램 실행으로 확인합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "node --version"
            }
          ],
          "group": "설치 결과 확인",
          "recovery": [
            {
              "symptom": "명령을 찾지 못하거나 기준과 다릅니다.",
              "instruction": "새 창인지 확인하고 해당 도구의 설치 확인으로 돌아가세요.",
              "target": "setup-node-check"
            }
          ],
          "outputExample": "확인할 출력: v26.13.1",
          "terminal": "standalone"
        },
        {
          "id": "setup-verify-npm",
          "legacyIndex": 5,
          "title": "npm 실행을 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "명령을 실행하고 출력과 수업 기준을 비교하세요.",
          "expected": "npm의 숫자 버전이 보여야 합니다. 오류나 다른 고정 버전이면 해결한 뒤 진행하세요.",
          "why": "설치 결과를 실제 프로그램 실행으로 확인합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "npm.cmd --version"
            }
          ],
          "group": "설치 결과 확인",
          "recovery": [
            {
              "symptom": "명령을 찾지 못하거나 기준과 다릅니다.",
              "instruction": "새 창인지 확인하고 해당 도구의 설치 확인으로 돌아가세요.",
              "target": "setup-node-check"
            }
          ],
          "outputExample": "확인할 출력: npm의 숫자 버전",
          "terminal": "standalone"
        },
        {
          "id": "setup-verify-git",
          "legacyIndex": 5,
          "title": "Git 실행을 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "명령을 실행하고 출력과 수업 기준을 비교하세요.",
          "expected": "git version으로 시작하는 버전이 보여야 합니다. 오류나 다른 고정 버전이면 해결한 뒤 진행하세요.",
          "why": "설치 결과를 실제 프로그램 실행으로 확인합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "git --version"
            }
          ],
          "group": "설치 결과 확인",
          "recovery": [
            {
              "symptom": "명령을 찾지 못하거나 기준과 다릅니다.",
              "instruction": "새 창인지 확인하고 해당 도구의 설치 확인으로 돌아가세요.",
              "target": "setup-git-check"
            }
          ],
          "outputExample": "확인할 출력: git version으로 시작하는 버전",
          "terminal": "standalone"
        },
        {
          "id": "setup-verify-code",
          "legacyIndex": 5,
          "title": "VS Code 실행을 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "명령을 실행하고 출력과 수업 기준을 비교하세요.",
          "expected": "버전·커밋·아키텍처이 보여야 합니다. 오류나 다른 고정 버전이면 해결한 뒤 진행하세요.",
          "why": "설치 결과를 실제 프로그램 실행으로 확인합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "code.cmd --version"
            }
          ],
          "group": "설치 결과 확인",
          "recovery": [
            {
              "symptom": "명령을 찾지 못하거나 기준과 다릅니다.",
              "instruction": "새 창인지 확인하고 해당 도구의 설치 확인으로 돌아가세요.",
              "target": "setup-vscode-check"
            }
          ],
          "outputExample": "확인할 출력: 버전·커밋·아키텍처",
          "terminal": "standalone"
        },
        {
          "id": "setup-codex-check",
          "legacyIndex": 6,
          "title": "기존 Codex 버전을 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "codex-cli 0.166.0이면 로그인으로 이동합니다. 없으면 다음 카드에서 설치합니다.",
          "why": "기존 Codex 설치를 임의로 바꾸지 않습니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "codex.cmd --version"
            }
          ],
          "group": "Codex 설치와 로그인",
          "recovery": [
            {
              "symptom": "codex-cli 0.166.0이 보입니다.",
              "instruction": "로그인으로 이동하세요.",
              "target": "setup-codex-login"
            },
            {
              "symptom": "다른 버전이 보입니다.",
              "instruction": "현재 설치를 보존하고 담당자와 수업 버전 적용을 확인하세요."
            },
            {
              "symptom": "명령을 찾지 못합니다.",
              "instruction": "기존 설치가 없다면 다음 카드로 진행하세요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-codex-install",
          "legacyIndex": 6,
          "title": "Codex CLI를 설치합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "Node.js와 npm 실행을 확인했고 Codex 신규 설치가 필요합니다.",
          "body": "회사에서 승인한 설치 환경에서 아래 명령을 실행하세요.",
          "expected": "설치가 끝나고 PS …>로 돌아옵니다. 오류가 있으면 해결한 뒤 진행하세요.",
          "why": "npm으로 수업 버전의 Codex를 설치합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "npm.cmd install -g @openai/codex@0.166.0"
            }
          ],
          "group": "Codex 설치와 로그인",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "links": [
            {
              "label": "Codex 0.166.0 릴리스",
              "url": "https://github.com/openai/codex/releases/tag/rust-v0.166.0"
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-codex-version",
          "legacyIndex": 6,
          "title": "설치한 Codex 버전을 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "설치가 끝났습니다. 필요하면 PowerShell을 새로 열었습니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "codex-cli 0.166.0이 나옵니다.",
          "why": "설치 로그만으로 완료를 판단하지 않습니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "codex.cmd --version"
            }
          ],
          "group": "Codex 설치와 로그인",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "outputExample": "수업 기준 출력\ncodex-cli 0.166.0",
          "terminal": "standalone"
        },
        {
          "id": "setup-codex-login",
          "legacyIndex": 7,
          "title": "Codex 로그인을 시작합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "Codex 버전 확인을 마쳤습니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "공식 로그인 브라우저 또는 인증 안내가 나타납니다.",
          "why": "사용할 계정의 Codex 접근을 확인합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "codex.cmd login"
            }
          ],
          "group": "Codex 설치와 로그인",
          "recovery": [
            {
              "symptom": "브라우저나 인증 반환이 막힙니다.",
              "instruction": "오류를 확인하고 회사 인증 지원 절차를 따르세요. 로그인 방식이나 네트워크를 임의로 우회하지 않습니다."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-codex-authenticate",
          "legacyIndex": 7,
          "title": "회사 계정의 인증을 완료합니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "Codex가 연 공식 로그인 화면입니다.",
          "body": "회사 승인 계정으로 표시된 인증을 완료하세요. 워크스페이스 선택이 나타나면 안내받은 대상을 선택합니다.",
          "expected": "인증 완료 안내가 나타납니다. 실제 화면은 계정·회사 설정에 따라 다릅니다.",
          "why": "비밀번호·인증코드는 본인이 입력하며 수업 기록이나 AI 요청에 붙이지 않습니다.",
          "commands": [],
          "group": "Codex 설치와 로그인",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-codex-login-status",
          "legacyIndex": 7,
          "title": "로그인 상태를 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "인증 뒤 PowerShell로 돌아왔습니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "로그인된 상태를 확인합니다. 계정 정보가 포함된 출력 원문은 기록 파일에 복사하지 않습니다.",
          "why": "로그인과 실제 파일 작업 권한을 따로 확인합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "codex.cmd login status"
            }
          ],
          "group": "Codex 설치와 로그인",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-repository-open",
          "legacyIndex": 8,
          "title": "교육용 저장소를 엽니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "공개 교육자료 주소를 확인합니다.",
          "body": "아래 HRDLecture 링크를 여세요.",
          "expected": "00_강의안내부터 09_실습가이드 등의 파일 목록이 보입니다. GitHub 로그인 없이 읽을 수 있습니다.",
          "why": "웹의 원본과 내 PC의 사본을 구분합니다.",
          "commands": [],
          "group": "자료 복제",
          "recovery": [
            {
              "symptom": "404 또는 Repository not found가 나옵니다.",
              "instruction": "주소 철자와 회사 네트워크를 확인하세요. 다른 저장소 주소나 인증 토큰을 대신 입력하지 않습니다."
            }
          ],
          "links": [
            {
              "label": "HRDLecture 공개 원본",
              "url": "https://github.com/01chungee10/HRDLecture"
            }
          ]
        },
        {
          "id": "setup-workspace-folder",
          "legacyIndex": 9,
          "title": "교육자료를 둘 폴더를 준비합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "사용자 폴더 아래 Github가 없으면 생성되고 이미 있으면 유지됩니다.",
          "why": "일관된 위치에 실습 사본을 보관합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "New-Item -ItemType Directory -Force \"$env:USERPROFILE/Github\""
            }
          ],
          "group": "자료 복제",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-workspace-enter",
          "legacyIndex": 9,
          "title": "복제할 위치로 이동합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보입니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "명령 입력 경로가 사용자 폴더 아래 Github를 가리킵니다.",
          "why": "Clone의 기준 위치를 정합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "Set-Location -LiteralPath \"$env:USERPROFILE/Github\""
            }
          ],
          "group": "자료 복제",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-existing-folder",
          "legacyIndex": 9,
          "title": "기존 실습 폴더를 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "현재 위치가 사용자 폴더 아래 Github입니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "False이면 Clone합니다. True이면 Clone을 건너뛰고 기존 폴더를 확인합니다.",
          "why": "기존 개인 결과를 지우지 않습니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "Test-Path -LiteralPath \"HRDLecture\""
            }
          ],
          "group": "자료 복제",
          "recovery": [
            {
              "symptom": "True가 나옵니다.",
              "instruction": "Clone을 건너뛰고 폴더로 이동하세요.",
              "target": "setup-repository-enter"
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-repository-clone",
          "legacyIndex": 9,
          "title": "교육자료를 내 PC로 복제합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "Github 안에 HRDLecture가 없음을 확인했습니다.",
          "body": "아래 Clone 명령을 실행하세요.",
          "expected": "파일 받기가 끝나고 PS …>가 돌아옵니다. HRDLecture 폴더가 생성됩니다.",
          "why": "Clone은 원격 자료를 내 PC에 내려받는 작업입니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "git clone https://github.com/01chungee10/HRDLecture.git"
            }
          ],
          "group": "자료 복제",
          "recovery": [
            {
              "symptom": "destination path already exists가 나옵니다.",
              "instruction": "기존 폴더를 지우지 말고 이동해 확인하세요.",
              "target": "setup-repository-enter"
            },
            {
              "symptom": "Repository not found 또는 연결 오류입니다.",
              "instruction": "저장소 주소 확인으로 돌아가 해결하세요.",
              "target": "setup-repository-open"
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-repository-enter",
          "legacyIndex": 9,
          "title": "HRDLecture 폴더로 이동합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "Clone이 끝났거나 기존 폴더를 확인했습니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "현재 경로가 HRDLecture를 가리킵니다.",
          "why": "이후 명령의 기준 폴더를 자료 루트로 맞춥니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "Set-Location -LiteralPath \"HRDLecture\""
            }
          ],
          "group": "자료 복제",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-repository-origin",
          "legacyIndex": 9,
          "title": "사본의 원본 주소를 확인합니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "현재 위치가 HRDLecture입니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "https://github.com/01chungee10/HRDLecture.git와 같은 저장소 주소인지 확인합니다.",
          "why": "이름이 같은 다른 폴더와 구분합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "git remote get-url origin"
            }
          ],
          "group": "자료 복제",
          "recovery": [
            {
              "symptom": "다른 주소나 Git 저장소 오류입니다.",
              "instruction": "기존 폴더와 설정을 보존하고 올바른 실습 사본의 위치를 확인하세요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-practice-branch",
          "legacyIndex": 9,
          "title": "개인 실습 브랜치를 만듭니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "원본 주소를 확인했습니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "practice/my-hrd 브랜치로 전환됐다는 메시지가 나옵니다.",
          "why": "개인 실습 수정 위치를 구분하며 원격으로 전송하지 않습니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "git switch -c practice/my-hrd"
            }
          ],
          "group": "자료 복제",
          "recovery": [
            {
              "symptom": "같은 브랜치가 이미 있습니다.",
              "instruction": "기존 작업을 보존하고 git switch practice/my-hrd로 전환하세요. 변경 충돌이 있으면 강사에게 확인합니다."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-vscode-repository",
          "legacyIndex": 9,
          "title": "VS Code에서 실습 폴더를 엽니다",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "HRDLecture 폴더에서 개인 브랜치를 준비했습니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "VS Code 탐색기에 교육자료 폴더가 보입니다.",
          "why": "명령·AI 요청·결과 확인을 같은 작업공간에서 진행합니다.",
          "commands": [
            {
              "label": "별도 Windows PowerShell 창 · 명령 한 줄",
              "language": "powershell",
              "code": "code.cmd ."
            }
          ],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-vscode-trust",
          "legacyIndex": 10,
          "title": "실습 폴더의 출처를 확인합니다",
          "surface": "editor",
          "location": "VS Code",
          "before": "VS Code가 HRDLecture를 열었습니다.",
          "body": "폴더 신뢰 확인이 나타나면 앞에서 확인한 원본의 사본인지 확인하고 회사 기준에 따라 선택하세요.",
          "expected": "폴더가 열립니다. 신뢰 확인이 없으면 다음으로 갑니다.",
          "why": "출처를 확인한 자료 폴더에서 작업합니다.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-profile",
          "legacyIndex": 10,
          "title": "명령 팔레트를 연다",
          "surface": "editor",
          "location": "VS Code",
          "before": "VS Code에 HRDLecture 교육자료가 보입니다.",
          "body": "Ctrl+Shift+P를 누르세요.",
          "expected": "VS Code 위쪽에 > 표시가 있는 명령 검색창이 열립니다.",
          "why": "기본 터미널 프로필을 선택할 명령을 찾습니다.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-profile-command",
          "legacyIndex": 10,
          "title": "기본 프로필 선택 명령을 실행한다",
          "surface": "editor",
          "location": "VS Code",
          "before": "명령 팔레트가 열려 있습니다.",
          "body": "Terminal: Select Default Profile을 입력하고 같은 이름의 항목을 선택하세요.",
          "expected": "사용할 수 있는 터미널 프로필 목록이 보입니다.",
          "why": "터미널의 표시 이름이 아니라 실제로 실행할 셸을 정합니다.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "visual": {
            "path": "12_설명용이미지/03_VSCode_터미널선택.png",
            "alt": "VS Code 공식 문서의 터미널 드롭다운과 Select Default Profile 항목.",
            "caption": "VS Code 공식 문서의 대안 경로 예시 · 터미널의 + 옆 드롭다운에서도 Select Default Profile을 고를 수 있습니다. 위 본문은 명령 팔레트를 사용하는 경로이며, 참가 PC의 직접 캡처가 아닙니다.",
            "sourceUrl": "https://code.visualstudio.com/docs/terminal/profiles"
          }
        },
        {
          "id": "setup-vscode-profile-select",
          "legacyIndex": 10,
          "title": "Windows PowerShell을 선택한다",
          "surface": "editor",
          "location": "VS Code",
          "before": "기본 프로필 선택 목록이 열려 있습니다.",
          "body": "목록에서 Windows PowerShell을 선택하세요. PowerShell 7이나 다른 셸이 아니라 수업에서 사용할 Windows PowerShell입니다.",
          "expected": "이후 새로 여는 터미널에 적용됩니다. 이미 열려 있던 터미널은 자동으로 바뀌지 않습니다.",
          "why": "기본 프로필을 정한 뒤 새 터미널에서 5.1 버전인지 확인합니다.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "Windows PowerShell이 목록에 보이지 않아요.",
              "instruction": "PowerShell 6 이상 설치 환경에서는 자동 감지 목록이 다를 수 있습니다. Windows PowerShell 5.1 사용 가능 여부를 강사와 확인하세요. 다른 버전으로 진행한 것을 5.1 확인 완료로 표시하지 않습니다."
            }
          ]
        },
        {
          "id": "setup-vscode-terminal",
          "legacyIndex": 10,
          "title": "명령 실행용 터미널을 엽니다",
          "surface": "editor",
          "location": "VS Code",
          "before": "Windows PowerShell 프로필을 선택했습니다.",
          "body": "상단 Terminal → New Terminal을 선택하세요.",
          "expected": "아래쪽에 PS …>가 있는 터미널이 보입니다.",
          "why": "명령을 입력할 자리를 준비합니다.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-name-command-terminal",
          "legacyIndex": 10,
          "title": "터미널 이름 변경용 팔레트를 연다",
          "surface": "editor",
          "location": "VS Code",
          "before": "이름을 바꿀 새 PowerShell 터미널이 선택되어 있습니다.",
          "body": "Ctrl+Shift+P를 누르세요.",
          "expected": "위쪽에 명령 팔레트가 열립니다. 터미널이 하나여서 오른쪽 탭 목록이 숨겨져 있어도 사용할 수 있습니다.",
          "why": "현재 선택한 터미널의 이름을 바꾸기 위한 명령을 찾습니다.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-rename-command-command",
          "legacyIndex": 10,
          "title": "터미널 이름 변경 명령을 실행한다",
          "surface": "editor",
          "location": "VS Code",
          "before": "명령 팔레트가 열려 있습니다.",
          "body": "Terminal: Rename을 입력하고 같은 이름의 명령을 선택하세요.",
          "expected": "현재 터미널의 새 이름을 적는 입력칸이 열립니다.",
          "why": "명령을 실행할 터미널과 AI 대화용 터미널을 이름으로 구분합니다.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "Terminal: Rename 명령이 보이지 않아요.",
              "instruction": "이름을 바꿀 터미널이 실제 열려 있는지 확인하세요. 터미널 헤더나 목록 항목을 오른쪽 클릭해 Rename/이름 바꾸기를 선택하는 방법도 사용할 수 있습니다."
            }
          ]
        },
        {
          "id": "setup-rename-command-value",
          "legacyIndex": 10,
          "title": "터미널 이름을 명령 실행으로 정한다",
          "surface": "editor",
          "location": "VS Code",
          "before": "새 터미널 이름 입력칸이 열려 있습니다.",
          "body": "기존 입력을 지우고 명령 실행을 입력한 뒤 Enter를 누르세요.",
          "expected": "터미널 헤더 또는 목록에 명령 실행이 표시됩니다.",
          "why": "이름은 입력 장소를 가리킵니다. 이름만 바꾸어도 Codex가 자동 실행되지는 않습니다.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-vscode-location",
          "legacyIndex": 10,
          "title": "명령 실행의 폴더를 확인합니다",
          "surface": "powershell",
          "location": "VS Code → 명령 실행 터미널",
          "before": "명령 실행 터미널이 선택되어 있습니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "Path 아래 실제 HRDLecture 루트 경로를 읽습니다. 사용자 이름과 상위 경로는 PC마다 다릅니다.",
          "why": "파일을 찾는 기준 위치를 확인합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Get-Location"
            }
          ],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "outputExample": "출력 모양 예시\nPath\n사용자 폴더 / Github / HRDLecture",
          "terminal": "command"
        },
        {
          "id": "setup-vscode-shell-version",
          "legacyIndex": 10,
          "title": "VS Code 터미널도 5.1인지 확인합니다",
          "surface": "powershell",
          "location": "VS Code → 명령 실행 터미널",
          "before": "명령 실행의 현재 위치를 확인했습니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "Major 5, Minor 1이 표시됩니다.",
          "why": "VS Code가 다른 셸을 선택했는지 확인합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "$PSVersionTable.PSVersion"
            }
          ],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "5.1이 아닙니다.",
              "instruction": "Windows PowerShell 프로필을 선택하고 새 터미널을 여세요.",
              "target": "setup-vscode-profile"
            }
          ],
          "terminal": "command"
        },
        {
          "id": "setup-environment-check",
          "legacyIndex": 10,
          "title": "준비된 환경을 점검합니다",
          "surface": "powershell",
          "location": "VS Code → 명령 실행 터미널",
          "before": "명령 실행이 HRDLecture 루트에 있습니다.",
          "body": "아래 읽기 전용 점검 명령을 실행하세요.",
          "expected": "필수 도구·버전·자료 경로의 검사 결과가 나옵니다. 필수 실패가 있으면 해당 항목을 해결합니다.",
          "why": "복잡한 반복 검사는 점검기에 맡기고 로그인과 실제 화면은 따로 확인합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/08_환경점검.py\""
            }
          ],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "도구 버전 오류입니다.",
              "instruction": "도구별 설치 결과 확인으로 돌아가세요.",
              "target": "setup-verify-python"
            },
            {
              "symptom": "자료 경로 오류입니다.",
              "instruction": "자료 루트 위치를 확인하세요. 빈 파일을 만들어 통과시키지 않습니다.",
              "target": "setup-vscode-location"
            }
          ],
          "terminal": "command"
        },
        {
          "id": "setup-new-ai-terminal",
          "legacyIndex": 11,
          "title": "AI 대화용 터미널을 더 엽니다",
          "surface": "editor",
          "location": "VS Code",
          "before": "명령 실행 터미널과 환경 점검을 준비했습니다.",
          "body": "Terminal → New Terminal로 새 PowerShell을 하나 여세요.",
          "expected": "명령 실행과 새 터미널이 목록에 보입니다.",
          "why": "명령과 AI 요청의 입력 장소를 분리합니다.",
          "commands": [],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "visual": {
            "path": "12_설명용이미지/04_VSCode_터미널목록.png",
            "alt": "VS Code 공식 문서의 여러 터미널 목록 예시.",
            "caption": "VS Code 공식 문서의 터미널 목록 예시 · 이름 변경 메뉴의 직접 캡처가 아닙니다. 실제 탭 이름은 직접 설정합니다.",
            "sourceUrl": "https://code.visualstudio.com/docs/terminal/getting-started"
          }
        },
        {
          "id": "setup-name-ai-terminal",
          "legacyIndex": 11,
          "title": "터미널 이름 변경용 팔레트를 연다",
          "surface": "editor",
          "location": "VS Code",
          "before": "이름을 바꿀 새 PowerShell 터미널이 선택되어 있습니다.",
          "body": "Ctrl+Shift+P를 누르세요.",
          "expected": "위쪽에 명령 팔레트가 열립니다. 터미널이 하나여서 오른쪽 탭 목록이 숨겨져 있어도 사용할 수 있습니다.",
          "why": "현재 선택한 터미널의 이름을 바꾸기 위한 명령을 찾습니다.",
          "commands": [],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-rename-ai-command",
          "legacyIndex": 11,
          "title": "터미널 이름 변경 명령을 실행한다",
          "surface": "editor",
          "location": "VS Code",
          "before": "명령 팔레트가 열려 있습니다.",
          "body": "Terminal: Rename을 입력하고 같은 이름의 명령을 선택하세요.",
          "expected": "현재 터미널의 새 이름을 적는 입력칸이 열립니다.",
          "why": "명령을 실행할 터미널과 AI 대화용 터미널을 이름으로 구분합니다.",
          "commands": [],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "Terminal: Rename 명령이 보이지 않아요.",
              "instruction": "이름을 바꿀 터미널이 실제 열려 있는지 확인하세요. 터미널 헤더나 목록 항목을 오른쪽 클릭해 Rename/이름 바꾸기를 선택하는 방법도 사용할 수 있습니다."
            }
          ]
        },
        {
          "id": "setup-rename-ai-value",
          "legacyIndex": 11,
          "title": "터미널 이름을 AI 대화으로 정한다",
          "surface": "editor",
          "location": "VS Code",
          "before": "새 터미널 이름 입력칸이 열려 있습니다.",
          "body": "기존 입력을 지우고 AI 대화을 입력한 뒤 Enter를 누르세요.",
          "expected": "터미널 헤더 또는 목록에 AI 대화이 표시됩니다.",
          "why": "이름은 입력 장소를 가리킵니다. 이름만 바꾸어도 Codex가 자동 실행되지는 않습니다.",
          "commands": [],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-ai-location",
          "legacyIndex": 11,
          "title": "AI 대화 터미널의 폴더를 확인합니다",
          "surface": "powershell",
          "location": "VS Code → AI 대화 터미널 · 아직 PowerShell",
          "before": "AI 대화에 아직 PS …>가 보입니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "명령 실행과 같은 HRDLecture 루트 경로인지 확인합니다.",
          "why": "터미널마다 현재 위치가 다를 수 있습니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "Get-Location"
            }
          ],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "terminal": "ai"
        },
        {
          "id": "setup-codex-start",
          "legacyIndex": 11,
          "title": "Codex를 시작합니다",
          "surface": "powershell",
          "location": "VS Code → AI 대화 터미널 · PowerShell에서 실행",
          "before": "AI 대화의 경로가 HRDLecture임을 확인했습니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "Codex 대화 입력 화면이 나타납니다. 회사 정책에 따른 설정은 해당 안내를 따릅니다.",
          "why": "자연어 요청을 받을 AI 프로그램을 시작합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "설치나 로그인 오류입니다.",
              "instruction": "Codex 버전과 로그인을 확인하세요.",
              "target": "setup-codex-version"
            },
            {
              "symptom": "권한 설정이 거부됩니다.",
              "instruction": "회사 정책이 우선합니다. 우회하지 말고 담당자에게 확인하세요."
            }
          ],
          "terminal": "ai"
        },
        {
          "id": "setup-codex-status",
          "legacyIndex": 11,
          "title": "Codex의 작업 상태를 읽습니다",
          "surface": "codex",
          "location": "VS Code → AI 대화 터미널",
          "before": "Codex 입력창이 보입니다.",
          "body": "상태 명령을 Codex 입력창에 넣으세요.",
          "expected": "화면에 표시되는 현재 작업 경로·유효 권한·계정 관련 상태를 읽습니다. 표시되지 않은 항목은 확인된 것으로 가정하지 않습니다.",
          "why": "요청한 옵션과 실제 적용된 상태를 구분합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/status"
            }
          ],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "PowerShell 오류가 나옵니다.",
              "instruction": "/status는 Codex 안의 명령입니다. Codex부터 시작하세요.",
              "target": "setup-codex-start"
            }
          ],
          "terminal": "ai"
        },
        {
          "id": "setup-read-fake-data",
          "legacyIndex": 12,
          "title": "가상자료 읽기를 요청합니다",
          "surface": "codex",
          "location": "VS Code → AI 대화 터미널",
          "before": "Codex의 현재 작업 경로를 확인했습니다.",
          "body": "아래 요청문을 AI 대화에 보내세요.",
          "expected": "지정 파일에 근거한 요약과 실제 읽기·실행 성공 여부가 나옵니다.",
          "why": "AI가 실제 자료를 읽었는지 확인합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 실습 환경의 읽기 권한을 확인해 주세요.\n현재 작업 폴더를 확인하고, 06_공통자료/00_가상데이터_설명.md만 읽어 주세요.\n자료가 가상임을 보여 주는 근거와 파일의 행 단위·식별자 의미를 3문장으로 설명해 주세요.\nPython 실행은 py -3.11을 명시하고 sys.version_info[:3]가 (3, 11, 9)인지 실제로 확인해 주세요.\n어떤 명령과 파일 읽기에 성공했는지, 무엇이 아직 미확인인지 구분해 주세요.\n지금은 파일 생성·수정, 패키지 설치, 외부 전송을 하지 마세요."
            }
          ],
          "group": "첫 파일 만들기",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "terminal": "ai"
        },
        {
          "id": "setup-write-fake-file",
          "legacyIndex": 13,
          "title": "환경 확인용 파일을 만듭니다",
          "surface": "codex",
          "location": "VS Code → AI 대화 터미널",
          "before": "지정한 가상자료 읽기를 확인했습니다.",
          "body": "아래 요청문을 보내세요.",
          "expected": "00_환경확인_FAKE.txt를 만들거나 기존 내용과 비교한 결과가 나옵니다.",
          "why": "AI의 저장 보고와 실제 파일을 다음 카드에서 대조합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "가상자료만 사용해 작업 폴더의 쓰기 권한을 확인해 주세요.\n08_실습산출물/00_환경확인_FAKE.txt 파일을 UTF-8로 새로 만들어 주세요.\n파일 내용은 다음 두 줄로 합니다.\nHRD_SETUP_FAKE\nThis is synthetic training data.\n같은 파일이 이미 있으면 덮어쓰지 말고 읽어서 내용이 같은지 알려 주세요.\n08_실습산출물 폴더가 없으면 저장소 안에 그 폴더만 만들어 주세요.\n원본 파일, 다른 산출물, Git 설정은 수정하지 마세요.\n생성 후 파일을 다시 읽고, 실제 성공 여부와 경로를 알려 주세요."
            }
          ],
          "group": "첫 파일 만들기",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "terminal": "ai"
        },
        {
          "id": "setup-read-fake-file",
          "legacyIndex": 14,
          "title": "파일 본문을 직접 읽습니다",
          "surface": "powershell",
          "location": "VS Code → 명령 실행 터미널",
          "before": "AI 요청이 끝났습니다. 명령 실행을 선택하세요.",
          "body": "아래 명령을 실행하세요.",
          "expected": "HRD_SETUP_FAKE와 This is synthetic training data. 두 줄이 실제로 보입니다.",
          "why": "AI의 저장 보고를 별도의 읽기로 확인합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Get-Content -LiteralPath \"08_실습산출물/00_환경확인_FAKE.txt\" -Encoding UTF8 -ErrorAction Stop"
            }
          ],
          "group": "첫 파일 만들기",
          "recovery": [
            {
              "symptom": "파일 없음 또는 읽기 오류입니다.",
              "instruction": "저장 경로와 실제 오류를 확인하고 해결한 뒤 다시 읽으세요.",
              "target": "setup-write-fake-file"
            }
          ],
          "outputExample": "확인할 본문\nHRD_SETUP_FAKE\nThis is synthetic training data.",
          "terminal": "command"
        },
        {
          "id": "setup-open-fake-file",
          "legacyIndex": 14,
          "title": "탐색기에서 생성된 파일을 엽니다",
          "surface": "editor",
          "location": "VS Code",
          "before": "파일의 두 줄을 읽었습니다.",
          "body": "탐색기에서 08_실습산출물의 00_환경확인_FAKE.txt를 클릭하세요.",
          "expected": "편집 영역에 같은 두 줄이 보입니다.",
          "why": "터미널 결과와 실제 파일 위치를 연결합니다.",
          "commands": [],
          "group": "첫 파일 만들기",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
        },
        {
          "id": "setup-local-guide",
          "legacyIndex": 15,
          "title": "내 PC의 실습 가이드를 엽니다",
          "surface": "powershell",
          "location": "VS Code → 명령 실행 터미널",
          "before": "명령 실행 터미널을 선택했습니다.",
          "body": "아래 명령을 실행하세요.",
          "expected": "브라우저에 00 준비부터 06 적용까지의 가이드가 보입니다.",
          "why": "Clone에 포함된 안내를 열어 이후 실습을 진행합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Start-Process -FilePath \"./09_실습가이드/01_실습페이지.html\""
            }
          ],
          "group": "실습 시작",
          "recovery": [
            {
              "symptom": "로컬 파일 방식이 제한됩니다.",
              "instruction": "회사에서 허용한 경우에만 선택형 로컬 서버로 진행하세요.",
              "target": "setup-server-terminal"
            }
          ],
          "terminal": "command"
        },
        {
          "id": "setup-local-guide-read",
          "legacyIndex": 15,
          "title": "연결된 자료를 열어 봅니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "로컬 가이드가 열려 있습니다.",
          "body": "자료 링크 하나를 클릭하세요.",
          "expected": "연결된 교육자료가 보입니다. 복사 차단 시 직접 선택 안내를 사용할 수 있습니다.",
          "why": "안내 이동과 파일 실행 성공은 서로 다릅니다.",
          "commands": [],
          "group": "실습 시작",
          "recovery": [
            {
              "symptom": "로컬 가이드가 정상 동작합니다.",
              "instruction": "선택형 서버를 건너뛰고 준비 마무리로 이동하세요.",
              "target": "setup-close-setup-chat"
            }
          ]
        },
        {
          "id": "setup-server-terminal",
          "legacyIndex": 16,
          "title": "선택 · 가이드 서버용 터미널을 연다",
          "surface": "editor",
          "location": "VS Code → 가이드 서버 터미널 준비",
          "before": "파일 방식이 제한되어 회사에서 허용한 로컬 서버 경로를 사용할 때입니다.",
          "body": "VS Code 상단 Terminal → New Terminal을 선택하세요. 기존 명령 실행·AI 대화 터미널은 그대로 둡니다.",
          "expected": "세 번째 PowerShell 터미널이 열립니다.",
          "why": "서버가 실행 중일 때도 실습 명령과 AI 대화를 계속 사용할 수 있게 합니다.",
          "commands": [],
          "group": "선택 · 로컬 서버",
          "recovery": [
            {
              "symptom": "파일 방식의 가이드가 잘 열렸어요.",
              "instruction": "이 선택 묶음을 건너뛰고 준비 단계 AI 대화를 마치세요.",
              "target": "setup-close-setup-chat"
            }
          ],
          "optional": true,
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "파일 방식으로 잘 열렸으면 건너뛰기"
        },
        {
          "id": "setup-server-rename-palette",
          "legacyIndex": 16,
          "title": "선택 · 서버 터미널 이름 변경을 준비한다",
          "surface": "editor",
          "location": "VS Code → 가이드 서버 터미널 준비",
          "before": "방금 만든 세 번째 터미널이 선택되어 있습니다.",
          "body": "Ctrl+Shift+P를 누르세요.",
          "expected": "명령 팔레트가 열립니다.",
          "why": "서버 전용 터미널을 알아보기 쉽게 이름을 정합니다.",
          "commands": [],
          "group": "선택 · 로컬 서버",
          "recovery": [
            {
              "symptom": "파일 방식의 가이드가 잘 열렸어요.",
              "instruction": "이 선택 묶음을 건너뛰고 준비 단계 AI 대화를 마치세요.",
              "target": "setup-close-setup-chat"
            }
          ],
          "optional": true,
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "파일 방식으로 잘 열렸으면 건너뛰기"
        },
        {
          "id": "setup-server-rename-command",
          "legacyIndex": 16,
          "title": "선택 · 서버 터미널 이름 변경 명령을 고른다",
          "surface": "editor",
          "location": "VS Code → 가이드 서버 터미널 준비",
          "before": "명령 팔레트가 열려 있습니다.",
          "body": "Terminal: Rename을 입력하고 같은 이름의 명령을 선택하세요.",
          "expected": "새 이름 입력칸이 열립니다.",
          "why": "선택한 세 번째 터미널의 이름만 바꿉니다.",
          "commands": [],
          "group": "선택 · 로컬 서버",
          "recovery": [
            {
              "symptom": "파일 방식의 가이드가 잘 열렸어요.",
              "instruction": "이 선택 묶음을 건너뛰고 준비 단계 AI 대화를 마치세요.",
              "target": "setup-close-setup-chat"
            }
          ],
          "optional": true,
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "파일 방식으로 잘 열렸으면 건너뛰기"
        },
        {
          "id": "setup-server-rename-value",
          "legacyIndex": 16,
          "title": "선택 · 이름을 가이드 서버로 정한다",
          "surface": "editor",
          "location": "VS Code → 가이드 서버 터미널 준비",
          "before": "선택한 터미널의 이름 입력칸이 열려 있습니다.",
          "body": "가이드 서버를 입력하고 Enter를 누르세요.",
          "expected": "명령 실행·AI 대화·가이드 서버라는 이름으로 터미널을 구분할 수 있습니다.",
          "why": "실습 명령을 실행할 자리를 서버가 차지하지 않게 합니다.",
          "commands": [],
          "group": "선택 · 로컬 서버",
          "recovery": [
            {
              "symptom": "파일 방식의 가이드가 잘 열렸어요.",
              "instruction": "이 선택 묶음을 건너뛰고 준비 단계 AI 대화를 마치세요.",
              "target": "setup-close-setup-chat"
            }
          ],
          "optional": true,
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "파일 방식으로 잘 열렸으면 건너뛰기"
        },
        {
          "id": "setup-local-server",
          "legacyIndex": 16,
          "title": "필요할 때만 로컬 서버를 실행합니다",
          "surface": "powershell",
          "location": "VS Code → 가이드 서버 터미널",
          "before": "가이드 서버 터미널의 PS 입력줄이 선택되어 있고 현재 폴더는 HRDLecture입니다.",
          "body": "아래 한 줄을 실행하세요. 서버가 실행된 뒤에는 이 탭에 일반 실습 명령을 넣지 않습니다.",
          "expected": "http://127.0.0.1:8765/ 실습 주소가 출력되고 서버가 실행된 상태로 유지됩니다. 명령 실행·AI 대화 터미널은 계속 별도로 사용할 수 있습니다.",
          "why": "같은 PC의 파일을 읽는 선택 경로입니다.",
          "commands": [
            {
              "label": "가이드 서버 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/05_로컬실행.py\""
            }
          ],
          "group": "선택 · 로컬 서버",
          "recovery": [
            {
              "symptom": "8765 포트가 사용 중입니다.",
              "instruction": "기존 서버를 임의 종료하지 말고 상세 문제 해결의 다른 포트 사용 안내를 확인하세요."
            }
          ],
          "optional": true,
          "terminal": "server",
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "파일 방식으로 잘 열렸으면 건너뛰기"
        },
        {
          "id": "setup-local-server-browser",
          "legacyIndex": 16,
          "title": "로컬 서버 주소를 엽니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "서버가 실습 주소를 출력했습니다.",
          "body": "브라우저 주소창에 http://127.0.0.1:8765/를 입력하세요.",
          "expected": "가이드가 열립니다. 가이드 서버 탭을 유지한 채 이후 명령은 명령 실행 탭, Codex 요청은 AI 대화 탭에서 진행합니다. 수업 후 서버를 끝낼 때만 가이드 서버 탭에서 Ctrl+C를 누릅니다.",
          "why": "서버와 명령 입력용 터미널을 구분합니다.",
          "commands": [],
          "group": "선택 · 로컬 서버",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "optional": true,
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "파일 방식으로 잘 열렸으면 건너뛰기"
        },
        {
          "id": "setup-close-setup-chat",
          "legacyIndex": 17,
          "title": "준비 단계 AI 대화를 마칩니다",
          "surface": "codex",
          "location": "VS Code → AI 대화 터미널",
          "before": "가상자료 읽기·쓰기와 파일 본문을 확인했습니다.",
          "body": "AI 대화의 Codex에 종료 명령을 보내세요.",
          "expected": "AI 대화가 PS …>로 돌아옵니다. 파일과 명령 실행 터미널은 유지됩니다.",
          "why": "요구분석은 사전 자료만 사용하는 새 대화로 시작합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "group": "실습 시작",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ],
          "terminal": "ai"
        },
        {
          "id": "setup-ready-for-analysis",
          "legacyIndex": 17,
          "title": "요구분석으로 이동합니다",
          "surface": "browser",
          "location": "브라우저",
          "before": "도구 실행과 FAKE 파일을 실제로 확인했습니다.",
          "body": "직접 확인한 준비 항목을 체크하고 01 요구분석을 선택하세요.",
          "expected": "다음 단계 안내가 보입니다. 실제 특강 6명·180분과 가상 리더 240명·12시간을 구분합니다.",
          "why": "확인한 환경에서 HRD 업무 실습을 시작합니다.",
          "commands": [],
          "group": "실습 시작",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않습니다.",
              "instruction": "현재 화면을 그대로 두고 오류 문구와 멈춘 행동을 확인하세요. 앞 행동의 결과를 확인한 뒤 다시 시도하세요."
            }
          ]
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
      "context": "가상 명부와 교육 요청의 기준일은 2026-07-27이다. 리더 240명과 요청 8건을 확인한다. 공개 사업 배경은 2026-11-30에 확인한 시나리오 설명이며, 7/27 당시 실제 조직을 진단한 근거가 아니다. 교육 요청은 현재 수행 격차나 원인을 입증하지 않으며 운영·평가 결과도 요구분석 근거로 되돌려 쓰지 않는다.",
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
          "id": "analysis-inspect",
          "legacyIndex": 0,
          "title": "사전명부와 교육 요청을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에 PS로 시작하는 입력줄이 보이고, 현재 폴더가 HRDLecture입니다. AI 대화 탭은 선택하지 않습니다.",
          "body": "아래 한 줄을 붙여넣고 Enter를 누르세요. 출력이 끝나 PS 입력줄이 다시 나타날 때까지 기다립니다.",
          "why": "긴 집계 코드를 작성하는 대신, 허용된 원본을 실제로 읽고 해석할 근거를 확인합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" inspect analysis"
            }
          ],
          "expected": "리더 240명·고유 ID 240개·중복 0개, 기준일 2026-07-27, 8개 맥락별 30명, 요청 8건이 나옵니다. 이 수는 가상 교육 대상이며 오늘 특강 학습자 6명과 다릅니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요]가 나와요.",
              "instruction": "마지막 오류에 적힌 파일을 확인하세요. 앞 단계 개인 결과가 없거나 비어 있으면 해당 단계로 돌아가 먼저 저장합니다. 원본 수치를 예상값에 맞춰 고치지 않습니다."
            },
            {
              "symptom": "파일을 찾지 못하거나 명령을 알아듣지 못해요.",
              "instruction": "VS Code에서 HRDLecture 폴더를 열었는지, 명령 실행 탭의 입력줄이 PS인지 확인하세요. Python 오류이면 00 준비의 Python 버전 확인으로 돌아갑니다."
            }
          ],
          "group": "근거 확인",
          "outputExample": "리더 240명 | 고유 ID 240개 | 중복 0개\n기준일: 2026-07-27\n맥락별 인원: … (8개 맥락, 각 30명)",
          "terminal": "command"
        },
        {
          "id": "analysis-read-background",
          "legacyIndex": 0,
          "title": "사업 배경에서 사실과 요청을 구분한다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code가 HRDLecture 폴더를 열고 있습니다.",
          "body": "Ctrl+P로 01_요구분석/01_사업과조직_배경.md를 열어 읽으세요. 공개 사업 배경의 확인일과 가상 명부·교육 요청의 기준일을 구분합니다.",
          "why": "실제 기업의 결함이나 교육효과를 가정하지 않고 가상 사례의 출발점을 정합니다.",
          "commands": [],
          "expected": "2026-07-27은 가상 명부·요청의 기준일입니다. 공개 사업 배경은 2026-11-30에 확인한 시나리오 설명이며 7/27 당시 실제 조직의 상태·수행 부족을 진단한 근거가 아닙니다. 교육 요청도 현재 수행 실패나 그 원인을 입증하지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "근거 확인"
        },
        {
          "id": "analysis-start-ai",
          "legacyIndex": 1,
          "title": "이번 단계의 새 AI 대화를 연다",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "AI 대화 탭을 선택한 상태입니다. 입력줄은 PS로 시작하고 현재 경로 끝은 HRDLecture입니다.",
          "body": "아래 한 줄을 실행하세요. 앞 단계 대화를 이어 쓰지 않고 이번 단계의 새 Codex 대화를 시작합니다.",
          "why": "단계별로 읽을 자료와 저장할 결과를 구분합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 요청 입력창이 나타납니다. 이후 요청문은 이 AI 대화 탭에 넣고, 일반 명령은 명령 실행 탭에 넣습니다.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력하세요. PS가 다시 보이면 위 시작 명령을 실행합니다."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인하세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단합니다."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "analysis-draft",
          "legacyIndex": 2,
          "title": "사전 근거로 요구분석 초안을 요청한다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 대화 입력창이 열려 있습니다.",
          "body": "아래 요청문을 AI 대화 입력창에 붙여넣어 보내세요. 7/27 기준의 가상 명부·요청과 11/30에 확인한 공개 사업 배경의 시나리오 설명을 구분하게 합니다. 응답의 저장 경로와 검토할 쟁점을 읽고, 수정 승인은 요청문에 적힌 개인 파일인지 확인합니다.",
          "why": "AI에게 읽을 근거·판단 범위·저장 위치를 함께 줍니다. 대화에 글이 보이는 것만으로 파일 저장을 대신할 수 없습니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "현재 VS Code에서 연 HRDLecture 저장소를 사용하는 Codex CLI다.\n가상 과정 ID는 SYN_COURSE_AI_LEADER_2026_01이며 가상 명부·교육 요청의 기준일은 2026-07-27이다.\n공개 사업 배경은 2026-11-30에 확인한 시나리오 설명이다. 이를 7/27 당시 실제 조직의 상태·수행 격차를 진단한 근거로 쓰지 마라.\n다음 파일 3개만 직접 읽고, 사업 배경의 시나리오 설명과 가상 명부·요청의 사전 정보를 구분하라.\n- 01_요구분석/01_사업과조직_배경.md\n- 01_요구분석/02_전체리더_사전명부.csv\n- 01_요구분석/03_교육요구_요청.csv\n작성 구조만 참고할 파일: 01_요구분석/05_요구분석_작성양식.md\n쓰기 허용 파일: 08_실습산출물/01_요구분석_내결과.md\n그 파일이 있으면 먼저 읽고 내가 작성한 판단을 보존하며 보완하라.\n\nleader_id 고유 수, 중복, baseline_date, business_context_code별 수, request_id 수를 실제로 확인하라.\n가상 리더 240명·8개 맥락별 30명과 실제 HRD 특강 학습자 6명을 구분하라.\n모든 집계에는 사용 파일·열·분모를 적고 실행하지 못한 확인은 미확인으로 남겨라.\n8월 출결·수료·사후 퀴즈·POST 평가·분석결과와 교수자 자료는 읽거나 추측하지 마라.\n요청은 원하는 변화이며 현재 수행 실패나 원인을 입증한 자료가 아니다.\n\n공통 요구를 최대 4개 우선순위로 묶어 다음 표를 작성하라.\n요청 ID / 원하는 행동 / 확인한 사실·요청·설계 가정 / 미확인 격차와 원인 /\n교육에서 연습할 일 / 교육 외 조치·담당 역할 / 추가 확인 질문.\n8개 맥락에서 달리 쓸 과제 소재와 공통으로 유지할 행동을 구분하라.\n교육 외 확인사항 3개 이상, 설계에 넘길 범위와 아직 주장할 수 없는 내용을 적어라.\n공개 사업 맥락을 실제 기업의 조직구조·역량 부족·교육효과로 해석하지 마라.\n\n초안을 위 쓰기 허용 파일에 실제로 저장하고 저장 경로와 핵심 판단을 보여라.\n내가 검토할 쟁점 1개를 질문하라. 내가 뒤이어 수정 판단을 보내면 같은 파일에 반영하라.\n다른 원본·CSV·예시답안은 수정하지 마라. Git 커밋과 외부 전송은 수행하지 마라."
            }
          ],
          "expected": "Codex가 허용된 입력을 읽고 08_실습산출물/01_요구분석_내결과.md에 초안을 저장했다고 보고합니다. 앞 단계 결과가 없으면 멈추어야 하며, 확인하지 못한 일은 미검증으로 남깁니다.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청하세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않습니다."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인하세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "analysis-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "analysis-review-request",
          "legacyIndex": 3,
          "title": "SYN_REQ_06을 반영한 문장을 읽는다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code 편집기가 보입니다. AI가 개인 결과 파일을 저장한 뒤입니다.",
          "body": "Ctrl+P를 누르고 08_실습산출물/01_요구분석_내결과.md를 입력한 다음 Enter로 여세요. 파일에서 Ctrl+F로 SYN_REQ_06을 찾으세요. 원인이나 수행 부족을 단정한 문장이 있는지 한 문장을 고릅니다.",
          "why": "AI가 실제로 저장한 문장을 사람이 읽고 다음 판단을 고릅니다.",
          "commands": [],
          "expected": "요청 ID와 연결된 행, 교육에서 연습할 행동, 교육 외 조치, 추가 질문이 구분되어 있습니다. 문제가 없다면 유지할 이유를 고릅니다.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있어요.",
              "instruction": "AI 대화에서 지정한 개인 경로에 저장했는지 확인하세요. 초안 저장 행동으로 돌아가 실제 파일을 먼저 만듭니다.",
              "target": "analysis-draft"
            }
          ],
          "group": "사람의 검토"
        },
        {
          "id": "analysis-revise-judgment",
          "legacyIndex": 3,
          "title": "원인 단정 여부에 대한 내 판단을 보낸다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "같은 AI 대화가 열려 있고, 방금 저장된 내 파일에서 검토할 부분을 읽었습니다.",
          "body": "아래 판단이 내 검토와 맞는지 읽고 필요한 표현을 고친 뒤 같은 AI 대화로 보내세요. 초안을 다시 만들기보다 선택한 문장과 이유를 보완합니다.",
          "why": "초안 생성에서 끝내지 않고 사람이 채택할 기준과 수정 이유를 남깁니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "SYN_REQ_06의 원문과 방금 작성한 행을 다시 대조해 주세요.\n내 판단: 교육 요청만으로 현재 수행 실패나 그 원인을 확정할 수 없습니다.\n이를 단정한 문장이 있으면 미확인으로 고치고, 교육에서 연습할 행동 1개·교육 외 조치 1개·추가 질문 1개를 제시해 주세요.\n요청 원문과 연결한 수정 전→수정 후·수정 이유를\n08_실습산출물/01_요구분석_내결과.md의 마지막에 기록하고 저장해 주세요.\n단정한 문장이 없었다면 확인한 행과 유지한 이유를 기록해 주세요."
            }
          ],
          "expected": "같은 개인 결과 파일에 수정 전·후 또는 유지한 이유가 기록됩니다. 저장했다는 답변을 확인한 뒤 실제 파일에서도 읽습니다.",
          "recovery": [
            {
              "symptom": "수정할 문제 문장이 없어요.",
              "instruction": "확인한 문장과 유지 이유를 기록하게 하세요. 일부러 오류를 만들어 수정했다고 쓰지 않습니다."
            },
            {
              "symptom": "AI가 앞 단계 파일이나 원본까지 바꾸려고 해요.",
              "instruction": "이번 개인 결과 파일의 허용 범위를 다시 알려 주세요. 다른 파일의 수정안을 적용하지 않고 원래 판단과 근거를 보존합니다."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai"
        },
        {
          "id": "analysis-exit-ai",
          "legacyIndex": 4,
          "title": "이번 AI 대화를 닫는다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI 대화 탭에 저장 완료 응답이 보이고 실행 중인 명령이 없습니다.",
          "body": "AI 대화 입력창에 /exit를 입력하세요. 명령 실행 탭에는 입력하지 않습니다.",
          "why": "다음 단계는 새로운 입력 범위로 새 대화를 시작합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "같은 AI 대화 탭에 PS로 시작하는 PowerShell 입력줄이 다시 나타납니다.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다리세요. 처리 중인 작업을 임의로 종료하지 않습니다."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태입니다. 다시 실행할 필요 없이 다음 행동으로 이동합니다."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "analysis-read-result",
          "legacyIndex": 5,
          "title": "저장된 결과의 실제 본문을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보입니다. Codex 입력창이 아닙니다.",
          "body": "아래 한 줄을 실행하고 파일 이름 아래의 실제 본문을 읽으세요. 나의 판단과 이유, 수행한 범위, 미검증 항목이 저장되어 있는지 확인합니다.",
          "why": "파일 존재와 내용 읽기를 함께 확인합니다. 자동으로 학습 완료를 판정하는 명령은 아닙니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result analysis"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요] 뒤에 08_실습산출물/01_요구분석_내결과.md와 본문이 나옵니다. 오류 또는 비어 있는 본문이면 완료 체크를 하지 않습니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요] 또는 파일 읽기 오류가 나와요.",
              "instruction": "오류가 가리킨 파일을 편집기에서 확인하세요. 저장 누락이면 AI 초안 단계로 돌아가 같은 개인 파일에 저장합니다. DRM·권한 문제면 강사에게 실제 오류를 보여 주세요.",
              "target": "analysis-draft"
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/01_요구분석_내결과.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "analysis-check-changes",
          "legacyIndex": 5,
          "title": "이번 작업에서 바뀐 파일 이름을 확인한다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보이고, 개인 결과의 본문을 읽었습니다.",
          "body": "아래 한 줄을 실행하세요. 이번 개인 결과·개인 HTML 외에 원본 CSV나 예시답안이 바뀌었는지 파일 이름을 읽습니다.",
          "why": "기존 작업을 보존하면서 의도한 파일에만 내 결과가 남았는지 점검합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 개인 파일 앞의 ??는 아직 Git이 추적하지 않는 파일이라는 뜻입니다. 새 파일은 git diff에 나오지 않아도 정상입니다. 기존 변경이 있다면 이번 작업과 구분하고 임의로 되돌리지 않습니다.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분하세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인합니다. reset·clean 같은 일괄 복구 명령은 실행하지 않습니다."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있습니다. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인하세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
        },
        {
          "id": "analysis-compare-example",
          "legacyIndex": 6,
          "title": "내 초안을 만든 뒤 예시답안을 비교한다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "01_요구분석_내결과.md가 실제 저장되어 있고 내 수정 이유까지 확인했습니다.",
          "body": "Ctrl+P로 01_요구분석/06_요구분석_예시답안.md를 여세요. 내 결과와 “요청 근거·미확인 원인·교육 외 조치”의 구분을 비교합니다.",
          "why": "예시는 초안의 정답을 대신하지 않고, 내가 놓친 구분을 찾는 비교 자료입니다.",
          "commands": [],
          "expected": "내 판단을 유지하거나 보완할 이유 한 가지를 고릅니다. 이후 설계에는 예시답안이 아니라 내 결과 파일을 넘깁니다.",
          "recovery": [
            {
              "symptom": "내 결과가 아직 없어요.",
              "instruction": "예시를 먼저 읽어 베끼지 말고 개인 초안 저장으로 돌아가세요. 이미 읽었다면 참고 사실을 기록하고 내 판단을 따로 작성합니다.",
              "target": "analysis-draft"
            }
          ],
          "group": "다음 단계 인계"
        },
        {
          "id": "analysis-reopen-personal",
          "legacyIndex": 6,
          "title": "비교를 마치고 내 요구분석 파일로 돌아간다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "01_요구분석/06_요구분석_예시답안.md를 비교한 상태입니다.",
          "body": "Ctrl+P를 누르고 08_실습산출물/01_요구분석_내결과.md를 입력한 뒤 Enter로 여세요.",
          "why": "다음에 보완할 문장을 예시 원본이 아니라 내 개인 결과에 저장합니다.",
          "commands": [],
          "expected": "편집기 탭의 파일 이름이 01_요구분석_내결과.md입니다. 이 개인 파일을 연 상태에서 다음 행동으로 진행합니다.",
          "recovery": [
            {
              "symptom": "예시답안 탭이 계속 열려 있거나 개인 파일이 없어요.",
              "instruction": "예시 원본에 쓰지 말고 개인 결과 경로를 다시 확인하세요. 실제 개인 파일을 저장하지 않았다면 초안 단계로 돌아갑니다.",
              "target": "analysis-draft"
            }
          ],
          "group": "다음 단계 인계"
        },
        {
          "id": "analysis-save-handoff",
          "legacyIndex": 6,
          "title": "설계에 넘길 판단을 한 줄 남긴다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "바로 앞 행동에서 08_실습산출물/01_요구분석_내결과.md를 다시 열었고, 편집기 탭 이름에도 내결과가 표시되어 있습니다.",
          "body": "파일 끝에 “설계로 넘길 범위”와 “아직 확인할 질문”을 내 말로 보완하고 Ctrl+S로 저장하세요. 이미 있다면 비교 후 유지한 이유만 덧붙입니다.",
          "why": "설계가 예시답안이나 기억이 아니라 내 요구분석에서 이어지게 합니다.",
          "commands": [],
          "expected": "저장 표시가 사라지고, 내 판단과 미확인 범위가 개인 파일에 남습니다. 단계 완료 체크는 이 내용을 확인한 뒤 선택합니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "다음 단계 인계"
        }
      ],
      "prompt": "현재 VS Code에서 연 HRDLecture 저장소를 사용하는 Codex CLI다.\n가상 과정 ID는 SYN_COURSE_AI_LEADER_2026_01이며 가상 명부·교육 요청의 기준일은 2026-07-27이다.\n공개 사업 배경은 2026-11-30에 확인한 시나리오 설명이다. 이를 7/27 당시 실제 조직의 상태·수행 격차를 진단한 근거로 쓰지 마라.\n다음 파일 3개만 직접 읽고, 사업 배경의 시나리오 설명과 가상 명부·요청의 사전 정보를 구분하라.\n- 01_요구분석/01_사업과조직_배경.md\n- 01_요구분석/02_전체리더_사전명부.csv\n- 01_요구분석/03_교육요구_요청.csv\n작성 구조만 참고할 파일: 01_요구분석/05_요구분석_작성양식.md\n쓰기 허용 파일: 08_실습산출물/01_요구분석_내결과.md\n그 파일이 있으면 먼저 읽고 내가 작성한 판단을 보존하며 보완하라.\n\nleader_id 고유 수, 중복, baseline_date, business_context_code별 수, request_id 수를 실제로 확인하라.\n가상 리더 240명·8개 맥락별 30명과 실제 HRD 특강 학습자 6명을 구분하라.\n모든 집계에는 사용 파일·열·분모를 적고 실행하지 못한 확인은 미확인으로 남겨라.\n8월 출결·수료·사후 퀴즈·POST 평가·분석결과와 교수자 자료는 읽거나 추측하지 마라.\n요청은 원하는 변화이며 현재 수행 실패나 원인을 입증한 자료가 아니다.\n\n공통 요구를 최대 4개 우선순위로 묶어 다음 표를 작성하라.\n요청 ID / 원하는 행동 / 확인한 사실·요청·설계 가정 / 미확인 격차와 원인 /\n교육에서 연습할 일 / 교육 외 조치·담당 역할 / 추가 확인 질문.\n8개 맥락에서 달리 쓸 과제 소재와 공통으로 유지할 행동을 구분하라.\n교육 외 확인사항 3개 이상, 설계에 넘길 범위와 아직 주장할 수 없는 내용을 적어라.\n공개 사업 맥락을 실제 기업의 조직구조·역량 부족·교육효과로 해석하지 마라.\n\n초안을 위 쓰기 허용 파일에 실제로 저장하고 저장 경로와 핵심 판단을 보여라.\n내가 검토할 쟁점 1개를 질문하라. 내가 뒤이어 수정 판단을 보내면 같은 파일에 반영하라.\n다른 원본·CSV·예시답안은 수정하지 마라. Git 커밋과 외부 전송은 수행하지 마라.",
      "output": {
        "path": "08_실습산출물/01_요구분석_내결과.md",
        "templatePath": "01_요구분석/05_요구분석_작성양식.md",
        "starter": "# 01 요구분석 내 결과\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료 성격: 공개 사업 맥락을 참고한 전량 가상 사례\n- 분석 기준일: 2026-07-27\n- 대상·규모: [가상 리더 수 / 맥락별 수 / 실제 특강과의 구분]\n- 사용한 입력 파일·열: [ ]\n\n## 공통 요구와 우선순위\n\n| 우선순위 | 요청 ID·근거 구분 | 원하는 행동 | 확인한 내용 / 미확인 사항 | 교육 활동 | 교육 외 조치 | 추가 확인 질문 |\n|---|---|---|---|---|---|---|\n| A01 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| A02 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| A03 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| A04 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n\n## 공통 학습과 맥락별 사례\n\n- 공통으로 연습할 행동: [ ]\n- 8개 맥락의 선택 사례: [ ]\n- 교육 외 확인사항 3개 이상: [ ]\n\n## 내 판단과 다음 단계\n\n- Codex 문장 수정 전 → 수정 후: [ ]\n- 수정 이유·근거 ID: [ ]\n- 설계에 넘길 범위: [ ]\n- 아직 주장할 수 없는 내용: [ ]\n- 완료 / 보완 필요와 이유: [ ]\n"
      },
      "checks": [
        {
          "id": "analysis-time",
          "label": "가상 명부·요청의 7/27 기준과 사업 배경의 시나리오 성격을 구분하고 240명·8개 맥락을 확인했다."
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
        "요구분석 입력은 지정한 3개 파일뿐이다. 7/27은 가상 명부·요청의 기준일이며 공개 사업 배경은 11/30 확인한 시나리오 설명이다. 운영·평가 결과를 요구분석 근거로 되돌려 쓰거나 사업 배경으로 당시 실제 조직의 문제를 단정하지 않는다.",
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
          "label": "내 요구분석 작성 후 비교할 예시",
          "path": "01_요구분석/06_요구분석_예시답안.md",
          "description": "내 요구분석을 실제로 작성한 뒤 판단을 비교한다. 선행 개인 결과가 없을 때 대신 넣는 입력은 아니다.",
          "role": "answer"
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
          "id": "design-inspect",
          "legacyIndex": 0,
          "title": "내 요구분석과 설계 규칙을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에 PS로 시작하는 입력줄이 보이고, 현재 폴더가 HRDLecture입니다. AI 대화 탭은 선택하지 않습니다.",
          "body": "아래 한 줄을 붙여넣고 Enter를 누르세요. 출력이 끝나 PS 입력줄이 다시 나타날 때까지 기다립니다.",
          "why": "긴 집계 코드를 작성하는 대신, 허용된 원본을 실제로 읽고 해석할 근거를 확인합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" inspect design"
            }
          ],
          "expected": "내 요구분석 본문, 참석·수료 사전 규칙 1~3절, PRE1부터 POST2까지의 날짜가 나옵니다. POST 날짜는 앞으로 측정할 계획이며 사후 결과를 읽은 것이 아닙니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요]가 나와요.",
              "instruction": "마지막 오류에 적힌 파일을 확인하세요. 앞 단계 개인 결과가 없거나 비어 있으면 해당 단계로 돌아가 먼저 저장합니다. 원본 수치를 예상값에 맞춰 고치지 않습니다."
            },
            {
              "symptom": "파일을 찾지 못하거나 명령을 알아듣지 못해요.",
              "instruction": "VS Code에서 HRDLecture 폴더를 열었는지, 명령 실행 탭의 입력줄이 PS인지 확인하세요. Python 오류이면 00 준비의 Python 버전 확인으로 돌아갑니다."
            }
          ],
          "group": "근거 확인",
          "outputExample": "앞 단계의 실제 파일: 08_실습산출물/01_요구분석_내결과.md\n사전 규칙 근거: … / 1~3절만 표시\n측정 계획 근거: … / wave_id, measurement_date, phase",
          "terminal": "command"
        },
        {
          "id": "design-read-plan",
          "legacyIndex": 0,
          "title": "기획안의 활동·시간 기준을 읽는다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "사전 규칙과 내 요구분석을 읽었습니다.",
          "body": "Ctrl+P로 02_설계/01_교육과정_설계서.md를 여세요. 8/3·4·6·7의 각 180분 활동과 합계 720분을 확인합니다.",
          "why": "가상 교육의 4차시·12시간과 실제 오늘 특강 180분을 구분합니다.",
          "commands": [],
          "expected": "기획 범위와 교육 대상, 차시 시간이 보입니다. 아직 발생하지 않은 실제 참석·사후 평가값은 설계 근거로 사용하지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "근거 확인"
        },
        {
          "id": "design-start-ai",
          "legacyIndex": 1,
          "title": "이번 단계의 새 AI 대화를 연다",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "AI 대화 탭을 선택한 상태입니다. 입력줄은 PS로 시작하고 현재 경로 끝은 HRDLecture입니다.",
          "body": "아래 한 줄을 실행하세요. 앞 단계 대화를 이어 쓰지 않고 이번 단계의 새 Codex 대화를 시작합니다.",
          "why": "단계별로 읽을 자료와 저장할 결과를 구분합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 요청 입력창이 나타납니다. 이후 요청문은 이 AI 대화 탭에 넣고, 일반 명령은 명령 실행 탭에 넣습니다.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력하세요. PS가 다시 보이면 위 시작 명령을 실행합니다."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인하세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단합니다."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "design-draft",
          "legacyIndex": 2,
          "title": "내 요구를 목표·활동·평가로 연결하게 한다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 대화 입력창이 열려 있습니다.",
          "body": "아래 요청문을 AI 대화 입력창에 붙여넣어 보내세요. 응답의 “저장한 파일”과 검토할 쟁점을 읽습니다. 파일 수정 승인을 묻는 경우 요청문에 적힌 개인 파일인지 확인합니다.",
          "why": "AI에게 읽을 근거·판단 범위·저장 위치를 함께 줍니다. 대화에 글이 보이는 것만으로 파일 저장을 대신할 수 없습니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소에서 내 요구분석을 다음 단계의 기획안으로 연결하라.\n먼저 08_실습산출물/01_요구분석_내결과.md의 존재와 내용을 확인하라.\n파일이 없으면 초안을 꾸며 이어가지 말고 01 단계를 먼저 완료해야 한다고 알려라.\n내 결과를 읽은 다음 아래 설계 입력을 직접 읽어라.\n- 02_설계/01_교육과정_설계서.md\n- 02_설계/02_목표활동평가_정렬표.md\n- 02_설계/03_다면평가_문항.csv\n- 02_설계/04_측정시점_계획.csv\n- 02_설계/08_참석과수료_판정기준.md의 1~3절 사전 규칙만\n- 02_설계/06_한장기획안_작성양식.md의 작성 구조\n쓰기 허용 파일: 08_실습산출물/02_과정기획_내결과.md\n기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완하라.\n\n과정 ID는 SYN_COURSE_AI_LEADER_2026_01이다.\n사례 시점은 2026-07-27이며 가상 리더 240명·8개 맥락별 30명, 초대 계획은 96명이다.\n8/3·4·6·7 각 180분, 4차시 합계 720분=12시간으로 기획하라.\n실제 HRD 특강 6명·180분과 구분하고 미래 실제 출결·사후 결과를 기획 근거로 쓰지 마라.\n요구 ID→행동목표→차시 활동→산출물→판정 기준→q문항 ID를 4행으로 연결하라.\n목표에는 조건·관찰할 수 있는 행동·산출물을 넣고 각 차시의 활동 시간 합을 확인하라.\n출결상 수료(9.6시간 이상), 과제 성취, 현업 행동 평가를 따로 적어라.\nPRE1·PRE2·PRE3·POST1·POST2의 날짜를 원본 계획에서 확인하라.\n자기평가와 외부 다면평가를 분리하고 문항이 가상 척도임을 표시하라.\n개발에 넘길 것은 과정 정보·일정·자료·질문/과제 화면과 미답변 목록·건수·답변 후 갱신 요구다.\n교육 외 확인사항과 설계 가정을 남겨라.\n\n위 쓰기 허용 파일에 기획안 초안을 실제로 저장하고 저장 경로와 검토할 목표 1개를 보여라.\n내가 보내는 목표 수정 판단을 같은 파일에 반영하라. 원본·CSV·앞 단계 결과는 수정하지 마라.\nGit 커밋과 외부 전송은 수행하지 마라.\n앞 단계 결과 08_실습산출물/01_요구분석_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라."
            }
          ],
          "expected": "Codex가 허용된 입력을 읽고 08_실습산출물/02_과정기획_내결과.md에 초안을 저장했다고 보고합니다. 앞 단계 결과가 없으면 멈추어야 하며, 확인하지 못한 일은 미검증으로 남깁니다.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청하세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않습니다."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인하세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "design-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "design-review-goal",
          "legacyIndex": 3,
          "title": "관찰 가능한 행동목표인지 읽는다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code 편집기가 보입니다. AI가 개인 결과 파일을 저장한 뒤입니다.",
          "body": "Ctrl+P를 누르고 08_실습산출물/02_과정기획_내결과.md를 입력한 다음 Enter로 여세요. “이해한다”처럼 결과를 확인하기 어려운 표현 한 가지를 찾으세요. 연결된 요구 ID와 산출물·판정기준을 함께 읽습니다.",
          "why": "AI가 실제로 저장한 문장을 사람이 읽고 다음 판단을 고릅니다.",
          "commands": [],
          "expected": "조건·행동·산출물·판정기준으로 바꿀 대상 또는 현재 표현을 유지할 이유가 정해집니다.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있어요.",
              "instruction": "AI 대화에서 지정한 개인 경로에 저장했는지 확인하세요. 초안 저장 행동으로 돌아가 실제 파일을 먼저 만듭니다.",
              "target": "design-draft"
            }
          ],
          "group": "사람의 검토"
        },
        {
          "id": "design-revise-goal",
          "legacyIndex": 3,
          "title": "내가 채택할 목표 기준을 보낸다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "같은 AI 대화가 열려 있고, 방금 저장된 내 파일에서 검토할 부분을 읽었습니다.",
          "body": "아래 목표 예시가 내 요구 ID와 맞는지 판단하고 필요한 부분을 고쳐 보내세요. 목표의 멋진 표현보다 실제 산출물을 보고 판단할 수 있는지 확인합니다.",
          "why": "초안 생성에서 끝내지 않고 사람이 채택할 기준과 수정 이유를 남깁니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "목표 중 \"이해한다\"처럼 관찰하기 어려운 표현이 있으면 하나를 골라 다음 기준으로 고쳐 주세요.\n내 수정 기준: 가상 업무 사례와 AI 초안이 주어졌을 때, 근거 2개와 예외 조건 1개를 확인하고 판단 메모를 작성한다.\n내 요구분석의 요청 ID와 연결이 맞는지 먼저 확인하고, 맞지 않으면 그 이유와 적합한 행동목표를 제시해 주세요.\n수정 전→수정 후, 산출물의 확인 기준, 내가 채택할 때 확인할 이유를 같은 기획안에 기록해 주세요.\n각 차시 180분·전체 720분도 다시 확인해 08_실습산출물/02_과정기획_내결과.md에 저장해 주세요."
            }
          ],
          "expected": "같은 개인 결과 파일에 수정 전·후 또는 유지한 이유가 기록됩니다. 저장했다는 답변을 확인한 뒤 실제 파일에서도 읽습니다.",
          "recovery": [
            {
              "symptom": "수정할 문제 문장이 없어요.",
              "instruction": "확인한 문장과 유지 이유를 기록하게 하세요. 일부러 오류를 만들어 수정했다고 쓰지 않습니다."
            },
            {
              "symptom": "AI가 앞 단계 파일이나 원본까지 바꾸려고 해요.",
              "instruction": "이번 개인 결과 파일의 허용 범위를 다시 알려 주세요. 다른 파일의 수정안을 적용하지 않고 원래 판단과 근거를 보존합니다."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai"
        },
        {
          "id": "design-exit-ai",
          "legacyIndex": 4,
          "title": "이번 AI 대화를 닫는다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI 대화 탭에 저장 완료 응답이 보이고 실행 중인 명령이 없습니다.",
          "body": "AI 대화 입력창에 /exit를 입력하세요. 명령 실행 탭에는 입력하지 않습니다.",
          "why": "다음 단계는 새로운 입력 범위로 새 대화를 시작합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "같은 AI 대화 탭에 PS로 시작하는 PowerShell 입력줄이 다시 나타납니다.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다리세요. 처리 중인 작업을 임의로 종료하지 않습니다."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태입니다. 다시 실행할 필요 없이 다음 행동으로 이동합니다."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "design-read-result",
          "legacyIndex": 5,
          "title": "저장된 결과의 실제 본문을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보입니다. Codex 입력창이 아닙니다.",
          "body": "아래 한 줄을 실행하고 파일 이름 아래의 실제 본문을 읽으세요. 나의 판단과 이유, 수행한 범위, 미검증 항목이 저장되어 있는지 확인합니다.",
          "why": "파일 존재와 내용 읽기를 함께 확인합니다. 자동으로 학습 완료를 판정하는 명령은 아닙니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result design"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요] 뒤에 08_실습산출물/02_과정기획_내결과.md와 본문이 나옵니다. 오류 또는 비어 있는 본문이면 완료 체크를 하지 않습니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요] 또는 파일 읽기 오류가 나와요.",
              "instruction": "오류가 가리킨 파일을 편집기에서 확인하세요. 저장 누락이면 AI 초안 단계로 돌아가 같은 개인 파일에 저장합니다. DRM·권한 문제면 강사에게 실제 오류를 보여 주세요.",
              "target": "design-draft"
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/02_과정기획_내결과.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "design-check-changes",
          "legacyIndex": 5,
          "title": "이번 작업에서 바뀐 파일 이름을 확인한다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보이고, 개인 결과의 본문을 읽었습니다.",
          "body": "아래 한 줄을 실행하세요. 이번 개인 결과·개인 HTML 외에 원본 CSV나 예시답안이 바뀌었는지 파일 이름을 읽습니다.",
          "why": "기존 작업을 보존하면서 의도한 파일에만 내 결과가 남았는지 점검합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 개인 파일 앞의 ??는 아직 Git이 추적하지 않는 파일이라는 뜻입니다. 새 파일은 git diff에 나오지 않아도 정상입니다. 기존 변경이 있다면 이번 작업과 구분하고 임의로 되돌리지 않습니다.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분하세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인합니다. reset·clean 같은 일괄 복구 명령은 실행하지 않습니다."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있습니다. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인하세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
        },
        {
          "id": "design-read-handoff",
          "legacyIndex": 5,
          "title": "개발에 넘길 기능의 완료 기준을 읽는다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "내 기획안 08_실습산출물/02_과정기획_내결과.md가 열려 있습니다.",
          "body": "기획안의 개발 인계 부분에서 “미답변 목록·건수·답변 후 갱신”을 확인하세요. 불명확하면 확인할 행동을 한 줄 덧붙이고 Ctrl+S로 저장합니다.",
          "why": "다음 개발 단계에서 무엇이 동작하면 완료인지 기준을 갖고 시작합니다.",
          "commands": [],
          "expected": "전체 질문과 과제를 구분하며, 답변 저장 후 미답변 수와 목록이 함께 바뀌어야 한다는 요구가 남습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "다음 단계 인계"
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
        "내 요구분석 파일이 없거나 비어 있으면 01 단계로 돌아가 직접 작성·저장한다. 이전 단계 예시는 내 결과를 작성한 뒤 비교하는 자료이며 선행 개인 결과를 대신하지 않는다.",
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
          "id": "development-prepare-copy",
          "legacyIndex": 0,
          "title": "기본 화면의 개인 사본을 준비한다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보이고 HRDLecture 폴더에 있습니다.",
          "body": "아래 한 줄을 실행하세요. 도우미가 내 기획안을 읽은 다음 기본 화면을 같은 폴더의 개인 사본으로 복사합니다.",
          "why": "원본을 보존하고 공통 데이터 JS와의 상대경로를 유지합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" prepare-development"
            }
          ],
          "expected": "[개인 사본 생성] 또는 [기존 개인 사본 보존] 뒤에 03_개발/02_기본화면_내수정.html이 나옵니다. 파일을 만들었다고 기능까지 구현된 것은 아닙니다.",
          "recovery": [
            {
              "symptom": "앞 단계 결과를 읽지 못했다고 나와요.",
              "instruction": "설계 단계의 02_과정기획_내결과.md를 먼저 저장하세요. 예시 기획안을 개인 결과로 대신 복사하지 않습니다."
            },
            {
              "symptom": "기존 개인 사본 보존이라고 나와요.",
              "instruction": "이미 작성한 파일을 그대로 이어서 사용합니다. 다시 복사하거나 덮어쓸 필요가 없습니다."
            }
          ],
          "group": "개인 사본 준비",
          "terminal": "command"
        },
        {
          "id": "development-open-copy",
          "legacyIndex": 0,
          "title": "수정할 개인 HTML을 편집기에서 확인한다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "개인 사본 준비가 성공했습니다.",
          "body": "Ctrl+P로 03_개발/02_기본화면_내수정.html을 여세요. 편집기 탭의 파일 이름에 “내수정”이 들어 있는지 확인합니다.",
          "why": "기본 원본이나 완성 예시를 잘못 수정하지 않도록 대상을 고정합니다.",
          "commands": [],
          "expected": "개인 HTML의 코드가 보입니다. 02_기본화면.html·04_완성화면.html·06_실습화면_데이터.js는 수정 대상이 아닙니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "개인 사본 준비"
        },
        {
          "id": "development-start-ai",
          "legacyIndex": 1,
          "title": "이번 단계의 새 AI 대화를 연다",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "AI 대화 탭을 선택한 상태입니다. 입력줄은 PS로 시작하고 현재 경로 끝은 HRDLecture입니다.",
          "body": "아래 한 줄을 실행하세요. 앞 단계 대화를 이어 쓰지 않고 이번 단계의 새 Codex 대화를 시작합니다.",
          "why": "단계별로 읽을 자료와 저장할 결과를 구분합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 요청 입력창이 나타납니다. 이후 요청문은 이 AI 대화 탭에 넣고, 일반 명령은 명령 실행 탭에 넣습니다.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력하세요. PS가 다시 보이면 위 시작 명령을 실행합니다."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인하세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단합니다."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "development-draft",
          "legacyIndex": 2,
          "title": "미답변 기능 한 가지를 개인 사본에 추가하게 한다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 대화 입력창이 열려 있습니다.",
          "body": "아래 요청문을 AI 대화 입력창에 붙여넣어 보내세요. 응답의 “저장한 파일”과 검토할 쟁점을 읽습니다. 파일 수정 승인을 묻는 경우 요청문에 적힌 개인 파일인지 확인합니다.",
          "why": "AI에게 읽을 근거·판단 범위·저장 위치를 함께 줍니다. 대화에 글이 보이는 것만으로 파일 저장을 대신할 수 없습니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소에서 기본 화면의 개인 사본에 미답변 질문 필터를 추가해 주세요.\n먼저 아래 파일을 직접 읽어 기존 구조를 확인하세요.\n- 08_실습산출물/02_과정기획_내결과.md\n- 03_개발/01_운영웹_요구명세.md\n- 03_개발/02_기본화면_내수정.html\n- 03_개발/06_실습화면_데이터.js\n- 03_개발/03_기능추가_실습.md\n- 03_개발/05_기능확인_체크리스트.md\n- 03_개발/07_기능검증.mjs\n내수정 HTML이 없으면 멈추고 같은 폴더에 기본 화면을 복사하는 단계로 안내하세요.\n수정할 코드는 03_개발/02_기본화면_내수정.html 하나입니다.\n기록할 Markdown은 08_실습산출물/03_기능수정_내기록.md 하나입니다.\n기본 원본 02_기본화면.html, 비교용 04_완성화면.html, 공통 데이터와 CSV는 보존하세요.\n\n실습 A·B·C·D 표식과 filterQuestions()/renderQuestions() 흐름을 읽으세요.\n1. 전체 질문/미답변 버튼, 실제 건수, aria-pressed 선택 표시를 추가하세요.\n2. 전체는 type==='question'인 5건, 미답변은 질문이면서 answered===false인 3건입니다.\n3. 미답변에서 답변 1건 저장 후 목록·버튼·요약이 즉시 3→2로 바뀌게 하세요.\n4. 전체로 돌아가면 같은 질문 ID에 답변이 있고 전체 5건을 유지해야 합니다.\n5. 모두 답변하면 0건과 다음 행동 안내를 보이세요. 과제 1건은 질문 건수에서 제외하세요.\n공백 답변 거부, 확인 후 초기화, 기존 CSV·검색·명부·선택형 답변 보존을 유지하세요.\n같은 폴더의 ./06_실습화면_데이터.js를 classic script로 읽는 file:// 실행을 유지하세요.\n외부 패키지·CDN·서버·API는 추가하지 마세요.\n과정 ID SYN_COURSE_AI_LEADER_2026_01과 고정 집계 240=90+150, 90=74+16, 150=6+144, 초대 96을 유지하세요.\n\nHTML을 저장한 뒤 다음 기존 검사만 실행하세요.\nnode \"03_개발/07_기능검증.mjs\" --candidate \"03_개발/02_기본화면_내수정.html\"\n실행한 명령·종료 결과·수정 이유를 기록 파일에 실제로 저장하세요.\n미실행이면 미실행이라고 쓰고 오류를 숨기지 마세요. 새 검사 파일을 만들지 마세요.\n브라우저 클릭·다운로드·저장 정책은 아직 미검증으로 남기고 제가 관찰해 채울 항목을 마련하세요.\n기존 기록이 있으면 먼저 읽고 보존하세요. Git 커밋과 외부 전송은 수행하지 마세요.\n앞 단계 결과 08_실습산출물/02_과정기획_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라."
            }
          ],
          "expected": "Codex가 허용된 입력을 읽고 08_실습산출물/03_기능수정_내기록.md에 초안을 저장했다고 보고합니다. 앞 단계 결과가 없으면 멈추어야 하며, 확인하지 못한 일은 미검증으로 남깁니다.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청하세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않습니다."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인하세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "development-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "development-test-candidate",
          "legacyIndex": 4,
          "title": "내 수정본을 기존 검사로 실행한다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "AI가 저장을 마쳤습니다. 명령 실행 탭의 PS 입력줄을 선택한 상태입니다.",
          "body": "아래 한 줄을 실행하세요. --candidate 뒤가 내수정 HTML인지 확인하고 출력 마지막의 성공·실패 항목을 읽습니다.",
          "why": "완성 예시가 아니라 내가 수정한 파일의 동작 규칙을 검사합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "node \"03_개발/07_기능검증.mjs\" --candidate \"03_개발/02_기본화면_내수정.html\""
            }
          ],
          "expected": "모든 검사 항목이 통과하면 다음 행동에서 종료코드를 읽습니다. 실패했다면 실제 실패 문구를 보관하고 같은 개인 HTML의 수정을 요청합니다. 브라우저 클릭과 다운로드는 별도 관찰이 필요합니다.",
          "recovery": [
            {
              "symptom": "Cannot find module 또는 파일 없음이 나와요.",
              "instruction": "현재 폴더와 내수정 파일 이름을 확인하세요. 개인 사본이 없으면 준비 행동으로 돌아갑니다.",
              "target": "development-prepare-copy"
            },
            {
              "symptom": "검사 항목이 실패했어요.",
              "instruction": "실패한 항목과 오류 문구를 다음 수정 요청에 넣으세요. 검사 파일이나 완성 예시를 고쳐 통과시켜서는 안 됩니다.",
              "target": "development-review-test"
            }
          ],
          "group": "자동 검사",
          "terminal": "command"
        },
        {
          "id": "development-read-exit-code",
          "legacyIndex": 4,
          "title": "방금 검사의 종료코드를 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "Node 검사 뒤에 PS 입력줄이 다시 나타났고, 다른 외부 명령은 아직 실행하지 않았습니다.",
          "body": "아래 한 줄을 입력하세요. 숫자 0인지 읽고 앞의 검사 출력과 함께 기록합니다.",
          "why": "명령이 끝난 사실과 성공한 사실을 구분합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "$LASTEXITCODE"
            }
          ],
          "expected": "0은 방금 Node 명령이 성공 종료했다는 뜻입니다. 0이 아니면 검사 통과로 쓰지 않습니다. 이 숫자만으로 브라우저에서 직접 조작했다고 판단하지 않습니다.",
          "recovery": [
            {
              "symptom": "아무 값도 안 나오거나 다른 명령을 실행했어요.",
              "instruction": "Node 검사 행동으로 돌아가 다시 실행한 직후 이 값을 읽으세요.",
              "target": "development-test-candidate"
            }
          ],
          "group": "자동 검사",
          "outputExample": "0",
          "terminal": "command"
        },
        {
          "id": "development-review-test",
          "legacyIndex": 2,
          "title": "검사 결과와 내 완료 기준으로 보완을 요청한다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "같은 AI 대화가 열려 있고, 방금 저장된 내 파일에서 검토할 부분을 읽었습니다.",
          "body": "대괄호를 내 실제 검사 출력과 종료코드로 바꾼 뒤 AI 대화로 보내세요. 수정이 이루어졌다면 앞의 검사 행동부터 다시 확인합니다.",
          "why": "초안 생성에서 끝내지 않고 사람이 채택할 기준과 수정 이유를 남깁니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "제가 실행한 검사 결과: [실제 마지막 출력과 종료코드]\n내 판단: 자동 검사 통과와 브라우저 관찰은 별개입니다. 전체 질문 5건·과제 1건을 유지하고, 답변한 같은 질문 ID가 전체 목록에 남아야 합니다.\n실패했다면 실제 오류의 원인을 설명하고 03_개발/02_기본화면_내수정.html만 수정한 뒤 기존 Node 검사를 다시 실행해 주세요.\n이미 통과했다면 이 기준을 구현한 위치와 유지할 이유를 짧게 설명해 주세요.\n검사 명령·실제 결과·수정 또는 유지 이유를 08_실습산출물/03_기능수정_내기록.md에 저장하세요.\n브라우저 조작과 다운로드는 제가 뒤에서 관찰하므로 아직 미검증으로 남기세요. 원본·검사 파일·완성 예시는 수정하지 마세요."
            }
          ],
          "expected": "같은 개인 결과 파일에 수정 전·후 또는 유지한 이유가 기록됩니다. 저장했다는 답변을 확인한 뒤 실제 파일에서도 읽습니다.",
          "recovery": [
            {
              "symptom": "수정할 문제 문장이 없어요.",
              "instruction": "확인한 문장과 유지 이유를 기록하게 하세요. 일부러 오류를 만들어 수정했다고 쓰지 않습니다."
            },
            {
              "symptom": "AI가 앞 단계 파일이나 원본까지 바꾸려고 해요.",
              "instruction": "이번 개인 결과 파일의 허용 범위를 다시 알려 주세요. 다른 파일의 수정안을 적용하지 않고 원래 판단과 근거를 보존합니다."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai"
        },
        {
          "id": "development-exit-ai",
          "legacyIndex": 3,
          "title": "이번 AI 대화를 닫는다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI 대화 탭에 저장 완료 응답이 보이고 실행 중인 명령이 없습니다.",
          "body": "AI 대화 입력창에 /exit를 입력하세요. 명령 실행 탭에는 입력하지 않습니다.",
          "why": "다음 단계는 새로운 입력 범위로 새 대화를 시작합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "같은 AI 대화 탭에 PS로 시작하는 PowerShell 입력줄이 다시 나타납니다.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다리세요. 처리 중인 작업을 임의로 종료하지 않습니다."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태입니다. 다시 실행할 필요 없이 다음 행동으로 이동합니다."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "development-open-personal",
          "legacyIndex": 5,
          "title": "개인 수정 화면을 브라우저에서 연다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보입니다. 브라우저 관찰할 개인 파일 이름을 확인했습니다.",
          "body": "아래 한 줄을 실행하세요. 열린 브라우저 주소의 파일 이름에 02_기본화면_내수정.html이 있는지 확인합니다.",
          "why": "자동 검사와 별도로 실제 버튼·목록·다운로드의 동작을 관찰합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Start-Process -FilePath \"./03_개발/02_기본화면_내수정.html\""
            }
          ],
          "expected": "개인 운영 화면이 나타납니다. 이 화면의 행동은 현재 기기에서 가상 자료로 수행하는 연습입니다.",
          "recovery": [
            {
              "symptom": "파일이 없거나 기능 구현을 마치지 못했어요.",
              "instruction": "내 구현 통과로 표시하지 말고 아래 선택 행동에서 완성 예시를 사용하세요. 실제 파일 경로와 예시검토·내 구현 미완료를 기록합니다.",
              "target": "development-open-example"
            }
          ],
          "group": "브라우저 관찰",
          "terminal": "command"
        },
        {
          "id": "development-open-example",
          "legacyIndex": 5,
          "title": "선택 · 구현을 못 마쳤을 때만 완성 예시를 연다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "개인 구현을 마치지 못해 예시로 관찰을 이어가기로 한 경우입니다. 개인 화면이 정상이라면 이 행동을 건너뜁니다.",
          "body": "예시를 사용할 경우에만 아래 한 줄을 실행하세요. 기록에는 03_개발/04_완성화면.html·EXAMPLE_ONLY·내수정 구현 미완료라고 남깁니다.",
          "why": "시간 안에 구현을 끝내지 못해도 운영 흐름을 관찰하되 내 구현과 예시검토를 구분합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Start-Process -FilePath \"./03_개발/04_완성화면.html\""
            }
          ],
          "expected": "완성 예시가 열립니다. 예시 관찰로 개인 HTML의 검사나 구현을 완료 처리하지 않습니다.",
          "recovery": [
            {
              "symptom": "개인 수정 화면이 정상적으로 열려 있어요.",
              "instruction": "이 선택 명령을 실행하지 말고 개인 화면의 질문·과제 탭으로 이동하세요.",
              "target": "development-questions-tab"
            }
          ],
          "group": "브라우저 관찰",
          "optional": true,
          "terminal": "command",
          "skipTo": "development-questions-tab",
          "skipLabel": "개인 수정 화면이 정상이면 건너뛰기"
        },
        {
          "id": "development-questions-tab",
          "legacyIndex": 5,
          "title": "질문·과제 탭을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "관찰할 운영 화면이 열려 있고 사용한 파일을 구분했습니다.",
          "body": "위쪽 탭에서 “03 질문·과제”를 클릭하세요.",
          "why": "명부가 아닌 질문 응대 화면에서 같은 항목을 관찰합니다.",
          "commands": [],
          "expected": "질문 목록과 질문 건수, 과제 영역, “답변 초기화” 버튼이 보입니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-reset-dialog",
          "legacyIndex": 5,
          "title": "답변 초기화 확인창을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "질문·과제 탭이 열려 있습니다. 기존 답변 중 보관할 관찰 기록이 있다면 이미 내 기록에 남겼습니다.",
          "body": "“답변 초기화”를 클릭하세요. 아직 확인 버튼은 누르지 않습니다.",
          "why": "지금 연 연습 화면의 답변을 초기 상태로 돌릴지 확인합니다. 원본 CSV를 바꾸는 행동은 아닙니다.",
          "commands": [],
          "expected": "초기화 여부를 묻는 확인창이 나타납니다. 바로 초기화되거나 확인창이 없으면 관찰 사실을 기록합니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-confirm-reset",
          "legacyIndex": 5,
          "title": "초기화를 확인한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 초기화 확인창이 열려 있습니다.",
          "body": "확인창의 “확인”을 클릭하세요.",
          "why": "비교할 출발 상태를 같게 만듭니다.",
          "commands": [],
          "expected": "전체 질문 5건·미답변 3건·과제 1건이 보입니다. 다른 값이면 파일 이름과 초기화 결과를 확인하고 예상값을 관찰값으로 대신 쓰지 않습니다.",
          "recovery": [
            {
              "symptom": "미답변이 3이 아니에요.",
              "instruction": "현재 파일 이름과 필터, 초기화 확인 여부를 확인하세요. 기능 오류라면 실제 값을 기록하고 개인 구현을 보완하거나 예시를 선택합니다.",
              "target": "development-open-example"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-filter-unanswered",
          "legacyIndex": 5,
          "title": "미답변 질문만 표시한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화 후 전체 질문 5건·미답변 3건·과제 1건을 확인했습니다.",
          "body": "“미답변 3” 버튼을 클릭하세요.",
          "why": "답변이 필요한 질문과 별도 과제를 구분합니다.",
          "commands": [],
          "expected": "미답변 질문 3건만 보이고 버튼의 선택 표시가 바뀝니다. 과제 1건은 질문 건수에 포함되지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-first-answer-open",
          "legacyIndex": 5,
          "title": "첫 미답변 질문의 답변 입력칸을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "미답변 목록이 보입니다.",
          "body": "첫 미답변 질문에서 “답변 작성”을 클릭하세요. 질문 위의 질문 ID(post_id)·리더 ID와 원문을 읽습니다.",
          "why": "건수만 줄이는 대신 어떤 사람의 어떤 질문에 답했는지 연결합니다.",
          "commands": [],
          "expected": "해당 질문의 답변 입력칸과 “답변 저장” 버튼이 보입니다. ID와 원문 요지를 기록할 수 있습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-first-answer-write",
          "legacyIndex": 5,
          "title": "첫 미답변 질문에 맞는 답변을 쓴다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "해당 질문의 답변 입력칸이 열려 있습니다.",
          "body": "입력칸에 질문 원문에 맞는 답변과 다음 행동을 적으세요. 확정하지 않은 담당·시간·지원은 확정 필요로 남깁니다.",
          "why": "실제 질문과 연결된 운영 응대를 연습합니다.",
          "commands": [],
          "expected": "내가 작성한 답변이 입력칸에 보입니다. 아직 저장 전이므로 미답변 수는 변하지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-first-answer-save",
          "legacyIndex": 5,
          "title": "첫 미답변 질문의 답변을 저장한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 입력칸에 내가 작성한 문장이 보입니다.",
          "body": "그 질문의 “답변 저장” 버튼을 클릭하세요.",
          "why": "답변 저장이 목록·버튼·요약을 함께 갱신하는지 봅니다.",
          "commands": [],
          "expected": "해당 질문은 미답변 목록에서 사라지고 미답변 수가 2건이 됩니다. 버튼·요약·목록 수가 다르면 실제 관찰값을 기록합니다.",
          "recovery": [
            {
              "symptom": "버튼 수와 목록 수가 달라요.",
              "instruction": "기대값으로 기록을 채우지 말고 어느 값이 다른지 남기세요. 개인 구현이라면 같은 후보 파일의 갱신 기능을 보완하고 다시 검사합니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-check-all",
          "legacyIndex": 5,
          "title": "전체 질문에서 같은 ID의 답변을 확인한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "한 건을 답변해 미답변이 2건인 상태입니다.",
          "body": "“전체 질문” 버튼을 클릭하세요. 방금 답한 질문 ID를 찾아 답변을 읽습니다.",
          "why": "필터가 질문을 지우는 기능이 아니라 보여 줄 목록을 바꾸는 기능인지 확인합니다.",
          "commands": [],
          "expected": "전체는 여전히 5건이고, 같은 질문 ID에 내가 저장한 답변이 보입니다. 과제는 별도 1건입니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-filter-remaining",
          "legacyIndex": 5,
          "title": "남은 미답변 목록으로 돌아간다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "전체 질문에서 방금 답한 ID를 확인했습니다.",
          "body": "“미답변 2” 버튼을 클릭하세요.",
          "why": "남은 두 질문을 답한 뒤 0건 상태를 확인합니다.",
          "commands": [],
          "expected": "처리하지 않은 두 질문만 보입니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-second-answer-open",
          "legacyIndex": 5,
          "title": "남은 첫 질문의 답변 입력칸을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "미답변 목록이 보입니다.",
          "body": "남은 첫 질문에서 “답변 작성”을 클릭하세요. 질문 위의 질문 ID(post_id)·리더 ID와 원문을 읽습니다.",
          "why": "건수만 줄이는 대신 어떤 사람의 어떤 질문에 답했는지 연결합니다.",
          "commands": [],
          "expected": "해당 질문의 답변 입력칸과 “답변 저장” 버튼이 보입니다. ID와 원문 요지를 기록할 수 있습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-second-answer-write",
          "legacyIndex": 5,
          "title": "남은 첫 질문에 맞는 답변을 쓴다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "해당 질문의 답변 입력칸이 열려 있습니다.",
          "body": "입력칸에 질문 원문에 맞는 답변과 다음 행동을 적으세요. 확정하지 않은 담당·시간·지원은 확정 필요로 남깁니다.",
          "why": "실제 질문과 연결된 운영 응대를 연습합니다.",
          "commands": [],
          "expected": "내가 작성한 답변이 입력칸에 보입니다. 아직 저장 전이므로 미답변 수는 변하지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-second-answer-save",
          "legacyIndex": 5,
          "title": "남은 첫 질문의 답변을 저장한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 입력칸에 내가 작성한 문장이 보입니다.",
          "body": "그 질문의 “답변 저장” 버튼을 클릭하세요.",
          "why": "답변 저장이 목록·버튼·요약을 함께 갱신하는지 봅니다.",
          "commands": [],
          "expected": "해당 질문은 미답변 목록에서 사라지고 미답변 수가 1건이 됩니다. 버튼·요약·목록 수가 다르면 실제 관찰값을 기록합니다.",
          "recovery": [
            {
              "symptom": "버튼 수와 목록 수가 달라요.",
              "instruction": "기대값으로 기록을 채우지 말고 어느 값이 다른지 남기세요. 개인 구현이라면 같은 후보 파일의 갱신 기능을 보완하고 다시 검사합니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-third-answer-open",
          "legacyIndex": 5,
          "title": "마지막 미답변 질문의 답변 입력칸을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "미답변 목록이 보입니다.",
          "body": "마지막 미답변 질문에서 “답변 작성”을 클릭하세요. 질문 위의 질문 ID(post_id)·리더 ID와 원문을 읽습니다.",
          "why": "건수만 줄이는 대신 어떤 사람의 어떤 질문에 답했는지 연결합니다.",
          "commands": [],
          "expected": "해당 질문의 답변 입력칸과 “답변 저장” 버튼이 보입니다. ID와 원문 요지를 기록할 수 있습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-third-answer-write",
          "legacyIndex": 5,
          "title": "마지막 미답변 질문에 맞는 답변을 쓴다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "해당 질문의 답변 입력칸이 열려 있습니다.",
          "body": "입력칸에 질문 원문에 맞는 답변과 다음 행동을 적으세요. 확정하지 않은 담당·시간·지원은 확정 필요로 남깁니다.",
          "why": "실제 질문과 연결된 운영 응대를 연습합니다.",
          "commands": [],
          "expected": "내가 작성한 답변이 입력칸에 보입니다. 아직 저장 전이므로 미답변 수는 변하지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-third-answer-save",
          "legacyIndex": 5,
          "title": "마지막 미답변 질문의 답변을 저장한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 입력칸에 내가 작성한 문장이 보입니다.",
          "body": "그 질문의 “답변 저장” 버튼을 클릭하세요.",
          "why": "답변 저장이 목록·버튼·요약을 함께 갱신하는지 봅니다.",
          "commands": [],
          "expected": "해당 질문은 미답변 목록에서 사라지고 미답변 수가 0건이 됩니다. 버튼·요약·목록 수가 다르면 실제 관찰값을 기록합니다. “미답변 질문이 없습니다”와 전체 질문에서 확인하라는 안내가 보여야 합니다.",
          "recovery": [
            {
              "symptom": "버튼 수와 목록 수가 달라요.",
              "instruction": "기대값으로 기록을 채우지 말고 어느 값이 다른지 남기세요. 개인 구현이라면 같은 후보 파일의 갱신 기능을 보완하고 다시 검사합니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-reset-cancel-dialog",
          "legacyIndex": 5,
          "title": "초기화 취소를 시험할 확인창을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "모든 질문을 답해 미답변 0건 안내가 보입니다.",
          "body": "“답변 초기화”를 클릭하세요.",
          "why": "취소하면 기존 답변을 보존하는지 확인합니다.",
          "commands": [],
          "expected": "초기화 확인창이 보입니다. 다음 행동에서는 취소를 선택합니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-cancel-reset",
          "legacyIndex": 5,
          "title": "초기화를 취소한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화 확인창이 열려 있습니다.",
          "body": "“취소”를 클릭하세요.",
          "why": "되돌릴 수 없는 초기화를 실수로 진행하지 않도록 확인창의 동작을 점검합니다.",
          "commands": [],
          "expected": "미답변 0건과 기존 답변이 유지됩니다. 취소했는데 3건으로 바뀌면 오류로 기록합니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-reset-again-dialog",
          "legacyIndex": 5,
          "title": "공백 답변 검사를 위해 초기화 창을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화를 취소해 미답변 0건을 유지한 화면입니다.",
          "body": "“답변 초기화”를 다시 클릭하세요.",
          "why": "빈 답변이 거부되는지 초기 상태에서 확인합니다.",
          "commands": [],
          "expected": "초기화 확인창이 다시 보입니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-confirm-reset-again",
          "legacyIndex": 5,
          "title": "다시 초기화해 미답변 3건으로 돌린다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화 확인창이 열려 있습니다.",
          "body": "“확인”을 클릭하세요.",
          "why": "초기화 확인을 선택하면 실제로 답변 상태가 돌아오는지 확인합니다.",
          "commands": [],
          "expected": "미답변 3건이 됩니다. 전체 질문은 5건, 과제는 1건을 유지합니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-blank-answer-open",
          "legacyIndex": 5,
          "title": "미답변의 빈 입력칸을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화한 미답변 질문이 보입니다.",
          "body": "아직 답하지 않은 질문의 “답변 작성”을 클릭하세요.",
          "why": "공백 저장을 검사할 대상을 고릅니다.",
          "commands": [],
          "expected": "아무 글도 입력하지 않은 답변 입력칸이 보입니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-reject-blank",
          "legacyIndex": 5,
          "title": "아무 글 없이 저장해 거부되는지 본다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 입력칸이 비어 있습니다.",
          "body": "빈 상태에서 “답변 저장”을 클릭하세요.",
          "why": "내용 없는 응대를 답변 완료로 처리하지 않아야 합니다.",
          "commands": [],
          "expected": "빈 답변을 입력하라는 안내가 나오고 미답변 3건이 유지됩니다. 브라우저의 기본 입력 안내나 화면 오류 안내 중 실제 표시된 방식을 기록합니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-record-observations",
          "legacyIndex": 5,
          "title": "브라우저 관찰을 내 기록에 저장한다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "브라우저 조작을 마쳤고 어떤 파일을 사용했는지 알고 있습니다.",
          "body": "Ctrl+P로 08_실습산출물/03_기능수정_내기록.md를 여세요. 아래 항목에 실제 관찰값을 적고 Ctrl+S로 저장합니다. 기존 AI 검사 기록은 보존하세요.",
          "why": "자동 검사·사람의 관찰·예시검토·미검증을 구분해 다음 운영 단계로 넘깁니다.",
          "commands": [],
          "expected": "사용 파일·날짜·브라우저, 실제 3→2→0 변화, 같은 ID의 답변, 초기화 취소·확인, 공백 답변 거부가 기록됩니다. 못 한 항목은 미검증으로 남습니다.",
          "recovery": [
            {
              "symptom": "기록 파일이 아직 없어요.",
              "instruction": "AI 초안 요청으로 돌아가 실제 수행 범위와 예시검토 여부를 알려 주세요. 03_기능수정_내기록.md를 먼저 저장하게 한 다음 관찰을 적습니다.",
              "target": "development-draft"
            }
          ],
          "group": "관찰 기록",
          "outputExample": "사용 파일 / 브라우저 / 관찰 날짜: (실제 값)\n실행 범위: 직접 구현 또는 EXAMPLE_ONLY·내 구현 미완료\n질문 ID / 리더 ID / 내 답변: (실제 값)\n미답변 전후 / 전체 질문 / 과제: (실제 값)\n0건 안내 / 초기화 취소·확인 / 공백 거부: (실제 결과 또는 미검증)\n다음에 보완할 일: (내 판단)"
        },
        {
          "id": "development-read-result",
          "legacyIndex": 6,
          "title": "저장된 결과의 실제 본문을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보입니다. Codex 입력창이 아닙니다.",
          "body": "아래 한 줄을 실행하고 파일 이름 아래의 실제 본문을 읽으세요. 나의 판단과 이유, 수행한 범위, 미검증 항목이 저장되어 있는지 확인합니다.",
          "why": "파일 존재와 내용 읽기를 함께 확인합니다. 자동으로 학습 완료를 판정하는 명령은 아닙니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result development"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요] 뒤에 08_실습산출물/03_기능수정_내기록.md와 본문이 나옵니다. 오류 또는 비어 있는 본문이면 완료 체크를 하지 않습니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요] 또는 파일 읽기 오류가 나와요.",
              "instruction": "오류가 가리킨 파일을 편집기에서 확인하세요. 저장 누락이면 AI 초안 단계로 돌아가 같은 개인 파일에 저장합니다. DRM·권한 문제면 강사에게 실제 오류를 보여 주세요.",
              "target": "development-draft"
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/03_기능수정_내기록.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "development-check-changes",
          "legacyIndex": 6,
          "title": "이번 작업에서 바뀐 파일 이름을 확인한다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보이고, 개인 결과의 본문을 읽었습니다.",
          "body": "아래 한 줄을 실행하세요. 이번 개인 결과·개인 HTML 외에 원본 CSV나 예시답안이 바뀌었는지 파일 이름을 읽습니다.",
          "why": "기존 작업을 보존하면서 의도한 파일에만 내 결과가 남았는지 점검합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 개인 파일 앞의 ??는 아직 Git이 추적하지 않는 파일이라는 뜻입니다. 새 파일은 git diff에 나오지 않아도 정상입니다. 기존 변경이 있다면 이번 작업과 구분하고 임의로 되돌리지 않습니다.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분하세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인합니다. reset·clean 같은 일괄 복구 명령은 실행하지 않습니다."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있습니다. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인하세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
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
          "id": "operations-inspect",
          "legacyIndex": 0,
          "title": "실제 출결과 세 가지 분모을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에 PS로 시작하는 입력줄이 보이고, 현재 폴더가 HRDLecture입니다. AI 대화 탭은 선택하지 않습니다.",
          "body": "아래 한 줄을 붙여넣고 Enter를 누르세요. 출력이 끝나 PS 입력줄이 다시 나타날 때까지 기다립니다.",
          "why": "긴 집계 코드를 작성하는 대신, 허용된 원본을 실제로 읽고 해석할 근거를 확인합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" inspect operations"
            }
          ],
          "expected": "전체 240·초대 96·참석 90·불참 150·수료 74·부분참석 미수료 16·초대 후 불참 6·미초대 144가 나옵니다. 37.50%, 93.75%, 82.22%는 서로 분모가 다릅니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요]가 나와요.",
              "instruction": "마지막 오류에 적힌 파일을 확인하세요. 앞 단계 개인 결과가 없거나 비어 있으면 해당 단계로 돌아가 먼저 저장합니다. 원본 수치를 예상값에 맞춰 고치지 않습니다."
            },
            {
              "symptom": "파일을 찾지 못하거나 명령을 알아듣지 못해요.",
              "instruction": "VS Code에서 HRDLecture 폴더를 열었는지, 명령 실행 탭의 입력줄이 PS인지 확인하세요. Python 오류이면 00 준비의 Python 버전 확인으로 돌아갑니다."
            }
          ],
          "group": "근거 확인",
          "outputExample": "전체 리더 대비 참석 비율: 90 / 240 = 37.50%\n초대자 중 참석률: 90 / 96 = 93.75%\n참석자 중 수료율: 74 / 90 = 82.22%",
          "terminal": "command"
        },
        {
          "id": "operations-open-personal",
          "legacyIndex": 1,
          "title": "개인 수정 화면을 브라우저에서 연다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보입니다. 브라우저 관찰할 개인 파일 이름을 확인했습니다.",
          "body": "아래 한 줄을 실행하세요. 열린 브라우저 주소의 파일 이름에 02_기본화면_내수정.html이 있는지 확인합니다.",
          "why": "자동 검사와 별도로 실제 버튼·목록·다운로드의 동작을 관찰합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Start-Process -FilePath \"./03_개발/02_기본화면_내수정.html\""
            }
          ],
          "expected": "개인 운영 화면이 나타납니다. 이 화면의 행동은 현재 기기에서 가상 자료로 수행하는 연습입니다.",
          "recovery": [
            {
              "symptom": "파일이 없거나 기능 구현을 마치지 못했어요.",
              "instruction": "내 구현 통과로 표시하지 말고 아래 선택 행동에서 완성 예시를 사용하세요. 실제 파일 경로와 예시검토·내 구현 미완료를 기록합니다.",
              "target": "operations-open-example"
            }
          ],
          "group": "브라우저 관찰",
          "terminal": "command"
        },
        {
          "id": "operations-open-example",
          "legacyIndex": 1,
          "title": "선택 · 구현을 못 마쳤을 때만 완성 예시를 연다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "개인 구현을 마치지 못해 예시로 관찰을 이어가기로 한 경우입니다. 개인 화면이 정상이라면 이 행동을 건너뜁니다.",
          "body": "예시를 사용할 경우에만 아래 한 줄을 실행하세요. 기록에는 03_개발/04_완성화면.html·EXAMPLE_ONLY·내수정 구현 미완료라고 남깁니다.",
          "why": "시간 안에 구현을 끝내지 못해도 운영 흐름을 관찰하되 내 구현과 예시검토를 구분합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Start-Process -FilePath \"./03_개발/04_완성화면.html\""
            }
          ],
          "expected": "완성 예시가 열립니다. 예시 관찰로 개인 HTML의 검사나 구현을 완료 처리하지 않습니다.",
          "recovery": [
            {
              "symptom": "개인 수정 화면이 정상적으로 열려 있어요.",
              "instruction": "이 선택 명령을 실행하지 말고 개인 화면의 질문·과제 탭으로 이동하세요.",
              "target": "operations-questions-tab"
            }
          ],
          "group": "브라우저 관찰",
          "optional": true,
          "terminal": "command",
          "skipTo": "operations-questions-tab",
          "skipLabel": "개인 수정 화면이 정상이면 건너뛰기"
        },
        {
          "id": "operations-questions-tab",
          "legacyIndex": 1,
          "title": "질문·과제 탭을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "관찰할 운영 화면이 열려 있고 사용한 파일을 구분했습니다.",
          "body": "위쪽 탭에서 “03 질문·과제”를 클릭하세요.",
          "why": "명부가 아닌 질문 응대 화면에서 같은 항목을 관찰합니다.",
          "commands": [],
          "expected": "질문 목록과 질문 건수, 과제 영역, “답변 초기화” 버튼이 보입니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-reset-dialog",
          "legacyIndex": 1,
          "title": "답변 초기화 확인창을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "질문·과제 탭이 열려 있습니다. 기존 답변 중 보관할 관찰 기록이 있다면 이미 내 기록에 남겼습니다.",
          "body": "“답변 초기화”를 클릭하세요. 아직 확인 버튼은 누르지 않습니다.",
          "why": "지금 연 연습 화면의 답변을 초기 상태로 돌릴지 확인합니다. 원본 CSV를 바꾸는 행동은 아닙니다.",
          "commands": [],
          "expected": "초기화 여부를 묻는 확인창이 나타납니다. 바로 초기화되거나 확인창이 없으면 관찰 사실을 기록합니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-confirm-reset",
          "legacyIndex": 1,
          "title": "초기화를 확인한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 초기화 확인창이 열려 있습니다.",
          "body": "확인창의 “확인”을 클릭하세요.",
          "why": "비교할 출발 상태를 같게 만듭니다.",
          "commands": [],
          "expected": "전체 질문 5건·미답변 3건·과제 1건이 보입니다. 다른 값이면 파일 이름과 초기화 결과를 확인하고 예상값을 관찰값으로 대신 쓰지 않습니다.",
          "recovery": [
            {
              "symptom": "미답변이 3이 아니에요.",
              "instruction": "현재 파일 이름과 필터, 초기화 확인 여부를 확인하세요. 기능 오류라면 실제 값을 기록하고 개인 구현을 보완하거나 예시를 선택합니다.",
              "target": "operations-open-example"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-filter-unanswered",
          "legacyIndex": 1,
          "title": "미답변 질문만 표시한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화 후 전체 질문 5건·미답변 3건·과제 1건을 확인했습니다.",
          "body": "“미답변 3” 버튼을 클릭하세요.",
          "why": "답변이 필요한 질문과 별도 과제를 구분합니다.",
          "commands": [],
          "expected": "미답변 질문 3건만 보이고 버튼의 선택 표시가 바뀝니다. 과제 1건은 질문 건수에 포함되지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-first-answer-open",
          "legacyIndex": 1,
          "title": "응대할 미답변 질문의 답변 입력칸을 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "미답변 목록이 보입니다.",
          "body": "응대할 미답변 질문에서 “답변 작성”을 클릭하세요. 질문 위의 질문 ID(post_id)·리더 ID와 원문을 읽습니다.",
          "why": "건수만 줄이는 대신 어떤 사람의 어떤 질문에 답했는지 연결합니다.",
          "commands": [],
          "expected": "해당 질문의 답변 입력칸과 “답변 저장” 버튼이 보입니다. ID와 원문 요지를 기록할 수 있습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-first-answer-write",
          "legacyIndex": 1,
          "title": "응대할 미답변 질문에 맞는 답변을 쓴다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "해당 질문의 답변 입력칸이 열려 있습니다.",
          "body": "입력칸에 질문 원문에 맞는 답변과 다음 행동을 적으세요. 확정하지 않은 담당·시간·지원은 확정 필요로 남깁니다.",
          "why": "실제 질문과 연결된 운영 응대를 연습합니다.",
          "commands": [],
          "expected": "내가 작성한 답변이 입력칸에 보입니다. 아직 저장 전이므로 미답변 수는 변하지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-first-answer-save",
          "legacyIndex": 1,
          "title": "응대할 미답변 질문의 답변을 저장한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 입력칸에 내가 작성한 문장이 보입니다.",
          "body": "그 질문의 “답변 저장” 버튼을 클릭하세요.",
          "why": "답변 저장이 목록·버튼·요약을 함께 갱신하는지 봅니다.",
          "commands": [],
          "expected": "해당 질문은 미답변 목록에서 사라지고 미답변 수가 2건이 됩니다. 버튼·요약·목록 수가 다르면 실제 관찰값을 기록합니다.",
          "recovery": [
            {
              "symptom": "버튼 수와 목록 수가 달라요.",
              "instruction": "기대값으로 기록을 채우지 말고 어느 값이 다른지 남기세요. 개인 구현이라면 같은 후보 파일의 갱신 기능을 보완하고 다시 검사합니다."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-roster-tab",
          "legacyIndex": 1,
          "title": "전체 리더 명부를 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "질문 한 건을 답하고 질문 ID·리더 ID·답변·전후 건수를 확인했습니다.",
          "body": "위쪽의 “02 전체 리더” 탭을 클릭하세요.",
          "why": "실제 참석 명부를 조건에 맞춰 내보내기 위해 명부 화면으로 이동합니다.",
          "commands": [],
          "expected": "참석·수료 구분, 사업 맥락, 검색어 입력칸과 명부 표가 보입니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "명부 내보내기"
        },
        {
          "id": "operations-attendee-filter",
          "legacyIndex": 1,
          "title": "참석한 리더 조건을 선택한다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "전체 리더 탭의 참석·수료 구분 선택상자가 보입니다.",
          "body": "참석·수료 구분에서 “교육 참석” 항목을 선택하세요. 다른 조건은 다음 행동에서 확인합니다.",
          "why": "전체 240명이 아니라 참석 90명을 대상으로 내보냅니다.",
          "commands": [],
          "expected": "참석 조건이 선택됩니다. 이전 검색어나 사업 맥락이 남아 있으면 아직 90명이 아닐 수 있습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "명부 내보내기"
        },
        {
          "id": "operations-context-filter",
          "legacyIndex": 1,
          "title": "사업 맥락을 전체로 맞춘다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "교육 참석 조건을 선택한 명부 화면입니다.",
          "body": "사업 맥락 선택상자를 “모든 사업 맥락”으로 맞추세요.",
          "why": "특정 맥락으로 좁혀진 명부를 전체 참석 명부로 오해하지 않습니다.",
          "commands": [],
          "expected": "사업 맥락 필터가 모든 사업 맥락을 가리킵니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "명부 내보내기"
        },
        {
          "id": "operations-clear-search",
          "legacyIndex": 1,
          "title": "검색어를 비운다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "교육 참석·모든 사업 맥락 조건이 선택되어 있습니다.",
          "body": "검색어 입력칸의 내용을 지우세요. 이미 비어 있으면 그대로 둡니다.",
          "why": "세 가지 조건을 모두 고정한 뒤 실제 행 수를 비교합니다.",
          "commands": [],
          "expected": "조회 결과는 90명입니다. 화면은 한 쪽에 20명만 보여도 CSV에는 현재 조건의 전체 90행을 담아야 합니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "명부 내보내기"
        },
        {
          "id": "operations-download-csv",
          "legacyIndex": 1,
          "title": "현재 조건의 CSV를 내려받는다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "교육 참석·모든 사업 맥락·검색어 없음이며 조회 결과 90명을 확인했습니다.",
          "body": "“현재 조건 CSV 내보내기”를 클릭하세요. 저장 위치를 묻는 창이 나오면 내 기기에서 사용할 폴더에 저장합니다.",
          "why": "눈에 보이는 첫 쪽 20명이 아니라 조회 조건 전체를 파일로 받습니다.",
          "commands": [],
          "expected": "브라우저 다운로드 목록에 CSV가 생깁니다. 이 버튼 클릭만으로 파일 읽기·행 수 확인이 끝난 것은 아닙니다.",
          "recovery": [
            {
              "symptom": "다운로드가 차단되거나 파일이 생기지 않아요.",
              "instruction": "브라우저가 표시한 차단 사유와 회사 저장 정책을 확인하세요. 정책을 우회하지 말고 다운로드·행 수를 미검증으로 기록합니다."
            }
          ],
          "group": "명부 내보내기"
        },
        {
          "id": "operations-show-download",
          "legacyIndex": 2,
          "title": "방금 받은 CSV의 폴더를 연다",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "CSV 내보내기를 누른 브라우저가 열려 있습니다.",
          "body": "Ctrl+J로 다운로드 목록을 열고 방금 받은 CSV의 “폴더에서 표시”를 선택하세요. 브라우저에 따라 폴더 아이콘으로 표시됩니다.",
          "why": "예시 파일 이름 대신 내가 실제로 받은 파일을 찾습니다.",
          "commands": [],
          "expected": "Windows 파일 탐색기에서 방금 다운로드한 CSV가 선택되어 있습니다.",
          "recovery": [
            {
              "symptom": "다운로드 목록에 CSV가 없어요.",
              "instruction": "내보내기 행동에서 실제 파일이 생겼는지 먼저 확인하세요. 받지 못한 파일을 원본 CSV로 대신 검사하지 않습니다.",
              "target": "operations-download-csv"
            }
          ],
          "group": "실제 CSV 확인"
        },
        {
          "id": "operations-ask-csv-path",
          "legacyIndex": 2,
          "title": "CSV 경로를 입력받는 명령을 시작한다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "방금 받은 CSV가 파일 탐색기에 보입니다. VS Code의 명령 실행 탭으로 돌아오면 PS 입력줄이 보입니다. 경로는 다음 행동에서 복사합니다.",
          "body": "아래 한 줄을 먼저 복사해 명령 실행 탭에 붙여넣고 Enter를 누르세요. CSV file path:가 나타나면 입력을 기다리는 상태로 두고 다음 행동으로 이동합니다.",
          "why": "도우미 명령을 먼저 복사·실행한 뒤 실제 경로를 복사하면 클립보드의 경로가 명령으로 덮이지 않습니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" csv (Read-Host \"CSV file path\")"
            }
          ],
          "expected": "CSV file path:가 나타나고 실제 경로 입력을 기다립니다. PS 입력줄로 돌아온 상태가 아닙니다. 이 대기 상태를 유지한 채 파일 탐색기로 이동합니다.",
          "recovery": [
            {
              "symptom": "CSV 파일을 실제로 받지 못했어요.",
              "instruction": "이 명령을 실행하지 않고 다운로드·행 수를 미검증으로 기록하세요. 명령을 시작했다면 명령 실행 탭에서 Ctrl+C로 입력을 취소합니다."
            },
            {
              "symptom": "CSV file path:가 보이지 않고 오류가 나요.",
              "instruction": "명령 실행 탭이 PowerShell인지, 현재 폴더가 HRDLecture인지 확인하세요. 실제 오류를 해결한 뒤 이 명령을 다시 실행합니다."
            },
            {
              "symptom": "CSV file path:가 이미 보여요.",
              "instruction": "명령을 다시 붙여넣지 말고 실제 CSV 경로를 복사하는 행동으로 이동하세요.",
              "target": "operations-copy-csv-path"
            }
          ],
          "group": "실제 CSV 확인",
          "outputExample": "CSV file path:",
          "terminal": "command"
        },
        {
          "id": "operations-copy-csv-path",
          "legacyIndex": 2,
          "title": "실제 CSV의 전체 경로를 복사한다",
          "location": "Windows → 파일 탐색기",
          "surface": "windows",
          "before": "명령 실행 탭은 CSV file path:에서 기다리고 있습니다. 방금 받은 CSV를 선택했던 파일 탐색기도 열려 있습니다.",
          "body": "열어 둔 파일 탐색기로 돌아가 실제 CSV에서 Shift+마우스 오른쪽 버튼을 누르고 “경로로 복사”를 선택하세요. Windows 11에서는 기본 메뉴에 바로 보일 수도 있습니다.",
          "why": "폴더·확장자까지 포함한 실제 파일 경로를 오타 없이 전달합니다.",
          "commands": [],
          "expected": "클립보드에 실제 CSV의 전체 경로가 복사됩니다. 큰따옴표가 앞뒤에 있어도 도우미가 처리합니다. 이제 가이드의 명령 복사 버튼을 다시 누르지 말고 다음 행동으로 이동합니다.",
          "recovery": [
            {
              "symptom": "선택한 파일이나 파일 탐색기가 안 보여요.",
              "instruction": "명령 실행 탭의 입력 대기는 그대로 두세요. 브라우저 다운로드 목록에서 방금 받은 CSV의 폴더를 다시 연 뒤 이 행동으로 돌아와 경로를 복사합니다. 도우미 명령을 다시 복사·실행하지 않습니다."
            },
            {
              "symptom": "명령 실행 탭이 이미 PS 입력줄로 돌아왔어요.",
              "instruction": "경로를 PS 입력줄에 붙여넣지 마세요. 도우미 명령을 다시 시작한 뒤 경로를 다시 복사합니다.",
              "target": "operations-ask-csv-path"
            }
          ],
          "group": "실제 CSV 확인"
        },
        {
          "id": "operations-paste-csv-path",
          "legacyIndex": 2,
          "title": "복사한 실제 경로를 넣고 행 수를 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "실제 CSV 경로가 클립보드에 있고, 명령 실행 탭은 여전히 CSV file path:에서 기다립니다.",
          "body": "명령 실행 탭으로 돌아와 CSV file path: 오른쪽에 Ctrl+V로 실제 경로를 붙여넣으세요. 파일 경로가 보이는지 읽은 뒤 Enter를 누릅니다. 이 행동에는 복사할 명령이 없습니다.",
          "why": "내가 내려받은 파일을 읽었다는 근거와 자료 행 수를 함께 확인합니다.",
          "commands": [],
          "expected": "“실제로 읽은 CSV”의 경로가 내가 받은 파일인지 확인하세요. “헤더를 제외한 자료 행 수: 90”이면 명부 조건과 맞습니다. 20이면 화면 한 쪽만, 다른 값이면 필터·파일을 다시 확인해야 합니다.",
          "recovery": [
            {
              "symptom": "경로 대신 py -3.11로 시작하는 명령이 붙었어요.",
              "instruction": "Enter를 누르지 말고 Ctrl+C로 입력을 취소하세요. 도우미 명령을 다시 실행한 뒤 파일 탐색기에서 경로를 새로 복사합니다.",
              "target": "operations-ask-csv-path"
            },
            {
              "symptom": "[중단 · 확인 필요]가 나오고 PS 입력줄로 돌아왔어요.",
              "instruction": "오류의 파일 경로·존재·읽기 권한을 확인하세요. 해결 후 도우미 명령부터 다시 실행하고 실제 경로를 다시 복사합니다. 오류 상태에서는 행 수를 미검증으로 남깁니다.",
              "target": "operations-ask-csv-path"
            },
            {
              "symptom": "행 수가 90이 아니에요.",
              "instruction": "실제로 읽은 경로와 교육 참석·모든 사업 맥락·검색어 없음 조건을 대조하세요. 파일 내용을 90행으로 고치지 않습니다.",
              "target": "operations-attendee-filter"
            }
          ],
          "group": "실제 CSV 확인",
          "outputExample": "실제로 읽은 CSV: (내가 방금 받은 파일의 전체 경로)\n헤더를 제외한 자료 행 수: 90\n열 이름: …\n[자료 확인 종료]",
          "terminal": "command"
        },
        {
          "id": "operations-start-ai",
          "legacyIndex": 3,
          "title": "이번 단계의 새 AI 대화를 연다",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "AI 대화 탭을 선택한 상태입니다. 입력줄은 PS로 시작하고 현재 경로 끝은 HRDLecture입니다.",
          "body": "아래 한 줄을 실행하세요. 앞 단계 대화를 이어 쓰지 않고 이번 단계의 새 Codex 대화를 시작합니다.",
          "why": "단계별로 읽을 자료와 저장할 결과를 구분합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 요청 입력창이 나타납니다. 이후 요청문은 이 AI 대화 탭에 넣고, 일반 명령은 명령 실행 탭에 넣습니다.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력하세요. PS가 다시 보이면 위 시작 명령을 실행합니다."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인하세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단합니다."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "operations-draft",
          "legacyIndex": 4,
          "title": "운영일지와 대상별 공지 초안을 요청한다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 대화 입력창이 열려 있습니다.",
          "body": "아래 요청문을 AI 대화 입력창에 붙여넣어 보내세요. 응답의 “저장한 파일”과 검토할 쟁점을 읽습니다. 파일 수정 승인을 묻는 경우 요청문에 적힌 개인 파일인지 확인합니다.",
          "why": "AI에게 읽을 근거·판단 범위·저장 위치를 함께 줍니다. 대화에 글이 보이는 것만으로 파일 저장을 대신할 수 없습니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소의 단일 가상 과정 SYN_COURSE_AI_LEADER_2026_01에 대한 운영일지를 작성해 주세요.\n이제 8월 운영 종료 시점입니다. 아래 운영 파일을 직접 읽으세요.\n- 04_운영/01_전체리더_참석현황.csv의 초대·출결·수료 열\n- 04_운영/02_교육참석자_명부.csv\n- 04_운영/03_교육불참자_명부.csv\n- 04_운영/04_출결수료_기록.csv\n- 04_운영/05_차시별출결_기록.csv\n- 04_운영/09_질문과과제_운영기록.csv\n- 04_운영/06_안내와공지_문안.md\n- 08_실습산출물/03_기능수정_내기록.md\n04_운영/01 파일의 사후 퀴즈·추적 평가 열은 이 운영 판단에 사용하지 마세요.\n쓰기 허용 파일: 08_실습산출물/04_운영일지_내결과.md\n기존 결과가 있으면 먼저 읽고 내 관찰을 보존하며 보완하세요.\n\n원본을 집계하여 240=90+150, 초대 96=90+6, 참석 90=74+16, 불참 150=6+144를 확인하세요.\n참석은 attendance_hours>0, 수료는 총 12시간 중 9.6시간 이상입니다.\n집계마다 파일·사용 열을, 비율마다 분자·분모를 적으세요.\n전체 대비 참석 90/240, 초대자 중 참석 90/96, 참석자 중 수료 74/90을 구분하세요.\n차시별 출결 960행과 합산 시간·출결 판정의 관계도 확인 가능한 범위에서 설명하세요.\n\n운영일지에 인원·판정기준·분모, 명부 내보내기 조건과 실제 행 수,\n질문 ID·리더 ID·답변·다음 행동, 질문/미답변 전후 수를 기록할 칸을 만드세요.\n현재 화면에서 제가 관찰한 값은 뒤이어 보내겠습니다. 원본 CSV의 초기값을 새 관찰인 것처럼 쓰지 마세요.\n부분참석·미수료 16명과 초대 후 불참 6명에게 서로 다른 공지 초안을 쓰세요.\n확정되지 않은 시간·담당·지원은 [확정 필요]로 남기고 발송 상태는 미발송 / 문안 작성만으로 적으세요.\n실제 수행·제안·미검증과 평가 단계로 넘길 질문을 구분하세요.\n위 쓰기 허용 파일에 초안을 실제로 저장하고, 추가로 필요한 제 화면 관찰 항목을 보여 주세요.\n원본 CSV·출결·점수는 수정하지 마세요. 메시지 발송, 외부 전송, Git 커밋은 수행하지 마세요.\n앞 단계 결과 08_실습산출물/03_기능수정_내기록.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라."
            }
          ],
          "expected": "Codex가 허용된 입력을 읽고 08_실습산출물/04_운영일지_내결과.md에 초안을 저장했다고 보고합니다. 앞 단계 결과가 없으면 멈추어야 하며, 확인하지 못한 일은 미검증으로 남깁니다.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청하세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않습니다."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인하세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "operations-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "operations-review-log",
          "legacyIndex": 5,
          "title": "관찰칸과 공지 대상이 구분되어 있는지 읽는다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code 편집기가 보입니다. AI가 개인 결과 파일을 저장한 뒤입니다.",
          "body": "Ctrl+P를 누르고 08_실습산출물/04_운영일지_내결과.md를 입력한 다음 Enter로 여세요. 내보내기·질문 처리 칸이 실제 관찰을 기다리는지 확인하세요. 부분참석 미수료 16명과 초대 후 불참 6명의 공지가 다른 목적을 갖는지도 읽습니다.",
          "why": "AI가 실제로 저장한 문장을 사람이 읽고 다음 판단을 고릅니다.",
          "commands": [],
          "expected": "원본의 초기 수와 내 화면 관찰값을 구분할 위치가 보입니다. 공지는 미발송·문안 작성만으로 표시되어 있습니다.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있어요.",
              "instruction": "AI 대화에서 지정한 개인 경로에 저장했는지 확인하세요. 초안 저장 행동으로 돌아가 실제 파일을 먼저 만듭니다.",
              "target": "operations-draft"
            }
          ],
          "group": "사람의 검토"
        },
        {
          "id": "operations-save-observations",
          "legacyIndex": 5,
          "title": "내 화면 관찰값으로 일지를 보완한다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "같은 AI 대화가 열려 있고, 방금 저장된 내 파일에서 검토할 부분을 읽었습니다.",
          "body": "대괄호를 실제 파일·질문 ID·내 답변·전후 건수·다운로드 조건과 행 수로 바꿔 보내세요. 실행하지 못한 항목은 미검증이라고 씁니다. 예시 화면이면 EXAMPLE_ONLY·내 구현 미완료를 함께 남기세요.",
          "why": "초안 생성에서 끝내지 않고 사람이 채택할 기준과 수정 이유를 남깁니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "제 실제 운영 관찰을 반영해 08_실습산출물/04_운영일지_내결과.md를 저장해 주세요.\n사용 화면: [실제로 연 파일]\n답변한 질문 ID / 리더 ID: [실제 값]\n질문 요지 / 내가 저장한 답변 / 다음 행동: [실제 내용]\n전체 질문 전→후: [실제 값 또는 미검증]\n미답변 전→후: [실제 값 또는 미검증]\n명부 내보내기 조건 / 자료 행 수: [실제 값 또는 미검증]\n추가 미검증 항목: [내용]\n공지는 문안 작성만 했고 발송하지 않았습니다.\n제 관찰과 원본 CSV의 초기 상태를 구분하고, 기대값과 다르면 보완 필요로 남겨 주세요."
            }
          ],
          "expected": "같은 개인 결과 파일에 수정 전·후 또는 유지한 이유가 기록됩니다. 저장했다는 답변을 확인한 뒤 실제 파일에서도 읽습니다.",
          "recovery": [
            {
              "symptom": "수정할 문제 문장이 없어요.",
              "instruction": "확인한 문장과 유지 이유를 기록하게 하세요. 일부러 오류를 만들어 수정했다고 쓰지 않습니다."
            },
            {
              "symptom": "AI가 앞 단계 파일이나 원본까지 바꾸려고 해요.",
              "instruction": "이번 개인 결과 파일의 허용 범위를 다시 알려 주세요. 다른 파일의 수정안을 적용하지 않고 원래 판단과 근거를 보존합니다."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai"
        },
        {
          "id": "operations-exit-ai",
          "legacyIndex": 6,
          "title": "이번 AI 대화를 닫는다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI 대화 탭에 저장 완료 응답이 보이고 실행 중인 명령이 없습니다.",
          "body": "AI 대화 입력창에 /exit를 입력하세요. 명령 실행 탭에는 입력하지 않습니다.",
          "why": "다음 단계는 새로운 입력 범위로 새 대화를 시작합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "같은 AI 대화 탭에 PS로 시작하는 PowerShell 입력줄이 다시 나타납니다.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다리세요. 처리 중인 작업을 임의로 종료하지 않습니다."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태입니다. 다시 실행할 필요 없이 다음 행동으로 이동합니다."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "operations-read-result",
          "legacyIndex": 7,
          "title": "저장된 결과의 실제 본문을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보입니다. Codex 입력창이 아닙니다.",
          "body": "아래 한 줄을 실행하고 파일 이름 아래의 실제 본문을 읽으세요. 나의 판단과 이유, 수행한 범위, 미검증 항목이 저장되어 있는지 확인합니다.",
          "why": "파일 존재와 내용 읽기를 함께 확인합니다. 자동으로 학습 완료를 판정하는 명령은 아닙니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result operations"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요] 뒤에 08_실습산출물/04_운영일지_내결과.md와 본문이 나옵니다. 오류 또는 비어 있는 본문이면 완료 체크를 하지 않습니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요] 또는 파일 읽기 오류가 나와요.",
              "instruction": "오류가 가리킨 파일을 편집기에서 확인하세요. 저장 누락이면 AI 초안 단계로 돌아가 같은 개인 파일에 저장합니다. DRM·권한 문제면 강사에게 실제 오류를 보여 주세요.",
              "target": "operations-draft"
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/04_운영일지_내결과.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "operations-check-changes",
          "legacyIndex": 7,
          "title": "이번 작업에서 바뀐 파일 이름을 확인한다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보이고, 개인 결과의 본문을 읽었습니다.",
          "body": "아래 한 줄을 실행하세요. 이번 개인 결과·개인 HTML 외에 원본 CSV나 예시답안이 바뀌었는지 파일 이름을 읽습니다.",
          "why": "기존 작업을 보존하면서 의도한 파일에만 내 결과가 남았는지 점검합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 개인 파일 앞의 ??는 아직 Git이 추적하지 않는 파일이라는 뜻입니다. 새 파일은 git diff에 나오지 않아도 정상입니다. 기존 변경이 있다면 이번 작업과 구분하고 임의로 되돌리지 않습니다.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분하세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인합니다. reset·clean 같은 일괄 복구 명령은 실행하지 않습니다."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있습니다. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인하세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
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
          "id": "evaluation-inspect",
          "legacyIndex": 0,
          "title": "분석 결과와 원문 연결을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에 PS로 시작하는 입력줄이 보이고, 현재 폴더가 HRDLecture입니다. AI 대화 탭은 선택하지 않습니다.",
          "body": "아래 한 줄을 붙여넣고 Enter를 누르세요. 출력이 끝나 PS 입력줄이 다시 나타날 때까지 기다립니다.",
          "why": "긴 집계 코드를 작성하는 대신, 허용된 원본을 실제로 읽고 해석할 근거를 확인합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" inspect evaluation"
            }
          ],
          "expected": "실제 결과표의 행·열과 함께 33쌍 → 완전 26쌍·52명·19개 운영단위, 3.98점, 조건부 구간 1.94~6.02점이 나옵니다. 뒤에는 균형·결측·민감도와 의견 원문 대조가 이어집니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요]가 나와요.",
              "instruction": "마지막 오류에 적힌 파일을 확인하세요. 앞 단계 개인 결과가 없거나 비어 있으면 해당 단계로 돌아가 먼저 저장합니다. 원본 수치를 예상값에 맞춰 고치지 않습니다."
            },
            {
              "symptom": "파일을 찾지 못하거나 명령을 알아듣지 못해요.",
              "instruction": "VS Code에서 HRDLecture 폴더를 열었는지, 명령 실행 탭의 입력줄이 PS인지 확인하세요. Python 오류이면 00 준비의 Python 버전 확인으로 돌아갑니다."
            }
          ],
          "group": "근거 확인",
          "outputExample": "고정 매칭 33쌍 → 완전 관측 26쌍·52명·19개 운영단위\ndid_points: 3.98점 | ci95_low~ci95_high: 1.94~6.02점",
          "terminal": "command"
        },
        {
          "id": "evaluation-read-primary",
          "legacyIndex": 0,
          "title": "주 결과의 표본과 단위를 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "inspect evaluation의 출력이 명령 실행 탭에 남아 있습니다.",
          "body": "출력을 위로 올려 comparison_id=primary_post2 부분을 읽으세요. 33쌍에서 26쌍·52명·19개 단위로 줄어든 표본과 did_points의 단위를 확인합니다.",
          "why": "모든 리더 240명이나 수료자 74명을 최종 분석 표본으로 잘못 쓰지 않습니다.",
          "commands": [],
          "expected": "참석자 변화 약 6.49점과 불참자 변화 약 2.51점의 차이가 3.98점입니다. 0~100 척도의 점수 차이이며 3.98% 증가가 아닙니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "결과 읽기",
          "terminal": "command"
        },
        {
          "id": "evaluation-read-diagnostics",
          "legacyIndex": 1,
          "title": "균형·결측·민감도 결과를 구분한다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "같은 도우미 출력의 주 결과를 읽었습니다.",
          "body": "출력에서 “매칭 직후”, “최종표본”, “민감도 확인 근거” 부분을 읽으세요. 최종 표본의 남은 차이를 한 가지 골라 봅니다.",
          "why": "매칭했다는 사실만으로 비교 집단이 같아졌다고 단정하지 않습니다.",
          "commands": [],
          "expected": "연속형 7개 중 |SMD|>0.10은 매칭 직후 1개에서 최종표본 5개입니다. 두 사전 비교의 비유의성은 평행추세의 증명이 아니고, 동일 22쌍의 평가자 민감도는 별도 비교입니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "결과 읽기",
          "terminal": "command"
        },
        {
          "id": "evaluation-read-comments",
          "legacyIndex": 1,
          "title": "두 의견의 원문과 실제 참석 여부를 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "도우미 출력 아래쪽에 의견 ID와 원문 대조가 표시되어 있습니다.",
          "body": "SYN_COMMENT_00138과 SYN_COMMENT_00014의 원문·리더 ID·시점·attended 값을 읽으세요. 코딩 예시의 해석이 원문을 넘어서는지 확인합니다.",
          "why": "불참 리더에 관한 지원 요구와 실제 수강 피드백을 혼동하지 않습니다.",
          "commands": [],
          "expected": "00138은 불참 리더의 지원 요구이며, 00014는 관찰 부족을 말합니다. 관찰 부족은 부정평가나 무효과의 증거가 아닙니다. 선정 8건은 EDU 맥락·참석 관련 3건/불참 관련 5건이며 전체 빈도나 대표표본이 아닙니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "결과 읽기",
          "terminal": "command"
        },
        {
          "id": "evaluation-start-ai",
          "legacyIndex": 2,
          "title": "이번 단계의 새 AI 대화를 연다",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "AI 대화 탭을 선택한 상태입니다. 입력줄은 PS로 시작하고 현재 경로 끝은 HRDLecture입니다.",
          "body": "아래 한 줄을 실행하세요. 앞 단계 대화를 이어 쓰지 않고 이번 단계의 새 Codex 대화를 시작합니다.",
          "why": "단계별로 읽을 자료와 저장할 결과를 구분합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 요청 입력창이 나타납니다. 이후 요청문은 이 AI 대화 탭에 넣고, 일반 명령은 명령 실행 탭에 넣습니다.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력하세요. PS가 다시 보이면 위 시작 명령을 실행합니다."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인하세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단합니다."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "evaluation-draft",
          "legacyIndex": 3,
          "title": "준비된 분석 결과로 평가보고 초안을 요청한다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 대화 입력창이 열려 있습니다.",
          "body": "아래 요청문을 AI 대화 입력창에 붙여넣어 보내세요. 응답의 “저장한 파일”과 검토할 쟁점을 읽습니다. 파일 수정 승인을 묻는 경우 요청문에 적힌 개인 파일인지 확인합니다.",
          "why": "AI에게 읽을 근거·판단 범위·저장 위치를 함께 줍니다. 대화에 글이 보이는 것만으로 파일 저장을 대신할 수 없습니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소의 준비된 R 분석 결과와 주관식 원문으로 한 장 평가보고를 작성하라.\n기준 명세: 05_평가/01_평가설계_명세.md\n정량 입력은 다음 파일을 직접 읽어라.\n- 04_운영/01_전체리더_참석현황.csv\n- 05_평가/06_분석결과/10_참석불참_기술통계.csv\n- 05_평가/06_분석결과/08_매칭요약.csv\n- 05_평가/06_분석결과/03_공변량균형.csv\n- 05_평가/06_분석결과/09_최종표본균형.csv\n- 05_평가/06_분석결과/05_DID결과.csv\n- 05_평가/06_분석결과/07_결측탈락.csv\n- 05_평가/06_분석결과/00_결과요약.md\n주관식 입력:\n- 05_평가/06_분석결과/11_주관식_코딩예시.csv\n- 05_평가/05_원자료/01_주관식의견.csv\n작성 구조: 05_평가/04_결과보고_작성양식.md\n운영에서 넘긴 질문: 08_실습산출물/04_운영일지_내결과.md\n쓰기 허용 파일: 08_실습산출물/05_평가보고_내결과.md\n원본과 분석결과는 읽기만 하라. R 실행·통계 재계산·패키지 설치·모형 조정은 하지 마라.\n기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완하라.\n\n첫 문장에 전량 가상 사례이며 실제 기업의 교육효과가 아님을 밝혀라.\n수료 74명만이 아니라 실제 참석 90명과 불참 150명에서 시작하는 비교다.\n매칭요약 scope=global과 DID comparison_id=primary_post2를 직접 읽어\n고정 매칭쌍·완전쌍·분석 리더·운영단위 수를 제시하라.\nmean_change_attendee, mean_change_nonattendee, did_points, ci95_low, ci95_high를\n파일·행 조건·열과 함께 쓰고 0~100 척도의 점수 차이를 백분율로 바꾸지 마라.\n연속형 7변수의 매칭 직후와 최종표본 균형을 대조해 남은 차이를 적어라.\n결측으로 제외된 쌍, 두 사전 비교, 동일 22쌍의 동일평가자/전체평가자 민감도를 구분하라.\n조건부 구간은 운영단위 CR1·t(G-1)이며 추정 PS·고정 매칭·완전관측 표본에 조건부다.\nPS 추정과 매칭 선택의 모든 불확실성을 반영하지 않는다고 밝혀라.\n사전 비교의 비유의성은 평행추세의 증명이 아니며 전체 240명의 확정적 인과효과로 일반화하지 마라.\n\n주관식 SYN_COMMENT_00138과 SYN_COMMENT_00014를 원문과 대조하라.\ncomment_id·form_id·leader_id·wave_id·실제 참석 여부를 보존하라.\n00138의 지원 요구를 교육 참석자의 수강 피드백으로 바꾸지 마라.\n00014의 관찰 부족을 부정평가나 무효과로 단정하지 마라.\n선정 8건은 모두 EDU 맥락·참석 관련 3건/불참 관련 5건이며 전수 빈도·대표표본이 아니다.\n짧은 원문 근거, 구체적인 지원 제안 1개, 추가 확인자료 1개를 연결하라.\n확인하지 못한 값은 확인 필요로 남겨라.\n위 쓰기 허용 파일에 보고 초안을 실제로 저장하고 검토할 해석 1개를 보여라.\n내가 뒤이어 보내는 판단을 같은 파일에 반영하라. Git 커밋과 외부 전송은 수행하지 마라.\n앞 단계 결과 08_실습산출물/04_운영일지_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단하라. 오류와 앞 단계에서 해결할 일을 알려라."
            }
          ],
          "expected": "Codex가 허용된 입력을 읽고 08_실습산출물/05_평가보고_내결과.md에 초안을 저장했다고 보고합니다. 앞 단계 결과가 없으면 멈추어야 하며, 확인하지 못한 일은 미검증으로 남깁니다.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청하세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않습니다."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인하세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "evaluation-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "evaluation-review-claim",
          "legacyIndex": 4,
          "title": "내 보고서에서 과장된 해석을 찾는다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code 편집기가 보입니다. AI가 개인 결과 파일을 저장한 뒤입니다.",
          "body": "Ctrl+P를 누르고 08_실습산출물/05_평가보고_내결과.md를 입력한 다음 Enter로 여세요. 3.98의 단위, 최종 26쌍의 범위, 조건부 구간의 한계를 읽으세요. “교육효과가 입증됐다”처럼 원본이 뒷받침하지 않는 문장 한 가지를 고릅니다.",
          "why": "AI가 실제로 저장한 문장을 사람이 읽고 다음 판단을 고릅니다.",
          "commands": [],
          "expected": "고칠 문장 또는 유지할 표현과 그 이유가 정해집니다. 보고서에는 원문 ID와 실제 참석 여부도 남아 있어야 합니다.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있어요.",
              "instruction": "AI 대화에서 지정한 개인 경로에 저장했는지 확인하세요. 초안 저장 행동으로 돌아가 실제 파일을 먼저 만듭니다.",
              "target": "evaluation-draft"
            }
          ],
          "group": "사람의 검토"
        },
        {
          "id": "evaluation-revise-interpretation",
          "legacyIndex": 4,
          "title": "수치와 원문의 범위에 맞게 해석을 보완한다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "같은 AI 대화가 열려 있고, 방금 저장된 내 파일에서 검토할 부분을 읽었습니다.",
          "body": "아래 판단이 내 검토와 맞는지 읽고 필요한 표현을 고친 뒤 같은 AI 대화로 보내세요. 초안을 다시 만들기보다 선택한 문장과 이유를 보완합니다.",
          "why": "초안 생성에서 끝내지 않고 사람이 채택할 기준과 수정 이유를 남깁니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "방금 평가보고를 다음 제 판단으로 다시 검토해 주세요.\n3.98은 백분율이 아니라 0~100 척도의 점수 차이입니다.\n주 결과는 고정 33쌍 중 PRE3·POST2가 완전한 26쌍·52명·19단위에 관한 비교입니다.\n전체 240명의 확정적인 교육 인과효과나 평행추세의 증명으로 쓰면 안 됩니다.\n조건부 95% 구간에 PS 추정·매칭 선택의 모든 불확실성이 포함되지 않는다는 점을 남겨 주세요.\n선정된 의견 8건으로 전체 빈도·대표성을 주장하지 않고, 불참 리더의 지원 요구를 수강 피드백으로 바꾸지 마세요.\n문제가 있는 문장을 수정하고 수정 전→수정 후·근거 파일과 이유를\n08_실습산출물/05_평가보고_내결과.md에 저장해 주세요.\n이미 적절한 문장이면 확인한 표현과 유지 이유를 기록해 주세요."
            }
          ],
          "expected": "같은 개인 결과 파일에 수정 전·후 또는 유지한 이유가 기록됩니다. 저장했다는 답변을 확인한 뒤 실제 파일에서도 읽습니다.",
          "recovery": [
            {
              "symptom": "수정할 문제 문장이 없어요.",
              "instruction": "확인한 문장과 유지 이유를 기록하게 하세요. 일부러 오류를 만들어 수정했다고 쓰지 않습니다."
            },
            {
              "symptom": "AI가 앞 단계 파일이나 원본까지 바꾸려고 해요.",
              "instruction": "이번 개인 결과 파일의 허용 범위를 다시 알려 주세요. 다른 파일의 수정안을 적용하지 않고 원래 판단과 근거를 보존합니다."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai"
        },
        {
          "id": "evaluation-exit-ai",
          "legacyIndex": 5,
          "title": "이번 AI 대화를 닫는다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI 대화 탭에 저장 완료 응답이 보이고 실행 중인 명령이 없습니다.",
          "body": "AI 대화 입력창에 /exit를 입력하세요. 명령 실행 탭에는 입력하지 않습니다.",
          "why": "다음 단계는 새로운 입력 범위로 새 대화를 시작합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "같은 AI 대화 탭에 PS로 시작하는 PowerShell 입력줄이 다시 나타납니다.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다리세요. 처리 중인 작업을 임의로 종료하지 않습니다."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태입니다. 다시 실행할 필요 없이 다음 행동으로 이동합니다."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "evaluation-read-result",
          "legacyIndex": 6,
          "title": "저장된 결과의 실제 본문을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보입니다. Codex 입력창이 아닙니다.",
          "body": "아래 한 줄을 실행하고 파일 이름 아래의 실제 본문을 읽으세요. 나의 판단과 이유, 수행한 범위, 미검증 항목이 저장되어 있는지 확인합니다.",
          "why": "파일 존재와 내용 읽기를 함께 확인합니다. 자동으로 학습 완료를 판정하는 명령은 아닙니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result evaluation"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요] 뒤에 08_실습산출물/05_평가보고_내결과.md와 본문이 나옵니다. 오류 또는 비어 있는 본문이면 완료 체크를 하지 않습니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요] 또는 파일 읽기 오류가 나와요.",
              "instruction": "오류가 가리킨 파일을 편집기에서 확인하세요. 저장 누락이면 AI 초안 단계로 돌아가 같은 개인 파일에 저장합니다. DRM·권한 문제면 강사에게 실제 오류를 보여 주세요.",
              "target": "evaluation-draft"
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/05_평가보고_내결과.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "evaluation-check-changes",
          "legacyIndex": 6,
          "title": "이번 작업에서 바뀐 파일 이름을 확인한다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보이고, 개인 결과의 본문을 읽었습니다.",
          "body": "아래 한 줄을 실행하세요. 이번 개인 결과·개인 HTML 외에 원본 CSV나 예시답안이 바뀌었는지 파일 이름을 읽습니다.",
          "why": "기존 작업을 보존하면서 의도한 파일에만 내 결과가 남았는지 점검합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 개인 파일 앞의 ??는 아직 Git이 추적하지 않는 파일이라는 뜻입니다. 새 파일은 git diff에 나오지 않아도 정상입니다. 기존 변경이 있다면 이번 작업과 구분하고 임의로 되돌리지 않습니다.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분하세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인합니다. reset·clean 같은 일괄 복구 명령은 실행하지 않습니다."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있습니다. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인하세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
        },
        {
          "id": "evaluation-read-proposal",
          "legacyIndex": 6,
          "title": "지원 제안과 추가 확인자료를 짝지어 읽는다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "내 평가보고 08_실습산출물/05_평가보고_내결과.md가 열려 있습니다.",
          "body": "보고서의 지원 제안 한 가지가 어떤 정량 결과·의견 원문에 근거하고 어떤 추가 자료가 필요한지 읽으세요. 연결이 없으면 한 줄 보완해 Ctrl+S로 저장합니다.",
          "why": "수치를 요약하는 데서 끝내지 않고 다음 의사결정과 확인 조건으로 연결합니다.",
          "commands": [],
          "expected": "구체적인 지원 제안과 추가 확인자료가 함께 남고, 가상 사례의 수치를 실제 기업의 확정적 효과로 옮기지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "다음 단계 인계"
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
          "id": "finish-inspect",
          "legacyIndex": 0,
          "title": "내 결과 다섯 파일을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에 PS로 시작하는 입력줄이 보이고, 현재 폴더가 HRDLecture입니다. AI 대화 탭은 선택하지 않습니다.",
          "body": "아래 한 줄을 붙여넣고 Enter를 누르세요. 출력이 끝나 PS 입력줄이 다시 나타날 때까지 기다립니다.",
          "why": "긴 집계 코드를 작성하는 대신, 허용된 원본을 실제로 읽고 해석할 근거를 확인합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" inspect finish"
            }
          ],
          "expected": "01부터 05까지 파일 이름과 실제 본문이 순서대로 나옵니다. 읽기 성공은 학습 완료 판정이 아니므로 내 판단과 미검증 기록을 직접 읽습니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요]가 나와요.",
              "instruction": "마지막 오류에 적힌 파일을 확인하세요. 앞 단계 개인 결과가 없거나 비어 있으면 해당 단계로 돌아가 먼저 저장합니다. 원본 수치를 예상값에 맞춰 고치지 않습니다."
            },
            {
              "symptom": "파일을 찾지 못하거나 명령을 알아듣지 못해요.",
              "instruction": "VS Code에서 HRDLecture 폴더를 열었는지, 명령 실행 탭의 입력줄이 PS인지 확인하세요. Python 오류이면 00 준비의 Python 버전 확인으로 돌아갑니다."
            }
          ],
          "group": "근거 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/01_요구분석_내결과.md\n(이 아래에 내 파일의 실제 본문이 표시됩니다.)",
          "terminal": "command"
        },
        {
          "id": "finish-read-completion-scope",
          "legacyIndex": 0,
          "title": "구현·예시검토·미검증 범위를 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "내 결과 다섯 파일의 본문을 확인한 상태입니다.",
          "body": "03_기능수정_내기록.md와 04_운영일지_내결과.md의 실제 수행 범위를 읽으세요. 직접 구현, 예시검토, 자동 검사, 브라우저 관찰이 구분되어 있는지 확인합니다.",
          "why": "파일이 존재하는 것과 모든 행동을 완료한 것을 구분합니다.",
          "commands": [],
          "expected": "미완료 항목과 이어서 할 일을 말할 수 있습니다. 파일이 없으면 해당 단계로 돌아가 저장하고, 예시검토를 내 구현 완료로 바꾸지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "전체 결과 점검",
          "terminal": "command"
        },
        {
          "id": "finish-start-ai",
          "legacyIndex": 1,
          "title": "이번 단계의 새 AI 대화를 연다",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "AI 대화 탭을 선택한 상태입니다. 입력줄은 PS로 시작하고 현재 경로 끝은 HRDLecture입니다.",
          "body": "아래 한 줄을 실행하세요. 앞 단계 대화를 이어 쓰지 않고 이번 단계의 새 Codex 대화를 시작합니다.",
          "why": "단계별로 읽을 자료와 저장할 결과를 구분합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 요청 입력창이 나타납니다. 이후 요청문은 이 AI 대화 탭에 넣고, 일반 명령은 명령 실행 탭에 넣습니다.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력하세요. PS가 다시 보이면 위 시작 명령을 실행합니다."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인하세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단합니다."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "finish-draft",
          "legacyIndex": 2,
          "title": "다섯 결과를 연결해 적용계획 초안을 요청한다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 대화 입력창이 열려 있습니다.",
          "body": "아래 요청문을 AI 대화 입력창에 붙여넣어 보내세요. 응답의 “저장한 파일”과 검토할 쟁점을 읽습니다. 파일 수정 승인을 묻는 경우 요청문에 적힌 개인 파일인지 확인합니다.",
          "why": "AI에게 읽을 근거·판단 범위·저장 위치를 함께 줍니다. 대화에 글이 보이는 것만으로 파일 저장을 대신할 수 없습니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소에서 내가 작성한 결과 5개를 순서대로 검토하라.\n- 08_실습산출물/01_요구분석_내결과.md\n- 08_실습산출물/02_과정기획_내결과.md\n- 08_실습산출물/03_기능수정_내기록.md\n- 08_실습산출물/04_운영일지_내결과.md\n- 08_실습산출물/05_평가보고_내결과.md\n쓰기 허용 파일: 08_실습산출물/06_적용계획_내결과.md\n기존 적용계획이 있으면 먼저 읽고 내 판단을 보존하며 보완하라.\n없는 결과를 만들어 완료로 표시하지 말고 파일별 존재·직접실행·예시검토·미검증을 구분하라.\n이전 결과 파일은 수정하지 마라.\n\n요구분석의 요청 근거가 설계의 행동목표·과제·평가로 이어지는지,\n개발 완료기준이 실제 운영 관찰과 연결되는지,\n평가보고가 최종표본·점수단위·조건부구간·진단·원문 근거를 지키는지 확인하라.\n가상 과정 ID SYN_COURSE_AI_LEADER_2026_01의 리더 240명·12시간과\n실제 특강 학습자 6명·180분을 구분하라.\n가상 교육의 수치를 실제 조직의 교육효과로 옮기지 마라.\n\n내 업무 적용계획에는 아래 항목을 넣어라.\n업무·문제 / 필요한 입력과 사용 허용 범위 / Codex CLI에 맡길 일 /\n사람이 판단할 일 / 산출물 / 완료 기준 / 첫 실행일 / 점검 역할과 방법 /\n아직 확인할 조건과 수정 기준.\n업무 선택과 날짜·담당은 내가 이어서 보내겠다. 그 전에는 [확인 필요]로 남겨라.\n실제 개인정보를 요청하거나 추가하지 마라. 자동 검사·본인 체크·브라우저 관찰을 구분하라.\n위 쓰기 허용 파일에 검토표와 적용계획 초안을 실제로 저장하라.\nGit 커밋·외부 전송·메시지 발송·자동 일정 예약은 수행하지 마라."
            }
          ],
          "expected": "Codex가 허용된 입력을 읽고 08_실습산출물/06_적용계획_내결과.md에 초안을 저장했다고 보고합니다. 앞 단계 결과가 없으면 멈추어야 하며, 확인하지 못한 일은 미검증으로 남깁니다.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청하세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않습니다."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인하세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "finish-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "finish-review-plan",
          "legacyIndex": 3,
          "title": "업무 적용계획의 빈칸을 읽는다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code 편집기가 보입니다. AI가 개인 결과 파일을 저장한 뒤입니다.",
          "body": "Ctrl+P를 누르고 08_실습산출물/06_적용계획_내결과.md를 입력한 다음 Enter로 여세요. 업무·입력 사용 범위·AI에 맡길 일·사람의 판단·산출물·완료 기준·첫 실행일·점검 역할을 읽으세요. 내 업무로 정할 한 가지를 고릅니다.",
          "why": "AI가 실제로 저장한 문장을 사람이 읽고 다음 판단을 고릅니다.",
          "commands": [],
          "expected": "AI가 임의로 정하지 않은 날짜·담당은 확인 필요로 남아 있습니다. 이 계획을 실제 업무 완료로 기록하지 않습니다.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있어요.",
              "instruction": "AI 대화에서 지정한 개인 경로에 저장했는지 확인하세요. 초안 저장 행동으로 돌아가 실제 파일을 먼저 만듭니다.",
              "target": "finish-draft"
            }
          ],
          "group": "사람의 검토"
        },
        {
          "id": "finish-choose-work",
          "legacyIndex": 3,
          "title": "내 업무 하나와 완료 기준을 정해 보낸다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "같은 AI 대화가 열려 있고, 방금 저장된 내 파일에서 검토할 부분을 읽었습니다.",
          "body": "대괄호를 실제로 적용할 업무 한 가지와 내 판단으로 바꿔 AI 대화에 보내세요. 사람 이름이나 실제 개인정보 대신 자료 종류와 역할을 씁니다. 정하지 못한 날짜는 확인 필요로 남겨도 됩니다.",
          "why": "초안 생성에서 끝내지 않고 사람이 채택할 기준과 수정 이유를 남깁니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "적용할 업무: [내 업무 유형 한 가지]\n현재 문제와 첫 행동: [구체적인 내용]\n사용할 수 있는 입력자료: [익명화한 자료 종류와 사용 허용 범위]\nCodex CLI에 맡길 일: [초안 작성·분류·기능 수정 등 한 가지]\n내가 직접 확인할 것: [근거·수치·행동 또는 기능]\n남길 산출물과 완료 기준: [파일과 관찰 가능한 기준]\n첫 실행일: [직접 정한 날짜 또는 확인 필요]\n점검 역할과 방법: [개인 이름 대신 역할과 방법]\n위 판단을 08_실습산출물/06_적용계획_내결과.md에 반영하고 저장해 주세요.\n이것은 적용계획이며 해당 업무를 이미 수행했다고 쓰지 마세요.\n미완료 단계와 추가 확인할 조건을 그대로 남겨 주세요."
            }
          ],
          "expected": "같은 개인 결과 파일에 수정 전·후 또는 유지한 이유가 기록됩니다. 저장했다는 답변을 확인한 뒤 실제 파일에서도 읽습니다.",
          "recovery": [
            {
              "symptom": "수정할 문제 문장이 없어요.",
              "instruction": "확인한 문장과 유지 이유를 기록하게 하세요. 일부러 오류를 만들어 수정했다고 쓰지 않습니다."
            },
            {
              "symptom": "AI가 앞 단계 파일이나 원본까지 바꾸려고 해요.",
              "instruction": "이번 개인 결과 파일의 허용 범위를 다시 알려 주세요. 다른 파일의 수정안을 적용하지 않고 원래 판단과 근거를 보존합니다."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai"
        },
        {
          "id": "finish-exit-ai",
          "legacyIndex": 4,
          "title": "이번 AI 대화를 닫는다",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI 대화 탭에 저장 완료 응답이 보이고 실행 중인 명령이 없습니다.",
          "body": "AI 대화 입력창에 /exit를 입력하세요. 명령 실행 탭에는 입력하지 않습니다.",
          "why": "다음 단계는 새로운 입력 범위로 새 대화를 시작합니다.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "같은 AI 대화 탭에 PS로 시작하는 PowerShell 입력줄이 다시 나타납니다.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다리세요. 처리 중인 작업을 임의로 종료하지 않습니다."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태입니다. 다시 실행할 필요 없이 다음 행동으로 이동합니다."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "finish-read-result",
          "legacyIndex": 5,
          "title": "저장된 결과의 실제 본문을 읽는다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보입니다. Codex 입력창이 아닙니다.",
          "body": "아래 한 줄을 실행하고 파일 이름 아래의 실제 본문을 읽으세요. 나의 판단과 이유, 수행한 범위, 미검증 항목이 저장되어 있는지 확인합니다.",
          "why": "파일 존재와 내용 읽기를 함께 확인합니다. 자동으로 학습 완료를 판정하는 명령은 아닙니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result finish"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요] 뒤에 08_실습산출물/06_적용계획_내결과.md와 본문이 나옵니다. 오류 또는 비어 있는 본문이면 완료 체크를 하지 않습니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요] 또는 파일 읽기 오류가 나와요.",
              "instruction": "오류가 가리킨 파일을 편집기에서 확인하세요. 저장 누락이면 AI 초안 단계로 돌아가 같은 개인 파일에 저장합니다. DRM·권한 문제면 강사에게 실제 오류를 보여 주세요.",
              "target": "finish-draft"
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/06_적용계획_내결과.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "finish-check-changes",
          "legacyIndex": 5,
          "title": "이번 작업에서 바뀐 파일 이름을 확인한다",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보이고, 개인 결과의 본문을 읽었습니다.",
          "body": "아래 한 줄을 실행하세요. 이번 개인 결과·개인 HTML 외에 원본 CSV나 예시답안이 바뀌었는지 파일 이름을 읽습니다.",
          "why": "기존 작업을 보존하면서 의도한 파일에만 내 결과가 남았는지 점검합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 개인 파일 앞의 ??는 아직 Git이 추적하지 않는 파일이라는 뜻입니다. 새 파일은 git diff에 나오지 않아도 정상입니다. 기존 변경이 있다면 이번 작업과 구분하고 임의로 되돌리지 않습니다.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분하세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인합니다. reset·clean 같은 일괄 복구 명령은 실행하지 않습니다."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있습니다. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인하세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
        },
        {
          "id": "finish-save-next-action",
          "legacyIndex": 5,
          "title": "첫 행동과 미완료 항목을 최종 확인한다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "08_실습산출물/06_적용계획_내결과.md가 저장된 상태로 열려 있습니다.",
          "body": "내가 다음에 할 첫 행동과 그 행동을 마쳤다고 판단할 기준을 읽으세요. 빠진 내용만 보완하고 Ctrl+S로 저장합니다.",
          "why": "튜토리얼을 마친 뒤에도 실제 업무로 옮길 실행 단위를 남깁니다.",
          "commands": [],
          "expected": "개인 결과 여섯 파일과 개발 구현 또는 예시검토·미구현 기록이 구분됩니다. 화면 체크는 본인의 확인이며 자동 검사·다운로드·업무 실행을 대신 증명하지 않습니다.",
          "recovery": [
            {
              "symptom": "안내한 화면이나 결과가 보이지 않아요.",
              "instruction": "현재 단계와 파일 이름을 먼저 확인하세요. 오류 문구를 그대로 남기고 강사에게 보여 주세요. 확인하지 못한 항목은 미검증으로 둡니다."
            }
          ],
          "group": "마무리"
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
  ],
  "contentRevision": 2
};
