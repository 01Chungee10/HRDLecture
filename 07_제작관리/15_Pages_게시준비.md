# Pages 게시 준비와 확인 근거

갱신: 2026-11-30, Asia/Seoul. 소스 저장소: `01chungee10/HRDLecture`.

## 1. 구현한 실행 방식

학습자는 저장소를 Clone하고 `practice/my-hrd` 브랜치에서 실습한다. [실습 화면](../09_실습가이드/01_실습페이지.html)이 준비·요구분석·설계·개발·운영·평가·적용의7단계,29자가 확인 항목,각 단계의 입력자료·실행 명령·프롬프트·결과 양식을 제공한다. 과제 결과6종은08폴더, 개발 수정본은03폴더에 보관한다.

화면은 HTML·CSS·classic JS로 구성했다. 기본 진행에 Node·npm·외부 CDN·서버 설치를 요구하지 않는다. Python3.9이상이 있으면 저장소 루트에서 아래 명령으로 로컬 파일을 제공할 수 있다.

```bash
python3 09_실습가이드/05_로컬실행.py
```

주소는 `http://127.0.0.1:8765/`, 종료는Ctrl+C다. 로컬 서버는 같은 컴퓨터의 Clone 파일을 읽으며 개인 수정 HTML도 바로 반영한다. 저장소 파일을 쓰는 API는 없다.

## 2. 공개용 사이트 만들기

```bash
python3 07_제작관리/12_Pages_빌드.py
python3 07_제작관리/13_Pages_검증.py --site-dir _site
node 09_실습가이드/07_가이드기능_검증.mjs --site-dir _site
```

공개 목록은 [06_공개자료_목록.json](../09_실습가이드/06_공개자료_목록.json)의61개 파일이다. 빌더는 가이드와 함께95개 배포 파일을 만든다. CSV·데이터JS·분석R은 원본 바이트를 유지하고, Markdown만 공개 문구로 정제한 뒤 읽기HTML과 다운로드 사본을 만든다. 상대링크는 목록에 있는 자료만 연결한다. 원본 파일과 변환 내용,파일별SHA-256은 `_site/00_build-manifest.json`에 기록한다.

생성 폴더 `_site`는 Git 추적 대상이 아니다. 기존 출력에 학습자의 수정이나 알 수 없는 파일이 있으면 빌더는 덮어쓰지 않는다. 번호 규칙은 원본 학습파일에 적용하며 `index.html`,GitHub워크플로,생성 폴더는 실행 규약의 예외다.

## 3. 실제 게시가 멈춘 이유

2026-11-30 확인에서 계정은 `01Chungee10`으로 사용자 지정 계정과 같으며, 저장소는 비공개·관리 권한 보유·Actions 활성 상태였다. Pages는 설정되어 있지 않았다. `build_type=workflow`로 Pages 생성 요청을 한 번 실행한 결과는 다음과 같다.

```text
HTTP 422
Your current plan does not support GitHub Pages for this repository.
```

따라서 현재 사이트의 게시 완료 주소는 없다. GitHub 공식 안내도 무료 요금제의 Pages는 공개 저장소에서, 해당 유료 요금제의 Pages는 비공개 저장소에서도 사용할 수 있다고 설명한다. 비공개 저장소를 원본으로 쓰더라도 일반 Pages 사이트의 공개 여부는 별도이며, 사이트에 들어갈 자료를 선별해야 한다.

근거: [GitHub Pages 사이트 만들기](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site), [사용자 지정 워크플로](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [Pages REST API](https://docs.github.com/en/rest/pages/pages?apiVersion=2026-03-10). 공식문서확인2026-11-30.

## 4. 선택 가능한 게시 방식

| 방식 | 준비된 결과 | 남은 선택·조건 |
|---|---|---|
| 별도 공개 학습 저장소 | `14_학습배포본_준비.py`로 가상자료·가이드·실습지원파일만 `_learner`로 내보냄 | `01chungee10/HRDLecture-Lab` 공개 생성·게시 승인. 일반 학습자가 별도 초대 없이 Clone 가능 |
| 기존 비공개 원본 유지 | 현재 저장소의 Pages 빌더·검증·워크플로 | 비공개 저장소 Pages를 지원하는 조건 확보. 학습자가 원본을 Clone하려면 저장소 접근 권한도 별도 필요 |

공개 학습 저장소 후보를 검토할 때 아래 명령으로 파일 묶음을 준비한다. 이 명령은 GitHub 저장소 생성·공개 변경·네트워크 게시·요금제 변경을 수행하지 않는다.

```bash
python3 07_제작관리/14_학습배포본_준비.py --repository-url https://github.com/01chungee10/HRDLecture-Lab
```

원본 저장소의 메일 교류·관리 자료·개인 작업과 Git 이력은 복사하지 않는다. 공개 후보의 Clone주소와 안내문을 대상 저장소에 맞게 바꾸고 변환 출처를 남긴다. 공개 저장소는 아직 만들지 않았다.

## 5. 조건을 갖춘 뒤 게시하는 절차

1. 선택한 저장소의 Settings → Pages에서 Build and deployment의Source를GitHub Actions로 설정한다.
2. Actions의 `01 Pages build and publish`를 main에서 수동 실행한다. 먼저publish=false로빌드검증을 확인할 수 있다.
3. 게시할 준비가 되면 수동 실행에서publish=true를 선택한다. 실제 업로드 대상은 `_site`뿐이다.
4. workflow의deploy성공·출력URL과 실제사이트접속을 모두 확인한 뒤 그주소를학습자에게안내한다.

push와pull request는 빌드·검증만 수행한다. 요금제 제약이 남은 상태에서 자동 게시를 반복하지 않는다. GitHub 토큰·계정 비밀번호를 파일·프롬프트·CloneURL에 넣지 않는다.

## 6. 검증 범위

- Node에서 실제 콘텐츠·앱 스크립트를 함께 읽고 단계순서·경로·복사명령·상태저장·메모·초기화상태·hash경로·HTML이스케이프·내보내기순수함수를 검증했다.
- Python에서 배포 파일 전체와 허용목록·SHA-256·명시된변환·HTML연결·실명/연락처/토큰패턴을 검사했다. 같은 원본의2회빌드 결과와원본불변도 확인했다.
- 로컬 서버는루트리다이렉트·실제파일응답·숨김/상위경로차단·쓰기미지원과Ctrl+C정상종료를 HTTP로확인했다.
- UI브라우저 연결은기존연결도구의대화문맥누락,cloud미리보기의로컬접속실패로완료하지못했다. 브라우저클릭·실제클립보드·다운로드수신·file저장정책·320px/200%화면관찰은미검증이다. 자동검사통과로이항목을대체하지않는다.
- 기존CSV·관측점수·분석R·PSM-DID결과는변경하지않았다. 통계전체재현을다시수행한것으로기록하지않는다.

새Clone·Mac정본실행·원격커밋검증 결과는 [준비현황](03_준비현황.md)에 이어 기록한다.
