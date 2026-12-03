#!/usr/bin/env python3
"""Summarize observed CSVs and R output. Never read instructor potential outcomes."""
import csv
import json
import math
import statistics as st
import sys
from collections import Counter
from pathlib import Path


def read(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def write(path, rows):
    with path.open('w', encoding='utf-8-sig', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]), lineterminator='\n')
        writer.writeheader(); writer.writerows(rows)


def fmt(x, digits=2):
    return f'{float(x):.{digits}f}' if x not in ('', None) else '산출 불가'


def main():
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
    out = root / '05_평가/06_분석결과'
    leaders = {r['leader_id']: r for r in read(root / '04_운영/01_전체리더_참석현황.csv')}
    observed = read(root / '05_평가/05_원자료/02_리더시점_패널.csv')
    forms = read(root / '05_평가/05_원자료/00_다면평가_원자료.csv')
    comments = read(root / '05_평가/05_원자료/01_주관식의견.csv')
    results = read(out / '05_DID결과.csv')
    primary = next(x for x in results if x['comparison_id'] == 'primary_post2')
    meta = {k: primary[k] for k in ('course_id', 'scenario_id', 'is_synthetic')}
    pairs = read(out / '01_매칭쌍.csv')
    panel = read(out / '04_매칭후패널.csv')
    retained = {x['pair_id'] for x in panel if x['primary_post2_complete_pair'].upper() == 'TRUE'}
    used = [x for x in pairs if x['pair_id'] in retained]
    balance = [x for x in read(out / '03_공변량균형.csv') if x['variable_type'] == 'continuous']
    comparison = []
    for b in balance:
        field = b['variable']
        mt = st.mean(float(leaders[x['attendee_leader_id']][field]) for x in used) if used else None
        mc = st.mean(float(leaders[x['nonattendee_leader_id']][field]) for x in used) if used else None
        denom = float(b['original_pooled_sd_fixed'])
        smd = (mt - mc) / denom if used else None
        comparison.append({**meta, 'variable': field, 'original_pooled_sd_fixed': denom,
            'smd_original': float(b['smd_before']), 'smd_matched_fixed': float(b['smd_after']),
            'n_primary_complete_pairs': len(used), 'mean_attendee_primary': mt,
            'mean_nonattendee_primary': mc, 'smd_primary_complete': smd,
            'abs_smd_primary_gt_0_10': int(abs(smd) > .10) if smd is not None else ''})
    write(out / '09_최종표본균형.csv', comparison)
    key = {(x['leader_id'], x['wave_id']): x for x in panel}
    deltas = []
    for pair in used:
        t, c = pair['attendee_leader_id'], pair['nonattendee_leader_id']
        deltas.append((float(key[t, 'POST2']['score_external_100']) - float(key[t, 'PRE3']['score_external_100'])) -
                      (float(key[c, 'POST2']['score_external_100']) - float(key[c, 'PRE3']['score_external_100'])))
    if deltas:
        assert math.isclose(st.mean(deltas), float(primary['did_points']), abs_tol=1e-7)
    counts = {'전체': len(leaders), '초대': sum(r['invited_to_course'] == '1' for r in leaders.values()),
              '참석': sum(r['attended'] == '1' for r in leaders.values()), '불참': sum(r['attended'] == '0' for r in leaders.values()),
              '수료': sum(r['completed'] == '1' for r in leaders.values()),
              '부분참석': sum(r['completion_status'] == 'not_completed' for r in leaders.values()),
              '초대후불참': sum(r['invited_to_course'] == '1' and r['attended'] == '0' for r in leaders.values()),
              '미초대': sum(r['invited_to_course'] == '0' for r in leaders.values())}
    assert counts == {'전체': 240, '초대': 96, '참석': 90, '불참': 150, '수료': 74, '부분참석': 16, '초대후불참': 6, '미초대': 144}
    stats = []
    def stat(pop, metric, num, den, value, unit, note, wave=''):
        stats.append({**meta, 'population': pop, 'wave_id': wave, 'metric': metric, 'numerator': num,
                      'denominator': den, 'value': value, 'unit': unit, 'notes': note})
    for label, n in counts.items():
        stat('전체리더', label + '_인원', n, 240, n, '명', '단일 과정; 서로 겹치는 행이므로 행들을 합산하지 않음')
    for pop, num, den in [('전체리더_참석률', 90, 240), ('초대자_참석률', 90, 96),
                          ('참석자_수료율', 74, 90), ('초대자_수료율', 74, 96)]:
        stat(pop, '비율', num, den, round(100 * num / den, 6), '%', '분모를 명시한 운영지표; 교육효과 아님')
    prefields = ['pre_ai_score', 'leader_tenure_years', 'team_size', 'digital_readiness', 'prior_ai_hours', 'manager_support', 'workload_index']
    for group, value in [('참석', '1'), ('불참', '0')]:
        rows = [r for r in leaders.values() if r['attended'] == value]
        for field in prefields:
            vals = [float(r[field]) for r in rows]
            stat(group, field + '_mean', '', len(vals), round(st.mean(vals), 6), '원변수 단위', '교육 전 공변량; 실제 참석으로 사후 집단 구분')
            stat(group, field + '_sd', '', len(vals), round(st.stdev(vals), 6), '원변수 단위', '표본 SD(n-1)')
        for wave in ['PRE1', 'PRE2', 'PRE3', 'POST1', 'POST2']:
            rows = [r for r in observed if r['attended'] == value and r['wave_id'] == wave]
            vals = [float(r['score_external_100']) for r in rows if r['score_external_100'] != '']
            stat(group, 'external_score_valid_n', len(vals), len(rows), len(vals), '명', '역할별 유효응답 요건 충족; 결측은0점이 아님', wave)
            stat(group, 'external_score_mean', '', len(vals), round(st.mean(vals), 6), '점/100', '시점별 관측평균; 구성 변화 가능, 개인 변화·인과효과로 해석 금지', wave)
            stat(group, 'external_score_sd', '', len(vals), round(st.stdev(vals), 6), '점/100', '유효 관측자의 표본 SD', wave)
    write(out / '10_참석불참_기술통계.csv', stats)
    examples = []
    criteria = [
        ('AI에 입력해도 되는 자료', '책임있는AI', '자료 입력 예시 필요', '허용자료 예시와 확인 경로를 안내한다'),
        ('후속 질문', '코칭', '후속 코칭 지원', '코칭 질문과 후속 점검일을 함께 제공한다'),
        ('최종 확인', '협업', '검토 책임 명확화', '최종 검토 담당자와 승인 기준을 정한다'),
        ('담당자와 완료 기준', '협업', '구체적 행동 관찰', '해당 관찰을 포함하되 전체 빈도나 효과로 일반화하지 않는다'),
        ('팀원 의견을 듣는 시간', '코칭', '효율과 참여의 혼합 의견', '자료 정리 속도와 의견 수렴을 별개로 살핀다'),
        ('판단하기 어렵', '관찰부족', '변화 판단 유보', '부정평가나 무효과로 코딩하지 않고 관찰기회를 확인한다'),
        ('짧은 업무 예시', '현업적용', '업무부담 속 적용 지원', '사업별 10분 적용 예시를 제안한다'),
        ('수정한 이유까지', '검토피드백', '검토 근거 공유', '변경 이유를 기록하는 짧은 양식을 제안한다')]
    selected = set()
    for needle, theme, code, action in criteria:
        row = next(r for r in comments if r['wave_id'].startswith('POST') and r['rater_role'] != 'self' and needle in r['comment_text'] and r['comment_id'] not in selected)
        selected.add(row['comment_id'])
        examples.append({**meta, 'comment_id': row['comment_id'], 'form_id': row['form_id'], 'leader_id': row['leader_id'],
            'attended': leaders[row['leader_id']]['attended'], 'wave_id': row['wave_id'], 'rater_role': row['rater_role'],
            'source_text': row['comment_text'], 'evidence_excerpt': needle, 'theme': theme, 'illustrative_code': code,
            'possible_hrd_action': action, 'coding_scope': '8 selected teaching examples; NOT full-corpus coding or frequencies',
            'review_status': 'illustrative_keyword_selection_requires_human_review'})
    write(out / '11_주관식_코딩예시.csv', examples)
    m = next(r for r in read(out / '08_매칭요약.csv') if r['scope'] == 'global')
    matched_flags = sum(abs(float(b['smd_after'])) > .10 for b in balance)
    complete_flags = sum(x['abs_smd_primary_gt_0_10'] == 1 for x in comparison)
    response = Counter(r['response_status'] for r in forms)
    labels = {'primary_post2': '주 분석 PRE3→POST2', 'secondary_post1': '보조 PRE3→POST1',
              'placebo_pre1_pre2': '사전 PRE1→PRE2', 'placebo_pre2_pre3': '사전 PRE2→PRE3',
              'sensitivity_stable_post2': '동일 평가자·공통 리더 표본', 'sensitivity_all_same_sample_post2': '전체 평가자·같은 공통 리더 표본'}
    lines = ['# 단일 과정 참석·불참 PSM-DID 결과', '',
        f"가상 과정 `{meta['course_id']}` / 시나리오 `{meta['scenario_id']}` / seed 20261130. 생성 기준일 2026-11-30.", '',
        '**가상 과정의 비무작위 참석 비교 · 해석 범위: 최종 비교 표본**', '',
        '## 1. 같은 과정의 대상과 운영 결과', '',
        '| 구분 | 명 | 판정 |', '|---|---:|---|',
        '| 전체 리더 | 240 | 같은 과정의 대상 모집단 |',
        '| 실제 참석 | 90 | 누적 출석시간>0; 수료74+일부 참석 미수료16 |',
        '| 실제 불참 | 150 | 누적0시간; 초대 후 불참6+이번 과정 미선정144 |',
        '| 초대 | 96 | 초대여부는 참석여부와 별도 |', '',
        '- 운영 지표: 전체 참석률 90/240=37.5%, 초대자 참석률 90/96=93.75%, 참석자 수료율 74/90=82.22%', '',
        f"- 다면평가: 총 {len(forms):,}건 중 제출 {response['submitted']:,}, 폼 미응답 {response['no_response']:,}, 리더 추적 불가 {response['leader_unavailable']:,}건. 리더 점수 산출 시 문항·역할별 유효 요건 적용", '',
        f"- 주관식: 템플릿 조합 가상 의견 {len(comments):,}건, 원문 해석 연습용 [코딩예시](11_주관식_코딩예시.csv) 8건", '',
        '## 2. 매칭과 최종 분석대상', '',
        f"- 매칭: 참석자 90명 중 {m['n_matched_pairs']}명과 동일 운영단위 불참자의 1:1 매칭. 참석자 {m['n_unmatched_attendee']}명 제외(공통지지 밖 {m['n_attendee_outside_global_support']}명, 단위·caliper 안 상대 없음 {m['n_attendee_no_feasible_counterpart']}명, 선행 매칭에 따른 상대 소진 {m['n_attendee_counterpart_already_used']}명)", '',
        f"- 최종 표본: 고정 {m['n_matched_pairs']}쌍 중 PRE3·POST2 양군 점수 완전관측 **{primary['n_complete_pairs']}쌍({primary['n_leaders_analyzed']}명), {primary['n_unit_clusters']}개 운영단위**. 결측 {primary['n_excluded_pairs']}쌍 제외, 고정 매칭 유지", '',
        '## 3. 균형 진단', '',
        f"- 균형 진단: 연속형 사전변수 7개 중 |SMD|>0.10 항목 매칭 직후 {matched_flags}개, 주 분석 완전관측 표본 {complete_flags}개", '',
        '| 변수 | 원본 SMD | 매칭 직후 SMD | 주 분석 표본 SMD |', '|---|---:|---:|---:|']
    for b in comparison:
        lines.append(f"| {b['variable']} | {fmt(b['smd_original'],3)} | {fmt(b['smd_matched_fixed'],3)} | {fmt(b['smd_primary_complete'],3)} |")
    lines += ['', '- SMD 산출: 원본 참석·불참 집단의 자유도 가중 pooled SD 고정, 운영단위·연속 특성별 균형 점검', '',
              '## 4. 변화 차이와 진단', '', '| 비교 | 완전쌍 | 운영단위 | DID(점) | 조건부95% 구간 |', '|---|---:|---:|---:|---|']
    for r in results:
        lines.append(f"| {labels[r['comparison_id']]} | {r['n_complete_pairs']} | {r['n_unit_clusters']} | {fmt(r['did_points'])} | {fmt(r['ci95_low'])} ~ {fmt(r['ci95_high'])} |")
    statement = f"- 비교 표본: 고정 매칭 {m['n_matched_pairs']}쌍 중 사전·사후 완전관측 {primary['n_complete_pairs']}쌍\n- 변화 차이: 참석자 {fmt(primary['mean_change_attendee'])}점, 불참자 {fmt(primary['mean_change_nonattendee'])}점, DID {fmt(primary['did_points'])}점\n- 해석 범위: 최종 비교 표본, 잔여 불균형·표본 감소·선택편향 고려"
    lines += ['', statement, '',
        '- 추론 조건: 운영단위 CR1 군집표준오차 및 t(G−1) 근사, 고정 매칭·완전관측 표본에 조건부인 구간', '', '- 추가 검토: PS 추정·매칭 선택 불확실성, 미측정 선택 요인, 소수 군집, 평행추세, 차별적 결측, 평가자 변화, 동시 교육·현업 사건 및 전파 가능성', '',
        '- 사전 경로: 비교별 완전관측 쌍 활용, 평행추세 진단', '', '- 민감도: 동일 리더쌍 기준 평가자 제한 및 구성 변화의 영향 구분', '',
        '## 5. 보고와 재현', '',
        statement, '',
        '- 재현 기준: 분석 규칙·seed 유지, 해당 과정 참석 여부 기준 집단 정의', '',
        '[평가 명세](../01_평가설계_명세.md) · [한 장 예시답안](12_한장결과보고_예시답안.md) · [기술통계](10_참석불참_기술통계.csv)', '',
        '```powershell', 'py -3.11 07_제작관리/08_전체재현_실행.py', '```', '']
    (out / '00_결과요약.md').write_text('\n'.join(lines), encoding='utf-8')
    report = ['# 한 장 결과보고 — 예시답안', '', '자료: 교육용 가상 사례. 수치: 제공 코드의 재현 결과.', '',
        '## 1. 분석 목적', '', '- 동일 리더 AI 과정 참석·불참 집단의 다면평가 변화 차이 비교', '',
        '## 2. 운영 결과', '', '- 대상 240명 → 초대 96명 → 실제 참석 90명(수료 74명·일부참석 16명)', '- 불참 150명: 초대 후 불참 6명·미초대 144명', '- 전체 참석률 37.5%, 초대자 참석률 93.75%, 참석자 수료율 82.22%(출결 기준)', '',
        '## 3. 비교 결과', '', statement, '',
        f"- 주 비교의 조건부 95% 구간: {fmt(primary['ci95_low'])}~{fmt(primary['ci95_high'])}점. |SMD|>0.10 사전변수: 매칭 직후 {matched_flags}/7개, 주 분석 표본 {complete_flags}/7개. 통계적 구간·가정·표본 범위 고려", '',
        '## 4. 주관식 근거와 반례', '',
        f"- {examples[0]['comment_id']} / {examples[0]['form_id']} / {examples[0]['wave_id']}: 불참 리더 {examples[0]['leader_id']} 부하평가 ‘{examples[0]['evidence_excerpt']}’ — 현업 자료 접근 지원 요구\n- {examples[5]['comment_id']} / {examples[5]['form_id']} / {examples[5]['wave_id']}: 참석 리더 {examples[5]['leader_id']} 부하평가 ‘{examples[5]['evidence_excerpt']}’ — 관찰 한계\n- 선정 사례 8건: EDU 맥락, 참석 리더 3건·불참 리더 5건. 전체 의견 빈도 산출 시 전량 코딩 필요", '',
        '## 5. 다음 운영 제안', '',
        '- 교육 전 비교대상·추적응답 계획 확보 및 일정·선정방식 사전 설계',
        '- 차시별 불참·부분참석 원인 점검, 자료입력·검토책임·코칭 후속질문 지원 예시 보완',
        '- 동일 평가자·관찰기회 확보, 결측·공변량 균형·사전 경로 점검', '',
        '## 6. 근거 파일', '',
        '[전체 참석현황](../../04_운영/01_전체리더_참석현황.csv), [매칭쌍](01_매칭쌍.csv), [DID](05_DID결과.csv), [최종 표본 균형](09_최종표본균형.csv), [주관식 예시](11_주관식_코딩예시.csv).', '',
        '- 검토 기준: 원자료·표본·해석 조건과 담당자 판단의 연계', '']
    (out / '12_한장결과보고_예시답안.md').write_text('\n'.join(report), encoding='utf-8')
    print(json.dumps({'verified_primary_pairs': len(used), 'did_points': float(primary['did_points']), 'matched_smd_flags': matched_flags,
                      'complete_sample_smd_flags': complete_flags, 'comment_examples': len(examples)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
