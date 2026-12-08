# Windows에서 강의 화면 열기

강사와 수강생은 같은 HTML을 사용합니다. 공개 웹사이트와 Clone한 저장소의 본문·자료·프롬프트 순서가 같습니다.

## 1. 저장소 내려받기

Windows PowerShell에서 자료를 둘 폴더로 이동한 뒤, 아래 명령을 한 줄씩 실행합니다.

```powershell
git clone https://github.com/01chungee10/HRDLecture.git
cd HRDLecture
.\00_Start_Windows.cmd
```

다음부터는 `HRDLecture` 폴더의 **00_Start_Windows.cmd**를 두 번 클릭하면 됩니다. 브라우저에 강의 화면이 열립니다. 수업 중에는 서버 창을 열어 두고, 마칠 때 서버 창에서 **Ctrl+C**를 누릅니다.

- 로컬 주소: [http://127.0.0.1:8765/](http://127.0.0.1:8765/)
- 공개 주소: [HRD × AI 강의 화면](https://01chungee10.github.io/HRDLecture/)
- HTML 원본: `12_시연/00_강의안내/02_시연따라보기.html`

## 2. 필요한 프로그램

| 할 일 | 사용할 프로그램 |
|---|---|
| 강의 화면·첨부자료 보기 | Windows 웹브라우저 |
| Clone한 강의 화면 실행 | Python 3.11 또는 3.12 |
| 공개 자료 내려받기·갱신 | Git |
| 파일 편집·명령 실행 | VS Code |
| ChatGPT 앱에서 파일 첨부·요청 입력 | OpenAI 공식 ChatGPT 앱·계정 로그인 |
| Codex 시연 | Node.js·Codex CLI·Codex 로그인 |
| 평가 코드 재실행 | Python 3.12·프로젝트 가상환경 |
| 개인화 메일 미리보기 | Windows Excel·클래식 Outlook·XLMultimail 3.0 |

Windows의 **설정 → 시스템 → 정보**에서 시스템 종류를 확인하고, 각 프로그램의 공식 설치 화면에서 해당 Windows용 설치본을 선택합니다. 분석에는 Python 3.12와 아래의 프로젝트 가상환경을 사용합니다.

## 3. ChatGPT 앱 설치와 로그인

[OpenAI 공식 다운로드 페이지](https://chatgpt.com/download/)에서 Windows용 ChatGPT를 설치합니다. Microsoft Store에서 받는 경우 게시자가 **OpenAI**이고 설명에 **Chat·ChatGPT Work·Codex**가 있는 **ChatGPT**를 선택합니다.

1. Windows 시작 메뉴에서 **ChatGPT**를 엽니다.
2. 앱의 로그인 버튼을 누르고 사용할 계정으로 로그인합니다.
3. 파일 첨부 버튼에서 저장소의 `12_시연` 폴더에 있는 준비자료를 선택합니다.
4. 같은 단계의 AI 요청문을 강의 페이지에서 복사해 앱 입력창에 붙여넣습니다.

앱이 실행되어 로그인 화면이 열리면 설치 확인을 마친 상태입니다. 계정 로그인 후에는 파일 선택과 요청 입력까지 확인합니다. Codex CLI는 아래 명령으로 별도 로그인 상태를 확인할 수 있습니다.

```powershell
codex.cmd login status
```

## 4. VS Code와 Codex 열기

```powershell
code .
codex.cmd login status
codex.cmd
```

로그인 상태가 **Not logged in**이면 `codex.cmd login`을 실행해 Windows 브라우저에서 로그인합니다. VS Code 터미널에 `PS …>`가 보일 때는 PowerShell 명령을, Codex 입력창이 보일 때는 강의 페이지에서 복사한 AI 요청문을 넣습니다.

## 5. 평가 코드 재실행

저장소 루트에서 실행합니다. 가상환경의 Python을 직접 지정하므로 PowerShell 실행 정책을 바꿀 필요가 없습니다.

```powershell
py -3.12 -m venv .venv-ax
.\.venv-ax\Scripts\python.exe -m pip install numpy==2.3.5 pandas==2.2.3 scipy==1.17.0 matplotlib==3.10.8
.\.venv-ax\Scripts\python.exe "12_시연/06_교육결과분석/06_분석실행.py" --mode reaction --output-dir "_learner/my-reaction"
.\.venv-ax\Scripts\python.exe "12_시연/06_교육결과분석/15_후기프로파일/04_재실행.py" --output "_learner/my-profile"
```

같은 이름의 결과 폴더가 이미 있으면 `my-reaction-02`, `my-profile-02`처럼 새 폴더 이름을 지정합니다.

마지막 명령은 저장된 KOTE 점수와 E5 벡터를 읽어 감정 집계·군집·시각화를 다시 계산합니다. 새 원문으로 모델을 추론하는 명령은 [후기 분석 안내](../12_시연/06_교육결과분석/15_후기프로파일/00_읽기안내.md)에 있습니다.

## 6. 클래식 Outlook과 XLMultimail 개인화 메일

[XLWorks 공식 안내](https://xlworks.net/mail-send-using-outlook/)와 [3.0 버전 안내](https://xlworks.net/xlmultimail-version-3-0/)에서 최신 원본을 확인합니다. 시연에서 검증한 파일은 **XLMultimail 3.0.0(2026-11-01)**입니다.

1. **Outlook (classic)**을 실행하고 사용할 메일 계정으로 로그인합니다. 이미 등록한 계정이 있으면 그 계정을 확인합니다.
2. 원본 `.xlsm`을 보관하고, 다른 이름의 **실습 사본**을 Windows 개인 폴더에 저장합니다. 사본의 파일 속성이 읽기 전용이면 사본의 읽기 전용만 해제합니다.
3. Excel에서 실습 사본을 엽니다. 공식 배포 파일의 보안 알림이 표시되면 해당 파일의 콘텐츠 사용을 확인합니다.
4. **Mail List**의 배포 예시 행을 비우고, 실습용 수신자와 개인화 대체값을 입력합니다. 사용하지 않는 참조·숨은참조·이미지·첨부파일 경로는 비웁니다.

| 입력 항목 | Mail List 열 | 제목·본문의 대체 표시 |
|---|---|---|
| 받는 사람 | B | `{1}` |
| 참조 | C | `{2}` |
| 숨은참조 | D | `{3}` |
| 이름 | E | `{4}` |
| 과정 | F | `{5}` |
| 일시 | G | `{6}` |
| 장소 | H | `{7}` |

수업에서는 **.invalid 도메인의 실습용 주소**를 사용하고, **발송여부(A열)는 NO**로 시작합니다. 일시 열은 텍스트 형식으로 입력하고 열 너비를 넓혀 값이 그대로 보이게 합니다. `####`로 표시되면 미리보기 전에 열 너비와 표시 형식을 바로잡습니다.

**Mail Contents**에서 제목과 HTML 본문을 작성합니다. 예를 들어 제목의 `{4}`에는 이름, `{5}`에는 과정이 들어가며, 본문의 `{6}`과 `{7}`에는 일시와 장소가 들어갑니다. 원본의 예시 이미지·첨부 경로를 사용하지 않으면 관련 표시와 경로를 비웁니다.

5. 미리 볼 **한 행만 YES**로 바꾸고, 리본의 **보내기 전에 한건만 미리보기**를 누릅니다.
6. 클래식 Outlook 작성 창에서 받는 사람, 개인화된 제목·본문, 일시·장소와 첨부파일을 확인합니다.
7. 실습이 끝나면 작성 창을 저장하지 않고 닫고, Excel의 해당 행을 **NO**로 되돌려 저장합니다.

실제 발송이 필요할 때는 실습 사본에 확정된 수신자와 내용을 넣고, 같은 미리보기 과정을 거친 뒤 사용자가 발송 버튼을 선택합니다. 강의의 기본 시연은 Outlook 작성 창에서 검토하는 단계까지입니다.

## 7. 수업 전 갱신과 점검

개인 결과는 `08_실습산출물/05_AX시연/` 또는 `_learner/`에 저장합니다. 배포 자료가 갱신되면 서버를 종료한 뒤 아래 명령을 실행합니다.

```powershell
git pull --ff-only
.\00_Start_Windows.cmd --check
.\00_Start_Windows.cmd
```

다른 프로그램이 8765 포트를 사용하면 서버가 오류를 표시합니다. 기존 서버 창이 열려 있는지 먼저 확인합니다. 브라우저가 자동으로 열리지 않으면 Edge 또는 Chrome 주소창에 `http://127.0.0.1:8765/`를 직접 입력합니다.

상세 도구 점검 파일은 같은 폴더의 `11_Windows_시연준비.ps1`입니다. 강의 화면을 여는 기본 경로는 **00_Start_Windows.cmd**입니다.
