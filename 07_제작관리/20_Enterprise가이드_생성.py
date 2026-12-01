#!/usr/bin/env python3
"""파일 연결 명세와 실제 프롬프트에서 classic-script 화면 콘텐츠를 만든다."""
from __future__ import annotations
import argparse
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
BASE = "10_시나리오실습/"
MANIFEST = BASE + "06_프롬프트/00_흐름명세.json"
OUTPUT = ROOT / "09_실습가이드/16_시나리오콘텐츠.js"

REVIEW_CHECKS = {
    "analysis": ["실제 외부 근거와 가상 니즈를 구분했어요.", "우선 필요의 근거 ID를 원자료에서 찾았어요.", "교육 밖의 조치와 내 판단 이유가 초안에 담겼어요."],
    "design": ["내 요구 ID가 목표·활동·평가에 이어져요.", "네 차시는 각각 180분이며 오늘 특강 시간과 구분했어요.", "내용의 특성에 맞는 전략과 초보자를 도울 방법을 정했어요."],
    "development": ["설계한 목표와 같은 행동을 연습하도록 작성됐어요.", "상황·예시·직접 활동·확인 기준이 구분되어 있어요.", "설계에서 달라진 점과 아직 시험할 항목을 구분했어요."],
    "operations": ["과정 ID·일정·가상 운영 집계의 분모가 맞아요.", "공유 서버 주소가 없을 때 연결 전 상태로 설명해요.", "가상 운영 기록과 앞으로 직접 시험할 게시판 기록을 구분해요."],
    "report": ["요구부터 개선 제안까지 근거가 이어져요.", "가상 자료와 실제 수행·미확인 사항을 구분했어요.", "수치의 분모·출처·해석 범위와 인용 위치가 담겼어요."],
}

REQUEST_BRIEFS = {
    "setup": {"ai": "첨부한 요청 CSV의 행 수와 과정 ID를 읽게 해요.", "learner": "내 파일에 보이는 값과 답변이 같은지 비교해 주세요."},
    "analysis": {"ai": "실제 외부 자료와 가상 니즈를 연결해 수행 격차·원인·교육의 우선순위를 정리하게 해요.", "learner": "우선순위 하나의 근거를 원자료에서 찾고, 교육 외의 지원도 필요한지 판단해 주세요."},
    "design": {"ai": "내 요구분석을 목표·활동·평가로 연결하고 학습전략과 초보자 지원을 제안하게 해요.", "learner": "목표 하나를 고르고 그 활동을 해보면 목표 달성을 확인할 수 있는지 살펴봐 주세요."},
    "development": {"ai": "설계한 한 구간을 선택한 형식의 실제 콘텐츠와 제작 기록으로 만들게 해요.", "learner": "파일을 열어 활동 하나를 해보고, 바꿀 점을 골라 수정본을 다시 확인해 주세요."},
    "operations": {"ai": "내 콘텐츠와 가상 운영 자료를 연결한 운영 페이지와 일지를 만들게 해요.", "learner": "콘텐츠 링크와 강사가 켠 공유 게시판을 직접 열고 관찰한 범위를 기록해 주세요."},
    "reaction": {"ai": "반응 설문을 계산하고 분포 그래프와 검토용 감정·주제 분류를 만들게 해요.", "learner": "그래프의 분모를 확인하고, 의견 하나의 분류를 원문과 대조해 주세요."},
    "psm_did": {"ai": "사전 특성으로 비교할 사람을 찾고 동일 표본의 전후 변화와 조건부 구간을 계산하게 해요.", "learner": "최종 표본과 변화량을 그림에서 읽고 결과로 말할 수 없는 내용도 적어 주세요."},
    "report": {"ai": "내 단계별 결과를 근거·성과·한계·개선 조치가 이어지는 보고서로 묶게 해요.", "learner": "결론 하나의 근거·분모·미확인 사항을 앞 단계 파일과 대조해 주세요."},
}


def milestones(stage_id, actions):
    if stage_id == "setup":
        pairs = [("시작", "setup-workspace"), ("파일 찾기", "setup-find-file"), ("첨부", "setup-attach-menu"), ("읽기 확인", "setup-setup-prompt"), ("저장 위치", "setup-result-folder")]
    elif stage_id == "evaluation":
        pairs = [("반응 자료", "evaluation-reaction-start"), ("반응 요청", "evaluation-reaction-prompt"), ("분포 그래프", "evaluation-reaction-chart"), ("PSM·DID 자료", "evaluation-psm_did-start"), ("PSM·DID 요청", "evaluation-psm_did-prompt"), ("변화 그래프", "evaluation-psm_did-chart"), ("저장·다음", "evaluation-psm_did-save-1")]
    else:
        prefix = stage_id + "-" + stage_id
        pairs = [("자료 첨부", prefix+"-start"), ("프롬프트", prefix+"-prompt"), ("내 판단", prefix+"-review")]
        if stage_id == "development":
            pairs += [("열고 수정", prefix+"-save-choice-1"), ("다음 준비", "development-handoff")]
        elif stage_id == "operations":
            pairs += [("연결 확인", "operations-open-page"), ("질문·답변", "operations-live-check"), ("다음 준비", "operations-handoff")]
        else:
            pairs += [("저장·다음", prefix+"-save-1")]
    known = {item["id"] for item in actions}
    if any(action_id not in known for _, action_id in pairs):
        raise ValueError("바로가기의 실제 행동을 찾을 수 없습니다: " + stage_id)
    return [{"label": label, "actionId": action_id} for label, action_id in pairs]


def extract(path):
    source = (ROOT / path).read_text(encoding="utf-8")
    blocks = re.findall(r"```text\s*\n(.*?)\n```", source, re.S)
    if not blocks:
        raise ValueError("복사할 요청문이 없습니다: " + path)
    return {"path": path, "text": blocks[0], "revision": blocks[1] if len(blocks) > 1 else "",
            "sourceSha256": hashlib.sha256((ROOT / path).read_bytes()).hexdigest()}


def action(id, title, location, body, expected, **kwargs):
    return {"id": id, "type": "instruction", "title": title, "location": location,
            "body": body, "expected": expected, **kwargs}


def setup_actions():
    return [
        action("setup-workspace", "회사에서 쓰는 ChatGPT 창을 열어 주세요", "브라우저 · ChatGPT Enterprise", "안내는 이 창에 두고, 옆 탭에서 회사의 ChatGPT Enterprise 작업공간을 열어 주세요. 로그인과 작업공간 이름을 먼저 확인해요.", "회사에서 안내받은 Enterprise 작업공간에서 새 대화를 열 수 있어요.", links=[{"label": "ChatGPT 열기", "url": "https://chatgpt.com/"}], note="파일 첨부·분석·파일 생성은 현재 계정과 작업공간에서 쓸 수 있는 기능으로 확인할 거예요. 모델 이름을 맞추기 위해 다른 서비스로 옮길 필요는 없어요."),
        action("setup-open-vscode", "VS Code에서 자료를 받을 준비를 해요", "내 PC · VS Code", "VS Code를 열어 주세요. 이미 HRDLecture를 Clone했고 10_시나리오실습 폴더가 보인다면 아래 버튼으로 파일 찾기부터 이어가세요.", "VS Code 창이 열렸거나, 최신 자료가 있는 폴더를 확인했어요.", jump="setup-find-file", jumpLabel="이미 자료가 있어요 · 파일 찾기로 가기", legacy=True),
        action("setup-palette", "명령 팔레트를 열어 주세요", "VS Code · 키보드", "Windows에서는 Ctrl+Shift+P를 눌러 주세요. 화면 위쪽에 명령을 고르는 입력창이 열려요. Mac에서는 ⌘+Shift+P예요.", "VS Code 위쪽에 > 표시가 있는 명령 입력창이 보여요."),
        action("setup-clone-choice", "Git: Clone을 선택해 주세요", "VS Code · 명령 팔레트", "입력창에 Git: Clone을 입력하고 같은 이름의 명령을 선택해 주세요. 한글 화면에서는 ‘Git: 복제’로 보일 수 있어요.", "복제할 저장소 주소를 입력하는 칸이 보여요.", copy="Git: Clone", note="명령이 없다면 Git 설치 후 VS Code를 다시 열어 주세요. 이전 상세 안내에서 Git·VS Code 설치 부분을 확인할 수 있어요.", legacy=True),
        action("setup-clone-url", "이 저장소 주소를 붙여넣어 주세요", "VS Code · 저장소 URL 입력칸", "아래 주소를 복사하고 저장소 URL 칸에 붙여넣은 뒤 Enter를 눌러 주세요.", "내 PC의 어느 폴더에 자료를 받을지 고르는 창이 보여요.", copy="https://github.com/01Chungee10/HRDLecture.git"),
        action("setup-clone-folder", "자료를 둘 상위 폴더를 골라 주세요", "내 PC · 폴더 선택 창", "문서처럼 다시 찾을 수 있는 폴더를 선택하고 ‘저장소 위치 선택’을 눌러 주세요. 그 안에 HRDLecture 폴더가 생겨요.", "복제가 진행된 뒤 폴더를 열 것인지 묻는 알림이 보여요.", note="같은 이름의 폴더가 이미 있다면 덮어쓰지 말고 기존 폴더를 먼저 확인해 주세요. 이전 실습 결과가 들어 있을 수 있어요."),
        action("setup-clone-open", "받은 폴더를 열어 주세요", "VS Code · 복제 완료 알림", "복제가 끝났다는 알림에서 ‘열기’를 눌러 주세요. 폴더 신뢰 여부가 나오면 주소가 방금 받은 강의 저장소인지 확인한 뒤 회사의 안내에 따라 선택해 주세요.", "VS Code 왼쪽에 HRDLecture와 번호가 붙은 자료 폴더들이 보여요."),
        action("setup-find-file", "오늘 사용할 자료 폴더를 찾아 주세요", "VS Code · 왼쪽 탐색기", "10_시나리오실습 폴더를 펼쳐 주세요. 다시 02_가상니즈를 펼치고 02_교육요구_요청.csv를 선택해요.", "열 이름과 가상 요청 8개의 데이터가 보여요. 이 파일을 곧 첨부할 거예요.", path=BASE+"02_가상니즈/02_교육요구_요청.csv", note="10_시나리오실습이 없다면 예전 Clone일 수 있어요. 내 변경 파일을 보존한 채 강사와 업데이트를 확인해 주세요. 웹의 파일 내려받기로 필요한 제공 자료를 받을 수도 있어요."),
        action("setup-path", "첨부할 파일의 위치를 확인해 주세요", "VS Code · 파일의 오른쪽 버튼 메뉴", "02_교육요구_요청.csv를 마우스 오른쪽 버튼으로 눌러 ‘경로 복사’를 선택해 주세요. 이 경로는 내 PC에서 파일을 찾을 때 쓰는 주소예요.", "내 PC의 HRDLecture 폴더까지 포함한 전체 경로를 복사했어요.", note="이 안내의 ‘저장소 안 경로 복사’는 폴더 안에서의 위치예요. Windows의 파일 선택창에서는 VS Code에서 복사한 전체 경로가 더 편해요. Mac에서는 파일 선택창에서 ⌘+Shift+G로 폴더 위치를 열 수 있어요."),
        action("setup-attach-menu", "ChatGPT에서 첨부 메뉴를 눌러 주세요", "브라우저 · ChatGPT의 새 대화", "새 대화의 입력창 옆 +를 누르고 ‘사진 및 파일 추가’에 해당하는 메뉴를 선택해 주세요. 현재 화면의 언어에 따라 메뉴 이름은 다를 수 있어요.", "내 PC에서 파일을 고르는 창이 열렸어요.", diagram="attach", note="메뉴가 없거나 회사 문서가 열리지 않으면 강사와 계정·파일 상태를 확인해 주세요. 지금은 저장소의 가상 CSV로 읽기 기능부터 확인해요."),
        action("setup-attach-file", "교육요구 CSV 한 개를 첨부해 주세요", "내 PC · 파일 선택 창", "파일 이름 칸에 방금 복사한 전체 경로를 붙이고 ‘열기’를 눌러 주세요. 또는 HRDLecture → 10_시나리오실습 → 02_가상니즈 순서로 찾아 파일을 선택해요.", "ChatGPT 입력창에 02_교육요구_요청.csv 파일명이 보이고 첨부가 끝났어요.", path=BASE+"02_가상니즈/02_교육요구_요청.csv", diagram="attached"),
    ]


def make_data():
    workflow = json.loads((ROOT / MANIFEST).read_text(encoding="utf-8"))
    prompts = {}
    for stage in workflow["stages"]:
        for path in stage["prompts"]:
            prompts[path] = extract(path)
    review = extract(workflow["review_prompt"])
    prompts[workflow["review_prompt"]] = review
    stages = []
    for stage in workflow["stages"]:
        stage = dict(stage)
        stage["label"] = {"setup":"준비", "analysis":"요구분석", "design":"설계", "development":"개발", "operations":"운영", "evaluation":"평가", "report":"결과보고"}[stage["id"]]
        actions = setup_actions() if stage["id"] == "setup" else []
        phases = stage.get("promptSteps") or [{"id":stage["id"], "title":stage["title"], "path":stage["prompts"][0], "provided":stage["provided"], "previousOutputs":stage.get("previousOutputs", []), "previousOutputChoices":stage.get("previousOutputChoices", []), "outputs":stage["outputs"], "outputChoices":stage.get("outputChoices", [])}]
        for phase in phases:
            prefix = stage["id"] + "-" + phase["id"]
            own = phase.get("previousOutputs", [])
            provided = phase.get("provided", [])
            choices = phase.get("previousOutputChoices", [])
            if stage["id"] != "setup":
                actions.append(action(prefix+"-start", "새 대화에서 " + ("반응 분석을 시작할게요" if phase["id"] == "reaction" else "PSM·DID를 이어갈게요" if phase["id"] == "psm_did" else "이번 단계를 시작할게요"), "브라우저 · ChatGPT Enterprise", "이 단계에서는 앞에서 저장한 결과와 지금 필요한 제공 자료를 함께 읽어요. 새 대화를 열어 주세요. 이어지는 화면에서 파일을 하나씩 첨부한 다음 프롬프트를 보낼 거예요.", "새 대화가 열렸고 이번에 첨부할 파일 종류를 확인했어요.", type="phase", phase=phase))
                if phase["id"] == "psm_did":
                    actions.append(action("evaluation-compare-meaning", "두 방법이 각각 무엇을 비교하는지 볼게요", "웹 안내 · 분석을 시작하기 전", "PSM은 교육 전에 비교할 조건을 살펴보고, DID는 두 집단이 시간에 따라 얼마나 달라졌는지 살펴봐요. 같은 자료라도 두 방법이 답하는 질문은 달라요.", "누구를 비교할지 정하는 것과 변화량을 비교하는 것을 구분해 설명할 수 있어요.", type="comparison"))
                for i, path in enumerate(own):
                    actions.append(action(prefix+"-own-"+str(i+1), "내 앞 단계 결과를 첨부해 주세요", "ChatGPT · 첨부 메뉴", "앞 단계에서 직접 저장하고 읽어 본 파일이에요. 파일 선택창에서 이 파일을 찾아 첨부해 주세요. 파일이 없다면 앞 단계로 돌아가 저장을 먼저 마쳐 주세요.", Path(path).name+" 파일명이 현재 대화의 입력창에 보여요.", type="attachment", path=path, own=True, phaseTitle=phase["title"]))
                for i, choice in enumerate(choices):
                    actions.append(action(prefix+"-choice-"+str(i+1), "만들었던 콘텐츠 하나를 첨부해 주세요", "ChatGPT · 첨부 메뉴", "HTML과 PowerPoint 중 앞 단계에서 실제로 만든 파일 하나를 선택해 주세요. 두 형식 모두를 만들 필요는 없어요.", "내가 열어 본 콘텐츠 파일 하나가 첨부됐어요.", type="choice", choices=choice["oneOf"]))
                for i, path in enumerate(provided):
                    real = "/01_외부환경/" in path
                    actions.append(action(prefix+"-input-"+str(i+1), "이 자료를 하나 더 첨부해 주세요", "ChatGPT · 첨부 메뉴", "같은 대화에서 + 메뉴를 다시 눌러 아래 파일을 선택해 주세요. 이미 붙인 파일은 그대로 두세요.", Path(path).name+" 파일명이 입력창에 추가됐어요.", type="attachment", path=path, own=False, real=real, phaseTitle=phase["title"], inputNumber=i+1, inputTotal=len(provided)))
            actions.append(action(prefix+"-prompt", "이 프롬프트를 붙여넣고 보내 주세요", "ChatGPT · 메시지 입력창", "복사 버튼을 누르고 ChatGPT 입력창에 붙여넣어 주세요. 첨부 파일명을 한 번 더 살펴본 뒤 보내기 버튼을 눌러요.", "ChatGPT가 첨부 파일을 읽은 범위를 알리고 결과를 보여 줘요. 파일이 없다는 답변이면 해당 파일부터 다시 첨부해 주세요.", type="prompt", promptPath=phase["path"], provided=provided, previousOutputs=own, previousOutputChoices=choices, formatChoice=stage["id"]=="development", requestBrief=REQUEST_BRIEFS[phase["id"] if stage["id"] == "evaluation" else stage["id"]]))
            if stage["id"] == "setup":
                actions.append(action("setup-read-answer", "AI가 읽은 값과 내 파일을 맞춰 봐요", "ChatGPT 응답 ↔ VS Code CSV", "응답의 행 수가 8개인지, 과정 ID가 SYN_COURSE_AI_LEADER_2027_01인지 비교해 주세요. CSV의 첫 줄은 열 이름이라 행 수에 넣지 않아요.", "같은 파일의 실제 내용과 응답이 맞아요. 잘못 읽었다면 요구분석을 시작하기 전에 첨부를 다시 확인했어요.", type="review", checks=stage["checks"][:2], promptPath=phase["path"]))
                actions.append(action("setup-result-folder", "내 결과를 저장할 폴더를 확인해 주세요", "VS Code · 탐색기", "08_실습산출물 안의 01_Enterprise 폴더를 펼쳐 주세요. 그 안에 00_저장안내.md가 보일 거예요. 앞으로 만든 파일은 이 폴더에 모아 둘게요.", "결과를 저장할 폴더의 위치를 알고 있어요.", copy="08_실습산출물/01_Enterprise/", diagram="save"))
            else:
                actions.append(action(prefix+"-review", "그럴듯한 초안인지, 근거가 맞는지 살펴봐요", "ChatGPT 응답 · 원자료 · 내 판단", "아래 기준을 하나씩 확인해 주세요. 필요한 곳은 원자료를 다시 열어 보고, 채택·수정·보류한 이유를 이 단계 메모와 결과 본문에 남겨요.", "근거를 대조했고, 고칠 부분과 아직 확인하지 못한 부분을 구분했어요.", type="review", checks=(stage["checks"][:2] + ["반응분석 초안에 근거·내 판단·미확인을 구분했어요."] if phase["id"] == "reaction" else [stage["checks"][2], "처치 이전 변수만으로 성향점수를 추정했어요.", "잔여 불균형·결측·사전 경로와 평가자 민감도를 결과와 함께 읽었어요."] if phase["id"] == "psm_did" else REVIEW_CHECKS.get(stage["id"], stage["checks"])), promptPath=phase["path"]))
                if stage["id"] == "evaluation":
                    reaction = phase["id"] == "reaction"
                    filename = "18_반응분포_시각화.html" if reaction else "19_DID변화_시각화.html"
                    actions.append(action(prefix+"-chart", "분포 그림에서 평균만으로 놓친 점을 찾아봐요" if reaction else "같은 사람의 전후 변화 그림을 읽어봐요", "내 PC · 브라우저의 분석 결과", "ChatGPT가 실제로 만든 " + filename + "을 내려받아 브라우저에서 열어 주세요. 아래 질문에 답하고 내 해석을 작업 메모에 적어요. 파일 생성이 안 됐다면 제공 예시를 읽은 범위를 구분해 기록해 주세요.", "그래프의 축·분모·원표를 확인했고 내 해석과 직접 실행 여부를 구분했어요.", type="visualization", resultFile=filename, examplePath=BASE+"05_평가/08_분석결과/"+filename, questions=(["한 문항의 1~5점 응답이 어떻게 나뉘나요? 유효 응답과 문항 결측을 원표와 맞춰 보세요.", "평균만 보면 놓칠 수 있는 점 하나와 추가로 확인할 질문을 적어 주세요."] if reaction else ["두 시점에 같은 완전 관측 표본을 썼나요? 참석·불참 변화량과 그 차이를 원표와 맞춰 보세요.", "점수 차이와 조건부 구간을 말하고, 전체 인원의 확정적 효과로 말할 수 없는 이유를 적어 주세요."])))
                for i, path in enumerate(phase.get("outputs", [])):
                    actions.append(action(prefix+"-save-"+str(i+1), "이 결과 파일을 PC에 저장해 주세요", "ChatGPT 다운로드 → 내 PC", "응답에 있는 파일을 내려받고 아래 위치로 옮겨 주세요. 다운로드 기능이 없다면 완전한 본문을 복사해 VS Code의 새 파일에 붙여넣고 Ctrl+Shift+S로 저장해도 돼요.", Path(path).name+" 파일을 실제로 저장했고 VS Code에서 다시 열 수 있어요.", type="save", path=path, note="저장 대화상자의 파일 형식과 이름을 확인해 주세요. .md 뒤에 .txt가 붙거나, 코드의 ``` 표시까지 파일에 들어가지 않도록 해요. 기존 내 결과가 있다면 읽고 수정 내용을 확인한 뒤 저장해 주세요."))
                for i, choice in enumerate(phase.get("outputChoices", [])):
                    actions.append(action(prefix+"-save-choice-"+str(i+1), "콘텐츠 파일도 함께 열어 봐요", "내 PC · 브라우저 또는 PowerPoint", "제작 기록과 콘텐츠는 서로 다른 파일이에요. 선택한 형식의 실제 파일을 같은 폴더에 저장하고, 학습자처럼 활동을 따라가 주세요.", "HTML 또는 PPTX를 실제로 열어 본 결과와 남은 문제를 제작 기록에 적었어요.", type="savechoice", choices=choice["oneOf"]))
        if stage["id"] == "development":
            actions.append(action("development-revise-content", "활동에서 바꿀 한 가지를 AI에게 요청해 봐요", "실제로 연 콘텐츠 → ChatGPT의 제작 대화", "앞 화면에서 직접 해본 활동 하나를 골라 주세요. 질문을 더 분명하게 하거나, 예시를 보기 전에 생각할 시간을 주거나, 피드백을 읽기 쉽게 바꿔 봐요. 아래 요청문의 대괄호를 내가 본 장면과 원하는 변경으로 채워서 보내 주세요.", "실제 관찰한 한 부분의 수정 요청을 보냈고, 수정된 콘텐츠 파일과 제작 기록을 받았어요.", copy=prompts[stage["prompts"][0]]["revision"], note="이미 잘 작동한다면 업무 사례나 질문 한 개를 내 설계에 맞게 바꿔 보세요. 작동하지 않은 기능을 작동한다고 기록하지 않아요."))
            actions.append(action("development-reopen-content", "수정본에서 같은 활동을 다시 해봐요", "내 PC · 브라우저 또는 PowerPoint", "수정본을 내려받아 열고 방금 바꾼 활동을 다시 해 주세요. 설명·선택·입력·피드백 중 무엇이 달라졌는지 확인해요. 03_콘텐츠제작_내기록.md에 수정 전후 차이와 남은 문제를 적고 저장해 주세요.", "수정본을 다시 열어 확인했고, 실제 관찰한 차이가 제작 기록에 남아 있어요."))
        if stage["id"] == "operations":
            actions.append(action("operations-open-page", "저장한 운영 페이지를 브라우저에서 열어 주세요", "내 PC · 파일 탐색기", "08_실습산출물/01_Enterprise 폴더에서 04_운영페이지.html을 찾아 더블클릭해 주세요. 코드만 보이면 파일을 브라우저로 열어 주세요.", "과정 이름·일정·출결·질문이 있는 운영 화면이 보여요. 아직 켜지 않은 게시판을 공유 중이라고 표시하지 않아요.", path="08_실습산출물/01_Enterprise/04_운영페이지.html", own=True))
            actions.append(action("operations-open-content", "운영 페이지의 학습 콘텐츠 링크를 눌러 보세요", "내가 만든 운영 페이지 · 콘텐츠 링크", "학습자가 누를 콘텐츠 링크를 선택해 주세요. 앞 단계에서 만든 HTML 또는 PPTX가 열리는지 확인해요. 연결되지 않으면 같은 폴더의 실제 파일명과 상대경로를 ChatGPT에 알려 고쳐 주세요.", "내 콘텐츠를 열 수 있고, 실제로 본 결과를 운영일지에 추가했어요."))
            actions.append(action("operations-board-structure", "질문이 두 화면에 나타나는 과정을 볼게요", "강사 시연 · 공유 게시판", "강사가 제공된 서버를 켜는 과정을 먼저 보여 드릴게요. A 화면에서 등록한 질문을 서버가 저장하고, 같은 주소에 접속한 B 화면에 전달해요. 우리는 내 운영 페이지의 게시판 주소를 연결하고 질문·답변을 직접 확인할 거예요.", "강사가 준비할 공유 서버와 내가 연결·확인할 운영 화면을 구분할 수 있어요.", path=BASE+"08_실시간게시판/00_실행안내.md", note="준비된 서버 코드를 실행하고 실제 여러 화면의 통신을 함께 살펴봐요. 공유 기능에는 강사가 실행한 서버 주소가 필요해요."))
            actions.append(action("operations-live-check", "두 화면에서 질문과 답변을 주고받아 봐요", "실행 중인 공유 게시판 · A와 B 화면", "강사가 알려 준 게시판 주소에서 입장 코드로 들어가 주세요. A가 질문을 쓰고 B 화면에 자동으로 나타나는지, B의 답변이 A에 돌아오는지 확인해요. CSV를 내려받아 운영일지에 관찰한 결과를 남겨 주세요.", "같은 서버에 연결된 두 화면의 새 글·답변을 확인했어요. 다른 PC를 시험하지 못했으면 그 범위를 운영일지에 그대로 남겼어요.", path=BASE+"08_실시간게시판/00_실행안내.md", note="GitHub Pages 안내만 열면 공유 서버가 켜지지 않아요. 실제 교실의 기록은 제공된 240명 가상 리더의 출결·평가 자료와 합치지 않아요."))
        next_stage = workflow["stages"][len(stages)+1] if len(stages)+1 < len(workflow["stages"]) else None
        actions.append(action(stage["id"]+"-handoff", "다음 단계에 가져갈 것을 확인할게요" if next_stage else "처음의 질문부터 보고서까지 이어졌나요?", "내 PC · 결과 폴더", "파일 이름만 적은 메모가 아니라 실제 저장한 결과를 다시 열어 봐요. 다음 단계에서는 이 결과를 새 대화에 첨부할 거예요." if next_stage else "최종 보고서를 다시 열고 요구·목표·콘텐츠·운영·평가·개선 제안이 같은 사례로 이어지는지 확인해 주세요. 직접 수행한 것, 제공 예시를 사용한 것, 아직 확인하지 못한 것을 구분해 남겨요.", "이어갈 파일과 남겨 둔 판단을 확인했어요." if next_stage else "문서의 본문·표·근거가 읽히고, 다음 실무에서 확인할 질문까지 정리했어요.", type="handoff", checks=stage["checks"], outputs=stage["outputs"], outputChoices=stage.get("outputChoices", []), nextStage=next_stage["label"] if next_stage and "label" in next_stage else next_stage["title"] if next_stage else None, breakMinutes=stage.get("breakAfterMinutes",0)))
        stage["actions"] = actions
        stage["milestones"] = milestones(stage["id"], actions)
        stages.append(stage)
    return {"version":1, "courseId":workflow["course_id"], "sourceCutoff":"2026-12-01", "workshopMinutes":workflow["workshop_minutes"], "breakMinutes":workflow["break_minutes"], "repositoryUrl":"https://github.com/01Chungee10/HRDLecture", "stages":stages, "prompts":prompts, "reviewPrompt":workflow["review_prompt"], "sourceManifest":MANIFEST, "recoveryGuide":workflow["recovery_guide"], "workflowSha256":hashlib.sha256((ROOT/MANIFEST).read_bytes()).hexdigest(), "uiSources":[{"label":"ChatGPT 파일 첨부 안내", "url":"https://help.openai.com/en/articles/8555545-uploading-files-and-audio-to-chatgpt"},{"label":"ChatGPT 데이터 분석 안내", "url":"https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt"},{"label":"VS Code 저장소 복제 안내", "url":"https://code.visualstudio.com/docs/sourcecontrol/repos-remotes"}]}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check",action="store_true")
    args=parser.parse_args()
    data=make_data()
    text="window.HRD_ENTERPRISE = "+json.dumps(data,ensure_ascii=False,indent=2)+";\n"
    if args.check:
        if not OUTPUT.is_file() or OUTPUT.read_text(encoding="utf-8") != text:
            parser.exit(1,"FAIL Enterprise 화면과 원본 프롬프트/명세가 다릅니다. 생성기를 실행해 주세요.\n")
    else:
        OUTPUT.write_text(text,encoding="utf-8")
    print(json.dumps({"result":"PASS","mode":"check" if args.check else "generate","stages":len(data["stages"]),"actions":sum(len(s["actions"]) for s in data["stages"]),"prompts":len(data["prompts"]),"minutes":sum(s["minutes"] for s in data["stages"])+data["breakMinutes"]},ensure_ascii=False))


if __name__ == "__main__":
    raise SystemExit(main())
