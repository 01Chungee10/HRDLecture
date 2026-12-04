#!/usr/bin/env python3
"""Copy prior TEXT600/RDD800 public inputs/code/results byte-for-byte.
This is archival copying and hash verification, NOT a new model execution.
"""
from pathlib import Path
import argparse, hashlib, json, shutil, datetime
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    ap=argparse.ArgumentParser();ap.add_argument("--repo-root",type=Path,default=Path(__file__).resolve().parents[2]);a=ap.parse_args()
    root=a.repo_root.resolve();dest=root/"12_시연/06_교육결과분석/06_확장사례";records=[]
    def copy(src,target):
        target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,target)
        assert digest(src)==digest(target)
        records.append(dict(source=str(src.relative_to(root)),copy=str(target.relative_to(root)),sha256=digest(src),byte_identical=True))
    textsrc=root/"11_시연강의/05_텍스트분석";textdst=dest/"01_TEXT600_기존실행본"
    for src in sorted(textsrc.rglob("*")):
        if src.is_file() and "__pycache__" not in src.parts and not src.name.startswith("."):
            copy(src,textdst/src.relative_to(textsrc))
    rdsrc=root/"11_시연강의/04_계량평가";rddst=dest/"02_RDD800_기존실행본"
    for name in ["01_계량평가_실행.py","02_RDD_가상자료_생성.py","03_RDD_가상자료.csv","04_RDD_변수사전.csv",
                 "05_방법과출처.md","06_분석프롬프트.md","07_실행환경.txt","10_RDD_생성기록.json"]:
        copy(rdsrc/name,rddst/name)
    for name in ["01_발표용요약.json","03_RDD_대역폭비교.csv","04_RDD_사전변수점검.csv",
                 "13_RDD기준점.png","13_RDD기준점.svg","14_RDD대역폭.png","14_RDD대역폭.svg","17_재현검증.json"]:
        copy(rdsrc/"08_결과"/name,rddst/"08_결과"/name)
    source=json.loads((rdsrc/"08_결과/01_발표용요약.json").read_text())
    rdd={"execution_status":"copied_prior_executed_results_not_rerun","scenario_id":"SYN_RDD_LEADER_2027_DEMO_01",
         "new_AX240_join_allowed":False,"source":"11_시연강의/04_계량평가/08_결과/01_발표용요약.json#/rdd",
         "original_result":source["rdd"]}
    (rddst/"00_RDD만_읽을요약.json").write_text(json.dumps(rdd,ensure_ascii=False,indent=2)+"\n")
    (textdst/"00_AX에서_읽는법.md").write_text("""# 후기 600건의 감정과 주제

후기가 600건이라면 어떤 감정 표현이 자주 나오고, 이전 학습 경험에 따라 어떤 이야기를 더 많이 할까요? 이 가상 표본은 AX 과정과 별도로 수집한 예시입니다(사례 ID `SYN_TEXT_REVIEW_2027_V1`, seed `20261201`).

## 읽는 순서

1. `02_가상교육후기.csv`에서 후기와 사전 특성을 확인한다.
2. [KOTE 감정 빈도](07_실행결과/04_차트/01_KOTE_상위정서.png)를 열고 문서별 점수를 원문과 비교한다.
3. [STM 경험별 차이](07_실행결과/04_차트/02_STM_사전경험차이.png)를 읽는다.
4. `07_실행결과/02_STM/04_토픽별대표원문.csv`에서 주제 이름과 대표 문장을 검토한다.
5. [텍스트 분석 결과 화면](../../../../11_시연강의/05_텍스트분석/10_텍스트결과보기.html)에서 다음 교육의 개선안을 정리한다.

## 해석조건

- KOTE는 44개 감정 각각에 점수(sigmoid)를 매깁니다. 0.4 이상인 감정을 표시하므로 한 후기에 여러 감정이 붙을 수 있습니다. 상위 감정 하나를 골라 실제 후기에 그런 뜻이 담겼는지 살펴보세요.
- STM은 주제를 네 개로 두고 교육 전 특성에 따라 주제 비중이 달라지는지 살폈습니다. 주제를 세 개나 다섯 개로 둔 결과, 초기값을 바꾼 결과, 직무별 표현 차이를 본 content 모형도 비교할 수 있습니다.
- 모형을 바꾸면 같은 번호가 다른 주제를 가리킬 수 있습니다. 대표 단어와 원문으로 주제를 맞춰 보세요. 사전 특성별 비중 차이는 집단 간 관련성을 보여 줍니다.

## 재실행

`15_환경준비.md`에 따라 격리 환경을 준비하고 `05_KOTE_실행.py`, `06_STM_실행.R`을 실행한다. 결과는 새 폴더에 저장한다.

실행 요약은 `07_실행결과/01_KOTE/03_KOTE_실행요약.json`, `07_실행결과/02_STM/09_STM_실행요약.json`에 있다. 원본 경로와 SHA256은 상위 `00_복사검증.json`에서 확인한다. AX 과정의 반응 72명은 별도 자료로 분석한다.
""",encoding="utf-8")
    (rddst/"00_AX에서_읽는법.md").write_text("""# 배정 기준점 주변의 RDD 분석

이 가상 사례에서는 지원 필요 점수가 60점 이상인 사람을 교육에 배정하고 실제로 참여하게 했습니다. 800명 중 기준점 바로 양옆에 있는 사람들을 비교하는 sharp RDD 사례입니다(사례 ID `SYN_RDD_LEADER_2027_DEMO_01`, seed `20261209`).

## 읽는 순서

1. `03_RDD_가상자료.csv`에서 점수·배정·결과를 확인한다.
2. `00_RDD만_읽을요약.json`과 [기준점 그림](08_결과/13_RDD기준점.png)을 연다.
3. [대역폭 비교](08_결과/14_RDD대역폭.png)와 `08_결과/04_RDD_사전변수점검.csv`를 읽는다.

## 결과와 해석조건

교육 후 점수는 60점 경계에서 얼마나 달라졌을까요? 미리 정한 범위(60점 ±12점)의 314명으로 계산한 차이는 약 +2.97점입니다. HC3 근사 95% 구간은 약 +0.13~+5.82점이며, 범위를 ±8점으로 좁히면 추정 구간이 0을 포함합니다.

추정에는 기준점 주변의 국소선형 가중최소제곱(WLS)과 HC3 정규 근사를 사용했습니다. 같은 점수에서 다른 정책도 바뀌었는지, 점수를 조정할 수 있었는지, 배정 규칙을 지켰는지 확인해야 합니다. 잠재 결과의 연속성을 함께 검토하고, 필요하면 밀도 검정과 RD 편향보정을 추가합니다.

## 재실행

`09_RDD만_선택재현.py`로 RDD 부분을 재현하고 새 결과 폴더에 저장한다. 입력·원본 결과와 SHA256은 상위 `00_복사검증.json`에서 확인한다.

AX240의 회귀·PSM·DID 결과는 `../../04_완성자료/01_평가요약.json`을 사용한다.
""",encoding="utf-8")
    manifest={"status":"copied_and_sha256_verified","copied_at_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),
       "not_new_model_execution":True,"AX_course_id":"SYN_AX_PRODUCTIVITY_2027_01",
       "cases":[{"case_id":"SYN_TEXT_REVIEW_2027_V1","n":600},{"case_id":"SYN_RDD_LEADER_2027_DEMO_01","n":800}],"files":records}
    (dest/"00_복사검증.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
    (dest/"00_확장사례_안내.md").write_text("""# 확장사례

| 자료 | 분석 질문 | 표본 | 시작 파일 |
|---|---|---:|---|
| TEXT600 | 사전 학습 경험에 따라 어떤 주제가 자주 등장할까? | 가상 후기 600건 | [대표 후기와 주제 읽기](01_TEXT600_기존실행본/00_AX에서_읽는법.md) |
| RDD800 | 교육 배정선인 60점 바로 양옆에서 사후 점수가 얼마나 다를까? | 가상 800명 | [기준점 주변 비교](02_RDD800_기존실행본/00_AX에서_읽는법.md) |

표에서 살펴볼 질문을 고르세요. 각 안내의 첫 그림을 열어 어느 표본에서 나온 결과인지 확인한 뒤 근거가 된 원문이나 점수표를 읽습니다. 재실행 명령은 각 폴더에 있습니다.

두 예시는 AX 과정 240명과 별도 표본입니다. 원본 경로와 복사본의 SHA256은 `00_복사검증.json`에서 확인할 수 있습니다.
""",encoding="utf-8")
    print(json.dumps({"copied_files":len(records),"all_byte_identical":True,"new_model_runs":0},ensure_ascii=False))
if __name__=="__main__":main()