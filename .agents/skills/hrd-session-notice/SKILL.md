---
name: hrd-session-notice
description: 교육 차수, 일시, 장소가 주어지면 Ego Lite에서 인수인계 실습 공지를 미리보고 ArtCraft로 같은 차수의 표지를 만든다.
---
1. 저장소 루트의 practice/notice.html을 절대 file URL로 해석한다. ego-browser skill을 읽고 ego-browser nodejs에서 이 과제의 TaskSpace를 연다. p1에서 실습 페이지로 이동한 뒤 snapshot으로 폼을 확인한다.
2. 차수, 일시, 장소를 각각 입력하고 미리보기를 누른다. 표시된 공지 본문에서 세 입력값을 대조한다. 수정 요청이면 같은 폼에서 바꾼다. 이 실습의 완료 지점은 미리보기다.
3. 확인한 본문을 outputs/<차수>/공지.txt에 UTF-8로 저장한다. 차수 폴더명은 문자와 숫자, 하이픈만 사용한다. 차수·일시·장소 중 비어 있는 값은 사용자에게 확인한다.
4. 저장소 루트에서 python3 practice/banner.py "2차" "outputs/2차/표지.webp"를 실제 차수로 실행한다. Windows에서는 python을 사용한다. 표지를 열어 차수와 한글 제목이 보이는지 확인한다. 같은 차수를 다시 실행하면 해당 차수의 파일 두 개를 갱신한다.
5. 두 파일의 경로를 알려주고 브라우저 제어권을 반환한다. 브라우저 연결 실패나 렌더링 오류가 있으면 완료된 단계까지만 보고한다.
