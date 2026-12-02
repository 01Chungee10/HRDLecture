# Pages 빌드·검증·게시 안내

갱신: 2026-12-02. 대상은 공개 저장소 **01chungee10/HRDLecture**와 같은 저장소의 GitHub Pages다.

## 현재 시작 화면과 게시 근거

현재 강의와 복습은 [AX 진행안내](../12_시연/00_강의안내/01_진행안내.md)에서 시작한다. [공개 시작 화면](https://01chungee10.github.io/HRDLecture/)은 8단계 AX 시연을, [발표 화면](../11_시연강의/01_발표/01_시연슬라이드.html)은 35장 강의 슬라이드를 제공한다.

2026-12-02에 확인한 AX 학습자료 게시 리비전은 `883893f36b32c8017daf63165ee07f225ac5f4f3`다. 당시 게시 파일 929개 중 manifest의 928개 기록이 독립 빌드와 일치했고, 주요 공개 파일 19개의 HTTP 응답을 대조했다. 실제 실행·브라우저 관찰·확인하지 않은 범위는 [AX 시연 검증 기록](29_AX시연_검증기록.md)을 따른다. 이후 변경의 게시 완료 여부는 해당 실행 결과로 확인한다.

## 로컬 빌드와 검증

제작자는 Python·Node가 준비된 저장소 루트에서 실행한다. 아래 PowerShell 명령은 앞 단계가 실패하면 중단한다.

```powershell
& {
    py -3.11 "07_제작관리/12_Pages_빌드.py"
    if ($LASTEXITCODE -ne 0) { throw 'Pages build failed.' }
    py -3.11 "07_제작관리/13_Pages_검증.py" --site-dir _site
    if ($LASTEXITCODE -ne 0) { throw 'Pages validation failed.' }
    node "09_실습가이드/07_가이드기능_검증.mjs" --site-dir _site
    if ($LASTEXITCODE -ne 0) { throw 'Guide validation failed.' }
    node "09_실습가이드/20_시나리오검증.mjs" --site-dir _site
    if ($LASTEXITCODE -ne 0) { throw 'Enterprise validation failed.' }
    node "09_실습가이드/11_문서복사_검증.mjs"
    if ($LASTEXITCODE -ne 0) { throw 'Code-copy logic validation failed.' }
}
```

macOS에서는 준비된 Python 실행 파일로 같은 `.py` 명령을 실행한다. 각 검사의 PASS와 종료 코드 0을 확인한다. CI의 고정 환경과 추가 검사 항목은 [Pages 워크플로](../.github/workflows/01_pages.yml)가 정본이다. Linux 빌드는 Python 3.11.9·Node 26.13.1에서 생성물·분석·게시판·자료 연결을 검사하고, Windows 작업은 PowerShell 구문과 실제 CSV 읽기·도우미 실행을 확인한다.

[공개 자료 목록](../09_실습가이드/06_공개자료_목록.json)에 검토한 파일을 명시한다. 현재 자료는 `12_시연`, 발표·공통 구현은 `11_시연강의`, 이전 실습과 원자료는 기존 경로를 유지한다. 폴더 전체를 자동으로 공개하지 않는다. 원본 CSV·코드의 바이트, Markdown 읽기 화면과 소스 보기의 연결을 검사한다.

`_site/00_build-manifest.json`은 게시 파일의 원본·SHA-256·변환을 기록한다. `_site`와 비공개 보관본은 Git 추적에서 제외한다. 빌더는 기존 출력이 manifest와 다르면 덮어쓰지 않는다. 기존 제작 산출물을 보존할 때는 새 출력 경로를 지정한다.

## 검증한 변경 게시

1. 변경을 검토하고 게시할 커밋을 `main`에 반영한다. push·pull request의 검증 결과를 확인한다.
2. Actions의 **01 Pages build and publish**를 `main`에서 수동 실행하고 `publish=true`를 선택한다.
3. build·windows·deploy 성공과 반환된 Pages URL을 확인한다. 업로드 대상은 검증한 `_site`다.
4. 게시 manifest와 같은 리비전의 독립 빌드를 대조하고, 로그인 없는 자료 응답·링크·필요한 실제 화면 동작을 확인한다.

저장소 공개와 GitHub Actions 방식의 Pages 설정은 이미 완료했다. 위 워크플로에서 push·pull request는 검증만 수행하며 실제 배포는 `publish=true`인 수동 실행으로 진행한다. 로컬 검사 성공과 원격 게시 성공을 구분해 기록한다.

## 이전 게시 기록

아래 수치는 당시 배포의 검증값이며 현재 파일 수를 뜻하지 않는다. 세부 기록은 연결한 문서와 Git 이력에 보존한다.

| 단계 | 게시 소스 | 확인 결과와 근거 |
|---|---|---|
| 최초 공개 | `f0c81c76251aac03bdb1eb8c050594600abc9317` | [실행 46367854930](https://github.com/01Chungee10/HRDLecture/actions/runs/46367854930) 성공. 로그인 없는 Clone 112파일·16커밋 확인. 로컬 109파일 중 빈 `.nojekyll`을 제외한 배포 108파일과 HTTP 108응답(자료·코드 107개+manifest)이 독립 빌드와 일치 |
| D10 초보자 가이드 | `ff969c8fc8ed67488993c6cbffb1b29d37ce4fdd` | 로컬 117파일·배포와 HTTP 116파일 일치. PowerShell 64개 가이드·96개 문서 블록, CSV 240행, 도우미 11검사. [상세 검증](18_초보자튜토리얼_검증기록.md) |
| D11 강의 동행 가이드 | `690e01e29e490772c26d9b3a3a83c063d43deff1` | 로컬 117파일·배포와 HTTP 116파일 일치. PowerShell 63개 가이드·90개 문서 블록, CSV 240행. [상세 검증](19_강의동행_시각가이드_검증기록.md) |

당시 로컬 묶음과 업로드 묶음의 차이는 업로드 도구가 제외한 빈 `.nojekyll` 1개였다. 최초 HTTP 검사에서 이 파일만 404였다는 결과와 나머지 파일의 일치를 함께 보존한다. 원본 저장소 공개·이력 정리와 이메일 판단 정정은 [별도 기록](16_공개전_이력정리.md)을 따른다.

## 검증의 범위

자동 검사는 공개 범위·원문 해시·변환·내부 링크·가이드 상태·소스 복사 계약을 확인한다. 실제 Enterprise 계정의 첨부·파일 생성, Herdr 내부 실행, 강의실 네트워크·장비와 전체 150분 리허설은 해당 환경에서 별도로 확인한다. 각 게시 기록에는 자동 검사, 실제 관찰, 남은 확인을 구분한다.
