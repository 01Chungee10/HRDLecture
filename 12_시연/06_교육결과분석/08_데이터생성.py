#!/usr/bin/env python3
"""New, independent synthetic AX course. Fixed seed once; never tunes to analysis.
Writes only the two new AX data areas. Run with the documented isolated Python.
"""

# HRD_KOREAN_TABLE_IO_BEGIN
# 한글 CSV 항목명은 입출력 경계에서 코드 내부 키로 대응합니다.
from pathlib import Path as _HrdPath
import importlib.util as _hrd_importlib
_hrd_helper_path = next((p / "12_시연/08_실습공통/표입출력.py"
                         for p in _HrdPath(__file__).resolve().parents
                         if (p / "12_시연/08_실습공통/표입출력.py").is_file()), None)
if _hrd_helper_path is None:
    raise FileNotFoundError("저장소의 12_시연/08_실습공통/표입출력.py 파일이 필요합니다.")
_hrd_spec = _hrd_importlib.spec_from_file_location("_hrd_table_io", _hrd_helper_path)
_hrd_table_io = _hrd_importlib.module_from_spec(_hrd_spec)
_hrd_spec.loader.exec_module(_hrd_table_io)
_hrd_dict_reader = _hrd_table_io._hrd_dict_reader
_hrd_dict_writer = _hrd_table_io._hrd_dict_writer
_hrd_writer = _hrd_table_io._hrd_writer
_hrd_read_csv = _hrd_table_io._hrd_read_csv
_hrd_to_csv = _hrd_table_io._hrd_to_csv

# HRD_KOREAN_TABLE_IO_END

from pathlib import Path
import argparse, hashlib, json, platform
import numpy as np
import pandas as pd

SEED = 2026120201
COURSE = "과정01"
SCENARIO = "자료01"
WAVES = [("PRE1", "2027-06-29"), ("PRE2", "2027-07-27"),
         ("POST1", "2027-09-07"), ("FOLLOWUP", "2027-11-02")]
CANDIDATES = {"C1":"자료취합", "C2":"보고초안", "C3":"검토지원"}
ITEMS = [f"q{i:02d}" for i in range(1,9)]
ROLES = ["self","manager","peer","peer","report","report","report"]

def rng(key):
    n = int.from_bytes(hashlib.sha256(f"{SEED}:{key}".encode()).digest()[:8], "little")
    return np.random.default_rng(n)

def save(df, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    _hrd_to_csv(df, path,index=False,encoding="utf-8-sig",float_format="%.8f",na_rep="")

def metadata():
    return dict(course_id=COURSE,scenario_id=SCENARIO,is_synthetic=1)

def raw_behavior(i, wave, date, latent, missing_whole=False):
    out=[]
    for j, role in enumerate(ROLES):
        rr=rng(f"rater:{i}:{wave}:{j}")
        stable = rng(f"rater_bias:{i}:{j}").normal(0,.13)
        submitted = not missing_whole and (wave=="PRE2" or rr.random() > (.015 if wave=="PRE1" else .025))
        rater_change = wave in ("POST1","FOLLOWUP") and j in (3,6) and i%11==0
        row = {**metadata(),"leader_id":f"AX_L{i+1:03d}","team_id":f"AX_T{i+1:03d}",
               "unit_id":f"AX_U{i//10+1:02d}","wave_id":wave,"observed_date":date,
               "rater_id":f"AX_R{i+1:03d}_{j+1}"+("_NEW" if rater_change else ""),
               "rater_role":role,"submitted":int(submitted),
               "missing_reason":"" if submitted else ("wave_nonresponse" if missing_whole else "rater_nonresponse"),
               "rater_changed_from_pre2":int(rater_change)}
        bias = {"self":.3,"manager":.04,"peer":0,"report":-.04}[role] + stable
        for k,item in enumerate(ITEMS):
            value=int(np.clip(np.rint(latent[k//2]+bias+rr.normal(0,.48)),1,5))
            row[item]=value if submitted and (wave=="PRE2" or rr.random()>.015) else np.nan
        out.append(row)
    return out

def aggregate_raw(raw):
    rows=[]
    for (lid,tid,uid,wave,date),g in raw.groupby(["leader_id","team_id","unit_id","wave_id","observed_date"],sort=False):
        valid=g[g[ITEMS].notna().sum(axis=1)>=6].copy()
        valid["form_score"]=(valid[ITEMS].mean(axis=1)-1)*25
        role_scores=valid.groupby("rater_role")["form_score"].mean().to_dict()
        role_n=valid.rater_role.value_counts().to_dict()
        eligible=role_n.get("manager",0)>=1 and role_n.get("peer",0)>=1 and role_n.get("report",0)>=2
        r={**metadata(),"leader_id":lid,"team_id":tid,"unit_id":uid,"wave_id":wave,"observed_date":date,
           "score_external_100":sum(role_scores.get(k,0)*v for k,v in {"manager":.25,"peer":.25,"report":.5}.items()) if eligible else np.nan,
           "score_self_100":role_scores.get("self",np.nan),"score_manager_100":role_scores.get("manager",np.nan),
           "score_peer_100":role_scores.get("peer",np.nan),"score_report_100":role_scores.get("report",np.nan),
           "n_valid_self":role_n.get("self",0),"n_valid_manager":role_n.get("manager",0),
           "n_valid_peer":role_n.get("peer",0),"n_valid_report":role_n.get("report",0),
           "external_score_observed":int(eligible),"rater_replacement_forms":int(g.rater_changed_from_pre2.sum())}
        for domain in range(4):
            cols=ITEMS[domain*2:domain*2+2]
            sub=valid.copy()
            sub["domain"]=(sub[cols].mean(axis=1)-1)*25
            sr=sub.dropna(subset=["domain"]).groupby("rater_role")["domain"].mean().to_dict()
            r[f"o{domain+1}_100"]=sum(sr.get(k,0)*v for k,v in {"manager":.25,"peer":.25,"report":.5}.items()) if eligible and all(k in sr for k in ["manager","peer","report"]) else np.nan
        rows.append(r)
    return pd.DataFrame(rows)

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--repo-root",type=Path,default=Path(__file__).resolve().parents[2])
    a=ap.parse_args()
    root=a.repo_root.resolve(); pre=root/"12_시연/02_교육요구분석/02_준비자료"
    ev=root/"12_시연/06_교육결과분석"; inp=ev/"02_준비자료"
    pre.mkdir(parents=True,exist_ok=True);inp.mkdir(parents=True,exist_ok=True)
    base=[]; taskrows=[]; raw_pre=[]
    contexts=["운영지원","영업지원","고객지원","사업관리"]
    for i in range(240):
        rr=rng(f"base:{i}")
        uid=f"AX_U{i//10+1:02d}"; lid=f"AX_L{i+1:03d}"; tid=f"AX_T{i+1:03d}"
        size=int(rr.integers(6,19)); tenure=round(float(rr.uniform(.6,14)),2)
        access=int(rr.integers(1,6)); process=int(rr.integers(1,6)); support=int(rr.integers(1,6))
        latent=np.clip(rr.normal(2.7,.3,4)+.06*(access-3)+.04*(support-3),1.5,4.2)
        reports=int(rr.integers(18,35)); hours=np.round(rr.uniform(.78,1.3)*np.array([24.,12.,8.])*(reports/20)**.7,2)
        errors=int(rr.binomial(reports,.10+.025*(4-process)))
        rework=np.round(hours*rr.uniform(.08,.18,3),2)
        ready=[access,max(1,access-1),max(1,access-2)]
        feas=[max(2,process),max(2,process),max(1,process-1)]
        flags=[int(rr.binomial(reports,.27)),int(rr.binomial(reports,.21)),errors]
        if i==0:
            reports=20;hours=np.array([24.,12.,8.]);errors=4;rework=np.array([3.,2.,1.])
            ready=[4,3,2];feas=[4,4,3];flags=[6,5,4];access=4;process=3;support=4
        row={**metadata(),"leader_id":lid,"team_id":tid,"unit_id":uid,
             "team_name":"가상 운영지원팀" if i==0 else f"가상 {contexts[(i//10)%4]}팀 {i+1:03d}",
             "business_context":contexts[(i//10)%4],"baseline_date":"2027-07-27",
             "team_size":size,"leader_tenure_years":tenure,"data_access_1to5":access,
             "process_standard_1to5":process,"manager_support_1to5":support,
             "prior_ai_hours":round(float(rr.gamma(1.6,5)),2),
             "pre_minutes_per_report":round(float(hours.sum()/reports*60),8),
             "_latent":latent,"_reports":reports,"_hours":hours,"_errors":errors}
        base.append(row)
        for wi,(wave,date) in enumerate(WAVES[:2]):
            wr=rng(f"pre_task:{i}:{wave}")
            wreports=reports if wave=="PRE2" else max(10,reports+int(wr.integers(-3,4)))
            whours=hours if wave=="PRE2" else np.round(hours*(wreports/reports)*wr.uniform(.94,1.09,3),2)
            werrors=errors if wave=="PRE2" else int(wr.binomial(wreports,min(.4,.12+.02*(4-process))))
            for j,cid in enumerate(CANDIDATES):
                taskrows.append({**metadata(),"team_id":tid,"leader_id":lid,"unit_id":uid,
                    "wave_id":wave,"observed_date":date,"candidate_id":cid,"task_name":CANDIDATES[cid],
                    "task_hours_monthly":whours[j],"report_count":wreports,
                    "flagged_documents":flags[j] if wave=="PRE2" else int(wr.binomial(wreports,.25-.045*j)),
                    "final_error_reports":werrors,"rework_hours_included":rework[j] if wave=="PRE2" else round(whours[j]*.13,2),
                    "data_readiness_1to5":ready[j],"feasibility_1to5":feas[j]})
            prelatent=latent if wave=="PRE2" else latent-.025+rng(f"latent_pre1:{i}").normal(0,.07,4)
            raw_pre.extend(raw_behavior(i,wave,date,prelatent,missing_whole=(wave=="PRE1" and wr.random()<.01)))
    raw_pre_df=pd.DataFrame(raw_pre); pre_panel=aggregate_raw(raw_pre_df)
    pre_scores=pre_panel[pre_panel.wave_id=="PRE2"].set_index("leader_id").score_external_100
    for row in base:row["pre_ax_score"]=float(pre_scores[row["leader_id"]])
    roster=pd.DataFrame([{k:v for k,v in r.items() if not k.startswith("_")} for r in base])
    tasks=pd.DataFrame(taskrows)
    save(roster,pre/"01_팀장과팀_사전명부.csv")
    save(tasks,pre/"05_팀업무_사전기록.csv")
    # Five pre-course respondents in every operating unit; no post-course outcome is read.
    needs_ids=[]
    for unit in range(24):
        needs_ids.extend(sorted(rng(f"needs_sample:{unit}").choice(np.arange(unit*10,unit*10+10),5,replace=False)))
    barriers=["업무자료 접근권한","공통 양식 부재","검토 기준 불명확","실험 시간 부족","기초 활용 역량"]
    support_map={"업무자료 접근권한":"권한 승인과 비식별 자료 제공","공통 양식 부재":"팀 공통 양식과 항목 책임자 지정",
                 "검토 기준 불명확":"최종 검토자와 오류 기준 합의","실험 시간 부족":"관리자 승인 실험 시간 확보","기초 활용 역량":"단계별 예시와 짧은 반복 실습"}
    needs=[]
    for i in needs_ids:
        rr=rng(f"needs:{i}");r=base[i]
        cid=str(rr.choice(["C1","C2","C3"],p=[.5,.3,.2]))
        imp=int(rr.choice([3,4,5],p=[.2,.48,.32]));skill=int(rr.choice([1,2,3,4,5],p=[.12,.28,.36,.2,.04]))
        barrier=str(rr.choice(barriers,p=[.26,.24,.20,.17,.13]))
        needs.append({**metadata(),"respondent_id":f"AX_N{i+1:03d}","leader_id":r["leader_id"],"team_id":r["team_id"],
           "unit_id":r["unit_id"],"observed_date":"2027-07-20","candidate_id":cid,
           "importance_1to5":imp,"current_skill_1to5":skill,"need_gap":imp-skill,
           "main_barrier":barrier,"nontraining_support":support_map[barrier],
           "prior_ai_experience":int(r["prior_ai_hours"]>=8),
           "preferred_learning_support":str(rr.choice(["한 화면씩 따라 하는 예시","우리 팀 업무자료 실습","잘못된 결과를 고치는 연습","동료와 기준 비교"]))})
    needs=pd.DataFrame(needs);save(needs,pre/"03_교육요구조사.csv")
    request_defs=[
      ("R01","운영지원","C1","담당자마다 양식이 달라 취합 후 같은 항목을 다시 확인합니다.","취합 단계와 담당 항목을 구분하고 작은 실험을 설계한다.","공통 양식과 원본 항목 책임자를 합의한다."),
      ("R02","영업지원","C2","실적 설명 초안을 쓰는 시간이 길지만 수치 검증은 생략할 수 없습니다.","자료에 근거한 초안과 검토 기준을 만든다.","승인된 보고서 예시와 수치 원본을 제공한다."),
      ("R03","고객지원","C3","요약에서 빠진 예외 사례를 뒤늦게 찾아 수정합니다.","누락과 근거 불일치를 확인하는 검토 절차를 만든다.","오류 정의와 최종 검토 담당자를 지정한다."),
      ("R04","사업관리","C1","권한이 없어 실습에 필요한 파일을 열지 못합니다.","비식별 예시에서 취합 절차를 연습한다.","접근권한과 사용 가능 자료를 먼저 확인한다."),
      ("R05","운영지원","C2","새 도구 사용법보다 어떤 업무에 적용할지 판단이 어렵습니다.","효과 가설과 실행 조건으로 후보를 비교한다.","실험할 업무와 담당자의 시간을 확보한다."),
      ("R06","영업지원","C3","정확해 보이는 문장을 그대로 보고에 넣는 경우가 있습니다.","원문과 수치를 대조하고 불확실한 내용을 표시한다.","최종 승인 책임과 보안 기준을 확인한다."),
      ("R07","고객지원","C1","교육 직후에는 시도하지만 이후 업무에 정착하지 않습니다.","다음 보고 주기의 측정 계획과 점검 담당자를 정한다.","관리자의 점검 일정과 운영 지원을 정한다."),
      ("R08","사업관리","C2","시간 절감 수치만 보면 오류가 늘어난 사실을 놓칩니다.","시간과 처리량, 오류율을 함께 비교한다.","같은 업무 범위의 시간과 오류 기록을 확보한다.")]
    requests=[]
    for rid,ctx,cid,problem,training,other in request_defs:
        requests.append({**metadata(),"request_id":"AX_"+rid,"request_date":"2027-07-18","requester_role":"가상 부서장",
           "business_context":ctx,"candidate_id":cid,"observed_problem":problem,
           "training_request":training,"nontraining_requirement":other,"priority":"업무 생산성 향상",
           "source_type":"synthetic_internal_request"})
    save(pd.DataFrame(requests),pre/"02_부서별_교육요청.csv")
    interview_text=[
      ("C1","자료 취합을 시작하기 전에 어떤 파일이 최신인지부터 확인합니다. 표준 양식이 있으면 반복 확인을 줄일 수 있을 것 같습니다.","양식·버전 관리"),
      ("C2","초안을 빨리 만들어도 수치가 원본과 맞는지 직접 확인해야 합니다. 근거를 연결하는 연습이 필요합니다.","근거 대조"),
      ("C3","검토자가 다르면 오류의 기준도 달라집니다. 먼저 팀 안에서 기준을 합의해야 합니다.","오류 기준"),
      ("C1","도구 사용은 배울 수 있지만 승인된 자료에 접근하지 못하면 현업에서 시험하기 어렵습니다.","자료 접근권한"),
      ("C2","처음에는 한 화면에서 한 가지 행동만 보여 주면 따라갈 수 있습니다. 긴 설명 뒤에는 무엇부터 할지 놓칩니다.","인지 부담"),
      ("C3","결과가 그럴듯하면 넘어가게 됩니다. 일부러 잘못된 예시를 찾아 고치는 연습이 도움이 되겠습니다.","검토 행동"),
      ("C1","월말 업무가 몰려 별도 실험 시간이 없습니다. 다음 보고 주기 중 어떤 시간을 쓸지 관리자와 정해야 합니다.","실험 시간"),
      ("C2","절감 시간이 생겨도 곧바로 비용이 줄지는 않습니다. 실제 처리량과 오류가 함께 나아졌는지 보고 싶습니다.","성과 측정")]
    interviews=[]
    for j,(cid,quote,theme) in enumerate(interview_text):
        i=needs_ids[j*13%120]
        interviews.append({**metadata(),"interview_id":f"AX_I{j+1:02d}","leader_id":base[i]["leader_id"],
           "team_id":base[i]["team_id"],"observed_date":"2027-07-22","candidate_id":cid,
           "speaker_role":"가상 팀 리더","quote":quote,"topic_hint":theme,"source_type":"synthetic_interview_not_real_quote"})
    save(pd.DataFrame(interviews),pre/"04_팀장_인터뷰.csv")
    definitions=[
      ("task_hours_monthly","시간/월","팀의 월간 보고 업무 단계별 투입 시간","C1+C2+C3 합계. 재작업 시간 포함."),
      ("report_count","보고 건/월","세 단계가 처리한 동일 보고 건수","후보별 반복값을 합산하지 않는다."),
      ("flagged_documents","건/월","각 단계에서 누락·수정·검토 문제가 발견된 문서","단계 간 중복 가능. 합산 금지."),
      ("final_error_reports","건/월","최종 점검에서 사전 정의한 오류가 남은 보고 건수","팀·시점 공통값. 후보별 반복값을 한 번만 읽는다."),
      ("rework_hours_included","시간/월","수정·재확인에 사용한 단계별 시간","task_hours_monthly에 이미 포함. 총시간에 다시 더하지 않는다."),
      ("data_readiness_1to5","1~5점","실험에 쓸 승인된 자료의 준비 정도","가상 담당자의 사전 평정"),
      ("feasibility_1to5","1~5점","현재 제약 아래 작은 실험을 할 수 있는 정도","가상 담당자 사전 평정. 높은 점수가 성공을 보장하지 않음."),
      ("need_gap","중요도-현재수준","120명 중 해당 후보를 최우선으로 선택한 사람의 격차","선택 표본의 기술통계. 미응답 120명에 자동 일반화 금지."),
      ("pre_minutes_per_report","분/보고 건","PRE2 단계별 총시간*60/동일 보고 건수","사전 생산성 공변량. 낮을수록 빠르며 품질을 함께 본다."),
      ("pre_ax_score","0~100점","PRE2 다면평가 외부 평정의 가중 점수","상사25%·동료25%·부하50%. 자기평가 별도."),
      ("candidate_id","C1/C2/C3","자료취합/보고초안/검토지원","각각을 교육 후보로 비교. 120명 설문은 1인1최우선후보."),
      ("wave_id","PRE1/PRE2","2027-06-29/2027-07-27","02_교육요구분석 자료에는 사후 결과·참여 여부가 없다.")]
    save(pd.DataFrame([dict(variable=x,unit=y,definition=z,aggregation_rule=w) for x,y,z,w in definitions]),pre/"06_업무지표_정의.csv")
    # Nonrandom invitations: 4 within each unit, weighted by PRE2 traits.
    invited=set()
    for unit in range(24):
        idx=np.arange(unit*10,unit*10+10)
        logits=np.array([.18*(base[i]["pre_ax_score"]-45)/10+.3*(base[i]["data_access_1to5"]-3)+.24*(base[i]["manager_support_1to5"]-3)+.12*(base[i]["prior_ai_hours"]-8)/6 for i in idx])
        weights=np.exp(logits-logits.max());weights/=weights.sum()
        invited.update(rng(f"invite:{unit}").choice(idx,4,replace=False,p=weights).tolist())
    invsorted=sorted(invited)
    no_weights=np.array([1/(base[i]["manager_support_1to5"]+1) for i in invsorted]);no_weights/=no_weights.sum()
    no_shows=set(rng("no_shows").choice(invsorted,6,replace=False,p=no_weights).tolist())
    attendees=invited-no_shows
    attendance=[]
    for i,r in enumerate(base):
        rr=rng(f"attendance:{i}");att=i in attendees
        sessions=int(rr.choice([2,3,4],p=[.04,.13,.83])) if att else 0
        attendance.append({**metadata(),"leader_id":r["leader_id"],"team_id":r["team_id"],"unit_id":r["unit_id"],
          "invitation_date":"2027-07-28","invited":int(i in invited),"attended":int(att),
          "sessions_attended":sessions,"hours_attended":sessions*3,"completed":int(sessions==4),
          "status":"completed" if sessions==4 else "partial" if att else "invited_absent" if i in invited else "not_invited",
          "course_start":"2027-08-03","course_end":"2027-08-07"})
    attendance=pd.DataFrame(attendance);save(attendance,inp/"01_교육참여.csv")
    raw_post=[]
    prod=[]
    for i,r in enumerate(base):
        tr=int(i in attendees)
        for wi,(wave,date) in enumerate(WAVES):
            rr=rng(f"productivity:{i}:{wave}")
            pretask=tasks[(tasks.team_id==r["team_id"])&(tasks.wave_id==(wave if wi<2 else "PRE2"))]
            if wi<2:
                nr=int(pretask.report_count.iloc[0]);hours=float(pretask.task_hours_monthly.sum())
                ne=int(pretask.final_error_reports.iloc[0]);rw=float(pretask.rework_hours_included.sum());observed=True
            else:
                common_unit=rng(f"unit_productivity:{r['unit_id']}:{wave}").normal(0,.035)
                # Fixed generating mechanism, not read as the estimator's answer.
                nr=max(10,int(r["_reports"]+rr.normal(1.2+tr*1.3,2.2)))
                multiplier=1-.025*(wi-1)-tr*(.055 if wi==2 else .075)+common_unit+rr.normal(0,.045)
                hours=round(float(r["_hours"].sum()*(nr/r["_reports"])*max(.55,multiplier)),2)
                errorp=np.clip((r["_errors"]+1)/(r["_reports"]+8)-.012*(wi-1)-tr*.017+rr.normal(0,.025),.01,.4)
                ne=int(rr.binomial(nr,errorp));rw=round(hours*rr.uniform(.08,.16),2)
                observed=rr.random()>(.025 if wi==2 else .065)+(.025 if r["data_access_1to5"]<=2 else 0)
            prod.append({**metadata(),"team_id":r["team_id"],"leader_id":r["leader_id"],"unit_id":r["unit_id"],
              "wave_id":wave,"observed_date":date,"period_days":28,
              "report_count":nr if observed else np.nan,"total_hours":hours if observed else np.nan,
              "rework_hours_included":rw if observed else np.nan,"final_error_reports":ne if observed else np.nan,
              "minutes_per_report":hours*60/nr if observed else np.nan,
              "reports_per_hour":nr/hours if observed else np.nan,
              "final_error_rate_percent":ne/nr*100 if observed else np.nan,
              "observed":int(observed),"missing_reason":"" if observed else "monthly_log_not_submitted",
              "job_scope":"월간 실적자료 취합·초안·검토; 동일 정의의 보고 건"})
            if wi>=2:
                unitshock=rng(f"unit_behavior:{r['unit_id']}:{wave}").normal(0,.06)
                treatment=np.array([.13,.18,.11,.10])*(1 if wi==2 else 1.18)*tr
                latent=r["_latent"]+.035*(wi-1)+unitshock+treatment+rr.normal(0,.09,4)
                missprob=(.025 if wi==2 else .065)+(.03 if r["manager_support_1to5"]<=2 else 0)
                raw_post.extend(raw_behavior(i,wave,date,latent,rr.random()<missprob))
    raw=pd.concat([raw_pre_df,pd.DataFrame(raw_post)],ignore_index=True)
    raw=raw.sort_values(["leader_id","observed_date","rater_role","rater_id"]).reset_index(drop=True)
    panel=aggregate_raw(raw).sort_values(["leader_id","observed_date"]).reset_index(drop=True)
    prod=pd.DataFrame(prod)
    save(raw,inp/"03_다면평가.csv");save(panel,inp/"04_행동점수_패널.csv");save(prod,inp/"05_팀업무지표_패널.csv")
    save(roster,inp/"06_사전명부_분석용.csv")
    # Exactly 72/90 responding attendees; selection still varies with pre-course access.
    attids=sorted(attendees)
    weights=np.array([1+.10*(base[i]["data_access_1to5"]-3) for i in attids]);weights/=weights.sum()
    respondent_ids=sorted(rng("reaction_sample").choice(attids,72,replace=False,p=weights))
    comments=[
      "자료를 취합하는 순서를 나누니 시작할 업무가 분명해졌습니다.",
      "원본 수치와 초안을 대조하는 기준이 도움이 되었습니다.",
      "예시는 이해했지만 우리 팀 자료에 적용하려면 접근권한이 필요합니다.",
      "연습은 유용했지만 화면 전환이 빨라 다시 확인할 시간이 부족했습니다.",
      "팀 업무 후보를 비교했지만 다음 달 실험 시간은 아직 정하지 못했습니다.",
      "보고 초안은 빨리 만들 수 있었지만 오류 검토는 더 연습해야겠습니다.",
      "교육을 들었고 제공된 양식을 확인했습니다.",
      "현재 방식과 새 방식을 비교할 자료가 아직 부족합니다.",
      "기초 설명이 짧아 실습의 첫 단계를 따라가기 어려웠습니다.",
      "좋다는 평가는 들었지만 우리 업무에서 효과가 있을지는 모르겠습니다.",
      "관리자와 측정 기준을 합의할 수 있을 것 같아 기대됩니다.",
      "권한과 표준 양식이 해결되지 않아 현업 적용이 걱정됩니다.",
      "시간만 줄이지 않고 오류율도 함께 확인하겠다는 점이 좋았습니다.",
      "과제 도출은 쉬워졌지만 월말 일정 때문에 적용은 어렵습니다.",
      "만족한다고만 답하기는 어렵습니다. 예시는 좋았지만 검토 기준은 더 필요합니다.",
      ""]
    reaction=[]
    ritems=["relevance_1to5","practice_1to5","clarity_1to5","pace_1to5","transfer_plan_1to5"]
    for j,i in enumerate(respondent_ids):
        rr=rng(f"reaction:{i}");common=rr.normal(0,.65)
        row={**metadata(),"response_id":f"AX_S{j+1:03d}","leader_id":base[i]["leader_id"],
          "team_id":base[i]["team_id"],"unit_id":base[i]["unit_id"],"submitted_date":"2027-08-08"}
        for k,key in enumerate(ritems):
            val=int(np.clip(np.rint([3.9,3.65,3.65,3.3,3.6][k]+common+rr.normal(0,.75)),1,5))
            row[key]=np.nan if (key=="pace_1to5" and j%17==0) or (key=="transfer_plan_1to5" and j%19==0) else val
        row["comment"]=comments[j%len(comments)]
        reaction.append(row)
    reaction=pd.DataFrame(reaction);save(reaction,inp/"02_교육후_설문.csv")
    # Record generation, not a retrospective goodness-of-result decision.
    allfiles=[*sorted(pre.glob("*.csv")),*sorted(inp.glob("*.csv"))]
    hashes={str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest() for p in allfiles}
    summary={"schema_version":1,"is_synthetic":True,"course_id":COURSE,"scenario_id":SCENARIO,
       "seed":SEED,"seed_attempts":1,"seed_selection":"fixed before inspecting outcomes; no reroll to obtain effect size or significance",
       "rng":"NumPy default_rng; SHA256-derived independent named streams",
       "source_data":"new independent simulation; no old numeric input, matching or outcome reused",
       "baseline":"2027-07-27","waves":dict(WAVES),"n_leaders":240,"n_teams":240,"n_units":24,
       "n_needs":len(needs),"n_invited":len(invited),"n_attended":len(attendees),"n_reaction":len(reaction),
       "n_multirater_planned_forms":len(raw),"n_behavior_panel_rows":len(panel),"n_productivity_panel_rows":len(prod),
       "representative_team":{"team_id":"AX_T001","wave_id":"PRE2","reports":20,"hours":44,"errors":4,"minutes_per_report":132,"rework_hours_included":6,
         "condition":"predeclared teaching vignette; later outcomes are generated, not fixed to a target"},
       "needs_candidate_counts":{str(k):int(v) for k,v in needs.candidate_id.value_counts().items()},
       "needs_mean_importance":float(needs.importance_1to5.mean()),"needs_mean_current_skill":float(needs.current_skill_1to5.mean()),
       "needs_barriers":{str(k):int(v) for k,v in needs.main_barrier.value_counts().items()},
       "ps_rule_predeclared":"PRE2 covariates only; logistic MLE; common support; caliper 0.2 pooled logit SD; descending treated logit; exact unit; 1:1 no replacement; no outcome-based rematching",
       "primary_outcomes_predeclared":["external behavior score PRE2→FOLLOWUP","team minutes per report PRE2→FOLLOWUP"],
       "secondary_outcomes_predeclared":["POST1 endpoints","final error rate percent","throughput reports per hour"],
       "missingness":"blank is unobserved, never zero; whole-wave and rater nonresponse; outcome complete-case comparisons report attrition",
       "generating_parameters_are_not_estimates":True,
       "software":{"python":platform.python_version(),"numpy":np.__version__,"pandas":pd.__version__},
       "generator_sha256":hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),"files_sha256":hashes}
    (ev/"09_생성기록.json").write_text(json.dumps(summary,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in summary.items() if k not in ["files_sha256"]},ensure_ascii=False,indent=2))
if __name__=="__main__":main()
