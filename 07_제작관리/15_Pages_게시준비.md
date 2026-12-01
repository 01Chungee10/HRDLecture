# Pages 게시 기록과 실행 기준

갱신: 2026-12-01. 대상은 원본 **01chungee10/HRDLecture**다.

## 구현과 게시 상태

00준비부터06적용까지 7단계,218행동,29목적 묶음,33자기점검,개인 산출물6종을 연결했다. 준비는 수업 전에 끝내며 학습 중에는 Windows PowerShell·VS Code·Codex CLI를 사용한다. [화면 콘텐츠](../09_실습가이드/04_단계콘텐츠.js)를 단일 원본으로 [Windows 환경설정](../00_강의안내/07_Windows_환경설정.md)·[단계별 실습](../00_강의안내/06_Clone후_단계별실습.md)을 생성한다. 이번 D11 개편의 원격 CI·게시 상태는 [검증 기록](19_강의동행_시각가이드_검증기록.md)에 별도로 남긴다.

**원본 저장소 공개와 GitHub Pages 게시를 완료했다.** 과거 Git 작성자 주소를 실제 개인 이메일로 단정했던 판단은 사용자 확인에 따라 정정했으며 Support를 게시의 선행조건으로 요구하지 않는다. [이력 정리와 판단 정정](16_공개전_이력정리.md)을 참고한다.

### D11 강의 동행 시각 가이드 게시

- 게시 소스: `690e01e29e490772c26d9b3a3a83c063d43deff1`.
- [실행46552806274](https://github.com/01Chungee10/HRDLecture/actions/runs/46552806274)의 build·windows·deploy 모두 success. 첫 push 검사도 success.
- 실제 PowerShell5.1에서 가이드63블록·문서90블록을 파싱하고 UTF-8 가상 CSV240행을 읽었다. Python3.11.9·Node26.13.1 기준을 유지했다.
- 독립 빌드117파일과 실제 업로드116파일의 차이는 빈 `.nojekyll`1개다. 실제 아티팩트116파일의 경로·해시가 모두 일치한다.
- 인증 없는 HTTP116파일이 모두200응답·동일 SHA-256이며 루트 응답도 index.html과 일치한다.
- 27설명도·20선택 카드·6판단 폼·29목적 묶음·자연스러운 안내 문구가 게시됐다. 실제 브라우저/회사 PC 확인의 남은 범위는 [D11 검증 기록](19_강의동행_시각가이드_검증기록.md)에 명시했다.

### 이전 D10 초보자 튜토리얼 게시

- 게시 소스: `ff969c8fc8ed67488993c6cbffb1b29d37ce4fdd`.
- [실행46451525041](https://github.com/01Chungee10/HRDLecture/actions/runs/46451525041)의 build·windows·deploy가 모두 성공했다.
- PowerShell5.1에서 가이드64블록·문서96블록을 파싱하고 UTF-8 CSV240행을 읽었다. 실제 Python3.11.9에서 도우미11종 검사와 사전자료 읽기가 통과했다.
- 독립 빌드117파일에서 업로드 제외 표시파일 `.nojekyll`1개를 구분했다. 실제 아티팩트116파일과 인증 없는 HTTP116파일의 경로·SHA-256이 모두 일치하며 루트도 index.html과 일치했다.
- 첫 Windows 실행에서 검사기 한글 출력의 cp1252 오류를 찾아 UTF-8 출력으로 수정한 뒤 같은 게이트를 재실행했다. 상세 기록과 실제 브라우저·회사 PC의 남은 확인은 [초보자 검증 기록](18_초보자튜토리얼_검증기록.md)을 따른다.

### 최초 공개·게시 당시 확인

| 항목 | 당시 확인 결과 |
| --- | --- |
| 실제 사이트 | [HRD AI 실습실](https://01chungee10.github.io/HRDLecture/) |
| 게시 소스 | `f0c81c76251aac03bdb1eb8c050594600abc9317` |
| 게시 실행 | [46367854930 — build·windows·deploy 성공](https://github.com/01Chungee10/HRDLecture/actions/runs/46367854930) |
| 원본 저장소 | 공개 상태·GitHub Pages Actions 방식·HTTPS 확인 |
| 로그인 없는 Clone | 게시 소스의112파일·16커밋 확인. 파일 해시 일치·noreply 작성자 메타데이터 확인 |
| 실제 배포 묶음 | 업로드된108파일의 경로·SHA-256이 독립 빌드와 일치 |
| 로그인 없는 사이트 응답 | 자료·코드107파일과manifest1파일, 총108파일 확인. manifest 자체도 독립 빌드와 바이트 일치 |
| 사이트 첫 화면 | 루트 응답과index.html 해시 일치 |

게시 후 상태 기록만 갱신한 문서 커밋은 게시 소스 SHA와 별도로 관리한다. 이 문서 갱신은 Pages의 학습 파일을 바꾸지 않는다.

로컬 빌드의109파일에는 빈 `.nojekyll` 표시파일이 포함된다. 실제 사용한 [upload-pages-artifact v4](https://github.com/actions/upload-pages-artifact/blob/v4/action.yml)는 점으로 시작하는 파일을 업로드에서 제외한다. 내려받은 실제 배포 아티팩트에서도 제외된 파일은 정확히 이1개였으며 나머지108파일의 경로·해시는 독립 빌드와 일치했다. 첫 전수 HTTP 검사에서 이 표시파일만404였고, 자료·코드107개와manifest는 모두 통과했다. 원래 검사 결과와 이 분류 근거를 함께 보존했으며, 빌드109파일과 실제 배포·HTTP 확인108파일을 혼동하지 않는다.

이전 비공개 저장소의 Pages 생성 요청은 현재 요금제에서 지원하지 않는다는 HTTP422 응답을 받았다. 원본 공개 전환 후 Pages를 생성했고 build_type=workflow·public=true·HTTPS 설정을 확인했다.

## Pages 묶음 만들기

제작자는 VS Code PowerShell의 저장소 루트에서 실행한다. 첫 명령이 실패하면 다음 명령을 실행하지 않는다.

```powershell
& {
    py -3.11 "07_제작관리/12_Pages_빌드.py"
    if ($LASTEXITCODE -ne 0) { throw 'Pages build failed.' }
    py -3.11 "07_제작관리/13_Pages_검증.py" --site-dir _site
    if ($LASTEXITCODE -ne 0) { throw 'Pages validation failed.' }
    node "09_실습가이드/07_가이드기능_검증.mjs" --site-dir _site
    if ($LASTEXITCODE -ne 0) { throw 'Guide validation failed.' }
    node "09_실습가이드/11_문서복사_검증.mjs"
    if ($LASTEXITCODE -ne 0) { throw 'Code-copy logic validation failed.' }
}
```

기대 결과: 각 검사 PASS, 최종 종료코드0. 검사별 실제 범위와 미검증 항목은 출력에 표시한다.

[공개 목록](../09_실습가이드/06_공개자료_목록.json)에는 01~06 교육자료61개와 검토한 기본 안내2개·선택 부록·환경 점검기·실습 도우미·AGENTS.md6개, 총67개를 명시한다. 00과09 폴더 전체를 자동 공개 목록으로 넣지 않는다. 생성 이미지1개·공식 참고 이미지2개·출처 기록은 별도 자산 목록에 명시한다. CSV·R·원본 코드는 바이트 그대로 제공한다. Markdown은 읽기 페이지로 만들고 입력 코드에 복사 버튼을 붙이며 출력 예시는 복사 대상에서 제외한다. Python·R·JavaScript·HTML 소스는 실행 링크와 별도의 소스 보기에서 파일 전체를 복사할 수 있다.

`_site/00_build-manifest.json`은 모든 배포 파일의 원본·SHA-256·변환을 설명한다. `_site`와 비공개 보관본은 Git 추적에서 제외한다. 기존 출력이 manifest와 다르면 덮어쓰지 않는다.

## 공개 조건을 갖춘 뒤 게시

1. 정제한 원격 이력과 새 Clone을 확인하고 원본 저장소의 visibility를 public으로 바꾼다.
2. 실제 공개 상태에 맞춰 가이드 repository.private와 publicationStatus를 갱신한다.
3. Settings → Pages → Build and deployment에서 GitHub Actions를 선택한다.
4. Actions의 `01 Pages build and publish`를 main에서 수동 실행하고 publish=true를 선택한다.
5. build·windows·deploy 성공, 반환된 Pages URL, 로그인 없는 파일 읽기·Clone·사이트 자료 연결을 확인한다.

push와pull request는 검증만 수행한다. 사이트 업로드 대상은 검토한 `_site`다. 상태 확인 전에는 예상 URL을 게시 완료 주소로 안내하지 않는다.

## 검증의 범위

Python은 정확한 배포 범위·원문 해시·변환·내부 링크·코드 복사 대상·소스 문자열 일치·두 번 빌드의 결정성을 확인한다. Node는 가이드의 상태와 실행 번호·기록·경로·명령 계약, 복사 코드의 성공과 수동 선택 대체 동작을 확인한다. 이 검사는 실제 Windows 설치·회사 로그인·브라우저 UI 클릭·클립보드 권한·다운로드 수신·화면 확대를 대체하지 않는다.

공식 참고: [Pages 사이트 만들기](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site), [사용자 지정 워크플로](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [이력 정리](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).
