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
    (textdst/"00_AX에서_읽는법.md").write_text("""# 별도 후기 600건에서 감정과 주제를 살펴봅니다

이 폴더는 이전에 실제 실행한 KOTE·STM 사례를 원본 바이트 그대로 복사한 보관본입니다. 이번 AX 과정의 반응 설문 72명과 다른 가상 코퍼스입니다.

- 사례 ID: SYN_TEXT_REVIEW_2027_V1, 독립 후기 600건, seed 20261201.
- 입력: 02_가상교육후기.csv. KOTE 실행 코드: 05_KOTE_실행.py. STM 실행 코드: 06_STM_실행.R.
- 기존 실행 결과: 07_실행결과/01_KOTE/03_KOTE_실행요약.json, 07_실행결과/02_STM/09_STM_실행요약.json.
- 바로 볼 그림: [KOTE 감정 빈도](07_실행결과/04_차트/01_KOTE_상위정서.png), [STM 경험별 차이](07_실행결과/04_차트/02_STM_사전경험차이.png).
- 기존 작동 화면: [기존 텍스트 분석 결과](../../../../11_시연강의/05_텍스트분석/10_텍스트결과보기.html).
- 원문 확인: 07_실행결과/02_STM/04_토픽별대표원문.csv.
- 원본과 복사본의 SHA256은 상위 폴더의 00_복사검증.json에서 확인합니다.

## 무엇이 이미 실행되었나요?

KOTE는 고정 모델 revision의 44개 감정별 sigmoid 점수를 계산한 실제 기존 실행본입니다. 0.4는 시연용 분류 기준이며 검증된 만족도 경계가 아닙니다. 여러 감정이 동시에 선택될 수 있고 빈도 합이 600을 넘습니다. 원문을 먼저 대조합니다. 가상 HRD 후기에서 도메인 타당도를 검증한 모델이 아닙니다.

STM은 같은 600건을 관측 문자열 사전으로 전처리한 뒤 K=4와 사전 공변량을 사용한 실제 기존 실행본입니다. K=3/5 진단, 별도 직무별 content 모형, 다른 초기값 결과를 구분합니다. 다른 모형의 토픽 번호를 같은 의미로 바로 연결하지 않습니다. 주제 비중의 집단 차이는 인과효과가 아닙니다.

## 이번 실습에서 어떻게 쓰나요?

150분 강의에서는 완성 결과와 대표 원문을 함께 읽고 다음 교육에서 무엇을 바꿀지 작성합니다. 600건을 다시 생성하거나 모델을 다시 내려받을 필요가 없습니다. 모델 재실행은 별도 선택 확장입니다. 보관본 15_환경준비.md의 격리 환경을 확인하고 진행합니다. 이 폴더를 복사한 작업 자체를 새 KOTE·STM 실행으로 기록하지 않습니다.

원본 안내에는 이전 강의 경로·환경·화면이 남아 있습니다. 현재 AX 과정의 연결 기준은 이 문서와 상위 확장사례 안내입니다. 이 코퍼스의 ID를 AX_L/AX_T ID와 결합하지 않습니다.
""",encoding="utf-8")
    (rddst/"00_AX에서_읽는법.md").write_text("""# 배정 기준이 있었을 때의 별도 RDD 사례를 읽습니다

이 폴더의 입력·코드·결과는 기존 실행본을 바이트 그대로 복사했습니다. 새 AX240 교육의 참여 결정에는 60점 기준이 없으므로, RDD를 AX240 자료에 적용하지 않습니다.

- 별도 사례 ID: SYN_RDD_LEADER_2027_DEMO_01. 독립 가상 800명, seed 20261209.
- 입력: 03_RDD_가상자료.csv. 사전 지원 필요 점수 60 이상이면 배정·참여하는 sharp RDD 사례입니다.
- 읽을 요약: 00_RDD만_읽을요약.json. 기존 요약의 RDD 항목만 정확히 추출했습니다. 새 추정이 아닙니다.
- 원본 결과: 08_결과/03_RDD_대역폭비교.csv, 04_RDD_사전변수점검.csv.
- 바로 볼 그림: [RDD 기준점](08_결과/13_RDD기준점.png), [대역폭 비교](08_결과/14_RDD대역폭.png).
- 원본 전체 코드: 01_계량평가_실행.py. 기존 240명 분석까지 포함한 파일이므로 이 복사 폴더에서 전체 main을 실행하지 않습니다.
- RDD 부분만 선택 재현: 09_RDD만_선택재현.py. 복사한 원본의 rd_fit 함수를 그대로 호출합니다.

원본 08_결과/01_발표용요약.json에는 이전 리더 과정의 다른 분석도 들어 있습니다. AX240의 회귀·PSM·DID 수치로 가져오지 마세요. 현재 AX 결과는 두 단계 위 04_완성자료/01_평가요약.json입니다.

## 어떤 질문에 답하나요?

지원 필요 점수 60점 바로 양옆에서 사후 점수가 얼마나 다른가요, 라는 국소 질문입니다. 전체 800명 효과나 AX240의 효과로 확대하지 않습니다. 주 대역폭 ±12는 사전에 고정했고 314명이 들어 있습니다. 기존 추정은 약 +2.97점, HC3 근사 95% 구간 약 +0.13~+5.82점입니다. ±8에서는 구간이 0을 포함합니다.

연속성, 점수 조작 가능성, 다른 동시 정책, 배정 준수를 검토해야 합니다. 양옆 인원수는 밀도 검정이 아니며, 사전변수에서 유의하지 않았다고 조건이 충족된 것은 아닙니다. 이 결과는 고정 대역폭의 국소선형 WLS·HC3 정규 근사이며 RD 편향보정 구간이 아닙니다.

이번 복사 작업에서 기존 모형은 다시 실행하지 않았습니다. 재현을 선택했다면 새 출력 폴더의 실행기록으로 구분합니다. 원본 입력·결과를 덮어쓰지 않습니다.
""",encoding="utf-8")
    manifest={"status":"copied_and_sha256_verified","copied_at_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),
       "not_new_model_execution":True,"AX_course_id":"SYN_AX_PRODUCTIVITY_2027_01",
       "cases":[{"case_id":"SYN_TEXT_REVIEW_2027_V1","n":600},{"case_id":"SYN_RDD_LEADER_2027_DEMO_01","n":800}],"files":records}
    (dest/"00_복사검증.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
    (dest/"00_확장사례_안내.md").write_text("""# 별도 사례로 분석의 질문을 넓힙니다

| 자료 | 답할 질문 | 현재 상태 | AX 과정과의 관계 |
|---|---|---|---|
| TEXT600 | 어떤 감정과 주제가 나타나며 다음 운영을 어떻게 바꿀까요? | KOTE·STM 기존 실제 실행본을 그대로 복사 | 별도 후기600건. AX 반응72명과 결합하지 않음 |
| RDD800 | 60점 배정 기준 바로 양옆에서 국소 차이가 있나요? | 기존 실제 실행본을 그대로 복사 | 별도800명. AX240에는 이 기준이 없으므로 적용하지 않음 |

각 폴더의 00_AX에서_읽는법.md에서 시작합니다. 자료·코드·결과 원본의 경로와 SHA256을 00_복사검증.json에 기록했습니다. 이 복사 검증은 모형 재실행을 뜻하지 않습니다.

150분 강의에서는 결과와 원문·방법 조건을 읽는 부분만 사용합니다. 환경 준비와 전체 모델 재실행은 선택 확장입니다. 이번에 새로 생성하고 실행한 AX240 결과와 명확히 구분합니다.
""",encoding="utf-8")
    print(json.dumps({"copied_files":len(records),"all_byte_identical":True,"new_model_runs":0},ensure_ascii=False))
if __name__=="__main__":main()
