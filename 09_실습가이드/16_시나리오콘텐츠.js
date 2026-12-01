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
      "title": "파일을 준비해요",
      "minutes": 10,
      "goal": "자료를 찾고 ChatGPT가 실제 파일을 읽는지 확인해요.",
      "provided": [
        "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv"
      ],
      "previousOutputs": [],
      "outputs": [],
      "prompts": [
        "10_시나리오실습/06_프롬프트/09_첨부확인.md"
      ],
      "checks": [
        "Clone한 폴더에서 첨부할 CSV를 찾았어요.",
        "ChatGPT가 8개 요청과 2027 과정 ID를 읽은 것을 확인했어요.",
        "내 결과를 저장할 08_실습산출물/01_Enterprise 폴더를 준비했어요."
      ],
      "recoveryExamples": [],
      "learningFocus": {
        "decision": "AI가 내가 고른 파일을 실제로 읽었나요?",
        "demonstration": "강사가 파일 하나를 첨부하고 원문과 응답을 맞춰 볼게요.",
        "practice": "내 CSV의 행 수와 과정 ID를 답변과 비교해 주세요."
      },
      "recoveryCopies": [],
      "label": "준비",
      "actions": [
        {
          "id": "setup-workspace",
          "type": "instruction",
          "title": "회사에서 쓰는 ChatGPT 창을 열어 주세요",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "안내는 이 창에 두고, 옆 탭에서 회사의 ChatGPT Enterprise 작업공간을 열어 주세요. 로그인과 작업공간 이름을 먼저 확인해요.",
          "expected": "회사에서 안내받은 Enterprise 작업공간에서 새 대화를 열 수 있어요.",
          "links": [
            {
              "label": "ChatGPT 열기",
              "url": "https://chatgpt.com/"
            }
          ],
          "note": "파일 첨부·분석·파일 생성은 현재 계정과 작업공간에서 쓸 수 있는 기능으로 확인할 거예요. 모델 이름을 맞추기 위해 다른 서비스로 옮길 필요는 없어요."
        },
        {
          "id": "setup-open-vscode",
          "type": "instruction",
          "title": "VS Code에서 자료를 받을 준비를 해요",
          "location": "내 PC · VS Code",
          "body": "VS Code를 열어 주세요. 이미 HRDLecture를 Clone했고 10_시나리오실습 폴더가 보인다면 아래 버튼으로 파일 찾기부터 이어가세요.",
          "expected": "VS Code 창이 열렸거나, 최신 자료가 있는 폴더를 확인했어요.",
          "jump": "setup-find-file",
          "jumpLabel": "이미 자료가 있어요 · 파일 찾기로 가기",
          "legacy": true
        },
        {
          "id": "setup-palette",
          "type": "instruction",
          "title": "명령 팔레트를 열어 주세요",
          "location": "VS Code · 키보드",
          "body": "Windows에서는 Ctrl+Shift+P를 눌러 주세요. 화면 위쪽에 명령을 고르는 입력창이 열려요. Mac에서는 ⌘+Shift+P예요.",
          "expected": "VS Code 위쪽에 > 표시가 있는 명령 입력창이 보여요."
        },
        {
          "id": "setup-clone-choice",
          "type": "instruction",
          "title": "Git: Clone을 선택해 주세요",
          "location": "VS Code · 명령 팔레트",
          "body": "입력창에 Git: Clone을 입력하고 같은 이름의 명령을 선택해 주세요. 한글 화면에서는 ‘Git: 복제’로 보일 수 있어요.",
          "expected": "복제할 저장소 주소를 입력하는 칸이 보여요.",
          "copy": "Git: Clone",
          "note": "명령이 없다면 Git 설치 후 VS Code를 다시 열어 주세요. 이전 상세 안내에서 Git·VS Code 설치 부분을 확인할 수 있어요.",
          "legacy": true
        },
        {
          "id": "setup-clone-url",
          "type": "instruction",
          "title": "이 저장소 주소를 붙여넣어 주세요",
          "location": "VS Code · 저장소 URL 입력칸",
          "body": "아래 주소를 복사하고 저장소 URL 칸에 붙여넣은 뒤 Enter를 눌러 주세요.",
          "expected": "내 PC의 어느 폴더에 자료를 받을지 고르는 창이 보여요.",
          "copy": "https://github.com/01Chungee10/HRDLecture.git"
        },
        {
          "id": "setup-clone-folder",
          "type": "instruction",
          "title": "자료를 둘 상위 폴더를 골라 주세요",
          "location": "내 PC · 폴더 선택 창",
          "body": "문서처럼 다시 찾을 수 있는 폴더를 선택하고 ‘저장소 위치 선택’을 눌러 주세요. 그 안에 HRDLecture 폴더가 생겨요.",
          "expected": "복제가 진행된 뒤 폴더를 열 것인지 묻는 알림이 보여요.",
          "note": "같은 이름의 폴더가 이미 있다면 덮어쓰지 말고 기존 폴더를 먼저 확인해 주세요. 이전 실습 결과가 들어 있을 수 있어요."
        },
        {
          "id": "setup-clone-open",
          "type": "instruction",
          "title": "받은 폴더를 열어 주세요",
          "location": "VS Code · 복제 완료 알림",
          "body": "복제가 끝났다는 알림에서 ‘열기’를 눌러 주세요. 폴더 신뢰 여부가 나오면 주소가 방금 받은 강의 저장소인지 확인한 뒤 회사의 안내에 따라 선택해 주세요.",
          "expected": "VS Code 왼쪽에 HRDLecture와 번호가 붙은 자료 폴더들이 보여요."
        },
        {
          "id": "setup-find-file",
          "type": "instruction",
          "title": "오늘 사용할 자료 폴더를 찾아 주세요",
          "location": "VS Code · 왼쪽 탐색기",
          "body": "10_시나리오실습 폴더를 펼쳐 주세요. 다시 02_가상니즈를 펼치고 02_교육요구_요청.csv를 선택해요.",
          "expected": "열 이름과 가상 요청 8개의 데이터가 보여요. 이 파일을 곧 첨부할 거예요.",
          "path": "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv",
          "note": "10_시나리오실습이 없다면 예전 Clone일 수 있어요. 내 변경 파일을 보존한 채 강사와 업데이트를 확인해 주세요. 웹의 파일 내려받기로 필요한 제공 자료를 받을 수도 있어요."
        },
        {
          "id": "setup-path",
          "type": "instruction",
          "title": "첨부할 파일의 위치를 확인해 주세요",
          "location": "VS Code · 파일의 오른쪽 버튼 메뉴",
          "body": "02_교육요구_요청.csv를 마우스 오른쪽 버튼으로 눌러 ‘경로 복사’를 선택해 주세요. 이 경로는 내 PC에서 파일을 찾을 때 쓰는 주소예요.",
          "expected": "내 PC의 HRDLecture 폴더까지 포함한 전체 경로를 복사했어요.",
          "note": "이 안내의 ‘저장소 안 경로 복사’는 폴더 안에서의 위치예요. Windows의 파일 선택창에서는 VS Code에서 복사한 전체 경로가 더 편해요. Mac에서는 파일 선택창에서 ⌘+Shift+G로 폴더 위치를 열 수 있어요."
        },
        {
          "id": "setup-attach-menu",
          "type": "instruction",
          "title": "ChatGPT에서 첨부 메뉴를 눌러 주세요",
          "location": "브라우저 · ChatGPT의 새 대화",
          "body": "새 대화의 입력창 옆 +를 누르고 ‘사진 및 파일 추가’에 해당하는 메뉴를 선택해 주세요. 현재 화면의 언어에 따라 메뉴 이름은 다를 수 있어요.",
          "expected": "내 PC에서 파일을 고르는 창이 열렸어요.",
          "diagram": "attach",
          "note": "메뉴가 없거나 회사 문서가 열리지 않으면 강사와 계정·파일 상태를 확인해 주세요. 지금은 저장소의 가상 CSV로 읽기 기능부터 확인해요."
        },
        {
          "id": "setup-attach-file",
          "type": "instruction",
          "title": "교육요구 CSV 한 개를 첨부해 주세요",
          "location": "내 PC · 파일 선택 창",
          "body": "파일 이름 칸에 방금 복사한 전체 경로를 붙이고 ‘열기’를 눌러 주세요. 또는 HRDLecture → 10_시나리오실습 → 02_가상니즈 순서로 찾아 파일을 선택해요.",
          "expected": "ChatGPT 입력창에 02_교육요구_요청.csv 파일명이 보이고 첨부가 끝났어요.",
          "path": "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv",
          "diagram": "attached"
        },
        {
          "id": "setup-setup-prompt",
          "type": "prompt",
          "title": "이 프롬프트를 붙여넣고 보내 주세요",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣어 주세요. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 눌러요.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 줘요. 파일이 없다는 답변이면 해당 파일부터 다시 첨부해 주세요.",
          "promptPath": "10_시나리오실습/06_프롬프트/09_첨부확인.md",
          "provided": [
            "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv"
          ],
          "previousOutputs": [],
          "previousOutputChoices": [],
          "formatChoice": false,
          "requestBrief": {
            "ai": "첨부한 요청 CSV의 행 수와 과정 ID를 읽게 해요.",
            "learner": "내 파일에 보이는 값과 답변이 같은지 비교해 주세요."
          }
        },
        {
          "id": "setup-read-answer",
          "type": "review",
          "title": "AI가 읽은 값과 내 파일을 맞춰 봐요",
          "location": "ChatGPT 응답 ↔ VS Code CSV",
          "body": "응답의 행 수가 8개인지, 과정 ID가 SYN_COURSE_AI_LEADER_2027_01인지 비교해 주세요. CSV의 첫 줄은 열 이름이라 행 수에 넣지 않아요.",
          "expected": "같은 파일의 실제 내용과 응답이 맞아요. 잘못 읽었다면 요구분석을 시작하기 전에 첨부를 다시 확인했어요.",
          "checks": [
            "Clone한 폴더에서 첨부할 CSV를 찾았어요.",
            "ChatGPT가 8개 요청과 2027 과정 ID를 읽은 것을 확인했어요."
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/09_첨부확인.md"
        },
        {
          "id": "setup-result-folder",
          "type": "instruction",
          "title": "내 결과를 저장할 폴더를 확인해 주세요",
          "location": "VS Code · 탐색기",
          "body": "08_실습산출물 안의 01_Enterprise 폴더를 펼쳐 주세요. 그 안에 00_저장안내.md가 보일 거예요. 앞으로 만든 파일은 이 폴더에 모아 둘게요.",
          "expected": "결과를 저장할 폴더의 위치를 알고 있어요.",
          "copy": "08_실습산출물/01_Enterprise/",
          "diagram": "save"
        },
        {
          "id": "setup-handoff",
          "type": "handoff",
          "title": "다음 단계에 가져갈 것을 확인할게요",
          "location": "내 PC · 결과 폴더",
          "body": "파일 이름만 적은 메모가 아니라 실제 저장한 결과를 다시 열어 봐요. 다음 단계에서는 이 결과를 새 대화에 첨부할 거예요.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했어요.",
          "checks": [
            "Clone한 폴더에서 첨부할 CSV를 찾았어요.",
            "ChatGPT가 8개 요청과 2027 과정 ID를 읽은 것을 확인했어요.",
            "내 결과를 저장할 08_실습산출물/01_Enterprise 폴더를 준비했어요."
          ],
          "outputs": [],
          "outputChoices": [],
          "nextStage": "왜 교육이 필요한지 살펴봐요",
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
      "title": "왜 교육이 필요한지 살펴봐요",
      "minutes": 25,
      "goal": "실제 외부 근거와 가상 니즈를 읽고 교육으로 바꿀 행동을 골라요.",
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
        "실제 외부 근거와 가상 니즈를 구분했어요.",
        "우선 필요의 근거 ID를 원자료에서 찾았어요.",
        "교육 밖의 조치와 내 판단을 남기고 결과 파일을 열어 봤어요."
      ],
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/01_요구분석_예시.md"
      ],
      "learningFocus": {
        "decision": "교육으로 바꾸려는 업무 행동은 무엇인가요?",
        "demonstration": "외부 동향과 가상 니즈를 구분하고 근거에서 원인·조치로 이어가는 예를 볼게요.",
        "practice": "우선순위 하나를 고르고 근거 ID와 교육 밖의 지원도 적어 주세요."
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
          "title": "새 대화에서 이번 단계를 시작할게요",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽어요. 새 대화를 열어 주세요. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 보낼 거예요.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했어요.",
          "phase": {
            "id": "analysis",
            "title": "왜 교육이 필요한지 살펴봐요",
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
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "00_시나리오와파일안내.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/00_시나리오와파일안내.md",
          "own": false,
          "real": false,
          "phaseTitle": "왜 교육이 필요한지 살펴봐요",
          "inputNumber": 1,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-2",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "00_자료읽기안내.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/01_외부환경/00_자료읽기안내.md",
          "own": false,
          "real": true,
          "phaseTitle": "왜 교육이 필요한지 살펴봐요",
          "inputNumber": 2,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-3",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "01_ILO_생성형AI와일자리_2025_원문발췌.txt 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/01_외부환경/01_ILO_생성형AI와일자리_2025_원문발췌.txt",
          "own": false,
          "real": true,
          "phaseTitle": "왜 교육이 필요한지 살펴봐요",
          "inputNumber": 3,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-4",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "02_OECD_AI역량과훈련_2025_원문발췌.txt 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/01_외부환경/02_OECD_AI역량과훈련_2025_원문발췌.txt",
          "own": false,
          "real": true,
          "phaseTitle": "왜 교육이 필요한지 살펴봐요",
          "inputNumber": 4,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-5",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "03_고용노동부_AI기초역량_2026.txt 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/01_외부환경/03_고용노동부_AI기초역량_2026.txt",
          "own": false,
          "real": true,
          "phaseTitle": "왜 교육이 필요한지 살펴봐요",
          "inputNumber": 5,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-6",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "01_전체리더_사전명부.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv",
          "own": false,
          "real": false,
          "phaseTitle": "왜 교육이 필요한지 살펴봐요",
          "inputNumber": 6,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-7",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "02_교육요구_요청.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/02_가상니즈/02_교육요구_요청.csv",
          "own": false,
          "real": false,
          "phaseTitle": "왜 교육이 필요한지 살펴봐요",
          "inputNumber": 7,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-8",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "03_학습자니즈_설문.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/02_가상니즈/03_학습자니즈_설문.csv",
          "own": false,
          "real": false,
          "phaseTitle": "왜 교육이 필요한지 살펴봐요",
          "inputNumber": 8,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-input-9",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "04_인터뷰.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/02_가상니즈/04_인터뷰.csv",
          "own": false,
          "real": false,
          "phaseTitle": "왜 교육이 필요한지 살펴봐요",
          "inputNumber": 9,
          "inputTotal": 9
        },
        {
          "id": "analysis-analysis-prompt",
          "type": "prompt",
          "title": "이 프롬프트를 붙여넣고 보내 주세요",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣어 주세요. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 눌러요.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 줘요. 파일이 없다는 답변이면 해당 파일부터 다시 첨부해 주세요.",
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
            "ai": "실제 외부 자료와 가상 니즈를 연결해 수행 격차·원인·교육의 우선순위를 정리하게 해요.",
            "learner": "우선순위 하나의 근거를 원자료에서 찾고, 교육 외의 지원도 필요한지 판단해 주세요."
          }
        },
        {
          "id": "analysis-analysis-review",
          "type": "review",
          "title": "그럴듯한 초안인지, 근거가 맞는지 살펴봐요",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인해 주세요. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 남겨요.",
          "expected": "근거를 대조했고, 고칠 부분과 아직 확인하지 못한 부분을 구분했어요.",
          "checks": [
            "실제 외부 근거와 가상 니즈를 구분했어요.",
            "우선 필요의 근거 ID를 원자료에서 찾았어요.",
            "교육 밖의 조치와 내 판단 이유가 초안에 담겼어요."
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/01_요구분석.md"
        },
        {
          "id": "analysis-analysis-save-1",
          "type": "save",
          "title": "이 결과 파일을 PC에 저장해 주세요",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮겨 주세요. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 돼요.",
          "expected": "01_요구분석_내결과.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있어요.",
          "path": "08_실습산출물/01_Enterprise/01_요구분석_내결과.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인해 주세요. .md 뒤에 .txt가 붙거나, 코드의 ``` 표시까지 파일에 들어가지 않도록 해요. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장해 주세요."
        },
        {
          "id": "analysis-handoff",
          "type": "handoff",
          "title": "다음 단계에 가져갈 것을 확인할게요",
          "location": "내 PC · 결과 폴더",
          "body": "파일 이름만 적은 메모가 아니라 실제 저장한 결과를 다시 열어 봐요. 다음 단계에서는 이 결과를 새 대화에 첨부할 거예요.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했어요.",
          "checks": [
            "실제 외부 근거와 가상 니즈를 구분했어요.",
            "우선 필요의 근거 ID를 원자료에서 찾았어요.",
            "교육 밖의 조치와 내 판단을 남기고 결과 파일을 열어 봤어요."
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/01_요구분석_내결과.md"
          ],
          "outputChoices": [],
          "nextStage": "배우는 과정을 설계해요",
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
      "title": "배우는 과정을 설계해요",
      "minutes": 25,
      "goal": "내 요구분석을 목표·활동·평가와 연결해요.",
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
        "내 요구 ID가 목표·활동·평가에 이어져요.",
        "네 차시는 각각 180분이며 오늘 특강 시간과 구분했어요.",
        "만들 콘텐츠 한 구간과 초보자를 도울 방법을 정했어요."
      ],
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/02_과정설계_예시.md"
      ],
      "learningFocus": {
        "decision": "어떤 활동을 하면 목표에 도달했다고 볼 수 있나요?",
        "demonstration": "같은 목표에 맞춰 활동·평가를 연결하고 설명의 양을 줄이는 예를 볼게요.",
        "practice": "학습목표 하나의 활동·평가·도움말이 서로 맞는지 확인해 주세요."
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
          "title": "새 대화에서 이번 단계를 시작할게요",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽어요. 새 대화를 열어 주세요. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 보낼 거예요.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했어요.",
          "phase": {
            "id": "design",
            "title": "배우는 과정을 설계해요",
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
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "01_요구분석_내결과.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/01_요구분석_내결과.md",
          "own": true,
          "phaseTitle": "배우는 과정을 설계해요"
        },
        {
          "id": "design-design-input-1",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "01_공통운영가정.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/03_설계개발/01_공통운영가정.md",
          "own": false,
          "real": false,
          "phaseTitle": "배우는 과정을 설계해요",
          "inputNumber": 1,
          "inputTotal": 2
        },
        {
          "id": "design-design-input-2",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "02_교수학습설계_조건.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/03_설계개발/02_교수학습설계_조건.md",
          "own": false,
          "real": false,
          "phaseTitle": "배우는 과정을 설계해요",
          "inputNumber": 2,
          "inputTotal": 2
        },
        {
          "id": "design-design-prompt",
          "type": "prompt",
          "title": "이 프롬프트를 붙여넣고 보내 주세요",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣어 주세요. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 눌러요.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 줘요. 파일이 없다는 답변이면 해당 파일부터 다시 첨부해 주세요.",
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
            "ai": "내 요구분석을 목표·활동·평가로 연결하고 학습전략과 초보자 지원을 제안하게 해요.",
            "learner": "목표 하나를 고르고 그 활동을 해보면 목표 달성을 확인할 수 있는지 살펴봐 주세요."
          }
        },
        {
          "id": "design-design-review",
          "type": "review",
          "title": "그럴듯한 초안인지, 근거가 맞는지 살펴봐요",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인해 주세요. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 남겨요.",
          "expected": "근거를 대조했고, 고칠 부분과 아직 확인하지 못한 부분을 구분했어요.",
          "checks": [
            "내 요구 ID가 목표·활동·평가에 이어져요.",
            "네 차시는 각각 180분이며 오늘 특강 시간과 구분했어요.",
            "내용의 특성에 맞는 전략과 초보자를 도울 방법을 정했어요."
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/02_과정설계.md"
        },
        {
          "id": "design-design-save-1",
          "type": "save",
          "title": "이 결과 파일을 PC에 저장해 주세요",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮겨 주세요. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 돼요.",
          "expected": "02_과정설계_내결과.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있어요.",
          "path": "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인해 주세요. .md 뒤에 .txt가 붙거나, 코드의 ``` 표시까지 파일에 들어가지 않도록 해요. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장해 주세요."
        },
        {
          "id": "design-handoff",
          "type": "handoff",
          "title": "다음 단계에 가져갈 것을 확인할게요",
          "location": "내 PC · 결과 폴더",
          "body": "파일 이름만 적은 메모가 아니라 실제 저장한 결과를 다시 열어 봐요. 다음 단계에서는 이 결과를 새 대화에 첨부할 거예요.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했어요.",
          "checks": [
            "내 요구 ID가 목표·활동·평가에 이어져요.",
            "네 차시는 각각 180분이며 오늘 특강 시간과 구분했어요.",
            "만들 콘텐츠 한 구간과 초보자를 도울 방법을 정했어요."
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/02_과정설계_내결과.md"
          ],
          "outputChoices": [],
          "nextStage": "학습 콘텐츠를 만들어요",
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
      "title": "학습 콘텐츠를 만들어요",
      "minutes": 30,
      "goal": "한 목표를 설명하고 연습하는 PPT 또는 HTML을 만들어요.",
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
        "설계한 목표와 같은 행동을 연습하게 만들었어요.",
        "실제 PPTX 또는 HTML 파일을 내려받아 열어 봤어요.",
        "활동 한 부분을 수정하고 다시 열어 본 차이와 남은 문제를 제작 기록에 남겼어요."
      ],
      "breakAfterMinutes": 10,
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/03_콘텐츠제작_기록예시.md",
        "10_시나리오실습/09_완성예시/01_학습콘텐츠_예시.html"
      ],
      "learningFocus": {
        "decision": "학습자는 무엇을 해보고 어떤 피드백을 받나요?",
        "demonstration": "한 학습 구간을 HTML 또는 PowerPoint로 만드는 과정을 볼게요.",
        "practice": "활동 하나를 실행한 뒤 한 부분을 고치고 수정 전후 차이를 남겨 주세요."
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
          "title": "새 대화에서 이번 단계를 시작할게요",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽어요. 새 대화를 열어 주세요. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 보낼 거예요.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했어요.",
          "phase": {
            "id": "development",
            "title": "학습 콘텐츠를 만들어요",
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
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "02_과정설계_내결과.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
          "own": true,
          "phaseTitle": "학습 콘텐츠를 만들어요"
        },
        {
          "id": "development-development-input-1",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "03_학습콘텐츠_제작기준.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/03_설계개발/03_학습콘텐츠_제작기준.md",
          "own": false,
          "real": false,
          "phaseTitle": "학습 콘텐츠를 만들어요",
          "inputNumber": 1,
          "inputTotal": 2
        },
        {
          "id": "development-development-input-2",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "05_학습용업무사례.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/03_설계개발/05_학습용업무사례.md",
          "own": false,
          "real": false,
          "phaseTitle": "학습 콘텐츠를 만들어요",
          "inputNumber": 2,
          "inputTotal": 2
        },
        {
          "id": "development-development-prompt",
          "type": "prompt",
          "title": "이 프롬프트를 붙여넣고 보내 주세요",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣어 주세요. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 눌러요.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 줘요. 파일이 없다는 답변이면 해당 파일부터 다시 첨부해 주세요.",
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
            "ai": "설계한 한 구간을 선택한 형식의 실제 콘텐츠와 제작 기록으로 만들게 해요.",
            "learner": "파일을 열어 활동 하나를 해보고, 바꿀 점을 골라 수정본을 다시 확인해 주세요."
          }
        },
        {
          "id": "development-development-review",
          "type": "review",
          "title": "그럴듯한 초안인지, 근거가 맞는지 살펴봐요",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인해 주세요. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 남겨요.",
          "expected": "근거를 대조했고, 고칠 부분과 아직 확인하지 못한 부분을 구분했어요.",
          "checks": [
            "설계한 목표와 같은 행동을 연습하도록 작성됐어요.",
            "상황·예시·직접 활동·확인 기준이 구분되어 있어요.",
            "설계에서 달라진 점과 아직 시험할 항목을 구분했어요."
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/03_콘텐츠제작.md"
        },
        {
          "id": "development-development-save-1",
          "type": "save",
          "title": "이 결과 파일을 PC에 저장해 주세요",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮겨 주세요. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 돼요.",
          "expected": "03_콘텐츠제작_내기록.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있어요.",
          "path": "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인해 주세요. .md 뒤에 .txt가 붙거나, 코드의 ``` 표시까지 파일에 들어가지 않도록 해요. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장해 주세요."
        },
        {
          "id": "development-development-save-choice-1",
          "type": "savechoice",
          "title": "콘텐츠 파일도 함께 열어 봐요",
          "location": "내 PC · 브라우저 또는 PowerPoint",
          "body": "제작 기록과 콘텐츠는 서로 다른 파일이에요. 선택한 형식의 실제 파일을 같은 폴더에 저장하고, 학습자처럼 활동을 따라가 주세요.",
          "expected": "HTML 또는 PPTX를 실제로 열어 본 결과와 남은 문제를 제작 기록에 적었어요.",
          "choices": [
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx"
          ]
        },
        {
          "id": "development-revise-content",
          "type": "instruction",
          "title": "활동에서 바꿀 한 가지를 AI에게 요청해 봐요",
          "location": "실제로 연 콘텐츠 → ChatGPT의 제작 대화",
          "body": "앞 화면에서 직접 해본 활동 하나를 골라 주세요. 질문을 더 분명하게 하거나, 예시를 보기 전에 생각할 시간을 주거나, 피드백을 읽기 쉽게 바꿔 봐요. 아래 요청문의 대괄호를 내가 본 장면과 원하는 변경으로 채워서 보내 주세요.",
          "expected": "실제 관찰한 한 부분의 수정 요청을 보냈고, 수정된 콘텐츠 파일과 제작 기록을 받았어요.",
          "copy": "지금 콘텐츠의 [실제로 열어 본 화면과 직접 한 행동]에서 [실제로 나온 결과]를 확인했습니다. [바꾸려는 설명·선택지·피드백 한 가지]를 [이유] 때문에 고치고 싶습니다. 목표와 완료 기준은 유지하면서 이 변경을 반영해 주세요. 무엇을 바꿨는지 설명하고, 실제 콘텐츠 파일과 03_콘텐츠제작_내기록.md를 함께 갱신해 주세요. 수정본에서 내가 다시 해 볼 행동과 기대 결과를 알려 주세요. 아직 다시 열어 보지 않은 수정본은 미확인으로 남기고, 내 관찰 결과를 대신 채우지 마세요.",
          "note": "이미 잘 작동한다면 업무 사례나 질문 한 개를 내 설계에 맞게 바꿔 보세요. 작동하지 않은 기능을 작동한다고 기록하지 않아요."
        },
        {
          "id": "development-reopen-content",
          "type": "instruction",
          "title": "수정본에서 같은 활동을 다시 해봐요",
          "location": "내 PC · 브라우저 또는 PowerPoint",
          "body": "수정본을 내려받아 열고 방금 바꾼 활동을 다시 해 주세요. 설명·선택·입력·피드백 중 무엇이 달라졌는지 확인해요. 03_콘텐츠제작_내기록.md에 수정 전후 차이와 남은 문제를 적고 저장해 주세요.",
          "expected": "수정본을 다시 열어 확인했고, 실제 관찰한 차이가 제작 기록에 남아 있어요."
        },
        {
          "id": "development-handoff",
          "type": "handoff",
          "title": "다음 단계에 가져갈 것을 확인할게요",
          "location": "내 PC · 결과 폴더",
          "body": "파일 이름만 적은 메모가 아니라 실제 저장한 결과를 다시 열어 봐요. 다음 단계에서는 이 결과를 새 대화에 첨부할 거예요.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했어요.",
          "checks": [
            "설계한 목표와 같은 행동을 연습하게 만들었어요.",
            "실제 PPTX 또는 HTML 파일을 내려받아 열어 봤어요.",
            "활동 한 부분을 수정하고 다시 열어 본 차이와 남은 문제를 제작 기록에 남겼어요."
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
          "nextStage": "교육을 운영하는 화면을 만들어요",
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
      "title": "교육을 운영하는 화면을 만들어요",
      "minutes": 25,
      "goal": "내 콘텐츠를 운영 페이지에 연결하고 공유 게시판의 동기화를 확인해요.",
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
        "내 콘텐츠가 운영 페이지에서 열리는지 확인했어요.",
        "게시판 서버 연결 여부와 A·B 두 화면에서 관찰한 질문·답변을 기록했어요.",
        "가상 운영 집계와 내 게시판 시험 기록을 구분했어요."
      ],
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/04_운영일지_예시.md",
        "10_시나리오실습/09_완성예시/02_운영페이지_예시.html"
      ],
      "learningFocus": {
        "decision": "교육생이 자료를 찾고 질문을 주고받을 수 있나요?",
        "demonstration": "강사가 제공된 공유 서버를 켜고 질문이 저장·전달되는 과정을 보여 드릴게요.",
        "practice": "내 운영 페이지에 콘텐츠와 게시판을 연결하고 질문·답변을 확인해 주세요."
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
          "title": "새 대화에서 이번 단계를 시작할게요",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽어요. 새 대화를 열어 주세요. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 보낼 거예요.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했어요.",
          "phase": {
            "id": "operations",
            "title": "교육을 운영하는 화면을 만들어요",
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
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "02_과정설계_내결과.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
          "own": true,
          "phaseTitle": "교육을 운영하는 화면을 만들어요"
        },
        {
          "id": "operations-operations-own-2",
          "type": "attachment",
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "03_콘텐츠제작_내기록.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md",
          "own": true,
          "phaseTitle": "교육을 운영하는 화면을 만들어요"
        },
        {
          "id": "operations-operations-choice-1",
          "type": "choice",
          "title": "만들었던 콘텐츠 하나를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "HTML과 PowerPoint 중 앞 단계에서 실제로 만든 파일 하나를 선택해 주세요. 두 형식 모두를 만들 필요는 없어요.",
          "expected": "내가 열어 본 콘텐츠 파일 하나가 첨부됐어요.",
          "choices": [
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.html",
            "08_실습산출물/01_Enterprise/03_학습콘텐츠.pptx"
          ]
        },
        {
          "id": "operations-operations-input-1",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "01_공통운영가정.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/03_설계개발/01_공통운영가정.md",
          "own": false,
          "real": false,
          "phaseTitle": "교육을 운영하는 화면을 만들어요",
          "inputNumber": 1,
          "inputTotal": 5
        },
        {
          "id": "operations-operations-input-2",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "07_운영종료_스냅샷.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/04_운영데이터/07_운영종료_스냅샷.csv",
          "own": false,
          "real": false,
          "phaseTitle": "교육을 운영하는 화면을 만들어요",
          "inputNumber": 2,
          "inputTotal": 5
        },
        {
          "id": "operations-operations-input-3",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "05_차시별출결_기록.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/04_운영데이터/05_차시별출결_기록.csv",
          "own": false,
          "real": false,
          "phaseTitle": "교육을 운영하는 화면을 만들어요",
          "inputNumber": 3,
          "inputTotal": 5
        },
        {
          "id": "operations-operations-input-4",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "06_질문과과제_운영기록.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/04_운영데이터/06_질문과과제_운영기록.csv",
          "own": false,
          "real": false,
          "phaseTitle": "교육을 운영하는 화면을 만들어요",
          "inputNumber": 4,
          "inputTotal": 5
        },
        {
          "id": "operations-operations-input-5",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "00_실행안내.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/08_실시간게시판/00_실행안내.md",
          "own": false,
          "real": false,
          "phaseTitle": "교육을 운영하는 화면을 만들어요",
          "inputNumber": 5,
          "inputTotal": 5
        },
        {
          "id": "operations-operations-prompt",
          "type": "prompt",
          "title": "이 프롬프트를 붙여넣고 보내 주세요",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣어 주세요. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 눌러요.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 줘요. 파일이 없다는 답변이면 해당 파일부터 다시 첨부해 주세요.",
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
            "ai": "내 콘텐츠와 가상 운영 자료를 연결한 운영 페이지와 일지를 만들게 해요.",
            "learner": "콘텐츠 링크와 강사가 켠 공유 게시판을 직접 열고 관찰한 범위를 기록해 주세요."
          }
        },
        {
          "id": "operations-operations-review",
          "type": "review",
          "title": "그럴듯한 초안인지, 근거가 맞는지 살펴봐요",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인해 주세요. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 남겨요.",
          "expected": "근거를 대조했고, 고칠 부분과 아직 확인하지 못한 부분을 구분했어요.",
          "checks": [
            "과정 ID·일정·가상 운영 집계의 분모가 맞아요.",
            "공유 서버 주소가 없을 때 연결 전 상태로 설명해요.",
            "가상 운영 기록과 앞으로 직접 시험할 게시판 기록을 구분해요."
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/04_교육운영.md"
        },
        {
          "id": "operations-operations-save-1",
          "type": "save",
          "title": "이 결과 파일을 PC에 저장해 주세요",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮겨 주세요. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 돼요.",
          "expected": "04_운영일지_내결과.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있어요.",
          "path": "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인해 주세요. .md 뒤에 .txt가 붙거나, 코드의 ``` 표시까지 파일에 들어가지 않도록 해요. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장해 주세요."
        },
        {
          "id": "operations-operations-save-2",
          "type": "save",
          "title": "이 결과 파일을 PC에 저장해 주세요",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮겨 주세요. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 돼요.",
          "expected": "04_운영페이지.html 파일을 실제로 저장했고 VS Code에서 다시 열 수 있어요.",
          "path": "08_실습산출물/01_Enterprise/04_운영페이지.html",
          "note": "저장 대화상자의 파일 형식과 이름을 확인해 주세요. .md 뒤에 .txt가 붙거나, 코드의 ``` 표시까지 파일에 들어가지 않도록 해요. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장해 주세요."
        },
        {
          "id": "operations-open-page",
          "type": "instruction",
          "title": "저장한 운영 페이지를 브라우저에서 열어 주세요",
          "location": "내 PC · 파일 탐색기",
          "body": "08_실습산출물/01_Enterprise 폴더에서 04_운영페이지.html을 찾아 더블클릭해 주세요. 코드만 보이면 파일을 브라우저로 열어 주세요.",
          "expected": "과정 이름·일정·출결·질문이 있는 운영 화면이 보여요. 아직 켜지 않은 게시판을 공유 중이라고 표시하지 않아요.",
          "path": "08_실습산출물/01_Enterprise/04_운영페이지.html",
          "own": true
        },
        {
          "id": "operations-open-content",
          "type": "instruction",
          "title": "운영 페이지의 학습 콘텐츠 링크를 눌러 보세요",
          "location": "내가 만든 운영 페이지 · 콘텐츠 링크",
          "body": "학습자가 누를 콘텐츠 링크를 선택해 주세요. 앞 단계에서 만든 HTML 또는 PPTX가 열리는지 확인해요. 연결되지 않으면 같은 폴더의 실제 파일명과 상대경로를 ChatGPT에 알려 고쳐 주세요.",
          "expected": "내 콘텐츠를 열 수 있고, 실제로 본 결과를 운영일지에 추가했어요."
        },
        {
          "id": "operations-board-structure",
          "type": "instruction",
          "title": "질문이 두 화면에 나타나는 과정을 볼게요",
          "location": "강사 시연 · 공유 게시판",
          "body": "강사가 제공된 서버를 켜는 과정을 먼저 보여 드릴게요. A 화면에서 등록한 질문을 서버가 저장하고, 같은 주소에 접속한 B 화면에 전달해요. 우리는 내 운영 페이지의 게시판 주소를 연결하고 질문·답변을 직접 확인할 거예요.",
          "expected": "강사가 준비할 공유 서버와 내가 연결·확인할 운영 화면을 구분할 수 있어요.",
          "path": "10_시나리오실습/08_실시간게시판/00_실행안내.md",
          "note": "준비된 서버 코드를 실행하고 실제 여러 화면의 통신을 함께 살펴봐요. 공유 기능에는 강사가 실행한 서버 주소가 필요해요."
        },
        {
          "id": "operations-live-check",
          "type": "instruction",
          "title": "두 화면에서 질문과 답변을 주고받아 봐요",
          "location": "실행 중인 공유 게시판 · A와 B 화면",
          "body": "강사가 알려 준 게시판 주소에서 입장 코드로 들어가 주세요. A가 질문을 쓰고 B 화면에 자동으로 나타나는지, B의 답변이 A에 돌아오는지 확인해요. CSV를 내려받아 운영일지에 관찰한 결과를 남겨 주세요.",
          "expected": "같은 서버에 연결된 두 화면의 새 글·답변을 확인했어요. 다른 PC를 시험하지 못했으면 그 범위를 운영일지에 그대로 남겼어요.",
          "path": "10_시나리오실습/08_실시간게시판/00_실행안내.md",
          "note": "GitHub Pages 안내만 열면 공유 서버가 켜지지 않아요. 실제 교실의 기록은 제공된 240명 가상 리더의 출결·평가 자료와 합치지 않아요."
        },
        {
          "id": "operations-handoff",
          "type": "handoff",
          "title": "다음 단계에 가져갈 것을 확인할게요",
          "location": "내 PC · 결과 폴더",
          "body": "파일 이름만 적은 메모가 아니라 실제 저장한 결과를 다시 열어 봐요. 다음 단계에서는 이 결과를 새 대화에 첨부할 거예요.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했어요.",
          "checks": [
            "내 콘텐츠가 운영 페이지에서 열리는지 확인했어요.",
            "게시판 서버 연결 여부와 A·B 두 화면에서 관찰한 질문·답변을 기록했어요.",
            "가상 운영 집계와 내 게시판 시험 기록을 구분했어요."
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
            "08_실습산출물/01_Enterprise/04_운영페이지.html"
          ],
          "outputChoices": [],
          "nextStage": "반응과 행동 변화를 분석해요",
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
      "title": "반응과 행동 변화를 분석해요",
      "minutes": 35,
      "goal": "반응 분포와 의견을 읽고 PSM·DID의 변화 그래프에서 해석 범위를 확인해요.",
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
          "title": "먼저 반응과 의견을 살펴봐요",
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
          "title": "이어서 비교 가능한 집단의 변화를 살펴봐요",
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
        "72명 응답과 문항별 유효 응답·결측의 분모를 확인했어요.",
        "감정 분류 초안을 원문과 대조하고 애매한 의견을 남겼어요.",
        "매칭·완전 관측·분석 표본과 DID의 조건부 구간을 구분했어요.",
        "분포·변화 그래프의 분모와 표본을 원표와 맞추고 내 해석을 남겼어요."
      ],
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/07_반응분석_작업메모_예시.md",
        "10_시나리오실습/07_예시결과/05_평가분석_예시.md",
        "10_시나리오실습/05_평가/08_분석결과/15_분석요약.json",
        "10_시나리오실습/05_평가/08_분석결과/18_반응분포_시각화.html",
        "10_시나리오실습/05_평가/08_분석결과/19_DID변화_시각화.html"
      ],
      "learningFocus": {
        "decision": "만족한다는 응답과 행동 변화는 어떻게 다르게 읽나요?",
        "demonstration": "반응 분포와 자동 분류를 읽고, 비교할 사람과 변화량을 확인할게요.",
        "practice": "의견 하나의 분류와 그래프의 해석 한 문장을 직접 검토해 주세요."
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
          "title": "새 대화에서 반응 분석을 시작할게요",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽어요. 새 대화를 열어 주세요. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 보낼 거예요.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했어요.",
          "phase": {
            "id": "reaction",
            "title": "먼저 반응과 의견을 살펴봐요",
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
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "04_운영일지_내결과.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
          "own": true,
          "phaseTitle": "먼저 반응과 의견을 살펴봐요"
        },
        {
          "id": "evaluation-reaction-input-1",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "01_반응설문.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/05_평가/01_반응설문.csv",
          "own": false,
          "real": false,
          "phaseTitle": "먼저 반응과 의견을 살펴봐요",
          "inputNumber": 1,
          "inputTotal": 4
        },
        {
          "id": "evaluation-reaction-input-2",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "05_변수와분석기준.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/05_평가/05_변수와분석기준.md",
          "own": false,
          "real": false,
          "phaseTitle": "먼저 반응과 의견을 살펴봐요",
          "inputNumber": 2,
          "inputTotal": 4
        },
        {
          "id": "evaluation-reaction-input-3",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "06_분석실행.py 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/05_평가/06_분석실행.py",
          "own": false,
          "real": false,
          "phaseTitle": "먼저 반응과 의견을 살펴봐요",
          "inputNumber": 3,
          "inputTotal": 4
        },
        {
          "id": "evaluation-reaction-input-4",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "01_전체리더_참석현황.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv",
          "own": false,
          "real": false,
          "phaseTitle": "먼저 반응과 의견을 살펴봐요",
          "inputNumber": 4,
          "inputTotal": 4
        },
        {
          "id": "evaluation-reaction-prompt",
          "type": "prompt",
          "title": "이 프롬프트를 붙여넣고 보내 주세요",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣어 주세요. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 눌러요.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 줘요. 파일이 없다는 답변이면 해당 파일부터 다시 첨부해 주세요.",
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
            "ai": "반응 설문을 계산하고 분포 그래프와 검토용 감정·주제 분류를 만들게 해요.",
            "learner": "그래프의 분모를 확인하고, 의견 하나의 분류를 원문과 대조해 주세요."
          }
        },
        {
          "id": "evaluation-reaction-review",
          "type": "review",
          "title": "그럴듯한 초안인지, 근거가 맞는지 살펴봐요",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인해 주세요. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 남겨요.",
          "expected": "근거를 대조했고, 고칠 부분과 아직 확인하지 못한 부분을 구분했어요.",
          "checks": [
            "72명 응답과 문항별 유효 응답·결측의 분모를 확인했어요.",
            "감정 분류 초안을 원문과 대조하고 애매한 의견을 남겼어요.",
            "반응분석 초안에 근거·내 판단·미확인을 구분했어요."
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/05_반응과텍스트분석.md"
        },
        {
          "id": "evaluation-reaction-chart",
          "type": "visualization",
          "title": "분포 그림에서 평균만으로 놓친 점을 찾아봐요",
          "location": "내 PC · 브라우저의 분석 결과",
          "body": "ChatGPT가 실제로 만든 18_반응분포_시각화.html을 내려받아 브라우저에서 열어 주세요. 아래 질문에 답하고 내 해석을 작업 메모에 적어요. 파일 생성이 안 됐다면 제공 예시를 읽은 범위를 구분해 기록해 주세요.",
          "expected": "그래프의 축·분모·원표를 확인했고 내 해석과 직접 실행 여부를 구분했어요.",
          "resultFile": "18_반응분포_시각화.html",
          "examplePath": "10_시나리오실습/05_평가/08_분석결과/18_반응분포_시각화.html",
          "questions": [
            "한 문항의 1~5점 응답이 어떻게 나뉘나요? 유효 응답과 문항 결측을 원표와 맞춰 보세요.",
            "평균만 보면 놓칠 수 있는 점 하나와 추가로 확인할 질문을 적어 주세요."
          ]
        },
        {
          "id": "evaluation-reaction-save-1",
          "type": "save",
          "title": "이 결과 파일을 PC에 저장해 주세요",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮겨 주세요. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 돼요.",
          "expected": "05_반응분석_작업메모.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있어요.",
          "path": "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인해 주세요. .md 뒤에 .txt가 붙거나, 코드의 ``` 표시까지 파일에 들어가지 않도록 해요. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장해 주세요."
        },
        {
          "id": "evaluation-psm_did-start",
          "type": "phase",
          "title": "새 대화에서 PSM·DID를 이어갈게요",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽어요. 새 대화를 열어 주세요. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 보낼 거예요.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했어요.",
          "phase": {
            "id": "psm_did",
            "title": "이어서 비교 가능한 집단의 변화를 살펴봐요",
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
          "title": "두 방법이 각각 무엇을 비교하는지 볼게요",
          "location": "웹 안내 · 분석을 시작하기 전",
          "body": "PSM은 교육 전에 비교할 조건을 살펴보고, DID는 두 집단이 시간에 따라 얼마나 달라졌는지 살펴봐요. 같은 자료라도 두 방법이 답하는 질문은 달라요.",
          "expected": "누구를 비교할지 정하는 것과 변화량을 비교하는 것을 구분해 설명할 수 있어요."
        },
        {
          "id": "evaluation-psm_did-own-1",
          "type": "attachment",
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "04_운영일지_내결과.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
          "own": true,
          "phaseTitle": "이어서 비교 가능한 집단의 변화를 살펴봐요"
        },
        {
          "id": "evaluation-psm_did-own-2",
          "type": "attachment",
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "05_반응분석_작업메모.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md",
          "own": true,
          "phaseTitle": "이어서 비교 가능한 집단의 변화를 살펴봐요"
        },
        {
          "id": "evaluation-psm_did-input-1",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "02_다면평가_원자료.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/05_평가/02_다면평가_원자료.csv",
          "own": false,
          "real": false,
          "phaseTitle": "이어서 비교 가능한 집단의 변화를 살펴봐요",
          "inputNumber": 1,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-input-2",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "03_리더시점_패널.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/05_평가/03_리더시점_패널.csv",
          "own": false,
          "real": false,
          "phaseTitle": "이어서 비교 가능한 집단의 변화를 살펴봐요",
          "inputNumber": 2,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-input-3",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "05_변수와분석기준.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/05_평가/05_변수와분석기준.md",
          "own": false,
          "real": false,
          "phaseTitle": "이어서 비교 가능한 집단의 변화를 살펴봐요",
          "inputNumber": 3,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-input-4",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "06_분석실행.py 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/05_평가/06_분석실행.py",
          "own": false,
          "real": false,
          "phaseTitle": "이어서 비교 가능한 집단의 변화를 살펴봐요",
          "inputNumber": 4,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-input-5",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "01_전체리더_사전명부.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/02_가상니즈/01_전체리더_사전명부.csv",
          "own": false,
          "real": false,
          "phaseTitle": "이어서 비교 가능한 집단의 변화를 살펴봐요",
          "inputNumber": 5,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-input-6",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "01_전체리더_참석현황.csv 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/04_운영데이터/01_전체리더_참석현황.csv",
          "own": false,
          "real": false,
          "phaseTitle": "이어서 비교 가능한 집단의 변화를 살펴봐요",
          "inputNumber": 6,
          "inputTotal": 6
        },
        {
          "id": "evaluation-psm_did-prompt",
          "type": "prompt",
          "title": "이 프롬프트를 붙여넣고 보내 주세요",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣어 주세요. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 눌러요.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 줘요. 파일이 없다는 답변이면 해당 파일부터 다시 첨부해 주세요.",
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
            "ai": "사전 특성으로 비교할 사람을 찾고 동일 표본의 전후 변화와 조건부 구간을 계산하게 해요.",
            "learner": "최종 표본과 변화량을 그림에서 읽고 결과로 말할 수 없는 내용도 적어 주세요."
          }
        },
        {
          "id": "evaluation-psm_did-review",
          "type": "review",
          "title": "그럴듯한 초안인지, 근거가 맞는지 살펴봐요",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인해 주세요. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 남겨요.",
          "expected": "근거를 대조했고, 고칠 부분과 아직 확인하지 못한 부분을 구분했어요.",
          "checks": [
            "매칭·완전 관측·분석 표본과 DID의 조건부 구간을 구분했어요.",
            "처치 이전 변수만으로 성향점수를 추정했어요.",
            "잔여 불균형·결측·사전 경로와 평가자 민감도를 결과와 함께 읽었어요."
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/06_PSM_DID.md"
        },
        {
          "id": "evaluation-psm_did-chart",
          "type": "visualization",
          "title": "같은 사람의 전후 변화 그림을 읽어봐요",
          "location": "내 PC · 브라우저의 분석 결과",
          "body": "ChatGPT가 실제로 만든 19_DID변화_시각화.html을 내려받아 브라우저에서 열어 주세요. 아래 질문에 답하고 내 해석을 작업 메모에 적어요. 파일 생성이 안 됐다면 제공 예시를 읽은 범위를 구분해 기록해 주세요.",
          "expected": "그래프의 축·분모·원표를 확인했고 내 해석과 직접 실행 여부를 구분했어요.",
          "resultFile": "19_DID변화_시각화.html",
          "examplePath": "10_시나리오실습/05_평가/08_분석결과/19_DID변화_시각화.html",
          "questions": [
            "두 시점에 같은 완전 관측 표본을 썼나요? 참석·불참 변화량과 그 차이를 원표와 맞춰 보세요.",
            "점수 차이와 조건부 구간을 말하고, 전체 인원의 확정적 효과로 말할 수 없는 이유를 적어 주세요."
          ]
        },
        {
          "id": "evaluation-psm_did-save-1",
          "type": "save",
          "title": "이 결과 파일을 PC에 저장해 주세요",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮겨 주세요. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 돼요.",
          "expected": "05_평가분석_내결과.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있어요.",
          "path": "08_실습산출물/01_Enterprise/05_평가분석_내결과.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인해 주세요. .md 뒤에 .txt가 붙거나, 코드의 ``` 표시까지 파일에 들어가지 않도록 해요. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장해 주세요."
        },
        {
          "id": "evaluation-handoff",
          "type": "handoff",
          "title": "다음 단계에 가져갈 것을 확인할게요",
          "location": "내 PC · 결과 폴더",
          "body": "파일 이름만 적은 메모가 아니라 실제 저장한 결과를 다시 열어 봐요. 다음 단계에서는 이 결과를 새 대화에 첨부할 거예요.",
          "expected": "이어갈 파일과 남겨 둔 판단을 확인했어요.",
          "checks": [
            "72명 응답과 문항별 유효 응답·결측의 분모를 확인했어요.",
            "감정 분류 초안을 원문과 대조하고 애매한 의견을 남겼어요.",
            "매칭·완전 관측·분석 표본과 DID의 조건부 구간을 구분했어요.",
            "분포·변화 그래프의 분모와 표본을 원표와 맞추고 내 해석을 남겼어요."
          ],
          "outputs": [
            "08_실습산출물/01_Enterprise/05_반응분석_작업메모.md",
            "08_실습산출물/01_Enterprise/05_평가분석_내결과.md"
          ],
          "outputChoices": [],
          "nextStage": "결과보고서로 정리해요",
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
      "title": "결과보고서로 정리해요",
      "minutes": 20,
      "goal": "앞 단계의 실제 결과와 근거를 한 보고서에 연결해요.",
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
        "요구→목표→콘텐츠→운영→평가→개선 제안의 근거가 이어져요.",
        "가상 자료와 실제 수행·미확인 사항을 구분했어요.",
        "최종 파일을 다시 열어 수치·출처·표·누락을 확인했어요."
      ],
      "recoveryExamples": [
        "10_시나리오실습/07_예시결과/06_최종결과보고_예시.md"
      ],
      "learningFocus": {
        "decision": "무엇을 확인했고 다음에는 무엇을 바꿀까요?",
        "demonstration": "앞 단계의 근거와 판단을 한 보고서로 연결하는 예를 볼게요.",
        "practice": "결론 하나를 골라 근거·분모·한계가 보고서 안에서 이어지는지 확인해 주세요."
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
          "title": "새 대화에서 이번 단계를 시작할게요",
          "location": "브라우저 · ChatGPT Enterprise",
          "body": "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽어요. 새 대화를 열어 주세요. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 보낼 거예요.",
          "expected": "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했어요.",
          "phase": {
            "id": "report",
            "title": "결과보고서로 정리해요",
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
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "01_요구분석_내결과.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/01_요구분석_내결과.md",
          "own": true,
          "phaseTitle": "결과보고서로 정리해요"
        },
        {
          "id": "report-report-own-2",
          "type": "attachment",
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "02_과정설계_내결과.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/02_과정설계_내결과.md",
          "own": true,
          "phaseTitle": "결과보고서로 정리해요"
        },
        {
          "id": "report-report-own-3",
          "type": "attachment",
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "03_콘텐츠제작_내기록.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/03_콘텐츠제작_내기록.md",
          "own": true,
          "phaseTitle": "결과보고서로 정리해요"
        },
        {
          "id": "report-report-own-4",
          "type": "attachment",
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "04_운영일지_내결과.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/04_운영일지_내결과.md",
          "own": true,
          "phaseTitle": "결과보고서로 정리해요"
        },
        {
          "id": "report-report-own-5",
          "type": "attachment",
          "title": "내 앞 단계 결과를 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.",
          "expected": "05_평가분석_내결과.md 파일명이 현재 대화의 입력창에 보여요.",
          "path": "08_실습산출물/01_Enterprise/05_평가분석_내결과.md",
          "own": true,
          "phaseTitle": "결과보고서로 정리해요"
        },
        {
          "id": "report-report-input-1",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "01_공통운영가정.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/03_설계개발/01_공통운영가정.md",
          "own": false,
          "real": false,
          "phaseTitle": "결과보고서로 정리해요",
          "inputNumber": 1,
          "inputTotal": 2
        },
        {
          "id": "report-report-input-2",
          "type": "attachment",
          "title": "이 자료를 하나 더 첨부해 주세요",
          "location": "ChatGPT · 첨부 메뉴",
          "body": "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.",
          "expected": "04_최종보고서_구조.md 파일명이 입력창에 추가됐어요.",
          "path": "10_시나리오실습/03_설계개발/04_최종보고서_구조.md",
          "own": false,
          "real": false,
          "phaseTitle": "결과보고서로 정리해요",
          "inputNumber": 2,
          "inputTotal": 2
        },
        {
          "id": "report-report-prompt",
          "type": "prompt",
          "title": "이 프롬프트를 붙여넣고 보내 주세요",
          "location": "ChatGPT · 메시지 입력창",
          "body": "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣어 주세요. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 눌러요.",
          "expected": "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 줘요. 파일이 없다는 답변이면 해당 파일부터 다시 첨부해 주세요.",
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
            "ai": "내 단계별 결과를 근거·성과·한계·개선 조치가 이어지는 보고서로 묶게 해요.",
            "learner": "결론 하나의 근거·분모·미확인 사항을 앞 단계 파일과 대조해 주세요."
          }
        },
        {
          "id": "report-report-review",
          "type": "review",
          "title": "그럴듯한 초안인지, 근거가 맞는지 살펴봐요",
          "location": "ChatGPT 응답 · 원자료 · 내 판단",
          "body": "아래 기준을 하나씩 확인해 주세요. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 남겨요.",
          "expected": "근거를 대조했고, 고칠 부분과 아직 확인하지 못한 부분을 구분했어요.",
          "checks": [
            "요구부터 개선 제안까지 근거가 이어져요.",
            "가상 자료와 실제 수행·미확인 사항을 구분했어요.",
            "수치의 분모·출처·해석 범위와 인용 위치가 담겼어요."
          ],
          "promptPath": "10_시나리오실습/06_프롬프트/07_최종결과보고.md"
        },
        {
          "id": "report-report-save-1",
          "type": "save",
          "title": "이 결과 파일을 PC에 저장해 주세요",
          "location": "ChatGPT 다운로드 → 내 PC",
          "body": "응답에 있는 파일을 내려받고 아래 위치로 옮겨 주세요. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 돼요.",
          "expected": "06_최종결과보고서.md 파일을 실제로 저장했고 VS Code에서 다시 열 수 있어요.",
          "path": "08_실습산출물/01_Enterprise/06_최종결과보고서.md",
          "note": "저장 대화상자의 파일 형식과 이름을 확인해 주세요. .md 뒤에 .txt가 붙거나, 코드의 ``` 표시까지 파일에 들어가지 않도록 해요. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장해 주세요."
        },
        {
          "id": "report-handoff",
          "type": "handoff",
          "title": "처음의 질문부터 보고서까지 이어졌나요?",
          "location": "내 PC · 결과 폴더",
          "body": "최종 보고서를 다시 열고 요구·목표·콘텐츠·운영·평가·개선 제안이 같은 사례로 이어지는지 확인해 주세요. 직접 수행한 것, 제공 예시를 사용한 것, 아직 확인하지 못한 것을 구분해 남겨요.",
          "expected": "문서의 본문·표·근거가 읽히고, 다음 실무에서 확인할 질문까지 정리했어요.",
          "checks": [
            "요구→목표→콘텐츠→운영→평가→개선 제안의 근거가 이어져요.",
            "가상 자료와 실제 수행·미확인 사항을 구분했어요.",
            "최종 파일을 다시 열어 수치·출처·표·누락을 확인했어요."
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
      "text": "첨부한 02_교육요구_요청.csv가 실제로 읽히는지 함께 확인해 주세요.\n\n1. 읽은 파일명, 행 수, 열 이름, course_id를 알려 주세요. CSV의 첫 줄은 열 이름이므로 행 수에서 제외해 주세요.\n2. 첫 요청의 request_id와 fictional_request를 보여 주세요.\n3. is_synthetic이 뜻하는 바와 이 파일로 아직 판단할 수 없는 것을 한 문장씩 설명해 주세요.\n\n파일이 없거나 읽지 못했다면 내용을 추측하지 말고 어느 단계에서 멈췄는지 알려 주세요. 요구분석이나 교육 설계는 아직 시작하지 않습니다.",
      "revision": "",
      "sourceSha256": "d26ccdbe3589b4ebdeab04a95e140c3b69d3d4533d0b59ff3fd4a2552492dc8a"
    },
    "10_시나리오실습/06_프롬프트/01_요구분석.md": {
      "path": "10_시나리오실습/06_프롬프트/01_요구분석.md",
      "text": "당신은 HRD 요구분석을 함께 검토하는 동료입니다. 첨부된 자료를 사용해 가상 과정 SYN_COURSE_AI_LEADER_2027_01의 요구분석 초안을 작성해 주세요. 기준일은 가상 2027-07-27입니다. 실제 외부 자료는 2026-12-01까지 확인한 원문 발췌이며, 가상 교육생·조직 자료와 구분합니다.\n\n먼저 다음 아홉 파일을 읽었는지 확인해 주세요: 00_시나리오와파일안내.md, 00_자료읽기안내.md, 01_ILO_생성형AI와일자리_2025_원문발췌.txt, 02_OECD_AI역량과훈련_2025_원문발췌.txt, 03_고용노동부_AI기초역량_2026.txt, 01_전체리더_사전명부.csv, 02_교육요구_요청.csv, 03_학습자니즈_설문.csv, 04_인터뷰.csv. 누락되거나 읽지 못한 파일이 있으면 필요한 파일명만 알려 주고 분석을 멈추세요. 파일 경로나 제목만 보고 본문을 읽은 것으로 간주하지 마세요.\n\n자료가 모두 읽히면 아래 순서로 분석해 주세요.\n\n1. 외부 환경: ILO·OECD·고용노동부 자료에서 교육 기획에 관련된 변화 3가지를 정리하세요. 출처 ID와 원문 구간 또는 쪽, 발표일을 붙이고 제공된 발췌 범위 안에서 설명하세요. 직무의 AI 노출을 실직률로, 해외 훈련 공급 현황을 우리 가상 조직의 역량 부족으로 바꾸지 마세요. 정책·전망과 이미 관찰된 사실을 나누세요.\n2. 조직·업무·학습자: 명부의 인원과 맥락, 설문 응답자 수와 모집단 대비 범위, 결측을 먼저 확인하세요. 설문은 중요도·자기평가·학습 여건이고 실제 수행 검사와 다릅니다. 중요도와 자신감의 차이는 탐색용 신호로만 읽으세요. 요청 ID·설문 need_id·인터뷰 ID를 보존하고, 각 자료가 뒷받침하거나 서로 다른 이야기를 하는 지점을 설명하세요.\n3. 수행 격차와 원인: 기대하는 업무 행동, 현재 관찰·보고된 상태, 근거, 부족한 확인을 나누세요. 지식·절차·판단·대인 행동의 연습 필요와 시간·권한·자료 접근·업무 절차·상사 지원의 문제를 구분하세요. 요청자가 교육을 원한다는 이유만으로 원인을 역량 부족으로 확정하지 마세요.\n4. 우선순위: 근거가 있는 필요에 N01부터 ID를 붙이세요. 업무 영향, 대상 범위, 교육으로 바꿀 가능성, 근거의 충분성을 각각 낮음·중간·높음과 이유로 설명하세요. 점수를 계산한다면 기준과 가중치를 먼저 공개하고, 자료가 부족한 항목은 확인 필요로 두세요. 1순위와 보류 항목을 골라 이유를 비교하세요.\n5. 대응: 교육으로 연습할 행동, 교육 밖의 조치, 함께 필요한 조치를 제시하세요. 실제로 확인하지 않은 예산·정책·사업 효과는 가정으로 표시하세요. 추가로 물어볼 질문은 누구에게 무엇을 확인할지까지 적으세요.\n6. 설계에 넘길 요약: 우선 행동, 대상의 차이, 사전지식, 필요한 지원, 제약, 평가에서 확인할 질문을 정리하세요. 공통 목표 O1 판단·O2 코칭·O3 협업·O4 책임 있는 AI와 연결하되 모든 요구를 억지로 네 목표에 맞추지는 마세요.\n\n결과 구조는 요약 → 자료 범위와 결측 → 외부 환경 → 필요·원인·우선순위 표 → 교육/비교육 대응 → 확인 질문 → 설계 전달사항으로 해 주세요. 표에는 N ID, 근거 파일·행 ID·열 또는 원문 구간, 사실/해석/가정의 구분을 넣어 주세요. 운영 결과, 참석·수료 인원, 사후 설문·평가 점수는 사전 판단의 근거로 사용하지 마세요.\n\n마지막에는 내가 판단할 질문 3개와 “나의 채택·수정·보류 및 이유”라는 빈 기록란을 남겨 주세요. 내 생각을 대신 채우지 마세요. 파일 생성 기능을 사용할 수 있으면 01_요구분석_내결과.md를 내려받을 수 있게 제공하고, 사용할 수 없다면 같은 이름으로 저장할 완전한 Markdown 본문을 보여 주세요. 내 PC에 자동 저장했다고 말하지 마세요.",
      "revision": "방금 요구분석에서 내가 고치고 싶은 부분은 다음과 같습니다: [내가 확인한 문제와 이유를 적어 주세요]. 해당 주장과 원자료의 근거를 다시 대조하고, 사실·해석·가정을 나누어 수정해 주세요. 근거가 없으면 확인 필요로 남기고, 우선순위와 설계 전달사항에 어떤 변화가 생겼는지도 보여 주세요. 내 판단 기록은 보존한 뒤 01_요구분석_내결과.md 전체 수정본을 제공해 주세요.",
      "sourceSha256": "e0c9c7fba172e1f2d2568ca4fe583e2b4c9376eb0ec1dce6d726e5920a1f6a05"
    },
    "10_시나리오실습/06_프롬프트/02_과정설계.md": {
      "path": "10_시나리오실습/06_프롬프트/02_과정설계.md",
      "text": "첨부한 내 요구분석을 출발점으로 가상 리더 과정 SYN_COURSE_AI_LEADER_2027_01을 설계해 주세요. 당신은 내 선택의 근거를 확인하고 대안을 설명하는 교수설계 동료입니다.\n\n필수 파일은 01_요구분석_내결과.md, 01_공통운영가정.md, 02_교수학습설계_조건.md입니다. 모두 실제로 읽었는지 확인하고, 빠진 파일이나 설계에 꼭 필요한 정보가 없으면 필요한 자료와 질문을 먼저 제시하세요. 내 요구분석을 제공 예시로 바꾸거나 빈 근거를 새 사실로 채우지 마세요. 내가 보류한 판단은 보류 상태로 이어 주세요.\n\n설계 기준일은 가상 2027-07-27입니다. 공통 가정에서는 목표·일정·판정 기준 등 계획 조건만 사용하세요. 아직 일어나지 않은 출결·설문·다면평가 결과를 대상 선정이나 우선순위의 근거로 사용하지 마세요.\n\n1. 요구분석의 우선 필요 N ID, 대상의 차이, 사전지식, 제약, 교육 밖의 조치를 요약하세요. 어떤 필요를 교육목표로 바꿀지, 무엇은 다른 조치로 남길지 이유를 설명하세요.\n2. 관찰 가능한 행동목표를 작성하세요. 상황·수행 행동·완료 기준을 포함하고 공통 O1~O4와 연결하세요. 새 목표가 필요하면 별도 ID로 표시하고 기존 다면평가 문항이 이를 측정한다고 가정하지 마세요.\n3. 각 목표의 내용이 사실·개념·절차·판단·대인 행동 중 어디에 해당하는지 판단하세요. 그 특성과 학습자의 경험에 맞게 완성 예시, 일부 완성 과제, 직접 수행, 사례 비교, 역할연습, 동료 피드백, 기억해서 답하기 등의 전략을 선택하고 선택 이유를 붙이세요. 전략 이름만 나열하지 마세요.\n4. 학습자의 인지 부담을 줄이는 방법을 활동에 구체적으로 넣으세요. 한 번에 할 행동, 설명과 예시의 위치, 정보를 나눌 단위, 초보자에게 줄 도움, 익숙한 사람이 건너뛸 설명, 도움이 줄어드는 시점을 정하세요. 장식과 중복을 줄이되 필요한 근거와 완료 기준을 생략하지 마세요.\n5. 2027-08-03·04·06·07의 네 차시를 각각 180분으로 구성하세요. 도입·시연·연습·피드백·수정·정리와 필요한 휴식 시간을 포함해 합계가 맞는지 계산하세요. 이것은 오늘 HRD 특강의 180분과 다른 12시간 가상 과정입니다.\n6. 목표–활동–평가 정렬표를 만드세요. N ID → 목표 ID → 연습 과제 → 평가 기준 → 피드백·재수행 → 현업 적용 지원을 연결하세요. 출결 수료, 수업 중 성취, 반응, 현업 행동을 구분하세요. 측정하지 않은 루브릭 점수를 만들어 넣지 마세요.\n7. 다음 개발 실습에서 만들 한 목표·한 10~15분 학습 구간을 추천하세요. 해당 구간의 화면 순서, 강사가 말할 내용, 학습자가 할 일, 확인 기준, 필요한 가상 업무 자료를 구체화하세요. PowerPoint 3~5장 또는 단일 HTML로 구현할 수 있는 범위로 제한하세요.\n8. 공통 운영 가정과 달라진 목표·대상·시간·콘텐츠·운영 방식이 있으면 차이와 이후 제공 데이터의 해석 한계를 표로 정리하세요. 실제 회사 정책이나 예산은 확인되지 않았다면 확인 필요로 두세요.\n\n결과는 설계 근거 → 행동목표 → 전체 4차시 시간표 → 목표·활동·평가 정렬표 → 개발할 구간의 상세 설계 → 운영·평가에 넘길 조건 → 공통 가정과의 차이 순서로 작성하세요. 내 판단을 적을 빈 칸과 확인 질문 3개를 남기세요. 02_과정설계_내결과.md의 전체 본문을 제공하고, 가능하면 다운로드 파일도 만들어 주세요. 내 PC에 저장된 것으로 간주하지 마세요.",
      "revision": "설계안의 [목표 또는 활동]을 다시 검토해 주세요. 요구분석의 근거는 [N ID와 내 판단]입니다. 지금 활동으로 목표 행동을 확인할 수 있는지, 초보자가 한 번에 처리해야 할 정보가 과도하지 않은지 살펴보고 대안 두 가지를 비교해 주세요. 내가 고를 수 있도록 시간·지원·평가 방식의 차이를 설명하고, 선택 이후 전체 시간표와 정렬표를 함께 수정해 주세요.",
      "sourceSha256": "845c88e49bc45ba271ee5563c8d473ab89a188b397daa1e54b26ed1019efe1d8"
    },
    "10_시나리오실습/06_프롬프트/03_콘텐츠제작.md": {
      "path": "10_시나리오실습/06_프롬프트/03_콘텐츠제작.md",
      "text": "선택 형식: HTML\n\n첨부한 02_과정설계_내결과.md, 03_학습콘텐츠_제작기준.md, 05_학습용업무사례.md를 읽고, 내가 설계한 한 목표·한 10~15분 학습 구간을 실제 콘텐츠로 제작해 주세요. 파일이 없거나 대상 구간을 찾을 수 없다면 먼저 확인하고 내용을 임의로 바꾸지 마세요.\n\n과정 ID, 필요 N ID, 목표 ID, 차시, 완료 기준을 먼저 밝혀 주세요. 가상 업무 사례 중 목표에 맞는 것을 사용하되 내 설계와 달라지면 이유를 설명하세요. 12시간 전체를 한 파일에 압축하지 않습니다.\n\n화면은 다음 네 장면으로 구성해 주세요.\n1. 지금 이 행동이 필요한 업무 상황과 오늘 할 일.\n2. 완성 예시와 판단 과정을 보여 주는 짧은 설명.\n3. 학습자가 직접 해볼 작은 과제. 예시 답은 활동 이후에 확인하게 구성.\n4. 스스로 확인할 기준, 자주 놓치는 지점, 수정 예시와 다음 업무 적용 질문.\n\n학습자가 보는 문장은 강사가 옆에서 말하듯 짧고 자연스럽게 써 주세요. 한 화면에는 한 가지 핵심 행동을 먼저 보여 주세요. 용어를 처음에 풀어 쓰고 제목과 파일 이름을 일관되게 유지하세요. 근거가 없는 통계·회사 정책·성과를 추가하지 마세요. 실제 화면이 아닌 설명용 그림은 그렇게 표시해 주세요.\n\nHTML이면 외부 패키지·CDN·로그인 없이 열리는 UTF-8 단일 파일 03_학습콘텐츠.html로 만들어 주세요. 의미 있는 제목, 명확한 버튼 이름, 키보드 이동, 색 이외의 상태 설명, 좁은 화면과 확대 시의 읽기 흐름을 고려하세요. 개인 입력을 외부로 전송하지 마세요. 작성한 코드와 실제 실행·화면 관찰을 구분하고, 관찰하지 않은 동작을 검증했다고 말하지 마세요.\n\n선택한 형식에 맞는 상호작용 하나를 반드시 넣어 주세요. HTML에서는 학습자가 답을 선택하거나 짧게 작성한 뒤 예시·피드백을 확인하게 하세요. PowerPoint에서는 슬라이드 쇼에서 선택 버튼이나 링크를 눌러 피드백 장면으로 이동하고 과제로 돌아올 수 있게 하세요. 열린 판단 과제라면 한 답을 자동 정답으로 판정하지 말고 선택 이유와 확인 기준을 비교하게 하세요. 내가 시험할 시작 화면, 누를 곳, 기대되는 변화도 알려 주세요.\n\nPowerPoint이면 3~5장의 03_학습콘텐츠.pptx를 만들어 주세요. 화면의 핵심 문장·활동 안내와 강사가 말할 발표자 노트를 분리하세요. 그림의 출처, 목표 ID, 활동의 완료 기준을 포함하세요. 파일 생성 기능을 사용할 수 없다면 그 사실을 먼저 말하고 슬라이드별 제목·본문·노트·배치안 전체를 제공하세요. 그 경우 PPTX가 완성되었다고 표시하지 마세요.\n\n콘텐츠와 함께 03_콘텐츠제작_내기록.md도 작성해 주세요. 목표·설계 근거, 사용한 사례, 파일명, 화면별 목적, 설계에서 달라진 점, 운영에 전달할 제목·제공 시점·제출 과제를 넣으세요. 내가 실제로 열어 보고 채울 “확인한 환경과 화면 / 직접 해본 선택·입력과 피드백 / 바꾸기로 한 한 가지와 이유 / 수정 전후 차이 / 다시 열어 확인한 결과 / 아직 확인하지 못한 부분 / 나의 채택·수정·보류 이유”는 빈 칸으로 남겨 주세요. 가능하면 실제 파일을 다운로드할 수 있게 제공하고, 불가능하면 저장 가능한 전체 본문이나 코드를 제공하세요. 내 PC에 자동 저장되었다고 말하지 마세요.",
      "revision": "지금 콘텐츠의 [실제로 열어 본 화면과 직접 한 행동]에서 [실제로 나온 결과]를 확인했습니다. [바꾸려는 설명·선택지·피드백 한 가지]를 [이유] 때문에 고치고 싶습니다. 목표와 완료 기준은 유지하면서 이 변경을 반영해 주세요. 무엇을 바꿨는지 설명하고, 실제 콘텐츠 파일과 03_콘텐츠제작_내기록.md를 함께 갱신해 주세요. 수정본에서 내가 다시 해 볼 행동과 기대 결과를 알려 주세요. 아직 다시 열어 보지 않은 수정본은 미확인으로 남기고, 내 관찰 결과를 대신 채우지 마세요.",
      "sourceSha256": "e74ac316c093432d538c9011853ef08360530fcd8894ae8a798dd1d52c9df2e5"
    },
    "10_시나리오실습/06_프롬프트/04_교육운영.md": {
      "path": "10_시나리오실습/06_프롬프트/04_교육운영.md",
      "text": "첨부한 내 설계와 학습 콘텐츠를 사용해 교육 운영 페이지 04_운영페이지.html과 운영 기록 04_운영일지_내결과.md를 만들어 주세요.\n\n필수 입력은 02_과정설계_내결과.md, 03_콘텐츠제작_내기록.md, 내가 만든 03_학습콘텐츠.html 또는 03_학습콘텐츠.pptx 중 하나, 01_공통운영가정.md, 07_운영종료_스냅샷.csv, 05_차시별출결_기록.csv, 06_질문과과제_운영기록.csv, 00_실행안내.md입니다. 파일이 빠졌으면 먼저 알려 주세요. 내 콘텐츠 없이 제공 예시를 내 결과로 연결하지 마세요.\n\n과정은 SYN_COURSE_AI_LEADER_2027_01입니다. 이 단계는 공통 가상 교육의 8월 운영 종료 상태를 가정하며, 나중의 11월 다면평가 결과를 사용하지 않습니다. 실제 특강 참여자 6명과 가상 리더 240명을 구분하세요.\n\n운영 페이지에 다음을 넣어 주세요.\n1. 과정 소개, 네 차시의 일정·목표·할 일, 준비물.\n2. 내가 만든 콘텐츠를 여는 분명한 링크. 운영 HTML과 콘텐츠를 같은 폴더에 저장했을 때 실제 파일명으로 연결되게 하고, 파일을 찾지 못하면 확인 방법을 알려 주세요.\n3. 가상 운영 자료에서 계산한 초대·참석·불참·수료·부분참석의 구분과 분모. 참석시간>0, 수료시간≥9.6 규칙을 사용하고 표시용 반올림으로 판정을 바꾸지 마세요. 차시별 기록과 일치하는지 확인하세요.\n4. 제공된 가상 질문·과제와 처리 상태. 질문과 과제를 구분하고 미답변을 찾을 수 있게 하세요. 이 제공 기록과 내가 직접 시험할 공유 게시판의 새 글은 출처를 분리하세요.\n5. 실제 공유 게시판으로 이동하는 버튼과 연결 상태 안내. 강사가 알려 준 게시판 주소가 없으면 “아직 게시판 주소를 연결하지 않았어요”로 표시하세요. 주소를 임의로 만들거나 연결되지 않은 상태에서 등록 완료를 보여 주지 마세요. 주소를 받은 뒤 내가 입력하거나 수정할 위치와, 새 창에서 게시판을 여는 방법을 알려 주세요.\n\n게시판 구조와 실행 방법은 첨부된 00_실행안내.md를 따르세요. 서버와 저장소를 함께 사용하는 게시판이며 GitHub Pages만으로 공유 저장이 이루어지는 것은 아닙니다. localStorage, 같은 브라우저의 탭 간 메시지, 고정 예시 목록을 여러 기기의 실시간 동기화라고 설명하지 마세요. 게시판 주소가 준비되면 별도 창의 실제 게시판에서 시험하도록 안내하고, 안내 파일에 없는 API를 추측해 구현하지 마세요.\n\n강사는 제공된 서버를 실행하고 질문 저장·화면 전달을 설명합니다. 학습자는 자신의 운영 페이지에 실제 주소를 연결하고 질문·답변·CSV 내보내기를 확인합니다. 운영일지에는 사용한 제공 구현, 내가 연결하거나 수정한 부분, 강사 시연으로 본 부분을 나누세요. 제공 서버 사용을 내가 서버를 처음부터 개발한 것처럼 쓰지 마세요.\n\n운영일지에는 다음 확인표를 넣고 실제 관찰 부분은 빈 칸으로 남겨 주세요: 콘텐츠 열기, 내 운영 페이지에서 실제 게시판 열기, A 화면의 질문 등록, 별도 B 화면에서 새로고침 없이 수신, B의 답변 또는 상태 변경, A에서 변경 확인, 재접속 후 저장된 글 확인, CSV 내려받기와 내용 확인. 같은 PC의 독립된 두 창 시험과 서로 다른 PC의 시험을 구분해 기록하게 해 주세요. 실행하지 않은 항목은 미실행이며 AI가 성공으로 채우지 않습니다.\n\n제공 가상 운영 CSV의 집계, 내 페이지의 실제 확인, 게시판 시험 기록, 미발송 안내문 초안을 구분해 주세요. 내 설계와 공통 운영 가정의 차이를 표로 남기고, 제공된 미래 설문·다면평가가 내 콘텐츠나 게시판 시험으로 생성된 자료라고 쓰지 마세요. 운영 공지는 문안만 만들고 보내지 않습니다.\n\n학습자에게 보이는 문장은 편안한 설명 말투로 작성하세요. HTML은 외부 라이브러리 없이 열리게 만들고, 실제로 확인한 동작과 아직 확인하지 못한 동작을 나누세요. 가능하면 두 결과 파일을 내려받을 수 있게 제공하고, 그렇지 않으면 저장 가능한 전체 본문을 제공하세요. 파일을 내 PC에 자동 저장했다고 말하지 마세요.",
      "revision": "운영 페이지에서 실제로 확인한 문제는 [화면·행동·나온 결과]입니다. 기대한 결과는 [내용]입니다. 첨부한 최종 파일과 실행 안내를 기준으로 원인을 좁혀 주세요. 수정본을 제시하고 다시 확인할 행동 하나를 알려 주세요. 내가 재확인하기 전에는 운영일지의 미확인 상태를 완료로 바꾸지 마세요.",
      "sourceSha256": "902ced98ab8199bfa2784a72df9b8ca999a526ebb4f7d7612f02b366c4ac929b"
    },
    "10_시나리오실습/06_프롬프트/05_반응과텍스트분석.md": {
      "path": "10_시나리오실습/06_프롬프트/05_반응과텍스트분석.md",
      "text": "가상 교육 SYN_COURSE_AI_LEADER_2027_01의 반응 설문과 주관식 의견을 분석해 주세요. 필수 첨부는 04_운영일지_내결과.md, 01_반응설문.csv, 01_전체리더_참석현황.csv, 05_변수와분석기준.md, 06_분석실행.py입니다. 누락·읽기 실패가 있으면 해당 파일을 요청하고 멈추세요.\n\n먼저 내 운영일지에서 실제로 확인한 것과 제공된 가상 운영 상태를 구분하세요. 반응 설문은 SCENARIO_V1 공통 과정을 가정해 만든 자료입니다. 내가 만든 콘텐츠를 실제로 교육한 뒤 수집한 응답으로 설명하지 마세요.\n\n1. 자료 확인: course_id·leader_id·response_id의 범위, 중복, 참석자와의 결합, 척도 범위, 문항별 결측을 확인하세요. 초대자·참석자·수료자·설문 응답자를 구분하고 응답률의 분모를 밝히세요. 미응답과 낮은 점수는 다른 상태입니다.\n2. 수치 분석: 각 문항의 유효 N·결측 N·분포·중앙값·평균·표준편차를 계산하세요. 1~5점 응답의 분포를 함께 보여 주고 평균 하나로 모든 사람이 만족했다고 설명하지 마세요. 수료 여부별 비교는 기술적 비교로 표시하고 집단 크기와 응답 편향을 설명하세요. 없는 문항이나 전체 만족도 합성지표를 임의로 만들지 마세요.\n3. 코드 실행: 첨부된 분석 기준과 코드를 먼저 읽고 실제 첨부 파일이 있는 경로를 확인하세요. 06_분석실행.py의 --mode reaction, --input-dir, --output-dir 옵션으로 제공된 분석을 실행하세요. 첨부 파일 위치를 확인하지 않고 /mnt/data에 있다고 가정하지 마세요. 원본 CSV는 바꾸지 말고 결과를 별도 폴더에 저장하세요. 결과 폴더에 18_반응분포_시각화.html이 실제로 생성되었는지 확인하고, 생성된 파일을 내려받을 수 있게 제공하세요. 이 HTML은 별도 시각화 패키지를 설치하지 않고 브라우저에서 여는 결과입니다. 데이터 분석 실행 기능이나 필요한 라이브러리가 없으면 계산 완료로 꾸미지 말고 실행하지 못한 이유와 필요한 다음 행동을 알려 주세요.\n4. 텍스트 분석: open_comment 전체에서 비어 있는 응답을 먼저 구분하세요. 긍정·부정·혼합·중립·판단 보류의 정의를 제시하고 response_id를 보존한 코딩표를 만드세요. 코드의 키워드 분류는 검토용 초안이며 정답 라벨이 아닙니다. 문맥, 긍정과 개선 요구가 섞인 표현, 풍자·모호함을 원문과 대조하세요. 애매한 응답과 사람이 확인할 사례를 따로 보여 주세요.\n5. 주제 분석: 실습의 도움, 진행 속도, 설명, 현업 적용 여건 등 실제 의견에 나타나는 주제를 귀납적으로 묶고 분류 기준을 공개하세요. 복수 주제를 허용하면 합계가 응답 수를 넘을 수 있음을 설명하세요. 주제·감정별 건수에는 유효 원문 수와 분모를 붙이고 대표 인용은 해당 응답 ID를 연결하세요. 일부 예시를 전체 의견 빈도로 바꾸지 마세요.\n6. 해석: 교육생의 경험에서 개선할 점과 추가로 확인할 점을 구분하세요. 만족·적용 의향을 학습 성취나 실제 행동 변화로 바꾸어 쓰지 마세요. 응답하지 않은 사람에 대해서는 의견을 추측하지 마세요.\n7. 그래프 읽기: 실제 생성된 18_반응분포_시각화.html의 문항별 1~5점 분포, 유효 응답 수, 문항 결측 수를 같은 실행의 01_반응기술통계.csv와 대조하세요. 빈칸을 0점으로 넣거나 모든 문항의 분모를 같게 만들지 마세요. 사람이 답할 질문으로 “평균 하나만 보면 놓칠 수 있는 응답 분포는 무엇인가요?”와 “이 문항의 비율은 몇 명을 기준으로 읽어야 하나요?”를 남기세요. 실제로 생성·제공하지 않은 그래프를 완성했다고 말하지 마세요.\n\n결과는 자료 점검 → 실제 실행 기록 → 반응 통계와 그래프의 근거 → 텍스트 코딩과 애매한 사례 → 개선 후보 → 한계 순서로 05_반응분석_작업메모.md에 정리해 주세요. 계산한 CSV·코딩표·실제 생성된 HTML 그래프도 함께 제공하고, 가능하면 분석 결과 묶음에 보관할 수 있게 해 주세요. 내가 그래프를 열어 읽은 해석과 원문을 대조한 기록란은 비워 두세요. 코딩을 수정하면 최초 분류와 수정 이유를 남기게 해 주세요. 가능한 경우 파일을 내려받을 수 있게 제공하고, 불가능하면 저장 가능한 전체 본문을 보여 주세요. 실행하지 못하고 제공 예시를 읽었다면 “미실행 / 제공 결과를 읽음”으로 구분하고, 제공되지 않은 파일을 있다고 가정하지 마세요.",
      "revision": "텍스트 코딩의 [response_id]를 원문과 다시 비교해 주세요. 내가 다르게 읽은 이유는 [내 이유]입니다. 분류 정의와 그 정의의 적용을 나누어 검토하고, 수정하는 경우 이전 라벨·새 라벨·수정 이유를 기록해 주세요. 전체 건수와 분모도 다시 계산하고 작업 메모를 갱신해 주세요. 사람이 검토하지 않은 나머지 응답까지 검토 완료로 표시하지 마세요.",
      "sourceSha256": "1d6970fe83bfee203f5d8aa0746818246da21388b765ed7ea9a620fce3698bd5"
    },
    "10_시나리오실습/06_프롬프트/06_PSM_DID.md": {
      "path": "10_시나리오실습/06_프롬프트/06_PSM_DID.md",
      "text": "첨부한 가상 자료로 PSM과 DID를 실제로 실행하고, 앞서 만든 반응 분석과 함께 평가 결과를 정리해 주세요. 필수 첨부는 04_운영일지_내결과.md, 05_반응분석_작업메모.md, 01_전체리더_사전명부.csv, 01_전체리더_참석현황.csv, 02_다면평가_원자료.csv, 03_리더시점_패널.csv, 05_변수와분석기준.md, 06_분석실행.py입니다. 파일이 없거나 읽을 수 없으면 먼저 알려 주고 분석을 멈추세요.\n\n과정 ID는 SYN_COURSE_AI_LEADER_2027_01입니다. 비무작위 실제 참석을 비교하는 관측 분석이며, 모든 개인·조직·성과 값은 실습용 가상 자료입니다. 내 콘텐츠를 실제로 운영해 수집한 효과 자료가 아닙니다.\n\n1. 분석 질문과 자료를 확인하세요. 비교는 실제 참석시간>0인 참석자와 불참자입니다. 초대 효과, 수료자만의 효과와 구분하세요. 리더·시점·평가자 역할의 키, 중복, 결측, 유효 점수 기준과 1~5점에서 0~100점으로의 집계 방식을 확인하세요. 다면평가 원자료를 재집계해 제공 패널과 일치하는지 검증하세요. 상사·동료·부하와 자기평가를 임의로 섞지 마세요.\n2. 코드와 분석 기준을 읽으세요. 첨부 파일이 실제로 놓인 경로를 확인한 뒤 06_분석실행.py의 --mode psm-did, --input-dir, --output-dir 옵션으로 실행하세요. 필요한 라이브러리나 실행 기능이 없으면 미실행으로 남기세요. 데이터와 모형을 원하는 결과에 맞추어 바꾸지 말고, 수정이 필요하면 오류·변경 이유·변경한 사본을 명시하세요.\n3. PSM을 설명하고 확인하세요. 교육 전 공변량만 사용한 성향점수, 공통 지지 영역, caliper와 매칭 순서·교체 여부, 제외 인원, 매칭쌍 수를 보고하세요. 사후 점수·수료·반응 설문·사후 참석시간을 성향점수의 설명변수로 추가하지 마세요. 처치 정의에 필요한 참석 여부와 사후 예측변수를 구분하세요. 매칭 전·후와 최종 분석 표본의 SMD를 보여 주고 잔여 불균형을 숨기지 마세요.\n4. DID를 계산하세요. 주 비교는 PRE3→POST2이며, 참석자의 평균 변화에서 불참자의 평균 변화를 뺍니다. 각 집단의 사전·사후 또는 변화 평균, 차이, 쌍 수·사람 수·운영단위 군집 수, 0~100점 척도, 군집을 반영한 구간 추정 방법을 제시하세요. 분석 규칙에 따라 완전 관측 쌍을 선택하고, 매칭 직후와 최종 표본이 달라지는 이유를 설명하세요. 인원과 추정치는 실제 실행 결과에서 읽고, 예시와 같은 숫자를 만들려고 데이터나 분석 규칙을 바꾸지 마세요.\n5. 가정을 살펴보세요. 사전 시점의 변화 차이, 결측·탈락, 평가자 구성 변화, 동일 평가자 민감도, 잔여 불균형을 확인하세요. 사전 차이의 유의확률이 크다는 이유로 평행추세가 증명되었다고 쓰지 마세요. 추정 성향점수·고정된 매칭·완전 관측 표본에 조건부인 구간과 전체 매칭 과정의 불확실성을 구분하세요.\n6. 해석을 연결하세요. 반응 설문의 경험·의향과 외부 다면평가의 행동 점수는 다른 질문입니다. 반응 분석을 PSM 공변량으로 넣거나 DID를 전체 240명의 확정적 인과효과로 일반화하지 마세요. 설계와 공통 가정의 차이가 있으면 제공 결과로 확인할 수 없는 부분을 표시하세요.\n7. 그래프를 확인하세요. 결과 폴더에 실제 생성된 19_DID변화_시각화.html을 읽고 내려받을 수 있게 제공하세요. 그래프의 PRE3와 POST2에는 주 비교에 최종 포함된 동일한 완전 관측 쌍을 사용해야 합니다. 같은 실행의 11_주비교_쌍별변화.csv와 08_DID결과.csv의 주 비교 행을 대조해 참석자·불참자의 변화량과 그 차이, 분석 쌍 수·사람 수·운영단위 수가 맞는지 확인하세요. 시점마다 유효 인원이 달라지는 전체 인원의 평균선을 이 그래프와 바꾸어 쓰지 마세요. 변화량과 DID의 단위는 0~100점 척도의 점수 차이이며 퍼센트가 아닙니다. DID의 95% 구간은 고정 매칭·완전 관측 표본에 조건부라는 설명을 함께 유지하세요. 사람이 답할 질문으로 “두 집단의 변화는 각각 얼마이고 그 차이는 무엇인가요?”와 “이 그래프만으로 전체 리더의 교육 효과를 확정할 수 없는 이유는 무엇인가요?”를 남기세요.\n\n05_평가분석_내결과.md에 자료 범위, 실제 실행 명령·환경·오류 여부, 자료 검증, 반응·텍스트 분석 요약, PSM 표본 흐름과 균형, DID 결과표와 그래프의 근거, 민감도, 해석 한계, 다음 수집·개선 제안을 적어 주세요. 원자료 파일명·필터·열·분모를 수치마다 남기고 앞 반응 메모의 내 판단을 보존하세요. 내가 그래프를 열어 읽은 해석은 빈 기록란에 직접 적게 하세요. 실제 생성된 분석 CSV·HTML 그래프와 실행 기록은 가능하면 05_분석결과.zip으로 묶어 제공하세요. 앞 반응 분석의 18_반응분포_시각화.html과 계산 CSV는 실제로 전달받은 경우 함께 보관하고, 파일이 없으면 없다고 표시하세요. 분석을 실행하지 못했거나 제공 예시를 읽은 경우 그 상태를 분명히 표시하고 계산한 결과로 바꾸어 쓰지 마세요.",
      "revision": "평가 보고서의 [문장 또는 표]가 자료가 허용하는 범위보다 강한 주장인지 검토해 주세요. 해당 수치의 원자료·표본·분모·시점·추정 가정을 추적하고, 반응·학습·행동·사업 성과를 혼동한 표현을 고쳐 주세요. 통계 수치 자체를 바꾸어 결론을 맞추지 말고 확인된 결과와 추가로 알아야 할 것을 구분해 05_평가분석_내결과.md를 갱신해 주세요.",
      "sourceSha256": "fea490569e763181dd39c1a21cfca71ea3346dff16005b9c6798031057aba2de"
    },
    "10_시나리오실습/06_프롬프트/07_최종결과보고.md": {
      "path": "10_시나리오실습/06_프롬프트/07_최종결과보고.md",
      "text": "첨부한 다섯 단계의 내 결과를 바탕으로 HRD 실습 최종 결과보고서를 작성해 주세요. 필수 입력은 01_요구분석_내결과.md, 02_과정설계_내결과.md, 03_콘텐츠제작_내기록.md, 04_운영일지_내결과.md, 05_평가분석_내결과.md, 01_공통운영가정.md, 04_최종보고서_구조.md입니다. 빠진 파일을 먼저 알려 주세요. 없는 단계를 성공적으로 수행한 것처럼 채우지 말고 내가 자료를 보완하거나 “미완료로 포함”한다고 선택할 때까지 그 부분의 결과를 확정하지 마세요.\n\n보고서의 과정 ID는 SYN_COURSE_AI_LEADER_2027_01입니다. 실제 외부 공개 근거와 가상 조직·운영·평가 데이터를 사용한 HRD 실습 보고서임을 표지와 요약에 표시하세요. 내 파일에 있는 채택·수정·보류, 미실행, 제공 예시 사용 기록을 보존하세요.\n\n1. 먼저 연결을 점검하세요. 필요 N ID → 목표 ID → 콘텐츠의 활동·완료 기준 → 운영 방식 → 평가 질문·지표 → 개선 제안이 이어지는지 표로 보여 주세요. 파일 사이에서 대상·시간·목표·분모·결과 수치가 충돌하면 어느 파일의 어느 대목인지 밝히고, 근거 없이 하나를 정답으로 고르지 마세요.\n2. 의사결정자가 먼저 읽을 한 쪽 요약을 작성하세요. 왜 이 교육을 검토했는지, 어떤 설계를 선택했는지, 실제로 만든 산출물, 분석에서 확인한 결과와 한계, 다음 운영에서 결정할 사항을 연결하세요.\n3. 본문은 배경·요구분석, 교수학습 설계, 콘텐츠 개발, 교육 운영, 반응·텍스트·PSM·DID 평가, 해석 한계, 개선 실행안 순서로 구성하세요. 각 장에 다음 단계로 넘긴 판단과 근거를 포함하세요.\n4. 실제 외부 자료에는 출처 ID·문헌·발행일·제공된 원문 구간을 유지하세요. 가상 수치에는 원자료 파일·필터·열·분모·결측 처리를 연결하세요. 기존 보고서에 없는 쪽수·통계·수행 기록·인용문은 새로 지어내지 마세요.\n5. 반응, 학습 성취, 현업 행동, 사업 성과를 구분하세요. PSM·DID는 실제 계산한 비교·표본·시점·척도·조건부 구간과 잔여 불균형·탈락·가정을 함께 보고하세요. 관측 분석을 전체 인원의 확정적 인과효과로 바꾸지 마세요.\n6. 제공된 공통 가상 성과가 내가 만든 콘텐츠의 실제 효과라는 인상을 주지 마세요. 내 설계와 SCENARIO_V1의 차이, 콘텐츠·게시판의 실제 확인 범위, 미실행 사항을 별도 표에 남기세요. 같은 PC에서의 독립 클라이언트 시험과 다른 기기에서의 시험을 구분하세요.\n7. 개선안에는 근거, 할 일, 담당 역할, 시점, 다음에 확인할 지표를 붙이세요. 교육 밖에서 필요한 자료 접근·업무 시간·상사 지원 같은 조치도 포함하세요. 실제로 합의하지 않은 담당자나 예산은 제안 또는 미정으로 표시하세요.\n8. 실제 그래프 파일과 계산 CSV가 제공되었다면 출처와 내 해석을 보고서에 연결하세요. 반응 분포는 문항별 유효 응답·결측, DID 그림은 동일한 주 비교 완전 관측 쌍의 PRE3·POST2와 분석 인원·운영단위 수를 밝히세요. 사용한 원자료, 계산 CSV, 그래프 파일명을 근거 추적표에 남기고 내 평가 파일에 적은 해석을 보존하세요. 그래프를 읽지 못했으면 미확인으로 남기고, 제공 예시를 읽은 경우 내 실행 결과로 바꾸지 마세요. 동일 표본의 변화 그림과 조건부 구간을 전체 240명의 확정적 인과효과로 설명하지 마세요.\n\n마지막에 근거 추적표, 사용한 파일 목록, 실제 실행·관찰 및 미완료 목록, 자료·방법의 한계를 포함하세요. 사람이 설명하는 자연스러운 문장으로 쓰되 사실과 내 판단의 구분을 유지하세요.\n\n기본 결과는 06_최종결과보고서.md의 완전한 본문입니다. 파일 생성 기능을 사용할 수 있으면 다운로드 파일을 만들고, 같은 내용의 06_최종결과보고서.docx도 제공해 주세요. DOCX를 만들 수 없다면 그 상태를 밝히고 Word에 옮길 수 있는 본문과 표를 제공하세요. 실제로 만들거나 열어 보지 않은 DOCX를 완료로 표시하지 마세요. 내 PC에 자동 저장되었다고 말하지 마세요.",
      "revision": "최종 보고서에서 [내가 확인한 누락·충돌·과한 주장]을 수정해 주세요. 원래 다섯 결과 파일의 근거를 따라가며 무엇을 바꿨는지 설명하고, 관련된 요약·표·개선안도 함께 고쳐 주세요. 내 판단과 미완료 표시는 보존하세요. 수정한 전체 보고서와 변경 내역을 다시 제공해 주세요.",
      "sourceSha256": "8c19df43f605dc502a09293b53b8e41d9ed37c0d20c1b58f14bdaa56569d34a5"
    },
    "10_시나리오실습/06_프롬프트/08_검토와수정.md": {
      "path": "10_시나리오실습/06_프롬프트/08_검토와수정.md",
      "text": "내가 검토할 단계는 [요구분석/설계/개발/운영/평가/최종보고]입니다. 첨부한 최신 결과에서 [고치고 싶은 문장·표·화면]을 살펴봐 주세요. 내가 실제로 확인한 내용과 판단은 [나의 관찰·이유]입니다.\n\n먼저 결과와 근거 파일을 실제로 읽었는지 확인하세요. 필요한 파일이 빠졌으면 정확한 파일명을 요청하고, 확인하지 못한 내용을 추측하지 마세요.\n\n1. 현재 주장·설계·동작이 어떤 근거에 기대고 있는지 파일명과 ID·구간으로 보여 주세요.\n2. 사실, 해석, 가정, 실제 수행, 미확인을 구분하세요. 외부 실제 근거와 가상 데이터의 성격을 유지하세요.\n3. 문제를 고치는 대안을 두 가지 이내로 제시하고, 학습자가 할 일·인지 부담·시간·평가에 미치는 차이를 설명하세요.\n4. 내가 선택한 수정 방향을 반영할 때는 앞 단계의 의도와 다음 단계에 넘길 파일도 함께 점검하세요. 수치를 결론에 맞추어 고치거나 미실행 항목을 완료로 채우지 마세요.\n5. 내 채택·수정·보류 기록을 보존하고 수정한 부분, 수정 이유, 다시 확인할 행동을 정리하세요. 최종 저장할 파일명과 완전한 수정본을 제공하세요.",
      "revision": "",
      "sourceSha256": "ef8d5777b2abd741dc298639584494ccc53665d97fa3ef59c26ed58b9e114a3f"
    }
  },
  "reviewPrompt": "10_시나리오실습/06_프롬프트/08_검토와수정.md",
  "sourceManifest": "10_시나리오실습/06_프롬프트/00_흐름명세.json",
  "recoveryGuide": "10_시나리오실습/07_예시결과/00_예시사용안내.md",
  "workflowSha256": "40c4f6fe19946388f8127846882da1aca4cffdbb69b00df794b2179f02465e4a",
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
