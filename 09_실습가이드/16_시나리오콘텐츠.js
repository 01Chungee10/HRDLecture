window.HRD_ENTERPRISE = {
  "version": 1,
  "courseId": "SYN_COURSE_AI_LEADER_2027_01",
  "sourceCutoff": "2026-12-01",
  "workshopMinutes": 180,
  "breakMinutes": 10,
  "repositoryUrl": "https://github.com/01Chungee10/HRDLecture",
  "stages": [
    {
      "id": "setup",
      "number": "00",
      "title": "자료 준비와 파일 읽기 확인",
      "minutes": 10,
      "goal": "실제 첨부 파일과 AI 응답의 일치 여부 확인",
      "provided": [
        "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv"
      ],
      "previousOutputs": [],
      "outputs": [],
      "prompts": [
        "10_시나리오실습/06_프롬프트/09_첨부확인.md"
      ],
      "checks": [
        "Clone한 폴더에서 첨부 CSV 확인",
        "요청 8개와 2027 과정 ID의 실제 읽기 확인",
        "08_실습산출물/01_Enterprise 저장 위치 확인"
      ],
      "recoveryExamples": [],
      "learningFocus": {
        "decision": "선택한 파일의 실제 읽기 여부",
        "demonstration": "강사의 CSV 첨부 및 원문·응답 대조 시연",
        "practice": "행 수와 과정 ID를 원자료와 대조"
      },
      "recoveryCopies": [],
      "label": "준비",
      "actions": [
        {
          "id": "setup-workspace",
          "type": "instruction",
          "title": "회사 ChatGPT Enterprise 실행",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "안내는 이 창에 두고, 옆 탭에서 회사의 ChatGPT Enterprise 작업공간을 연다. 로그인과 작업공간 이름을 먼저 확인한다.",
          "expected": "회사에서 안내받은 Enterprise 작업공간에서 새 대화를 열 수 있다.",
          "links": [
            {
              "label": "ChatGPT 열기",
              "url": "https://chatgpt.com/"
            }
          ],
          "note": "현재 작업공간에서 파일 첨부·분석·파일 생성 기능을 확인한다."
        },
        {
          "id": "setup-open-vscode",
          "type": "instruction",
          "title": "VS Code 실행 및 저장소 확인",
          "location": "내 PC · VS Code",
          "body": "VS Code를 연다. 이미 HRDLecture를 Clone했고 10_시나리오실습 폴더가 보인다면 아래 버튼으로 파일 찾기부터 진행한다.",
          "expected": "VS Code 창이 열렸거나, 최신 자료가 있는 폴더를 확인했다.",
          "jump": "setup-find-file",
          "jumpLabel": "기존 Clone 사용 · 파일 확인",
          "legacy": true
        },
        {
          "id": "setup-palette",
          "type": "instruction",
          "title": "명령 팔레트 실행",
          "location": "VS Code · 키보드",
          "body": "Windows에서는 Ctrl+Shift+P를 누른다. 화면 위쪽에 명령을 고르는 입력창이 열린다. Mac에서는 ⌘+Shift+P이다.",
          "expected": "VS Code 위쪽에 > 표시가 있는 명령 입력창이 표시된다."
        },
        {
          "id": "setup-clone-choice",
          "type": "instruction",
          "title": "Git: Clone 선택",
          "location": "VS Code · 명령 팔레트",
          "body": "입력창에 Git: Clone을 입력하고 같은 이름의 명령을 선택한다. 한글 화면에서는 ‘Git: 복제’로 보일 수 있다.",
          "expected": "복제할 저장소 주소를 입력하는 칸이 표시된다.",
          "copy": "Git: Clone",
          "note": "명령이 없다면 Git 설치 후 VS Code를 다시 연다. 이전 상세 안내에서 Git·VS Code 설치 부분을 확인할 수 있다.",
          "legacy": true
        },
        {
          "id": "setup-clone-url",
          "type": "instruction",
          "title": "저장소 주소 입력",
          "location": "VS Code · 저장소 URL 입력칸",
          "body": "아래 주소를 복사하고 저장소 URL 칸에 붙여넣은 뒤 Enter를 누른다.",
          "expected": "내 PC의 어느 폴더에 자료를 받을지 고르는 창이 표시된다.",
          "copy": "https://github.com/01Chungee10/HRDLecture.git"
        },
        {
          "id": "setup-clone-folder",
          "type": "instruction",
          "title": "저장소의 상위 폴더 선택",
          "location": "내 PC · 폴더 선택 창",
          "body": "문서처럼 다시 찾을 수 있는 폴더를 선택하고 ‘저장소 위치 선택’을 누른다. 그 안에 HRDLecture 폴더가 생성된다.",
          "expected": "복제가 진행된 뒤 폴더를 열 것인지 묻는 알림이 표시된다.",
          "note": "같은 이름의 폴더가 있으면 기존 자료와 실습 결과를 확인한다."
        },
        {
          "id": "setup-clone-open",
          "type": "instruction",
          "title": "복제한 프로젝트 열기",
          "location": "VS Code · 복제 완료 알림",
          "body": "복제가 끝났다는 알림에서 ‘열기’를 누른다. 폴더 신뢰 여부가 나오면 주소가 방금 받은 강의 저장소인지 확인한 뒤 회사의 안내에 따라 선택한다.",
          "expected": "VS Code 왼쪽에 HRDLecture와 번호가 붙은 자료 폴더들이 표시된다."
        },
        {
          "id": "setup-find-file",
          "type": "instruction",
          "title": "실습 자료 확인",
          "location": "VS Code · 왼쪽 탐색기",
          "body": "10_시나리오실습 폴더를 펼친다. 다시 02_가상니즈를 펼치고 02_교육요구_요청.csv를 선택한다.",
          "expected": "열 이름과 가상 요청 8개의 데이터가 표시된다. 이후 첨부할 파일과 동일한지 확인.",
          "path": "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv",
          "note": "10_시나리오실습이 없다면 예전 Clone일 수 있다. 내 변경 파일을 보존한 채 강사와 업데이트를 확인한다. 웹의 파일 내려받기로 필요한 제공 자료를 받을 수도 있다."
        },
        {
          "id": "setup-path",
          "type": "instruction",
          "title": "첨부 파일의 전체 경로 확인",
          "location": "VS Code · 파일의 오른쪽 버튼 메뉴",
          "body": "02_교육요구_요청.csv를 마우스 오른쪽 버튼으로 눌러 ‘경로 복사’를 선택한다. 이 경로는 내 PC에서 파일을 찾을 때 쓰는 주소이다.",
          "expected": "내 PC의 HRDLecture 폴더까지 포함한 전체 경로를 복사했다.",
          "note": "이 안내의 ‘저장소 안 경로 복사’는 폴더 안에서의 위치이다. Windows의 파일 선택창에서는 VS Code에서 복사한 전체 경로가 더 편리하다. Mac에서는 파일 선택창에서 ⌘+Shift+G로 폴더 위치를 열 수 있다."
        },
        {
          "id": "setup-attach-menu",
          "type": "instruction",
          "title": "ChatGPT 파일 첨부 메뉴 선택",
          "location": "브라우저 · ChatGPT의 새 대화",
          "body": "새 대화의 입력창 옆 +를 누르고 ‘사진 및 파일 추가’에 해당하는 메뉴를 선택한다. 현재 화면의 언어에 따라 메뉴 이름은 다를 수 있다.",
          "expected": "내 PC에서 파일을 고르는 창이 열렸다.",
          "diagram": "attach",
          "note": "메뉴가 없거나 회사 문서가 열리지 않으면 강사와 계정·파일 상태를 확인한다. 지금은 저장소의 가상 CSV로 읽기 기능부터 확인한다."
        },
        {
          "id": "setup-attach-file",
          "type": "instruction",
          "title": "교육요구 CSV 첨부",
          "location": "내 PC · 파일 선택 창",
          "body": "파일 이름 칸에 방금 복사한 전체 경로를 붙여넣고 ‘열기’를 누른다. 또는 HRDLecture → 10_시나리오실습 → 02_가상니즈 순서로 찾아 파일을 선택한다.",
          "expected": "ChatGPT 입력창에 02_교육요구_요청.csv 파일명이 보이고 첨부가 완료되었다.",
          "path": "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv",
          "diagram": "attached"
        },
        {
          "id": "setup-setup-prompt",
          "type": "prompt",
          "title": "프롬프트 입력 및 전송",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣는다. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 누른다.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 준다. 파일이 없다는 답변이면 해당 파일부터 다시 첨부한다.",
          "promptPath": "10_시나리오실습/06_프롬프트/09_첨부확인.md",
          "provided": [
            "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv"
          ],
          "previousOutputs": [],
          "previousOutputChoices": [],
          "formatChoice": false,
          "requestBrief": {
            "ai": "첨부 CSV의 요청 수와 과정 ID 확인",
            "learner": "원본 값과 응답 대조"
          }
        },
        {
          "id": "setup-read-answer",
          "type": "review",
          "title": "AI 응답과 원자료 대조",
          "location": "ChatGPT 응답 ↔ VS Code CSV",
          "body": "응답의 행 수가 8개인지, 과정 ID가 SYN_COURSE_AI_LEADER_2027_01인지 비교한다. CSV의 첫 줄은 열 이름이라 행 수에 넣지 않는다.",
          "expected": "같은 파일의 실제 내용과 응답이 일치한다. 잘못 읽었다면 요구분석을 시작하기 전에 첨부를 다시 확인했다.",
          "checks": [
            "Clone한 폴더에서 첨부 CSV 확인",
            "요청 8개와 2027 과정 ID의 실제 읽기 확인"
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/09_첨부확인.md"
        },
        {
          "id": "setup-result-folder",
          "type": "instruction",
          "title": "산출물 저장 위치 확인",
          "location": "VS Code · 탐색기",
          "body": "08_실습산출물 안의 01_Enterprise 폴더를 펼친다. 그 안에 00_저장안내.md가 표시된다. 앞으로 만든 파일은 이 폴더에 모아 둔다.",
          "expected": "결과를 저장할 폴더의 위치를 알고 있다.",
          "copy": "08_실습산출물/01_Enterprise/",
          "diagram": "save"
        },
        {
          "id": "setup-handoff",
          "type": "handoff",
          "title": "다음 단계의 입력 파일 확인",
          "location": "내 PC · 결과 폴더",
          "body": "저장한 결과 파일을 다시 열어 검토하고 다음 단계의 새 대화에 첨부한다.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했다.",
          "checks": [
            "Clone한 폴더에서 첨부 CSV 확인",
            "요청 8개와 2027 과정 ID의 실제 읽기 확인",
            "08_실습산출물/01_Enterprise 저장 위치 확인"
          ],
          "outputs": [],
          "outputChoices": [],
          "nextStage": "요구분석과 개입 필요성 검토",
          "breakMinutes": 0
        }
      ],
      "milestones": [
        {
          "label": "시작",
          "actionId": "setup-workspace"
        },
        {
          "label": "파일 찾기",
          "actionId": "setup-find-file"
        },
        {
          "label": "첨부",
          "actionId": "setup-attach-menu"
        },
        {
          "label": "읽기 확인",
          "actionId": "setup-setup-prompt"
        },
        {
          "label": "저장 위치",
          "actionId": "setup-result-folder"
        }
      ]
    },
    {
      "id": "analysis",
      "number": "01",
      "title": "요구분석과 개입 필요성 검토",
      "minutes": 25,
      "goal": "외부 근거와 내부 니즈를 바탕으로 수행 격차·원인·개입 후보 검토",
      "provided": [
        "10_시나리오실습/00_시나리오와파일안내.md",
        "10_시나리오실습/01_외부환경/00_자료읽기안내.md",
        "10_시나리오실습/01_외부환경/01_ILO_생성형AI와일자리_2025_원문발췌.txt",
        "10_시나리오실습/01_외부환경/02_OECD_AI역량과훈련_2025_원문발췌.txt",
        "10_시나리오실습/01_외부환경/03_고용노동부_AI기초역량_2026.txt",
        "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv",
        "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv",
        "10_시나리오실습/02_가상니즈/03_학습자니즈_설문.csv",
        "10_시나리오실습/02_가상니즈/04_인터뷰.csv"
      ],
      "previousOutputs": [],
      "outputs": [
        "08_실습산출물/01_Enterprise/01_요구분석_내결과.md"
      ],
      "prompts": [
        "10_시나리오실습/06_프롬프트/01_요구분석.md"
      ],
      "checks": [
        "실제 외부 근거와 가상 내부 니즈의 구분",
        "우선 요구의 근거 ID와 원자료 대조",
        "교육 외 조치·판단 이유 기록 및 결과 파일 확인"
      ],
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/01_요구분석_예시.md"
      ],
      "learningFocus": {
        "decision": "교육으로 개선할 업무 행동",
        "demonstration": "외부 동향·내부 근거·원인·조치의 연결 예시",
        "practice": "우선 요구의 근거 ID와 교육 외 지원 기록"
      },
      "recoveryCopies": [
        {
          "source": "10_시나리오실습/07_예시결과/01_요구분석_예시.md",
          "target": "08_실습산출물/01_Enterprise/01_요구분석_내결과.md"
        }
      ],
      "label": "요구분석",
      "actions": [
        {
          "id": "analysis-analysis-start",
          "type": "phase",
          "title": "새 대화에서 단계별 분석 시작",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽는다. 새 대화를 연다. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 전송한다.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했다.",
          "phase": {
            "id": "analysis",
            "title": "요구분석과 개입 필요성 검토",
            "path": "10_시나리오실습/06_프롬프트/01_요구분석.md",
            "provided": [
              "10_시나리오실습/00_시나리오와파일안내.md",
              "10_시나리오실습/01_외부환경/00_자료읽기안내.md",
              "10_시나리오실습/01_외부환경/01_ILO_생성형AI와일자리_2025_원문발췌.txt",
              "10_시나리오실습/01_외부환경/02_OECD_AI역량과훈련_2025_원문발췌.txt",
              "10_시나리오실습/01_외부환경/03_고용노동부_AI기초역량_2026.txt",
              "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv",
              "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv",
              "10_시나리오실습/02_가상니즈/03_학습자니즈_설문.csv",
              "10_시나리오실습/02_가상니즈/04_인터뷰.csv"
            ],
            "previousOutputs": [],
            "previousOutputChoices": [],
            "outputs": [
              "08_실습산출물/01_Enterprise/01_요구분석_내결과.md"
            ],
            "outputChoices": []
          }
        },
        {
          "id": "analysis-analysis-input-1",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "00_시나리오와파일안내.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/00_시나리오와파일안내.md",
          "own": false,
          "real": false,
          "phaseTitle": "요구분석과 개입 필요성 검토",
          "inputNumber": 1,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-2",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "00_자료읽기안내.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/01_외부환경/00_자료읽기안내.md",
          "own": false,
          "real": true,
          "phaseTitle": "요구분석과 개입 필요성 검토",
          "inputNumber": 2,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-3",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "01_ILO_생성형AI와일자리_2025_원문발췌.txt 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/01_외부환경/01_ILO_생성형AI와일자리_2025_원문발췌.txt",
          "own": false,
          "real": true,
          "phaseTitle": "요구분석과 개입 필요성 검토",
          "inputNumber": 3,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-4",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "02_OECD_AI역량과훈련_2025_원문발췌.txt 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/01_외부환경/02_OECD_AI역량과훈련_2025_원문발췌.txt",
          "own": false,
          "real": true,
          "phaseTitle": "요구분석과 개입 필요성 검토",
          "inputNumber": 4,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-5",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "03_고용노동부_AI기초역량_2026.txt 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/01_외부환경/03_고용노동부_AI기초역량_2026.txt",
          "own": false,
          "real": true,
          "phaseTitle": "요구분석과 개입 필요성 검토",
          "inputNumber": 5,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-6",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "01_전체리더_사전명부.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv",
          "own": false,
          "real": false,
          "phaseTitle": "요구분석과 개입 필요성 검토",
          "inputNumber": 6,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-7",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "02_교육요구_요청.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv",
          "own": false,
          "real": false,
          "phaseTitle": "요구분석과 개입 필요성 검토",
          "inputNumber": 7,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-8",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "03_학습자니즈_설문.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/02_가상니즈/03_학습자니즈_설문.csv",
          "own": false,
          "real": false,
          "phaseTitle": "요구분석과 개입 필요성 검토",
          "inputNumber": 8,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-9",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "04_인터뷰.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/02_가상니즈/04_인터뷰.csv",
          "own": false,
          "real": false,
          "phaseTitle": "요구분석과 개입 필요성 검토",
          "inputNumber": 9,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-prompt",
          "type": "prompt",
          "title": "프롬프트 입력 및 전송",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣는다. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 누른다.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 준다. 파일이 없다는 답변이면 해당 파일부터 다시 첨부한다.",
          "promptPath": "10_시나리오실습/06_프롬프트/01_요구분석.md",
          "provided": [
            "10_시나리오실습/00_시나리오와파일안내.md",
            "10_시나리오실습/01_외부환경/00_자료읽기안내.md",
            "10_시나리오실습/01_외부환경/01_ILO_생성형AI와일자리_2025_원문발췌.txt",
            "10_시나리오실습/01_외부환경/02_OECD_AI역량과훈련_2025_원문발췌.txt",
            "10_시나리오실습/01_외부환경/03_고용노동부_AI기초역량_2026.txt",
            "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv",
            "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv",
            "10_시나리오실습/02_가상니즈/03_학습자니즈_설문.csv",
            "10_시나리오실습/02_가상니즈/04_인터뷰.csv"
          ],
          "previousOutputs": [],
          "previousOutputChoices": [],
          "formatChoice": false,
          "requestBrief": {
            "ai": "외부·내부 자료를 결합하여 수행 격차·원인·개입 우선순위 검토",
            "learner": "우선 요구의 근거와 교육 외 지원 필요성 확인"
          }
        },
        {
          "id": "analysis-analysis-review",
          "type": "review",
          "title": "초안의 근거와 해석 검토",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인한다. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 기록한다.",
          "expected": "근거를 대조하고 수정 사항·추가 확인 질문을 기록했다.",
          "checks": [
            "실제 외부 근거와 가상 내부 니즈의 구분",
            "우선 요구의 근거 ID와 원자료 대조",
            "교육 외 조치와 담당자의 판단 근거 기록"
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/01_요구분석.md"
        },
        {
          "id": "analysis-analysis-save-1",
          "type": "save",
          "title": "결과 파일 저장",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮긴다. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 된다.",
          "expected": "01_요구분석_내결과.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있다.",
          "path": "08_실습산출물/01_Enterprise/01_요구분석_내결과.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인한다. 확장자는 .md로 설정하고 코드 블록 표시를 제외한 본문을 저장한다. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장한다."
        },
        {
          "id": "analysis-handoff",
          "type": "handoff",
          "title": "다음 단계의 입력 파일 확인",
          "location": "내 PC · 결과 폴더",
          "body": "저장한 결과 파일을 다시 열어 검토하고 다음 단계의 새 대화에 첨부한다.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했다.",
          "checks": [
            "실제 외부 근거와 가상 내부 니즈의 구분",
            "우선 요구의 근거 ID와 원자료 대조",
            "교육 외 조치·판단 이유 기록 및 결과 파일 확인"
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/01_요구분석_내결과.md"
          ],
          "outputChoices": [],
          "nextStage": "교수학습 설계",
          "breakMinutes": 0
        }
      ],
      "milestones": [
        {
          "label": "자료 첨부",
          "actionId": "analysis-analysis-start"
        },
        {
          "label": "프롬프트",
          "actionId": "analysis-analysis-prompt"
        },
        {
          "label": "내 판단",
          "actionId": "analysis-analysis-review"
        },
        {
          "label": "저장·다음",
          "actionId": "analysis-analysis-save-1"
        }
      ]
    },
    {
      "id": "design",
      "number": "02",
      "title": "교수학습 설계",
      "minutes": 25,
      "goal": "요구분석과 학습 목표·활동·평가의 연결",
      "provided": [
        "10_시나리오실습/03_설계개발/01_공통운영가정.md",
        "10_시나리오실습/03_설계개발/02_교수학습설계_조건.md"
      ],
      "previousOutputs": [
        "08_실습산출물/01_Enterprise/01_요구분석_내결과.md"
      ],
      "outputs": [
        "08_실습산출물/01_Enterprise/02_과정설계_내결과.md"
      ],
      "prompts": [
        "10_시나리오실습/06_프롬프트/02_과정설계.md"
      ],
      "checks": [
        "요구 ID와 목표·활동·평가의 연결",
        "4차시 각 180분과 현장 강의 시간 구분",
        "학습전략과 초보자 지원의 선정 근거 기록"
      ],
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/02_과정설계_예시.md"
      ],
      "learningFocus": {
        "decision": "목표 행동을 확인할 수 있는 활동과 평가",
        "demonstration": "완성 예시·연습·피드백·수정의 설계 시연",
        "practice": "목표 한 개의 활동·확인 기준·지원 조건 대조"
      },
      "recoveryCopies": [
        {
          "source": "10_시나리오실습/07_예시결과/02_과정설계_예시.md",
          "target": "08_실습산출물/01_Enterprise/02_과정설계_내결과.md"
        }
      ],
      "label": "설계",
      "actions": [
        {
          "id": "design-design-start",
          "type": "phase",
          "title": "새 대화에서 단계별 분석 시작",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽는다. 새 대화를 연다. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 전송한다.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했다.",
          "phase": {
            "id": "design",
            "title": "교수학습 설계",
            "path": "10_시나리오실습/06_프롬프트/02_과정설계.md",
            "provided": [
              "10_시나리오실습/03_설계개발/01_공통운영가정.md",
              "10_시나리오실습/03_설계개발/02_교수학습설계_조건.md"
            ],
            "previousOutputs": [
              "08_실습산출물/01_Enterprise/01_요구분석_내결과.md"
            ],
            "previousOutputChoices": [],
            "outputs": [
              "08_실습산출물/01_Enterprise/02_과정설계_내결과.md"
            ],
            "outputChoices": []
          }
        },
        {
          "id": "design-design-own-1",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "01_요구분석_내결과.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/01_요구분석_내결과.md",
          "own": true,
          "phaseTitle": "교수학습 설계"
        },
        {
          "id": "design-design-input-1",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "01_공통운영가정.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/03_설계개발/01_공통운영가정.md",
          "own": false,
          "real": false,
          "phaseTitle": "교수학습 설계",
          "inputNumber": 1,
          "inputTotal": 2
        },
        {
          "id": "design-design-input-2",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "02_교수학습설계_조건.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/03_설계개발/02_교수학습설계_조건.md",
          "own": false,
          "real": false,
          "phaseTitle": "교수학습 설계",
          "inputNumber": 2,
          "inputTotal": 2
        },
        {
          "id": "design-design-prompt",
          "type": "prompt",
          "title": "프롬프트 입력 및 전송",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣는다. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 누른다.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 준다. 파일이 없다는 답변이면 해당 파일부터 다시 첨부한다.",
          "promptPath": "10_시나리오실습/06_프롬프트/02_과정설계.md",
          "provided": [
            "10_시나리오실습/03_설계개발/01_공통운영가정.md",
            "10_시나리오실습/03_설계개발/02_교수학습설계_조건.md"
          ],
          "previousOutputs": [
            "08_실습산출물/01_Enterprise/01_요구분석_내결과.md"
          ],
          "previousOutputChoices": [],
          "formatChoice": false,
          "requestBrief": {
            "ai": "요구분석과 목표·활동·평가 연결, 학습전략과 초보자 지원 제안",
            "learner": "활동 결과로 목표 달성을 확인할 수 있는지 검토"
          }
        },
        {
          "id": "design-design-review",
          "type": "review",
          "title": "초안의 근거와 해석 검토",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인한다. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 기록한다.",
          "expected": "근거를 대조하고 수정 사항·추가 확인 질문을 기록했다.",
          "checks": [
            "요구 ID와 목표·활동·평가의 연결",
            "4차시 각 180분과 현장 특강 시간 구분",
            "내용 특성에 맞는 학습전략과 초보자 지원 선정"
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/02_과정설계.md"
        },
        {
          "id": "design-design-save-1",
          "type": "save",
          "title": "결과 파일 저장",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮긴다. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 된다.",
          "expected": "02_과정설계_내결과.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있다.",
          "path": "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인한다. 확장자는 .md로 설정하고 코드 블록 표시를 제외한 본문을 저장한다. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장한다."
        },
        {
          "id": "design-handoff",
          "type": "handoff",
          "title": "다음 단계의 입력 파일 확인",
          "location": "내 PC · 결과 폴더",
          "body": "저장한 결과 파일을 다시 열어 검토하고 다음 단계의 새 대화에 첨부한다.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했다.",
          "checks": [
            "요구 ID와 목표·활동·평가의 연결",
            "4차시 각 180분과 현장 강의 시간 구분",
            "학습전략과 초보자 지원의 선정 근거 기록"
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/02_과정설계_내결과.md"
          ],
          "outputChoices": [],
          "nextStage": "학습 콘텐츠 제작과 검토",
          "breakMinutes": 0
        }
      ],
      "milestones": [
        {
          "label": "자료 첨부",
          "actionId": "design-design-start"
        },
        {
          "label": "프롬프트",
          "actionId": "design-design-prompt"
        },
        {
          "label": "내 판단",
          "actionId": "design-design-review"
        },
        {
          "label": "저장·다음",
          "actionId": "design-design-save-1"
        }
      ]
    },
    {
      "id": "development",
      "number": "03",
      "title": "학습 콘텐츠 제작과 검토",
      "minutes": 30,
      "goal": "선정한 목표를 설명·연습·평가하는 HTML 또는 PowerPoint 제작",
      "provided": [
        "10_시나리오실습/03_설계개발/03_학습콘텐츠_제작기준.md",
        "10_시나리오실습/03_설계개발/05_학습용업무사례.md"
      ],
      "previousOutputs": [
        "08_실습산출물/01_Enterprise/02_과정설계_내결과.md"
      ],
      "outputs": [
        "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md"
      ],
      "outputChoices": [
        {
          "label": "학습 콘텐츠 형식 하나",
          "oneOf": [
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx"
          ]
        }
      ],
      "prompts": [
        "10_시나리오실습/06_프롬프트/03_콘텐츠제작.md"
      ],
      "checks": [
        "설계 목표와 학습 활동의 일치",
        "PPTX 또는 HTML 파일의 실제 열람",
        "설계 변경·수정 결과·미검증 항목 기록"
      ],
      "breakAfterMinutes": 10,
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/03_콘텐츠제작_기록예시.md",
        "10_시나리오실습/09_완성예시/01_학습콘텐츠_예시.html"
      ],
      "learningFocus": {
        "decision": "실제 학습 행동과 피드백의 작동 여부",
        "demonstration": "콘텐츠 사용 후 한 부분 수정 시연",
        "practice": "학습 활동 수행 후 수정본의 변경 내용 기록"
      },
      "recoveryCopies": [
        {
          "source": "10_시나리오실습/07_예시결과/03_콘텐츠제작_기록예시.md",
          "target": "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md"
        },
        {
          "source": "10_시나리오실습/09_완성예시/01_학습콘텐츠_예시.html",
          "target": "08_실습산출물/01_Enterprise/03_학습콘텐츠.html"
        }
      ],
      "label": "개발",
      "actions": [
        {
          "id": "development-development-start",
          "type": "phase",
          "title": "새 대화에서 단계별 분석 시작",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽는다. 새 대화를 연다. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 전송한다.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했다.",
          "phase": {
            "id": "development",
            "title": "학습 콘텐츠 제작과 검토",
            "path": "10_시나리오실습/06_프롬프트/03_콘텐츠제작.md",
            "provided": [
              "10_시나리오실습/03_설계개발/03_학습콘텐츠_제작기준.md",
              "10_시나리오실습/03_설계개발/05_학습용업무사례.md"
            ],
            "previousOutputs": [
              "08_실습산출물/01_Enterprise/02_과정설계_내결과.md"
            ],
            "previousOutputChoices": [],
            "outputs": [
              "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md"
            ],
            "outputChoices": [
              {
                "label": "학습 콘텐츠 형식 하나",
                "oneOf": [
                  "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
                  "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx"
                ]
              }
            ]
          }
        },
        {
          "id": "development-development-own-1",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "02_과정설계_내결과.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
          "own": true,
          "phaseTitle": "학습 콘텐츠 제작과 검토"
        },
        {
          "id": "development-development-input-1",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "03_학습콘텐츠_제작기준.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/03_설계개발/03_학습콘텐츠_제작기준.md",
          "own": false,
          "real": false,
          "phaseTitle": "학습 콘텐츠 제작과 검토",
          "inputNumber": 1,
          "inputTotal": 2
        },
        {
          "id": "development-development-input-2",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "05_학습용업무사례.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/03_설계개발/05_학습용업무사례.md",
          "own": false,
          "real": false,
          "phaseTitle": "학습 콘텐츠 제작과 검토",
          "inputNumber": 2,
          "inputTotal": 2
        },
        {
          "id": "development-development-prompt",
          "type": "prompt",
          "title": "프롬프트 입력 및 전송",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣는다. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 누른다.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 준다. 파일이 없다는 답변이면 해당 파일부터 다시 첨부한다.",
          "promptPath": "10_시나리오실습/06_프롬프트/03_콘텐츠제작.md",
          "provided": [
            "10_시나리오실습/03_설계개발/03_학습콘텐츠_제작기준.md",
            "10_시나리오실습/03_설계개발/05_학습용업무사례.md"
          ],
          "previousOutputs": [
            "08_실습산출물/01_Enterprise/02_과정설계_내결과.md"
          ],
          "previousOutputChoices": [],
          "formatChoice": true,
          "requestBrief": {
            "ai": "선정한 구간의 콘텐츠와 제작 기록 작성",
            "learner": "활동 사용 후 수정 사항 선정, 수정본 재확인"
          }
        },
        {
          "id": "development-development-review",
          "type": "review",
          "title": "초안의 근거와 해석 검토",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인한다. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 기록한다.",
          "expected": "근거를 대조하고 수정 사항·추가 확인 질문을 기록했다.",
          "checks": [
            "설계 목표와 실제 학습 행동의 일치",
            "상황·예시·활동·확인 기준의 구분",
            "설계 변경 사항과 미검증 항목 기록"
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/03_콘텐츠제작.md"
        },
        {
          "id": "development-development-save-1",
          "type": "save",
          "title": "결과 파일 저장",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮긴다. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 된다.",
          "expected": "03_콘텐츠제작_내기록.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있다.",
          "path": "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인한다. 확장자는 .md로 설정하고 코드 블록 표시를 제외한 본문을 저장한다. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장한다."
        },
        {
          "id": "development-development-save-choice-1",
          "type": "savechoice",
          "title": "콘텐츠 파일의 동작 확인",
          "location": "내 PC · 브라우저 또는 PowerPoint",
          "body": "제작 기록과 콘텐츠를 같은 폴더에 저장하고 학습 활동을 수행한다.",
          "expected": "HTML 또는 PPTX를 실제로 열어 본 결과와 남은 문제를 제작 기록에 남겼다.",
          "choices": [
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx"
          ]
        },
        {
          "id": "development-revise-content",
          "type": "instruction",
          "title": "콘텐츠 수정 요청",
          "location": "실제로 연 콘텐츠 → ChatGPT의 제작 대화",
          "body": "앞 화면에서 직접 해본 활동 하나를 선택한다. 질문을 더 분명하게 하거나, 예시를 보기 전에 생각할 시간을 주거나, 피드백을 읽기 쉽게 수정한다. 아래 요청문의 대괄호를 내가 본 장면과 원하는 변경으로 채워서 전송한다.",
          "expected": "실제 관찰한 한 부분의 수정 요청을 보냈고, 수정된 콘텐츠 파일과 제작 기록을 받았다.",
          "copy": "지금 콘텐츠의 [실제로 열어 본 화면과 직접 한 행동]에서 [실제로 나온 결과]를 확인했다. [바꾸려는 설명·선택지·피드백 한 가지]를 [이유] 때문에 고치고 싶습니다. 목표와 완료 기준은 유지하면서 이 변경을 반영한다. 무엇을 바꿨는지 설명하고, 실제 콘텐츠 파일과 03_콘텐츠제작_내기록.md를 함께 갱신한다. 수정본에서 내가 다시 해 볼 행동과 기대 결과를 알린다. 재확인 결과는 내가 기록할 수 있도록 빈칸으로 둔다.",
          "note": "업무 사례나 질문 한 개를 내 설계에 맞게 수정하고 변경 결과를 확인한다."
        },
        {
          "id": "development-reopen-content",
          "type": "instruction",
          "title": "수정본의 동일 활동 재확인",
          "location": "내 PC · 브라우저 또는 PowerPoint",
          "body": "수정본을 내려받아 열고 방금 바꾼 활동을 다시 수행한다. 설명·선택·입력·피드백 중 무엇이 달라졌는지 확인한다. 03_콘텐츠제작_내기록.md에 수정 전후 차이와 남은 문제를 기록하고 저장한다.",
          "expected": "수정본을 다시 열어 확인했고, 실제 관찰한 차이가 제작 기록에 남아 있다."
        },
        {
          "id": "development-handoff",
          "type": "handoff",
          "title": "다음 단계의 입력 파일 확인",
          "location": "내 PC · 결과 폴더",
          "body": "저장한 결과 파일을 다시 열어 검토하고 다음 단계의 새 대화에 첨부한다.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했다.",
          "checks": [
            "설계 목표와 학습 활동의 일치",
            "PPTX 또는 HTML 파일의 실제 열람",
            "설계 변경·수정 결과·미검증 항목 기록"
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md"
          ],
          "outputChoices": [
            {
              "label": "학습 콘텐츠 형식 하나",
              "oneOf": [
                "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
                "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx"
              ]
            }
          ],
          "nextStage": "교육 운영 페이지 구성",
          "breakMinutes": 10
        }
      ],
      "milestones": [
        {
          "label": "자료 첨부",
          "actionId": "development-development-start"
        },
        {
          "label": "프롬프트",
          "actionId": "development-development-prompt"
        },
        {
          "label": "내 판단",
          "actionId": "development-development-review"
        },
        {
          "label": "열고 수정",
          "actionId": "development-development-save-choice-1"
        },
        {
          "label": "다음 준비",
          "actionId": "development-handoff"
        }
      ]
    },
    {
      "id": "operations",
      "number": "04",
      "title": "교육 운영 페이지 구성",
      "minutes": 25,
      "goal": "콘텐츠·일정·질문·기록을 연결한 운영 화면 제작",
      "provided": [
        "10_시나리오실습/03_설계개발/01_공통운영가정.md",
        "10_시나리오실습/04_운영데이터/07_운영종료_스냅샷.csv",
        "10_시나리오실습/04_운영데이터/05_차시별출결_기록.csv",
        "10_시나리오실습/04_운영데이터/06_질문과과제_운영기록.csv",
        "10_시나리오실습/08_실시간게시판/00_실행안내.md"
      ],
      "previousOutputs": [
        "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
        "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md"
      ],
      "previousOutputChoices": [
        {
          "label": "앞 단계에서 만든 콘텐츠 하나",
          "oneOf": [
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx"
          ]
        }
      ],
      "outputs": [
        "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
        "08_실습산출물/01_Enterprise/04_운영페이지.html"
      ],
      "prompts": [
        "10_시나리오실습/06_프롬프트/04_교육운영.md"
      ],
      "checks": [
        "과정 ID·일정·집계 분모의 일치",
        "미연결 상태와 실제 서버 연결 구분",
        "가상 운영 기록과 직접 시험 기록의 구분"
      ],
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/04_운영일지_예시.md",
        "10_시나리오실습/09_완성예시/02_운영페이지_예시.html"
      ],
      "learningFocus": {
        "decision": "교육 안내와 참여 기록의 연결",
        "demonstration": "공유 서버 실행 및 두 화면의 질문·답변 시연",
        "practice": "콘텐츠 링크·질문·답변 전달과 관찰 범위 기록"
      },
      "recoveryCopies": [
        {
          "source": "10_시나리오실습/07_예시결과/04_운영일지_예시.md",
          "target": "08_실습산출물/01_Enterprise/04_운영일지_내결과.md"
        },
        {
          "source": "10_시나리오실습/09_완성예시/02_운영페이지_예시.html",
          "target": "08_실습산출물/01_Enterprise/04_운영페이지.html"
        }
      ],
      "label": "운영",
      "actions": [
        {
          "id": "operations-operations-start",
          "type": "phase",
          "title": "새 대화에서 단계별 분석 시작",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽는다. 새 대화를 연다. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 전송한다.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했다.",
          "phase": {
            "id": "operations",
            "title": "교육 운영 페이지 구성",
            "path": "10_시나리오실습/06_프롬프트/04_교육운영.md",
            "provided": [
              "10_시나리오실습/03_설계개발/01_공통운영가정.md",
              "10_시나리오실습/04_운영데이터/07_운영종료_스냅샷.csv",
              "10_시나리오실습/04_운영데이터/05_차시별출결_기록.csv",
              "10_시나리오실습/04_운영데이터/06_질문과과제_운영기록.csv",
              "10_시나리오실습/08_실시간게시판/00_실행안내.md"
            ],
            "previousOutputs": [
              "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
              "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md"
            ],
            "previousOutputChoices": [
              {
                "label": "앞 단계에서 만든 콘텐츠 하나",
                "oneOf": [
                  "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
                  "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx"
                ]
              }
            ],
            "outputs": [
              "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
              "08_실습산출물/01_Enterprise/04_운영페이지.html"
            ],
            "outputChoices": []
          }
        },
        {
          "id": "operations-operations-own-1",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "02_과정설계_내결과.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
          "own": true,
          "phaseTitle": "교육 운영 페이지 구성"
        },
        {
          "id": "operations-operations-own-2",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "03_콘텐츠제작_내기록.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md",
          "own": true,
          "phaseTitle": "교육 운영 페이지 구성"
        },
        {
          "id": "operations-operations-choice-1",
          "type": "choice",
          "title": "제작한 콘텐츠 파일 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 만든 HTML 또는 PowerPoint 파일을 선택한다.",
          "expected": "내가 열어 본 콘텐츠 파일 하나가 첨부되었다.",
          "choices": [
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx"
          ]
        },
        {
          "id": "operations-operations-input-1",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "01_공통운영가정.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/03_설계개발/01_공통운영가정.md",
          "own": false,
          "real": false,
          "phaseTitle": "교육 운영 페이지 구성",
          "inputNumber": 1,
          "inputTotal": 5
        },
        {
          "id": "operations-operations-input-2",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "07_운영종료_스냅샷.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/04_운영데이터/07_운영종료_스냅샷.csv",
          "own": false,
          "real": false,
          "phaseTitle": "교육 운영 페이지 구성",
          "inputNumber": 2,
          "inputTotal": 5
        },
        {
          "id": "operations-operations-input-3",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "05_차시별출결_기록.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/04_운영데이터/05_차시별출결_기록.csv",
          "own": false,
          "real": false,
          "phaseTitle": "교육 운영 페이지 구성",
          "inputNumber": 3,
          "inputTotal": 5
        },
        {
          "id": "operations-operations-input-4",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "06_질문과과제_운영기록.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/04_운영데이터/06_질문과과제_운영기록.csv",
          "own": false,
          "real": false,
          "phaseTitle": "교육 운영 페이지 구성",
          "inputNumber": 4,
          "inputTotal": 5
        },
        {
          "id": "operations-operations-input-5",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "00_실행안내.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/08_실시간게시판/00_실행안내.md",
          "own": false,
          "real": false,
          "phaseTitle": "교육 운영 페이지 구성",
          "inputNumber": 5,
          "inputTotal": 5
        },
        {
          "id": "operations-operations-prompt",
          "type": "prompt",
          "title": "프롬프트 입력 및 전송",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣는다. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 누른다.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 준다. 파일이 없다는 답변이면 해당 파일부터 다시 첨부한다.",
          "promptPath": "10_시나리오실습/06_프롬프트/04_교육운영.md",
          "provided": [
            "10_시나리오실습/03_설계개발/01_공통운영가정.md",
            "10_시나리오실습/04_운영데이터/07_운영종료_스냅샷.csv",
            "10_시나리오실습/04_운영데이터/05_차시별출결_기록.csv",
            "10_시나리오실습/04_운영데이터/06_질문과과제_운영기록.csv",
            "10_시나리오실습/08_실시간게시판/00_실행안내.md"
          ],
          "previousOutputs": [
            "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
            "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md"
          ],
          "previousOutputChoices": [
            {
              "label": "앞 단계에서 만든 콘텐츠 하나",
              "oneOf": [
                "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
                "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx"
              ]
            }
          ],
          "formatChoice": false,
          "requestBrief": {
            "ai": "콘텐츠·운영 자료를 연결한 페이지와 운영일지 작성",
            "learner": "콘텐츠 링크와 공유 게시판의 실제 동작 확인"
          }
        },
        {
          "id": "operations-operations-review",
          "type": "review",
          "title": "초안의 근거와 해석 검토",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인한다. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 기록한다.",
          "expected": "근거를 대조하고 수정 사항·추가 확인 질문을 기록했다.",
          "checks": [
            "과정 ID·일정·운영 집계 분모의 일치",
            "서버 미연결 시 연결 전 상태 표시",
            "가상 운영 기록과 직접 시연 기록의 구분"
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/04_교육운영.md"
        },
        {
          "id": "operations-operations-save-1",
          "type": "save",
          "title": "결과 파일 저장",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮긴다. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 된다.",
          "expected": "04_운영일지_내결과.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있다.",
          "path": "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인한다. 확장자는 .md로 설정하고 코드 블록 표시를 제외한 본문을 저장한다. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장한다."
        },
        {
          "id": "operations-operations-save-2",
          "type": "save",
          "title": "결과 파일 저장",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮긴다. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 된다.",
          "expected": "04_운영페이지.html 파일을 실제로 저장했고 VS Code에서 다시 열 수 있다.",
          "path": "08_실습산출물/01_Enterprise/04_운영페이지.html",
          "note": "저장 대화상자의 파일 형식과 이름을 확인한다. 확장자는 .md로 설정하고 코드 블록 표시를 제외한 본문을 저장한다. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장한다."
        },
        {
          "id": "operations-open-page",
          "type": "instruction",
          "title": "운영 페이지 실행",
          "location": "내 PC · 파일 탐색기",
          "body": "08_실습산출물/01_Enterprise 폴더에서 04_운영페이지.html을 찾아 더블클릭한다. 코드만 보이면 파일을 브라우저로 연다.",
          "expected": "과정 이름·일정·출결·질문과 게시판 연결 상태가 표시된다.",
          "path": "08_실습산출물/01_Enterprise/04_운영페이지.html",
          "own": true
        },
        {
          "id": "operations-open-content",
          "type": "instruction",
          "title": "학습 콘텐츠 연결 확인",
          "location": "내가 만든 운영 페이지 · 콘텐츠 링크",
          "body": "학습자가 누를 콘텐츠 링크를 선택한다. 앞 단계에서 만든 HTML 또는 PPTX가 열리는지 확인한다. 연결되지 않으면 같은 폴더의 실제 파일명과 상대경로를 ChatGPT에 전달하여 수정을 요청한다.",
          "expected": "내 콘텐츠를 열 수 있고, 실제로 본 결과를 운영일지에 추가했다."
        },
        {
          "id": "operations-board-structure",
          "type": "instruction",
          "title": "공유 게시판의 전달 구조 확인",
          "location": "강사 시연 · 공유 게시판",
          "body": "강사가 제공된 서버를 켜는 과정을 먼저 시연한다. A 화면에서 등록한 질문을 서버가 저장하고, 같은 주소에 접속한 B 화면에 전달한다. 학습자는 자신의 운영 페이지에 게시판 주소를 연결하고 질문·답변을 직접 확인한다.",
          "expected": "강사가 준비할 공유 서버와 내가 연결·확인할 운영 화면을 구분할 수 있다.",
          "path": "10_시나리오실습/08_실시간게시판/00_실행안내.md",
          "note": "준비된 서버 코드를 실행하고 실제 여러 화면의 통신을 함께 검토한다. 공유 기능에는 강사가 실행한 서버 주소가 필요하다."
        },
        {
          "id": "operations-live-check",
          "type": "instruction",
          "title": "두 화면의 질문·답변 전달 확인",
          "location": "실행 중인 공유 게시판 · A와 B 화면",
          "body": "강사가 알려 준 게시판 주소에서 입장 코드로 입장한다. A가 질문을 쓰고 B 화면에 자동으로 나타나는지, B의 답변이 A에 돌아오는지 확인한다. CSV를 내려받아 운영일지에 관찰한 결과를 기록한다.",
          "expected": "같은 서버에 연결된 두 화면의 새 글·답변과 확인한 기기·브라우저를 기록했다.",
          "path": "10_시나리오실습/08_실시간게시판/00_실행안내.md",
          "note": "게시판 서버를 먼저 실행한다. 수업 중 작성한 글은 별도 CSV로 저장한다."
        },
        {
          "id": "operations-handoff",
          "type": "handoff",
          "title": "다음 단계의 입력 파일 확인",
          "location": "내 PC · 결과 폴더",
          "body": "저장한 결과 파일을 다시 열어 검토하고 다음 단계의 새 대화에 첨부한다.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했다.",
          "checks": [
            "과정 ID·일정·집계 분모의 일치",
            "미연결 상태와 실제 서버 연결 구분",
            "가상 운영 기록과 직접 시험 기록의 구분"
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
            "08_실습산출물/01_Enterprise/04_운영페이지.html"
          ],
          "outputChoices": [],
          "nextStage": "반응·행동 평가",
          "breakMinutes": 0
        }
      ],
      "milestones": [
        {
          "label": "자료 첨부",
          "actionId": "operations-operations-start"
        },
        {
          "label": "프롬프트",
          "actionId": "operations-operations-prompt"
        },
        {
          "label": "내 판단",
          "actionId": "operations-operations-review"
        },
        {
          "label": "연결 확인",
          "actionId": "operations-open-page"
        },
        {
          "label": "질문·답변",
          "actionId": "operations-live-check"
        },
        {
          "label": "다음 준비",
          "actionId": "operations-handoff"
        }
      ]
    },
    {
      "id": "evaluation",
      "number": "05",
      "title": "반응·행동 평가",
      "minutes": 35,
      "goal": "반응 설문과 다면 행동평가의 분석 및 해석",
      "provided": [
        "10_시나리오실습/05_평가/01_반응설문.csv",
        "10_시나리오실습/05_평가/05_변수와분석기준.md",
        "10_시나리오실습/05_평가/06_분석실행.py",
        "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv",
        "10_시나리오실습/05_평가/02_다면평가_원자료.csv",
        "10_시나리오실습/05_평가/03_리더시점_패널.csv",
        "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv"
      ],
      "previousOutputs": [
        "08_실습산출물/01_Enterprise/04_운영일지_내결과.md"
      ],
      "outputs": [
        "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md",
        "08_실습산출물/01_Enterprise/05_평가분석_내결과.md"
      ],
      "optionalOutputs": [
        "08_실습산출물/01_Enterprise/05_분석결과.zip",
        "08_실습산출물/01_Enterprise/05_분석결과/18_반응분포_시각화.html",
        "08_실습산출물/01_Enterprise/05_분석결과/19_DID변화_시각화.html"
      ],
      "prompts": [
        "10_시나리오실습/06_프롬프트/05_반응과텍스트분석.md",
        "10_시나리오실습/06_프롬프트/06_PSM_DID.md"
      ],
      "promptSteps": [
        {
          "id": "reaction",
          "title": "반응·의견 분석",
          "path": "10_시나리오실습/06_프롬프트/05_반응과텍스트분석.md",
          "provided": [
            "10_시나리오실습/05_평가/01_반응설문.csv",
            "10_시나리오실습/05_평가/05_변수와분석기준.md",
            "10_시나리오실습/05_평가/06_분석실행.py",
            "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv"
          ],
          "previousOutputs": [
            "08_실습산출물/01_Enterprise/04_운영일지_내결과.md"
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md"
          ]
        },
        {
          "id": "psm_did",
          "title": "PSM·DID 분석",
          "path": "10_시나리오실습/06_프롬프트/06_PSM_DID.md",
          "provided": [
            "10_시나리오실습/05_평가/02_다면평가_원자료.csv",
            "10_시나리오실습/05_평가/03_리더시점_패널.csv",
            "10_시나리오실습/05_평가/05_변수와분석기준.md",
            "10_시나리오실습/05_평가/06_분석실행.py",
            "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv",
            "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv"
          ],
          "previousOutputs": [
            "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
            "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md"
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/05_평가분석_내결과.md"
          ],
          "optionalProvided": [
            "10_시나리오실습/05_평가/04_주관식의견.csv"
          ]
        }
      ],
      "checks": [
        "반응 설문 응답률·분포·결측 확인",
        "주관식 분류와 원문 대조",
        "PSM·DID의 표본·시점·공변량·해석 조건 확인"
      ],
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/07_반응분석_작업메모_예시.md",
        "10_시나리오실습/07_예시결과/05_평가분석_예시.md",
        "10_시나리오실습/05_평가/08_분석결과/15_분석요약.json",
        "10_시나리오실습/05_평가/08_분석결과/18_반응분포_시각화.html",
        "10_시나리오실습/05_평가/08_분석결과/19_DID변화_시각화.html"
      ],
      "learningFocus": {
        "decision": "반응과 행동 변화의 차이 및 분석 범위",
        "demonstration": "실제 분석 결과의 그래프·표본·가정 검토 시연",
        "practice": "동일 표본의 변화량과 일반화 한계 기록"
      },
      "recoveryCopies": [
        {
          "source": "10_시나리오실습/07_예시결과/07_반응분석_작업메모_예시.md",
          "target": "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md"
        },
        {
          "source": "10_시나리오실습/07_예시결과/05_평가분석_예시.md",
          "target": "08_실습산출물/01_Enterprise/05_평가분석_내결과.md"
        }
      ],
      "optionalProvided": [
        "10_시나리오실습/05_평가/04_주관식의견.csv"
      ],
      "label": "평가",
      "actions": [
        {
          "id": "evaluation-reaction-start",
          "type": "phase",
          "title": "새 대화에서 반응 분석 시작",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽는다. 새 대화를 연다. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 전송한다.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했다.",
          "phase": {
            "id": "reaction",
            "title": "반응·의견 분석",
            "path": "10_시나리오실습/06_프롬프트/05_반응과텍스트분석.md",
            "provided": [
              "10_시나리오실습/05_평가/01_반응설문.csv",
              "10_시나리오실습/05_평가/05_변수와분석기준.md",
              "10_시나리오실습/05_평가/06_분석실행.py",
              "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv"
            ],
            "previousOutputs": [
              "08_실습산출물/01_Enterprise/04_운영일지_내결과.md"
            ],
            "outputs": [
              "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md"
            ]
          }
        },
        {
          "id": "evaluation-reaction-own-1",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "04_운영일지_내결과.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
          "own": true,
          "phaseTitle": "반응·의견 분석"
        },
        {
          "id": "evaluation-reaction-input-1",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "01_반응설문.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/05_평가/01_반응설문.csv",
          "own": false,
          "real": false,
          "phaseTitle": "반응·의견 분석",
          "inputNumber": 1,
          "inputTotal": 4
        },
        {
          "id": "evaluation-reaction-input-2",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "05_변수와분석기준.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/05_평가/05_변수와분석기준.md",
          "own": false,
          "real": false,
          "phaseTitle": "반응·의견 분석",
          "inputNumber": 2,
          "inputTotal": 4
        },
        {
          "id": "evaluation-reaction-input-3",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "06_분석실행.py 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/05_평가/06_분석실행.py",
          "own": false,
          "real": false,
          "phaseTitle": "반응·의견 분석",
          "inputNumber": 3,
          "inputTotal": 4
        },
        {
          "id": "evaluation-reaction-input-4",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "01_전체리더_참석현황.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv",
          "own": false,
          "real": false,
          "phaseTitle": "반응·의견 분석",
          "inputNumber": 4,
          "inputTotal": 4
        },
        {
          "id": "evaluation-reaction-prompt",
          "type": "prompt",
          "title": "프롬프트 입력 및 전송",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣는다. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 누른다.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 준다. 파일이 없다는 답변이면 해당 파일부터 다시 첨부한다.",
          "promptPath": "10_시나리오실습/06_프롬프트/05_반응과텍스트분석.md",
          "provided": [
            "10_시나리오실습/05_평가/01_반응설문.csv",
            "10_시나리오실습/05_평가/05_변수와분석기준.md",
            "10_시나리오실습/05_평가/06_분석실행.py",
            "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv"
          ],
          "previousOutputs": [
            "08_실습산출물/01_Enterprise/04_운영일지_내결과.md"
          ],
          "previousOutputChoices": [],
          "formatChoice": false,
          "requestBrief": {
            "ai": "반응 통계·분포 그래프·검토용 감정·주제 분류 작성",
            "learner": "그래프 분모 확인, 분류 결과와 원문 대조"
          }
        },
        {
          "id": "evaluation-reaction-review",
          "type": "review",
          "title": "초안의 근거와 해석 검토",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인한다. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 기록한다.",
          "expected": "근거를 대조하고 수정 사항·추가 확인 질문을 기록했다.",
          "checks": [
            "반응 설문 응답률·분포·결측 확인",
            "주관식 분류와 원문 대조",
            "반응분석 초안에 근거·내 판단·추가 확인 질문을 기록했다."
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/05_반응과텍스트분석.md"
        },
        {
          "id": "evaluation-reaction-chart",
          "type": "visualization",
          "title": "응답 분포와 평균의 해석 비교",
          "location": "내 PC · 브라우저의 분석 결과",
          "body": "ChatGPT가 실제로 만든 18_반응분포_시각화.html을 내려받아 브라우저에서 연다. 아래 질문에 답하고 내 해석을 작업 메모에 기록한다. 파일 생성이 안 됐다면 제공 예시를 읽은 범위를 구분해 기록한다.",
          "expected": "그래프의 축·분모·원표를 대조하고 해석을 기록했다.",
          "resultFile": "18_반응분포_시각화.html",
          "examplePath": "10_시나리오실습/05_평가/08_분석결과/18_반응분포_시각화.html",
          "questions": [
            "문항별 1~5점 분포, 유효 응답, 결측을 원표와 대조.",
            "평균만으로 설명하기 어려운 특징과 추가 확인 질문 기록."
          ]
        },
        {
          "id": "evaluation-reaction-save-1",
          "type": "save",
          "title": "결과 파일 저장",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮긴다. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 된다.",
          "expected": "05_반응분석_작업메모.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있다.",
          "path": "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인한다. 확장자는 .md로 설정하고 코드 블록 표시를 제외한 본문을 저장한다. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장한다."
        },
        {
          "id": "evaluation-psm_did-start",
          "type": "phase",
          "title": "새 대화에서 PSM·DID 분석 시작",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽는다. 새 대화를 연다. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 전송한다.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했다.",
          "phase": {
            "id": "psm_did",
            "title": "PSM·DID 분석",
            "path": "10_시나리오실습/06_프롬프트/06_PSM_DID.md",
            "provided": [
              "10_시나리오실습/05_평가/02_다면평가_원자료.csv",
              "10_시나리오실습/05_평가/03_리더시점_패널.csv",
              "10_시나리오실습/05_평가/05_변수와분석기준.md",
              "10_시나리오실습/05_평가/06_분석실행.py",
              "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv",
              "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv"
            ],
            "previousOutputs": [
              "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
              "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md"
            ],
            "outputs": [
              "08_실습산출물/01_Enterprise/05_평가분석_내결과.md"
            ],
            "optionalProvided": [
              "10_시나리오실습/05_평가/04_주관식의견.csv"
            ]
          }
        },
        {
          "id": "evaluation-compare-meaning",
          "type": "comparison",
          "title": "PSM과 DID의 비교 목적 확인",
          "location": "웹 안내 · 분석을 시작하기 전",
          "body": "PSM은 교육 전에 비교할 조건을 살펴보고, DID는 두 집단이 시간에 따라 얼마나 달라졌는지 검토한다. 같은 자료라도 두 방법이 답하는 질문은 다르다.",
          "expected": "누구를 비교할지 정하는 것과 변화량을 비교하는 것을 구분해 설명할 수 있다."
        },
        {
          "id": "evaluation-psm_did-own-1",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "04_운영일지_내결과.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
          "own": true,
          "phaseTitle": "PSM·DID 분석"
        },
        {
          "id": "evaluation-psm_did-own-2",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "05_반응분석_작업메모.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md",
          "own": true,
          "phaseTitle": "PSM·DID 분석"
        },
        {
          "id": "evaluation-psm_did-input-1",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "02_다면평가_원자료.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/05_평가/02_다면평가_원자료.csv",
          "own": false,
          "real": false,
          "phaseTitle": "PSM·DID 분석",
          "inputNumber": 1,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-input-2",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "03_리더시점_패널.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/05_평가/03_리더시점_패널.csv",
          "own": false,
          "real": false,
          "phaseTitle": "PSM·DID 분석",
          "inputNumber": 2,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-input-3",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "05_변수와분석기준.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/05_평가/05_변수와분석기준.md",
          "own": false,
          "real": false,
          "phaseTitle": "PSM·DID 분석",
          "inputNumber": 3,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-input-4",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "06_분석실행.py 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/05_평가/06_분석실행.py",
          "own": false,
          "real": false,
          "phaseTitle": "PSM·DID 분석",
          "inputNumber": 4,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-input-5",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "01_전체리더_사전명부.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv",
          "own": false,
          "real": false,
          "phaseTitle": "PSM·DID 분석",
          "inputNumber": 5,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-input-6",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "01_전체리더_참석현황.csv 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv",
          "own": false,
          "real": false,
          "phaseTitle": "PSM·DID 분석",
          "inputNumber": 6,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-prompt",
          "type": "prompt",
          "title": "프롬프트 입력 및 전송",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣는다. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 누른다.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 준다. 파일이 없다는 답변이면 해당 파일부터 다시 첨부한다.",
          "promptPath": "10_시나리오실습/06_프롬프트/06_PSM_DID.md",
          "provided": [
            "10_시나리오실습/05_평가/02_다면평가_원자료.csv",
            "10_시나리오실습/05_평가/03_리더시점_패널.csv",
            "10_시나리오실습/05_평가/05_변수와분석기준.md",
            "10_시나리오실습/05_평가/06_분석실행.py",
            "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv",
            "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv"
          ],
          "previousOutputs": [
            "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
            "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md"
          ],
          "previousOutputChoices": [],
          "formatChoice": false,
          "requestBrief": {
            "ai": "사전 특성을 고려한 매칭과 동일 표본의 변화량·조건부 구간 계산",
            "learner": "최종 분석 표본·변화량·해석 조건 확인"
          }
        },
        {
          "id": "evaluation-psm_did-review",
          "type": "review",
          "title": "초안의 근거와 해석 검토",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인한다. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 기록한다.",
          "expected": "근거를 대조하고 수정 사항·추가 확인 질문을 기록했다.",
          "checks": [
            "PSM·DID의 표본·시점·공변량·해석 조건 확인",
            "처치 이전 변수만으로 성향점수를 추정했다.",
            "잔여 불균형·결측·사전 경로와 평가자 민감도를 결과와 함께 읽었다."
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/06_PSM_DID.md"
        },
        {
          "id": "evaluation-psm_did-chart",
          "type": "visualization",
          "title": "동일 표본의 사전·사후 변화 검토",
          "location": "내 PC · 브라우저의 분석 결과",
          "body": "ChatGPT가 실제로 만든 19_DID변화_시각화.html을 내려받아 브라우저에서 연다. 아래 질문에 답하고 내 해석을 작업 메모에 기록한다. 파일 생성이 안 됐다면 제공 예시를 읽은 범위를 구분해 기록한다.",
          "expected": "그래프의 축·분모·원표를 대조하고 해석을 기록했다.",
          "resultFile": "19_DID변화_시각화.html",
          "examplePath": "10_시나리오실습/05_평가/08_분석결과/19_DID변화_시각화.html",
          "questions": [
            "두 시점의 완전 관측 표본 일치 여부 확인. 참석·불참 집단의 변화량과 차이를 원표와 대조.",
            "점수 차이·조건부 구간·전체 인원으로의 일반화 한계 기록."
          ]
        },
        {
          "id": "evaluation-psm_did-save-1",
          "type": "save",
          "title": "결과 파일 저장",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮긴다. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 된다.",
          "expected": "05_평가분석_내결과.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있다.",
          "path": "08_실습산출물/01_Enterprise/05_평가분석_내결과.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인한다. 확장자는 .md로 설정하고 코드 블록 표시를 제외한 본문을 저장한다. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장한다."
        },
        {
          "id": "evaluation-handoff",
          "type": "handoff",
          "title": "다음 단계의 입력 파일 확인",
          "location": "내 PC · 결과 폴더",
          "body": "저장한 결과 파일을 다시 열어 검토하고 다음 단계의 새 대화에 첨부한다.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했다.",
          "checks": [
            "반응 설문 응답률·분포·결측 확인",
            "주관식 분류와 원문 대조",
            "PSM·DID의 표본·시점·공변량·해석 조건 확인"
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md",
            "08_실습산출물/01_Enterprise/05_평가분석_내결과.md"
          ],
          "outputChoices": [],
          "nextStage": "결과보고서 작성",
          "breakMinutes": 0
        }
      ],
      "milestones": [
        {
          "label": "반응 자료",
          "actionId": "evaluation-reaction-start"
        },
        {
          "label": "반응 요청",
          "actionId": "evaluation-reaction-prompt"
        },
        {
          "label": "분포 그래프",
          "actionId": "evaluation-reaction-chart"
        },
        {
          "label": "PSM·DID 자료",
          "actionId": "evaluation-psm_did-start"
        },
        {
          "label": "PSM·DID 요청",
          "actionId": "evaluation-psm_did-prompt"
        },
        {
          "label": "변화 그래프",
          "actionId": "evaluation-psm_did-chart"
        },
        {
          "label": "저장·다음",
          "actionId": "evaluation-psm_did-save-1"
        }
      ]
    },
    {
      "id": "report",
      "number": "06",
      "title": "결과보고서 작성",
      "minutes": 20,
      "goal": "단계별 근거·결과·판단·개선 조치의 통합",
      "provided": [
        "10_시나리오실습/03_설계개발/01_공통운영가정.md",
        "10_시나리오실습/03_설계개발/04_최종보고서_구조.md"
      ],
      "previousOutputs": [
        "08_실습산출물/01_Enterprise/01_요구분석_내결과.md",
        "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
        "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md",
        "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
        "08_실습산출물/01_Enterprise/05_평가분석_내결과.md"
      ],
      "outputs": [
        "08_실습산출물/01_Enterprise/06_최종결과보고서.md"
      ],
      "optionalOutputs": [
        "08_실습산출물/01_Enterprise/06_최종결과보고서.docx"
      ],
      "optionalPreviousOutputs": [
        "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
        "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx",
        "08_실습산출물/01_Enterprise/04_운영페이지.html",
        "08_실습산출물/01_Enterprise/05_분석결과.zip"
      ],
      "prompts": [
        "10_시나리오실습/06_프롬프트/07_최종결과보고.md"
      ],
      "checks": [
        "요구분석부터 개선 제안까지 근거 연결",
        "사용 자료·실행 결과·후속 과제 확인",
        "분모·출처·해석 조건·인용 위치 확인"
      ],
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/06_최종결과보고_예시.md"
      ],
      "learningFocus": {
        "decision": "결론의 근거와 후속 조치의 구체성",
        "demonstration": "단계별 산출물을 연결한 결과보고 시연",
        "practice": "결론 한 개의 근거·분모·미확인 사항 대조"
      },
      "recoveryCopies": [
        {
          "source": "10_시나리오실습/07_예시결과/06_최종결과보고_예시.md",
          "target": "08_실습산출물/01_Enterprise/06_최종결과보고서.md"
        }
      ],
      "label": "결과보고",
      "actions": [
        {
          "id": "report-report-start",
          "type": "phase",
          "title": "새 대화에서 단계별 분석 시작",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽는다. 새 대화를 연다. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 전송한다.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했다.",
          "phase": {
            "id": "report",
            "title": "결과보고서 작성",
            "path": "10_시나리오실습/06_프롬프트/07_최종결과보고.md",
            "provided": [
              "10_시나리오실습/03_설계개발/01_공통운영가정.md",
              "10_시나리오실습/03_설계개발/04_최종보고서_구조.md"
            ],
            "previousOutputs": [
              "08_실습산출물/01_Enterprise/01_요구분석_내결과.md",
              "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
              "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md",
              "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
              "08_실습산출물/01_Enterprise/05_평가분석_내결과.md"
            ],
            "previousOutputChoices": [],
            "outputs": [
              "08_실습산출물/01_Enterprise/06_최종결과보고서.md"
            ],
            "outputChoices": []
          }
        },
        {
          "id": "report-report-own-1",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "01_요구분석_내결과.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/01_요구분석_내결과.md",
          "own": true,
          "phaseTitle": "결과보고서 작성"
        },
        {
          "id": "report-report-own-2",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "02_과정설계_내결과.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
          "own": true,
          "phaseTitle": "결과보고서 작성"
        },
        {
          "id": "report-report-own-3",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "03_콘텐츠제작_내기록.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md",
          "own": true,
          "phaseTitle": "결과보고서 작성"
        },
        {
          "id": "report-report-own-4",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "04_운영일지_내결과.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
          "own": true,
          "phaseTitle": "결과보고서 작성"
        },
        {
          "id": "report-report-own-5",
          "type": "attachment",
          "title": "이전 단계의 산출물 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이다. 파일 선택창에서 이 파일을 찾아 첨부한다. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 완료한다.",
          "expected": "05_평가분석_내결과.md 파일명이 현재 대화의 입력창에 표시된다.",
          "path": "08_실습산출물/01_Enterprise/05_평가분석_내결과.md",
          "own": true,
          "phaseTitle": "결과보고서 작성"
        },
        {
          "id": "report-report-input-1",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "01_공통운영가정.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/03_설계개발/01_공통운영가정.md",
          "own": false,
          "real": false,
          "phaseTitle": "결과보고서 작성",
          "inputNumber": 1,
          "inputTotal": 2
        },
        {
          "id": "report-report-input-2",
          "type": "attachment",
          "title": "추가 입력 자료 첨부",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택한다. 이미 붙인 파일은 그대로 둔다.",
          "expected": "04_최종보고서_구조.md 파일명이 입력창에 추가되었다.",
          "path": "10_시나리오실습/03_설계개발/04_최종보고서_구조.md",
          "own": false,
          "real": false,
          "phaseTitle": "결과보고서 작성",
          "inputNumber": 2,
          "inputTotal": 2
        },
        {
          "id": "report-report-prompt",
          "type": "prompt",
          "title": "프롬프트 입력 및 전송",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣는다. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 누른다.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 준다. 파일이 없다는 답변이면 해당 파일부터 다시 첨부한다.",
          "promptPath": "10_시나리오실습/06_프롬프트/07_최종결과보고.md",
          "provided": [
            "10_시나리오실습/03_설계개발/01_공통운영가정.md",
            "10_시나리오실습/03_설계개발/04_최종보고서_구조.md"
          ],
          "previousOutputs": [
            "08_실습산출물/01_Enterprise/01_요구분석_내결과.md",
            "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
            "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md",
            "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
            "08_실습산출물/01_Enterprise/05_평가분석_내결과.md"
          ],
          "previousOutputChoices": [],
          "formatChoice": false,
          "requestBrief": {
            "ai": "단계별 근거·결과·한계·개선 조치 통합",
            "learner": "결론의 근거·분모·미확인 사항을 이전 결과와 대조"
          }
        },
        {
          "id": "report-report-review",
          "type": "review",
          "title": "초안의 근거와 해석 검토",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인한다. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 기록한다.",
          "expected": "근거를 대조하고 수정 사항·추가 확인 질문을 기록했다.",
          "checks": [
            "요구분석부터 개선 제안까지의 근거 연결",
            "사용 자료·실행 결과·후속 과제 확인",
            "수치의 분모·출처·해석 범위·인용 위치 확인"
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/07_최종결과보고.md"
        },
        {
          "id": "report-report-save-1",
          "type": "save",
          "title": "결과 파일 저장",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮긴다. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 된다.",
          "expected": "06_최종결과보고서.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있다.",
          "path": "08_실습산출물/01_Enterprise/06_최종결과보고서.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인한다. 확장자는 .md로 설정하고 코드 블록 표시를 제외한 본문을 저장한다. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장한다."
        },
        {
          "id": "report-handoff",
          "type": "handoff",
          "title": "요구분석부터 결과보고까지 연결 확인",
          "location": "내 PC · 결과 폴더",
          "body": "최종 보고서를 다시 열고 요구·목표·콘텐츠·운영·평가·개선 제안이 같은 사례로 이어지는지 확인한다. 사용한 예시와 실행 결과·후속 과제를 기록한다.",
          "expected": "문서의 본문·표·근거가 읽히고, 다음 실무에서 확인할 질문까지 정리했다.",
          "checks": [
            "요구분석부터 개선 제안까지 근거 연결",
            "사용 자료·실행 결과·후속 과제 확인",
            "분모·출처·해석 조건·인용 위치 확인"
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/06_최종결과보고서.md"
          ],
          "outputChoices": [],
          "nextStage": null,
          "breakMinutes": 0
        }
      ],
      "milestones": [
        {
          "label": "자료 첨부",
          "actionId": "report-report-start"
        },
        {
          "label": "프롬프트",
          "actionId": "report-report-prompt"
        },
        {
          "label": "내 판단",
          "actionId": "report-report-review"
        },
        {
          "label": "저장·다음",
          "actionId": "report-report-save-1"
        }
      ]
    }
  ],
  "prompts": {
    "10_시나리오실습/06_프롬프트/09_첨부확인.md": {
      "path": "10_시나리오실습/06_프롬프트/09_첨부확인.md",
      "text": "첨부한 02_교육요구_요청.csv를 읽고 다음 항목을 확인한다.\n\n1. 파일명, 자료 행 수(제목 행 제외), 열 이름, course_id.\n2. 첫 행의 request_id와 fictional_request.\n3. is_synthetic의 의미와 이 자료의 사용 목적.\n\n파일 읽기에 실패하면 멈춘 지점과 필요한 조치를 알린다. 이번 응답은 첨부 파일 확인 항목으로 구성한다.",
      "revision": "",
      "sourceSha256": "c236654ecad79c4fd5717a5b2a4ad803b6b15d9f5be4ed6b17e8941f0134f950"
    },
    "10_시나리오실습/06_프롬프트/01_요구분석.md": {
      "path": "10_시나리오실습/06_프롬프트/01_요구분석.md",
      "text": "출력 문체: 산출 보고서·설계안·분석 메모·제작 및 운영 기록은 전문적인 명사형 개조식. 결론 우선, 핵심 판단·근거 수치·실행 조치의 항목별 구분, 명사구 소제목·표 구성. 원문 인용·출처·표본·단위·분모·해석 조건 유지.\n\n당신은 HRD 요구분석 담당자이다. 첨부 자료를 읽고 가상 과정 SYN_COURSE_AI_LEADER_2027_01의 요구분석 초안을 작성한다. 기획 기준일은 2027-07-27, 외부 원문 확인일은 2026-12-01이다.\n\n필수 파일: 00_시나리오와파일안내.md, 00_자료읽기안내.md, 01_ILO_생성형AI와일자리_2025_원문발췌.txt, 02_OECD_AI역량과훈련_2025_원문발췌.txt, 03_고용노동부_AI기초역량_2026.txt, 01_전체리더_사전명부.csv, 02_교육요구_요청.csv, 03_학습자니즈_설문.csv, 04_인터뷰.csv. 누락·읽기 오류가 있으면 해당 파일을 요청하고, 모두 읽은 뒤 분석한다.\n\n1. 외부 환경: 교육 기획에 관련된 변화 3가지를 정리한다. 출처 ID·원문 구간·발표일을 붙이고, 각 자료의 대상과 측정 의미를 설명한다. ILO의 직무 노출, OECD의 훈련 공급, 고용노동부의 교육 지침을 각각 해당 범위에서 해석한다.\n2. 조직·업무·학습자: 명부 인원, 설문 응답자·모집단·결측을 집계한다. 중요도·자신감·학습 여건은 자기보고로 해석하고 중요도와 자신감의 차이를 탐색용 지표로 사용한다. 요청 ID·need_id·인터뷰 ID를 연결해 일치하는 의견과 상충하는 의견을 정리한다.\n3. 수행 격차와 원인: 기대 행동, 현재 관찰·보고된 상태, 근거, 추가 확인 사항을 표로 작성한다. 지식·절차·판단·대인 행동의 연습 필요와 시간·권한·자료 접근·업무 절차·상사 지원의 개선 필요를 검토한다.\n4. 우선순위: 필요 항목에 N01부터 ID를 부여한다. 업무 영향·대상 범위·교육을 통한 개선 가능성·근거의 충분성을 낮음·중간·높음과 이유로 평가한다. 점수를 사용하면 기준·가중치를 먼저 제시하고, 자료가 부족한 항목은 ‘확인 필요’로 표시한다. 우선 추진 항목과 보류 항목을 제안한다.\n5. 대응: 연습할 행동, 교육 외 조치, 담당 역할, 추가 확인 질문을 정리한다. 예산·정책·사업 효과에 관한 가정은 해당 제안에 표시한다.\n6. 설계 전달사항: 우선 행동, 대상별 차이, 사전지식, 지원, 제약, 평가 질문을 요약한다. O1 판단·O2 코칭·O3 협업·O4 책임 있는 AI와 연결하고 추가 목표가 필요한 요구를 별도로 제시한다.\n\n결과 순서: 요약 → 자료 범위와 결측 → 외부 환경 → 필요·원인·우선순위 → 교육·비교육 대응 → 확인 질문 → 설계 전달사항. 표에는 N ID, 근거 파일·행 ID·열 또는 원문 구간, 사실·해석·가정의 구분을 포함한다. 판단 근거는 기획 기준일까지의 사전 자료로 한정한다.\n\n끝에 확인 질문 3개와 ‘나의 채택·수정·보류 및 이유’ 빈칸을 둔다. 01_요구분석_내결과.md를 다운로드 파일로 제공한다. 파일 생성 기능을 사용할 수 없으면 같은 이름으로 저장할 Markdown 전체 본문을 제시한다.",
      "revision": "방금 요구분석에서 내가 고치고 싶은 부분은 다음과 같습니다: [내가 확인한 문제와 이유를 기록한다]. 해당 주장과 원자료의 근거를 다시 대조하고, 사실·해석·가정을 나누어 수정한다. 근거가 없으면 확인 필요로 남기고, 우선순위와 설계 전달사항에 어떤 변화가 생겼는지도 제시한다. 내 판단 기록은 보존한 뒤 01_요구분석_내결과.md 전체 수정본을 제공한다.",
      "sourceSha256": "adcf33f8d92ac620f9fbc4c9420193b245116892666aee775c8e3ae1ff101a1a"
    },
    "10_시나리오실습/06_프롬프트/02_과정설계.md": {
      "path": "10_시나리오실습/06_프롬프트/02_과정설계.md",
      "text": "출력 문체: 산출 보고서·설계안·분석 메모·제작 및 운영 기록은 전문적인 명사형 개조식. 결론 우선, 핵심 판단·근거 수치·실행 조치의 항목별 구분, 명사구 소제목·표 구성. 원문 인용·출처·표본·단위·분모·해석 조건 유지.\n\n첨부한 요구분석을 바탕으로 가상 리더 과정 SYN_COURSE_AI_LEADER_2027_01을 설계한다. 필수 파일은 01_요구분석_내결과.md, 01_공통운영가정.md, 02_교수학습설계_조건.md이다. 누락 파일과 설계에 필요한 질문을 먼저 제시한다. 내 판단·근거·보류 상태를 유지하고, 추가 정보는 ‘확인 필요’로 표시한다.\n\n설계 기준일은 2027-07-27이다. 사전 자료와 공통 가정의 목표·일정·판정 기준을 사용한다.\n\n1. 우선 필요 N ID, 대상별 차이, 사전지식, 제약, 교육 외 조치를 요약한다. 교육목표로 반영할 필요와 별도 조치로 다룰 필요를 선정한다.\n2. 상황·수행 행동·완료 기준을 포함한 행동목표를 작성한다. O1~O4와 연결하고 새 목표에는 별도 ID와 측정 계획을 제시한다.\n3. 내용의 특성을 사실·개념·절차·판단·대인 행동으로 분석한다. 완성 예시, 일부 완성 과제, 직접 수행, 사례 비교, 역할연습, 동료 피드백, 기억해서 답하기 중 적절한 전략을 선택해 적용 장면과 이유를 설명한다.\n4. 인지 부담을 줄이는 방법을 활동에 반영한다. 한 번에 할 행동, 설명과 예시의 위치, 정보 단위, 초보자 지원, 숙련자 선택 경로, 도움을 줄이는 시점을 정한다.\n5. 2027-08-03·04·06·07의 네 차시를 각각 180분으로 구성한다. 도입·시연·연습·피드백·수정·정리·휴식의 합계를 계산한다.\n6. N ID → 목표 ID → 연습 과제 → 평가 기준 → 피드백·재수행 → 현업 적용 지원을 정렬표로 연결한다. 출결 수료·수업 중 성취·반응·현업 행동에 각각 적합한 지표와 수집 시점을 제시한다.\n7. 다음 개발 단계에서 만들 한 목표·10~15분 구간을 추천한다. 화면 순서, 강사 설명, 학습자 행동, 확인 기준, 가상 업무 자료를 구체화한다. 제작 범위는 PPT 3~5장 또는 단일 HTML이다.\n8. 공통 운영 가정과 달라진 목표·대상·시간·콘텐츠·운영 방식을 표로 정리하고 평가 자료에 미치는 영향을 설명한다. 정책·예산의 확인 사항도 기록한다.\n\n결과 순서: 설계 근거 → 행동목표 → 4차시 시간표 → 정렬표 → 제작 구간 상세 설계 → 운영·평가 전달사항 → 공통 가정과의 차이.\n내 판단 빈칸과 확인 질문 3개를 둔다. 02_과정설계_내결과.md의 전체 본문과 다운로드 파일을 제공한다.",
      "revision": "설계안의 [목표 또는 활동]을 다시 검토한다. 요구분석의 근거는 [N ID와 내 판단]이다. 지금 활동으로 목표 행동을 확인할 수 있는지, 초보자가 한 번에 처리해야 할 정보가 과도하지 않은지 살펴보고 대안 두 가지를 비교한다. 내가 고를 수 있도록 시간·지원·평가 방식의 차이를 설명하고, 선택 이후 전체 시간표와 정렬표를 함께 수정한다.",
      "sourceSha256": "afebab1e24c2e7920dcf2ac400cd96c9a08d6091ae82c7c18cc66fff90f331d6"
    },
    "10_시나리오실습/06_프롬프트/03_콘텐츠제작.md": {
      "path": "10_시나리오실습/06_프롬프트/03_콘텐츠제작.md",
      "text": "선택 형식: HTML\n\n출력 문체: 산출 보고서·설계안·분석 메모·제작 및 운영 기록은 전문적인 명사형 개조식. 결론 우선, 핵심 판단·근거 수치·실행 조치의 항목별 구분, 명사구 소제목·표 구성. 원문 인용·출처·표본·단위·분모·해석 조건 유지.\n\n02_과정설계_내결과.md, 03_학습콘텐츠_제작기준.md, 05_학습용업무사례.md를 읽고, 설계한 한 목표·10~15분 구간의 콘텐츠를 제작한다. 누락 파일이나 대상 구간을 먼저 확인한다.\n\n과정 ID, N ID, 목표 ID, 차시, 완료 기준을 명시한다. 목표에 맞는 가상 업무 사례를 사용하고 설계 변경 사항을 기록한다.\n\n화면은 네 장면으로 구성한다.\n1. 업무 상황과 이번에 할 일.\n2. 완성 예시와 판단 과정.\n3. 학습자가 직접 수행할 과제.\n4. 수행 후 확인할 예시·피드백·수정 기준과 현업 적용 질문.\n\n화면마다 핵심 행동 하나를 제시한다. 용어를 풀어 쓰고 제목·파일 이름을 일관되게 유지한다. 수치·정책·성과는 첨부 근거를 사용하고, 설명용 그림에 ‘설명도’를 표시한다.\n\nHTML: UTF-8 단일 파일 03_학습콘텐츠.html로 작성한다. 로컬에서 실행되는 자체 코드로 구성하고 개인 입력은 현재 브라우저에서 처리한다. 제목·버튼·키보드 이동·색 이외의 상태 표시·좁은 화면·확대 상태의 읽기 흐름을 고려한다.\nPowerPoint: 3~5장의 03_학습콘텐츠.pptx로 작성한다. 핵심 문장·활동 안내를 슬라이드에, 강사 설명을 발표자 노트에 배치한다. 그림 출처·목표 ID·완료 기준을 포함한다.\n\n선택·입력 후 피드백을 확인하는 상호작용을 포함한다. PPT는 버튼이나 링크로 피드백 장면에 이동하고 과제로 돌아오게 한다. 열린 판단 과제는 선택 이유와 확인 기준을 비교하게 구성한다. 시험할 시작 화면, 조작할 곳, 기대되는 변화를 안내한다.\n\n03_콘텐츠제작_내기록.md에는 목표·설계 근거·사용 사례·파일명·화면별 목적·변경 사항·운영 전달사항을 적는다. 내가 기록할 ‘확인 환경 / 수행한 활동 / 수정 사항과 이유 / 재확인 결과 / 추가 확인 사항 / 채택·수정·보류 이유’는 빈칸으로 둔다.\n\n콘텐츠와 제작 기록의 다운로드 파일을 제공한다. 파일 생성 기능을 사용할 수 없으면 저장 가능한 HTML 전체 코드 또는 PPT 제작안(제목·본문·노트·배치)을 제공하고 결과 형식을 명시한다.",
      "revision": "지금 콘텐츠의 [실제로 열어 본 화면과 직접 한 행동]에서 [실제로 나온 결과]를 확인했다. [바꾸려는 설명·선택지·피드백 한 가지]를 [이유] 때문에 고치고 싶습니다. 목표와 완료 기준은 유지하면서 이 변경을 반영한다. 무엇을 바꿨는지 설명하고, 실제 콘텐츠 파일과 03_콘텐츠제작_내기록.md를 함께 갱신한다. 수정본에서 내가 다시 해 볼 행동과 기대 결과를 알린다. 재확인 결과는 내가 기록할 수 있도록 빈칸으로 둔다.",
      "sourceSha256": "0dad29565fa133b5da31af14efedd3637b52bfd9b31971f029f7c8f7c2436474"
    },
    "10_시나리오실습/06_프롬프트/04_교육운영.md": {
      "path": "10_시나리오실습/06_프롬프트/04_교육운영.md",
      "text": "출력 문체: 산출 보고서·설계안·분석 메모·제작 및 운영 기록은 전문적인 명사형 개조식. 결론 우선, 핵심 판단·근거 수치·실행 조치의 항목별 구분, 명사구 소제목·표 구성. 원문 인용·출처·표본·단위·분모·해석 조건 유지.\n\n첨부한 설계·콘텐츠·운영 자료로 04_운영페이지.html과 04_운영일지_내결과.md를 작성한다.\n\n필수 입력: 02_과정설계_내결과.md, 03_콘텐츠제작_내기록.md, 03_학습콘텐츠.html 또는 .pptx, 01_공통운영가정.md, 07_운영종료_스냅샷.csv, 05_차시별출결_기록.csv, 06_질문과과제_운영기록.csv, 00_실행안내.md. 누락 파일을 먼저 요청한다.\n\n과정은 SYN_COURSE_AI_LEADER_2027_01이며, 제공 자료의 시점은 가상 2027년 8월 운영 종료일이다.\n\n운영 페이지에 다음을 포함한다.\n1. 과정 소개, 네 차시의 일정·목표·활동·준비물.\n2. 내가 만든 콘텐츠 링크. 운영 HTML과 콘텐츠를 같은 폴더에 저장할 때의 실제 파일명을 사용한다.\n3. 초대·참석·불참·수료·부분참석의 집계와 분모. 원래 출석시간에 참석>0, 수료≥9.6 기준을 적용하고 차시별 기록과 대조한다.\n4. 가상 질문·과제, 처리 상태, 미답변 조회 기능.\n5. 공유 게시판을 새 창으로 여는 버튼. 강사가 안내한 주소를 입력할 위치를 제공한다. 주소 준비 전에는 ‘게시판 주소 확인 필요’로 표시한다.\n\n게시판은 첨부된 00_실행안내.md의 Python 서버·SQLite·SSE 구조를 사용한다. 강사는 서버 주소·입장 코드를 안내하고, 학습자는 운영 페이지에 주소를 연결한다. 직접 입력한 게시판 기록은 별도 파일로 관리한다.\n\n운영일지에는 다음 점검표를 둔다: 콘텐츠 열기, 게시판 열기, A의 질문 등록, B에서 새로고침 없이 수신, B의 답변, A에서 답변 확인, 재접속, CSV 내용 확인. 관찰란은 비워 두고 기기·브라우저·같은 PC 또는 다른 PC 여부를 기록하게 한다.\n\n운영일지에 사용한 제공 구현, 직접 연결·수정한 부분, 확인 결과, 추가 확인 사항을 적는다. 가상 CSV 집계와 게시판 시험 기록에는 각각 출처를 붙인다. 내 설계와 공통 운영 가정의 차이, 미발송 공지 초안도 정리한다.\n\nHTML은 자체 코드로 구성한다. 두 결과 파일을 다운로드할 수 있게 제공하고, 파일 생성 기능을 사용할 수 없으면 저장할 전체 본문을 제공한다.",
      "revision": "운영 페이지에서 실제로 확인한 문제는 [화면·행동·나온 결과]이다. 기대한 결과는 [내용]이다. 첨부한 최종 파일과 실행 안내를 기준으로 원인을 구체화한다. 수정본을 제시하고 다시 확인할 행동 하나를 알린다. 운영일지의 재확인 결과는 내가 기록할 빈칸으로 둔다.",
      "sourceSha256": "d4c77a088c4ff21d86945038c31eda659f7670a3243902b532630354858ee66a"
    },
    "10_시나리오실습/06_프롬프트/05_반응과텍스트분석.md": {
      "path": "10_시나리오실습/06_프롬프트/05_반응과텍스트분석.md",
      "text": "출력 문체: 산출 보고서·설계안·분석 메모·제작 및 운영 기록은 전문적인 명사형 개조식. 결론 우선, 핵심 판단·근거 수치·실행 조치의 항목별 구분, 명사구 소제목·표 구성. 원문 인용·출처·표본·단위·분모·해석 조건 유지.\n\n가상 과정 SYN_COURSE_AI_LEADER_2027_01의 반응 설문과 주관식 의견을 분석한다.\n필수 첨부: 04_운영일지_내결과.md, 01_반응설문.csv, 01_전체리더_참석현황.csv, 05_변수와분석기준.md, 06_분석실행.py. 누락·읽기 오류가 있으면 해당 파일을 요청한다. 반응 자료는 SCENARIO_V1 공통 과정의 가상 응답이다.\n\n1. 자료 점검: course_id·leader_id·response_id, 중복, 참석자 결합, 척도 범위, 문항별 결측을 확인한다. 초대·참석·수료·응답 인원과 응답률의 분모를 제시한다.\n2. 기술통계: 각 문항의 유효 N·결측 N·1~5점 분포·중앙값·평균·표준편차를 계산한다. 수료 여부별 비교에는 집단 크기와 응답 편향을 함께 설명한다. 지표는 제공 문항을 기준으로 구성한다.\n3. 실행: 첨부 파일의 실제 경로를 확인한 뒤 06_분석실행.py를 --mode reaction, --input-dir, --output-dir 옵션으로 실행한다. 원본은 보존하고 결과를 별도 폴더에 저장한다. 18_반응분포_시각화.html의 생성 여부를 확인한다. 실행이 막히면 오류와 필요한 준비를 기록한다.\n4. 감정 분류: open_comment 전체의 빈칸을 집계한다. 긍정·부정·혼합·중립·판단 보류의 정의를 제시하고 response_id를 유지한 코딩표를 만든다. 키워드 초안을 원문의 문맥과 대조하고, 혼합·풍자·모호한 표현을 검토 대상으로 제시한다.\n5. 주제 분석: 의견에서 주제를 도출하고 분류 기준을 공개한다. 복수 주제를 허용하며 건수·유효 원문 수·분모를 표시한다. 대표 인용에 응답 ID를 연결한다.\n6. 해석: 응답자의 교육 경험·적용 의향에서 개선 후보를 제안한다. 미응답·문항 결측·검토 전 분류를 해석 조건으로 정리한다. 실제 행동 변화는 다음 평가 단계에서 다룬다.\n7. 그래프: 18_반응분포_시각화.html의 분포·유효 N·결측을 같은 실행의 01_반응기술통계.csv와 대조한다. 결측은 별도로 표시하고 문항별 유효 응답을 비율의 분모로 사용한다. ‘평균과 함께 읽어야 할 분포의 특징은 무엇인가?’와 ‘비율의 분모는 몇 명인가?’라는 질문을 둔다.\n\n05_반응분석_작업메모.md를 자료 점검 → 실행 기록 → 반응 통계·그래프 → 텍스트 코딩·검토 사례 → 개선 후보 → 해석 조건 순서로 작성한다.\nCSV·코딩표·HTML 그래프를 함께 제공한다. 내가 기록할 그래프 해석·원문 검토란을 비워 둔다. 분류 수정 시 최초 라벨·수정 라벨·이유를 기록하게 한다. 실행 상태와 예시 사용 여부를 한 줄로 표시한다. 다운로드 기능이 없으면 저장할 전체 본문을 제시한다.",
      "revision": "텍스트 코딩의 [response_id]를 원문과 다시 비교한다. 내가 다르게 읽은 이유는 [내 이유]이다. 분류 정의와 그 정의의 적용을 나누어 검토하고, 수정하는 경우 이전 라벨·새 라벨·수정 이유를 기록한다. 전체 건수와 분모도 다시 계산하고 작업 메모를 갱신한다. 검토한 응답 ID와 남은 검토 범위를 기록한다.",
      "sourceSha256": "020359beb5a5747a6056813036dcf65bc5e100053a026c7eb965fcc5b5633fff"
    },
    "10_시나리오실습/06_프롬프트/06_PSM_DID.md": {
      "path": "10_시나리오실습/06_프롬프트/06_PSM_DID.md",
      "text": "출력 문체: 산출 보고서·설계안·분석 메모·제작 및 운영 기록은 전문적인 명사형 개조식. 결론 우선, 핵심 판단·근거 수치·실행 조치의 항목별 구분, 명사구 소제목·표 구성. 원문 인용·출처·표본·단위·분모·해석 조건 유지.\n\n가상 자료로 PSM과 DID를 실행하고 앞선 반응 분석과 함께 평가 결과를 정리한다.\n필수 첨부: 04_운영일지_내결과.md, 05_반응분석_작업메모.md, 01_전체리더_사전명부.csv, 01_전체리더_참석현황.csv, 02_다면평가_원자료.csv, 03_리더시점_패널.csv, 05_변수와분석기준.md, 06_분석실행.py. 누락·읽기 오류가 있으면 해당 파일을 요청한다.\n과정은 SYN_COURSE_AI_LEADER_2027_01이다. 분석은 비무작위 참석을 비교하는 관측 설계이며 자료는 실습용 가상 값이다.\n\n1. 자료 검증: 참석시간>0인 참석자와 불참자를 비교한다. 리더·시점·평가자 역할의 키, 중복, 결측, 유효 점수 기준과 1~5→0~100점 집계를 확인한다. 상사·동료·부하 평가를 규정 가중치로 집계하고 자기평가는 별도로 읽는다. 재집계 결과를 패널과 대조한다.\n2. 코드 실행: 실제 첨부 경로에서 06_분석실행.py를 --mode psm-did, --input-dir, --output-dir 옵션으로 실행한다. 원자료·모형·seed·매칭 규칙은 유지한다. 오류 수정이 필요하면 사본에 변경 이유를 기록한다. 실행이 막힌 항목은 준비 사항을 제시한다.\n3. PSM: 교육 전 공변량으로 성향점수를 추정한다. 공통 지지 영역, caliper, 매칭 순서·교체 여부, 제외 인원, 매칭쌍 수를 보고한다. 매칭 전·후와 최종 표본의 SMD 및 잔여 불균형을 제시한다.\n4. DID: PRE3→POST2의 참석자 평균 변화에서 불참자 평균 변화를 뺀다. 분석 규칙에 따른 완전 관측 쌍으로 계산하고 사전·사후·변화 평균, DID, 쌍 수·인원·운영단위 수, 군집을 반영한 구간을 제시한다. 수치는 실제 실행 결과에서 읽는다.\n5. 해석 조건: 평행추세·교육 전 영향 배제 가정을 설명하고, 사전 변화 차이·결측·탈락·평가자 구성·동일 평가자 민감도·잔여 불균형을 검토한다. 사전 검정은 가정의 진단 자료로 사용한다. 95% 구간은 추정 성향점수·고정 매칭·완전 관측 표본에 조건부이며, PS 추정·매칭 선택의 불확실성은 별도 검토 과제로 적는다.\n6. 결과 연결: 반응 설문은 경험·의향, 다면평가는 관찰 행동으로 해석한다. DID의 적용 범위는 최종 비교 표본으로 제시하고 선택편향·미측정 변화요인을 함께 보고한다. 내 설계와 공통 가정의 차이에 따른 추가 확인 사항을 표시한다.\n7. 그래프: 19_DID변화_시각화.html에 동일한 최종 완전 관측 쌍의 PRE3·POST2를 표시한다. 11_주비교_쌍별변화.csv, 08_DID결과.csv와 변화량·DID·쌍 수·인원·운영단위 수를 대조한다. 단위는 0~100점 척도의 점수 차이이다. 조건부 구간 설명을 유지한다. ‘각 집단의 변화와 그 차이는 얼마인가?’와 ‘이 결과의 적용 범위와 추가 확인 조건은 무엇인가?’라는 질문을 둔다.\n\n05_평가분석_내결과.md에 자료 범위, 실행 명령·환경·상태, 검증, 반응·텍스트 요약, PSM 표본 흐름·균형, DID·그래프, 민감도, 해석 조건, 다음 수집·개선안을 정리한다.\n수치마다 파일명·필터·열·분모를 연결하고 내 반응 분석 판단을 유지한다. 그래프 해석란은 비워 둔다. 생성 CSV·HTML·실행 기록과 앞선 반응 분석 파일을 05_분석결과.zip으로 묶어 제공한다. 사용한 예시·실행 상태·누락 파일을 기록한다.",
      "revision": "평가 보고서의 [문장 또는 표]가 자료가 허용하는 범위보다 강한 주장인지 검토한다. 해당 수치의 원자료·표본·분모·시점·추정 가정을 추적하고, 반응·학습·행동·사업 성과를 혼동한 표현을 수정한다. 통계 수치를 유지하고 확인 결과와 추가 조사 과제를 정리해 05_평가분석_내결과.md를 갱신한다.",
      "sourceSha256": "9d89a601b281b4c3012bc30e51641a55c670594b33a05289336f509ab1586da5"
    },
    "10_시나리오실습/06_프롬프트/07_최종결과보고.md": {
      "path": "10_시나리오실습/06_프롬프트/07_최종결과보고.md",
      "text": "출력 문체: 산출 보고서·설계안·분석 메모·제작 및 운영 기록은 전문적인 명사형 개조식. 결론 우선, 핵심 판단·근거 수치·실행 조치의 항목별 구분, 명사구 소제목·표 구성. 원문 인용·출처·표본·단위·분모·해석 조건 유지.\n\n다섯 단계의 결과로 HRD 실습 최종 보고서를 작성한다.\n필수 입력: 01_요구분석_내결과.md, 02_과정설계_내결과.md, 03_콘텐츠제작_내기록.md, 04_운영일지_내결과.md, 05_평가분석_내결과.md, 01_공통운영가정.md, 04_최종보고서_구조.md. 누락 자료는 먼저 요청하고 해당 부분을 ‘작성 대기’로 둔다.\n\n과정 ID는 SYN_COURSE_AI_LEADER_2027_01이다. 표지에 ‘실제 외부 자료와 가상 조직·운영·평가 자료를 사용한 HRD 실습 보고서’라고 표시한다. 내 판단·실행 상태·예시 사용 기록을 유지한다.\n\n1. 연결 점검: N ID → 목표 ID → 콘텐츠 활동·완료 기준 → 운영 방식 → 평가 질문·지표 → 개선안을 표로 연결한다. 대상·시간·목표·분모·수치가 충돌하면 해당 파일과 구간을 제시하고 확인 과제로 남긴다.\n2. 요약: 교육 필요, 선택한 설계, 만든 산출물, 평가 결과·해석 조건, 다음 결정 사항을 한 쪽 분량으로 정리한다.\n3. 본문: 배경·요구분석 → 교수학습 설계 → 콘텐츠 → 운영 → 반응·텍스트·PSM·DID 평가 → 개선 실행안 순서로 구성한다. 각 장에 다음 단계로 전달한 판단과 근거를 연결한다.\n4. 근거: 외부 자료에 출처 ID·문헌·발행일·원문 구간을 붙인다. 가상 수치에 원자료 파일·필터·열·분모·결측 처리를 연결한다.\n5. 평가: 반응·학습 성취·현업 행동·사업 성과를 각 질문에 맞게 정리한다. PSM·DID는 최종 비교 표본·시점·척도·조건부 구간, 잔여 불균형·탈락·가정·선택편향을 함께 보고한다.\n6. 적용 범위: 내 설계와 SCENARIO_V1의 차이, 콘텐츠·게시판을 확인한 환경, 추가 확인 과제를 표로 정리한다. 가상 성과 자료와 직접 수행한 실습에는 각각 출처를 표시한다.\n7. 개선안: 근거, 할 일, 담당 역할, 시점, 확인 지표를 제시한다. 자료 접근·업무 시간·상사 지원도 포함한다. 담당자·예산의 합의 상태는 ‘제안/확정 필요/확정’으로 표시한다.\n8. 그래프: 반응 분포에는 문항별 유효 응답·결측, DID에는 동일 완전 관측 쌍의 PRE3·POST2·인원·운영단위 수를 명시한다. 계산 CSV·HTML 파일과 내 해석을 연결하고 파일의 확인 상태를 기록한다.\n\n부록에 근거 추적표, 사용 파일, 실행·관찰 기록, 후속 과제를 정리한다. 해석 조건은 평가 절에 모아 간결하게 작성한다.\n\n06_최종결과보고서.md의 전체 본문과 다운로드 파일을 제공한다. 가능하면 같은 내용의 06_최종결과보고서.docx도 작성한다. DOCX 생성 기능을 사용할 수 없으면 Word에 옮길 본문·표를 제공하고 결과 형식을 표시한다.",
      "revision": "최종 보고서에서 [내가 확인한 누락·충돌·과한 주장]을 수정한다. 원래 다섯 결과 파일의 근거를 따라가며 무엇을 바꿨는지 설명하고, 관련된 요약·표·개선안도 함께 수정한다. 내 판단과 미완료 표시는 보존한다. 수정한 전체 보고서와 변경 내역을 다시 제공한다.",
      "sourceSha256": "76cb5e6d9f2b49d6baae157e1afa7794056e4e0d6fbc96b797d500fe0f5e9ecb"
    },
    "10_시나리오실습/06_프롬프트/08_검토와수정.md": {
      "path": "10_시나리오실습/06_프롬프트/08_검토와수정.md",
      "text": "출력 문체: 산출 보고서·설계안·분석 메모·제작 및 운영 기록은 전문적인 명사형 개조식. 결론 우선, 핵심 판단·근거 수치·실행 조치의 항목별 구분, 명사구 소제목·표 구성. 원문 인용·출처·표본·단위·분모·해석 조건 유지.\n\n검토 단계는 [요구분석/설계/개발/운영/평가/최종보고]이다. 첨부한 최신 결과의 [문장·표·화면]을 검토한다. 내가 확인한 내용과 판단은 [관찰·이유]이다.\n결과와 근거 파일을 읽고, 필요한 파일이 빠졌으면 정확한 파일명을 요청한다.\n\n1. 주장·설계·동작의 근거를 파일명·ID·구간으로 제시한다.\n2. 사실·해석·가정 및 확인 상태를 정리한다.\n3. 수정 대안을 두 가지 이내로 제시하고 학습자 행동·인지 부담·시간·평가에 미치는 차이를 설명한다.\n4. 선택한 방향을 반영하고 앞 단계의 의도와 다음 입력 파일의 연결을 점검한다. 원자료 수치와 실제 실행 상태를 유지한다.\n5. 내 판단을 보존하고 변경 내용·이유·재확인 행동을 요약한다. 최종 파일명과 전체 수정본을 제공한다.",
      "revision": "",
      "sourceSha256": "0063083a1554ad5196f45cd0dd68fdd0532525765cfc94e5848f077cb145cd1e"
    }
  },
  "reviewPrompt": "10_시나리오실습/06_프롬프트/08_검토와수정.md",
  "sourceManifest": "10_시나리오실습/06_프롬프트/00_흐름명세.json",
  "recoveryGuide": "10_시나리오실습/07_예시결과/00_예시사용안내.md",
  "workflowSha256": "90d755159c46874fdf79c3fbdf3901ac473fb4a90dbbc04d9a990485dd661cea",
  "uiSources": [
    {
      "label": "ChatGPT 파일 첨부 안내",
      "url": "https://help.openai.com/en/articles/8555545-uploading-files-and-audio-to-chatgpt"
    },
    {
      "label": "ChatGPT 데이터 분석 안내",
      "url": "https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt"
    },
    {
      "label": "VS Code 저장소 복제 안내",
      "url": "https://code.visualstudio.com/docs/sourcecontrol/repos-remotes"
    }
  ]
};
