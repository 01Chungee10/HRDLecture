#!/usr/bin/env python3
"""Independent invariants and attachment-bundle reproduction for the new AX case.
Does not change canonical data, prior extension cases, or fixed seeds.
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
import argparse, ast, hashlib, json, shutil, subprocess, sys, tempfile
import numpy as np
import pandas as pd

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    ap=argparse.ArgumentParser();ap.add_argument("--attachments",action="store_true")
    ap.add_argument("--regenerate",action="store_true")
    a=ap.parse_args()
    here=Path(__file__).resolve().parent;root=here.parents[1]
    pre=root/"12_시연/02_교육요구분석/02_준비자료";inp=here/"02_준비자료";out=here/"04_완성자료"
    gen=json.loads((here/"09_생성기록.json").read_text());summary=json.loads((out/"01_평가요약.json").read_text())
    checks=[]
    def good(name,detail):checks.append({"check":name,"passed":True,"detail":detail})
    for rel,expected in gen["files_sha256"].items():
        assert sha(root/rel)==expected,rel
    good("generation_input_hashes",len(gen["files_sha256"]))
    roster=_hrd_read_csv(pre/"01_팀장과팀_사전명부.csv");task=_hrd_read_csv(pre/"05_팀업무_사전기록.csv")
    need=_hrd_read_csv(pre/"03_교육요구조사.csv")
    assert roster.leader_id.nunique()==roster.team_id.nunique()==240 and roster.unit_id.nunique()==24
    assert roster.groupby("unit_id").size().eq(10).all()
    assert need.leader_id.nunique()==120 and set(need.leader_id)<=set(roster.leader_id)
    assert need.groupby("unit_id").size().eq(5).all()
    assert sha(pre/"01_팀장과팀_사전명부.csv")==sha(inp/"06_사전명부_분석용.csv")
    good("population_and_pre_roster_copy","240 unique leaders/teams; 24 units; 120 unique pre respondents; byte-identical analysis copy")
    forbidden={"attended","invited","completed","submitted_date","score_external_100","minutes_per_report","FOLLOWUP","POST1"}
    for path in pre.glob("*.csv"):
        d=_hrd_read_csv(path)
        assert not (set(d.columns)&forbidden),(path.name,set(d.columns)&forbidden)
        for col in ["observed_date","baseline_date","request_date"]:
            if col in d:assert pd.to_datetime(d[col]).max()<=pd.Timestamp("2027-07-27")
        if "wave_id" in d:assert set(d.wave_id)<={"PRE1","PRE2"}
    good("pre_data_temporal_boundary","no future outcome/attendance columns; evidence dates <= baseline")
    v=task[(task.team_id=="AX_T001")&(task.wave_id=="PRE2")]
    assert len(v)==3 and v.task_hours_monthly.sum()==44 and v.report_count.nunique()==1 and v.report_count.iloc[0]==20
    assert v.final_error_reports.eq(4).all() and v.rework_hours_included.sum()==6
    assert v.set_index("candidate_id").task_hours_monthly.to_dict()=={"C1":24.0,"C2":12.0,"C3":8.0}
    good("predeclared_representative_vignette","44h/20 reports/4 final errors; 6 rework hours already included")
    att=_hrd_read_csv(inp/"01_교육참여.csv");reaction=_hrd_read_csv(inp/"02_교육후_설문.csv")
    assert att.invited.sum()==96 and att.attended.sum()==90 and att.completed.sum()==76
    assert (att.attended<=att.invited).all() and (att.completed<=att.attended).all()
    assert reaction.leader_id.is_unique and len(reaction)==72 and set(reaction.leader_id)<=set(att.loc[att.attended==1,"leader_id"])
    good("participation_response_denominators","96 invited; 90 attended; 76 completed; 72 reactions; 18 whole-survey nonresponses")
    prod=_hrd_read_csv(inp/"05_팀업무지표_패널.csv")
    assert not prod.duplicated(["team_id","wave_id"]).any()
    observed=prod[prod.observed==1]
    assert observed.report_count.gt(0).all() and observed.final_error_reports.between(0,observed.report_count).all()
    assert observed.rework_hours_included.le(observed.total_hours).all()
    np.testing.assert_allclose(observed.minutes_per_report,observed.total_hours*60/observed.report_count,atol=1e-7)
    np.testing.assert_allclose(observed.final_error_rate_percent,observed.final_error_reports/observed.report_count*100,atol=1e-7)
    assert prod.loc[prod.observed==0,["report_count","total_hours","final_error_reports","minutes_per_report"]].isna().all().all()
    for (tid,wave),g in task.groupby(["team_id","wave_id"]):
        pr=prod[(prod.team_id==tid)&(prod.wave_id==wave)].iloc[0]
        assert abs(g.task_hours_monthly.sum()-pr.total_hours)<1e-7
        assert g.report_count.nunique()==1 and g.report_count.iloc[0]==pr.report_count
    good("productivity_units_and_missingness","ratios recomputed from numerators; PRE tasks reconcile with team panel; missing not zero")
    pairs=_hrd_read_csv(out/"06_고정매칭쌍.csv");scores=_hrd_read_csv(out/"05_성향점수와선택상태.csv")
    assert pairs.treated_id.is_unique and pairs.control_id.is_unique
    assert set(pairs.treated_id).isdisjoint(set(pairs.control_id))
    selected=scores.set_index("leader_id")
    assert selected.loc[pairs.treated_id,"attended"].eq(1).all()
    assert selected.loc[pairs.control_id,"attended"].eq(0).all()
    assert selected.loc[list(pairs.treated_id)+list(pairs.control_id),"in_common_support"].eq(1).all()
    assert pairs.logit_distance.le(summary["psm"]["caliper_logit"]+1e-10).all()
    good("matching_constraints","actual attendance, no replacement, common support and fixed caliper")
    for filename,key in [("16_행동_완전관측쌍.csv","behavior"),("17_생산성_완전관측쌍.csv","productivity")]:
        cp=_hrd_read_csv(out/filename)
        direct=(cp.treated_post.mean()-cp.control_post.mean())-(cp.treated_pre.mean()-cp.control_pre.mean())
        assert abs(direct-summary[key]["estimate"])<1e-8
        # A saturated two-group/two-period OLS has the same DID coefficient.
        y=np.r_[cp.control_pre,cp.control_post,cp.treated_pre,cp.treated_post]
        n=len(cp);t=np.repeat([0,0,1,1],n);post=np.repeat([0,1,0,1],n)
        x=np.column_stack([np.ones(4*n),t,post,t*post])
        ols=np.linalg.lstsq(x,y,rcond=None)[0][-1]
        assert abs(ols-direct)<1e-8
    good("independent_DID_OLS_identity","group-mean arithmetic and saturated 2x2 regression agree with paired estimates")
    for row in summary["reaction"]["items"]:
        d=reaction[row["item"]].dropna()
        assert len(d)==row["n_valid"] and abs(d.mean()-row["mean_1to5"])<1e-10
        assert sum(row[f"n_score_{k}"] for k in range(1,6))==row["n_valid"]
    good("reaction_table_denominators","all item counts, observed means and distributions independently recomputed")
    manifest=json.loads((here/"06_확장사례/00_복사검증.json").read_text())
    for row in manifest["files"]:
        if (root/row["source"]).exists(): assert sha(root/row["source"]) == row["sha256"]
        assert sha(root/row["copy"]) == row.get("copy_sha256", row["sha256"])
    good("archived_originals_unchanged",f'{len(manifest["files"])} source and current copy hashes checked separately; no model rerun')
    # Syntax check without importing or running archived heavy models.
    for path in [here/"06_분석실행.py",here/"08_데이터생성.py",here/"10_확장사례_복사.py",
                 here/"12_학습문서_생성.py",here/"06_확장사례/02_지원자800명_기준점분석/09_RDD만_선택재현.py"]:
        ast.parse(path.read_text())
    good("public_script_syntax","new scripts plus optional RDD wrapper parse")
    if a.attachments:
        for mode,names in [("reaction",["01_교육참여.csv","02_교육후_설문.csv"]),
             ("quant",["01_교육참여.csv","03_다면평가.csv","04_행동점수_패널.csv","05_팀업무지표_패널.csv","06_사전명부_분석용.csv"])]:
            with tempfile.TemporaryDirectory(prefix="_검증첨부_",dir=here) as tmp:
                folder=Path(tmp);flat=folder/"flat";flat.mkdir()
                for name in names:shutil.copy2(inp/name,flat/name)
                shutil.copy2(inp/"07_변수와분석기준.md",flat/"07_변수와분석기준.md")
                shutil.copy2(here/"06_분석실행.py",flat/"06_분석실행.py")
                target=folder/"results"
                proc=subprocess.run([sys.executable,str(flat/"06_분석실행.py"),"--mode",mode,
                    "--input-dir",str(flat),"--output-dir",str(target),"--no-plots"],capture_output=True,text=True)
                assert proc.returncode==0,proc.stderr
                actual=json.loads((target/"01_평가요약.json").read_text())
                if mode=="quant":
                    for key in ["behavior","productivity","regression"]:
                        assert abs(actual[key]["estimate"]-summary[key]["estimate"])<1e-10
                    assert actual["psm"]["n_pairs"]==summary["psm"]["n_pairs"]
                else:assert actual["reaction"]["items"]==summary["reaction"]["items"]
            good(f"flat_attachment_{mode}",f'exact {len(names)} CSV bundle + code + dictionary runs from isolated folder; no repository-layout dependency')
    if a.regenerate:
        with tempfile.TemporaryDirectory(prefix="_검증생성_",dir=here) as tmp:
            proc=subprocess.run([sys.executable,str(here/"08_데이터생성.py"),"--repo-root",tmp],capture_output=True,text=True)
            assert proc.returncode==0,proc.stderr
            for rel,expected in gen["files_sha256"].items():assert sha(Path(tmp)/rel)==expected,rel
        good("fixed_seed_reproduction","same one fixed seed; all 12 CSV byte hashes identical; no canonical data overwritten")
    report={"status":"passed","case_id":summary["scenario_id"],"checks":checks,
            "not_an_effect_validity_certificate":True,
            "remaining_issue":"substantial covariate imbalance; inference remains conditional",
            "old_model_runs":0}
    (out/"25_통합검증기록.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,ensure_ascii=False,indent=2))
if __name__=="__main__":main()
