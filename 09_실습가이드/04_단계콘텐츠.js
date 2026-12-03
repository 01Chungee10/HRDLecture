window.HRD_GUIDE = {
  "version": 1,
  "title": "HRD AI 실습실",
  "subtitle": "화면을 보며 한 가지씩 해 볼게요. 결과를 읽고, 내 판단을 남겨 주세요.",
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
      "goal": "교육 요청을 읽고 → AI 초안을 내 판단으로 고치고 → 개인 파일에서 확인하는 실습을 준비해 볼게요.",
      "goals": [
        "가이드·VS Code·개인 결과 파일을 오가며 어디에서 무엇을 할지 익혀요.",
        "Python 3.11.9·Node.js 26.13.1·Codex CLI 0.166.0과 Git·VS Code를 실제로 실행해 봐요.",
        "회사 계정과 허용된 권한으로 가상자료를 읽고 FAKE 파일을 저장한 뒤 본문을 확인해요."
      ],
      "context": "오늘 수업은 HRD 담당자 6명이 180분 동안 함께해요. 사례 속 교육은 가상 리더 240명을 위한 12시간 과정이에요. 준비는 Windows 11 x64와 회사에서 승인한 설치 환경을 기준으로 해요. 이미 설치한 도구는 결과를 보고 건너뛸 수 있어요. 로그인·파일 권한·DRM/DLP는 각 PC에서 실제로 확인해 주세요.",
      "inputs": [
        {
          "label": "설치 중 막혔을 때 보는 안내",
          "path": "00_강의안내/07_Windows_환경설정.md",
          "description": "설치·로그인·자료 받기에서 멈췄을 때 봐 주세요. 공식 설치 파일과 회사 PC 확인 방법이 있어요.",
          "role": "reference"
        },
        {
          "label": "준비 다음에 할 일",
          "path": "00_강의안내/06_Clone후_단계별실습.md",
          "description": "준비를 마친 뒤 요구분석부터 적용까지 무엇을 할지 한 번에 볼 수 있어요.",
          "role": "reference"
        },
        {
          "label": "가상 데이터와 점수의 의미",
          "path": "06_공통자료/00_가상데이터_설명.md",
          "description": "한 행이 무엇을 뜻하는지, ID와 빈 점수는 어떻게 읽는지 확인해요. 모두 가상 자료라는 경계도 여기서 봐요.",
          "role": "reference"
        },
        {
          "label": "오늘 다룰 가상 교육과정",
          "path": "06_공통자료/05_가상교육과정.csv",
          "description": "과정 ID와 12시간, 대상 240명, 초대 계획 96명을 확인해요.",
          "role": "reference"
        }
      ],
      "actions": [
        {
          "id": "setup-welcome",
          "legacyIndex": 0,
          "title": "오늘은 교육 요청을 내 결과로 만들어볼게요",
          "surface": "browser",
          "location": "지금 보고 있는 가이드 창",
          "before": "이 가이드를 처음 열었거나, 이전 실습을 이어서 하려는 화면이에요.",
          "body": "먼저 교육 요청을 읽고, AI가 쓴 초안을 내 판단으로 고친 뒤, 내 파일에 저장해 볼 거예요. 처음이라면 준비부터 함께 해요. 이미 이 PC에서 가상자료 읽기와 FAKE 파일 저장·본문 확인까지 마쳤다면 준비 마무리로 갈 수 있어요.",
          "why": "무슨 프로그램을 설치하는지보다, 그 준비로 어떤 일을 할 수 있는지 먼저 알아볼게요.",
          "commands": [],
          "expected": "아래에서 내 상태를 골라 주세요. 설치만 마친 경우에는 읽기·쓰기 확인도 이어서 해야 해요.",
          "recovery": [
            {
              "symptom": "전에 어디까지 했는지 기억나지 않나요?",
              "instruction": "처음 준비 경로를 골라 주세요. 도구마다 이미 설치된 경우를 선택할 수 있고, 기존 개인 파일은 그대로 두고 확인해요.",
              "target": "setup-start-menu"
            }
          ],
          "group": "먼저, 오늘 할 일을 볼게요",
          "choices": [
            {
              "label": "처음이에요 · 준비부터 함께 할게요",
              "target": "setup-start-menu"
            },
            {
              "label": "이 PC에서 자료 읽기·FAKE 저장·본문 확인까지 마쳤어요",
              "target": "setup-ready-for-analysis"
            }
          ],
          "scene": {
            "kind": "flow",
            "title": "안내를 보고, AI와 작업하고, 내 결과를 확인해요",
            "caption": "설명도 · 실습의 전체 흐름.",
            "items": [
              {
                "label": "① 지금 보는 가이드",
                "text": "무엇을 어디에 입력할지 한 가지씩 따라가요.",
                "active": true
              },
              {
                "label": "② VS Code의 AI 대화",
                "text": "교육 요청을 읽고 초안을 만들게 해요. 결정과 이유는 내가 적어요.",
                "active": false
              },
              {
                "label": "③ 내 결과 파일",
                "text": "내 판단이 실제로 저장됐는지 열어서 확인해요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "setup-start-menu",
          "legacyIndex": 0,
          "title": "Windows 시작 메뉴를 열어 볼게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Windows 바탕화면이 보여요. 가이드 창은 그대로 열어 두세요.",
          "body": "키보드의 Windows 키를 한 번 눌러 주세요.",
          "expected": "시작 메뉴가 나오면 됐어요. 다음 행동에서 앱 이름을 검색해요.",
          "why": "먼저 컴퓨터에 명령을 넣을 창을 찾아볼게요.",
          "commands": [],
          "group": "PowerShell 시작",
          "recovery": [
            {
              "symptom": "Windows 키를 눌러도 시작 메뉴가 안 보이나요?",
              "instruction": "작업 표시줄의 Windows 로고를 한 번 눌러 주세요."
            }
          ]
        },
        {
          "id": "setup-search-powershell",
          "legacyIndex": 0,
          "title": "Windows PowerShell을 찾아볼게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "시작 메뉴가 열려 있어요.",
          "body": "Windows PowerShell이라고 입력해 주세요.",
          "expected": "검색 결과에서 Windows PowerShell을 찾아 주세요. 이름에 ISE가 붙은 앱이나 PowerShell 7은 지금 열 앱과 달라요.",
          "why": "이번 수업에서는 Windows에 포함된 PowerShell 5.1을 사용할 거예요.",
          "commands": [],
          "group": "PowerShell 시작",
          "recovery": [
            {
              "symptom": "PowerShell 7이나 ISE만 먼저 보이나요?",
              "instruction": "검색어를 Windows PowerShell로 다시 적고, 이름에 ISE가 없는 항목을 찾아 주세요.",
              "target": "setup-search-powershell"
            }
          ]
        },
        {
          "id": "setup-open-powershell",
          "legacyIndex": 0,
          "title": "Windows PowerShell을 열어 볼게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Windows PowerShell 검색 결과가 선택되어 있어요.",
          "body": "Windows PowerShell의 “열기”를 눌러 주세요. 관리자 권한으로 실행할 필요는 없어요.",
          "expected": "PS로 시작하는 입력줄이 있는 창이 열리면 됐어요.",
          "why": "앞으로 명령 한 줄을 어디에 넣는지 직접 익혀볼게요.",
          "commands": [],
          "group": "PowerShell 시작",
          "recovery": [
            {
              "symptom": "창이 안 보이나요?",
              "instruction": "작업 표시줄에서 이미 열린 Windows PowerShell 아이콘을 눌러 앞으로 가져와 주세요."
            }
          ],
          "visual": {
            "path": "12_설명용이미지/01_PowerShell_실행.png",
            "alt": "Windows 11 설명용 재현 화면: 시작 버튼(1), Windows PowerShell 검색창(2), 열기 버튼(3).",
            "caption": "AI 생성 설명도 · Windows 버전과 회사 설정에 따라 화면이 달라질 수 있습니다.",
            "steps": [],
            "next": "이제 첫 명령을 복사하는 행동부터 함께 해 볼게요. 붙여넣기와 Enter, 결과 읽기를 차례로 연습해요."
          }
        },
        {
          "id": "setup-powershell-copy",
          "legacyIndex": 0,
          "title": "첫 명령을 복사해 볼게요",
          "surface": "browser",
          "location": "지금 보고 있는 가이드 창",
          "before": "Windows PowerShell 창을 열어 둔 상태예요. 지금은 이 안내 화면을 보고 있어요.",
          "body": "아래 명령 옆의 복사 버튼을 눌러 주세요. 이 행동에서는 PowerShell에 아직 붙여넣지 않아요.",
          "expected": "복사했다는 표시가 보이면 됐어요. 복사가 막혀 있다면 명령 한 줄을 직접 선택해 Ctrl+C를 눌러 주세요.",
          "why": "처음 한 번은 명령을 넣는 순서를 천천히 익혀 볼게요.",
          "commands": [
            {
              "label": "이 한 줄을 복사해 주세요",
              "language": "powershell",
              "code": "$PSVersionTable.PSVersion"
            }
          ],
          "group": "처음 명령을 넣어봐요",
          "recovery": [
            {
              "symptom": "방금 어디까지 했는지 헷갈리나요?",
              "instruction": "명령이 입력줄에 있는지 먼저 보세요. 없으면 복사 화면부터 다시 해 보고, 이미 표가 나왔다면 결과 읽기로 이동해 주세요.",
              "target": "setup-powershell-copy"
            }
          ],
          "terminal": "standalone",
          "scene": {
            "kind": "terminal",
            "title": "지금은 명령 한 줄만 가져올게요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "① 가이드의 명령",
                "text": "명령 옆의 복사 버튼을 눌러 주세요.",
                "active": true
              },
              {
                "label": "② PowerShell 입력줄",
                "text": "다음 행동에서 이 창을 선택해요.",
                "active": false
              },
              {
                "label": "③ 실행 결과",
                "text": "붙여넣고 Enter를 누른 뒤에 나와요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "setup-powershell-focus",
          "legacyIndex": 0,
          "title": "명령을 넣을 창을 선택해 주세요",
          "surface": "windows",
          "location": "Windows 작업 표시줄 → Windows PowerShell",
          "before": "명령을 복사했어요. 앞에서 열어 둔 Windows PowerShell 창이 있어요.",
          "body": "작업 표시줄에서 Windows PowerShell을 눌러 주세요. PS로 시작하는 마지막 줄의 커서 옆을 한 번 클릭해 주세요.",
          "expected": "Windows PowerShell 창이 앞으로 나오고 마지막 입력줄에서 커서가 깜박이면 됐어요.",
          "why": "가이드의 글상자와 명령을 실행하는 창을 구분해 볼게요.",
          "commands": [],
          "group": "처음 명령을 넣어봐요",
          "recovery": [
            {
              "symptom": "방금 어디까지 했는지 헷갈리나요?",
              "instruction": "명령이 입력줄에 있는지 먼저 보세요. 없으면 복사 화면부터 다시 해 보고, 이미 표가 나왔다면 결과 읽기로 이동해 주세요.",
              "target": "setup-powershell-copy"
            }
          ],
          "scene": {
            "kind": "workspace",
            "title": "어느 창에 넣을까요?",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "지금 보는 가이드",
                "text": "따라 할 내용을 읽는 곳이에요.",
                "active": false
              },
              {
                "label": "Windows PowerShell",
                "text": "PS로 시작하는 마지막 줄에 명령을 넣어요.",
                "active": true
              }
            ]
          }
        },
        {
          "id": "setup-powershell-paste",
          "legacyIndex": 0,
          "title": "복사한 명령을 붙여넣어 주세요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "명령을 복사해 둔 상태이고 Windows PowerShell 창도 열려 있어요. 지금은 이 안내를 보고 있어요.",
          "body": "Windows PowerShell 창으로 다시 돌아와 마지막 PS 입력줄을 선택한 뒤 Ctrl+V를 눌러 주세요. 아직 Enter는 누르지 말고, 복사한 한 줄이 들어갔는지만 보세요.",
          "expected": "PS 표시 오른쪽에 붙여넣은 명령 한 줄이 보입니다. Enter를 눌러 실행합니다.",
          "why": "붙여넣기와 실행은 서로 다른 행동이에요.",
          "commands": [],
          "group": "처음 명령을 넣어봐요",
          "recovery": [
            {
              "symptom": "방금 어디까지 했는지 헷갈리나요?",
              "instruction": "명령이 입력줄에 있는지 먼저 보세요. 없으면 복사 화면부터 다시 해 보고, 이미 표가 나왔다면 결과 읽기로 이동해 주세요.",
              "target": "setup-powershell-copy"
            }
          ],
          "terminal": "standalone",
          "scene": {
            "kind": "terminal",
            "title": "입력한 글과 결과는 자리가 달라요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "위쪽 글",
                "text": "이미 실행한 명령과 결과가 쌓여 있어요.",
                "active": false
              },
              {
                "label": "맨 아래 PS …>",
                "text": "PowerShell 창으로 돌아와 이 입력줄을 선택한 뒤 Ctrl+V를 눌러 주세요.",
                "active": true
              }
            ]
          }
        },
        {
          "id": "setup-powershell-enter",
          "legacyIndex": 0,
          "title": "Enter를 눌러 실행해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "PowerShell에 명령을 붙여넣었고, 다음 순서를 보려고 이 가이드로 돌아왔어요.",
          "body": "Windows PowerShell 창으로 다시 돌아와 명령이 들어 있는 마지막 입력줄을 선택해 주세요. Enter를 한 번 누르고, 표와 새 PS 입력줄이 나올 때까지 기다려 주세요.",
          "expected": "Major와 Minor라는 제목이 있는 표가 나오면 실행된 거예요. 다음 화면에서 읽을 숫자를 함께 확인해 볼게요.",
          "why": "Enter를 눌러야 컴퓨터가 입력한 명령을 실행해요.",
          "commands": [],
          "group": "처음 명령을 넣어봐요",
          "recovery": [
            {
              "symptom": "방금 어디까지 했는지 헷갈리나요?",
              "instruction": "명령이 입력줄에 있는지 먼저 보세요. 없으면 복사 화면부터 다시 해 보고, 이미 표가 나왔다면 결과 읽기로 이동해 주세요.",
              "target": "setup-powershell-copy"
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-powershell-version",
          "legacyIndex": 0,
          "title": "표에서 5와 1을 찾아볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "Enter를 눌렀고, PowerShell 창에 Major와 Minor 표가 나왔어요.",
          "body": "PowerShell 창으로 돌아가 표를 읽어 주세요. 새 명령은 넣지 않아요. Major 아래가 5, Minor 아래가 1인지 본 뒤 이 가이드에서 내 결과를 골라 주세요.",
          "expected": "Major 5와 Minor 1이면 준비한 창이 맞아요. 7처럼 다른 숫자가 보이면 Windows PowerShell 앱을 다시 찾아볼게요.",
          "why": "5.1이 이번 실습에서 사용할 Windows PowerShell 버전이에요. 옆의 Build·Revision 숫자는 PC마다 달라도 괜찮아요.",
          "commands": [],
          "group": "PowerShell 시작",
          "recovery": [
            {
              "symptom": "빨간 글씨로 명령을 찾을 수 없다고 하나요?",
              "instruction": "입력한 내용에 PS 표시나 출력 예시가 섞이지 않았는지 확인해 주세요. 복사 화면에서 명령 한 줄만 다시 가져오세요.",
              "target": "setup-powershell-copy"
            }
          ],
          "outputExample": "출력 모양 예시\nMajor  Minor\n5      1",
          "terminal": "standalone",
          "choices": [
            {
              "label": "Major 5 · Minor 1이 보여요",
              "target": "setup-system-about"
            },
            {
              "label": "7 등 다른 숫자가 보여요",
              "target": "setup-search-powershell"
            },
            {
              "label": "표가 아직 안 나왔어요",
              "target": "setup-powershell-copy"
            }
          ],
          "scene": {
            "kind": "result",
            "title": "이 두 숫자만 먼저 읽어 주세요",
            "caption": "설명도 · 실행 결과의 표를 읽는 위치.",
            "items": [
              {
                "label": "Major",
                "text": "5",
                "active": true
              },
              {
                "label": "Minor",
                "text": "1",
                "active": true
              },
              {
                "label": "Build · Revision",
                "text": "Windows 업데이트에 따라 달라질 수 있어요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "setup-system-about",
          "legacyIndex": 0,
          "title": "PC 정보 화면을 열어 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "방금 익힌 방법으로 아래 한 줄을 실행해 주세요. 이번 명령은 Windows의 정보 화면을 열어요.",
          "expected": "Windows 설정의 정보 화면이 열려요.",
          "why": "이 PC에 맞는 설치 파일을 고르려고 Windows 종류를 확인해요.",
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
              "symptom": "설정 창이 안 열리나요?",
              "instruction": "Windows 시작 메뉴에서 “PC 정보”를 검색해 열어 주세요. 같은 시스템 정보를 볼 수 있어요.",
              "target": "setup-system-check"
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-system-check",
          "legacyIndex": 0,
          "title": "Windows 11과 x64를 확인해 볼게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "설정 → 시스템 → 정보가 열려 있어요.",
          "body": "Windows 사양에서 Windows 11을, 시스템 종류에서 64비트 운영 체제·x64 기반 프로세서를 찾아 주세요.",
          "expected": "둘 다 맞으면 아래 첫 버튼을 골라 주세요. ARM 같은 다른 종류라면 다른 PC 상태 버튼에서 안내를 볼 수 있어요.",
          "why": "뒤에서 받을 설치 파일이 이 PC에서 실행되는지 먼저 확인해요.",
          "commands": [],
          "group": "PC 조건 확인",
          "recovery": [
            {
              "symptom": "Windows 10·ARM64·32비트 환경이에요.",
              "instruction": "설치를 진행하지 말고 담당자에게 환경별 안내를 요청해 주세요."
            },
            {
              "symptom": "설치 권한이나 Codex 사용 가능 여부를 모르겠어요.",
              "instruction": "회사 설치 지원 담당자에게 확인해 주세요. 이 화면만으로 설치·SSO·DRM/DLP가 확인되지는 않아요."
            }
          ],
          "choices": [
            {
              "label": "Windows 11 · x64가 맞아요",
              "target": "setup-winget-version"
            },
            {
              "label": "다른 Windows나 ARM PC예요",
              "message": "지금 보이는 Windows 버전과 시스템 종류를 메모해 주세요. 이 안내의 설치 파일은 Windows 11 x64 기준이라, 다른 PC에서는 맞는 설치 파일을 먼저 확인해야 해요."
            }
          ]
        },
        {
          "id": "setup-winget-version",
          "legacyIndex": 0,
          "title": "WinGet 실행 여부를 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "PowerShell로 돌아와 아래 명령을 실행해 주세요.",
          "expected": "v로 시작하는 WinGet 버전이 보여요.",
          "why": "뒤의 환경 점검에 필요한 도구를 확인해요.",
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
              "symptom": "“winget을 찾을 수 없습니다”라고 하나요?",
              "instruction": "Windows의 설치된 앱에서 App Installer가 있는지 확인해 주세요. 없다면 회사의 승인된 앱 설치 절차로 준비한 뒤 이 버전 확인으로 돌아와요.",
              "target": "setup-winget-version"
            }
          ],
          "terminal": "standalone",
          "choices": [
            {
              "label": "v로 시작하는 버전이 보여요",
              "target": "setup-python-check"
            },
            {
              "label": "명령을 찾을 수 없대요",
              "message": "Windows의 설치된 앱에서 App Installer가 있는지 먼저 확인해 주세요. 회사에서 승인한 설치 절차로 준비한 뒤 새 PowerShell에서 winget --version을 다시 읽어볼게요."
            }
          ]
        },
        {
          "id": "setup-python-check",
          "legacyIndex": 1,
          "title": "Python이 이미 있는지 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 한 줄을 실행하고, 나온 결과에 맞는 버튼을 골라 주세요. 이미 준비된 도구는 설치를 건너뛸 수 있어요.",
          "expected": "버전 또는 오류 메시지를 읽고 아래에서 현재 상태에 맞는 안내를 선택합니다.",
          "why": "Python은 CSV와 개인 결과 파일을 읽는 실습 도우미를 실행할 때 써요.",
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
              "symptom": "설치했는데도 “명령을 찾을 수 없습니다”라고 하나요?",
              "instruction": "설치 전에 열었던 PowerShell에는 새 경로가 반영되지 않을 수 있어요. 새 창을 연 다음 같은 버전 명령으로 확인해 주세요.",
              "target": "setup-new-powershell"
            }
          ],
          "outputExample": "수업 기준 출력\nPython 3.11.9",
          "terminal": "standalone",
          "choices": [
            {
              "label": "Python 3.11.9가 보여요",
              "target": "setup-node-check"
            },
            {
              "label": "설치되어 있지 않아요",
              "target": "setup-python-download"
            },
            {
              "label": "다른 버전이거나 잘 모르겠어요",
              "message": "다른 Python 버전은 지우지 마세요. 출력된 버전을 그대로 메모해 주세요. 이번 수업은 3.11.9로 진행하므로, 기존 업무 환경과 함께 사용할 방법을 확인한 뒤 다시 버전을 확인해요."
            }
          ],
          "scene": {
            "kind": "terminal",
            "title": "명령 아래의 버전 한 줄을 읽어요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "내가 입력하는 명령",
                "text": "py -3.11 --version",
                "active": false
              },
              {
                "label": "이미 준비된 경우",
                "text": "Python 3.11.9",
                "active": true
              },
              {
                "label": "아직 없는 경우",
                "text": "py를 찾지 못하거나 Python 3.11이 없다는 안내가 나와요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "setup-python-download",
          "legacyIndex": 1,
          "title": "Python 3.11.9 파일을 내려받을게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "Python을 설치해야 하는 상태예요.",
          "body": "아래 Python 3.11.9 x64 설치 파일 링크를 눌러 주세요.",
          "expected": "다운로드 목록에 python-3.11.9-amd64.exe가 생기면 됐어요.",
          "why": "페이지 위쪽의 최신 설치 관리자와 이번에 쓸 3.11.9 설치 파일은 달라요.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "버전 페이지에서 다른 설치 관리자가 보여요.",
              "instruction": "Files 표의 Windows installer (64-bit)를 선택해 주세요. 파일 이름과 버전을 확인해요."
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
          "title": "내려받은 Python 파일을 찾아 볼게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "설치 파일을 내려받았어요.",
          "body": "Ctrl+J를 눌러 다운로드 목록을 열어 주세요.",
          "expected": "python-3.11.9-amd64.exe가 보여요.",
          "why": "파일을 저장한 위치를 확인해요.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "다운로드가 시작되지 않았나요?",
              "instruction": "브라우저 다운로드 목록에서 실패한 파일과 오류를 먼저 확인해 주세요. 회사에서 차단한 경우에는 다른 사이트로 우회하지 않고 승인된 파일 받기 절차를 사용해요."
            }
          ]
        },
        {
          "id": "setup-python-open",
          "legacyIndex": 1,
          "title": "Python 설치 파일을 실행해 볼게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "다운로드 목록에 정확한 파일이 보여요.",
          "body": "python-3.11.9-amd64.exe의 열기를 클릭해 주세요.",
          "expected": "Python 3.11.9 설치 화면이 나타나요.",
          "why": "다운로드와 설치 실행을 구분해요.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "기대했던 결과가 아직 안 보이나요?",
              "instruction": "현재 창의 제목과 마지막에 표시된 문구를 먼저 읽어 주세요. 실행 중이면 끝날 때까지 기다리고, 오류가 있으면 그 문구를 메모한 뒤 해당 도구의 확인 화면으로 돌아가요."
            }
          ]
        },
        {
          "id": "setup-python-path",
          "legacyIndex": 1,
          "title": "Python PATH 옵션을 선택해 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Python 설치의 첫 화면이에요.",
          "body": "“Add python.exe to PATH”에 체크해 주세요. py 런처 설치 옵션은 회사에서 안내한 사용자 설치 기준을 따라 주세요.",
          "expected": "Add python.exe to PATH 옆에 체크가 보이면 됐어요. 다음 행동에서 설치를 시작해요.",
          "why": "PATH는 터미널에서 프로그램을 찾을 수 있게 등록하는 설정이에요.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-python-install"
            }
          ],
          "scene": {
            "kind": "installer",
            "title": "설치창에서 이 이름을 찾아 주세요",
            "caption": "설명도 · Python 설치 버튼과 체크 항목.",
            "items": [
              {
                "label": "파일 이름",
                "text": "python-3.11.9-amd64.exe",
                "active": false
              },
              {
                "label": "체크할 항목",
                "text": "Add python.exe to PATH",
                "active": true
              },
              {
                "label": "다음에 누를 버튼",
                "text": "Install Now",
                "active": false
              }
            ]
          }
        },
        {
          "id": "setup-python-install",
          "legacyIndex": 1,
          "title": "Python 설치를 시작해 볼게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "설치 옵션을 확인했어요.",
          "body": "Install Now를 클릭해 주세요.",
          "expected": "설치 진행 뒤 Setup was successful이 나타나요.",
          "why": "완료 문구를 직접 확인해요.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "Modify 또는 Repair만 보여요.",
              "instruction": "현재 설치를 변경하지 말고 버전부터 확인해 주세요.",
              "target": "setup-python-check"
            },
            {
              "symptom": "설치 실패나 권한 요청에서 멈춥니다.",
              "instruction": "오류를 보존하고 회사 설치 지원 담당자와 해결해 주세요."
            }
          ]
        },
        {
          "id": "setup-python-finish",
          "legacyIndex": 1,
          "title": "Python 완료 창을 닫아 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Setup was successful이 보여요.",
          "body": "Close를 클릭해 주세요.",
          "expected": "설치 창이 닫혀요. 실제 버전은 새 PowerShell에서 다시 확인해요.",
          "why": "설치 프로그램 완료와 실제 실행을 따로 확인해요.",
          "commands": [],
          "group": "Python 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-node-check"
            }
          ]
        },
        {
          "id": "setup-node-check",
          "legacyIndex": 2,
          "title": "Node.js가 이미 있는지 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 한 줄을 실행하고, 나온 결과에 맞는 버튼을 골라 주세요. 이미 준비된 도구는 설치를 건너뛸 수 있어요.",
          "expected": "버전 또는 오류 메시지를 읽고 아래에서 현재 상태에 맞는 안내를 선택합니다.",
          "why": "Node.js는 Codex를 설치하고, 개발한 화면의 코드를 검사할 때 필요해요.",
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
              "symptom": "설치했는데도 “명령을 찾을 수 없습니다”라고 하나요?",
              "instruction": "설치 전에 열었던 PowerShell에는 새 경로가 반영되지 않을 수 있어요. 새 창을 연 다음 같은 버전 명령으로 확인해 주세요.",
              "target": "setup-new-powershell"
            }
          ],
          "outputExample": "수업 기준 출력\nv26.13.1",
          "terminal": "standalone",
          "choices": [
            {
              "label": "v26.13.1이 보여요",
              "target": "setup-git-check"
            },
            {
              "label": "설치되어 있지 않아요",
              "target": "setup-node-download"
            },
            {
              "label": "다른 버전이거나 잘 모르겠어요",
              "message": "현재 Node.js 버전을 그대로 메모해 주세요. 다른 업무에 쓰고 있을 수 있으므로 기존 버전을 바로 바꾸지 않아요. 수업용 26.13.1을 사용할 환경이 준비되면 여기에서 다시 확인해 주세요."
            }
          ]
        },
        {
          "id": "setup-node-download",
          "legacyIndex": 2,
          "title": "Node.js 설치 파일을 내려받을게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "Node.js 설치가 필요한 상태예요.",
          "body": "공식 x64 MSI 링크를 클릭해 주세요.",
          "expected": "node-v26.13.1-x64.msi 다운로드가 완료돼요.",
          "why": "정확한 버전과 CPU 종류에 맞는 파일을 사용해요.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "다운로드가 시작되지 않았나요?",
              "instruction": "브라우저 다운로드 목록에서 실패한 파일과 오류를 먼저 확인해 주세요. 회사에서 차단한 경우에는 다른 사이트로 우회하지 않고 승인된 파일 받기 절차를 사용해요."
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
          "title": "Node.js 설치 파일을 실행해 볼게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "다운로드가 끝났어요.",
          "body": "Ctrl+J의 다운로드 목록에서 node-v26.13.1-x64.msi를 열어 주세요.",
          "expected": "Node.js Setup 시작 화면이 나타나요.",
          "why": "공식 파일 이름을 확인하고 실행해요.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "기대했던 결과가 아직 안 보이나요?",
              "instruction": "현재 창의 제목과 마지막에 표시된 문구를 먼저 읽어 주세요. 실행 중이면 끝날 때까지 기다리고, 오류가 있으면 그 문구를 메모한 뒤 해당 도구의 확인 화면으로 돌아가요."
            }
          ]
        },
        {
          "id": "setup-node-welcome",
          "legacyIndex": 2,
          "title": "Node.js 설치를 시작해 볼게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Node.js Setup이 보여요.",
          "body": "Next를 클릭해 주세요.",
          "expected": "사용권 안내 화면이 보여요.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행해요.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-node-license"
            }
          ]
        },
        {
          "id": "setup-node-license",
          "legacyIndex": 2,
          "title": "Node.js 사용권 안내를 읽어 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "End-User License Agreement이 보여요.",
          "body": "내용을 확인하고 회사에서 허용한 설치라면 동의 항목을 선택한 뒤 Next로 이동해 주세요.",
          "expected": "설치 위치 화면이 보여요.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행해요.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-node-folder"
            }
          ]
        },
        {
          "id": "setup-node-folder",
          "legacyIndex": 2,
          "title": "Node.js를 둘 위치를 확인해 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Destination Folder이 보여요.",
          "body": "회사 지정 경로 또는 기본 경로를 확인하고 Next를 클릭해 주세요.",
          "expected": "구성 요소 화면이 보여요.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행해요.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-node-components"
            }
          ]
        },
        {
          "id": "setup-node-components",
          "legacyIndex": 2,
          "title": "Node.js의 기본 구성을 그대로 둘게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Custom Setup이 보여요.",
          "body": "Node.js runtime, npm, PATH를 포함한 기본 구성을 유지하고 Next를 클릭해 주세요.",
          "expected": "추가 도구 또는 설치 준비 화면이 보여요.",
          "why": "Node.js와 함께 npm도 설치되어야 다음에 Codex를 설치할 수 있어요.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-node-extra-tools"
            }
          ]
        },
        {
          "id": "setup-node-extra-tools",
          "legacyIndex": 2,
          "title": "추가 빌드 도구는 설치하지 않을게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Tools for Native Modules이 보여요.",
          "body": "추가 도구 자동 설치를 선택하지 않고 Next를 클릭해 주세요. 이 화면이 없으면 다음 카드로 갑니다.",
          "expected": "설치 준비 화면이 보여요.",
          "why": "이번 실습은 추가 빌드 도구를 사용하지 않아요. 기본 Node.js와 npm만 준비해요.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "Tools for Native Modules 화면이 안 보이나요?",
              "instruction": "설치창에서 다른 버튼을 더 누르지 말고, 다음 설치 준비 안내로 넘어가 주세요.",
              "target": "setup-node-install"
            }
          ]
        },
        {
          "id": "setup-node-install",
          "legacyIndex": 2,
          "title": "Node.js 설치 버튼을 눌러 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Ready to install이 보여요.",
          "body": "Install을 클릭해 주세요. 관리자 승인이 필요하면 회사 절차를 따릅니다.",
          "expected": "설치 진행 뒤 완료 화면이 보여요.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행해요.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-node-finish"
            }
          ]
        },
        {
          "id": "setup-node-finish",
          "legacyIndex": 2,
          "title": "Node.js 설치를 마칠게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Completed the Node.js Setup Wizard이 보여요.",
          "body": "Finish를 클릭해 주세요.",
          "expected": "설치 창이 닫히고 바탕화면이 보여요.",
          "why": "지금 보이는 화면을 확인하고 한 단계씩 진행해요.",
          "commands": [],
          "group": "Node.js 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-git-check"
            }
          ]
        },
        {
          "id": "setup-git-check",
          "legacyIndex": 3,
          "title": "Git이 이미 있는지 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 한 줄을 실행하고, 나온 결과에 맞는 버튼을 골라 주세요. 이미 준비된 도구는 설치를 건너뛸 수 있어요.",
          "expected": "버전 또는 오류 메시지를 읽고 아래에서 현재 상태에 맞는 안내를 선택합니다.",
          "why": "Git은 공개된 교육자료를 내 PC에 같은 폴더 구조로 가져올 때 써요.",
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
              "symptom": "설치했는데도 “명령을 찾을 수 없습니다”라고 하나요?",
              "instruction": "설치 전에 열었던 PowerShell에는 새 경로가 반영되지 않을 수 있어요. 새 창을 연 다음 같은 버전 명령으로 확인해 주세요.",
              "target": "setup-new-powershell"
            }
          ],
          "terminal": "standalone",
          "choices": [
            {
              "label": "git version과 버전이 보여요",
              "target": "setup-vscode-check"
            },
            {
              "label": "설치되어 있지 않아요",
              "target": "setup-git-download"
            },
            {
              "label": "다른 버전이거나 잘 모르겠어요",
              "message": "Git 버전은 하나로 고정하지 않았어요. git version으로 시작하는 결과와 회사에서 허용한 설치인지 확인해 주세요. 설치되어 있는데 명령만 안 잡힌다면 새 PowerShell 창에서 다시 확인해 보세요."
            }
          ]
        },
        {
          "id": "setup-git-download",
          "legacyIndex": 3,
          "title": "Git for Windows를 내려받을게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "Git 설치가 필요한 상태예요.",
          "body": "공식 페이지에서 Windows x64 설치 파일을 선택해 주세요.",
          "expected": "Git-버전-64-bit.exe 다운로드가 완료돼요. 실제 버전은 회사 승인 기준을 따릅니다.",
          "why": "파일 이름과 설치 대상을 확인해요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "다운로드가 시작되지 않았나요?",
              "instruction": "브라우저 다운로드 목록에서 실패한 파일과 오류를 먼저 확인해 주세요. 회사에서 차단한 경우에는 다른 사이트로 우회하지 않고 승인된 파일 받기 절차를 사용해요."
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
          "title": "Git 설치 파일을 실행해 볼게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "Git 파일 다운로드가 끝났어요.",
          "body": "다운로드 목록에서 받은 Git 설치 파일을 열어 주세요.",
          "expected": "Git Setup과 사용권 안내가 나타나요.",
          "why": "설치 화면의 제목을 보고 현재 위치를 확인해요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "기대했던 결과가 아직 안 보이나요?",
              "instruction": "현재 창의 제목과 마지막에 표시된 문구를 먼저 읽어 주세요. 실행 중이면 끝날 때까지 기다리고, 오류가 있으면 그 문구를 메모한 뒤 해당 도구의 확인 화면으로 돌아가요."
            }
          ]
        },
        {
          "id": "setup-git-license",
          "legacyIndex": 3,
          "title": "Git 사용권 안내를 읽어 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Information 또는 GNU General Public License이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "안내를 확인하고 Next를 클릭해 주세요.",
          "expected": "설치 위치 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "설치에 표시된 사용권 안내를 읽는 단계예요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-folder",
          "legacyIndex": 3,
          "title": "Git 설치 위치를 확인해 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Destination Location이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "회사 지정 경로 또는 기본 경로를 확인하고 Next를 클릭해 주세요.",
          "expected": "구성 요소 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "회사에서 정한 설치 위치가 있으면 그 위치를 써요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-components",
          "legacyIndex": 3,
          "title": "Git의 기본 구성을 그대로 둘게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Components이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "회사 지정 구성 또는 기본 선택을 유지하고 Next를 클릭해 주세요.",
          "expected": "시작 메뉴 폴더 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "이번 수업은 Git의 기본 기능만 사용해요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-start-menu",
          "legacyIndex": 3,
          "title": "시작 메뉴 이름을 확인해 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Start Menu Folder이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "기본 이름을 유지하고 Next를 클릭해 주세요.",
          "expected": "Git 기본 편집기 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "시작 메뉴에서 Git을 찾을 때 표시될 이름이에요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-editor",
          "legacyIndex": 3,
          "title": "Git 편집기 설정은 그대로 둘게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Choosing the default editor used by Git이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "회사 지정 편집기 또는 기본값을 유지하고 Next를 클릭해 주세요. 이번 실습에서 Git이 별도 편집기를 여는 명령은 사용하지 않아요.",
          "expected": "초기 브랜치 이름 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "이번 실습에서는 Git이 별도 편집기를 여는 명령을 쓰지 않아요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-initial-branch",
          "legacyIndex": 3,
          "title": "새 저장소 이름 설정은 그대로 둘게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Adjusting the name of the initial branch이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "기본 선택을 유지하고 Next를 클릭해 주세요. 이 실습은 기존 저장소를 Clone해요.",
          "expected": "PATH 환경 선택 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "새 저장소를 만드는 대신 이미 있는 교육자료를 가져올 거예요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-path",
          "legacyIndex": 3,
          "title": "PowerShell에서도 Git을 쓰도록 골라 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Adjusting your PATH environment이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "Git from the command line and also from 3rd-party software를 선택하고 Next로 이동해 주세요.",
          "expected": "SSH 실행 파일 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "Git Bash를 따로 열지 않고 수업의 PowerShell에서 git 명령을 쓰게 해요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-ssh",
          "legacyIndex": 3,
          "title": "SSH 설정은 기본값으로 둘게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Choosing the SSH executable이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "기본 선택을 유지하고 Next를 클릭해 주세요. 실습 Clone 주소는 HTTPS예요.",
          "expected": "HTTPS 설정 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "이번에는 HTTPS 주소로 자료를 가져오므로 SSH 설정을 새로 바꾸지 않아요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-https",
          "legacyIndex": 3,
          "title": "회사에서 쓰는 인증서 설정을 확인해 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Choosing HTTPS transport backend이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "회사 지정 인증서 설정을 따르고 Next를 클릭해 주세요. 지정이 없으면 기본값을 그대로 둬요.",
          "expected": "줄바꿈 처리 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "회사 네트워크에서 사용하는 인증서 방식에 맞춰 연결하는 설정이에요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-line-endings",
          "legacyIndex": 3,
          "title": "줄바꿈 설정은 그대로 둘게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Configuring the line ending conversions이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "기본 선택을 유지하고 Next를 클릭해 주세요.",
          "expected": "Git Bash 터미널 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "텍스트의 줄바꿈을 다루는 설정이에요. 수업에서는 안내된 기본값을 유지해요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-terminal",
          "legacyIndex": 3,
          "title": "Git Bash 설정은 그대로 둘게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Configuring the terminal emulator이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "기본 선택을 유지하고 Next를 클릭해 주세요. 수업은 Windows PowerShell에서 진행해요.",
          "expected": "git pull 동작 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "Git Bash용 창을 고르는 항목이에요. 실제 수업은 Windows PowerShell에서 해요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-pull",
          "legacyIndex": 3,
          "title": "git pull 설정은 그대로 둘게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Choose the default behavior of git pull이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "기본 선택을 유지하고 Next를 클릭해 주세요.",
          "expected": "자격 증명 도우미 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "기존 자료를 갱신할 때의 설정이에요. 지금 수업에서는 기본값을 유지해요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-credentials",
          "legacyIndex": 3,
          "title": "로그인 정보 설정을 확인해 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Choose a credential helper이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "회사 지정 설정 또는 기본값을 유지하고 Next를 클릭해 주세요. 공개 자료 Clone에는 로그인이 필요하지 않아요.",
          "expected": "추가 옵션 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "로그인 정보를 다루는 설정이에요. 공개 교육자료를 받는 데 GitHub 로그인은 필요하지 않아요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-extra",
          "legacyIndex": 3,
          "title": "마지막 옵션을 보고 설치해 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Configuring extra options이 보여요. 설치 버전에 따라 일부 화면은 생략될 수 있어요.",
          "body": "기본 선택을 유지하고 Install을 클릭해 주세요. 추가 화면이 나오면 회사 지정값을 확인해요.",
          "expected": "설치 진행 및 완료 화면이 나타나요. 제목이 다른 화면이면 전체 순서에서 해당 제목을 찾아 이동해 주세요.",
          "why": "기본 옵션을 확인하고 Git 파일을 설치할 차례예요.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "이 옵션 화면이 없어요.",
              "instruction": "현재 화면 제목에 해당하는 카드를 찾아 진행해 주세요. 회사에서 설치를 제공했다면 버전만 확인해요."
            }
          ]
        },
        {
          "id": "setup-git-finish",
          "legacyIndex": 3,
          "title": "Git 설치를 마칠게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Completing the Git Setup Wizard가 보여요.",
          "body": "Launch Git Bash와 릴리스 노트 열기를 해제한 뒤 Finish를 클릭해 주세요.",
          "expected": "설치 창이 닫혀요.",
          "why": "정해진 PowerShell 입력 장소로 돌아갑니다.",
          "commands": [],
          "group": "Git 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-vscode-check"
            }
          ]
        },
        {
          "id": "setup-vscode-check",
          "legacyIndex": 4,
          "title": "VS Code가 이미 있는지 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 한 줄을 실행하고, 나온 결과에 맞는 버튼을 골라 주세요. 이미 준비된 도구는 설치를 건너뛸 수 있어요.",
          "expected": "버전 또는 오류 메시지를 읽고 아래에서 현재 상태에 맞는 안내를 선택합니다.",
          "why": "VS Code는 자료를 읽고 AI와 작업하고 개인 파일을 확인할 작업창이에요.",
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
              "symptom": "설치했는데도 “명령을 찾을 수 없습니다”라고 하나요?",
              "instruction": "설치 전에 열었던 PowerShell에는 새 경로가 반영되지 않을 수 있어요. 새 창을 연 다음 같은 버전 명령으로 확인해 주세요.",
              "target": "setup-new-powershell"
            }
          ],
          "terminal": "standalone",
          "choices": [
            {
              "label": "버전 정보가 보여요",
              "target": "setup-new-powershell"
            },
            {
              "label": "설치되어 있지 않아요",
              "target": "setup-vscode-download"
            },
            {
              "label": "다른 버전이거나 잘 모르겠어요",
              "message": "VS Code는 버전을 하나로 고정하지 않았어요. 버전·커밋·x64가 보이면 계속할 수 있어요. 앱은 설치되어 있는데 명령만 안 잡히면 새 PowerShell 창에서 다시 확인해 보세요."
            }
          ]
        },
        {
          "id": "setup-vscode-download",
          "legacyIndex": 4,
          "title": "VS Code 설치 파일을 내려받을게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "VS Code 설치가 필요한 상태예요.",
          "body": "공식 다운로드 페이지에서 Windows의 User Installer x64를 선택해 주세요.",
          "expected": "VSCodeUserSetup-x64-버전.exe 다운로드가 완료돼요. 회사가 System Installer를 지정하면 그 안내를 따릅니다.",
          "why": "Windows x64 안정 버전의 사용자 설치를 준비해요.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "다운로드가 시작되지 않았나요?",
              "instruction": "브라우저 다운로드 목록에서 실패한 파일과 오류를 먼저 확인해 주세요. 회사에서 차단한 경우에는 다른 사이트로 우회하지 않고 승인된 파일 받기 절차를 사용해요."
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
          "title": "VS Code 설치 파일을 실행해 볼게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "다운로드 목록에 받은 VS Code 파일이 있어요.",
          "body": "해당 파일의 열기를 클릭해 주세요.",
          "expected": "Visual Studio Code Setup이 나타나요.",
          "why": "프로그램 이름과 설치 범위를 확인해요.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "기대했던 결과가 아직 안 보이나요?",
              "instruction": "현재 창의 제목과 마지막에 표시된 문구를 먼저 읽어 주세요. 실행 중이면 끝날 때까지 기다리고, 오류가 있으면 그 문구를 메모한 뒤 해당 도구의 확인 화면으로 돌아가요."
            }
          ]
        },
        {
          "id": "setup-vscode-license",
          "legacyIndex": 4,
          "title": "VS Code 사용권 안내를 읽어 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "License Agreement 화면이 보여요.",
          "body": "내용을 확인하고 동의할 수 있으면 I accept the agreement를 선택한 뒤 Next로 이동해 주세요.",
          "expected": "설치 위치 화면을 확인해요.",
          "why": "현재 화면의 선택을 확인하고 진행해요.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-vscode-folder"
            }
          ]
        },
        {
          "id": "setup-vscode-folder",
          "legacyIndex": 4,
          "title": "VS Code 설치 위치를 확인해 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Destination Location 화면이 보여요.",
          "body": "회사 지정 경로 또는 기본 경로를 확인하고 Next를 클릭해 주세요.",
          "expected": "시작 메뉴 폴더 화면을 확인해요.",
          "why": "현재 화면의 선택을 확인하고 진행해요.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-vscode-start-menu"
            }
          ]
        },
        {
          "id": "setup-vscode-start-menu",
          "legacyIndex": 4,
          "title": "VS Code의 시작 메뉴 이름을 확인해 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Start Menu Folder 화면이 보여요.",
          "body": "기본 이름을 유지하고 Next를 클릭해 주세요.",
          "expected": "추가 작업 또는 CLI 선택 화면을 확인해요.",
          "why": "현재 화면의 선택을 확인하고 진행해요.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-vscode-copilot-cli"
            }
          ]
        },
        {
          "id": "setup-vscode-copilot-cli",
          "legacyIndex": 4,
          "title": "추가 명령은 설치하지 않을게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "설치 중 Copilot CLI 선택 화면이 보이는 경우예요.",
          "body": "Don’t add the copilot command를 선택하고 다음으로 이동해 주세요. 해당 화면이 없으면 다음 카드로 갑니다.",
          "expected": "추가 작업 또는 설치 준비 화면을 확인해요.",
          "why": "이번에는 Codex로 실습하므로 이 추가 명령은 필요하지 않아요.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "Copilot CLI 선택 화면이 없나요?",
              "instruction": "설치창에서 버튼을 더 누르지 말고 PATH 선택 안내로 넘어가 주세요.",
              "target": "setup-vscode-path"
            }
          ]
        },
        {
          "id": "setup-vscode-path",
          "legacyIndex": 4,
          "title": "터미널에서 VS Code를 열 수 있게 해요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Select Additional Tasks 화면이 보여요.",
          "body": "Add to PATH가 선택되어 있는지 확인하고 Next를 클릭해 주세요.",
          "expected": "Add to PATH에 체크가 보이면 됐어요. 이 설정은 설치 뒤 새 터미널을 열었을 때 반영돼요.",
          "why": "체크하면 PowerShell에서 code.cmd 명령으로 VS Code를 열 수 있어요.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-vscode-install"
            }
          ]
        },
        {
          "id": "setup-vscode-install",
          "legacyIndex": 4,
          "title": "VS Code 설치를 시작해 주세요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Ready to Install 화면이 보여요.",
          "body": "Install을 클릭해 주세요.",
          "expected": "설치 진행 뒤 완료 화면을 확인해요.",
          "why": "현재 화면의 선택을 확인하고 진행해요.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-vscode-finish"
            }
          ]
        },
        {
          "id": "setup-vscode-finish",
          "legacyIndex": 4,
          "title": "VS Code 설치를 마칠게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "Completing the Visual Studio Code Setup Wizard 화면이 보여요.",
          "body": "Finish를 클릭해 주세요. VS Code가 열리면 시작 화면으로 두세요.",
          "expected": "설치 창이 닫힘을 확인해요.",
          "why": "현재 화면의 선택을 확인하고 진행해요.",
          "commands": [],
          "group": "VS Code 설치",
          "recovery": [
            {
              "symptom": "설치창의 제목이 이 안내와 다른가요?",
              "instruction": "설치 버전에 따라 이 화면이 생략될 수 있어요. 설치창에서는 추가로 누르지 말고 다음 안내의 제목이 지금 창과 같은지 먼저 봐 주세요.",
              "target": "setup-new-powershell"
            }
          ]
        },
        {
          "id": "setup-new-powershell",
          "legacyIndex": 5,
          "title": "새 PowerShell 창을 열어 볼게요",
          "surface": "windows",
          "location": "Windows 바탕화면 또는 설치 창",
          "before": "도구 설치를 마쳤어요.",
          "body": "이전 PowerShell을 닫고 Windows 검색에서 Windows PowerShell을 다시 열어 주세요.",
          "expected": "새 PS …>가 보여요. 열려 있던 VS Code도 저장할 내용이 없다면 닫아 새 경로를 반영해요.",
          "why": "설치 전부터 열려 있던 창에는 새 실행 경로가 반영되지 않을 수 있어요.",
          "commands": [],
          "group": "설치 결과 확인",
          "recovery": [
            {
              "symptom": "기대했던 결과가 아직 안 보이나요?",
              "instruction": "현재 창의 제목과 마지막에 표시된 문구를 먼저 읽어 주세요. 실행 중이면 끝날 때까지 기다리고, 오류가 있으면 그 문구를 메모한 뒤 해당 도구의 확인 화면으로 돌아가요."
            }
          ]
        },
        {
          "id": "setup-verify-python",
          "legacyIndex": 5,
          "title": "Python 정확한 버전을 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 한 줄을 실행해 볼게요. Python 3.11.9이 보이는지 읽고 내 결과를 골라 주세요.",
          "expected": "Python 3.11.9이 보이면 다음 준비로 넘어가요.",
          "why": "설치 결과를 실제 프로그램 실행으로 확인해요.",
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
          "terminal": "standalone",
          "choices": [
            {
              "label": "안내한 결과가 보여요",
              "target": "setup-verify-node"
            },
            {
              "label": "다른 결과이거나 명령이 없어요",
              "target": "setup-python-check"
            }
          ]
        },
        {
          "id": "setup-verify-node",
          "legacyIndex": 5,
          "title": "Node.js 버전을 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 한 줄을 실행해 볼게요. v26.13.1이 보이는지 읽고 내 결과를 골라 주세요.",
          "expected": "v26.13.1이 보이면 다음 준비로 넘어가요.",
          "why": "설치 결과를 실제 프로그램 실행으로 확인해요.",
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
          "terminal": "standalone",
          "choices": [
            {
              "label": "안내한 결과가 보여요",
              "target": "setup-verify-npm"
            },
            {
              "label": "다른 결과이거나 명령이 없어요",
              "target": "setup-node-check"
            }
          ]
        },
        {
          "id": "setup-verify-npm",
          "legacyIndex": 5,
          "title": "npm 실행을 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 한 줄을 실행해 볼게요. npm의 숫자 버전이 보이는지 읽고 내 결과를 골라 주세요.",
          "expected": "npm의 숫자 버전이 보이면 다음 준비로 넘어가요.",
          "why": "설치 결과를 실제 프로그램 실행으로 확인해요.",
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
          "terminal": "standalone",
          "choices": [
            {
              "label": "안내한 결과가 보여요",
              "target": "setup-verify-git"
            },
            {
              "label": "다른 결과이거나 명령이 없어요",
              "target": "setup-node-check"
            }
          ]
        },
        {
          "id": "setup-verify-git",
          "legacyIndex": 5,
          "title": "Git 실행을 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 한 줄을 실행해 볼게요. git version으로 시작하는 버전이 보이는지 읽고 내 결과를 골라 주세요.",
          "expected": "git version으로 시작하는 버전이 보이면 다음 준비로 넘어가요.",
          "why": "설치 결과를 실제 프로그램 실행으로 확인해요.",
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
          "terminal": "standalone",
          "choices": [
            {
              "label": "안내한 결과가 보여요",
              "target": "setup-verify-code"
            },
            {
              "label": "다른 결과이거나 명령이 없어요",
              "target": "setup-git-check"
            }
          ]
        },
        {
          "id": "setup-verify-code",
          "legacyIndex": 5,
          "title": "VS Code 실행을 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 한 줄을 실행하고 VS Code의 버전 정보가 보이는지 골라 주세요.",
          "expected": "버전·커밋·아키텍처 정보가 보이면 명령으로 VS Code를 열 준비가 된 거예요.",
          "why": "설치 결과를 실제 프로그램 실행으로 확인해요.",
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
          "terminal": "standalone",
          "choices": [
            {
              "label": "안내한 결과가 보여요",
              "target": "setup-codex-check"
            },
            {
              "label": "다른 결과이거나 명령이 없어요",
              "target": "setup-vscode-check"
            }
          ]
        },
        {
          "id": "setup-codex-check",
          "legacyIndex": 6,
          "title": "기존 Codex 버전을 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 한 줄을 실행하고, 나온 결과에 맞는 버튼을 골라 주세요. 이미 준비된 도구는 설치를 건너뛸 수 있어요.",
          "expected": "버전 또는 오류 메시지를 읽고 아래에서 현재 상태에 맞는 안내를 선택합니다.",
          "why": "이미 쓰던 Codex가 있다면 지우거나 다시 설치하기 전에 버전부터 볼게요.",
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
              "symptom": "설치했는데도 “명령을 찾을 수 없습니다”라고 하나요?",
              "instruction": "설치 전에 열었던 PowerShell에는 새 경로가 반영되지 않을 수 있어요. 새 창을 연 다음 같은 버전 명령으로 확인해 주세요.",
              "target": "setup-new-powershell"
            }
          ],
          "terminal": "standalone",
          "choices": [
            {
              "label": "codex-cli 0.166.0이 보여요",
              "target": "setup-codex-login"
            },
            {
              "label": "설치되어 있지 않아요",
              "target": "setup-codex-install"
            },
            {
              "label": "다른 버전이거나 잘 모르겠어요",
              "message": "출력된 Codex 버전을 메모해 주세요. 기존 업무용 설치를 바로 덮어쓰지 말고 수업용 0.166.0을 적용할 환경을 확인해요. 준비가 끝나면 여기에서 다시 버전을 확인해 주세요."
            }
          ]
        },
        {
          "id": "setup-codex-install",
          "legacyIndex": 6,
          "title": "수업에서 쓸 Codex를 설치해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "Node.js와 npm 실행을 확인했고 Codex 신규 설치가 필요해요.",
          "body": "회사에서 승인한 설치 환경에서 아래 명령을 실행해 주세요.",
          "expected": "설치가 끝나고 PS …>로 돌아와요. 오류가 있으면 해결한 뒤 진행해 주세요.",
          "why": "npm으로 수업 버전의 Codex를 설치해요.",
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
              "symptom": "“npm.cmd를 찾을 수 없습니다”라고 하나요?",
              "instruction": "먼저 npm의 버전 확인으로 돌아가 주세요. Node.js 설치 후 새 창을 열었는지도 함께 확인해요.",
              "target": "setup-verify-npm"
            },
            {
              "symptom": "EACCES·EPERM 또는 연결 오류가 보이나요?",
              "instruction": "마지막 오류 한 줄을 메모해 주세요. 권한·네트워크 원인을 확인하기 전에는 관리자 권한이나 다른 다운로드 주소로 다시 설치하지 않아요."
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
          "title": "설치한 Codex 버전을 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "설치가 끝났어요. 필요하면 PowerShell을 새로 열었어요.",
          "body": "아래 한 줄을 실행해 볼게요. codex-cli 0.166.0이 보이는지 읽고 내 결과를 골라 주세요.",
          "expected": "codex-cli 0.166.0이 보이면 다음 준비로 넘어가요.",
          "why": "설치가 끝났다는 안내와 실제 실행 결과를 따로 확인해요.",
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
              "symptom": "기대했던 결과가 아직 안 보이나요?",
              "instruction": "현재 창의 제목과 마지막에 표시된 문구를 먼저 읽어 주세요. 실행 중이면 끝날 때까지 기다리고, 오류가 있으면 그 문구를 메모한 뒤 해당 도구의 확인 화면으로 돌아가요."
            }
          ],
          "outputExample": "수업 기준 출력\ncodex-cli 0.166.0",
          "terminal": "standalone",
          "choices": [
            {
              "label": "안내한 결과가 보여요",
              "target": "setup-codex-login"
            },
            {
              "label": "다른 결과이거나 명령이 없어요",
              "target": "setup-codex-check"
            }
          ]
        },
        {
          "id": "setup-codex-login",
          "legacyIndex": 7,
          "title": "Codex 로그인을 시작해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "Codex 버전 확인을 마쳤어요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "공식 로그인 브라우저 또는 인증 안내가 나타나요.",
          "why": "사용할 계정의 Codex 접근을 확인해요.",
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
              "symptom": "브라우저 인증 뒤 돌아오지 못했나요?",
              "instruction": "화면의 오류를 읽고 회사 인증 안내를 확인해 주세요. 로그인 방식이나 네트워크를 바꿔 우회하지 않아요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-codex-authenticate",
          "legacyIndex": 7,
          "title": "회사 계정으로 인증해 주세요",
          "surface": "browser",
          "location": "브라우저",
          "before": "Codex가 연 공식 로그인 화면이에요.",
          "body": "회사 승인 계정으로 표시된 인증을 완료해 주세요. 워크스페이스 선택이 나타나면 안내받은 대상을 선택해 주세요.",
          "expected": "인증 완료 안내가 나타나요. 실제 화면은 계정·회사 설정에 따라 다릅니다.",
          "why": "비밀번호와 인증코드는 본인만 입력해 주세요. 수업 기록이나 AI 요청에는 넣지 않아요.",
          "commands": [],
          "group": "Codex 설치와 로그인",
          "recovery": [
            {
              "symptom": "기대했던 결과가 아직 안 보이나요?",
              "instruction": "현재 창의 제목과 마지막에 표시된 문구를 먼저 읽어 주세요. 실행 중이면 끝날 때까지 기다리고, 오류가 있으면 그 문구를 메모한 뒤 해당 도구의 확인 화면으로 돌아가요."
            }
          ]
        },
        {
          "id": "setup-codex-login-status",
          "legacyIndex": 7,
          "title": "로그인 상태를 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "인증 뒤 PowerShell로 돌아왔어요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "로그인된 상태를 확인해요. 계정 정보가 포함된 출력 원문은 기록 파일에 복사하지 않아요.",
          "why": "로그인과 실제 파일 작업 권한을 따로 확인해요.",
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
              "symptom": "로그인되지 않았다는 안내가 나오나요?",
              "instruction": "로그인 시작 명령으로 돌아가 공식 인증을 다시 진행해 주세요.",
              "target": "setup-codex-login"
            }
          ],
          "terminal": "standalone",
          "choices": [
            {
              "label": "로그인된 상태예요",
              "target": "setup-repository-open"
            },
            {
              "label": "로그인되지 않았어요",
              "target": "setup-codex-login"
            },
            {
              "label": "회사 인증이나 권한 오류가 나요",
              "message": "화면의 오류 이름만 메모해 주세요. 계정·인증코드를 가이드 메모에 붙이지 말고, 회사의 인증 안내에서 그 오류를 확인해요. 정책을 우회하는 다른 로그인 방법은 시도하지 않아요."
            }
          ]
        },
        {
          "id": "setup-repository-open",
          "legacyIndex": 8,
          "title": "교육용 저장소를 열어 볼게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "공개 교육자료 주소를 확인해요.",
          "body": "아래 HRDLecture 링크를 열어 주세요.",
          "expected": "00_강의안내부터 09_실습가이드 등의 파일 목록이 보여요. GitHub 로그인 없이 읽을 수 있어요.",
          "why": "웹의 원본과 내 PC의 사본을 구분해요.",
          "commands": [],
          "group": "자료 복제",
          "recovery": [
            {
              "symptom": "404 또는 Repository not found가 나와요.",
              "instruction": "주소 철자와 회사 네트워크를 확인해 주세요. 다른 저장소 주소나 인증 토큰을 대신 입력하지 않아요."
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
          "title": "교육자료를 둘 폴더를 준비해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "사용자 폴더 아래 Github가 없으면 생성되고 이미 있으면 유지돼요.",
          "why": "일관된 위치에 실습 사본을 보관해요.",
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
              "symptom": "“액세스가 거부되었습니다”라고 하나요?",
              "instruction": "오류에 나온 저장 위치를 확인해 주세요. 회사에서 쓰기를 허용한 사용자 폴더인지 먼저 확인하고, 관리자 권한으로 같은 위치를 강제로 만들지는 않아요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-workspace-enter",
          "legacyIndex": 9,
          "title": "복제할 위치로 이동할게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "일반 권한 Windows PowerShell에 PS …>가 보여요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "명령 입력 경로가 사용자 폴더 아래 Github를 가리켜요.",
          "why": "Clone의 기준 위치를 정해요.",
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
              "symptom": "“경로를 찾을 수 없습니다”라고 하나요?",
              "instruction": "Github 폴더 준비로 돌아가 폴더가 실제로 만들어졌는지 확인해 주세요.",
              "target": "setup-workspace-folder"
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-existing-folder",
          "legacyIndex": 9,
          "title": "기존 실습 폴더를 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "현재 위치가 사용자 폴더 아래 Github예요.",
          "body": "아래 명령은 폴더가 있는지만 확인해요. 결과가 True인지 False인지 보고 골라 주세요.",
          "expected": "True는 이미 폴더가 있다는 뜻이고, False는 아직 없다는 뜻이에요. 기존 폴더가 있으면 지우거나 다시 복제하지 않아요.",
          "why": "이전에 만든 개인 결과가 있다면 그대로 두고 이어서 써요.",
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
              "symptom": "명령에 오류가 표시되나요?",
              "instruction": "먼저 교육자료를 둘 Github 폴더로 이동해 주세요. 그다음 폴더 확인 명령을 실행해요.",
              "target": "setup-workspace-enter"
            }
          ],
          "terminal": "standalone",
          "choices": [
            {
              "label": "False · 아직 폴더가 없어요",
              "target": "setup-repository-clone"
            },
            {
              "label": "True · 이미 폴더가 있어요",
              "target": "setup-repository-enter"
            }
          ]
        },
        {
          "id": "setup-repository-clone",
          "legacyIndex": 9,
          "title": "교육자료를 내 PC로 가져올게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "Github 안에 HRDLecture가 없음을 확인했어요.",
          "body": "아래 Clone 명령을 실행해 주세요.",
          "expected": "파일 받기가 끝나고 PS …>가 돌아와요. HRDLecture 폴더가 생성돼요.",
          "why": "Clone은 원격 자료를 내 PC에 내려받는 작업이에요.",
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
              "symptom": "destination path already exists가 나와요.",
              "instruction": "기존 폴더를 지우지 말고 이동해 확인해 주세요.",
              "target": "setup-repository-enter"
            },
            {
              "symptom": "Repository not found 또는 연결 오류예요.",
              "instruction": "저장소 주소 확인으로 돌아가 해결해 주세요.",
              "target": "setup-repository-open"
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-repository-enter",
          "legacyIndex": 9,
          "title": "HRDLecture 폴더로 이동할게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "Clone이 끝났거나 기존 폴더를 확인했어요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "현재 경로가 HRDLecture를 가리켜요.",
          "why": "이후 명령의 기준 폴더를 HRDLecture 폴더로 맞춥니다.",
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
              "symptom": "“HRDLecture 경로를 찾을 수 없습니다”라고 하나요?",
              "instruction": "교육자료를 둘 Github 폴더로 먼저 돌아가 주세요. 그곳에서 HRDLecture 폴더의 존재를 확인할게요.",
              "target": "setup-workspace-enter"
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-repository-origin",
          "legacyIndex": 9,
          "title": "사본의 원본 주소를 확인해 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "현재 위치가 HRDLecture예요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "https://github.com/01chungee10/HRDLecture.git와 같은 저장소 주소인지 확인해요.",
          "why": "이름이 같은 다른 폴더와 구분해요.",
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
              "symptom": "“not a git repository” 또는 다른 저장소 주소가 나오나요?",
              "instruction": "현재 폴더를 삭제하거나 원격 주소를 바꾸지 마세요. 교육자료를 받은 HRDLecture 폴더 위치부터 다시 확인해 주세요.",
              "target": "setup-repository-enter"
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-practice-branch",
          "legacyIndex": 9,
          "title": "개인 실습 브랜치를 만들어 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "원본 주소를 확인했어요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "practice/my-hrd 브랜치로 전환됐다는 메시지가 나와요.",
          "why": "내 PC 안에서 실습할 작업 위치를 나눠요. 원격 저장소로 보내지는 않아요.",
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
              "symptom": "같은 브랜치가 이미 있어요.",
              "instruction": "기존 작업을 보존하고 git switch practice/my-hrd로 전환해 주세요. 변경 충돌이 있으면 강사에게 확인해요."
            }
          ],
          "terminal": "standalone"
        },
        {
          "id": "setup-vscode-repository",
          "legacyIndex": 9,
          "title": "VS Code에서 실습 폴더를 열어 볼게요",
          "surface": "powershell",
          "location": "별도 Windows PowerShell 창 · 일반 권한",
          "before": "HRDLecture 폴더에서 개인 브랜치를 준비했어요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "VS Code 탐색기에 교육자료 폴더가 보여요.",
          "why": "명령·AI 요청·결과 확인을 같은 작업공간에서 진행해요.",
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
              "symptom": "“code.cmd를 찾을 수 없습니다”라고 하나요?",
              "instruction": "VS Code 설치 뒤 새 PowerShell을 열었는지 확인해 주세요. 실행 확인으로 돌아가 버전을 먼저 읽어요.",
              "target": "setup-verify-code"
            }
          ],
          "terminal": "standalone",
          "scene": {
            "kind": "workspace",
            "title": "VS Code에서는 세 곳을 볼 거예요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "왼쪽 탐색기",
                "text": "HRDLecture 안의 폴더와 파일을 찾아요.",
                "active": false
              },
              {
                "label": "가운데 편집기",
                "text": "선택한 파일을 읽고 내 결과를 고쳐요.",
                "active": false
              },
              {
                "label": "아래쪽 터미널",
                "text": "명령을 실행하거나 Codex와 대화해요.",
                "active": true
              }
            ]
          }
        },
        {
          "id": "setup-vscode-trust",
          "legacyIndex": 10,
          "title": "실습 폴더의 출처를 확인해 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "VS Code가 HRDLecture를 열었어요.",
          "body": "폴더 신뢰 확인이 나타나면 앞에서 확인한 원본의 사본인지 확인하고 회사 기준에 따라 선택해 주세요.",
          "expected": "폴더가 열려요. 신뢰 확인이 없으면 다음으로 갑니다.",
          "why": "출처를 확인한 자료 폴더에서 작업해요.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "명령 검색창이나 터미널이 안 보이나요?",
              "instruction": "VS Code 창을 한 번 선택한 뒤 안내한 단축키를 다시 눌러 주세요. 입력할 곳이 열린 다음에 명령 이름을 적어요."
            }
          ]
        },
        {
          "id": "setup-vscode-profile",
          "legacyIndex": 10,
          "title": "명령 팔레트를 열어 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "VS Code에 HRDLecture 교육자료가 보여요.",
          "body": "Ctrl+Shift+P를 눌러 주세요.",
          "expected": "VS Code 위쪽에 > 표시가 있는 명령 검색창이 열려요.",
          "why": "새 터미널에서 사용할 PowerShell을 고를 준비예요.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "명령 검색창이나 터미널이 안 보이나요?",
              "instruction": "VS Code 창을 한 번 선택한 뒤 안내한 단축키를 다시 눌러 주세요. 입력할 곳이 열린 다음에 명령 이름을 적어요."
            }
          ]
        },
        {
          "id": "setup-vscode-profile-command",
          "legacyIndex": 10,
          "title": "기본 프로필 선택 명령을 실행해 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "명령 팔레트가 열려 있어요.",
          "body": "Terminal: Select Default Profile을 입력하고 같은 이름의 항목을 선택해 주세요.",
          "expected": "사용할 수 있는 터미널 프로필 목록이 보여요.",
          "why": "명령을 실행할 셸을 정합니다.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "명령 검색창이나 터미널이 안 보이나요?",
              "instruction": "VS Code 창을 한 번 선택한 뒤 안내한 단축키를 다시 눌러 주세요. 입력할 곳이 열린 다음에 명령 이름을 적어요."
            }
          ],
          "visual": {
            "path": "12_설명용이미지/03_VSCode_터미널선택.png",
            "alt": "VS Code 공식 문서의 터미널 드롭다운과 Select Default Profile 항목.",
            "caption": "VS Code 공식 문서의 대안 경로 예시 · 터미널의 + 옆 드롭다운에서도 Select Default Profile을 고를 수 있습니다. 본문은 명령 팔레트 경로를 안내합니다.",
            "sourceUrl": "https://code.visualstudio.com/docs/terminal/profiles"
          }
        },
        {
          "id": "setup-vscode-profile-select",
          "legacyIndex": 10,
          "title": "Windows PowerShell을 선택해 주세요",
          "surface": "editor",
          "location": "VS Code",
          "before": "기본 프로필 선택 목록이 열려 있어요.",
          "body": "목록에서 수업에 사용할 Windows PowerShell을 선택합니다.",
          "expected": "이후 새로 여는 터미널에 적용돼요. 이미 열려 있던 터미널은 자동으로 바뀌지 않아요.",
          "why": "기본 프로필을 정한 뒤 새 터미널에서 5.1 버전인지 확인해요.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "Windows PowerShell이 목록에 보이지 않아요.",
              "instruction": "PowerShell 6 이상 설치 환경에서는 자동 감지 목록이 다를 수 있어요. Windows PowerShell 5.1 사용 가능 여부를 강사와 확인해 주세요. 다른 버전으로 진행한 것을 5.1 확인 완료로 표시하지 않아요."
            }
          ]
        },
        {
          "id": "setup-vscode-terminal",
          "legacyIndex": 10,
          "title": "명령 실행용 터미널을 열어 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "Windows PowerShell 프로필을 선택했어요.",
          "body": "상단 Terminal → New Terminal을 선택해 주세요.",
          "expected": "아래쪽에 PS …>가 있는 터미널이 보여요.",
          "why": "명령을 입력할 자리를 준비해요.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "명령 검색창이나 터미널이 안 보이나요?",
              "instruction": "VS Code 창을 한 번 선택한 뒤 안내한 단축키를 다시 눌러 주세요. 입력할 곳이 열린 다음에 명령 이름을 적어요."
            }
          ]
        },
        {
          "id": "setup-name-command-terminal",
          "legacyIndex": 10,
          "title": "터미널 이름 변경용 팔레트를 열어 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "이름을 바꿀 새 PowerShell 터미널이 선택되어 있어요.",
          "body": "Ctrl+Shift+P를 눌러 주세요.",
          "expected": "위쪽에 명령 팔레트가 열려요. 터미널이 하나여서 오른쪽 탭 목록이 숨겨져 있어도 사용할 수 있어요.",
          "why": "지금 선택한 터미널에 알아보기 쉬운 이름을 붙일 거예요.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "명령 검색창이나 터미널이 안 보이나요?",
              "instruction": "VS Code 창을 한 번 선택한 뒤 안내한 단축키를 다시 눌러 주세요. 입력할 곳이 열린 다음에 명령 이름을 적어요."
            }
          ]
        },
        {
          "id": "setup-rename-command-command",
          "legacyIndex": 10,
          "title": "터미널 이름 변경 명령을 실행해 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "명령 팔레트가 열려 있어요.",
          "body": "Terminal: Rename을 입력하고 같은 이름의 명령을 선택해 주세요.",
          "expected": "현재 터미널의 새 이름을 적는 입력칸이 열려요.",
          "why": "명령을 실행할 터미널과 AI 대화용 터미널을 이름으로 구분해요.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "Terminal: Rename 명령이 보이지 않아요.",
              "instruction": "이름을 바꿀 터미널이 실제 열려 있는지 확인해 주세요. 터미널 헤더나 목록 항목을 오른쪽 클릭해 Rename/이름 바꾸기를 선택하는 방법도 사용할 수 있어요."
            }
          ]
        },
        {
          "id": "setup-rename-command-value",
          "legacyIndex": 10,
          "title": "터미널 이름을 명령 실행으로 정해 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "새 터미널 이름 입력칸이 열려 있어요.",
          "body": "기존 입력을 지우고 명령 실행을 입력한 뒤 Enter를 눌러 주세요.",
          "expected": "터미널 헤더 또는 목록에 명령 실행이 보여요.",
          "why": "이름은 입력 장소를 가리켜요. 이름만 바꾸어도 Codex가 자동 실행되지는 않아요.",
          "commands": [],
          "group": "VS Code 작업공간",
          "recovery": [
            {
              "symptom": "명령 검색창이나 터미널이 안 보이나요?",
              "instruction": "VS Code 창을 한 번 선택한 뒤 안내한 단축키를 다시 눌러 주세요. 입력할 곳이 열린 다음에 명령 이름을 적어요."
            }
          ]
        },
        {
          "id": "setup-vscode-location",
          "legacyIndex": 10,
          "title": "명령 실행의 폴더를 확인해 볼게요",
          "surface": "powershell",
          "location": "VS Code → 명령 실행 터미널",
          "before": "명령 실행 터미널이 선택되어 있어요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "Path 아래 실제 HRDLecture 폴더의 전체 경로를 읽어요. 사용자 이름과 상위 경로는 PC마다 다릅니다.",
          "why": "파일을 찾는 기준 위치를 확인해요.",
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
              "symptom": "Path 끝이 HRDLecture가 아닌가요?",
              "instruction": "VS Code의 File → Open Folder에서 실제 HRDLecture 폴더를 열어 주세요. 그 뒤 새 터미널에서 위치를 다시 확인해요.",
              "target": "setup-vscode-terminal"
            }
          ],
          "outputExample": "출력 모양 예시\nPath\n사용자 폴더 / Github / HRDLecture",
          "terminal": "command"
        },
        {
          "id": "setup-vscode-shell-version",
          "legacyIndex": 10,
          "title": "VS Code 터미널도 5.1인지 확인해 볼게요",
          "surface": "powershell",
          "location": "VS Code → 명령 실행 터미널",
          "before": "명령 실행의 현재 위치를 확인했어요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "Major 5, Minor 1이 보여요.",
          "why": "VS Code가 다른 셸을 선택했는지 확인해요.",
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
              "symptom": "표시된 버전이 다른가요?",
              "instruction": "현재 버전이 다른 명령 실행 터미널만 종료해 주세요. 그 뒤 기본 프로필을 Windows PowerShell로 고르고 새 터미널을 열어요.",
              "target": "setup-vscode-profile"
            }
          ],
          "terminal": "command",
          "choices": [
            {
              "label": "Major 5 · Minor 1이 보여요",
              "target": "setup-environment-check"
            },
            {
              "label": "다른 숫자예요 · 이 터미널을 닫고 다시 준비할게요",
              "target": "setup-vscode-profile"
            }
          ]
        },
        {
          "id": "setup-environment-check",
          "legacyIndex": 10,
          "title": "이제 준비 상태를 한 번 모아 볼게요",
          "surface": "powershell",
          "location": "VS Code → 명령 실행 터미널",
          "before": "명령 실행이 HRDLecture 루트에 있어요.",
          "body": "아래 읽기 전용 점검 명령을 실행해 주세요.",
          "expected": "필수 도구·버전·자료 경로의 검사 결과가 나와요. 필수 실패가 있으면 해당 항목을 해결해요.",
          "why": "복잡한 반복 검사는 점검기에 맡기고 로그인과 실제 화면은 따로 확인해요.",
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
              "symptom": "특정 도구에서 실패라고 나오나요?",
              "instruction": "출력에서 실패한 도구 이름을 읽어 주세요. Python·Node·Git·VS Code 중 해당 버전 확인으로 돌아가 실제 결과를 다시 볼게요.",
              "target": "setup-verify-python"
            },
            {
              "symptom": "자료 파일이나 현재 폴더를 못 찾는다고 하나요?",
              "instruction": "먼저 VS Code의 현재 폴더가 HRDLecture인지 확인해 주세요. 없는 파일을 빈 파일로 만들어 통과시키지는 않아요.",
              "target": "setup-vscode-location"
            }
          ],
          "terminal": "command",
          "choices": [
            {
              "label": "필수 검사에 실패가 없어요",
              "target": "setup-new-ai-terminal"
            },
            {
              "label": "도구 버전이 다르대요",
              "target": "setup-verify-python"
            },
            {
              "label": "자료나 폴더를 못 찾는대요",
              "target": "setup-vscode-location"
            }
          ]
        },
        {
          "id": "setup-new-ai-terminal",
          "legacyIndex": 11,
          "title": "AI 대화용 터미널을 더 열어 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "명령 실행 터미널과 환경 점검을 준비했어요.",
          "body": "Terminal → New Terminal로 새 PowerShell을 하나 열어 주세요.",
          "expected": "명령 실행과 새 터미널이 목록에 보여요.",
          "why": "명령과 AI 요청의 입력 장소를 분리해요.",
          "commands": [],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "명령 검색창이나 터미널이 안 보이나요?",
              "instruction": "VS Code 창을 한 번 선택한 뒤 안내한 단축키를 다시 눌러 주세요. 입력할 곳이 열린 다음에 명령 이름을 적어요."
            }
          ],
          "visual": {
            "path": "12_설명용이미지/04_VSCode_터미널목록.png",
            "alt": "VS Code 공식 문서의 여러 터미널 목록 예시.",
            "caption": "VS Code 공식 문서의 터미널 목록 예시 · 탭 이름은 안내에 따라 설정합니다.",
            "sourceUrl": "https://code.visualstudio.com/docs/terminal/getting-started"
          }
        },
        {
          "id": "setup-name-ai-terminal",
          "legacyIndex": 11,
          "title": "터미널 이름 변경용 팔레트를 열어 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "이름을 바꿀 새 PowerShell 터미널이 선택되어 있어요.",
          "body": "Ctrl+Shift+P를 눌러 주세요.",
          "expected": "위쪽에 명령 팔레트가 열려요. 터미널이 하나여서 오른쪽 탭 목록이 숨겨져 있어도 사용할 수 있어요.",
          "why": "지금 선택한 터미널에 알아보기 쉬운 이름을 붙일 거예요.",
          "commands": [],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "명령 검색창이나 터미널이 안 보이나요?",
              "instruction": "VS Code 창을 한 번 선택한 뒤 안내한 단축키를 다시 눌러 주세요. 입력할 곳이 열린 다음에 명령 이름을 적어요."
            }
          ]
        },
        {
          "id": "setup-rename-ai-command",
          "legacyIndex": 11,
          "title": "터미널 이름 변경 명령을 실행해 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "명령 팔레트가 열려 있어요.",
          "body": "Terminal: Rename을 입력하고 같은 이름의 명령을 선택해 주세요.",
          "expected": "현재 터미널의 새 이름을 적는 입력칸이 열려요.",
          "why": "명령을 실행할 터미널과 AI 대화용 터미널을 이름으로 구분해요.",
          "commands": [],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "Terminal: Rename 명령이 보이지 않아요.",
              "instruction": "이름을 바꿀 터미널이 실제 열려 있는지 확인해 주세요. 터미널 헤더나 목록 항목을 오른쪽 클릭해 Rename/이름 바꾸기를 선택하는 방법도 사용할 수 있어요."
            }
          ]
        },
        {
          "id": "setup-rename-ai-value",
          "legacyIndex": 11,
          "title": "새 터미널 이름을 AI 대화로 정해 주세요",
          "surface": "editor",
          "location": "VS Code",
          "before": "새 터미널 이름 입력칸이 열려 있어요.",
          "body": "기존 입력을 지우고 AI 대화를 입력한 뒤 Enter를 눌러 주세요.",
          "expected": "터미널 헤더나 목록에 AI 대화가 보이면 됐어요. Codex는 다음 행동에서 시작해요.",
          "why": "이름은 입력 장소를 가리켜요. 이름만 바꾸어도 Codex가 자동 실행되지는 않아요.",
          "commands": [],
          "group": "AI 대화 준비",
          "recovery": [
            {
              "symptom": "명령 검색창이나 터미널이 안 보이나요?",
              "instruction": "VS Code 창을 한 번 선택한 뒤 안내한 단축키를 다시 눌러 주세요. 입력할 곳이 열린 다음에 명령 이름을 적어요."
            }
          ],
          "scene": {
            "kind": "terminal",
            "title": "두 탭의 역할을 나눠볼게요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "명령 실행",
                "text": "PS 입력줄에 한 줄 명령을 넣는 곳이에요.",
                "active": false
              },
              {
                "label": "AI 대화",
                "text": "처음에는 PS예요. Codex를 시작한 뒤 한국어 요청을 넣어요.",
                "active": true
              }
            ]
          }
        },
        {
          "id": "setup-ai-location",
          "legacyIndex": 11,
          "title": "AI 대화 터미널의 폴더를 확인해 볼게요",
          "surface": "powershell",
          "location": "VS Code → AI 대화 터미널 · 아직 PowerShell",
          "before": "AI 대화에 아직 PS …>가 보여요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "명령 실행과 같은 HRDLecture 폴더의 전체 경로인지 확인해요.",
          "why": "터미널마다 현재 위치가 다를 수 있어요.",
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
              "symptom": "명령 실행과 다른 폴더가 나오나요?",
              "instruction": "AI 대화용 터미널을 닫고, HRDLecture를 연 VS Code에서 새 AI 대화 터미널을 만들어 주세요. 명령 실행 탭은 그대로 둬요.",
              "target": "setup-new-ai-terminal"
            }
          ],
          "terminal": "ai"
        },
        {
          "id": "setup-codex-start",
          "legacyIndex": 11,
          "title": "Codex를 시작해 볼게요",
          "surface": "powershell",
          "location": "VS Code → AI 대화 터미널 · PowerShell에서 실행",
          "before": "AI 대화의 경로가 HRDLecture임을 확인했어요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "Codex 대화 입력 화면이 나타나요. 회사 정책에 따른 설정은 해당 안내를 따릅니다.",
          "why": "자연어 요청을 받을 AI 프로그램을 시작해요.",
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
              "symptom": "설치나 로그인 오류예요.",
              "instruction": "Codex 버전과 로그인을 확인해 주세요.",
              "target": "setup-codex-version"
            },
            {
              "symptom": "권한 설정이 거부돼요.",
              "instruction": "회사 정책이 우선해요. 우회하지 말고 담당자에게 확인해 주세요."
            }
          ],
          "terminal": "ai",
          "scene": {
            "kind": "terminal",
            "title": "이 탭은 지금 PowerShell이에요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "선택할 탭",
                "text": "AI 대화",
                "active": true
              },
              {
                "label": "시작하기 전",
                "text": "PS 입력줄에서 Codex 시작 명령을 실행해요.",
                "active": false
              },
              {
                "label": "시작한 뒤",
                "text": "Codex 입력창이 보이면 한국어 요청을 보낼 수 있어요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "setup-codex-status",
          "legacyIndex": 11,
          "title": "Codex의 작업 상태를 읽어 볼게요",
          "surface": "codex",
          "location": "VS Code → AI 대화 터미널",
          "before": "Codex 입력창이 보여요.",
          "body": "아래 /status를 AI 대화의 Codex 입력창에 입력합니다.",
          "expected": "현재 폴더가 HRDLecture인지, 표시된 권한과 계정 상태가 회사 안내와 맞는지 읽어 주세요. 화면에 표시된 항목을 기록합니다.",
          "why": "시작할 때 요청한 옵션이 실제 대화에 어떻게 적용됐는지 확인해요.",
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
              "symptom": "PowerShell 오류가 나와요.",
              "instruction": "/status는 Codex 안의 명령이에요. Codex부터 시작해 주세요.",
              "target": "setup-codex-start"
            }
          ],
          "terminal": "ai"
        },
        {
          "id": "setup-read-fake-data",
          "legacyIndex": 12,
          "title": "가상자료 읽기를 요청해 볼게요",
          "surface": "codex",
          "location": "VS Code → AI 대화 터미널",
          "before": "Codex의 현재 작업 경로를 확인했어요.",
          "body": "아래 요청을 AI 대화에 보내 주세요. 답을 받으면 어떤 파일을 읽었는지와 무엇을 아직 확인하지 못했는지 볼게요.",
          "expected": "지정 파일에 근거한 요약과 실제 읽기·실행 성공 여부가 나와요.",
          "why": "AI가 이미 알고 있는 설명을 말하는지, 내 PC의 지정 파일을 실제로 읽었는지 구분해요.",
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
              "symptom": "지정한 가상자료 파일을 못 찾았다고 하나요?",
              "instruction": "AI가 말한 현재 폴더를 /status에서 확인해 주세요. HRDLecture가 아니라면 대화를 끝낸 뒤 올바른 폴더에서 다시 시작해야 해요.",
              "target": "setup-codex-status"
            },
            {
              "symptom": "권한 때문에 읽지 못했다고 하나요?",
              "instruction": "실제 오류 한 줄을 남겨 주세요. 읽지 못한 상태에서는 읽기 완료로 체크하지 말고, 표시된 회사 권한 안내를 확인해요."
            }
          ],
          "terminal": "ai",
          "requestSummary": {
            "inputs": [
              "06_공통자료/00_가상데이터_설명.md만 읽어요",
              "현재 폴더와 실제 Python 3.11.9 실행 여부를 확인해요"
            ],
            "outputs": []
          }
        },
        {
          "id": "setup-write-fake-file",
          "legacyIndex": 13,
          "title": "환경 확인용 파일을 만들어 볼게요",
          "surface": "codex",
          "location": "VS Code → AI 대화 터미널",
          "before": "지정한 가상자료 읽기를 확인했어요.",
          "body": "이번에는 아래 요청으로 짧은 파일 하나를 저장하게 해 볼게요. 저장이 끝났다고 답하면 다음 행동에서 파일을 직접 읽어요.",
          "expected": "00_환경확인_FAKE.txt를 만들거나 기존 내용과 비교한 결과가 나와요.",
          "why": "대화에 글이 나온 것과 내 PC에 파일이 저장된 것은 따로 확인해야 해요.",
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
              "symptom": "파일을 만들었다고 답하지 않았거나 쓰기 오류가 있나요?",
              "instruction": "같은 AI 대화에서 08_실습산출물/00_환경확인_FAKE.txt에 실제 저장했는지 확인해 달라고 요청해 주세요. 기존 파일이 있다면 덮어쓰지 않고 내용만 비교하게 해요."
            }
          ],
          "terminal": "ai",
          "scene": {
            "kind": "files",
            "title": "AI가 쓴 파일을 직접 찾아볼게요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "HRDLecture",
                "text": "교육자료를 받은 폴더예요.",
                "active": false
              },
              {
                "label": "08_실습산출물",
                "text": "내가 만든 결과를 저장할 폴더예요.",
                "active": false
              },
              {
                "label": "00_환경확인_FAKE.txt",
                "text": "이번에 읽기·쓰기를 확인할 파일이에요.",
                "active": true
              }
            ]
          },
          "requestSummary": {
            "inputs": [
              "지정한 두 줄의 가상 확인 문구",
              "같은 파일이 있으면 덮어쓰지 않고 본문을 비교해요"
            ],
            "outputs": [
              {
                "label": "읽기·쓰기를 확인할 개인 FAKE 파일",
                "path": "08_실습산출물/00_환경확인_FAKE.txt"
              }
            ]
          }
        },
        {
          "id": "setup-read-fake-file",
          "legacyIndex": 14,
          "title": "파일 본문을 직접 읽어 볼게요",
          "surface": "powershell",
          "location": "VS Code → 명령 실행 터미널",
          "before": "AI 요청이 끝났어요. 명령 실행을 선택해 주세요.",
          "body": "아래 명령을 실행해 주세요.",
          "expected": "HRD_SETUP_FAKE와 This is synthetic training data. 두 줄이 실제로 보여요.",
          "why": "AI의 저장 보고를 별도의 읽기로 확인해요.",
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
              "symptom": "파일 없음 또는 읽기 오류예요.",
              "instruction": "저장 경로와 실제 오류를 확인하고 해결한 뒤 다시 읽어 주세요.",
              "target": "setup-write-fake-file"
            }
          ],
          "outputExample": "확인할 본문\nHRD_SETUP_FAKE\nThis is synthetic training data.",
          "terminal": "command",
          "scene": {
            "kind": "result",
            "title": "실제 파일에서 이 두 줄을 읽어요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "첫 줄",
                "text": "HRD_SETUP_FAKE",
                "active": true
              },
              {
                "label": "둘째 줄",
                "text": "This is synthetic training data.",
                "active": true
              },
              {
                "label": "뜻",
                "text": "AI의 대화 답변과 별도로, 파일이 저장되었는지 확인하는 거예요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "setup-open-fake-file",
          "legacyIndex": 14,
          "title": "탐색기에서 생성된 파일을 열어 볼게요",
          "surface": "editor",
          "location": "VS Code",
          "before": "명령 실행 탭에서 파일의 두 줄을 읽었어요.",
          "body": "VS Code 왼쪽 탐색기에서 08_실습산출물을 펼치고 00_환경확인_FAKE.txt를 눌러 주세요.",
          "expected": "가운데 편집기에 같은 두 줄이 보이면 됐어요.",
          "why": "방금 터미널에서 읽은 내용이 어느 파일에 있는지 연결해 볼게요.",
          "commands": [],
          "group": "첫 파일 만들기",
          "recovery": [
            {
              "symptom": "탐색기에 FAKE 파일이 안 보이나요?",
              "instruction": "Ctrl+P에서 08_실습산출물/00_환경확인_FAKE.txt를 찾아 열어 주세요. 검색 결과에도 없다면 저장 확인으로 돌아가요.",
              "target": "setup-write-fake-file"
            }
          ]
        },
        {
          "id": "setup-local-guide",
          "legacyIndex": 15,
          "title": "지금 보고 있는 가이드를 계속 쓸게요",
          "surface": "browser",
          "location": "지금 보고 있는 가이드 창",
          "before": "VS Code에서 가상자료를 읽고 FAKE 파일도 확인했어요.",
          "body": "이 가이드 창으로 돌아와 주세요. 지금 보이는 창이 앞으로도 따라갈 안내 화면이에요. 브라우저에 같은 가이드를 또 열 필요는 없어요.",
          "expected": "지금까지 따라온 행동과 진행 위치가 이 창에 그대로 보이면 됐어요.",
          "why": "가이드 창이 여러 개 생기면 어디까지 했는지 헷갈릴 수 있어요.",
          "commands": [],
          "group": "실습 시작",
          "recovery": [
            {
              "symptom": "같은 가이드가 두 탭에 열려 있나요?",
              "instruction": "지금까지 진행한 위치가 남아 있는 탭 하나를 골라 계속 써 주세요. 다른 탭의 체크와 자동으로 합쳐지지는 않아요."
            }
          ]
        },
        {
          "id": "setup-local-guide-read",
          "legacyIndex": 15,
          "title": "자료를 본 뒤 이 안내로 돌아와 볼게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "지금까지 사용한 가이드 창이 열려 있어요.",
          "body": "준비 자료에서 “가상 데이터와 점수의 의미”를 열어 주세요. 자료는 새 탭에서 읽고, 확인한 뒤에는 이 가이드 탭으로 돌아와 주세요.",
          "expected": "자료를 보고 원래 가이드의 진행 위치로 돌아오면 됐어요. 이 창이 잘 열리면 아래에서 준비 마무리를 골라 주세요.",
          "why": "가이드는 따라갈 순서를 보여 주고, 자료 탭은 근거를 읽는 곳이에요.",
          "commands": [],
          "group": "실습 시작",
          "recovery": [
            {
              "symptom": "자료 주소가 없거나 열리지 않나요?",
              "instruction": "먼저 VS Code에 받은 HRDLecture 폴더에서 06_공통자료/00_가상데이터_설명.md를 열어 읽어 주세요. 가이드는 지금 창을 그대로 사용해요."
            }
          ],
          "choices": [
            {
              "label": "자료를 보고 돌아왔어요",
              "target": "setup-close-setup-chat"
            },
            {
              "label": "오프라인용 가이드가 필요해요",
              "target": "setup-server-terminal"
            },
            {
              "label": "자료가 새 탭으로 안 열려요",
              "message": "브라우저가 새 탭을 막았는지 주소창의 알림을 확인해 주세요. 같은 탭에 자료가 열렸다면 뒤로 가기를 눌러 이 가이드로 돌아오세요."
            }
          ],
          "scene": {
            "kind": "workspace",
            "title": "가이드와 자료 탭은 이렇게 오가요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "가이드 탭",
                "text": "지금 할 행동과 돌아올 위치가 있어요.",
                "active": true
              },
              {
                "label": "자료 탭",
                "text": "근거 파일을 읽어요.",
                "active": false
              },
              {
                "label": "다시 가이드 탭",
                "text": "읽은 뒤 다음 행동을 이어가요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "setup-server-terminal",
          "legacyIndex": 16,
          "title": "선택 · 가이드 서버용 터미널을 열어 볼게요",
          "surface": "editor",
          "location": "VS Code → 가이드 서버 터미널 준비",
          "before": "인터넷 없이 내 PC의 자료로 가이드를 열어야 하고, 회사에서 로컬 서버 사용을 허용한 경우에만 따라 해 주세요.",
          "body": "VS Code의 Terminal → New Terminal을 눌러 새 터미널 하나를 열어 주세요. 명령 실행과 AI 대화 탭은 그대로 둡니다.",
          "expected": "세 번째 PowerShell 터미널이 열려요.",
          "why": "서버가 실행 중일 때도 실습 명령과 AI 대화를 계속 사용할 수 있게 해요.",
          "commands": [],
          "group": "필요할 때만 · 오프라인 가이드",
          "recovery": [
            {
              "symptom": "파일 방식의 가이드가 잘 열렸어요.",
              "instruction": "이 선택 묶음을 건너뛰고 준비 단계 AI 대화를 마치세요.",
              "target": "setup-close-setup-chat"
            }
          ],
          "optional": true,
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "지금 가이드가 잘 보이면 건너뛰기"
        },
        {
          "id": "setup-server-rename-palette",
          "legacyIndex": 16,
          "title": "선택 · 서버 터미널 이름 변경을 준비해 볼게요",
          "surface": "editor",
          "location": "VS Code → 가이드 서버 터미널 준비",
          "before": "방금 만든 세 번째 터미널이 선택되어 있어요.",
          "body": "Ctrl+Shift+P를 눌러 주세요.",
          "expected": "명령 팔레트가 열려요.",
          "why": "서버 전용 터미널을 알아보기 쉽게 이름을 정해요.",
          "commands": [],
          "group": "필요할 때만 · 오프라인 가이드",
          "recovery": [
            {
              "symptom": "파일 방식의 가이드가 잘 열렸어요.",
              "instruction": "이 선택 묶음을 건너뛰고 준비 단계 AI 대화를 마치세요.",
              "target": "setup-close-setup-chat"
            }
          ],
          "optional": true,
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "지금 가이드가 잘 보이면 건너뛰기"
        },
        {
          "id": "setup-server-rename-command",
          "legacyIndex": 16,
          "title": "선택 · 서버 터미널 이름 변경 명령을 골라 볼게요",
          "surface": "editor",
          "location": "VS Code → 가이드 서버 터미널 준비",
          "before": "명령 팔레트가 열려 있어요.",
          "body": "Terminal: Rename을 입력하고 같은 이름의 명령을 선택해 주세요.",
          "expected": "새 이름 입력칸이 열려요.",
          "why": "선택한 세 번째 터미널의 이름만 바꿉니다.",
          "commands": [],
          "group": "필요할 때만 · 오프라인 가이드",
          "recovery": [
            {
              "symptom": "파일 방식의 가이드가 잘 열렸어요.",
              "instruction": "이 선택 묶음을 건너뛰고 준비 단계 AI 대화를 마치세요.",
              "target": "setup-close-setup-chat"
            }
          ],
          "optional": true,
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "지금 가이드가 잘 보이면 건너뛰기"
        },
        {
          "id": "setup-server-rename-value",
          "legacyIndex": 16,
          "title": "선택 · 이름을 가이드 서버로 정해 볼게요",
          "surface": "editor",
          "location": "VS Code → 가이드 서버 터미널 준비",
          "before": "선택한 터미널의 이름 입력칸이 열려 있어요.",
          "body": "가이드 서버를 입력하고 Enter를 눌러 주세요.",
          "expected": "명령 실행·AI 대화·가이드 서버라는 이름으로 터미널을 구분할 수 있어요.",
          "why": "실습 명령을 실행할 자리를 서버가 차지하지 않게 해요.",
          "commands": [],
          "group": "필요할 때만 · 오프라인 가이드",
          "recovery": [
            {
              "symptom": "파일 방식의 가이드가 잘 열렸어요.",
              "instruction": "이 선택 묶음을 건너뛰고 준비 단계 AI 대화를 마치세요.",
              "target": "setup-close-setup-chat"
            }
          ],
          "optional": true,
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "지금 가이드가 잘 보이면 건너뛰기"
        },
        {
          "id": "setup-local-server",
          "legacyIndex": 16,
          "title": "필요할 때만 로컬 서버를 실행해 볼게요",
          "surface": "powershell",
          "location": "VS Code → 가이드 서버 터미널",
          "before": "가이드 서버 터미널의 PS 입력줄이 선택되어 있고 현재 폴더는 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. 서버가 실행된 뒤에는 이 탭에 일반 실습 명령을 넣지 않아요.",
          "expected": "http://127.0.0.1:8765/ 실습 주소가 출력되고 서버가 실행된 상태로 유지돼요. 명령 실행·AI 대화 터미널은 계속 별도로 사용할 수 있어요.",
          "why": "같은 PC의 파일을 읽는 선택 경로예요.",
          "commands": [
            {
              "label": "가이드 서버 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/05_로컬실행.py\" --legacy"
            }
          ],
          "group": "필요할 때만 · 오프라인 가이드",
          "recovery": [
            {
              "symptom": "8765 포트가 사용 중이에요.",
              "instruction": "기존 서버를 임의 종료하지 말고 상세 문제 해결의 다른 포트 사용 안내를 확인해 주세요."
            }
          ],
          "optional": true,
          "terminal": "server",
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "지금 가이드가 잘 보이면 건너뛰기"
        },
        {
          "id": "setup-local-server-browser",
          "legacyIndex": 16,
          "title": "로컬 서버 주소를 열어 볼게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "서버가 실습 주소를 출력했어요.",
          "body": "브라우저 주소창에 http://127.0.0.1:8765/를 입력해 주세요.",
          "expected": "가이드가 열려요. 가이드 서버 탭을 유지한 채 이후 명령은 명령 실행 탭, Codex 요청은 AI 대화 탭에서 진행해요. 수업 후 서버를 끝낼 때만 가이드 서버 탭에서 Ctrl+C를 누릅니다.",
          "why": "서버와 명령 입력용 터미널을 구분해요.",
          "commands": [],
          "group": "필요할 때만 · 오프라인 가이드",
          "recovery": [
            {
              "symptom": "이 사이트에 연결할 수 없다고 하나요?",
              "instruction": "가이드 서버 탭에 서버 주소가 출력되어 있고 실행이 계속되고 있는지 확인해 주세요.",
              "target": "setup-local-server"
            }
          ],
          "optional": true,
          "skipTo": "setup-close-setup-chat",
          "skipLabel": "지금 가이드가 잘 보이면 건너뛰기"
        },
        {
          "id": "setup-close-setup-chat",
          "legacyIndex": 17,
          "title": "준비 단계 AI 대화를 마칠게요",
          "surface": "codex",
          "location": "VS Code → AI 대화 터미널",
          "before": "가상자료 읽기·쓰기와 파일 본문을 확인했어요.",
          "body": "AI 대화의 Codex에 종료 명령을 보내 주세요.",
          "expected": "AI 대화가 PS …>로 돌아와요. 파일과 명령 실행 터미널은 유지돼요.",
          "why": "요구분석은 사전 자료만 사용하는 새 대화로 시작해요.",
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
              "symptom": "/exit를 넣었더니 명령을 찾을 수 없다고 하나요?",
              "instruction": "지금 입력줄이 PS라면 이미 Codex가 끝난 상태예요. 종료를 반복하지 말고 준비 마무리로 이동해 주세요.",
              "target": "setup-ready-for-analysis"
            }
          ],
          "terminal": "ai"
        },
        {
          "id": "setup-ready-for-analysis",
          "legacyIndex": 17,
          "title": "요구분석으로 이동할게요",
          "surface": "browser",
          "location": "브라우저",
          "before": "도구 실행과 FAKE 파일을 실제로 확인했어요.",
          "body": "실제로 확인한 준비 항목만 체크해 주세요. 이제 01 요구분석으로 넘어가 교육 요청을 읽어볼게요.",
          "expected": "다음 단계가 보이면 준비를 마친 거예요. 오늘 수업은 6명·180분, 사례의 교육은 240명·12시간이라는 차이도 기억해 주세요.",
          "why": "확인한 환경에서 HRD 업무 실습을 시작해요.",
          "commands": [],
          "group": "실습 시작",
          "recovery": [
            {
              "symptom": "기대했던 결과가 아직 안 보이나요?",
              "instruction": "현재 창의 제목과 마지막에 표시된 문구를 먼저 읽어 주세요. 실행 중이면 끝날 때까지 기다리고, 오류가 있으면 그 문구를 메모한 뒤 해당 도구의 확인 화면으로 돌아가요."
            }
          ]
        }
      ],
      "prompt": "Windows PowerShell 5.1에서 HRDLecture 실습 준비를 도와 주세요.\n기준은 Windows 11 x64, Python 3.11.9 정확한 버전, Node.js 26.13.1 LTS,\nGit for Windows, VS Code, Codex CLI 0.166.0입니다.\n먼저 내가 완료한 단계와 실제 오류·버전 출력·현재 작업 폴더를 확인해 주세요.\n회사 PC의 관리자 승인, Enterprise 로컬 Codex 권한, SSO, 네트워크, DRM/DLP가\n확인되었는지는 추정하지 말고 미확인으로 구분해 주세요.\n다른 Python 3.11 패치를 자동 제거하거나 다운그레이드하지 마세요.\n셸 명령은 Windows PowerShell용으로 제시하고 npm.cmd와 codex.cmd를 사용해 주세요.\n셸에 입력할 명령과 Codex에 보낼 요청문을 구분해 주세요.\n저장소는 교육용 공개 원본이며 URL은 https://github.com/01chungee10/HRDLecture.git 입니다.\nGitHub 초대·로그인·토큰 없이 파일 조회와 Clone을 안내해 주세요.\n404나 연결 오류가 나면 주소·회사 네트워크·실제 오류를 확인해 주세요.\n기본 작업 폴더는 사용자 폴더 아래 Github/HRDLecture이며 브랜치는 practice/my-hrd입니다.\n기존 폴더·파일·브랜치를 보존하고 행동별 실행 장소와 기대 결과를 설명해 주세요.\n실행 정책·TLS 검사·Windows 샌드박스·회사 정책을 해제하지 마세요.\nCodex 로그인과 상태 확인, 가상자료 읽기, 08_실습산출물/00_환경확인_FAKE.txt 쓰기를 확인한 뒤\n09_실습가이드/19_이전실습페이지.html을 열어 01 요구분석으로 안내해 주세요.\n기본 경로는 Python 표준라이브러리로 진행하고 R 재현은 선택 부록으로 안내해 주세요.\n실제로 확인된 성공과 아직 확인하지 못한 항목을 나누어 알려 주세요.",
      "output": {
        "path": "",
        "templatePath": "",
        "starter": ""
      },
      "checks": [
        {
          "id": "setup-environment",
          "label": "내 PC가 Windows 11 x64인지, PowerShell 5.1·WinGet과 회사 설치 환경이 준비됐는지 확인했어요."
        },
        {
          "id": "setup-versions",
          "label": "Python 3.11.9·Node.js 26.13.1·Codex CLI 0.166.0과 Git·VS Code를 실제로 실행해 봤어요."
        },
        {
          "id": "setup-access",
          "label": "회사 Codex 로그인과 사용할 권한, 공개 교육자료의 파일 목록을 확인했어요."
        },
        {
          "id": "setup-clone",
          "label": "내 PC의 HRDLecture에서 practice/my-hrd 브랜치를 확인했어요."
        },
        {
          "id": "setup-codex",
          "label": "VS Code에서 Codex를 열고 회사 워크스페이스·현재 폴더·실제 권한을 읽었어요."
        },
        {
          "id": "setup-smoke",
          "label": "AI가 가상자료를 읽고 FAKE 파일을 저장한 뒤, 내가 그 파일의 본문도 읽었어요."
        },
        {
          "id": "setup-open",
          "label": "지금 사용하는 가이드에서 단계와 자료를 열고, 자료를 읽은 뒤 안내로 돌아왔어요."
        },
        {
          "id": "setup-scope",
          "label": "오늘의 6명·180분 수업과 가상 교육의 240명·12시간을 구분할 수 있어요."
        }
      ],
      "notes": [
        "준비는 수업 전에 해 주세요. 도구 버전이 맞아도 로그인과 파일 읽기·쓰기는 PC마다 달라서 직접 확인해야 해요. 설치 절차의 공식 문서는 2026-11-30에 확인했어요.",
        "오늘 180분은 도입 10분, 요구분석 25분, 설계 20분, 개발 35분, 휴식 10분, 운영 20분, 평가 45분, 적용 15분으로 진행해요.",
        "화면의 체크는 내가 확인한 기록이에요. 가이드가 내 PC의 명령을 대신 실행하거나 산출물을 자동으로 채점하지는 않아요.",
        "가이드의 메모와 진행 위치는 이 브라우저에 남아요. VS Code의 개인 결과 파일과는 별개예요. 브라우저나 접속 주소를 바꿀 때는 필요한 기록을 먼저 내려받아 두세요.",
        "교육자료의 원본은 공개 저장소예요. 파일을 읽거나 내 PC로 복제하는 데 수강생별 GitHub 초대는 필요하지 않아요.",
        "평가에서는 준비된 분석결과를 읽어요. R 설치·전체 자료 재생성·추가 Python 패키지 설치는 기본 수업에 포함되지 않아요."
      ],
      "milestones": [
        {
          "title": "처음 명령을 넣어봐요",
          "description": "PowerShell 창을 열고, 복사한 명령을 실행한 뒤 결과를 읽어볼게요.",
          "startAction": "setup-welcome"
        },
        {
          "title": "필요한 도구만 설치해요",
          "description": "이미 준비된 도구는 건너뛰고, 수업에서 쓸 버전을 확인해요.",
          "startAction": "setup-python-check"
        },
        {
          "title": "Codex에 로그인해요",
          "description": "회사에서 사용하는 계정으로 AI 대화를 준비해요.",
          "startAction": "setup-codex-check"
        },
        {
          "title": "교육자료를 내 PC로 가져와요",
          "description": "공개 교육자료를 받아 개인 작업 공간을 만들어요.",
          "startAction": "setup-repository-open"
        },
        {
          "title": "VS Code에서 두 자리를 나눠요",
          "description": "명령 실행 탭과 AI 대화 탭을 이름으로 구분해요.",
          "startAction": "setup-vscode-trust"
        },
        {
          "title": "AI가 읽고 쓰는지 확인해요",
          "description": "가상자료를 읽고 개인 FAKE 파일을 저장해 첫 성공을 확인해요.",
          "startAction": "setup-read-fake-data"
        }
      ],
      "decisionQuestion": "내 PC에서 AI가 지정한 가상자료를 읽고, 내가 확인할 파일로 저장할 수 있나요?"
    },
    {
      "id": "analysis",
      "number": "01",
      "title": "요구분석 · 근거와 가정",
      "duration": "25분 · 입력 확인 5분 + 초안 10분 + 판단 5분 + 저장 확인 5분",
      "goal": "교육 요청에서 확인한 사실과 아직 모르는 것을 나누고, 내 판단을 요구분석 파일에 남겨볼게요.",
      "context": "기획 기준일은 2026-07-27입니다. 사전 명부와 교육 요청을 읽고, 11/30에 확인한 공개 사업 배경을 사례의 참고 맥락으로 사용합니다.",
      "inputs": [
        {
          "label": "사업 배경은 어디까지 참고할까요?",
          "path": "01_요구분석/01_사업과조직_배경.md",
          "description": "공개 사업 정보와 가상 조직·업무 상황을 소개합니다. 외부 자료 확인일은 2026-11-30입니다.",
          "role": "input"
        },
        {
          "label": "리더 240명의 사전명부",
          "path": "01_요구분석/02_전체리더_사전명부.csv",
          "description": "7/27 기준의 가상 리더 240명과 8개 맥락별 30명을 확인해요.",
          "role": "input"
        },
        {
          "label": "교육을 부탁한 요청 8건",
          "path": "01_요구분석/03_교육요구_요청.csv",
          "description": "요청 ID별로 원하는 행동과 더 확인할 질문을 읽어요.",
          "role": "input"
        },
        {
          "label": "내 요구분석에 담을 항목",
          "path": "01_요구분석/05_요구분석_작성양식.md",
          "description": "근거·가정·교육 외 조치를 어떤 순서로 적을지 보는 원본 양식이에요.",
          "role": "template"
        },
        {
          "label": "요구분석을 더 연습하고 싶다면",
          "path": "01_요구분석/04_요구분석_실습.md",
          "description": "짧은 판단 과제와 과장된 문장을 고치는 방법을 볼 수 있어요.",
          "role": "reference"
        },
        {
          "label": "내 결과를 만든 뒤 볼 예시",
          "path": "01_요구분석/06_요구분석_예시답안.md",
          "description": "직접 작성한 다음 우선순위·근거·아직 말할 수 없는 주장을 비교해 주세요.",
          "role": "answer"
        }
      ],
      "actions": [
        {
          "id": "analysis-inspect",
          "legacyIndex": 0,
          "title": "사전명부와 교육 요청을 읽어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "VS Code의 명령 실행 탭을 골랐어요. PS 입력줄의 현재 폴더가 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. 도우미가 지정된 자료를 읽고 끝나면, 나온 숫자와 문장을 함께 살펴볼게요.",
          "why": "긴 집계 명령을 직접 쓰는 대신, 실제 파일에서 읽은 근거를 보고 판단하는 데 집중해요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" inspect analysis"
            }
          ],
          "expected": "리더 240명·고유 ID 240개·중복 0개, 기준일 2026-07-27, 8개 맥락별 30명, 요청 8건이 나와요. 이 수는 가상 교육 대상이며 오늘 특강 학습자 6명과 다릅니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요]가 나와요.",
              "instruction": "마지막 오류에 적힌 파일을 확인해 주세요. 앞 단계 개인 결과가 없거나 비어 있으면 그 단계로 돌아가 먼저 저장해요. 원본 수치를 예상값에 맞춰 고치지 않아요."
            },
            {
              "symptom": "파일을 찾지 못하거나 명령을 알아듣지 못해요.",
              "instruction": "VS Code에서 HRDLecture 폴더를 열었는지, 명령 실행 탭의 입력줄이 PS인지 확인해 주세요. Python 오류이면 00 준비의 Python 버전 확인으로 돌아갑니다."
            }
          ],
          "group": "근거 확인",
          "outputExample": "리더 240명 | 고유 ID 240개 | 중복 0개\n기준일: 2026-07-27\n맥락별 인원: … (8개 맥락, 각 30명)",
          "terminal": "command",
          "scene": {
            "kind": "flow",
            "title": "먼저 요청과 사실을 나눠볼게요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "사업 배경",
                "text": "11/30에 확인한 시나리오 설명이에요.",
                "active": false
              },
              {
                "label": "명부·요청",
                "text": "7/27 기준의 가상 명부 240명과 요청 8건이에요.",
                "active": true
              },
              {
                "label": "내 판단",
                "text": "무엇을 알았고 무엇을 더 물어볼지 적어요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "analysis-read-background",
          "legacyIndex": 0,
          "title": "사업 배경에서 사실과 요청을 구분해 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code가 HRDLecture 폴더를 열고 있어요.",
          "body": "Ctrl+P로 01_요구분석/01_사업과조직_배경.md를 열어 읽어 주세요. 공개 사업 배경의 확인일과 가상 명부·교육 요청의 기준일을 구분해요.",
          "why": "실제 기업의 결함이나 교육효과를 가정하지 않고 가상 사례의 출발점을 정해요.",
          "commands": [],
          "expected": "명부·요청 기준일은 2026-07-27, 외부 자료 확인일은 2026-11-30입니다. 요청한 행동과 추가로 확인할 수행 수준을 정리합니다.",
          "recovery": [
            {
              "symptom": "찾으려는 파일이 검색 결과에 없나요?",
              "instruction": "VS Code 왼쪽 탐색기에서 HRDLecture가 열린 상태인지 확인해 주세요. 개인 결과가 아직 없다면 AI에게 저장을 요청한 행동으로 돌아가요.",
              "target": "analysis-draft"
            }
          ],
          "group": "근거 확인"
        },
        {
          "id": "analysis-start-ai",
          "legacyIndex": 1,
          "title": "이번 단계의 새 AI 대화를 열어볼게요",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "VS Code의 AI 대화 탭을 골랐어요. 아직 PS 입력줄이고 현재 폴더는 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. Codex 입력창이 나오면 다음 행동의 한국어 요청을 보낼 수 있어요.",
          "why": "이번 단계에서 읽을 자료와 저장할 파일을 새 대화에 정확히 알려줄 거예요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 입력창이 보이면 됐어요. 명령 실행 탭은 그대로 두고, 한국어 요청은 이 AI 대화에 넣어요.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력해 주세요. PS가 다시 보이면 위 시작 명령을 실행해요."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인해 주세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단해요."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "analysis-draft",
          "legacyIndex": 2,
          "title": "사전 근거로 요구분석 초안을 요청해 볼게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 입력창이 보여요.",
          "body": "아래 요청을 읽고 AI 대화에 보내 주세요. AI가 읽을 자료와 저장할 파일을 함께 알려주는 요청이에요. 저장이 끝났다고 답하면 실제 파일도 열어볼게요. 7/27의 가상 명부·요청과 11/30에 확인한 공개 시나리오 배경은 구분해 달라고 할게요.",
          "why": "대화에 초안이 나온 것만으로 끝내지 않고, 내 PC에서 다시 읽을 수 있는 파일로 남겨요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "지금 VS Code에서 연 HRDLecture 저장소로 함께 작업해 주세요.\n가상 과정 ID는 SYN_COURSE_AI_LEADER_2026_01이며 가상 명부·교육 요청의 기준일은 2026-07-27입니다.\n공개 사업 배경은 2026-11-30에 확인한 시나리오 설명입니다. 공개 자료는 사례의 사업 맥락으로 사용해 주세요.\n다음 파일 3개만 직접 읽고, 사업 배경의 시나리오 설명과 가상 명부·요청의 사전 정보를 구분해 주세요.\n- 01_요구분석/01_사업과조직_배경.md\n- 01_요구분석/02_전체리더_사전명부.csv\n- 01_요구분석/03_교육요구_요청.csv\n작성 구조만 참고할 파일: 01_요구분석/05_요구분석_작성양식.md\n쓰기 허용 파일: 08_실습산출물/01_요구분석_내결과.md\n그 파일이 있으면 먼저 읽고 내가 작성한 판단을 보존하며 보완해 주세요.\n\nleader_id 고유 수, 중복, baseline_date, business_context_code별 수, request_id 수를 실제로 확인해 주세요.\n가상 리더 240명·8개 맥락별 30명과 실제 HRD 특강 학습자 6명을 구분해 주세요.\n모든 집계에는 사용 파일·열·분모를 적고 실행하지 못한 확인은 미확인으로 남겨 주세요.\n8월 출결·수료·사후 퀴즈·POST 평가·분석결과와 교수자 자료는 읽거나 추측하지 말아 주세요.\n요청에서 원하는 행동을 도출하고 현재 수행 수준·원인을 확인할 질문을 작성해 주세요.\n\n공통 요구를 최대 4개 우선순위로 묶어 다음 표를 작성해 주세요.\n요청 ID / 원하는 행동 / 확인한 사실·요청·설계 가정 / 미확인 격차와 원인 /\n교육에서 연습할 일 / 교육 외 조치·담당 역할 / 추가 확인 질문.\n8개 맥락에서 달리 쓸 과제 소재와 공통으로 유지할 행동을 구분해 주세요.\n교육 외 확인사항 3개 이상, 설계에 넘길 범위와 아직 주장할 수 없는 내용을 적어 주세요.\n가상 사례의 조직·요구·평가라는 자료 성격을 유지해 주세요.\n\n초안을 위 쓰기 허용 파일에 실제로 저장하고 저장 경로와 핵심 판단을 보여 주세요.\n내가 검토할 쟁점 1개를 질문해 주세요. 내가 뒤이어 수정 판단을 보내면 같은 파일에 반영해 주세요.\n다른 원본·CSV·예시답안은 수정하지 말아 주세요. Git 커밋과 외부 전송은 수행하지 말아 주세요.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "AI가 지정된 개인 결과에 저장했다고 알려주면 다음으로 가요. 읽지 못한 자료나 저장 오류가 있다면 그 내용을 먼저 확인해 주세요.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청해 주세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않아요."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인해 주세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "analysis-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai",
          "requestSummary": {
            "inputs": [
              "11/30에 확인한 공개 사업 배경의 시나리오 설명",
              "7/27 기준 가상 사전명부와 교육 요청 8건",
              "요구분석 작성양식은 구조만 참고"
            ],
            "outputs": [
              {
                "label": "내 요구분석 결과",
                "path": "08_실습산출물/01_요구분석_내결과.md"
              }
            ]
          }
        },
        {
          "id": "analysis-review-request",
          "legacyIndex": 3,
          "title": "SYN_REQ_06을 반영한 문장을 읽어 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code 편집기가 보여요. AI가 개인 결과 파일을 저장한 뒤예요.",
          "body": "Ctrl+P를 누르고 08_실습산출물/01_요구분석_내결과.md를 입력한 다음 Enter로 열어 주세요. 파일에서 Ctrl+F로 SYN_REQ_06을 찾으세요. 원인이나 수행 부족을 단정한 문장이 있는지 한 문장을 고릅니다.",
          "why": "AI가 실제로 저장한 문장을 사람이 읽고 다음 판단을 고릅니다.",
          "commands": [],
          "expected": "요청 ID와 연결된 행, 교육에서 연습할 행동, 교육 외 조치, 추가 질문이 구분되어 있어요. 문제가 없다면 유지할 이유를 고릅니다.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있어요.",
              "instruction": "AI 대화에서 지정한 개인 경로에 저장했는지 확인해 주세요. 초안 저장 행동으로 돌아가 실제 파일을 먼저 만듭니다.",
              "target": "analysis-draft"
            }
          ],
          "group": "사람의 검토",
          "scene": {
            "kind": "comparison",
            "title": "검토 방법을 다른 예로 볼게요",
            "caption": "설명도 · 초안의 근거를 검토하는 방법.",
            "items": [
              {
                "label": "시연용 요청",
                "text": "“회의 기록을 더 쉽게 정리하고 싶어요.”",
                "active": false
              },
              {
                "label": "원문에서 확인한 것",
                "text": "회의 기록을 쉽게 정리하고 싶다는 요청이에요.",
                "active": true
              },
              {
                "label": "아직 모르는 것",
                "text": "현재 기록이 얼마나 늦는지, 왜 늦는지는 이 한 문장만으로 알 수 없어요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "analysis-revise-judgment",
          "legacyIndex": 3,
          "title": "내 근거와 이유를 먼저 적어볼게요",
          "location": "이 웹 가이드의 판단 입력칸 → 작성 후 VS Code의 AI 대화 탭",
          "surface": "codex",
          "before": "요청의 원문과 내 초안에서 검토할 부분을 읽었어요. 이제 이 가이드의 입력칸에 내 판단을 적어볼게요.",
          "body": "먼저 아래에서 채택·보류·수정 중 하나를 골라 주세요. 직접 읽은 근거와 이유를 내 말로 적으면 AI에게 보낼 요청이 만들어져요. 내용을 읽은 뒤 AI 대화 탭에 보내 주세요.",
          "why": "결정과 이유는 내가 남기고, AI에게는 그 판단이 근거에 맞는지 확인하고 문장을 정리하게 할 거예요.",
          "commands": [
            {
              "label": "내 판단을 담아 AI 대화에 보낼 요청",
              "language": "text",
              "code": "방금 만든 초안을 제 판단으로 함께 검토해 주세요.\n내 결정: {{decision}}\n직접 확인한 근거: {{evidence}}\n내가 이렇게 결정한 이유: {{reason}}\n추가로 남길 내용: {{question}}\n\nSYN_REQ_06의 원문과 내 초안 행을 대조해 주세요. 교육 요청만으로 현재 수행 실패나 원인을 단정하지 말아 주세요. 내가 고른 교육 행동·교육 외 조치·추가 질문을 구분해 정리해 주세요.\n내 결정을 임의로 대신 정하지 말고, 근거와 맞지 않는 부분이 있다면 이유를 설명해 주세요.\n수정 전·후 또는 유지한 문장과 이유를 08_실습산출물/01_요구분석_내결과.md에 실제로 저장해 주세요.\n기존의 내 판단과 수행 기록은 보존하고, 입력하지 않은 관찰은 만들지 말아 주세요.\n이번 개인 결과 외의 파일은 수정하지 말아 주세요. Git 커밋·외부 전송·메시지 발송은 하지 말아 주세요.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "내가 입력한 결정·근거·이유와 AI의 대조 결과가 같은 개인 파일에 남아야 해요. AI가 다르게 판단했다면 이유를 읽고 채택 여부를 다시 정해 주세요.",
          "recovery": [
            {
              "symptom": "근거 칸에 무엇을 적을지 막히나요?",
              "instruction": "바로 앞에서 읽은 개인 파일이나 결과표로 돌아가, 내 결정과 관련된 문장 한 줄 또는 숫자 한 칸을 골라 주세요. 아직 확인하지 못한 것은 그렇게 적어도 괜찮아요.",
              "target": "analysis-review-request"
            },
            {
              "symptom": "AI가 내 판단을 바꾸어서 저장했나요?",
              "instruction": "같은 AI 대화에서 내 결정과 다른 부분 한 곳을 짚고, 바꾼 근거를 설명해 달라고 요청해 주세요. 설명을 읽은 뒤 내가 유지할 문장을 정해요."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai",
          "reflection": {
            "question": "SYN_REQ_06을 반영한 초안을 채택할까요, 보류할까요, 수정할까요?",
            "evidenceLabel": "직접 읽은 근거",
            "evidencePlaceholder": "요청 ID와 원문에서 직접 확인한 구절을 적어 주세요.",
            "reasonLabel": "내가 이렇게 결정한 이유",
            "reasonPlaceholder": "그 구절로 말할 수 있는 것과 아직 모르는 것을 내 말로 적어 주세요.",
            "questionLabel": "더 확인하고 싶은 질문",
            "questionPlaceholder": "판단을 위해 더 필요한 자료나 질문 한 가지를 적어 주세요."
          },
          "requestSummary": {
            "inputs": [
              "SYN_REQ_06의 원문과 내 요구분석 초안",
              "내가 직접 적은 결정·근거·이유·추가 질문"
            ],
            "outputs": [
              {
                "label": "내 요구분석 결과 보완",
                "path": "08_실습산출물/01_요구분석_내결과.md"
              }
            ]
          }
        },
        {
          "id": "analysis-exit-ai",
          "legacyIndex": 4,
          "title": "저장을 마쳤으면 AI 대화를 닫을게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI가 저장을 마쳤다고 답했고, 아직 실행 중인 작업은 없어요.",
          "body": "AI 대화 입력창에 아래 /exit를 넣어 주세요.",
          "why": "다음 단계에서는 그 단계의 자료로 새 대화를 시작해요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "AI 대화 탭이 PS 입력줄로 돌아오면 됐어요. 파일과 명령 실행 탭은 그대로 있어요.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다려 주세요. 처리 중인 작업을 임의로 종료하지 않아요."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태예요. 다시 실행할 필요 없이 다음 행동으로 이동해요."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "analysis-read-result",
          "legacyIndex": 5,
          "title": "내 파일에 무엇이 남았는지 읽어볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보여요.",
          "body": "아래 한 줄을 실행해 주세요. 파일 이름 아래에 나오는 본문에서 내 판단과 이유, 아직 못 한 일이 남아 있는지 읽어볼게요.",
          "why": "AI의 저장 답변과 실제 파일 내용을 따로 확인하는 습관을 익혀요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result analysis"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요]와 실제 본문이 나오면 파일을 읽은 거예요. 내용까지 완성됐다는 뜻은 아니니 내 판단이 맞게 남았는지 직접 읽어 주세요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있다는 오류가 나오나요?",
              "instruction": "새 AI 대화를 열고, 이번 단계의 개인 결과 경로에 실제로 저장해 달라고 요청해 주세요. 기존 내용이 있으면 그대로 보존하게 해요.",
              "target": "analysis-start-ai"
            },
            {
              "symptom": "파일은 있는데 읽기 권한·DRM 오류가 나오나요?",
              "instruction": "VS Code에서 그 개인 파일을 한 번 열어 보세요. 같은 오류가 나면 오류 문구와 저장 위치만 메모하고 회사의 파일 접근 안내를 확인해요. 읽기 완료로 체크하지 않아요."
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/01_요구분석_내결과.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "analysis-check-changes",
          "legacyIndex": 5,
          "title": "내가 바꾼 파일 이름을 확인해 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에서 개인 결과의 실제 본문을 읽었어요.",
          "body": "아래 한 줄을 실행하고 파일 이름을 읽어 주세요. 내 개인 파일과 원래 있던 변경을 구분해 볼게요.",
          "why": "잘못해서 원본을 바꾸지는 않았는지 확인하고, 전에 하던 작업도 그대로 지켜요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 파일 앞의 ??는 아직 Git이 추적하지 않는다는 뜻이에요. 새 파일은 git diff에 안 보여도 괜찮아요. 원래 있던 변경은 이번 작업과 구분하고 임의로 되돌리지 않아요.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분해 주세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인해요. reset·clean 같은 일괄 복구 명령은 실행하지 않아요."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있어요. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인해 주세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
        },
        {
          "id": "analysis-compare-example",
          "legacyIndex": 6,
          "title": "내 초안을 만든 뒤 예시와 비교해 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "01_요구분석_내결과.md가 실제 저장되어 있고 내 수정 이유까지 확인했어요.",
          "body": "Ctrl+P로 01_요구분석/06_요구분석_예시답안.md를 열어 주세요. 내 결과와 “요청 근거·미확인 원인·교육 외 조치”의 구분을 비교해요.",
          "why": "예시는 초안의 정답을 대신하지 않고, 내가 놓친 구분을 찾는 비교 자료예요.",
          "commands": [],
          "expected": "내 판단을 유지하거나 보완할 이유를 기록하고, 내 결과 파일을 설계 단계에 전달합니다.",
          "recovery": [
            {
              "symptom": "내 결과가 아직 없어요.",
              "instruction": "예시를 먼저 읽어 베끼지 말고 개인 초안 저장으로 돌아가세요. 이미 읽었다면 참고 사실을 기록하고 내 판단을 따로 작성해요.",
              "target": "analysis-start-ai"
            }
          ],
          "group": "다음 단계 인계"
        },
        {
          "id": "analysis-reopen-personal",
          "legacyIndex": 6,
          "title": "비교를 마치고 내 요구분석 파일로 돌아갈게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "01_요구분석/06_요구분석_예시답안.md를 비교한 상태예요.",
          "body": "Ctrl+P를 누르고 08_실습산출물/01_요구분석_내결과.md를 입력한 뒤 Enter로 열어 주세요.",
          "why": "보완할 문장을 내 결과 파일에 저장합니다.",
          "commands": [],
          "expected": "편집기 탭의 파일 이름이 01_요구분석_내결과.md예요. 이 개인 파일을 연 상태에서 다음 행동으로 진행해요.",
          "recovery": [
            {
              "symptom": "예시답안 탭이 계속 열려 있거나 개인 파일이 없어요.",
              "instruction": "예시 원본에 쓰지 말고 개인 결과 경로를 다시 확인해 주세요. 실제 개인 파일을 저장하지 않았다면 초안 단계로 돌아갑니다.",
              "target": "analysis-start-ai"
            }
          ],
          "group": "다음 단계 인계",
          "scene": {
            "kind": "files",
            "title": "예시를 본 뒤 내 파일로 돌아와요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "01_요구분석/06_요구분석_예시답안.md",
                "text": "비교해서 읽는 원본이에요.",
                "active": false
              },
              {
                "label": "08_실습산출물/01_요구분석_내결과.md",
                "text": "내 판단을 보완하고 저장할 파일이에요.",
                "active": true
              }
            ]
          }
        },
        {
          "id": "analysis-save-handoff",
          "legacyIndex": 6,
          "title": "설계에 넘길 판단을 한 줄 남겨 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "바로 앞 행동에서 08_실습산출물/01_요구분석_내결과.md를 다시 열었고, 편집기 탭 이름에도 내결과가 표시되어 있어요.",
          "body": "파일 끝에 “설계로 넘길 범위”와 “아직 확인할 질문”을 내 말로 보완하고 Ctrl+S로 저장해 주세요. 이미 있다면 비교 후 유지한 이유만 덧붙여 주세요.",
          "why": "내 요구분석을 다음 설계의 입력으로 연결합니다.",
          "commands": [],
          "expected": "저장 표시가 사라지고, 내 판단과 미확인 범위가 개인 파일에 남아요. 단계 완료 체크는 이 내용을 확인한 뒤 선택해 주세요.",
          "recovery": [
            {
              "symptom": "찾으려는 파일이 검색 결과에 없나요?",
              "instruction": "VS Code 왼쪽 탐색기에서 HRDLecture가 열린 상태인지 확인해 주세요. 개인 결과가 아직 없다면 AI에게 저장을 요청한 행동으로 돌아가요.",
              "target": "analysis-draft"
            }
          ],
          "group": "다음 단계 인계"
        }
      ],
      "prompt": "지금 VS Code에서 연 HRDLecture 저장소로 함께 작업해 주세요.\n가상 과정 ID는 SYN_COURSE_AI_LEADER_2026_01이며 가상 명부·교육 요청의 기준일은 2026-07-27입니다.\n공개 사업 배경은 2026-11-30에 확인한 시나리오 설명입니다. 공개 자료는 사례의 사업 맥락으로 사용해 주세요.\n다음 파일 3개만 직접 읽고, 사업 배경의 시나리오 설명과 가상 명부·요청의 사전 정보를 구분해 주세요.\n- 01_요구분석/01_사업과조직_배경.md\n- 01_요구분석/02_전체리더_사전명부.csv\n- 01_요구분석/03_교육요구_요청.csv\n작성 구조만 참고할 파일: 01_요구분석/05_요구분석_작성양식.md\n쓰기 허용 파일: 08_실습산출물/01_요구분석_내결과.md\n그 파일이 있으면 먼저 읽고 내가 작성한 판단을 보존하며 보완해 주세요.\n\nleader_id 고유 수, 중복, baseline_date, business_context_code별 수, request_id 수를 실제로 확인해 주세요.\n가상 리더 240명·8개 맥락별 30명과 실제 HRD 특강 학습자 6명을 구분해 주세요.\n모든 집계에는 사용 파일·열·분모를 적고 실행하지 못한 확인은 미확인으로 남겨 주세요.\n8월 출결·수료·사후 퀴즈·POST 평가·분석결과와 교수자 자료는 읽거나 추측하지 말아 주세요.\n요청에서 원하는 행동을 도출하고 현재 수행 수준·원인을 확인할 질문을 작성해 주세요.\n\n공통 요구를 최대 4개 우선순위로 묶어 다음 표를 작성해 주세요.\n요청 ID / 원하는 행동 / 확인한 사실·요청·설계 가정 / 미확인 격차와 원인 /\n교육에서 연습할 일 / 교육 외 조치·담당 역할 / 추가 확인 질문.\n8개 맥락에서 달리 쓸 과제 소재와 공통으로 유지할 행동을 구분해 주세요.\n교육 외 확인사항 3개 이상, 설계에 넘길 범위와 아직 주장할 수 없는 내용을 적어 주세요.\n가상 사례의 조직·요구·평가라는 자료 성격을 유지해 주세요.\n\n초안을 위 쓰기 허용 파일에 실제로 저장하고 저장 경로와 핵심 판단을 보여 주세요.\n내가 검토할 쟁점 1개를 질문해 주세요. 내가 뒤이어 수정 판단을 보내면 같은 파일에 반영해 주세요.\n다른 원본·CSV·예시답안은 수정하지 말아 주세요. Git 커밋과 외부 전송은 수행하지 말아 주세요.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요.",
      "output": {
        "path": "08_실습산출물/01_요구분석_내결과.md",
        "templatePath": "01_요구분석/05_요구분석_작성양식.md",
        "starter": "# 01 요구분석 내 결과\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료 성격: 공개 사업 맥락을 참고한 전량 가상 사례\n- 가상 명부·요청 기준일: 2026-07-27\n- 공개 사업 배경: 2026-11-30에 확인한 시나리오 설명\n- 대상·규모: [가상 리더 수 / 맥락별 수 / 실제 특강과의 구분]\n- 사용한 입력 파일·열: [ ]\n\n## 공통 요구와 우선순위\n\n| 우선순위 | 요청 ID·근거 구분 | 원하는 행동 | 확인한 내용 / 미확인 사항 | 교육 활동 | 교육 외 조치 | 추가 확인 질문 |\n|---|---|---|---|---|---|---|\n| A01 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| A02 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| A03 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n| A04 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |\n\n## 공통 학습과 맥락별 사례\n\n- 공통으로 연습할 행동: [ ]\n- 8개 맥락의 선택 사례: [ ]\n- 교육 외 확인사항 3개 이상: [ ]\n\n## 내 판단과 다음 단계\n\n- Codex 문장 수정 전 → 수정 후: [ ]\n- 수정 이유·근거 ID: [ ]\n- 설계에 넘길 범위: [ ]\n- 아직 주장할 수 없는 내용: [ ]\n- 완료 / 보완 필요와 이유: [ ]\n"
      },
      "checks": [
        {
          "id": "analysis-time",
          "label": "명부·요청의 7/27 기준과 사업 배경의 시나리오 성격을 구분하고, 240명·8개 맥락을 확인했어요."
        },
        {
          "id": "analysis-evidence",
          "label": "내 우선순위의 요청 ID를 적고 사실·요청·가정·아직 모르는 것을 나눴어요."
        },
        {
          "id": "analysis-action",
          "label": "교육에서 연습할 행동, 교육 외 조치, 더 확인할 질문을 각각 적었어요."
        },
        {
          "id": "analysis-save",
          "label": "내 결정과 이유, 설계로 넘길 내용을 01_요구분석_내결과.md에 저장했어요."
        }
      ],
      "notes": [
        "지금 읽을 입력은 지정한 세 파일이에요. 가상 명부·요청의 7/27 기준과 공개 사업 배경의 11/30 확인 시점을 구분해 주세요. 운영·평가 결과를 되돌려 써서 원인을 단정하지 않아요.",
        "명령은 명령 실행 탭에, 한국어 요청은 AI 대화의 Codex 입력창에 넣어요. 탭 이름을 먼저 보면 헷갈림을 줄일 수 있어요.",
        "전체 예시답안은 내 초안을 만든 뒤에 비교해요. 무엇을 참고했고 어떤 판단은 내가 유지했는지 남겨 주세요."
      ],
      "milestones": [
        {
          "title": "어떤 근거가 있는지 읽어요",
          "description": "요청한 변화와 이미 확인된 사실을 구분해요.",
          "startAction": "analysis-inspect"
        },
        {
          "title": "AI에게 초안을 부탁해요",
          "description": "읽을 자료와 저장할 개인 파일을 정확히 알려줘요.",
          "startAction": "analysis-start-ai"
        },
        {
          "title": "내 판단으로 검토해요",
          "description": "요청 한 건을 골라 근거와 이유를 내 말로 남겨요.",
          "startAction": "analysis-review-request"
        },
        {
          "title": "내 결과를 설계로 넘겨요",
          "description": "저장된 내용을 읽고, 예시와 비교한 뒤 내 파일로 돌아와요.",
          "startAction": "analysis-exit-ai"
        }
      ],
      "decisionQuestion": "이 교육 요청에서 확인한 사실은 무엇이고, 더 물어봐야 할 것은 무엇인가요?"
    },
    {
      "id": "design",
      "number": "02",
      "title": "설계 · 목표와 평가 연결",
      "duration": "20분 · 입력 3분 + 초안 8분 + 목표 수정 4분 + 확인 5분",
      "goal": "내가 고른 요구를 행동목표·활동·산출물로 연결하고, 달성 여부를 어떻게 볼지 정해볼게요.",
      "context": "앞에서 저장한 내 요구분석을 이어서 써요. 가상 교육은 8/3·4·6·7에 하루 3시간씩 진행하고, 96명을 초대할 계획이에요. 지금은 교육 전에 정할 목표·활동·출결 규칙을 만들어요. 실제 참석과 수료는 운영 단계에서 확인할게요.",
      "inputs": [
        {
          "label": "가상 교육의 큰 틀",
          "path": "02_설계/01_교육과정_설계서.md",
          "description": "4차시·12시간 동안 무엇을 배우고, 어떤 기능을 개발로 넘길지 읽어요.",
          "role": "input"
        },
        {
          "label": "목표와 활동은 어떻게 이어질까요?",
          "path": "02_설계/02_목표활동평가_정렬표.md",
          "description": "네 행동목표가 과제·판정기준·현업 평가 문항으로 이어지는지 봐요.",
          "role": "input"
        },
        {
          "label": "행동을 묻는 문항 8개",
          "path": "02_설계/03_다면평가_문항.csv",
          "description": "가상 평가 문항 q01~q08이 묻는 행동을 확인합니다.",
          "role": "input"
        },
        {
          "label": "언제 측정할지 정한 계획",
          "path": "02_설계/04_측정시점_계획.csv",
          "description": "PRE1·PRE2·PRE3·POST1·POST2의 날짜를 읽어요. 주 비교의 사전은 PRE3, 사후는 POST2예요.",
          "role": "input"
        },
        {
          "label": "참석과 수료를 미리 정한 규칙",
          "path": "02_설계/08_참석과수료_판정기준.md",
          "description": "지금은 1~3절만 읽어요. 4~6절의 실제 집계는 운영이 끝난 뒤의 자료예요.",
          "role": "input"
        },
        {
          "label": "내 기획안에 담을 항목",
          "path": "02_설계/06_한장기획안_작성양식.md",
          "description": "목표·시간표·평가·개발할 기능을 어떤 순서로 적을지 보는 양식이에요.",
          "role": "template"
        },
        {
          "label": "내 요구분석을 만든 뒤 볼 예시",
          "path": "01_요구분석/06_요구분석_예시답안.md",
          "description": "내 결과를 작성한 뒤 예시의 판단과 비교합니다.",
          "role": "answer"
        },
        {
          "label": "내 기획안을 만든 뒤 볼 예시",
          "path": "02_설계/07_한장기획안_예시답안.md",
          "description": "직접 쓴 목표·과제·판정기준을 예시와 비교해 주세요.",
          "role": "answer"
        }
      ],
      "actions": [
        {
          "id": "design-inspect",
          "legacyIndex": 0,
          "title": "내 요구분석과 설계 규칙을 읽어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "VS Code의 명령 실행 탭을 골랐어요. PS 입력줄의 현재 폴더가 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. 도우미가 지정된 자료를 읽고 끝나면, 나온 숫자와 문장을 함께 살펴볼게요.",
          "why": "긴 집계 명령을 직접 쓰는 대신, 실제 파일에서 읽은 근거를 보고 판단하는 데 집중해요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" inspect design"
            }
          ],
          "expected": "내 요구분석 본문, 참석·수료 사전 규칙 1~3절, PRE1부터 POST2까지의 날짜가 나와요. POST 날짜는 사후 측정 계획입니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요]가 나와요.",
              "instruction": "마지막 오류에 적힌 파일을 확인해 주세요. 앞 단계 개인 결과가 없거나 비어 있으면 그 단계로 돌아가 먼저 저장해요. 원본 수치를 예상값에 맞춰 고치지 않아요."
            },
            {
              "symptom": "파일을 찾지 못하거나 명령을 알아듣지 못해요.",
              "instruction": "VS Code에서 HRDLecture 폴더를 열었는지, 명령 실행 탭의 입력줄이 PS인지 확인해 주세요. Python 오류이면 00 준비의 Python 버전 확인으로 돌아갑니다."
            }
          ],
          "group": "근거 확인",
          "outputExample": "앞 단계의 실제 파일: 08_실습산출물/01_요구분석_내결과.md\n사전 규칙 근거: … / 1~3절만 표시\n측정 계획 근거: … / wave_id, measurement_date, phase",
          "terminal": "command"
        },
        {
          "id": "design-read-plan",
          "legacyIndex": 0,
          "title": "기획안의 활동·시간 기준을 읽어 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "사전 규칙과 내 요구분석을 읽었어요.",
          "body": "Ctrl+P로 02_설계/01_교육과정_설계서.md를 열어 주세요. 8/3·4·6·7의 각 180분 활동과 합계 720분을 확인해요.",
          "why": "가상 교육의 4차시·12시간과 실제 오늘 특강 180분을 구분해요.",
          "commands": [],
          "expected": "기획 범위와 교육 대상, 차시 시간이 보여요. 아직 발생하지 않은 실제 참석·사후 평가값은 설계 근거로 사용하지 않아요.",
          "recovery": [
            {
              "symptom": "찾으려는 파일이 검색 결과에 없나요?",
              "instruction": "VS Code 왼쪽 탐색기에서 HRDLecture가 열린 상태인지 확인해 주세요. 개인 결과가 아직 없다면 AI에게 저장을 요청한 행동으로 돌아가요.",
              "target": "design-draft"
            }
          ],
          "group": "근거 확인"
        },
        {
          "id": "design-start-ai",
          "legacyIndex": 1,
          "title": "이번 단계의 새 AI 대화를 열어볼게요",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "VS Code의 AI 대화 탭을 골랐어요. 아직 PS 입력줄이고 현재 폴더는 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. Codex 입력창이 나오면 다음 행동의 한국어 요청을 보낼 수 있어요.",
          "why": "이번 단계에서 읽을 자료와 저장할 파일을 새 대화에 정확히 알려줄 거예요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 입력창이 보이면 됐어요. 명령 실행 탭은 그대로 두고, 한국어 요청은 이 AI 대화에 넣어요.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력해 주세요. PS가 다시 보이면 위 시작 명령을 실행해요."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인해 주세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단해요."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "design-draft",
          "legacyIndex": 2,
          "title": "내 요구를 목표·활동·평가로 연결해 볼게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 입력창이 보여요.",
          "body": "아래 요청을 읽고 AI 대화에 보내 주세요. AI가 읽을 자료와 저장할 파일을 함께 알려주는 요청이에요. 저장이 끝났다고 답하면 실제 파일도 열어볼게요.",
          "why": "대화에 초안이 나온 것만으로 끝내지 않고, 내 PC에서 다시 읽을 수 있는 파일로 남겨요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소에서 내 요구분석을 다음 단계의 기획안으로 연결해 주세요.\n먼저 08_실습산출물/01_요구분석_내결과.md의 존재와 내용을 확인해 주세요.\n파일이 없으면 01 단계의 작성·저장을 먼저 안내해 주세요.\n내 결과를 읽은 다음 아래 설계 입력을 직접 읽어 주세요.\n- 02_설계/01_교육과정_설계서.md\n- 02_설계/02_목표활동평가_정렬표.md\n- 02_설계/03_다면평가_문항.csv\n- 02_설계/04_측정시점_계획.csv\n- 02_설계/08_참석과수료_판정기준.md의 1~3절 사전 규칙만\n- 02_설계/06_한장기획안_작성양식.md의 작성 구조\n쓰기 허용 파일: 08_실습산출물/02_과정기획_내결과.md\n기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완해 주세요.\n\n과정 ID는 SYN_COURSE_AI_LEADER_2026_01입니다.\n사례 시점은 2026-07-27이며 가상 리더 240명·8개 맥락별 30명, 초대 계획은 96명입니다.\n8/3·4·6·7 각 180분, 4차시 합계 720분=12시간으로 기획해 주세요.\n기획 근거는 기준일의 사전 자료로 한정해 주세요.\n요구 ID→행동목표→차시 활동→산출물→판정 기준→q문항 ID를 4행으로 연결해 주세요.\n목표에는 조건·관찰할 수 있는 행동·산출물을 넣고 각 차시의 활동 시간 합을 확인해 주세요.\n출결상 수료(9.6시간 이상), 과제 성취, 현업 행동 평가를 따로 적어 주세요.\nPRE1·PRE2·PRE3·POST1·POST2의 날짜를 원본 계획에서 확인해 주세요.\n자기평가와 외부 다면평가를 분리하고 문항이 가상 척도임을 표시해 주세요.\n개발에 넘길 것은 과정 정보·일정·자료·질문/과제 화면과 미답변 목록·건수·답변 후 갱신 요구예요.\n교육 외 확인사항과 설계 가정을 남겨 주세요.\n\n위 쓰기 허용 파일에 기획안 초안을 실제로 저장하고 저장 경로와 검토할 목표 1개를 보여 주세요.\n내가 보내는 목표 수정 판단을 같은 파일에 반영해 주세요. 원본·CSV·앞 단계 결과는 수정하지 말아 주세요.\nGit 커밋과 외부 전송은 수행하지 말아 주세요.\n앞 단계 결과 08_실습산출물/01_요구분석_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단해 주세요. 오류와 앞 단계에서 해결할 일을 알려라.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "AI가 지정된 개인 결과에 저장했다고 알려주면 다음으로 가요. 읽지 못한 자료나 저장 오류가 있다면 그 내용을 먼저 확인해 주세요.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청해 주세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않아요."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인해 주세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "design-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai",
          "requestSummary": {
            "inputs": [
              "앞에서 실제로 저장한 내 요구분석",
              "교육과정 설계서·목표활동평가 정렬표·다면평가 문항·측정 계획",
              "참석·수료 규칙은 1~3절만, 작성양식은 구조만 참고"
            ],
            "outputs": [
              {
                "label": "내 과정기획 결과",
                "path": "08_실습산출물/02_과정기획_내결과.md"
              }
            ]
          }
        },
        {
          "id": "design-review-goal",
          "legacyIndex": 3,
          "title": "관찰 가능한 행동목표인지 읽어 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code 편집기가 보여요. AI가 개인 결과 파일을 저장한 뒤예요.",
          "body": "Ctrl+P를 누르고 08_실습산출물/02_과정기획_내결과.md를 입력한 다음 Enter로 열어 주세요. “이해한다”처럼 결과를 확인하기 어려운 표현 한 가지를 찾으세요. 연결된 요구 ID와 산출물·판정기준을 함께 읽어요.",
          "why": "AI가 실제로 저장한 문장을 사람이 읽고 다음 판단을 고릅니다.",
          "commands": [],
          "expected": "조건·행동·산출물·판정기준으로 바꿀 대상 또는 현재 표현을 유지할 이유가 정해집니다.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있어요.",
              "instruction": "AI 대화에서 지정한 개인 경로에 저장했는지 확인해 주세요. 초안 저장 행동으로 돌아가 실제 파일을 먼저 만듭니다.",
              "target": "design-draft"
            }
          ],
          "group": "사람의 검토",
          "scene": {
            "kind": "comparison",
            "title": "목표를 검토하는 방법만 볼게요",
            "caption": "설명도 · 목표와 수행 기준을 읽는 방법.",
            "items": [
              {
                "label": "시연용 목표",
                "text": "“업무 인수인계를 이해한다.”",
                "active": false
              },
              {
                "label": "산출물이 보이는 표현",
                "text": "“가상 인수인계 메모에서 누락 항목을 찾아 확인 질문을 적는다.”",
                "active": true
              },
              {
                "label": "확인할 기준",
                "text": "어떤 누락을 찾고 어떤 질문을 남겼는지 메모에서 확인할 수 있어요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "design-revise-goal",
          "legacyIndex": 3,
          "title": "내가 채택할 목표인지 결정해 볼게요",
          "location": "이 웹 가이드의 판단 입력칸 → 작성 후 VS Code의 AI 대화 탭",
          "surface": "codex",
          "before": "내 기획안에서 검토할 목표를 골랐어요. 이제 이 가이드에서 근거와 이유를 적어볼게요.",
          "body": "먼저 아래에서 채택·보류·수정 중 하나를 골라 주세요. 직접 읽은 근거와 이유를 내 말로 적으면 AI에게 보낼 요청이 만들어져요. 내용을 읽은 뒤 AI 대화 탭에 보내 주세요.",
          "why": "결정과 이유는 내가 남기고, AI에게는 그 판단이 근거에 맞는지 확인하고 문장을 정리하게 할 거예요.",
          "commands": [
            {
              "label": "내 판단을 담아 AI 대화에 보낼 요청",
              "language": "text",
              "code": "방금 만든 초안을 제 판단으로 함께 검토해 주세요.\n내 결정: {{decision}}\n직접 확인한 근거: {{evidence}}\n내가 이렇게 결정한 이유: {{reason}}\n추가로 남길 내용: {{question}}\n\n내 목표가 요구 ID에 연결되고, 조건·관찰 가능한 행동·산출물·판정기준을 갖췄는지 대조해 주세요. 각 차시 180분과 전체 720분, 사전 입력의 범위를 유지해 주세요.\n내 결정을 임의로 대신 정하지 말고, 근거와 맞지 않는 부분이 있다면 이유를 설명해 주세요.\n수정 전·후 또는 유지한 문장과 이유를 08_실습산출물/02_과정기획_내결과.md에 실제로 저장해 주세요.\n기존의 내 판단과 수행 기록은 보존하고, 입력하지 않은 관찰은 만들지 말아 주세요.\n이번 개인 결과 외의 파일은 수정하지 말아 주세요. Git 커밋·외부 전송·메시지 발송은 하지 말아 주세요.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "내가 입력한 결정·근거·이유와 AI의 대조 결과가 같은 개인 파일에 남아야 해요. AI가 다르게 판단했다면 이유를 읽고 채택 여부를 다시 정해 주세요.",
          "recovery": [
            {
              "symptom": "근거 칸에 무엇을 적을지 막히나요?",
              "instruction": "바로 앞에서 읽은 개인 파일이나 결과표로 돌아가, 내 결정과 관련된 문장 한 줄 또는 숫자 한 칸을 골라 주세요. 아직 확인하지 못한 것은 그렇게 적어도 괜찮아요.",
              "target": "design-review-goal"
            },
            {
              "symptom": "AI가 내 판단을 바꾸어서 저장했나요?",
              "instruction": "같은 AI 대화에서 내 결정과 다른 부분 한 곳을 짚고, 바꾼 근거를 설명해 달라고 요청해 주세요. 설명을 읽은 뒤 내가 유지할 문장을 정해요."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai",
          "reflection": {
            "question": "내가 고른 행동목표를 이대로 채택할까요, 보류할까요, 수정할까요?",
            "evidenceLabel": "검토할 목표와 연결된 요구",
            "evidencePlaceholder": "내 기획안의 목표 한 문장과 연결된 요청 ID를 적어 주세요.",
            "reasonLabel": "이 목표로 판단한 이유",
            "reasonPlaceholder": "어떤 산출물을 보면 달성 여부를 알 수 있나요? 부족하거나 충분한 점을 적어 주세요.",
            "questionLabel": "더 확인할 기준",
            "questionPlaceholder": "아직 정해야 할 활동·산출물·판정기준이 있다면 적어 주세요."
          },
          "requestSummary": {
            "inputs": [
              "내 기획안의 목표 한 문장과 연결된 요구 ID",
              "내가 정한 산출물·판정기준과 선택 이유"
            ],
            "outputs": [
              {
                "label": "내 과정기획 결과 보완",
                "path": "08_실습산출물/02_과정기획_내결과.md"
              }
            ]
          }
        },
        {
          "id": "design-exit-ai",
          "legacyIndex": 4,
          "title": "저장을 마쳤으면 AI 대화를 닫을게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI가 저장을 마쳤다고 답했고, 아직 실행 중인 작업은 없어요.",
          "body": "AI 대화 입력창에 아래 /exit를 넣어 주세요.",
          "why": "다음 단계에서는 그 단계의 자료로 새 대화를 시작해요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "AI 대화 탭이 PS 입력줄로 돌아오면 됐어요. 파일과 명령 실행 탭은 그대로 있어요.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다려 주세요. 처리 중인 작업을 임의로 종료하지 않아요."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태예요. 다시 실행할 필요 없이 다음 행동으로 이동해요."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "design-read-result",
          "legacyIndex": 5,
          "title": "내 파일에 무엇이 남았는지 읽어볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보여요.",
          "body": "아래 한 줄을 실행해 주세요. 파일 이름 아래에 나오는 본문에서 내 판단과 이유, 아직 못 한 일이 남아 있는지 읽어볼게요.",
          "why": "AI의 저장 답변과 실제 파일 내용을 따로 확인하는 습관을 익혀요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result design"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요]와 실제 본문이 나오면 파일을 읽은 거예요. 내용까지 완성됐다는 뜻은 아니니 내 판단이 맞게 남았는지 직접 읽어 주세요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있다는 오류가 나오나요?",
              "instruction": "새 AI 대화를 열고, 이번 단계의 개인 결과 경로에 실제로 저장해 달라고 요청해 주세요. 기존 내용이 있으면 그대로 보존하게 해요.",
              "target": "design-start-ai"
            },
            {
              "symptom": "파일은 있는데 읽기 권한·DRM 오류가 나오나요?",
              "instruction": "VS Code에서 그 개인 파일을 한 번 열어 보세요. 같은 오류가 나면 오류 문구와 저장 위치만 메모하고 회사의 파일 접근 안내를 확인해요. 읽기 완료로 체크하지 않아요."
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/02_과정기획_내결과.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "design-check-changes",
          "legacyIndex": 5,
          "title": "내가 바꾼 파일 이름을 확인해 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에서 개인 결과의 실제 본문을 읽었어요.",
          "body": "아래 한 줄을 실행하고 파일 이름을 읽어 주세요. 내 개인 파일과 원래 있던 변경을 구분해 볼게요.",
          "why": "잘못해서 원본을 바꾸지는 않았는지 확인하고, 전에 하던 작업도 그대로 지켜요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 파일 앞의 ??는 아직 Git이 추적하지 않는다는 뜻이에요. 새 파일은 git diff에 안 보여도 괜찮아요. 원래 있던 변경은 이번 작업과 구분하고 임의로 되돌리지 않아요.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분해 주세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인해요. reset·clean 같은 일괄 복구 명령은 실행하지 않아요."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있어요. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인해 주세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
        },
        {
          "id": "design-read-handoff",
          "legacyIndex": 5,
          "title": "개발에 넘길 기능의 완료 기준을 읽어 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "내 기획안 08_실습산출물/02_과정기획_내결과.md가 열려 있어요.",
          "body": "기획안의 개발 인계 부분에서 “미답변 목록·건수·답변 후 갱신”을 확인해 주세요. 불명확하면 확인할 행동을 한 줄 덧붙이고 Ctrl+S로 저장해요.",
          "why": "다음 개발 단계에서 무엇이 동작하면 완료인지 기준을 갖고 시작해요.",
          "commands": [],
          "expected": "전체 질문과 과제를 구분하며, 답변 저장 후 미답변 수와 목록이 함께 바뀌어야 한다는 요구가 남아요.",
          "recovery": [
            {
              "symptom": "찾으려는 파일이 검색 결과에 없나요?",
              "instruction": "VS Code 왼쪽 탐색기에서 HRDLecture가 열린 상태인지 확인해 주세요. 개인 결과가 아직 없다면 AI에게 저장을 요청한 행동으로 돌아가요.",
              "target": "design-draft"
            }
          ],
          "group": "다음 단계 인계"
        }
      ],
      "prompt": "HRDLecture 저장소에서 내 요구분석을 다음 단계의 기획안으로 연결해 주세요.\n먼저 08_실습산출물/01_요구분석_내결과.md의 존재와 내용을 확인해 주세요.\n파일이 없으면 01 단계의 작성·저장을 먼저 안내해 주세요.\n내 결과를 읽은 다음 아래 설계 입력을 직접 읽어 주세요.\n- 02_설계/01_교육과정_설계서.md\n- 02_설계/02_목표활동평가_정렬표.md\n- 02_설계/03_다면평가_문항.csv\n- 02_설계/04_측정시점_계획.csv\n- 02_설계/08_참석과수료_판정기준.md의 1~3절 사전 규칙만\n- 02_설계/06_한장기획안_작성양식.md의 작성 구조\n쓰기 허용 파일: 08_실습산출물/02_과정기획_내결과.md\n기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완해 주세요.\n\n과정 ID는 SYN_COURSE_AI_LEADER_2026_01입니다.\n사례 시점은 2026-07-27이며 가상 리더 240명·8개 맥락별 30명, 초대 계획은 96명입니다.\n8/3·4·6·7 각 180분, 4차시 합계 720분=12시간으로 기획해 주세요.\n기획 근거는 기준일의 사전 자료로 한정해 주세요.\n요구 ID→행동목표→차시 활동→산출물→판정 기준→q문항 ID를 4행으로 연결해 주세요.\n목표에는 조건·관찰할 수 있는 행동·산출물을 넣고 각 차시의 활동 시간 합을 확인해 주세요.\n출결상 수료(9.6시간 이상), 과제 성취, 현업 행동 평가를 따로 적어 주세요.\nPRE1·PRE2·PRE3·POST1·POST2의 날짜를 원본 계획에서 확인해 주세요.\n자기평가와 외부 다면평가를 분리하고 문항이 가상 척도임을 표시해 주세요.\n개발에 넘길 것은 과정 정보·일정·자료·질문/과제 화면과 미답변 목록·건수·답변 후 갱신 요구예요.\n교육 외 확인사항과 설계 가정을 남겨 주세요.\n\n위 쓰기 허용 파일에 기획안 초안을 실제로 저장하고 저장 경로와 검토할 목표 1개를 보여 주세요.\n내가 보내는 목표 수정 판단을 같은 파일에 반영해 주세요. 원본·CSV·앞 단계 결과는 수정하지 말아 주세요.\nGit 커밋과 외부 전송은 수행하지 말아 주세요.\n앞 단계 결과 08_실습산출물/01_요구분석_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단해 주세요. 오류와 앞 단계에서 해결할 일을 알려라.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요.",
      "output": {
        "path": "08_실습산출물/02_과정기획_내결과.md",
        "templatePath": "02_설계/06_한장기획안_작성양식.md",
        "starter": "# 02 과정기획 내 결과\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료 성격: 전량 가상 교육 사례\n- 기획 기준: 2026-07-27까지의 사전 근거\n- 요구분석 입력: [실제로 작성한 08_실습산출물/01_요구분석_내결과.md]\n- 가상 대상: 240명, 8개 맥락별 30명 / 초대 계획 96명\n- 실제 특강과의 구분: [HRD 학습자 6명·180분 / 가상 리더 과정 12시간]\n\n## 목표·활동·평가의 연결\n\n| 목표·요구 ID | 행동목표 | 차시·활동 | 산출물 | 관찰 가능한 판정 기준 | 현업 문항 |\n|---|---|---|---|---|---|\n| O1 | [ ] | [ ] | [ ] | [ ] | q01·q02 |\n| O2 | [ ] | [ ] | [ ] | [ ] | q03·q04 |\n| O3 | [ ] | [ ] | [ ] | [ ] | q05·q06 |\n| O4 | [ ] | [ ] | [ ] | [ ] | q07·q08 |\n\n## 네 차시 일정\n\n| 날짜 | 시간 | 활동 배분 | 산출물 |\n|---|---:|---|---|\n| 2026-08-03 | 180분 | [ ] | [ ] |\n| 2026-08-04 | 180분 | [ ] | [ ] |\n| 2026-08-06 | 180분 | [ ] | [ ] |\n| 2026-08-07 | 180분 | [ ] | [ ] |\n| 합계 | 720분=12시간 | | |\n\n## 운영·평가·개발 전달\n\n- 참석·수료 판정: [ ]\n- 과제 성취 확인과 출결의 구분: [ ]\n- PRE1·PRE2·PRE3·POST1·POST2 날짜와 평가 목적: [ ]\n- 자기평가와 외부 다면평가의 구분: [ ]\n- 개발할 화면 정보와 미답변 기능 목적: [ ]\n- 교육 외 확인사항·설계 가정: [ ]\n- 내가 고친 목표 / 고친 이유: [ ]\n"
      },
      "checks": [
        {
          "id": "design-align",
          "label": "요구 ID에서 목표·활동·산출물·판정기준·문항이 어떻게 이어지는지 설명할 수 있어요."
        },
        {
          "id": "design-time",
          "label": "4차시×180분=720분과 사전·사후 다섯 측정시점을 확인했어요."
        },
        {
          "id": "design-measure",
          "label": "출결 수료·과제 성취·현업 행동을 구분했고, 나중의 실제 결과를 설계 근거로 쓰지 않았어요."
        },
        {
          "id": "design-save",
          "label": "내가 고른 목표와 이유, 개발할 기능을 02_과정기획_내결과.md에 저장했어요."
        }
      ],
      "notes": [
        "수료 기준 9.6시간은 9시간 36분이에요. 반올림한 화면 숫자로 수료 여부를 판단하지 않아요.",
        "내 요구분석 파일이 없거나 비어 있으면 01 단계에서 먼저 작성·저장해 주세요. 예시답안은 내 결과를 작성한 뒤 비교합니다.",
        "초대할 96명은 교육 전의 계획이에요. 나중의 실제 참석·수료 인원과 교육효과로 지금 목표를 거꾸로 만들지는 않아요."
      ],
      "milestones": [
        {
          "title": "내 요구분석에서 시작해요",
          "description": "내가 확인한 요구와 사전 설계 규칙을 이어서 읽어요.",
          "startAction": "design-inspect"
        },
        {
          "title": "과정의 초안을 만들어요",
          "description": "목표·활동·산출물·판정기준을 연결해 달라고 해요.",
          "startAction": "design-start-ai"
        },
        {
          "title": "목표를 내 기준으로 고쳐요",
          "description": "수강생이 무엇을 만들어야 하는지 보고 목표를 판단해요.",
          "startAction": "design-review-goal"
        },
        {
          "title": "개발할 기능을 정리해요",
          "description": "내가 고른 목표와 기능의 완료 기준을 파일에 남겨요.",
          "startAction": "design-exit-ai"
        }
      ],
      "decisionQuestion": "수강생이 무엇을 만들어야 목표를 달성했다고 말할 수 있을까요?"
    },
    {
      "id": "development",
      "number": "03",
      "title": "개발 · 미답변 기능 추가",
      "duration": "35분 · 사본 3분 + 기능 추가 12분 + 코드 검사 5분 + 화면 관찰 10분 + 기록 5분",
      "goal": "내 화면에 미답변 기능 하나를 추가하고, 실제로 잘 작동하는지 확인해 볼게요.",
      "context": "앞에서 정한 기능을 화면으로 만들어볼 차례예요. 동작을 확인하려고 운영이 끝난 상태의 가상 자료를 미리 써요. 여기서 보이는 참석 90명·불참 150명을 앞 단계의 사전 판단 근거로 되돌려 쓰지는 않아요.",
      "inputs": [
        {
          "label": "운영자는 어떤 기능이 필요할까요?",
          "path": "03_개발/01_운영웹_요구명세.md",
          "description": "사용자가 겪는 불편과 D01~D10의 완료 기준을 읽어요.",
          "role": "input"
        },
        {
          "label": "수정하기 전의 기본 화면",
          "path": "03_개발/02_기본화면.html",
          "description": "전체 질문은 볼 수 있지만 미답변만 고르는 기능은 아직 없어요. 원본은 그대로 둬요.",
          "role": "input"
        },
        {
          "label": "화면에서 함께 읽는 가상자료",
          "path": "03_개발/06_실습화면_데이터.js",
          "description": "명부와 질문이 들어 있어요. HTML과 같은 폴더에 두고 원본 내용은 바꾸지 않아요.",
          "role": "input"
        },
        {
          "label": "기능을 붙일 위치와 순서",
          "path": "03_개발/03_기능추가_실습.md",
          "description": "실습 A~D 위치와 질문 처리 순서를 볼 수 있어요. 이 가이드에서는 내수정 사본만 고쳐요.",
          "role": "reference"
        },
        {
          "label": "직접 눌러 보며 확인할 항목",
          "path": "03_개발/05_기능확인_체크리스트.md",
          "description": "코드 검사와 실제 클릭·저장·다운로드 관찰을 나눠 확인해요.",
          "role": "reference"
        },
        {
          "label": "내 코드에 실행할 기존 검사",
          "path": "03_개발/07_기능검증.mjs",
          "description": "준비한 Node.js로 내 개인 HTML의 코드와 고정 자료가 맞는지 검사해요. 새 검사 파일은 만들지 않아요.",
          "role": "reference"
        },
        {
          "label": "필요할 때만 비교할 완성 화면",
          "path": "03_개발/04_완성화면.html",
          "description": "내 결과와 비교하거나 구현을 못 마쳤을 때 관찰용으로 써요. 예시를 본 것을 내 구현 완료로 기록하지 않아요.",
          "role": "answer"
        }
      ],
      "actions": [
        {
          "id": "development-prepare-copy",
          "legacyIndex": 0,
          "title": "기본 화면의 개인 사본을 준비해 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보이고 HRDLecture 폴더에 있어요.",
          "body": "아래 한 줄을 실행해 주세요. 도우미가 내 기획안을 읽은 다음 기본 화면을 같은 폴더의 개인 사본으로 복사해요.",
          "why": "원본을 보존하고 공통 데이터 JS와의 상대경로를 그대로 둬요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" prepare-development"
            }
          ],
          "expected": "[개인 사본 생성] 또는 [기존 개인 사본 보존] 뒤에 03_개발/02_기본화면_내수정.html이 나와요.",
          "recovery": [
            {
              "symptom": "앞 단계 결과를 읽지 못했다고 나와요.",
              "instruction": "설계 단계의 02_과정기획_내결과.md를 먼저 저장해 주세요. 예시 기획안을 개인 결과로 대신 복사하지 않아요."
            },
            {
              "symptom": "기존 개인 사본 보존이라고 나와요.",
              "instruction": "이미 작성한 파일을 그대로 이어서 사용해요. 다시 복사하거나 덮어쓸 필요가 없어요."
            }
          ],
          "group": "개인 사본 준비",
          "terminal": "command",
          "scene": {
            "kind": "files",
            "title": "원본과 내 수정본은 같은 폴더에 둬요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "02_기본화면.html",
                "text": "처음 상태를 보관하는 원본이에요.",
                "active": false
              },
              {
                "label": "02_기본화면_내수정.html",
                "text": "이번에 AI와 함께 바꿀 파일이에요.",
                "active": true
              },
              {
                "label": "06_실습화면_데이터.js",
                "text": "두 화면에서 읽을 공통 자료예요. 그대로 둬요.",
                "active": false
              },
              {
                "label": "08_실습산출물/03_기능수정_내기록.md",
                "text": "무엇을 고치고 확인했는지 따로 적어요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "development-open-copy",
          "legacyIndex": 0,
          "title": "수정할 개인 HTML을 편집기에서 확인해 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "개인 사본 준비가 성공했어요.",
          "body": "Ctrl+P로 03_개발/02_기본화면_내수정.html을 열어 주세요. 편집기 탭의 파일 이름에 “내수정”이 들어 있는지 확인해요.",
          "why": "기본 원본이나 완성 예시를 잘못 수정하지 않도록 대상을 고정해요.",
          "commands": [],
          "expected": "수정할 개인 HTML의 코드가 표시됩니다.",
          "recovery": [
            {
              "symptom": "찾으려는 파일이 검색 결과에 없나요?",
              "instruction": "VS Code 왼쪽 탐색기에서 HRDLecture가 열린 상태인지 확인해 주세요. 개인 결과가 아직 없다면 AI에게 저장을 요청한 행동으로 돌아가요.",
              "target": "development-draft"
            }
          ],
          "group": "개인 사본 준비"
        },
        {
          "id": "development-start-ai",
          "legacyIndex": 1,
          "title": "이번 단계의 새 AI 대화를 열어볼게요",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "VS Code의 AI 대화 탭을 골랐어요. 아직 PS 입력줄이고 현재 폴더는 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. Codex 입력창이 나오면 다음 행동의 한국어 요청을 보낼 수 있어요.",
          "why": "이번 단계에서 읽을 자료와 저장할 파일을 새 대화에 정확히 알려줄 거예요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 입력창이 보이면 됐어요. 명령 실행 탭은 그대로 두고, 한국어 요청은 이 AI 대화에 넣어요.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력해 주세요. PS가 다시 보이면 위 시작 명령을 실행해요."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인해 주세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단해요."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "development-draft",
          "legacyIndex": 2,
          "title": "내 화면에 미답변 기능 하나를 부탁해 볼게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 입력창이 보여요.",
          "body": "아래 요청을 읽고 AI 대화에 보내 주세요. AI가 읽을 자료와 저장할 파일을 함께 알려주는 요청이에요. 저장이 끝났다고 답하면 실제 파일도 열어볼게요.",
          "why": "대화에 초안이 나온 것만으로 끝내지 않고, 내 PC에서 다시 읽을 수 있는 파일로 남겨요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소에서 기본 화면의 개인 사본에 미답변 질문 필터를 추가해 주세요.\n먼저 아래 파일을 직접 읽어 기존 구조를 확인해 주세요.\n- 08_실습산출물/02_과정기획_내결과.md\n- 03_개발/01_운영웹_요구명세.md\n- 03_개발/02_기본화면_내수정.html\n- 03_개발/06_실습화면_데이터.js\n- 03_개발/03_기능추가_실습.md\n- 03_개발/05_기능확인_체크리스트.md\n- 03_개발/07_기능검증.mjs\n내수정 HTML이 없으면 멈추고 같은 폴더에 기본 화면을 복사하는 단계로 안내해 주세요.\n수정할 코드는 03_개발/02_기본화면_내수정.html 하나입니다.\n기록할 Markdown은 08_실습산출물/03_기능수정_내기록.md 하나입니다.\n기본 원본 02_기본화면.html, 비교용 04_완성화면.html, 공통 데이터와 CSV는 보존해 주세요.\n\n실습 A·B·C·D 표식과 filterQuestions()/renderQuestions() 흐름을 읽어 주세요.\n1. 전체 질문/미답변 버튼, 실제 건수, aria-pressed 선택 표시를 추가해 주세요.\n2. 전체는 type==='question'인 5건, 미답변은 질문이면서 answered===false인 3건입니다.\n3. 미답변에서 답변 1건 저장 후 목록·버튼·요약이 즉시 3→2로 바뀌게 해 주세요.\n4. 전체로 돌아가면 같은 질문 ID에 답변이 있고 전체 5건을 유지해야 합니다.\n5. 모두 답변하면 0건과 다음 행동 안내를 보이세요. 과제 1건은 질문 건수에서 제외해 주세요.\n공백 답변 거부, 확인 후 초기화, 기존 CSV·검색·명부·선택형 답변 보존을 유지해 주세요.\n같은 폴더의 ./06_실습화면_데이터.js를 classic script로 읽는 file:// 실행을 유지해 주세요.\n외부 패키지·CDN·서버·API는 추가하지 마세요.\n과정 ID SYN_COURSE_AI_LEADER_2026_01과 고정 집계 240=90+150, 90=74+16, 150=6+144, 초대 96을 유지해 주세요.\n\nHTML을 저장한 뒤 다음 기존 검사만 실행해 주세요.\nnode \"03_개발/07_기능검증.mjs\" --candidate \"03_개발/02_기본화면_내수정.html\"\n실행한 명령·종료 결과·수정 이유를 기록 파일에 실제로 저장해 주세요.\n미실행이면 미실행이라고 쓰고 오류를 숨기지 마세요. 새 검사 파일을 만들지 마세요.\n브라우저 클릭·다운로드·저장 정책은 아직 미검증으로 남기고 제가 관찰해 채울 항목을 마련해 주세요.\n기존 기록이 있으면 먼저 읽고 보존해 주세요. Git 커밋과 외부 전송은 수행하지 마세요.\n앞 단계 결과 08_실습산출물/02_과정기획_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단해 주세요. 오류와 앞 단계에서 해결할 일을 알려라.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "AI가 지정된 개인 결과에 저장했다고 알려주면 다음으로 가요. 읽지 못한 자료나 저장 오류가 있다면 그 내용을 먼저 확인해 주세요.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청해 주세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않아요."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인해 주세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "development-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai",
          "requestSummary": {
            "inputs": [
              "내 과정기획과 운영 웹 요구명세",
              "03_개발/02_기본화면_내수정.html과 공통 가상자료",
              "기능추가 실습·점검표·기존 Node 기능검사"
            ],
            "outputs": [
              {
                "label": "수정할 개인 HTML",
                "path": "03_개발/02_기본화면_내수정.html"
              },
              {
                "label": "내 기능수정 기록",
                "path": "08_실습산출물/03_기능수정_내기록.md"
              }
            ]
          }
        },
        {
          "id": "development-test-candidate",
          "legacyIndex": 4,
          "title": "내 수정본을 기존 검사로 실행해 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "AI가 저장을 마쳤어요. 명령 실행 탭의 PS 입력줄을 선택한 상태예요.",
          "body": "아래 한 줄을 실행해 주세요. --candidate 뒤가 내수정 HTML인지 확인하고 출력 마지막의 성공·실패 항목을 읽어요.",
          "why": "내가 수정한 파일의 동작 규칙을 검사합니다.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "node \"03_개발/07_기능검증.mjs\" --candidate \"03_개발/02_기본화면_내수정.html\""
            }
          ],
          "expected": "모든 검사 항목이 통과하면 다음 행동에서 종료코드를 읽어요. 실패했다면 실제 실패 문구를 보관하고 같은 개인 HTML의 수정을 요청해요. 브라우저 클릭과 다운로드는 별도 관찰이 필요해요.",
          "recovery": [
            {
              "symptom": "Cannot find module 또는 파일 없음이 나와요.",
              "instruction": "현재 폴더와 내수정 파일 이름을 확인해 주세요. 개인 사본이 없으면 준비 행동으로 돌아갑니다.",
              "target": "development-prepare-copy"
            },
            {
              "symptom": "검사 항목이 실패했어요.",
              "instruction": "실패한 항목과 오류 문구를 다음 수정 요청에 넣어 주세요. 검사 파일이나 완성 예시를 고쳐 통과시켜서는 안 돼요.",
              "target": "development-review-test"
            }
          ],
          "group": "자동 검사",
          "terminal": "command"
        },
        {
          "id": "development-read-exit-code",
          "legacyIndex": 4,
          "title": "방금 검사의 종료코드를 읽어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "Node 검사 뒤에 PS 입력줄이 다시 나타났고, 다른 외부 명령은 아직 실행하지 않았어요.",
          "body": "아래 한 줄을 입력해 주세요. 숫자 0인지 읽고 앞의 검사 출력과 함께 기록해요.",
          "why": "명령이 끝난 사실과 성공한 사실을 구분해요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "$LASTEXITCODE"
            }
          ],
          "expected": "0은 방금 Node 명령이 성공 종료했다는 뜻이에요. 0이 아니면 검사 통과로 쓰지 않아요. 이 숫자만으로 브라우저에서 직접 조작했다고 판단하지 않아요.",
          "recovery": [
            {
              "symptom": "아무 값도 안 나오거나 다른 명령을 실행했어요.",
              "instruction": "Node 검사 행동으로 돌아가 다시 실행한 직후 이 값을 읽어 주세요.",
              "target": "development-test-candidate"
            }
          ],
          "group": "자동 검사",
          "outputExample": "0",
          "terminal": "command",
          "scene": {
            "kind": "comparison",
            "title": "성공 표시와 직접 관찰은 달라요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "종료코드 0",
                "text": "방금 Node 검사가 성공해서 끝났다는 뜻이에요.",
                "active": true
              },
              {
                "label": "브라우저 관찰",
                "text": "버튼·목록·다운로드는 다음에 직접 눌러 확인해요.",
                "active": false
              },
              {
                "label": "기록",
                "text": "검사한 것과 아직 확인하지 못한 것을 나눠 적어요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "development-review-test",
          "legacyIndex": 2,
          "title": "검사 결과를 보고 내 판단을 적어볼게요",
          "location": "이 웹 가이드의 판단 입력칸 → 작성 후 VS Code의 AI 대화 탭",
          "surface": "codex",
          "before": "Node 검사 결과를 읽었거나, 실행하지 못한 이유를 확인했어요. 이제 이 가이드에 내 판단을 남겨볼게요.",
          "body": "먼저 아래에서 채택·보류·수정 중 하나를 골라 주세요. 직접 읽은 근거와 이유를 내 말로 적으면 AI에게 보낼 요청이 만들어져요. 내용을 읽은 뒤 AI 대화 탭에 보내 주세요.",
          "why": "결정과 이유는 내가 남기고, AI에게는 그 판단이 근거에 맞는지 확인하고 문장을 정리하게 할 거예요.",
          "commands": [
            {
              "label": "내 판단을 담아 AI 대화에 보낼 요청",
              "language": "text",
              "code": "방금 만든 초안을 제 판단으로 함께 검토해 주세요.\n내 결정: {{decision}}\n직접 확인한 근거: {{evidence}}\n내가 이렇게 결정한 이유: {{reason}}\n추가로 남길 내용: {{question}}\n\n검사에 실패했다면 실제 오류를 설명하고 03_개발/02_기본화면_내수정.html만 보완해 주세요. 기존 node \"03_개발/07_기능검증.mjs\" --candidate \"03_개발/02_기본화면_내수정.html\" 검사만 다시 실행해 주세요. 이미 통과했다면 내 기준을 충족하는 위치와 유지 이유를 설명해 주세요. 아직 사람이 보지 않은 브라우저 조작·다운로드는 미검증으로 남겨 주세요. 원본·완성 예시·검사 파일·CSV·공통 데이터는 수정하지 말아 주세요.\n내 결정을 임의로 대신 정하지 말고, 근거와 맞지 않는 부분이 있다면 이유를 설명해 주세요.\n수정 전·후 또는 유지한 문장과 이유를 08_실습산출물/03_기능수정_내기록.md에 실제로 저장해 주세요.\n기존의 내 판단과 수행 기록은 보존하고, 입력하지 않은 관찰은 만들지 말아 주세요.\n이번 개인 결과와 개인 HTML 외의 파일은 수정하지 말아 주세요. Git 커밋·외부 전송·메시지 발송은 하지 말아 주세요.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "내가 입력한 결정·근거·이유와 AI의 대조 결과가 같은 개인 파일에 남아야 해요. AI가 다르게 판단했다면 이유를 읽고 채택 여부를 다시 정해 주세요.",
          "recovery": [
            {
              "symptom": "근거 칸에 무엇을 적을지 막히나요?",
              "instruction": "바로 앞에서 읽은 개인 파일이나 결과표로 돌아가, 내 결정과 관련된 문장 한 줄 또는 숫자 한 칸을 골라 주세요. 아직 확인하지 못한 것은 그렇게 적어도 괜찮아요.",
              "target": "development-test-candidate"
            },
            {
              "symptom": "AI가 내 판단을 바꾸어서 저장했나요?",
              "instruction": "같은 AI 대화에서 내 결정과 다른 부분 한 곳을 짚고, 바꾼 근거를 설명해 달라고 요청해 주세요. 설명을 읽은 뒤 내가 유지할 문장을 정해요."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai",
          "reflection": {
            "question": "자동 검사까지 본 지금, 이 수정본을 채택할까요, 보류할까요, 수정할까요?",
            "evidenceLabel": "내가 실제로 실행한 검사 결과",
            "evidencePlaceholder": "마지막 검사 출력과 종료코드를 적어 주세요. 실행하지 못했다면 미실행이라고 써 주세요.",
            "reasonLabel": "내가 이렇게 판단한 이유",
            "reasonPlaceholder": "통과·실패한 항목과 아직 브라우저에서 확인할 일을 구분해 적어 주세요.",
            "questionLabel": "화면에서 더 확인할 행동",
            "questionPlaceholder": "예: 내가 답한 질문이 전체 목록에서도 같은 ID로 남는지 확인하겠어요."
          },
          "requestSummary": {
            "inputs": [
              "내 개인 HTML과 기존 Node 검사",
              "내가 실제로 읽은 검사 출력·종료코드와 판단",
              "브라우저에서 아직 확인하지 않은 항목은 미검증으로 유지"
            ],
            "outputs": [
              {
                "label": "필요한 경우 고칠 개인 HTML",
                "path": "03_개발/02_기본화면_내수정.html"
              },
              {
                "label": "내 기능수정 기록 보완",
                "path": "08_실습산출물/03_기능수정_내기록.md"
              }
            ]
          }
        },
        {
          "id": "development-exit-ai",
          "legacyIndex": 3,
          "title": "저장을 마쳤으면 AI 대화를 닫을게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI가 저장을 마쳤다고 답했고, 아직 실행 중인 작업은 없어요.",
          "body": "AI 대화 입력창에 아래 /exit를 넣어 주세요.",
          "why": "다음 단계에서는 그 단계의 자료로 새 대화를 시작해요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "AI 대화 탭이 PS 입력줄로 돌아오면 됐어요. 파일과 명령 실행 탭은 그대로 있어요.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다려 주세요. 처리 중인 작업을 임의로 종료하지 않아요."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태예요. 다시 실행할 필요 없이 다음 행동으로 이동해요."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "development-open-personal",
          "legacyIndex": 5,
          "title": "개인 수정 화면을 브라우저에서 열어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보여요. 브라우저 관찰할 개인 파일 이름을 확인했어요.",
          "body": "아래 한 줄을 실행해 주세요. 열린 브라우저 주소의 파일 이름에 02_기본화면_내수정.html이 있는지 확인해요.",
          "why": "자동 검사와 별도로 실제 버튼·목록·다운로드의 동작을 관찰해요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Start-Process -FilePath \"./03_개발/02_기본화면_내수정.html\""
            }
          ],
          "expected": "개인 운영 화면이 나타나요. 이 화면의 행동은 현재 기기에서 가상 자료로 수행하는 연습이에요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 기능 구현을 마치지 못했어요.",
              "instruction": "내 구현 통과로 표시하지 말고 아래 선택 행동에서 완성 예시를 사용해 주세요. 실제 파일 경로와 예시검토·내 구현 미완료를 기록해요.",
              "target": "development-open-example"
            }
          ],
          "group": "브라우저 관찰",
          "terminal": "command"
        },
        {
          "id": "development-open-example",
          "legacyIndex": 5,
          "title": "선택 · 구현을 못 마쳤을 때만 완성 예시를 열어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "개인 구현을 마치지 못해 예시로 관찰을 이어가기로 한 경우예요. 개인 화면이 정상이라면 이 행동을 건너뛰어 주세요.",
          "body": "예시를 사용할 경우에만 아래 한 줄을 실행해 주세요. 기록에는 03_개발/04_완성화면.html·EXAMPLE_ONLY·내수정 구현 미완료라고 남깁니다.",
          "why": "시간 안에 구현을 끝내지 못해도 운영 흐름을 관찰하되 내 구현과 예시검토를 구분해요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Start-Process -FilePath \"./03_개발/04_완성화면.html\""
            }
          ],
          "expected": "완성 예시가 열려요. 예시 관찰로 개인 HTML의 검사나 구현을 완료 처리하지 않아요.",
          "recovery": [
            {
              "symptom": "개인 수정 화면이 정상적으로 열려 있어요.",
              "instruction": "이 선택 명령을 실행하지 말고 개인 화면의 질문·과제 탭으로 이동해 주세요.",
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
          "title": "질문·과제 탭을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "관찰할 운영 화면이 열려 있고 사용한 파일을 구분했어요.",
          "body": "위쪽 탭에서 “03 질문·과제”를 클릭해 주세요.",
          "why": "명부가 아닌 질문 응대 화면에서 같은 항목을 관찰해요.",
          "commands": [],
          "expected": "질문 목록과 질문 건수, 과제 영역, “답변 초기화” 버튼이 보여요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-reset-dialog",
          "legacyIndex": 5,
          "title": "답변 초기화 확인창을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "질문·과제 탭이 열려 있어요. 기존 답변 중 보관할 관찰 기록이 있다면 이미 내 기록에 남겼어요.",
          "body": "“답변 초기화”를 클릭해 주세요. 아직 확인 버튼은 누르지 않아요.",
          "why": "지금 연 연습 화면의 답변을 초기 상태로 돌릴지 확인해요.",
          "commands": [],
          "expected": "초기화 여부를 묻는 확인창이 나타나요. 바로 초기화되거나 확인창이 없으면 관찰 사실을 기록해요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-confirm-reset",
          "legacyIndex": 5,
          "title": "초기화를 확인해 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 초기화 확인창이 열려 있어요.",
          "body": "확인창의 “확인”을 클릭해 주세요.",
          "why": "비교할 출발 상태를 같게 만듭니다.",
          "commands": [],
          "expected": "전체 질문 5건·미답변 3건·과제 1건이 보여요. 다른 값이면 파일 이름과 초기화 결과를 확인하고 예상값을 관찰값으로 대신 쓰지 않아요.",
          "recovery": [
            {
              "symptom": "미답변이 3이 아니에요.",
              "instruction": "현재 파일 이름과 필터, 초기화 확인 여부를 확인해 주세요. 기능 오류라면 실제 값을 기록하고 개인 구현을 보완하거나 예시를 선택해 주세요.",
              "target": "development-open-example"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-filter-unanswered",
          "legacyIndex": 5,
          "title": "미답변 질문만 표시해 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화 후 전체 질문 5건·미답변 3건·과제 1건을 확인했어요.",
          "body": "“미답변 3” 버튼을 클릭해 주세요.",
          "why": "답변이 필요한 질문과 별도 과제를 구분해요.",
          "commands": [],
          "expected": "미답변 질문 3건만 보이고 버튼의 선택 표시가 바뀌어요. 과제 1건은 질문 건수에 포함되지 않아요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-first-answer-open",
          "legacyIndex": 5,
          "title": "첫 미답변 질문의 답변 입력칸을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "미답변 목록이 보여요.",
          "body": "첫 미답변 질문에서 “답변 작성”을 클릭해 주세요. 질문 위의 질문 ID(post_id)·리더 ID와 원문을 읽어요.",
          "why": "건수만 줄이는 대신 어떤 사람의 어떤 질문에 답했는지 연결해요.",
          "commands": [],
          "expected": "해당 질문의 답변 입력칸과 “답변 저장” 버튼이 보여요. ID와 원문 요지를 기록할 수 있어요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-first-answer-write",
          "legacyIndex": 5,
          "title": "첫 미답변 질문에 맞는 답변을 적어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "해당 질문의 답변 입력칸이 열려 있어요.",
          "body": "입력칸에 질문 원문에 맞는 답변과 다음 행동을 적으세요. 확정하지 않은 담당·시간·지원은 확정 필요로 남깁니다.",
          "why": "실제 질문과 연결된 운영 응대를 연습해요.",
          "commands": [],
          "expected": "내가 작성한 답변이 입력칸에 보여요. 아직 저장 전이므로 미답변 수는 변하지 않아요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-first-answer-save",
          "legacyIndex": 5,
          "title": "첫 미답변 질문의 답변을 저장해 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 입력칸에 내가 작성한 문장이 보여요.",
          "body": "그 질문의 “답변 저장” 버튼을 클릭해 주세요.",
          "why": "답변 저장이 목록·버튼·요약을 함께 갱신하는지 봅니다.",
          "commands": [],
          "expected": "해당 질문은 미답변 목록에서 사라지고 미답변 수가 2건이 돼요. 버튼·요약·목록 수가 다르면 실제 관찰값을 기록해요.",
          "recovery": [
            {
              "symptom": "버튼 수와 목록 수가 달라요.",
              "instruction": "기대값으로 기록을 채우지 말고 어느 값이 다른지 남기세요. 개인 구현이라면 같은 후보 파일의 갱신 기능을 보완하고 다시 검사해요."
            }
          ],
          "group": "브라우저 관찰",
          "scene": {
            "kind": "comparison",
            "title": "답변 한 건을 저장하면 이렇게 달라져요",
            "caption": "설명도 · 기대되는 변화. 관찰값은 내 화면에서 확인합니다.",
            "items": [
              {
                "label": "저장 전",
                "text": "미답변 3건",
                "active": false
              },
              {
                "label": "저장 후",
                "text": "미답변 2건",
                "active": true
              },
              {
                "label": "그대로여야 하는 것",
                "text": "전체 질문 5건 · 별도 과제 1건",
                "active": false
              }
            ]
          }
        },
        {
          "id": "development-check-all",
          "legacyIndex": 5,
          "title": "전체 질문에서 같은 ID의 답변을 확인해 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "한 건을 답변해 미답변이 2건인 상태예요.",
          "body": "“전체 질문” 버튼을 클릭해 주세요. 방금 답한 질문 ID를 찾아 답변을 읽어요.",
          "why": "필터를 해제했을 때 전체 질문 목록이 다시 보이는지 확인합니다.",
          "commands": [],
          "expected": "전체는 여전히 5건이고, 같은 질문 ID에 내가 저장한 답변이 보여요. 과제는 별도 1건이에요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-filter-remaining",
          "legacyIndex": 5,
          "title": "남은 미답변 목록으로 돌아갈게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "전체 질문에서 방금 답한 ID를 확인했어요.",
          "body": "“미답변 2” 버튼을 클릭해 주세요.",
          "why": "남은 두 질문을 답한 뒤 0건 상태를 확인해요.",
          "commands": [],
          "expected": "처리하지 않은 두 질문만 보여요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-second-answer-open",
          "legacyIndex": 5,
          "title": "남은 첫 질문의 답변 입력칸을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "미답변 목록이 보여요.",
          "body": "남은 첫 질문에서 “답변 작성”을 클릭해 주세요. 질문 위의 질문 ID(post_id)·리더 ID와 원문을 읽어요.",
          "why": "건수만 줄이는 대신 어떤 사람의 어떤 질문에 답했는지 연결해요.",
          "commands": [],
          "expected": "해당 질문의 답변 입력칸과 “답변 저장” 버튼이 보여요. ID와 원문 요지를 기록할 수 있어요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-second-answer-write",
          "legacyIndex": 5,
          "title": "남은 첫 질문에 맞는 답변을 적어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "해당 질문의 답변 입력칸이 열려 있어요.",
          "body": "입력칸에 질문 원문에 맞는 답변과 다음 행동을 적으세요. 확정하지 않은 담당·시간·지원은 확정 필요로 남깁니다.",
          "why": "실제 질문과 연결된 운영 응대를 연습해요.",
          "commands": [],
          "expected": "내가 작성한 답변이 입력칸에 보여요. 아직 저장 전이므로 미답변 수는 변하지 않아요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-second-answer-save",
          "legacyIndex": 5,
          "title": "남은 첫 질문의 답변을 저장해 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 입력칸에 내가 작성한 문장이 보여요.",
          "body": "그 질문의 “답변 저장” 버튼을 클릭해 주세요.",
          "why": "답변 저장이 목록·버튼·요약을 함께 갱신하는지 봅니다.",
          "commands": [],
          "expected": "해당 질문은 미답변 목록에서 사라지고 미답변 수가 1건이 돼요. 버튼·요약·목록 수가 다르면 실제 관찰값을 기록해요.",
          "recovery": [
            {
              "symptom": "버튼 수와 목록 수가 달라요.",
              "instruction": "기대값으로 기록을 채우지 말고 어느 값이 다른지 남기세요. 개인 구현이라면 같은 후보 파일의 갱신 기능을 보완하고 다시 검사해요."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-third-answer-open",
          "legacyIndex": 5,
          "title": "마지막 미답변 질문의 답변 입력칸을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "미답변 목록이 보여요.",
          "body": "마지막 미답변 질문에서 “답변 작성”을 클릭해 주세요. 질문 위의 질문 ID(post_id)·리더 ID와 원문을 읽어요.",
          "why": "건수만 줄이는 대신 어떤 사람의 어떤 질문에 답했는지 연결해요.",
          "commands": [],
          "expected": "해당 질문의 답변 입력칸과 “답변 저장” 버튼이 보여요. ID와 원문 요지를 기록할 수 있어요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-third-answer-write",
          "legacyIndex": 5,
          "title": "마지막 미답변 질문에 맞는 답변을 적어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "해당 질문의 답변 입력칸이 열려 있어요.",
          "body": "입력칸에 질문 원문에 맞는 답변과 다음 행동을 적으세요. 확정하지 않은 담당·시간·지원은 확정 필요로 남깁니다.",
          "why": "실제 질문과 연결된 운영 응대를 연습해요.",
          "commands": [],
          "expected": "내가 작성한 답변이 입력칸에 보여요. 아직 저장 전이므로 미답변 수는 변하지 않아요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-third-answer-save",
          "legacyIndex": 5,
          "title": "마지막 미답변 질문의 답변을 저장해 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 입력칸에 내가 작성한 문장이 보여요.",
          "body": "그 질문의 “답변 저장” 버튼을 클릭해 주세요.",
          "why": "답변 저장이 목록·버튼·요약을 함께 갱신하는지 봅니다.",
          "commands": [],
          "expected": "해당 질문은 미답변 목록에서 사라지고 미답변 수가 0건이 돼요. 버튼·요약·목록 수가 다르면 실제 관찰값을 기록해요. “미답변 질문이 없습니다”와 전체 질문에서 확인하라는 안내가 보여야 해요.",
          "recovery": [
            {
              "symptom": "버튼 수와 목록 수가 달라요.",
              "instruction": "기대값으로 기록을 채우지 말고 어느 값이 다른지 남기세요. 개인 구현이라면 같은 후보 파일의 갱신 기능을 보완하고 다시 검사해요."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-reset-cancel-dialog",
          "legacyIndex": 5,
          "title": "초기화 취소를 시험할 확인창을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "모든 질문을 답해 미답변 0건 안내가 보여요.",
          "body": "“답변 초기화”를 클릭해 주세요.",
          "why": "취소하면 기존 답변을 보존하는지 확인해요.",
          "commands": [],
          "expected": "초기화 확인창이 보여요. 다음 행동에서는 취소를 선택해 주세요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-cancel-reset",
          "legacyIndex": 5,
          "title": "초기화를 취소해 주세요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화 확인창이 열려 있어요.",
          "body": "“취소”를 클릭해 주세요.",
          "why": "되돌릴 수 없는 초기화를 실수로 진행하지 않도록 확인창의 동작을 점검해요.",
          "commands": [],
          "expected": "미답변 0건과 기존 답변이 유지돼요. 취소했는데 3건으로 바뀌면 오류로 기록해요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-reset-again-dialog",
          "legacyIndex": 5,
          "title": "공백 답변 검사를 위해 초기화 창을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화를 취소해 미답변 0건을 유지한 화면이에요.",
          "body": "“답변 초기화”를 다시 클릭해 주세요.",
          "why": "빈 답변이 거부되는지 초기 상태에서 확인해요.",
          "commands": [],
          "expected": "초기화 확인창이 다시 보여요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-confirm-reset-again",
          "legacyIndex": 5,
          "title": "다시 초기화해 미답변 3건으로 돌려 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화 확인창이 열려 있어요.",
          "body": "“확인”을 클릭해 주세요.",
          "why": "초기화 확인을 선택하면 실제로 답변 상태가 돌아오는지 확인해요.",
          "commands": [],
          "expected": "미답변 3건이 돼요. 전체 질문은 5건, 과제는 1건을 그대로 둬요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-blank-answer-open",
          "legacyIndex": 5,
          "title": "미답변의 빈 입력칸을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화한 미답변 질문이 보여요.",
          "body": "아직 답하지 않은 질문의 “답변 작성”을 클릭해 주세요.",
          "why": "공백 저장을 검사할 대상을 고릅니다.",
          "commands": [],
          "expected": "아무 글도 입력하지 않은 답변 입력칸이 보여요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-reject-blank",
          "legacyIndex": 5,
          "title": "아무 글 없이 저장해 거부되는지 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 입력칸이 비어 있어요.",
          "body": "빈 상태에서 “답변 저장”을 클릭해 주세요.",
          "why": "내용 없는 응대를 답변 완료로 처리하지 않아야 해요.",
          "commands": [],
          "expected": "빈 답변을 입력하라는 안내가 나오고 미답변 3건이 유지돼요. 브라우저의 기본 입력 안내나 화면 오류 안내 중 실제 표시된 방식을 기록해요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "development-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "development-record-observations",
          "legacyIndex": 5,
          "title": "브라우저 관찰을 내 기록에 저장해 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "브라우저 조작을 마쳤고 어떤 파일을 사용했는지 알고 있어요.",
          "body": "Ctrl+P로 08_실습산출물/03_기능수정_내기록.md를 열어 주세요. 아래 항목에 실제 관찰값을 적고 Ctrl+S로 저장해요. 기존 AI 검사 기록은 보존해 주세요.",
          "why": "자동 검사·사람의 관찰·예시검토·미검증을 구분해 다음 운영 단계로 넘깁니다.",
          "commands": [],
          "expected": "사용 파일·날짜·브라우저, 실제 3→2→0 변화, 같은 ID의 답변, 초기화 취소·확인, 공백 답변 거부가 기록돼요. 못 한 항목은 미검증으로 남아요.",
          "recovery": [
            {
              "symptom": "기록 파일이 아직 없어요.",
              "instruction": "AI 초안 요청으로 돌아가 실제 수행 범위와 예시검토 여부를 알려 주세요. 03_기능수정_내기록.md를 먼저 저장하게 한 다음 관찰을 적어요.",
              "target": "development-start-ai"
            }
          ],
          "group": "관찰 기록",
          "outputExample": "사용 파일 / 브라우저 / 관찰 날짜: (실제 값)\n실행 범위: 직접 구현 또는 EXAMPLE_ONLY·내 구현 미완료\n질문 ID / 리더 ID / 내 답변: (실제 값)\n미답변 전후 / 전체 질문 / 과제: (실제 값)\n0건 안내 / 초기화 취소·확인 / 공백 거부: (실제 결과 또는 미검증)\n다음에 보완할 일: (내 판단)"
        },
        {
          "id": "development-read-result",
          "legacyIndex": 6,
          "title": "내 파일에 무엇이 남았는지 읽어볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보여요.",
          "body": "아래 한 줄을 실행해 주세요. 파일 이름 아래에 나오는 본문에서 내 판단과 이유, 아직 못 한 일이 남아 있는지 읽어볼게요.",
          "why": "AI의 저장 답변과 실제 파일 내용을 따로 확인하는 습관을 익혀요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result development"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요]와 실제 본문이 나오면 파일을 읽은 거예요. 내용까지 완성됐다는 뜻은 아니니 내 판단이 맞게 남았는지 직접 읽어 주세요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있다는 오류가 나오나요?",
              "instruction": "새 AI 대화를 열고, 이번 단계의 개인 결과 경로에 실제로 저장해 달라고 요청해 주세요. 기존 내용이 있으면 그대로 보존하게 해요.",
              "target": "development-start-ai"
            },
            {
              "symptom": "파일은 있는데 읽기 권한·DRM 오류가 나오나요?",
              "instruction": "VS Code에서 그 개인 파일을 한 번 열어 보세요. 같은 오류가 나면 오류 문구와 저장 위치만 메모하고 회사의 파일 접근 안내를 확인해요. 읽기 완료로 체크하지 않아요."
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/03_기능수정_내기록.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "development-check-changes",
          "legacyIndex": 6,
          "title": "내가 바꾼 파일 이름을 확인해 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에서 개인 결과의 실제 본문을 읽었어요.",
          "body": "아래 한 줄을 실행하고 파일 이름을 읽어 주세요. 내 개인 파일과 원래 있던 변경을 구분해 볼게요.",
          "why": "잘못해서 원본을 바꾸지는 않았는지 확인하고, 전에 하던 작업도 그대로 지켜요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 파일 앞의 ??는 아직 Git이 추적하지 않는다는 뜻이에요. 새 파일은 git diff에 안 보여도 괜찮아요. 원래 있던 변경은 이번 작업과 구분하고 임의로 되돌리지 않아요.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분해 주세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인해요. reset·clean 같은 일괄 복구 명령은 실행하지 않아요."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있어요. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인해 주세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
        }
      ],
      "prompt": "HRDLecture 저장소에서 기본 화면의 개인 사본에 미답변 질문 필터를 추가해 주세요.\n먼저 아래 파일을 직접 읽어 기존 구조를 확인해 주세요.\n- 08_실습산출물/02_과정기획_내결과.md\n- 03_개발/01_운영웹_요구명세.md\n- 03_개발/02_기본화면_내수정.html\n- 03_개발/06_실습화면_데이터.js\n- 03_개발/03_기능추가_실습.md\n- 03_개발/05_기능확인_체크리스트.md\n- 03_개발/07_기능검증.mjs\n내수정 HTML이 없으면 멈추고 같은 폴더에 기본 화면을 복사하는 단계로 안내해 주세요.\n수정할 코드는 03_개발/02_기본화면_내수정.html 하나입니다.\n기록할 Markdown은 08_실습산출물/03_기능수정_내기록.md 하나입니다.\n기본 원본 02_기본화면.html, 비교용 04_완성화면.html, 공통 데이터와 CSV는 보존해 주세요.\n\n실습 A·B·C·D 표식과 filterQuestions()/renderQuestions() 흐름을 읽어 주세요.\n1. 전체 질문/미답변 버튼, 실제 건수, aria-pressed 선택 표시를 추가해 주세요.\n2. 전체는 type==='question'인 5건, 미답변은 질문이면서 answered===false인 3건입니다.\n3. 미답변에서 답변 1건 저장 후 목록·버튼·요약이 즉시 3→2로 바뀌게 해 주세요.\n4. 전체로 돌아가면 같은 질문 ID에 답변이 있고 전체 5건을 유지해야 합니다.\n5. 모두 답변하면 0건과 다음 행동 안내를 보이세요. 과제 1건은 질문 건수에서 제외해 주세요.\n공백 답변 거부, 확인 후 초기화, 기존 CSV·검색·명부·선택형 답변 보존을 유지해 주세요.\n같은 폴더의 ./06_실습화면_데이터.js를 classic script로 읽는 file:// 실행을 유지해 주세요.\n외부 패키지·CDN·서버·API는 추가하지 마세요.\n과정 ID SYN_COURSE_AI_LEADER_2026_01과 고정 집계 240=90+150, 90=74+16, 150=6+144, 초대 96을 유지해 주세요.\n\nHTML을 저장한 뒤 다음 기존 검사만 실행해 주세요.\nnode \"03_개발/07_기능검증.mjs\" --candidate \"03_개발/02_기본화면_내수정.html\"\n실행한 명령·종료 결과·수정 이유를 기록 파일에 실제로 저장해 주세요.\n미실행이면 미실행이라고 쓰고 오류를 숨기지 마세요. 새 검사 파일을 만들지 마세요.\n브라우저 클릭·다운로드·저장 정책은 아직 미검증으로 남기고 제가 관찰해 채울 항목을 마련해 주세요.\n기존 기록이 있으면 먼저 읽고 보존해 주세요. Git 커밋과 외부 전송은 수행하지 마세요.\n앞 단계 결과 08_실습산출물/02_과정기획_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단해 주세요. 오류와 앞 단계에서 해결할 일을 알려라.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요.",
      "output": {
        "path": "08_실습산출물/03_기능수정_내기록.md",
        "templatePath": "",
        "starter": "# 03 기능수정 내 기록\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료 성격: 전량 가상 / 한 기기 실습\n- 사용자 불편과 요청한 기능: [ ]\n- 수정한 파일: 03_개발/02_기본화면_내수정.html\n- 주요 변경·이유: [ ]\n- 기본·완성 원본과 공통 데이터 보존 여부: [ ]\n\n## 실제 브라우저 관찰\n\n- 브라우저·관찰 날짜·열었던 파일: [ ]\n- 처음 전체 질문 / 미답변 / 과제: [ ]\n- 답변한 질문 ID / 리더 ID / 답변 요지: [ ]\n- 답변 후 전체 질문 / 미답변: [ ]\n- 모두 답변 후 0건 안내: [ ]\n- 공백 답변 거부·초기화 취소/확인: [ ]\n- CSV 다운로드·좁은 화면·키보드·저장 정책: [실제 확인 / 미검증 구분]\n\n## 자동 코드 검사와 판단\n\n- 실행한 명령·시각: [미실행이면 미실행]\n- 실제 종료 결과·출력: [ ]\n- 자동 코드 검사로 확인되지 않은 브라우저 항목: [ ]\n- 예시 화면 검토만 했다면 그 범위: [ ]\n- 판정: [합격 / 보완 필요]\n- 운영 단계에 넘길 주의사항: [ ]\n"
      },
      "checks": [
        {
          "id": "development-copy",
          "label": "03_개발 안의 내수정 사본을 썼고, 원본 HTML과 공통 자료는 그대로 두었어요."
        },
        {
          "id": "development-behavior",
          "label": "내 화면에서 질문 5건·과제 1건과 미답변 3→2→0, 목록 갱신을 직접 봤어요."
        },
        {
          "id": "development-evidence",
          "label": "코드 검사와 브라우저 관찰, 아직 확인하지 못한 것을 나눠 적었어요."
        },
        {
          "id": "development-save",
          "label": "직접 구현했는지 예시만 봤는지 구분해 03_기능수정_내기록.md에 저장했어요."
        }
      ],
      "notes": [
        "내수정 HTML은 원본과 같은 03_개발 폴더에 두어요. 기능을 고친 기록은 08_실습산출물/03_기능수정_내기록.md에 따로 적어요.",
        "완성 예시를 눌러 본 것과 내 HTML을 구현한 것은 구분해요. 코드 검사·직접 관찰·미검증을 각각 남겨 주세요.",
        "작성한 답변은 현재 기기의 브라우저에 저장됩니다.",
        "개발 35분을 마치면 10분 쉬고 운영으로 넘어갈게요. 아직 못 한 부분은 미검증으로 남기면 돼요."
      ],
      "milestones": [
        {
          "title": "내 수정본을 준비해요",
          "description": "원본은 두고 내가 수정할 파일을 따로 만들어요.",
          "startAction": "development-prepare-copy"
        },
        {
          "title": "기능 하나를 부탁해요",
          "description": "미답변 목록을 골라 볼 수 있게 만들어 달라고 해요.",
          "startAction": "development-start-ai"
        },
        {
          "title": "검사 결과를 읽고 판단해요",
          "description": "코드 검사에서 확인한 것과 직접 눌러 볼 것을 나눠요.",
          "startAction": "development-test-candidate"
        },
        {
          "title": "화면을 눌러 보고 기록해요",
          "description": "답변을 저장했을 때 목록과 숫자가 함께 바뀌는지 확인해요.",
          "startAction": "development-open-personal"
        }
      ],
      "decisionQuestion": "이 기능이 운영자의 일을 돕는지, 어떤 동작을 보고 판단할까요?"
    },
    {
      "id": "operations",
      "number": "04",
      "title": "운영 · 인원과 질문 처리",
      "duration": "20분 · 인원 3분 + 화면·CSV 7분 + 운영일지 7분 + 저장 확인 3분",
      "goal": "누구를 기준으로 보고할지 정하고, 질문 응대와 대상별 공지를 내 운영일지에 남겨볼게요.",
      "context": "이제 가상 교육의 8월 운영이 끝났어요. 초대한 사람, 실제 참석한 사람, 수료한 사람을 각각 살펴볼게요. 화면에서 답변을 남기는 것은 이 기기에서 하는 연습이고, 공지는 아직 보내지 않은 문안이에요.",
      "inputs": [
        {
          "label": "전체 리더가 실제로 어떻게 참석했을까요?",
          "path": "04_운영/01_전체리더_참석현황.csv",
          "description": "가상 리더 240명의 초대·출결·수료를 확인할 기준 파일이에요. 운영에서는 사후 퀴즈·평가 열을 쓰지 않아요.",
          "role": "input"
        },
        {
          "label": "실제 참석한 리더 명부",
          "path": "04_운영/02_교육참석자_명부.csv",
          "description": "참석 90명 안에 수료 74명과 부분참석 미수료 16명이 들어 있어요.",
          "role": "input"
        },
        {
          "label": "참석하지 않은 리더 명부",
          "path": "04_운영/03_교육불참자_명부.csv",
          "description": "불참 150명은 초대 후 불참 6명과 미초대 144명으로 나뉘어요.",
          "role": "input"
        },
        {
          "label": "출석시간으로 판정한 기록",
          "path": "04_운영/04_출결수료_기록.csv",
          "description": "0시간보다 많으면 참석, 9.6시간 이상이면 수료인지 확인해요.",
          "role": "input"
        },
        {
          "label": "네 차시의 출결을 따로 보면",
          "path": "04_운영/05_차시별출결_기록.csv",
          "description": "리더×4차시로 960행이에요. 차시별 시간을 더한 값과 전체 출석시간을 비교해요.",
          "role": "input"
        },
        {
          "label": "처음 등록된 질문과 과제 6건",
          "path": "04_운영/09_질문과과제_운영기록.csv",
          "description": "답변하기 전의 초기 기록이에요. 내가 화면에서 새로 답한 내용과 시점을 구분해 주세요.",
          "role": "input"
        },
        {
          "label": "대상에 맞춰 쓸 공지 초안",
          "path": "04_운영/06_안내와공지_문안.md",
          "description": "부분참석 16명과 초대 후 불참 6명에게 어떤 행동을 안내할지 생각하며 읽어요.",
          "role": "reference"
        },
        {
          "label": "운영에서 놓친 것이 없는지 볼 때",
          "path": "04_운영/10_운영점검표.md",
          "description": "명부·질문·공지와 실제로 수행했는지 확인할 항목이 있어요.",
          "role": "reference"
        },
        {
          "label": "내 운영일지를 만든 뒤 볼 예시",
          "path": "04_운영/08_운영일지_예시답안.md",
          "description": "기대값을 보여 주는 예시예요. 내가 실제로 봤다는 증거로 대신 쓰지 않아요.",
          "role": "answer"
        },
        {
          "label": "개인 구현이 없을 때 쓸 완성 화면",
          "path": "03_개발/04_완성화면.html",
          "description": "이 화면으로 운영을 연습할 수 있어요. 사용한 파일 이름과 예시검토·내 구현 미완료를 기록해 주세요.",
          "role": "reference"
        }
      ],
      "actions": [
        {
          "id": "operations-inspect",
          "legacyIndex": 0,
          "title": "누구를 기준으로 센 숫자인지 읽어볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "VS Code의 명령 실행 탭을 골랐어요. PS 입력줄의 현재 폴더가 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. 도우미가 지정된 자료를 읽고 끝나면, 나온 숫자와 문장을 함께 살펴볼게요.",
          "why": "긴 집계 명령을 직접 쓰는 대신, 실제 파일에서 읽은 근거를 보고 판단하는 데 집중해요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" inspect operations"
            }
          ],
          "expected": "전체 240·초대 96·참석 90·불참 150·수료 74·부분참석 미수료 16·초대 후 불참 6·미초대 144가 나와요. 37.50%, 93.75%, 82.22%는 서로 분모가 다릅니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요]가 나와요.",
              "instruction": "마지막 오류에 적힌 파일을 확인해 주세요. 앞 단계 개인 결과가 없거나 비어 있으면 그 단계로 돌아가 먼저 저장해요. 원본 수치를 예상값에 맞춰 고치지 않아요."
            },
            {
              "symptom": "파일을 찾지 못하거나 명령을 알아듣지 못해요.",
              "instruction": "VS Code에서 HRDLecture 폴더를 열었는지, 명령 실행 탭의 입력줄이 PS인지 확인해 주세요. Python 오류이면 00 준비의 Python 버전 확인으로 돌아갑니다."
            }
          ],
          "group": "근거 확인",
          "outputExample": "전체 리더 대비 참석 비율: 90 / 240 = 37.50%\n초대자 중 참석률: 90 / 96 = 93.75%\n참석자 중 수료율: 74 / 90 = 82.22%",
          "terminal": "command",
          "scene": {
            "kind": "comparison",
            "title": "질문이 다르면 나눌 기준도 달라요",
            "caption": "설명도 · 가상 사례의 집단별 인원 관계.",
            "items": [
              {
                "label": "전체 리더 중 얼마나 왔나요?",
                "text": "90 / 240 = 37.50%",
                "active": false
              },
              {
                "label": "초대한 사람 중 얼마나 왔나요?",
                "text": "90 / 96 = 93.75%",
                "active": true
              },
              {
                "label": "참석한 사람 중 얼마나 수료했나요?",
                "text": "74 / 90 = 82.22%",
                "active": false
              }
            ]
          }
        },
        {
          "id": "operations-open-personal",
          "legacyIndex": 1,
          "title": "개인 수정 화면을 브라우저에서 열어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보여요. 브라우저 관찰할 개인 파일 이름을 확인했어요.",
          "body": "아래 한 줄을 실행해 주세요. 열린 브라우저 주소의 파일 이름에 02_기본화면_내수정.html이 있는지 확인해요.",
          "why": "자동 검사와 별도로 실제 버튼·목록·다운로드의 동작을 관찰해요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Start-Process -FilePath \"./03_개발/02_기본화면_내수정.html\""
            }
          ],
          "expected": "개인 운영 화면이 나타나요. 이 화면의 행동은 현재 기기에서 가상 자료로 수행하는 연습이에요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 기능 구현을 마치지 못했어요.",
              "instruction": "내 구현 통과로 표시하지 말고 아래 선택 행동에서 완성 예시를 사용해 주세요. 실제 파일 경로와 예시검토·내 구현 미완료를 기록해요.",
              "target": "operations-open-example"
            }
          ],
          "group": "브라우저 관찰",
          "terminal": "command"
        },
        {
          "id": "operations-open-example",
          "legacyIndex": 1,
          "title": "선택 · 구현을 못 마쳤을 때만 완성 예시를 열어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "개인 구현을 마치지 못해 예시로 관찰을 이어가기로 한 경우예요. 개인 화면이 정상이라면 이 행동을 건너뛰어 주세요.",
          "body": "예시를 사용할 경우에만 아래 한 줄을 실행해 주세요. 기록에는 03_개발/04_완성화면.html·EXAMPLE_ONLY·내수정 구현 미완료라고 남깁니다.",
          "why": "시간 안에 구현을 끝내지 못해도 운영 흐름을 관찰하되 내 구현과 예시검토를 구분해요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "Start-Process -FilePath \"./03_개발/04_완성화면.html\""
            }
          ],
          "expected": "완성 예시가 열려요. 예시 관찰로 개인 HTML의 검사나 구현을 완료 처리하지 않아요.",
          "recovery": [
            {
              "symptom": "개인 수정 화면이 정상적으로 열려 있어요.",
              "instruction": "이 선택 명령을 실행하지 말고 개인 화면의 질문·과제 탭으로 이동해 주세요.",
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
          "title": "질문·과제 탭을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "관찰할 운영 화면이 열려 있고 사용한 파일을 구분했어요.",
          "body": "위쪽 탭에서 “03 질문·과제”를 클릭해 주세요.",
          "why": "명부가 아닌 질문 응대 화면에서 같은 항목을 관찰해요.",
          "commands": [],
          "expected": "질문 목록과 질문 건수, 과제 영역, “답변 초기화” 버튼이 보여요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "operations-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-reset-dialog",
          "legacyIndex": 1,
          "title": "답변 초기화 확인창을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "질문·과제 탭이 열려 있어요. 기존 답변 중 보관할 관찰 기록이 있다면 이미 내 기록에 남겼어요.",
          "body": "“답변 초기화”를 클릭해 주세요. 아직 확인 버튼은 누르지 않아요.",
          "why": "지금 연 연습 화면의 답변을 초기 상태로 돌릴지 확인해요.",
          "commands": [],
          "expected": "초기화 여부를 묻는 확인창이 나타나요. 바로 초기화되거나 확인창이 없으면 관찰 사실을 기록해요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "operations-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-confirm-reset",
          "legacyIndex": 1,
          "title": "초기화를 확인해 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 초기화 확인창이 열려 있어요.",
          "body": "확인창의 “확인”을 클릭해 주세요.",
          "why": "비교할 출발 상태를 같게 만듭니다.",
          "commands": [],
          "expected": "전체 질문 5건·미답변 3건·과제 1건이 보여요. 다른 값이면 파일 이름과 초기화 결과를 확인하고 예상값을 관찰값으로 대신 쓰지 않아요.",
          "recovery": [
            {
              "symptom": "미답변이 3이 아니에요.",
              "instruction": "현재 파일 이름과 필터, 초기화 확인 여부를 확인해 주세요. 기능 오류라면 실제 값을 기록하고 개인 구현을 보완하거나 예시를 선택해 주세요.",
              "target": "operations-open-example"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-filter-unanswered",
          "legacyIndex": 1,
          "title": "미답변 질문만 표시해 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "초기화 후 전체 질문 5건·미답변 3건·과제 1건을 확인했어요.",
          "body": "“미답변 3” 버튼을 클릭해 주세요.",
          "why": "답변이 필요한 질문과 별도 과제를 구분해요.",
          "commands": [],
          "expected": "미답변 질문 3건만 보이고 버튼의 선택 표시가 바뀌어요. 과제 1건은 질문 건수에 포함되지 않아요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "operations-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-first-answer-open",
          "legacyIndex": 1,
          "title": "응대할 미답변 질문의 답변 입력칸을 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "미답변 목록이 보여요.",
          "body": "응대할 미답변 질문에서 “답변 작성”을 클릭해 주세요. 질문 위의 질문 ID(post_id)·리더 ID와 원문을 읽어요.",
          "why": "건수만 줄이는 대신 어떤 사람의 어떤 질문에 답했는지 연결해요.",
          "commands": [],
          "expected": "해당 질문의 답변 입력칸과 “답변 저장” 버튼이 보여요. ID와 원문 요지를 기록할 수 있어요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "operations-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-first-answer-write",
          "legacyIndex": 1,
          "title": "응대할 미답변 질문에 맞는 답변을 적어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "해당 질문의 답변 입력칸이 열려 있어요.",
          "body": "입력칸에 질문 원문에 맞는 답변과 다음 행동을 적으세요. 확정하지 않은 담당·시간·지원은 확정 필요로 남깁니다.",
          "why": "실제 질문과 연결된 운영 응대를 연습해요.",
          "commands": [],
          "expected": "내가 작성한 답변이 입력칸에 보여요. 아직 저장 전이므로 미답변 수는 변하지 않아요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "operations-open-personal"
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-first-answer-save",
          "legacyIndex": 1,
          "title": "응대할 미답변 질문의 답변을 저장해 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "답변 입력칸에 내가 작성한 문장이 보여요.",
          "body": "그 질문의 “답변 저장” 버튼을 클릭해 주세요.",
          "why": "답변 저장이 목록·버튼·요약을 함께 갱신하는지 봅니다.",
          "commands": [],
          "expected": "해당 질문은 미답변 목록에서 사라지고 미답변 수가 2건이 돼요. 버튼·요약·목록 수가 다르면 실제 관찰값을 기록해요.",
          "recovery": [
            {
              "symptom": "버튼 수와 목록 수가 달라요.",
              "instruction": "기대값으로 기록을 채우지 말고 어느 값이 다른지 남기세요. 개인 구현이라면 같은 후보 파일의 갱신 기능을 보완하고 다시 검사해요."
            }
          ],
          "group": "브라우저 관찰"
        },
        {
          "id": "operations-roster-tab",
          "legacyIndex": 1,
          "title": "전체 리더 명부를 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "질문 한 건을 답하고 질문 ID·리더 ID·답변·전후 건수를 확인했어요.",
          "body": "위쪽의 “02 전체 리더” 탭을 클릭해 주세요.",
          "why": "실제 참석 명부를 조건에 맞춰 내보내기 위해 명부 화면으로 이동해요.",
          "commands": [],
          "expected": "참석·수료 구분, 사업 맥락, 검색어 입력칸과 명부 표가 보여요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "operations-open-personal"
            }
          ],
          "group": "명부 내보내기"
        },
        {
          "id": "operations-attendee-filter",
          "legacyIndex": 1,
          "title": "참석한 리더 조건을 선택해 주세요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "전체 리더 탭의 참석·수료 구분 선택상자가 보여요.",
          "body": "참석·수료 구분에서 “교육 참석” 항목을 선택해 주세요. 다른 조건은 다음 행동에서 확인해요.",
          "why": "참석 조건에 해당하는 90명의 명부를 내보냅니다.",
          "commands": [],
          "expected": "참석 조건이 선택돼요. 이전 검색어나 사업 맥락이 남아 있으면 아직 90명이 아닐 수 있어요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "operations-open-personal"
            }
          ],
          "group": "명부 내보내기"
        },
        {
          "id": "operations-context-filter",
          "legacyIndex": 1,
          "title": "사업 맥락을 전체로 맞춰 주세요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "교육 참석 조건을 선택한 명부 화면이에요.",
          "body": "사업 맥락 선택상자를 “모든 사업 맥락”으로 맞추세요.",
          "why": "특정 맥락으로 좁혀진 명부를 전체 참석 명부로 오해하지 않아요.",
          "commands": [],
          "expected": "사업 맥락 필터가 모든 사업 맥락을 가리켜요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "operations-open-personal"
            }
          ],
          "group": "명부 내보내기"
        },
        {
          "id": "operations-clear-search",
          "legacyIndex": 1,
          "title": "검색어를 비워 주세요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "교육 참석·모든 사업 맥락 조건이 선택되어 있어요.",
          "body": "검색어 입력칸의 내용을 지우세요. 이미 비어 있으면 그대로 둡니다.",
          "why": "세 가지 조건을 모두 고정한 뒤 실제 행 수를 비교해요.",
          "commands": [],
          "expected": "조회 결과는 90명이에요. 화면은 한 쪽에 20명만 보여도 CSV에는 현재 조건의 전체 90행을 담아야 해요.",
          "recovery": [
            {
              "symptom": "질문·과제나 전체 리더 탭이 안 보이나요?",
              "instruction": "지금 브라우저가 가이드 탭인지 운영 실습 화면인지 확인해 주세요. 운영 화면이 없다면 개인 화면 열기로 돌아가요.",
              "target": "operations-open-personal"
            }
          ],
          "group": "명부 내보내기"
        },
        {
          "id": "operations-download-csv",
          "legacyIndex": 1,
          "title": "현재 조건의 CSV를 내려받을게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "교육 참석·모든 사업 맥락·검색어 없음이며 조회 결과 90명을 확인했어요.",
          "body": "“현재 조건 CSV 내보내기”를 클릭해 주세요. 저장 위치를 묻는 창이 나오면 내 기기에서 사용할 폴더에 저장해요.",
          "why": "조회 조건에 해당하는 전체 행을 파일로 저장합니다.",
          "commands": [],
          "expected": "다운로드한 CSV를 열고 자료 행 수를 확인합니다.",
          "recovery": [
            {
              "symptom": "다운로드가 차단되거나 파일이 생기지 않아요.",
              "instruction": "브라우저가 표시한 차단 사유와 회사 저장 정책을 확인해 주세요. 정책을 우회하지 말고 다운로드·행 수를 미검증으로 기록해요."
            }
          ],
          "group": "명부 내보내기"
        },
        {
          "id": "operations-show-download",
          "legacyIndex": 2,
          "title": "방금 받은 CSV의 폴더를 열어 볼게요",
          "location": "브라우저 → 운영 실습 화면",
          "surface": "browser",
          "before": "CSV 내보내기를 누른 브라우저가 열려 있어요.",
          "body": "Ctrl+J로 다운로드 목록을 열고 방금 받은 CSV의 “폴더에서 표시”를 선택해 주세요. 브라우저에 따라 폴더 아이콘으로 보여요.",
          "why": "예시 파일 이름 대신 내가 실제로 받은 파일을 찾아요.",
          "commands": [],
          "expected": "Windows 파일 탐색기에서 방금 다운로드한 CSV가 선택되어 있어요.",
          "recovery": [
            {
              "symptom": "다운로드 목록에 CSV가 없어요.",
              "instruction": "내보내기 행동에서 실제 파일이 생겼는지 먼저 확인해 주세요. 받지 못한 파일을 원본 CSV로 대신 검사하지 않아요.",
              "target": "operations-download-csv"
            }
          ],
          "group": "실제 CSV 확인"
        },
        {
          "id": "operations-ask-csv-path",
          "legacyIndex": 2,
          "title": "CSV 경로를 입력받는 명령을 시작해 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "방금 받은 CSV가 파일 탐색기에 보여요. VS Code의 명령 실행 탭으로 돌아오면 PS 입력줄이 보여요. 경로는 다음 행동에서 복사해요.",
          "body": "아래 한 줄을 먼저 복사해 명령 실행 탭에 붙여넣고 Enter를 눌러 주세요. CSV file path:가 나타나면 입력을 기다리는 상태로 두고 다음 행동으로 이동해요.",
          "why": "도우미 명령을 먼저 복사·실행한 뒤 실제 경로를 복사하면 클립보드의 경로가 명령으로 덮이지 않아요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" csv (Read-Host \"CSV file path\")"
            }
          ],
          "expected": "CSV file path:가 표시되면 경로 입력 대기 상태를 유지하고 파일 탐색기로 이동합니다.",
          "recovery": [
            {
              "symptom": "CSV 파일을 실제로 받지 못했어요.",
              "instruction": "이 명령을 실행하지 않고 다운로드·행 수를 미검증으로 기록해 주세요. 명령을 시작했다면 명령 실행 탭에서 Ctrl+C로 입력을 취소해요."
            },
            {
              "symptom": "CSV file path:가 보이지 않고 오류가 나요.",
              "instruction": "명령 실행 탭이 PowerShell인지, 현재 폴더가 HRDLecture인지 확인해 주세요. 실제 오류를 해결한 뒤 이 명령을 다시 실행해요."
            },
            {
              "symptom": "CSV file path:가 이미 보여요.",
              "instruction": "명령을 다시 붙여넣지 말고 실제 CSV 경로를 복사하는 행동으로 이동해 주세요.",
              "target": "operations-copy-csv-path"
            }
          ],
          "group": "실제 CSV 확인",
          "outputExample": "CSV file path:",
          "terminal": "command",
          "scene": {
            "kind": "flow",
            "title": "먼저 명령, 그다음 경로를 복사해요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "① 지금",
                "text": "도우미 명령을 복사해 실행해요.",
                "active": true
              },
              {
                "label": "② 다음",
                "text": "CSV file path:가 기다리면 파일 탐색기에서 실제 경로를 복사해요.",
                "active": false
              },
              {
                "label": "③ 마지막",
                "text": "기다리던 입력칸에 경로를 붙여넣어요.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "operations-copy-csv-path",
          "legacyIndex": 2,
          "title": "실제 CSV의 전체 경로를 복사해 주세요",
          "location": "Windows → 파일 탐색기",
          "surface": "windows",
          "before": "명령 실행 탭은 CSV file path:에서 기다리고 있어요. 방금 받은 CSV를 선택했던 파일 탐색기도 열려 있어요.",
          "body": "열어 둔 파일 탐색기로 돌아가 실제 CSV에서 Shift+마우스 오른쪽 버튼을 누르고 “경로로 복사”를 선택해 주세요. Windows 11에서는 기본 메뉴에 바로 보일 수도 있어요.",
          "why": "폴더·확장자까지 포함한 실제 파일 경로를 오타 없이 전달해요.",
          "commands": [],
          "expected": "클립보드에 실제 CSV의 전체 경로가 복사돼요. 큰따옴표가 앞뒤에 있어도 도우미가 처리해요. 이제 가이드의 명령 복사 버튼을 다시 누르지 말고 다음 행동으로 이동해요.",
          "recovery": [
            {
              "symptom": "선택한 파일이나 파일 탐색기가 안 보여요.",
              "instruction": "명령 실행 탭의 입력 대기는 그대로 두세요. 브라우저 다운로드 목록에서 방금 받은 CSV의 폴더를 다시 연 뒤 이 행동으로 돌아와 경로를 복사해요. 도우미 명령을 다시 복사·실행하지 않아요."
            },
            {
              "symptom": "명령 실행 탭이 이미 PS 입력줄로 돌아왔어요.",
              "instruction": "경로를 PS 입력줄에 붙여넣지 마세요. 도우미 명령을 다시 시작한 뒤 경로를 다시 복사해요.",
              "target": "operations-ask-csv-path"
            }
          ],
          "group": "실제 CSV 확인"
        },
        {
          "id": "operations-paste-csv-path",
          "legacyIndex": 2,
          "title": "복사한 실제 경로를 넣고 행 수를 읽어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "실제 CSV 경로가 클립보드에 있고, 명령 실행 탭은 여전히 CSV file path:에서 기다려 주세요.",
          "body": "명령 실행 탭으로 돌아와 CSV file path: 오른쪽에 Ctrl+V로 실제 경로를 붙여넣어 주세요. 파일 경로가 보이는지 읽은 뒤 Enter를 누릅니다. 이 행동에는 복사할 명령이 없어요.",
          "why": "내가 내려받은 파일을 읽었다는 근거와 자료 행 수를 함께 확인해요.",
          "commands": [],
          "expected": "“실제로 읽은 CSV”의 경로가 내가 받은 파일인지 확인해 주세요. “헤더를 제외한 자료 행 수: 90”이면 명부 조건과 맞아요. 20이면 화면 한 쪽만, 다른 값이면 필터·파일을 다시 확인해야 해요.",
          "recovery": [
            {
              "symptom": "경로 대신 py -3.11로 시작하는 명령이 붙었어요.",
              "instruction": "Enter를 누르지 말고 Ctrl+C로 입력을 취소해 주세요. 도우미 명령을 다시 실행한 뒤 파일 탐색기에서 경로를 새로 복사해요.",
              "target": "operations-ask-csv-path"
            },
            {
              "symptom": "[중단 · 확인 필요]가 나오고 PS 입력줄로 돌아왔어요.",
              "instruction": "오류의 파일 경로·존재·읽기 권한을 확인해 주세요. 해결 후 도우미 명령부터 다시 실행하고 실제 경로를 다시 복사해요. 오류 상태에서는 행 수를 미검증으로 남깁니다.",
              "target": "operations-ask-csv-path"
            },
            {
              "symptom": "행 수가 90이 아니에요.",
              "instruction": "실제로 읽은 경로와 교육 참석·모든 사업 맥락·검색어 없음 조건을 대조해 주세요. 파일 내용을 90행으로 고치지 않아요.",
              "target": "operations-attendee-filter"
            }
          ],
          "group": "실제 CSV 확인",
          "outputExample": "실제로 읽은 CSV: (내가 방금 받은 파일의 전체 경로)\n헤더를 제외한 자료 행 수: 90\n열 이름: …\n[자료 확인 종료]",
          "terminal": "command",
          "scene": {
            "kind": "terminal",
            "title": "지금 넣을 것은 파일 경로예요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "보여야 할 안내",
                "text": "CSV file path:",
                "active": true
              },
              {
                "label": "여기에 붙여넣을 것",
                "text": "파일 탐색기에서 복사한 실제 CSV의 전체 경로예요.",
                "active": false
              },
              {
                "label": "여기에 넣지 않을 것",
                "text": "CSV 파일의 전체 경로를 입력합니다.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "operations-start-ai",
          "legacyIndex": 3,
          "title": "이번 단계의 새 AI 대화를 열어볼게요",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "VS Code의 AI 대화 탭을 골랐어요. 아직 PS 입력줄이고 현재 폴더는 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. Codex 입력창이 나오면 다음 행동의 한국어 요청을 보낼 수 있어요.",
          "why": "이번 단계에서 읽을 자료와 저장할 파일을 새 대화에 정확히 알려줄 거예요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 입력창이 보이면 됐어요. 명령 실행 탭은 그대로 두고, 한국어 요청은 이 AI 대화에 넣어요.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력해 주세요. PS가 다시 보이면 위 시작 명령을 실행해요."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인해 주세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단해요."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "operations-draft",
          "legacyIndex": 4,
          "title": "운영일지와 대상별 공지 초안을 요청해 볼게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 입력창이 보여요.",
          "body": "아래 요청을 읽고 AI 대화에 보내 주세요. AI가 읽을 자료와 저장할 파일을 함께 알려주는 요청이에요. 저장이 끝났다고 답하면 실제 파일도 열어볼게요.",
          "why": "대화에 초안이 나온 것만으로 끝내지 않고, 내 PC에서 다시 읽을 수 있는 파일로 남겨요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소의 단일 가상 과정 SYN_COURSE_AI_LEADER_2026_01에 대한 운영일지를 작성해 주세요.\n이제 8월 운영 종료 시점입니다. 아래 운영 파일을 직접 읽어 주세요.\n- 04_운영/01_전체리더_참석현황.csv의 초대·출결·수료 열\n- 04_운영/02_교육참석자_명부.csv\n- 04_운영/03_교육불참자_명부.csv\n- 04_운영/04_출결수료_기록.csv\n- 04_운영/05_차시별출결_기록.csv\n- 04_운영/09_질문과과제_운영기록.csv\n- 04_운영/06_안내와공지_문안.md\n- 08_실습산출물/03_기능수정_내기록.md\n04_운영/01 파일의 사후 퀴즈·추적 평가 열은 이 운영 판단에 사용하지 마세요.\n쓰기 허용 파일: 08_실습산출물/04_운영일지_내결과.md\n기존 결과가 있으면 먼저 읽고 내 관찰을 보존하며 보완해 주세요.\n\n원본을 집계하여 240=90+150, 초대 96=90+6, 참석 90=74+16, 불참 150=6+144를 확인해 주세요.\n참석은 attendance_hours>0, 수료는 총 12시간 중 9.6시간 이상입니다.\n집계마다 파일·사용 열을, 비율마다 분자·분모를 적으세요.\n전체 대비 참석 90/240, 초대자 중 참석 90/96, 참석자 중 수료 74/90을 구분해 주세요.\n차시별 출결 960행과 합산 시간·출결 판정의 관계도 확인 가능한 범위에서 설명해 주세요.\n\n운영일지에 인원·판정기준·분모, 명부 내보내기 조건과 실제 행 수,\n질문 ID·리더 ID·답변·다음 행동, 질문/미답변 전후 수를 기록할 칸을 만드세요.\n현재 화면에서 제가 관찰한 값은 뒤이어 보내겠습니다. 원본 CSV의 초기값을 새 관찰인 것처럼 쓰지 마세요.\n부분참석·미수료 16명과 초대 후 불참 6명에게 서로 다른 공지 초안을 적어 주세요.\n확정되지 않은 시간·담당·지원은 [확정 필요]로 남기고 발송 상태는 미발송 / 문안 작성만으로 적으세요.\n실제 수행·제안·미검증과 평가 단계로 넘길 질문을 구분해 주세요.\n위 쓰기 허용 파일에 초안을 실제로 저장하고, 추가로 필요한 제 화면 관찰 항목을 보여 주세요.\n원본 CSV·출결·점수는 수정하지 마세요. 메시지 발송, 외부 전송, Git 커밋은 수행하지 마세요.\n앞 단계 결과 08_실습산출물/03_기능수정_내기록.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단해 주세요. 오류와 앞 단계에서 해결할 일을 알려라.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "AI가 지정된 개인 결과에 저장했다고 알려주면 다음으로 가요. 읽지 못한 자료나 저장 오류가 있다면 그 내용을 먼저 확인해 주세요.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청해 주세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않아요."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인해 주세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "operations-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai",
          "requestSummary": {
            "inputs": [
              "내 기능수정 기록",
              "운영 CSV의 초대·출결·수료와 초기 질문·과제 기록",
              "안내·공지 문안: 사후 퀴즈·추적 평가 열은 쓰지 않아요"
            ],
            "outputs": [
              {
                "label": "내 운영일지",
                "path": "08_실습산출물/04_운영일지_내결과.md"
              }
            ]
          }
        },
        {
          "id": "operations-review-log",
          "legacyIndex": 5,
          "title": "관찰칸과 공지 대상이 구분되어 있는지 읽어 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code 편집기가 보여요. AI가 개인 결과 파일을 저장한 뒤예요.",
          "body": "Ctrl+P를 누르고 08_실습산출물/04_운영일지_내결과.md를 입력한 다음 Enter로 열어 주세요. 내보내기·질문 처리 칸이 실제 관찰을 기다리는지 확인해 주세요. 부분참석 미수료 16명과 초대 후 불참 6명의 공지가 다른 목적을 갖는지도 읽어요.",
          "why": "AI가 실제로 저장한 문장을 사람이 읽고 다음 판단을 고릅니다.",
          "commands": [],
          "expected": "원본의 초기 수와 내 화면 관찰값을 구분할 위치가 보여요. 공지는 미발송·문안 작성만으로 표시되어 있어요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있어요.",
              "instruction": "AI 대화에서 지정한 개인 경로에 저장했는지 확인해 주세요. 초안 저장 행동으로 돌아가 실제 파일을 먼저 만듭니다.",
              "target": "operations-draft"
            }
          ],
          "group": "사람의 검토"
        },
        {
          "id": "operations-save-observations",
          "legacyIndex": 5,
          "title": "내 관찰로 운영일지를 판단해 볼게요",
          "location": "이 웹 가이드의 판단 입력칸 → 작성 후 VS Code의 AI 대화 탭",
          "surface": "codex",
          "before": "운영일지 초안을 읽었어요. 이제 이 가이드에 내 화면과 CSV에서 실제로 확인한 내용을 적어볼게요.",
          "body": "먼저 아래에서 채택·보류·수정 중 하나를 골라 주세요. 직접 읽은 근거와 이유를 내 말로 적으면 AI에게 보낼 요청이 만들어져요. 내용을 읽은 뒤 AI 대화 탭에 보내 주세요.",
          "why": "결정과 이유는 내가 남기고, AI에게는 그 판단이 근거에 맞는지 확인하고 문장을 정리하게 할 거예요.",
          "commands": [
            {
              "label": "내 판단을 담아 AI 대화에 보낼 요청",
              "language": "text",
              "code": "방금 만든 초안을 제 판단으로 함께 검토해 주세요.\n내 결정: {{decision}}\n직접 확인한 근거: {{evidence}}\n내가 이렇게 결정한 이유: {{reason}}\n추가로 남길 내용: {{question}}\n\n내 화면 관찰과 원본 CSV의 초기 상태를 구분해 주세요. 기대값을 내 실제 관찰로 채우지 말아 주세요. 예시 화면을 썼다면 EXAMPLE_ONLY·내수정 구현 미완료를 남겨 주세요. 공지는 미발송·문안 작성만으로 표시하고, 확정하지 않은 일정·담당·지원은 확정 필요로 남겨 주세요.\n내 결정을 임의로 대신 정하지 말고, 근거와 맞지 않는 부분이 있다면 이유를 설명해 주세요.\n수정 전·후 또는 유지한 문장과 이유를 08_실습산출물/04_운영일지_내결과.md에 실제로 저장해 주세요.\n기존의 내 판단과 수행 기록은 보존하고, 입력하지 않은 관찰은 만들지 말아 주세요.\n이번 개인 결과 외의 파일은 수정하지 말아 주세요. Git 커밋·외부 전송·메시지 발송은 하지 말아 주세요.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "내가 입력한 결정·근거·이유와 AI의 대조 결과가 같은 개인 파일에 남아야 해요. AI가 다르게 판단했다면 이유를 읽고 채택 여부를 다시 정해 주세요.",
          "recovery": [
            {
              "symptom": "근거 칸에 무엇을 적을지 막히나요?",
              "instruction": "바로 앞에서 읽은 개인 파일이나 결과표로 돌아가, 내 결정과 관련된 문장 한 줄 또는 숫자 한 칸을 골라 주세요. 아직 확인하지 못한 것은 그렇게 적어도 괜찮아요.",
              "target": "operations-review-log"
            },
            {
              "symptom": "AI가 내 판단을 바꾸어서 저장했나요?",
              "instruction": "같은 AI 대화에서 내 결정과 다른 부분 한 곳을 짚고, 바꾼 근거를 설명해 달라고 요청해 주세요. 설명을 읽은 뒤 내가 유지할 문장을 정해요."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai",
          "reflection": {
            "question": "이 운영일지와 대상별 공지 초안을 채택할까요, 보류할까요, 수정할까요?",
            "evidenceLabel": "내 화면과 CSV에서 직접 확인한 것",
            "evidencePlaceholder": "사용한 파일 / 질문 ID·리더 ID / 내 답변·다음 행동 / 질문·미답변 전후 수 / CSV 조건·실제 경로·행 수를 적어 주세요. 못 본 항목은 미검증으로 남겨 주세요.",
            "reasonLabel": "대상과 다음 행동을 이렇게 정한 이유",
            "reasonPlaceholder": "보고할 비율의 분모와 공지 대상을 왜 이렇게 골랐는지 내 말로 적어 주세요.",
            "questionLabel": "추가 확인이 필요한 내용",
            "questionPlaceholder": "미정인 일정·담당·지원이나 평가 단계에 넘길 질문을 적어 주세요."
          },
          "requestSummary": {
            "inputs": [
              "내 운영일지와 직접 적은 화면 관찰",
              "내가 내려받은 CSV의 경로·조건·행 수에 대한 관찰 기록",
              "내가 정한 분모·공지 대상·다음 행동과 이유"
            ],
            "outputs": [
              {
                "label": "내 운영일지 보완",
                "path": "08_실습산출물/04_운영일지_내결과.md"
              }
            ]
          }
        },
        {
          "id": "operations-exit-ai",
          "legacyIndex": 6,
          "title": "저장을 마쳤으면 AI 대화를 닫을게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI가 저장을 마쳤다고 답했고, 아직 실행 중인 작업은 없어요.",
          "body": "AI 대화 입력창에 아래 /exit를 넣어 주세요.",
          "why": "다음 단계에서는 그 단계의 자료로 새 대화를 시작해요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "AI 대화 탭이 PS 입력줄로 돌아오면 됐어요. 파일과 명령 실행 탭은 그대로 있어요.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다려 주세요. 처리 중인 작업을 임의로 종료하지 않아요."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태예요. 다시 실행할 필요 없이 다음 행동으로 이동해요."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "operations-read-result",
          "legacyIndex": 7,
          "title": "내 파일에 무엇이 남았는지 읽어볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보여요.",
          "body": "아래 한 줄을 실행해 주세요. 파일 이름 아래에 나오는 본문에서 내 판단과 이유, 아직 못 한 일이 남아 있는지 읽어볼게요.",
          "why": "AI의 저장 답변과 실제 파일 내용을 따로 확인하는 습관을 익혀요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result operations"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요]와 실제 본문이 나오면 파일을 읽은 거예요. 내용까지 완성됐다는 뜻은 아니니 내 판단이 맞게 남았는지 직접 읽어 주세요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있다는 오류가 나오나요?",
              "instruction": "새 AI 대화를 열고, 이번 단계의 개인 결과 경로에 실제로 저장해 달라고 요청해 주세요. 기존 내용이 있으면 그대로 보존하게 해요.",
              "target": "operations-start-ai"
            },
            {
              "symptom": "파일은 있는데 읽기 권한·DRM 오류가 나오나요?",
              "instruction": "VS Code에서 그 개인 파일을 한 번 열어 보세요. 같은 오류가 나면 오류 문구와 저장 위치만 메모하고 회사의 파일 접근 안내를 확인해요. 읽기 완료로 체크하지 않아요."
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/04_운영일지_내결과.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "operations-check-changes",
          "legacyIndex": 7,
          "title": "내가 바꾼 파일 이름을 확인해 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에서 개인 결과의 실제 본문을 읽었어요.",
          "body": "아래 한 줄을 실행하고 파일 이름을 읽어 주세요. 내 개인 파일과 원래 있던 변경을 구분해 볼게요.",
          "why": "잘못해서 원본을 바꾸지는 않았는지 확인하고, 전에 하던 작업도 그대로 지켜요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 파일 앞의 ??는 아직 Git이 추적하지 않는다는 뜻이에요. 새 파일은 git diff에 안 보여도 괜찮아요. 원래 있던 변경은 이번 작업과 구분하고 임의로 되돌리지 않아요.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분해 주세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인해요. reset·clean 같은 일괄 복구 명령은 실행하지 않아요."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있어요. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인해 주세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
        }
      ],
      "prompt": "HRDLecture 저장소의 단일 가상 과정 SYN_COURSE_AI_LEADER_2026_01에 대한 운영일지를 작성해 주세요.\n이제 8월 운영 종료 시점입니다. 아래 운영 파일을 직접 읽어 주세요.\n- 04_운영/01_전체리더_참석현황.csv의 초대·출결·수료 열\n- 04_운영/02_교육참석자_명부.csv\n- 04_운영/03_교육불참자_명부.csv\n- 04_운영/04_출결수료_기록.csv\n- 04_운영/05_차시별출결_기록.csv\n- 04_운영/09_질문과과제_운영기록.csv\n- 04_운영/06_안내와공지_문안.md\n- 08_실습산출물/03_기능수정_내기록.md\n04_운영/01 파일의 사후 퀴즈·추적 평가 열은 이 운영 판단에 사용하지 마세요.\n쓰기 허용 파일: 08_실습산출물/04_운영일지_내결과.md\n기존 결과가 있으면 먼저 읽고 내 관찰을 보존하며 보완해 주세요.\n\n원본을 집계하여 240=90+150, 초대 96=90+6, 참석 90=74+16, 불참 150=6+144를 확인해 주세요.\n참석은 attendance_hours>0, 수료는 총 12시간 중 9.6시간 이상입니다.\n집계마다 파일·사용 열을, 비율마다 분자·분모를 적으세요.\n전체 대비 참석 90/240, 초대자 중 참석 90/96, 참석자 중 수료 74/90을 구분해 주세요.\n차시별 출결 960행과 합산 시간·출결 판정의 관계도 확인 가능한 범위에서 설명해 주세요.\n\n운영일지에 인원·판정기준·분모, 명부 내보내기 조건과 실제 행 수,\n질문 ID·리더 ID·답변·다음 행동, 질문/미답변 전후 수를 기록할 칸을 만드세요.\n현재 화면에서 제가 관찰한 값은 뒤이어 보내겠습니다. 원본 CSV의 초기값을 새 관찰인 것처럼 쓰지 마세요.\n부분참석·미수료 16명과 초대 후 불참 6명에게 서로 다른 공지 초안을 적어 주세요.\n확정되지 않은 시간·담당·지원은 [확정 필요]로 남기고 발송 상태는 미발송 / 문안 작성만으로 적으세요.\n실제 수행·제안·미검증과 평가 단계로 넘길 질문을 구분해 주세요.\n위 쓰기 허용 파일에 초안을 실제로 저장하고, 추가로 필요한 제 화면 관찰 항목을 보여 주세요.\n원본 CSV·출결·점수는 수정하지 마세요. 메시지 발송, 외부 전송, Git 커밋은 수행하지 마세요.\n앞 단계 결과 08_실습산출물/03_기능수정_내기록.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단해 주세요. 오류와 앞 단계에서 해결할 일을 알려라.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요.",
      "output": {
        "path": "08_실습산출물/04_운영일지_내결과.md",
        "templatePath": "",
        "starter": "# 04 운영일지 내 결과\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료 성격: 전량 가상 / 한 기기 실습\n- 확인한 파일과 기록 시점: [ ]\n- 전체 / 초대 / 참석 / 불참: [ ]\n- 수료 / 부분참석 미수료: [ ]\n- 초대 후 불참 / 미초대: [ ]\n- 참석·수료 판단 기준: [ ]\n- 보고할 비율과 분자·분모: [ ]\n- 내보낸 명부 조건 / 자료 행 수: [ ]\n\n## 질문 응답\n\n- 질문 ID / 리더 ID: [ ]\n- 원문 요지 / 답변 / 다음 행동: [ ]\n- 전체 질문 수 전 → 후: [ ]\n- 미답변 수 전 → 후: [ ]\n- 실제 화면 관찰과 원본 CSV 시점의 구분: [ ]\n\n## 공지와 다음 판단\n\n- 공지 대상 / 해당 인원 / 요청 행동: [ ]\n- 공지 초안: [ ]\n- 확정할 사항: [ ]\n- 발송 상태: 미발송 / 문안 작성만\n- 실제 수행 / 제안 / 미검증: [ ]\n- 평가 단계로 넘길 질문: [ ]\n"
      },
      "checks": [
        {
          "id": "operations-counts",
          "label": "240·96·90·150·74·16·6·144명이 각각 누구인지, 참석·수료 기준은 무엇인지 설명할 수 있어요."
        },
        {
          "id": "operations-export",
          "label": "보고할 비율의 분모를 고르고, 실제 참석 CSV 90행을 확인했거나 미검증으로 남겼어요."
        },
        {
          "id": "operations-answer",
          "label": "질문 ID·리더 ID·내 답변과 미답변 3→2의 실제 관찰을 기록했어요."
        },
        {
          "id": "operations-save",
          "label": "대상별 공지·미발송 상태·다음 질문을 04_운영일지_내결과.md에 저장했어요."
        }
      ],
      "notes": [
        "초대 96명 중 참석 90명, 참석자 중 수료 74명입니다. 부분참석 16명은 참석 집단에, 초대 후 불참 6명은 불참 집단에 포함합니다.",
        "출결과 수료는 운영에서 확인할 숫자예요. 교육이 어떤 차이를 만들었는지는 다음 평가 단계에서 비교 조건을 함께 볼게요.",
        "화면에 답변을 저장해도 원본 CSV나 다른 사람의 화면이 바뀌지는 않아요. 공지는 이번 파일에 문안만 적고 발송하지 않아요."
      ],
      "milestones": [
        {
          "title": "보고할 숫자의 뜻을 읽어요",
          "description": "전체·초대자·참석자 중 누구를 기준으로 말하는지 구분해요.",
          "startAction": "operations-inspect"
        },
        {
          "title": "질문 한 건에 답해요",
          "description": "질문의 ID와 원문을 확인하고 다음 행동이 담긴 답변을 남겨요.",
          "startAction": "operations-open-personal"
        },
        {
          "title": "참석 명부를 실제로 받아요",
          "description": "내려받은 CSV가 어떤 조건의 몇 행인지 확인해요.",
          "startAction": "operations-roster-tab"
        },
        {
          "title": "내 관찰로 운영일지를 완성해요",
          "description": "실제로 해 본 일과 아직 확인하지 못한 일을 구분해요.",
          "startAction": "operations-start-ai"
        }
      ],
      "decisionQuestion": "누구를 기준으로 보고하고, 누구에게 어떤 다음 행동을 안내할까요?"
    },
    {
      "id": "evaluation",
      "number": "05",
      "title": "평가 · 수치와 한계 보고",
      "duration": "45분 · 결과표 10분 + 원문 8분 + 보고 15분 + 판단·확인 12분",
      "goal": "누구의 결과인지, 얼마나 달랐는지, 어디까지 말할 수 있는지를 읽고 내 보고 문장을 만들어볼게요.",
      "context": "이제 가상 사례의 11/2 추적 자료까지 모였어요. 참석 90명과 불참 150명에서 시작해, 비교할 수 있는 사람을 추린 결과를 읽을 거예요. 준비된 R 결과표를 사용하므로 R을 설치하거나 통계를 다시 계산하지 않아도 돼요.",
      "inputs": [
        {
          "label": "어떤 기준으로 분석했을까요?",
          "path": "05_평가/01_평가설계_명세.md",
          "description": "점수와 비교 대상, 매칭·DID·결측·불확실성을 다루는 기준을 읽어요. 다시 분석할 때도 바꾸지 않을 명세예요.",
          "role": "input"
        },
        {
          "label": "누가 참석했고 누가 불참했을까요?",
          "path": "04_운영/01_전체리더_참석현황.csv",
          "description": "참석 90명·불참 150명을 구분하는 기준과 사전 특성을 확인해요.",
          "role": "input"
        },
        {
          "label": "참석·불참 집단의 기초 숫자",
          "path": "05_평가/06_분석결과/10_참석불참_기술통계.csv",
          "description": "전체 인원과 점수가 있는 인원, 비율의 분모를 구분해 읽어요.",
          "role": "input"
        },
        {
          "label": "의견을 쓴 원문",
          "path": "05_평가/05_원자료/01_주관식의견.csv",
          "description": "의견 ID·폼 ID·리더 ID·시점으로 같은 원문을 찾아요.",
          "role": "input"
        },
        {
          "label": "선정된 의견 8건의 해석 예시",
          "path": "05_평가/06_분석결과/11_주관식_코딩예시.csv",
          "description": "모두 EDU 맥락이며 참석 관련 3건·불참 관련 5건이에요. 전체 빈도나 대표표본으로 읽지 않아요.",
          "role": "reference"
        },
        {
          "label": "비교할 사람을 어떻게 짝지었을까요?",
          "path": "05_평가/06_분석결과/08_매칭요약.csv",
          "description": "scope=global 행에서 고정 33쌍과 제외된 범위를 읽어요.",
          "role": "input"
        },
        {
          "label": "짝을 맞춘 직후에도 차이가 남았을까요?",
          "path": "05_평가/06_분석결과/03_공변량균형.csv",
          "description": "연속형 특성 7개의 SMD를 보고 두 집단에 남은 차이를 읽어요.",
          "role": "input"
        },
        {
          "label": "마지막 26쌍은 얼마나 비슷할까요?",
          "path": "05_평가/06_분석결과/09_최종표본균형.csv",
          "description": "점수가 빠진 쌍을 제외한 뒤, 최종표본에 남은 집단 차이를 봐요.",
          "role": "input"
        },
        {
          "label": "점수 변화의 차이와 다른 비교",
          "path": "05_평가/06_분석결과/05_DID결과.csv",
          "description": "primary_post2가 주 결과예요. 사전 비교와 같은 평가자로 읽은 결과는 따로 구분해요.",
          "role": "input"
        },
        {
          "label": "어떤 자료가 빠졌을까요?",
          "path": "05_평가/06_분석결과/07_결측탈락.csv",
          "description": "본인 점수와 짝의 점수, 같은 표본으로 비교할 때의 제한을 구분해요.",
          "role": "input"
        },
        {
          "label": "내 보고서에 담을 항목",
          "path": "05_평가/04_결과보고_작성양식.md",
          "description": "최종표본·점수 차이·해석의 한계·원문 근거·다음 조치를 적을 양식이에요.",
          "role": "template"
        },
        {
          "label": "결과를 함께 확인할 요약",
          "path": "05_평가/06_분석결과/00_결과요약.md",
          "description": "보고할 수치는 이 요약과 근거 CSV를 함께 읽어 확인해요.",
          "role": "reference"
        },
        {
          "label": "내 보고서를 만든 뒤 볼 예시",
          "path": "05_평가/06_분석결과/12_한장결과보고_예시답안.md",
          "description": "직접 쓴 문장의 단위·대상 범위·과장된 해석을 비교해 주세요.",
          "role": "answer"
        }
      ],
      "actions": [
        {
          "id": "evaluation-inspect",
          "legacyIndex": 0,
          "title": "분석 결과와 원문 연결을 읽어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "VS Code의 명령 실행 탭을 골랐어요. PS 입력줄의 현재 폴더가 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. 도우미가 지정된 자료를 읽고 끝나면, 나온 숫자와 문장을 함께 살펴볼게요.",
          "why": "긴 집계 명령을 직접 쓰는 대신, 실제 파일에서 읽은 근거를 보고 판단하는 데 집중해요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" inspect evaluation"
            }
          ],
          "expected": "실제 결과표의 행·열과 함께 33쌍 → 완전 26쌍·52명·19개 운영단위, 3.98점, 조건부 구간 1.94~6.02점이 나와요. 뒤에는 균형·결측·민감도와 의견 원문 대조가 이어집니다.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요]가 나와요.",
              "instruction": "마지막 오류에 적힌 파일을 확인해 주세요. 앞 단계 개인 결과가 없거나 비어 있으면 그 단계로 돌아가 먼저 저장해요. 원본 수치를 예상값에 맞춰 고치지 않아요."
            },
            {
              "symptom": "파일을 찾지 못하거나 명령을 알아듣지 못해요.",
              "instruction": "VS Code에서 HRDLecture 폴더를 열었는지, 명령 실행 탭의 입력줄이 PS인지 확인해 주세요. Python 오류이면 00 준비의 Python 버전 확인으로 돌아갑니다."
            }
          ],
          "group": "근거 확인",
          "outputExample": "고정 매칭 33쌍 → 완전 관측 26쌍·52명·19개 운영단위\ndid_points: 3.98점 | ci95_low~ci95_high: 1.94~6.02점",
          "terminal": "command"
        },
        {
          "id": "evaluation-read-primary",
          "legacyIndex": 0,
          "title": "먼저, 누구의 결과인지 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "inspect evaluation의 출력이 명령 실행 탭에 남아 있어요.",
          "body": "명령 실행 탭의 출력에서 “고정 매칭” 줄을 찾아 주세요. 33쌍 중 두 시점 점수가 모두 있는 26쌍을 마지막 비교에 썼는지 읽어볼게요.",
          "why": "처음 교육을 받은 인원과 실제 분석에 들어간 인원은 달라요.",
          "commands": [],
          "expected": "최종 비교는 26쌍·52명·19개 운영단위예요. 전체 240명이나 수료자 74명 전원의 결과라고 쓰면 안 돼요.",
          "recovery": [
            {
              "symptom": "출력에서 안내한 줄을 못 찾겠나요?",
              "instruction": "명령 실행 탭에서 출력 위쪽으로 천천히 올려 파일 이름과 제목을 찾아 주세요. 다른 명령의 결과를 보고 있었다면 자료 읽기부터 다시 확인해요.",
              "target": "evaluation-inspect"
            }
          ],
          "group": "결과 읽기",
          "terminal": "command",
          "scene": {
            "kind": "flow",
            "title": "마지막 비교에 남은 사람을 따라가요",
            "caption": "설명도 · 제공 결과표의 표본 구성.",
            "items": [
              {
                "label": "출발",
                "text": "참석 90명 · 불참 150명",
                "active": false
              },
              {
                "label": "짝을 맞춘 뒤",
                "text": "고정 매칭 33쌍",
                "active": false
              },
              {
                "label": "두 시점 점수가 모두 있는 짝",
                "text": "26쌍 · 52명 · 19개 운영단위",
                "active": true
              }
            ]
          }
        },
        {
          "id": "evaluation-read-difference",
          "legacyIndex": 0,
          "title": "다음은, 얼마나 달랐는지 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "누구의 결과인지 읽었어요. 같은 출력에서 mean_change와 did_points 줄을 찾아볼게요.",
          "body": "참석자 변화와 불참자 변화, 두 변화의 차이를 차례로 읽어 주세요. 숫자 뒤의 단위가 “점”인지도 함께 봐요.",
          "why": "교육 뒤 점수가 올랐다는 말과, 두 집단의 점수 변화가 얼마나 달랐다는 말은 달라요.",
          "commands": [],
          "expected": "참석자 변화 6.49점, 불참자 변화 2.51점, 변화 차이 3.98점입니다. 단위는 0~100점 척도의 점수 차이이며 조건부 95% 구간은 1.94~6.02점입니다.",
          "recovery": [
            {
              "symptom": "출력에서 안내한 줄을 못 찾겠나요?",
              "instruction": "명령 실행 탭에서 출력 위쪽으로 천천히 올려 파일 이름과 제목을 찾아 주세요. 다른 명령의 결과를 보고 있었다면 자료 읽기부터 다시 확인해요.",
              "target": "evaluation-inspect"
            }
          ],
          "group": "결과 읽기",
          "terminal": "command",
          "scene": {
            "kind": "comparison",
            "title": "두 집단의 변화량을 비교해요",
            "caption": "설명도 · 제공 CSV의 값을 소수 둘째 자리까지 표시. 단위는 0~100점 척도의 점수 차이.",
            "items": [
              {
                "label": "참석자 변화",
                "text": "약 6.49점",
                "active": false
              },
              {
                "label": "불참자 변화",
                "text": "약 2.51점",
                "active": false
              },
              {
                "label": "두 변화의 차이",
                "text": "3.98점",
                "active": true
              },
              {
                "label": "조건부 95% 구간",
                "text": "1.94~6.02점",
                "active": false
              }
            ]
          }
        },
        {
          "id": "evaluation-read-diagnostics",
          "legacyIndex": 1,
          "title": "짝을 맞춘 뒤에도 차이가 남았을까요?",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "누구의 결과인지와 점수 차이를 읽었어요.",
          "body": "매칭 직후와 최종 표본의 균형을 비교하고 잔여 차이가 큰 변수를 확인합니다.",
          "why": "교육 전부터 남아 있던 차이가 결과 해석에 영향을 줄 수 있어요.",
          "commands": [],
          "expected": "연속형 특성 7개 중 차이가 남은 항목(|SMD|>0.10)은 매칭 직후 1개, 최종표본에서는 5개예요. SMD는 두 집단에 얼마나 차이가 남았는지 보는 값이에요. 최종표본의 남은 차이를 보고서에 남겨 주세요.",
          "recovery": [
            {
              "symptom": "출력에서 안내한 줄을 못 찾겠나요?",
              "instruction": "명령 실행 탭에서 출력 위쪽으로 천천히 올려 파일 이름과 제목을 찾아 주세요. 다른 명령의 결과를 보고 있었다면 자료 읽기부터 다시 확인해요.",
              "target": "evaluation-inspect"
            }
          ],
          "group": "결과 읽기",
          "terminal": "command"
        },
        {
          "id": "evaluation-read-missing",
          "legacyIndex": 1,
          "title": "빠진 자료 때문에 누가 달라졌을까요?",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "고정 33쌍과 최종 26쌍의 차이를 다시 볼게요.",
          "body": "결측표에서 본인의 두 시점 점수가 있는 인원과, 짝의 점수까지 모두 있어 마지막 분석에 남은 인원을 구분해 읽어 주세요.",
          "why": "짝 중 한 사람의 점수가 빠져도 그 짝 전체가 마지막 비교에서 빠질 수 있어요.",
          "commands": [],
          "expected": "고정 33쌍 가운데 PRE3·POST2가 모두 있는 26쌍을 비교했어요. 개인의 관측 인원과 완전한 짝의 인원을 같은 수로 쓰지 않아요. 빠진 자료가 있다는 사실도 보고서에 남겨요.",
          "recovery": [
            {
              "symptom": "출력에서 안내한 줄을 못 찾겠나요?",
              "instruction": "명령 실행 탭에서 출력 위쪽으로 천천히 올려 파일 이름과 제목을 찾아 주세요. 다른 명령의 결과를 보고 있었다면 자료 읽기부터 다시 확인해요.",
              "target": "evaluation-inspect"
            }
          ],
          "group": "결과 읽기",
          "terminal": "command"
        },
        {
          "id": "evaluation-read-sensitivity",
          "legacyIndex": 1,
          "title": "다른 비교에서도 같은 해석이 가능한지 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "최종표본에서 남은 차이와 빠진 자료를 읽었어요.",
          "body": "“민감도 확인 근거”에서 두 사전 비교와 동일 22쌍의 평가자 비교를 찾아 주세요. 어떤 조건을 바꿔 본 결과인지 구분해 볼게요.",
          "why": "비교 조건을 바꿔 읽으면 한 가지 숫자로 놓칠 수 있는 부분이 보여요.",
          "commands": [],
          "expected": "두 사전 비교는 평행추세의 진단 자료입니다. 평가자 민감도는 동일한 22쌍, 주 비교는 26쌍을 사용하므로 각 표본과 해석 범위를 확인합니다.",
          "recovery": [
            {
              "symptom": "출력에서 안내한 줄을 못 찾겠나요?",
              "instruction": "명령 실행 탭에서 출력 위쪽으로 천천히 올려 파일 이름과 제목을 찾아 주세요. 다른 명령의 결과를 보고 있었다면 자료 읽기부터 다시 확인해요.",
              "target": "evaluation-inspect"
            }
          ],
          "group": "결과 읽기",
          "terminal": "command"
        },
        {
          "id": "evaluation-read-interval",
          "legacyIndex": 1,
          "title": "이 구간에 담긴 불확실성의 범위를 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "점수 차이 3.98점과 조건부 95% 구간 1.94~6.02점을 읽었어요.",
          "body": "“조건부”라는 말을 확인해 주세요. 이 구간은 추정한 성향점수·선택한 짝·점수가 모두 있는 표본을 고정한 상태에서 계산한 거예요.",
          "why": "구간이 있다는 사실만으로 자료를 고르고 짝을 만든 모든 과정의 불확실성이 해결되지는 않아요.",
          "commands": [],
          "expected": "운영단위 CR1·t(G−1)의 구간은 고정 매칭·완전관측 표본에 조건부입니다. PS 추정·매칭 선택의 불확실성과 선택편향을 추가 검토 과제로 기록합니다.",
          "recovery": [
            {
              "symptom": "출력에서 안내한 줄을 못 찾겠나요?",
              "instruction": "명령 실행 탭에서 출력 위쪽으로 천천히 올려 파일 이름과 제목을 찾아 주세요. 다른 명령의 결과를 보고 있었다면 자료 읽기부터 다시 확인해요.",
              "target": "evaluation-inspect"
            }
          ],
          "group": "결과 읽기",
          "terminal": "command"
        },
        {
          "id": "evaluation-read-comments",
          "legacyIndex": 1,
          "title": "두 의견의 원문과 실제 참석 여부를 읽어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "도우미 출력 아래쪽에 의견 ID와 원문 대조가 표시되어 있어요.",
          "body": "SYN_COMMENT_00138과 SYN_COMMENT_00014의 원문·리더 ID·시점·attended 값을 읽어 주세요. 코딩 예시의 해석이 원문을 넘어서는지 확인해요.",
          "why": "불참 리더에 관한 지원 요구와 실제 수강 피드백을 혼동하지 않아요.",
          "commands": [],
          "expected": "00138은 불참 리더의 지원 요구, 00014는 관찰 부족에 따른 판단 보류로 읽습니다. 선정 사례는 EDU 맥락의 8건으로 참석 관련 3건·불참 관련 5건입니다.",
          "recovery": [
            {
              "symptom": "출력에서 안내한 줄을 못 찾겠나요?",
              "instruction": "명령 실행 탭에서 출력 위쪽으로 천천히 올려 파일 이름과 제목을 찾아 주세요. 다른 명령의 결과를 보고 있었다면 자료 읽기부터 다시 확인해요.",
              "target": "evaluation-inspect"
            }
          ],
          "group": "결과 읽기",
          "terminal": "command",
          "scene": {
            "kind": "comparison",
            "title": "지원 요구와 관찰 부족을 구분해요",
            "caption": "설명도 · 주관식 원문의 맥락을 읽는 방법.",
            "items": [
              {
                "label": "SYN_COMMENT_00138",
                "text": "불참 리더에 관한 지원 요구예요. 수강 피드백으로 바꾸지 않아요.",
                "active": false
              },
              {
                "label": "SYN_COMMENT_00014",
                "text": "관찰할 기회가 부족하다는 뜻을 부정평가로 바꾸지 않아요.",
                "active": true
              },
              {
                "label": "선정 의견 8건",
                "text": "선정된 8건의 학습 사례입니다.",
                "active": false
              }
            ]
          }
        },
        {
          "id": "evaluation-start-ai",
          "legacyIndex": 2,
          "title": "이번 단계의 새 AI 대화를 열어볼게요",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "VS Code의 AI 대화 탭을 골랐어요. 아직 PS 입력줄이고 현재 폴더는 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. Codex 입력창이 나오면 다음 행동의 한국어 요청을 보낼 수 있어요.",
          "why": "이번 단계에서 읽을 자료와 저장할 파일을 새 대화에 정확히 알려줄 거예요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 입력창이 보이면 됐어요. 명령 실행 탭은 그대로 두고, 한국어 요청은 이 AI 대화에 넣어요.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력해 주세요. PS가 다시 보이면 위 시작 명령을 실행해요."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인해 주세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단해요."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "evaluation-draft",
          "legacyIndex": 3,
          "title": "준비된 분석 결과로 평가보고 초안을 요청해 볼게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 입력창이 보여요.",
          "body": "아래 요청을 읽고 AI 대화에 보내 주세요. AI가 읽을 자료와 저장할 파일을 함께 알려주는 요청이에요. 저장이 끝났다고 답하면 실제 파일도 열어볼게요.",
          "why": "대화에 초안이 나온 것만으로 끝내지 않고, 내 PC에서 다시 읽을 수 있는 파일로 남겨요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소의 준비된 R 분석 결과와 주관식 원문으로 한 장 평가보고를 작성해 주세요.\n기준 명세: 05_평가/01_평가설계_명세.md\n정량 입력은 다음 파일을 직접 읽어 주세요.\n- 04_운영/01_전체리더_참석현황.csv\n- 05_평가/06_분석결과/10_참석불참_기술통계.csv\n- 05_평가/06_분석결과/08_매칭요약.csv\n- 05_평가/06_분석결과/03_공변량균형.csv\n- 05_평가/06_분석결과/09_최종표본균형.csv\n- 05_평가/06_분석결과/05_DID결과.csv\n- 05_평가/06_분석결과/07_결측탈락.csv\n- 05_평가/06_분석결과/00_결과요약.md\n주관식 입력:\n- 05_평가/06_분석결과/11_주관식_코딩예시.csv\n- 05_평가/05_원자료/01_주관식의견.csv\n작성 구조: 05_평가/04_결과보고_작성양식.md\n운영에서 넘긴 질문: 08_실습산출물/04_운영일지_내결과.md\n쓰기 허용 파일: 08_실습산출물/05_평가보고_내결과.md\n원본과 분석결과는 읽기만 해 주세요. R 실행·통계 재계산·패키지 설치·모형 조정은 하지 말아 주세요.\n기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완해 주세요.\n\n첫 문장에 전량 가상 사례이며 실제 기업의 교육효과가 아님을 밝혀라.\n수료 74명만이 아니라 실제 참석 90명과 불참 150명에서 시작하는 비교예요.\n매칭요약 scope=global과 DID comparison_id=primary_post2를 직접 읽어\n고정 매칭쌍·완전쌍·분석 리더·운영단위 수를 제시해 주세요.\nmean_change_attendee, mean_change_nonattendee, did_points, ci95_low, ci95_high를\n파일·행 조건·열과 함께 쓰고 0~100 척도의 점수 차이를 백분율로 바꾸지 마라.\n연속형 7변수의 매칭 직후와 최종표본 균형을 대조해 남은 차이를 적어 주세요.\n결측으로 제외된 쌍, 두 사전 비교, 동일 22쌍의 동일평가자/전체평가자 민감도를 구분해 주세요.\n조건부 구간은 운영단위 CR1·t(G-1)이며 추정 PS·고정 매칭·완전관측 표본에 조건부예요.\nPS 추정과 매칭 선택의 모든 불확실성을 반영하지 않는다고 밝혀라.\n사전 비교의 비유의성은 평행추세의 증명이 아니며 전체 240명의 확정적 인과효과로 일반화하지 말아 주세요.\n\n주관식 SYN_COMMENT_00138과 SYN_COMMENT_00014를 원문과 대조해 주세요.\ncomment_id·form_id·leader_id·wave_id·실제 참석 여부를 보존해 주세요.\n00138의 지원 요구를 교육 참석자의 수강 피드백으로 바꾸지 마라.\n00014의 관찰 부족을 부정평가나 무효과로 단정하지 말아 주세요.\n선정 8건은 모두 EDU 맥락·참석 관련 3건/불참 관련 5건이며 전수 빈도·대표표본이 아닙니다.\n짧은 원문 근거, 구체적인 지원 제안 1개, 추가 확인자료 1개를 연결해 주세요.\n확인하지 못한 값은 확인 필요로 남겨 주세요.\n위 쓰기 허용 파일에 보고 초안을 실제로 저장하고 검토할 해석 1개를 보여 주세요.\n내가 뒤이어 보내는 판단을 같은 파일에 반영해 주세요. Git 커밋과 외부 전송은 수행하지 말아 주세요.\n앞 단계 결과 08_실습산출물/04_운영일지_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단해 주세요. 오류와 앞 단계에서 해결할 일을 알려라.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "AI가 지정된 개인 결과에 저장했다고 알려주면 다음으로 가요. 읽지 못한 자료나 저장 오류가 있다면 그 내용을 먼저 확인해 주세요.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청해 주세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않아요."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인해 주세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "evaluation-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai",
          "requestSummary": {
            "inputs": [
              "내 운영일지와 평가설계 명세",
              "제공된 기술통계·매칭·균형·DID·결측 결과와 요약",
              "선정 의견과 원문, 참석 여부 대조: R 재실행은 하지 않아요"
            ],
            "outputs": [
              {
                "label": "내 평가보고",
                "path": "08_실습산출물/05_평가보고_내결과.md"
              }
            ]
          }
        },
        {
          "id": "evaluation-review-claim",
          "legacyIndex": 4,
          "title": "내 보고서에서 과장된 해석을 찾는다",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code 편집기가 보여요. AI가 개인 결과 파일을 저장한 뒤예요.",
          "body": "Ctrl+P를 누르고 08_실습산출물/05_평가보고_내결과.md를 입력한 다음 Enter로 열어 주세요. 3.98의 단위, 최종 26쌍의 범위, 조건부 구간의 한계를 읽어 주세요. “교육효과가 입증됐다”처럼 원본이 뒷받침하지 않는 문장 한 가지를 고릅니다.",
          "why": "AI가 실제로 저장한 문장을 사람이 읽고 다음 판단을 고릅니다.",
          "commands": [],
          "expected": "고칠 문장 또는 유지할 표현과 그 이유가 정해집니다. 보고서에는 원문 ID와 실제 참석 여부도 남아 있어야 해요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있어요.",
              "instruction": "AI 대화에서 지정한 개인 경로에 저장했는지 확인해 주세요. 초안 저장 행동으로 돌아가 실제 파일을 먼저 만듭니다.",
              "target": "evaluation-draft"
            }
          ],
          "group": "사람의 검토"
        },
        {
          "id": "evaluation-revise-interpretation",
          "legacyIndex": 4,
          "title": "보고 문장에 대한 내 판단을 적어볼게요",
          "location": "이 웹 가이드의 판단 입력칸 → 작성 후 VS Code의 AI 대화 탭",
          "surface": "codex",
          "before": "내 보고서에서 검토할 문장을 골랐어요. 이제 이 가이드에 근거와 내 판단을 적어볼게요.",
          "body": "먼저 아래에서 채택·보류·수정 중 하나를 골라 주세요. 직접 읽은 근거와 이유를 내 말로 적으면 AI에게 보낼 요청이 만들어져요. 내용을 읽은 뒤 AI 대화 탭에 보내 주세요.",
          "why": "결정과 이유는 내가 남기고, AI에게는 그 판단이 근거에 맞는지 확인하고 문장을 정리하게 할 거예요.",
          "commands": [
            {
              "label": "내 판단을 담아 AI 대화에 보낼 요청",
              "language": "text",
              "code": "방금 만든 초안을 제 판단으로 함께 검토해 주세요.\n내 결정: {{decision}}\n직접 확인한 근거: {{evidence}}\n내가 이렇게 결정한 이유: {{reason}}\n추가로 남길 내용: {{question}}\n\n내 근거를 원본 결과표와 의견에 대조해 주세요. 주 결과는 고정 33쌍 중 PRE3·POST2가 완전한 26쌍·52명·19단위의 비교예요. 3.98은 0~100 척도의 점수 차이이며 백분율이 아니에요. 전체 240명의 확정적 인과효과나 평행추세의 증명으로 쓰지 말아 주세요. 조건부 95% 구간에는 PS 추정·매칭 선택의 모든 불확실성이 포함되지 않는다는 한계를 유지해 주세요. 선정 의견 8건의 전체 빈도·대표성을 주장하지 말고, 불참 리더의 지원 요구를 수강 피드백으로 바꾸지 말아 주세요.\n내 결정을 임의로 대신 정하지 말고, 근거와 맞지 않는 부분이 있다면 이유를 설명해 주세요.\n수정 전·후 또는 유지한 문장과 이유를 08_실습산출물/05_평가보고_내결과.md에 실제로 저장해 주세요.\n기존의 내 판단과 수행 기록은 보존하고, 입력하지 않은 관찰은 만들지 말아 주세요.\n이번 개인 결과 외의 파일은 수정하지 말아 주세요. Git 커밋·외부 전송·메시지 발송은 하지 말아 주세요.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "내가 입력한 결정·근거·이유와 AI의 대조 결과가 같은 개인 파일에 남아야 해요. AI가 다르게 판단했다면 이유를 읽고 채택 여부를 다시 정해 주세요.",
          "recovery": [
            {
              "symptom": "근거 칸에 무엇을 적을지 막히나요?",
              "instruction": "바로 앞에서 읽은 개인 파일이나 결과표로 돌아가, 내 결정과 관련된 문장 한 줄 또는 숫자 한 칸을 골라 주세요. 아직 확인하지 못한 것은 그렇게 적어도 괜찮아요.",
              "target": "evaluation-review-claim"
            },
            {
              "symptom": "AI가 내 판단을 바꾸어서 저장했나요?",
              "instruction": "같은 AI 대화에서 내 결정과 다른 부분 한 곳을 짚고, 바꾼 근거를 설명해 달라고 요청해 주세요. 설명을 읽은 뒤 내가 유지할 문장을 정해요."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai",
          "reflection": {
            "question": "내가 고른 보고 문장을 채택할까요, 보류할까요, 수정할까요?",
            "evidenceLabel": "직접 확인한 결과나 원문",
            "evidencePlaceholder": "결과표의 파일·행·열과 값, 또는 의견 ID와 짧은 원문을 적어 주세요.",
            "reasonLabel": "그 근거로 이렇게 판단한 이유",
            "reasonPlaceholder": "누구에 관한 결과인지, 점수 단위가 맞는지, 어디까지 말할 수 있는지 적어 주세요.",
            "questionLabel": "다음 판단에 필요한 자료",
            "questionPlaceholder": "더 확인할 자료나 지원 제안의 조건을 적어 주세요."
          },
          "requestSummary": {
            "inputs": [
              "내 평가보고의 검토할 문장",
              "지정된 결과표의 행·열 또는 의견 ID와 원문 근거",
              "내가 적은 결정·이유·더 확인할 자료"
            ],
            "outputs": [
              {
                "label": "내 평가보고 보완",
                "path": "08_실습산출물/05_평가보고_내결과.md"
              }
            ]
          }
        },
        {
          "id": "evaluation-exit-ai",
          "legacyIndex": 5,
          "title": "저장을 마쳤으면 AI 대화를 닫을게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI가 저장을 마쳤다고 답했고, 아직 실행 중인 작업은 없어요.",
          "body": "AI 대화 입력창에 아래 /exit를 넣어 주세요.",
          "why": "다음 단계에서는 그 단계의 자료로 새 대화를 시작해요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "AI 대화 탭이 PS 입력줄로 돌아오면 됐어요. 파일과 명령 실행 탭은 그대로 있어요.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다려 주세요. 처리 중인 작업을 임의로 종료하지 않아요."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태예요. 다시 실행할 필요 없이 다음 행동으로 이동해요."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "evaluation-read-result",
          "legacyIndex": 6,
          "title": "내 파일에 무엇이 남았는지 읽어볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보여요.",
          "body": "아래 한 줄을 실행해 주세요. 파일 이름 아래에 나오는 본문에서 내 판단과 이유, 아직 못 한 일이 남아 있는지 읽어볼게요.",
          "why": "AI의 저장 답변과 실제 파일 내용을 따로 확인하는 습관을 익혀요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result evaluation"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요]와 실제 본문이 나오면 파일을 읽은 거예요. 내용까지 완성됐다는 뜻은 아니니 내 판단이 맞게 남았는지 직접 읽어 주세요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있다는 오류가 나오나요?",
              "instruction": "새 AI 대화를 열고, 이번 단계의 개인 결과 경로에 실제로 저장해 달라고 요청해 주세요. 기존 내용이 있으면 그대로 보존하게 해요.",
              "target": "evaluation-start-ai"
            },
            {
              "symptom": "파일은 있는데 읽기 권한·DRM 오류가 나오나요?",
              "instruction": "VS Code에서 그 개인 파일을 한 번 열어 보세요. 같은 오류가 나면 오류 문구와 저장 위치만 메모하고 회사의 파일 접근 안내를 확인해요. 읽기 완료로 체크하지 않아요."
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/05_평가보고_내결과.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "evaluation-check-changes",
          "legacyIndex": 6,
          "title": "내가 바꾼 파일 이름을 확인해 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에서 개인 결과의 실제 본문을 읽었어요.",
          "body": "아래 한 줄을 실행하고 파일 이름을 읽어 주세요. 내 개인 파일과 원래 있던 변경을 구분해 볼게요.",
          "why": "잘못해서 원본을 바꾸지는 않았는지 확인하고, 전에 하던 작업도 그대로 지켜요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 파일 앞의 ??는 아직 Git이 추적하지 않는다는 뜻이에요. 새 파일은 git diff에 안 보여도 괜찮아요. 원래 있던 변경은 이번 작업과 구분하고 임의로 되돌리지 않아요.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분해 주세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인해요. reset·clean 같은 일괄 복구 명령은 실행하지 않아요."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있어요. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인해 주세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
        },
        {
          "id": "evaluation-read-proposal",
          "legacyIndex": 6,
          "title": "지원 제안과 추가 확인자료를 짝지어 읽어 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "내 평가보고 08_실습산출물/05_평가보고_내결과.md가 열려 있어요.",
          "body": "보고서의 지원 제안 한 가지가 어떤 정량 결과·의견 원문에 근거하고 어떤 추가 자료가 필요한지 읽어 주세요. 연결이 없으면 한 줄 보완해 Ctrl+S로 저장해요.",
          "why": "수치를 요약하는 데서 끝내지 않고 다음 의사결정과 확인 조건으로 연결해요.",
          "commands": [],
          "expected": "구체적인 지원 제안과 추가 확인자료가 함께 남고, 가상 사례의 수치를 실제 기업의 확정적 효과로 옮기지 않아요.",
          "recovery": [
            {
              "symptom": "찾으려는 파일이 검색 결과에 없나요?",
              "instruction": "VS Code 왼쪽 탐색기에서 HRDLecture가 열린 상태인지 확인해 주세요. 개인 결과가 아직 없다면 AI에게 저장을 요청한 행동으로 돌아가요.",
              "target": "evaluation-draft"
            }
          ],
          "group": "다음 단계 인계"
        }
      ],
      "prompt": "HRDLecture 저장소의 준비된 R 분석 결과와 주관식 원문으로 한 장 평가보고를 작성해 주세요.\n기준 명세: 05_평가/01_평가설계_명세.md\n정량 입력은 다음 파일을 직접 읽어 주세요.\n- 04_운영/01_전체리더_참석현황.csv\n- 05_평가/06_분석결과/10_참석불참_기술통계.csv\n- 05_평가/06_분석결과/08_매칭요약.csv\n- 05_평가/06_분석결과/03_공변량균형.csv\n- 05_평가/06_분석결과/09_최종표본균형.csv\n- 05_평가/06_분석결과/05_DID결과.csv\n- 05_평가/06_분석결과/07_결측탈락.csv\n- 05_평가/06_분석결과/00_결과요약.md\n주관식 입력:\n- 05_평가/06_분석결과/11_주관식_코딩예시.csv\n- 05_평가/05_원자료/01_주관식의견.csv\n작성 구조: 05_평가/04_결과보고_작성양식.md\n운영에서 넘긴 질문: 08_실습산출물/04_운영일지_내결과.md\n쓰기 허용 파일: 08_실습산출물/05_평가보고_내결과.md\n원본과 분석결과는 읽기만 해 주세요. R 실행·통계 재계산·패키지 설치·모형 조정은 하지 말아 주세요.\n기존 결과가 있으면 먼저 읽고 내 판단을 보존하며 보완해 주세요.\n\n첫 문장에 전량 가상 사례이며 실제 기업의 교육효과가 아님을 밝혀라.\n수료 74명만이 아니라 실제 참석 90명과 불참 150명에서 시작하는 비교예요.\n매칭요약 scope=global과 DID comparison_id=primary_post2를 직접 읽어\n고정 매칭쌍·완전쌍·분석 리더·운영단위 수를 제시해 주세요.\nmean_change_attendee, mean_change_nonattendee, did_points, ci95_low, ci95_high를\n파일·행 조건·열과 함께 쓰고 0~100 척도의 점수 차이를 백분율로 바꾸지 마라.\n연속형 7변수의 매칭 직후와 최종표본 균형을 대조해 남은 차이를 적어 주세요.\n결측으로 제외된 쌍, 두 사전 비교, 동일 22쌍의 동일평가자/전체평가자 민감도를 구분해 주세요.\n조건부 구간은 운영단위 CR1·t(G-1)이며 추정 PS·고정 매칭·완전관측 표본에 조건부예요.\nPS 추정과 매칭 선택의 모든 불확실성을 반영하지 않는다고 밝혀라.\n사전 비교의 비유의성은 평행추세의 증명이 아니며 전체 240명의 확정적 인과효과로 일반화하지 말아 주세요.\n\n주관식 SYN_COMMENT_00138과 SYN_COMMENT_00014를 원문과 대조해 주세요.\ncomment_id·form_id·leader_id·wave_id·실제 참석 여부를 보존해 주세요.\n00138의 지원 요구를 교육 참석자의 수강 피드백으로 바꾸지 마라.\n00014의 관찰 부족을 부정평가나 무효과로 단정하지 말아 주세요.\n선정 8건은 모두 EDU 맥락·참석 관련 3건/불참 관련 5건이며 전수 빈도·대표표본이 아닙니다.\n짧은 원문 근거, 구체적인 지원 제안 1개, 추가 확인자료 1개를 연결해 주세요.\n확인하지 못한 값은 확인 필요로 남겨 주세요.\n위 쓰기 허용 파일에 보고 초안을 실제로 저장하고 검토할 해석 1개를 보여 주세요.\n내가 뒤이어 보내는 판단을 같은 파일에 반영해 주세요. Git 커밋과 외부 전송은 수행하지 말아 주세요.\n앞 단계 결과 08_실습산출물/04_운영일지_내결과.md가 없거나 비어 있거나 읽기 오류가 나면 이 단계 초안을 만들지 말고 중단해 주세요. 오류와 앞 단계에서 해결할 일을 알려라.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요.",
      "output": {
        "path": "08_실습산출물/05_평가보고_내결과.md",
        "templatePath": "05_평가/04_결과보고_작성양식.md",
        "starter": "# 05 평가보고 내 결과\n\n- 과정 ID: SYN_COURSE_AI_LEADER_2026_01\n- 자료: 교육용 가상 자료\n- 평가 질문: 실제 참석 리더와 비교 가능한 불참 리더의 점수 변화는 얼마나 다른가?\n- 전체 / 참석 / 불참 / 수료의 관계: [ ]\n- 고정 매칭쌍 / 주 비교 완전쌍 / 분석 리더 수 / 운영단위 수: [ ]\n\n## 주 결과와 근거\n\n| 항목 | 확인한 값 | 파일·행 조건·열 |\n|---|---|---|\n| 참석자의 PRE3→POST2 변화 | [ ]점 | [ ] |\n| 불참자의 PRE3→POST2 변화 | [ ]점 | [ ] |\n| 두 변화의 차이 | [ ]점 | [ ] |\n| 조건부 95% 구간 | [ ]~[ ]점 | [ ] |\n| 매칭 후 잔여 불균형 | [ ] | [ ] |\n| 완전표본 균형·결측 | [ ] | [ ] |\n| 사전 변화·같은 표본 평가자 민감도 | [ ] | [ ] |\n\n## 주관식 원문과 지원 요구\n\n- comment_id / form_id / leader_id / wave_id / 참석 여부: [ ]\n- 짧은 원문 근거와 해석: [ ]\n- 반례·혼합 의견 또는 관찰 부족의 해석: [ ]\n- 선정된 8개 예시의 범위와 대표성 한계: [ ]\n\n## 판단과 다음 조치\n\n- 근거에 맞춘 보고 문장: [ ]\n- 잔여 불균형·결측·실제 참석 선택의 한계: [ ]\n- 조건부 구간에 포함되지 않는 불확실성: [ ]\n- 구체적인 업무 지원 1개 / 추가 확인할 자료 1개: [ ]\n- Codex 초안에서 고친 문장 / 수정 이유: [ ]\n"
      },
      "checks": [
        {
          "id": "evaluation-sample",
          "label": "참석 90명·불참 150명에서 33쌍, 최종 26쌍·52명·19단위로 이어지는 범위를 읽었어요."
        },
        {
          "id": "evaluation-points",
          "label": "3.98점과 조건부 95% 구간 1.94~6.02점의 파일·행·열과 단위를 확인했어요."
        },
        {
          "id": "evaluation-diagnostics",
          "label": "남은 집단 차이·빠진 자료·사전 비교·평가자·조건부 구간의 한계를 적었어요."
        },
        {
          "id": "evaluation-qualitative",
          "label": "의견 두 건의 ID·시점·참석 여부를 읽고, 선정 8건을 전체 의견으로 해석하지 않았어요."
        },
        {
          "id": "evaluation-save",
          "label": "내가 판단한 보고 문장과 지원 제안·추가 확인자료를 05_평가보고_내결과.md에 저장했어요."
        }
      ],
      "notes": [
        "이번 45분은 준비된 R 결과를 읽고 보고 문장을 만드는 시간이에요. 기본 실습에서 R을 설치하거나 통계를 다시 돌리지 않아요.",
        "수치의 기준은 CSV예요. 화면에서는 소수 둘째 자리까지 읽지만, 원본 값은 바꾸지 않아요. 매칭 직후와 빠진 자료를 제외한 뒤의 집단 차이는 따로 봐 주세요.",
        "리더 240명, 리더별 5시점의 1,200행, 평가자 폼 10,800개는 세는 단위가 달라요. 비어 있는 점수는 0점으로 채우지 않아요.",
        "R로 다시 계산해 보고 싶다면 수업 밖 선택 절차를 이용해 주세요. 이 단계는 결과표를 읽는 경로만으로 마칠 수 있어요."
      ],
      "milestones": [
        {
          "title": "누구의 결과인지 읽어요",
          "description": "전체 인원과 마지막 분석에 포함된 사람을 구분해요.",
          "startAction": "evaluation-inspect"
        },
        {
          "title": "얼마나 달랐는지 읽어요",
          "description": "점수 변화의 차이와 구간을 단위까지 확인해요.",
          "startAction": "evaluation-read-difference"
        },
        {
          "title": "어디까지 말할 수 있는지 봐요",
          "description": "남은 차이와 빠진 자료, 의견 원문을 함께 읽어요.",
          "startAction": "evaluation-read-diagnostics"
        },
        {
          "title": "보고 문장을 내 판단으로 다듬어요",
          "description": "근거를 넘어선 해석을 고치고 다음 지원을 제안해요.",
          "startAction": "evaluation-start-ai"
        }
      ],
      "decisionQuestion": "이 결과는 누구에 관한 것이고, 어디까지 말할 수 있을까요?"
    },
    {
      "id": "finish",
      "number": "06",
      "title": "정리 · 현업 적용계획",
      "duration": "15분 · 결과 연결 5분 + 적용계획 7분 + 최종 확인 3분",
      "goal": "다섯 결과를 돌아보고, 내 업무에서 AI와 함께 해 볼 첫 행동 하나를 정해볼게요.",
      "context": "각 단계에서 AI가 정리한 것과 내가 결정한 것을 돌아볼게요. 이제 내 HRD 업무 하나를 골라 적용계획을 적어요. 가상 리더 240명의 결과를 우리 조직에서 실제 일어난 일처럼 옮기지는 않아요.",
      "inputs": [
        {
          "label": "필요하면 다시 볼 요구분석 예시",
          "path": "01_요구분석/06_요구분석_예시답안.md",
          "description": "내 결과를 만든 뒤 근거·가정·추가 질문의 구분을 비교할 때 봐 주세요.",
          "role": "reference"
        },
        {
          "label": "필요하면 다시 볼 기획안 예시",
          "path": "02_설계/07_한장기획안_예시답안.md",
          "description": "요구에서 목표·평가·개발로 어떻게 이어지는지 비교해요.",
          "role": "reference"
        },
        {
          "label": "개발에서 확인한 범위를 돌아볼 때",
          "path": "03_개발/05_기능확인_체크리스트.md",
          "description": "자동 코드 검사와 직접 브라우저에서 본 것을 구분해요.",
          "role": "reference"
        },
        {
          "label": "운영에서 수행한 범위를 돌아볼 때",
          "path": "04_운영/10_운영점검표.md",
          "description": "실제로 한 일·문안만 쓴 일·아직 확인하지 못한 일을 구분해요.",
          "role": "reference"
        },
        {
          "label": "필요하면 다시 볼 평가보고 예시",
          "path": "05_평가/06_분석결과/12_한장결과보고_예시답안.md",
          "description": "최종표본·수치·한계가 다음 조치와 어떻게 연결되는지 비교해요.",
          "role": "reference"
        }
      ],
      "actions": [
        {
          "id": "finish-inspect",
          "legacyIndex": 0,
          "title": "내 결과 다섯 파일을 읽어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "VS Code의 명령 실행 탭을 골랐어요. PS 입력줄의 현재 폴더가 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. 도우미가 지정된 자료를 읽고 끝나면, 나온 숫자와 문장을 함께 살펴볼게요.",
          "why": "긴 집계 명령을 직접 쓰는 대신, 실제 파일에서 읽은 근거를 보고 판단하는 데 집중해요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" inspect finish"
            }
          ],
          "expected": "01부터 05까지 파일 이름과 실제 본문이 순서대로 나와요. 읽기 성공은 학습 완료 판정이 아니므로 내 판단과 미검증 기록을 직접 읽어요.",
          "recovery": [
            {
              "symptom": "[중단 · 확인 필요]가 나와요.",
              "instruction": "마지막 오류에 적힌 파일을 확인해 주세요. 앞 단계 개인 결과가 없거나 비어 있으면 그 단계로 돌아가 먼저 저장해요. 원본 수치를 예상값에 맞춰 고치지 않아요."
            },
            {
              "symptom": "파일을 찾지 못하거나 명령을 알아듣지 못해요.",
              "instruction": "VS Code에서 HRDLecture 폴더를 열었는지, 명령 실행 탭의 입력줄이 PS인지 확인해 주세요. Python 오류이면 00 준비의 Python 버전 확인으로 돌아갑니다."
            }
          ],
          "group": "근거 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/01_요구분석_내결과.md\n(이 아래에 내 파일의 실제 본문이 표시됩니다.)",
          "terminal": "command"
        },
        {
          "id": "finish-read-completion-scope",
          "legacyIndex": 0,
          "title": "구현·예시검토·미검증 범위를 읽어 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "내 결과 다섯 파일의 본문을 확인한 상태예요.",
          "body": "03_기능수정_내기록.md와 04_운영일지_내결과.md의 실제 수행 범위를 읽어 주세요. 직접 구현, 예시검토, 자동 검사, 브라우저 관찰이 구분되어 있는지 확인해요.",
          "why": "파일이 존재하는 것과 모든 행동을 완료한 것을 구분해요.",
          "commands": [],
          "expected": "미완료 항목과 이어서 할 일을 말할 수 있어요. 파일이 없으면 그 단계로 돌아가 저장하고, 예시검토를 내 구현 완료로 바꾸지 않아요.",
          "recovery": [
            {
              "symptom": "출력에서 안내한 줄을 못 찾겠나요?",
              "instruction": "명령 실행 탭에서 출력 위쪽으로 천천히 올려 파일 이름과 제목을 찾아 주세요. 다른 명령의 결과를 보고 있었다면 자료 읽기부터 다시 확인해요.",
              "target": "finish-inspect"
            }
          ],
          "group": "전체 결과 점검",
          "terminal": "command"
        },
        {
          "id": "finish-start-ai",
          "legacyIndex": 1,
          "title": "이번 단계의 새 AI 대화를 열어볼게요",
          "location": "VS Code → AI 대화 터미널 → PowerShell",
          "surface": "powershell",
          "before": "VS Code의 AI 대화 탭을 골랐어요. 아직 PS 입력줄이고 현재 폴더는 HRDLecture예요.",
          "body": "아래 한 줄을 실행해 주세요. Codex 입력창이 나오면 다음 행동의 한국어 요청을 보낼 수 있어요.",
          "why": "이번 단계에서 읽을 자료와 저장할 파일을 새 대화에 정확히 알려줄 거예요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · PowerShell",
              "language": "powershell",
              "code": "codex.cmd --sandbox workspace-write --ask-for-approval on-request"
            }
          ],
          "expected": "Codex의 입력창이 보이면 됐어요. 명령 실행 탭은 그대로 두고, 한국어 요청은 이 AI 대화에 넣어요.",
          "recovery": [
            {
              "symptom": "아직 앞 단계의 Codex 대화가 보여요.",
              "instruction": "진행 중인 저장이 끝난 뒤 이 AI 대화 입력창에서만 /exit를 입력해 주세요. PS가 다시 보이면 위 시작 명령을 실행해요."
            },
            {
              "symptom": "로그인 또는 권한 안내가 나와요.",
              "instruction": "00 준비에서 로그인 상태를 확인해 주세요. 표시되는 로그인·회사 SSO·권한 화면은 환경마다 다릅니다. 파일 수정 요청은 이번 개인 결과 경로에 해당하는지 읽고 판단해요."
            }
          ],
          "group": "AI 초안",
          "terminal": "ai"
        },
        {
          "id": "finish-draft",
          "legacyIndex": 2,
          "title": "다섯 결과를 연결해 적용계획 초안을 요청해 볼게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "이번 단계의 새 Codex 입력창이 보여요.",
          "body": "아래 요청을 읽고 AI 대화에 보내 주세요. AI가 읽을 자료와 저장할 파일을 함께 알려주는 요청이에요. 저장이 끝났다고 답하면 실제 파일도 열어볼게요.",
          "why": "대화에 초안이 나온 것만으로 끝내지 않고, 내 PC에서 다시 읽을 수 있는 파일로 남겨요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "HRDLecture 저장소에서 내가 작성한 결과 5개를 순서대로 검토해 주세요.\n- 08_실습산출물/01_요구분석_내결과.md\n- 08_실습산출물/02_과정기획_내결과.md\n- 08_실습산출물/03_기능수정_내기록.md\n- 08_실습산출물/04_운영일지_내결과.md\n- 08_실습산출물/05_평가보고_내결과.md\n쓰기 허용 파일: 08_실습산출물/06_적용계획_내결과.md\n기존 적용계획이 있으면 먼저 읽고 내 판단을 보존하며 보완해 주세요.\n없는 결과를 만들어 완료로 표시하지 말고 파일별 존재·직접실행·예시검토·미검증을 구분해 주세요.\n이전 결과 파일은 수정하지 말아 주세요.\n\n요구분석의 요청 근거가 설계의 행동목표·과제·평가로 이어지는지,\n개발 완료기준이 실제 운영 관찰과 연결되는지,\n평가보고가 최종표본·점수단위·조건부구간·진단·원문 근거를 지키는지 확인해 주세요.\n가상 과정 ID SYN_COURSE_AI_LEADER_2026_01의 리더 240명·12시간과\n실제 특강 학습자 6명·180분을 구분해 주세요.\n가상 교육의 비교 표본과 해석 조건을 유지해 주세요.\n\n내 업무 적용계획에는 아래 항목을 넣어라.\n업무·문제 / 필요한 입력과 사용 허용 범위 / Codex CLI에 맡길 일 /\n사람이 판단할 일 / 산출물 / 완료 기준 / 첫 실행일 / 점검 역할과 방법 /\n아직 확인할 조건과 수정 기준.\n업무 선택과 날짜·담당은 내가 이어서 보내겠다. 그 전에는 [확인 필요]로 남겨 주세요.\n실제 개인정보를 요청하거나 추가하지 말아 주세요. 자동 검사·본인 체크·브라우저 관찰을 구분해 주세요.\n위 쓰기 허용 파일에 검토표와 적용계획 초안을 실제로 저장해 주세요.\nGit 커밋·외부 전송·메시지 발송·자동 일정 예약은 수행하지 말아 주세요.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "AI가 지정된 개인 결과에 저장했다고 알려주면 다음으로 가요. 읽지 못한 자료나 저장 오류가 있다면 그 내용을 먼저 확인해 주세요.",
          "recovery": [
            {
              "symptom": "답변은 있지만 파일을 저장하지 않았어요.",
              "instruction": "“요청문에 지정한 개인 결과 파일에 실제 저장하고 경로를 알려 주세요”라고 같은 대화에 요청해 주세요. 원본이나 앞 단계 결과를 덮어쓰는 제안은 채택하지 않아요."
            },
            {
              "symptom": "명령 오류처럼 빨간 글자가 나와요.",
              "instruction": "요청문을 명령 실행 탭에 넣었는지 확인해 주세요. 한국어 요청은 Codex 입력창에만 보냅니다.",
              "target": "finish-start-ai"
            }
          ],
          "group": "AI 초안",
          "terminal": "ai",
          "requestSummary": {
            "inputs": [
              "내가 실제로 작성한 01~05 개인 결과",
              "기존 적용계획이 있다면 먼저 읽고 내 판단을 보존"
            ],
            "outputs": [
              {
                "label": "내 적용계획",
                "path": "08_실습산출물/06_적용계획_내결과.md"
              }
            ]
          }
        },
        {
          "id": "finish-review-plan",
          "legacyIndex": 3,
          "title": "업무 적용계획의 빈칸을 읽어 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "VS Code 편집기가 보여요. AI가 개인 결과 파일을 저장한 뒤예요.",
          "body": "Ctrl+P를 누르고 08_실습산출물/06_적용계획_내결과.md를 입력한 다음 Enter로 열어 주세요. 업무·입력 사용 범위·AI에 맡길 일·사람의 판단·산출물·완료 기준·첫 실행일·점검 역할을 읽어 주세요. 내 업무로 정할 한 가지를 고릅니다.",
          "why": "AI가 실제로 저장한 문장을 사람이 읽고 다음 판단을 고릅니다.",
          "commands": [],
          "expected": "AI가 임의로 정하지 않은 날짜·담당은 확인 필요로 남아 있어요. 이 계획을 실제 업무 완료로 기록하지 않아요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있어요.",
              "instruction": "AI 대화에서 지정한 개인 경로에 저장했는지 확인해 주세요. 초안 저장 행동으로 돌아가 실제 파일을 먼저 만듭니다.",
              "target": "finish-draft"
            }
          ],
          "group": "사람의 검토",
          "scene": {
            "kind": "flow",
            "title": "내 업무에서도 세 가지를 이어볼게요",
            "caption": "설명도 · 현재 사용할 화면과 위치.",
            "items": [
              {
                "label": "입력",
                "text": "어떤 자료를 사용할 수 있나요?",
                "active": false
              },
              {
                "label": "AI와 사람",
                "text": "AI에게 무엇을 맡기고, 나는 무엇을 판단하나요?",
                "active": true
              },
              {
                "label": "남길 결과",
                "text": "무엇을 보면 첫 행동을 마쳤다고 알 수 있나요?",
                "active": false
              }
            ]
          }
        },
        {
          "id": "finish-choose-work",
          "legacyIndex": 3,
          "title": "내가 할 업무와 첫 행동을 정해 볼게요",
          "location": "이 웹 가이드의 판단 입력칸 → 작성 후 VS Code의 AI 대화 탭",
          "surface": "codex",
          "before": "적용계획 초안을 읽었어요. 이제 이 가이드에서 내가 할 업무와 첫 행동을 정리해 볼게요.",
          "body": "먼저 아래에서 채택·보류·수정 중 하나를 골라 주세요. 직접 읽은 근거와 이유를 내 말로 적으면 AI에게 보낼 요청이 만들어져요. 내용을 읽은 뒤 AI 대화 탭에 보내 주세요.",
          "why": "결정과 이유는 내가 남기고, AI에게는 그 판단이 근거에 맞는지 확인하고 문장을 정리하게 할 거예요.",
          "commands": [
            {
              "label": "내 판단을 담아 AI 대화에 보낼 요청",
              "language": "text",
              "code": "방금 만든 초안을 제 판단으로 함께 검토해 주세요.\n내 결정: {{decision}}\n직접 확인한 근거: {{evidence}}\n내가 이렇게 결정한 이유: {{reason}}\n추가로 남길 내용: {{question}}\n\n업무 선택과 날짜·역할은 내가 입력한 범위에서만 반영해 주세요. 정하지 못한 것은 확인 필요로 남겨 주세요. 이것은 적용계획이며 실제 업무를 이미 수행했다고 쓰지 말아 주세요. 이전 결과의 미완료·예시검토·미검증도 그대로 남겨 주세요. 실제 개인정보를 요청하지 말아 주세요.\n내 결정을 임의로 대신 정하지 말고, 근거와 맞지 않는 부분이 있다면 이유를 설명해 주세요.\n수정 전·후 또는 유지한 문장과 이유를 08_실습산출물/06_적용계획_내결과.md에 실제로 저장해 주세요.\n기존의 내 판단과 수행 기록은 보존하고, 입력하지 않은 관찰은 만들지 말아 주세요.\n이번 개인 결과 외의 파일은 수정하지 말아 주세요. Git 커밋·외부 전송·메시지 발송은 하지 말아 주세요.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요."
            }
          ],
          "expected": "내가 입력한 결정·근거·이유와 AI의 대조 결과가 같은 개인 파일에 남아야 해요. AI가 다르게 판단했다면 이유를 읽고 채택 여부를 다시 정해 주세요.",
          "recovery": [
            {
              "symptom": "근거 칸에 무엇을 적을지 막히나요?",
              "instruction": "바로 앞에서 읽은 개인 파일이나 결과표로 돌아가, 내 결정과 관련된 문장 한 줄 또는 숫자 한 칸을 골라 주세요. 아직 확인하지 못한 것은 그렇게 적어도 괜찮아요.",
              "target": "finish-review-plan"
            },
            {
              "symptom": "AI가 내 판단을 바꾸어서 저장했나요?",
              "instruction": "같은 AI 대화에서 내 결정과 다른 부분 한 곳을 짚고, 바꾼 근거를 설명해 달라고 요청해 주세요. 설명을 읽은 뒤 내가 유지할 문장을 정해요."
            }
          ],
          "group": "사람의 판단 반영",
          "terminal": "ai",
          "reflection": {
            "question": "이 적용계획을 내 업무에서 시도할까요, 보류할까요, 수정할까요?",
            "evidenceLabel": "적용할 업무와 사용할 수 있는 자료",
            "evidencePlaceholder": "업무 한 가지 / 현재 문제 / 사용할 자료 종류와 사용 허용 범위를 적어 주세요. 실제 개인정보는 넣지 않아요.",
            "reasonLabel": "AI와 내 역할을 이렇게 나눈 이유",
            "reasonPlaceholder": "AI에게 맡길 일 / 내가 확인할 것 / 남길 산출물과 완료 기준을 적어 주세요.",
            "questionLabel": "첫 행동과 확인할 일정",
            "questionPlaceholder": "첫 행동 / 실행일 또는 확인 필요 / 점검 역할과 방법 / 남은 조건을 적어 주세요."
          },
          "requestSummary": {
            "inputs": [
              "적용계획 초안과 내가 고른 업무",
              "사용할 자료의 허용 범위·AI 역할·내 판단",
              "내가 정한 첫 행동·완료 기준·일정·점검 역할"
            ],
            "outputs": [
              {
                "label": "내 적용계획 보완",
                "path": "08_실습산출물/06_적용계획_내결과.md"
              }
            ]
          }
        },
        {
          "id": "finish-exit-ai",
          "legacyIndex": 4,
          "title": "저장을 마쳤으면 AI 대화를 닫을게요",
          "location": "VS Code → AI 대화 터미널 → Codex 입력창",
          "surface": "codex",
          "before": "AI가 저장을 마쳤다고 답했고, 아직 실행 중인 작업은 없어요.",
          "body": "AI 대화 입력창에 아래 /exit를 넣어 주세요.",
          "why": "다음 단계에서는 그 단계의 자료로 새 대화를 시작해요.",
          "commands": [
            {
              "label": "AI 대화 터미널 · Codex 요청 · PowerShell 명령 아님",
              "language": "text",
              "code": "/exit"
            }
          ],
          "expected": "AI 대화 탭이 PS 입력줄로 돌아오면 됐어요. 파일과 명령 실행 탭은 그대로 있어요.",
          "recovery": [
            {
              "symptom": "저장 작업이 진행 중이에요.",
              "instruction": "작업이 끝나고 저장 경로가 표시될 때까지 기다려 주세요. 처리 중인 작업을 임의로 종료하지 않아요."
            },
            {
              "symptom": "/exit가 명령으로 인식되지 않아요.",
              "instruction": "이미 PS 입력줄이라면 종료가 끝난 상태예요. 다시 실행할 필요 없이 다음 행동으로 이동해요."
            }
          ],
          "group": "저장 확인",
          "terminal": "ai"
        },
        {
          "id": "finish-read-result",
          "legacyIndex": 5,
          "title": "내 파일에 무엇이 남았는지 읽어볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭의 PS 입력줄이 보여요.",
          "body": "아래 한 줄을 실행해 주세요. 파일 이름 아래에 나오는 본문에서 내 판단과 이유, 아직 못 한 일이 남아 있는지 읽어볼게요.",
          "why": "AI의 저장 답변과 실제 파일 내용을 따로 확인하는 습관을 익혀요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "py -3.11 \"09_실습가이드/13_실습도우미.py\" result finish"
            }
          ],
          "expected": "[읽기 확인 · 내용 검토 필요]와 실제 본문이 나오면 파일을 읽은 거예요. 내용까지 완성됐다는 뜻은 아니니 내 판단이 맞게 남았는지 직접 읽어 주세요.",
          "recovery": [
            {
              "symptom": "파일이 없거나 비어 있다는 오류가 나오나요?",
              "instruction": "새 AI 대화를 열고, 이번 단계의 개인 결과 경로에 실제로 저장해 달라고 요청해 주세요. 기존 내용이 있으면 그대로 보존하게 해요.",
              "target": "finish-start-ai"
            },
            {
              "symptom": "파일은 있는데 읽기 권한·DRM 오류가 나오나요?",
              "instruction": "VS Code에서 그 개인 파일을 한 번 열어 보세요. 같은 오류가 나면 오류 문구와 저장 위치만 메모하고 회사의 파일 접근 안내를 확인해요. 읽기 완료로 체크하지 않아요."
            }
          ],
          "group": "저장 확인",
          "outputExample": "[읽기 확인 · 내용 검토 필요] 08_실습산출물/06_적용계획_내결과.md\n(다음 줄부터 내 파일의 실제 본문)",
          "terminal": "command"
        },
        {
          "id": "finish-check-changes",
          "legacyIndex": 5,
          "title": "내가 바꾼 파일 이름을 확인해 볼게요",
          "location": "VS Code → 명령 실행 터미널",
          "surface": "powershell",
          "before": "명령 실행 탭에서 개인 결과의 실제 본문을 읽었어요.",
          "body": "아래 한 줄을 실행하고 파일 이름을 읽어 주세요. 내 개인 파일과 원래 있던 변경을 구분해 볼게요.",
          "why": "잘못해서 원본을 바꾸지는 않았는지 확인하고, 전에 하던 작업도 그대로 지켜요.",
          "commands": [
            {
              "label": "명령 실행 터미널 · PowerShell",
              "language": "powershell",
              "code": "git status --short --untracked-files=all"
            }
          ],
          "expected": "새 파일 앞의 ??는 아직 Git이 추적하지 않는다는 뜻이에요. 새 파일은 git diff에 안 보여도 괜찮아요. 원래 있던 변경은 이번 작업과 구분하고 임의로 되돌리지 않아요.",
          "recovery": [
            {
              "symptom": "원본 파일에도 M이 표시돼요.",
              "instruction": "새로 만든 개인 결과와 원래 있던 변경을 구분해 주세요. 원본을 고쳤다면 현재 내용을 보존하고 강사와 확인해요. reset·clean 같은 일괄 복구 명령은 실행하지 않아요."
            },
            {
              "symptom": "한국어 파일 이름이 숫자와 역슬래시로 보여요.",
              "instruction": "Git의 경로 표시 방식일 수 있어요. VS Code 왼쪽 소스 제어 화면에서 같은 파일 이름을 확인해 주세요."
            }
          ],
          "group": "저장 확인",
          "terminal": "command"
        },
        {
          "id": "finish-save-next-action",
          "legacyIndex": 5,
          "title": "첫 행동과 미완료 항목을 최종 확인해 볼게요",
          "location": "VS Code → 파일 편집기",
          "surface": "editor",
          "before": "08_실습산출물/06_적용계획_내결과.md가 저장된 상태로 열려 있어요.",
          "body": "내가 다음에 할 첫 행동과 그 행동을 마쳤다고 판단할 기준을 읽어 주세요. 빠진 내용만 보완하고 Ctrl+S로 저장해요.",
          "why": "튜토리얼을 마친 뒤에도 실제 업무로 옮길 실행 단위를 남깁니다.",
          "commands": [],
          "expected": "개인 결과 여섯 파일과 개발 구현 또는 예시검토·미구현 기록이 구분돼요. 화면 체크는 본인의 확인이며 자동 검사·다운로드·업무 실행을 대신 증명하지 않아요.",
          "recovery": [
            {
              "symptom": "찾으려는 파일이 검색 결과에 없나요?",
              "instruction": "VS Code 왼쪽 탐색기에서 HRDLecture가 열린 상태인지 확인해 주세요. 개인 결과가 아직 없다면 AI에게 저장을 요청한 행동으로 돌아가요.",
              "target": "finish-draft"
            }
          ],
          "group": "마무리"
        }
      ],
      "prompt": "HRDLecture 저장소에서 내가 작성한 결과 5개를 순서대로 검토해 주세요.\n- 08_실습산출물/01_요구분석_내결과.md\n- 08_실습산출물/02_과정기획_내결과.md\n- 08_실습산출물/03_기능수정_내기록.md\n- 08_실습산출물/04_운영일지_내결과.md\n- 08_실습산출물/05_평가보고_내결과.md\n쓰기 허용 파일: 08_실습산출물/06_적용계획_내결과.md\n기존 적용계획이 있으면 먼저 읽고 내 판단을 보존하며 보완해 주세요.\n없는 결과를 만들어 완료로 표시하지 말고 파일별 존재·직접실행·예시검토·미검증을 구분해 주세요.\n이전 결과 파일은 수정하지 말아 주세요.\n\n요구분석의 요청 근거가 설계의 행동목표·과제·평가로 이어지는지,\n개발 완료기준이 실제 운영 관찰과 연결되는지,\n평가보고가 최종표본·점수단위·조건부구간·진단·원문 근거를 지키는지 확인해 주세요.\n가상 과정 ID SYN_COURSE_AI_LEADER_2026_01의 리더 240명·12시간과\n실제 특강 학습자 6명·180분을 구분해 주세요.\n가상 교육의 비교 표본과 해석 조건을 유지해 주세요.\n\n내 업무 적용계획에는 아래 항목을 넣어라.\n업무·문제 / 필요한 입력과 사용 허용 범위 / Codex CLI에 맡길 일 /\n사람이 판단할 일 / 산출물 / 완료 기준 / 첫 실행일 / 점검 역할과 방법 /\n아직 확인할 조건과 수정 기준.\n업무 선택과 날짜·담당은 내가 이어서 보내겠다. 그 전에는 [확인 필요]로 남겨 주세요.\n실제 개인정보를 요청하거나 추가하지 말아 주세요. 자동 검사·본인 체크·브라우저 관찰을 구분해 주세요.\n위 쓰기 허용 파일에 검토표와 적용계획 초안을 실제로 저장해 주세요.\nGit 커밋·외부 전송·메시지 발송·자동 일정 예약은 수행하지 말아 주세요.\n\n산출 보고서·기획안·운영 기록·분석 메모는 전문적인 명사형 개조식으로 작성해 주세요. 핵심 판단·근거 수치·후속 조치를 간결하게 구분하고 출처·원문 인용·해석 조건을 유지해 주세요.",
      "output": {
        "path": "08_실습산출물/06_적용계획_내결과.md",
        "templatePath": "",
        "starter": "# 06 적용계획 내 결과\n\n- 정리 날짜: [ ]\n- 실습 사례: SYN_COURSE_AI_LEADER_2026_01 / 전량 가상\n\n## 다섯 산출물 인계\n\n| 단계 | 내 파일 | 확인한 근거 | 보완할 점 |\n|---|---|---|---|\n| 요구분석 | 01_요구분석_내결과.md | [ ] | [ ] |\n| 설계 | 02_과정기획_내결과.md | [ ] | [ ] |\n| 개발 | 03_기능수정_내기록.md | [ ] | [ ] |\n| 운영 | 04_운영일지_내결과.md | [ ] | [ ] |\n| 평가 | 05_평가보고_내결과.md | [ ] | [ ] |\n\n## 현업에서 시도할 한 가지\n\n- 선택한 업무·문제: [실제 개인정보 없이 업무 유형만]\n- 필요한 입력자료와 사용 허용 범위: [ ]\n- Codex CLI에 요청할 일: [ ]\n- 사람이 검토·판단할 일: [ ]\n- 남길 산출물과 완료 기준: [ ]\n- 첫 실행일 / 점검할 역할 / 확인 방법: [ ]\n- 아직 확인할 조건과 중단·수정 기준: [ ]\n\n## 완료 상태\n\n- 실제로 수행한 단계: [ ]\n- 예시 검토로 대신한 단계와 범위: [ ]\n- 자동 코드 검사 증거: [실행 명령·결과 / 미실행]\n- 실제 브라우저 관찰: [ ]\n- 미검증·남은 질문: [ ]\n- 내 파일을 08_실습산출물에 저장했는지: [ ]\n"
      },
      "checks": [
        {
          "id": "finish-chain",
          "label": "다섯 결과가 어떻게 이어지는지, 미완료·예시검토 범위는 어디인지 확인했어요."
        },
        {
          "id": "finish-next",
          "label": "업무 하나의 입력·AI 역할·내 판단·산출물·완료 기준·첫 행동을 적었어요."
        },
        {
          "id": "finish-files",
          "label": "실제 파일 본문과 구현 또는 예시검토 기록을 확인하고 적용계획도 저장했어요."
        },
        {
          "id": "finish-evidence",
          "label": "본인 체크·코드 검사·브라우저 관찰·미검증을 나눠 남겼어요."
        }
      ],
      "notes": [
        "마지막에는 실제 파일 본문과 내가 수행한 범위를 봐요. 개인 HTML을 구현했는지, 완성 예시만 봤는지, 아직 못 한 일은 무엇인지 나눠 적어 주세요. 없는 파일을 빈 파일로 채워 완료 처리하지 않아요.",
        "가이드 체크는 내 진행 기록으로 저장됩니다.",
        "다시 시작할 때는 같은 HRDLecture 폴더를 VS Code로 열고 08_실습산출물의 마지막 결과부터 읽어 주세요. 개인 결과의 로컬 Git 커밋은 별도로 안내한 선택 절차예요."
      ],
      "milestones": [
        {
          "title": "내 결과를 다시 연결해요",
          "description": "다섯 결과에 실제 수행과 미완료 범위가 남아 있는지 봐요.",
          "startAction": "finish-inspect"
        },
        {
          "title": "적용계획의 초안을 만들어요",
          "description": "내 업무에 옮길 수 있게 AI와 사람의 역할을 나눠요.",
          "startAction": "finish-start-ai"
        },
        {
          "title": "내가 할 첫 행동을 정해요",
          "description": "업무 하나를 고르고 완료 기준과 다음 행동을 남겨요.",
          "startAction": "finish-review-plan"
        }
      ],
      "decisionQuestion": "내 업무에서 AI에게 맡길 일과 내가 직접 판단할 일을 어떻게 나눌까요?"
    }
  ],
  "contentRevision": 3
};
