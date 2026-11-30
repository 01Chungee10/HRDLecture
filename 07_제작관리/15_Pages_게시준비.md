# Pages 게시 준비와 실행 기준

갱신: 2026-11-30. 대상은 원본 **01chungee10/HRDLecture**다.

## 구현과 게시 상태

00준비부터06적용까지 7단계,59행동,70복사 블록,33자기점검,개인 산출물6종을 연결했다. 준비는 수업 전에 끝내며 학습 중에는 Windows PowerShell·VS Code·Codex CLI를 사용한다. 실행 안내는 [Windows 환경설정](../00_강의안내/07_Windows_환경설정.md), [단계별 실습](../00_강의안내/06_Clone후_단계별실습.md)이 정본이다.

**원본 저장소 공개와 GitHub Actions 방식의 Pages 설정을 완료했다.** 첫 배포 후 실제 URL과 자료 응답을 확인한다. 과거 Git 작성자 주소를 실제 개인 이메일로 단정했던 판단은 사용자 확인에 따라 정정했으며 Support를 게시의 선행조건으로 요구하지 않는다. [이력 정리와 판단 정정](16_공개전_이력정리.md)을 참고한다.

Pages API에서 확인한 사이트 주소: [HRDLecture](https://01chungee10.github.io/HRDLecture/). 이 기록 시점에는 첫 배포 확인 대기 상태다.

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

[공개 목록](../09_실습가이드/06_공개자료_목록.json)에는 01~06 교육자료61개와 검토한 환경설정·순차 안내·환경 점검기·AGENTS.md4개를 명시한다. 00과09 폴더 전체를 자동 공개 목록으로 넣지 않는다. CSV·R·원본 코드는 바이트 그대로 제공한다. Markdown은 읽기 페이지로 만들고 코드 블록마다 복사 버튼을 붙인다. Python·R·JavaScript·HTML 소스는 실행 링크와 별도의 소스 보기에서 파일 전체를 복사할 수 있다.

`_site/00_build-manifest.json`은 모든 배포 파일의 원본·SHA-256·변환을 설명한다. `_site`와 비공개 보관본은 Git 추적에서 제외한다. 기존 출력이 manifest와 다르면 덮어쓰지 않는다.

## 공개 조건을 갖춘 뒤 게시

1. 정제한 원격 이력과 새 Clone을 확인하고 원본 저장소의 visibility를 public으로 바꾼다.
2. 실제 공개 상태에 맞춰 가이드 repository.private와 publicationStatus를 갱신한다.
3. Settings → Pages → Build and deployment에서 GitHub Actions를 선택한다.
4. Actions의 `01 Pages build and publish`를 main에서 수동 실행하고 publish=true를 선택한다.
5. build·deploy 성공, 반환된 Pages URL, 로그인 없는 파일 읽기·Clone·사이트 자료 연결을 확인한다.

push와pull request는 검증만 수행한다. 사이트 업로드 대상은 검토한 `_site`다. 상태 확인 전에는 예상 URL을 게시 완료 주소로 안내하지 않는다.

## 검증의 범위

Python은 정확한 배포 범위·원문 해시·변환·내부 링크·코드 복사 대상·소스 문자열 일치·두 번 빌드의 결정성을 확인한다. Node는 가이드의 상태와 실행 번호·기록·경로·명령 계약, 복사 코드의 성공과 수동 선택 대체 동작을 확인한다. 이 검사는 실제 Windows 설치·회사 로그인·브라우저 UI 클릭·클립보드 권한·다운로드 수신·화면 확대를 대체하지 않는다.

공식 참고: [Pages 사이트 만들기](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site), [사용자 지정 워크플로](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [이력 정리](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).
