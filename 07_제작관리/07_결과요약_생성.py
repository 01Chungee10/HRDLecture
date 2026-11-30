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
        '**전량 가상자료이며 실제 교원그룹 교육성과가 아니다. 실제 참석 선택을 분석하므로 초대효과·전체 리더 평균효과를 뜻하지 않는다.**', '',
        '## 1. 같은 과정의 대상과 운영 결과', '',
        '| 구분 | 명 | 판정 |', '|---|---:|---|',
        '| 전체 리더 | 240 | 같은 과정의 대상 모집단 |',
        '| 실제 참석 | 90 | 누적 출석시간>0; 수료74+일부 참석 미수료16 |',
        '| 실제 불참 | 150 | 누적0시간; 초대 후 불참6+이번 과정 미선정144 |',
        '| 초대 | 96 | 초대여부는 참석여부와 별도 |', '',
        '전체 리더 참석률 90/240=37.5%, 초대자 참석률 90/96=93.75%, 참석자 수료율 74/90=82.22%다. 분모가 다른 비율을 같은 지표로 비교하지 않는다.', '',
        f"다면평가 기회 {len(forms):,}건 중 제출 {response['submitted']:,}, 폼 미응답 {response['no_response']:,}, 리더 추적 불가 {response['leader_unavailable']:,}건이다. 제출폼도 문항·역할별 요건에 따라 리더 점수 산출에 쓰이지 않을 수 있다.", '',
        f"주관식 {len(comments):,}건은 템플릿을 조합한 가상 의견이다. [코딩예시](11_주관식_코딩예시.csv)는 목적에 따라 고른 8건이며 전수 코딩·주제 빈도·감성모형 성능검증 결과가 아니다.", '',
        '## 2. 매칭과 최종 분석대상', '',
        f"참석자90명 중 {m['n_matched_pairs']}명을 같은 운영단위의 불참자와 1:1 매칭했다. 참석자 {m['n_unmatched_attendee']}명은 제외됐다: 공통지지 밖 {m['n_attendee_outside_global_support']}명, 단위·caliper 안 상대 없음 {m['n_attendee_no_feasible_counterpart']}명, 선행 매칭에 따른 상대 소진 {m['n_attendee_counterpart_already_used']}명.", '',
        f"고정 {m['n_matched_pairs']}쌍 중 PRE3·POST2 양군 점수가 모두 있는 **{primary['n_complete_pairs']}쌍({primary['n_leaders_analyzed']}명), {primary['n_unit_clusters']}개 운영단위**가 주 분석에 남는다. 결측으로 {primary['n_excluded_pairs']}쌍이 제외되며 재매칭하지 않는다. 최종 표본은 참석자90명 중에서도 일부다.", '',
        '## 3. 균형 진단', '',
        f"연속형 사전변수7개 가운데 매칭 직후 |SMD|>.10인 항목 {matched_flags}개, 주 분석 완전관측 표본에서는 {complete_flags}개다. .10은 점검 기준이며 타당성 보증선이 아니다.", '',
        '| 변수 | 원본 SMD | 매칭 직후 SMD | 주 분석 표본 SMD |', '|---|---:|---:|---:|']
    for b in comparison:
        lines.append(f"| {b['variable']} | {fmt(b['smd_original'],3)} | {fmt(b['smd_matched_fixed'],3)} | {fmt(b['smd_primary_complete'],3)} |")
    lines += ['', '분모는 원본 참석·불참 집단의 자유도 가중 pooled SD로 고정했다. 동일 운영단위 매칭으로 사업·운영단위 구성이 같아져도 연속 특성은 같아지지 않는다.', '',
              '## 4. 변화 차이와 진단', '', '| 비교 | 완전쌍 | 운영단위 | DID(점) | 조건부95% 구간 |', '|---|---:|---:|---:|---|']
    for r in results:
        lines.append(f"| {labels[r['comparison_id']]} | {r['n_complete_pairs']} | {r['n_unit_clusters']} | {fmt(r['did_points'])} | {fmt(r['ci95_low'])} ~ {fmt(r['ci95_high'])} |")
    statement = f"가상자료에서 {m['n_matched_pairs']}쌍을 매칭하고, 양군의 교육 전·후 점수가 있는 {primary['n_complete_pairs']}쌍을 비교했다. 참석자 변화 {fmt(primary['mean_change_attendee'])}점에서 불참자 변화 {fmt(primary['mean_change_nonattendee'])}점을 뺀 변화 차이는 {fmt(primary['did_points'])}점이다. 매칭 후 특성 불균형과 표본 감소가 남아 전체 리더에 대한 교육의 인과효과로 확정하지 않는다."
    lines += ['', statement, '',
        '구간은 운영단위 CR1 군집표준오차와 t(G−1)에 의한 근사치다. 고정 매칭·완전관측 표본에 조건부이며 추정 PS와 매칭 선택의 불확실성을 모두 반영하지 않는다. 실제 참석 선택에는 미측정 차이가 남을 수 있다. 소수 군집, 평행추세, 차별적 결측, 평가자 변화, 다른 교육·현업 사건과 전파 가능성을 함께 검토한다.', '',
        '사전 두 비교는 각각의 완전관측 쌍을 쓰므로 같은 표본의 추세 그래프와 동일하지 않다. 사전 차이가 유의하지 않다는 사실만으로 평행추세를 입증하지 않는다. 동일 평가자 민감도와 전체 평가자 비교는 같은 리더쌍을 써서 표본 제한과 평가자 구성의 영향을 구별한다.', '',
        '## 5. 보고와 재현', '',
        '> ' + statement, '',
        '같은 관측 점수와 seed를 보존한 채 사용자 요청에 따라 주 집단을 실제 참석으로 정의했다. 분석 결과를 보고 모형·caliper·seed를 바꾸지 않았다. 이전 버전의 초대/후속 구분과 수치는 Git 이력에 남아 있으며 현재 보고에는 사용하지 않는다.', '',
        '[평가 명세](../01_평가설계_명세.md) · [한 장 예시답안](12_한장결과보고_예시답안.md) · [기술통계](10_참석불참_기술통계.csv)', '',
        '```powershell', 'py -3.11 07_제작관리/08_전체재현_실행.py', '```', '']
    (out / '00_결과요약.md').write_text('\n'.join(lines), encoding='utf-8')
    report = ['# 한 장 결과보고 — 예시답안', '', '상태: 교육용 가상 사례 / 숫자는 재현 결과 / 실제 교원그룹의 교육효과 보고 아님.', '',
        '## 1. 보고 질문', '', '같은 리더 AI 과정에 실제 참석한 리더와 불참한 리더의 다면평가 변화가 어떻게 다른가?', '',
        '## 2. 운영 결과', '', '대상240명 → 초대96명 → 실제 참석90명(수료74·일부참석16). 불참150명은 초대후불참6명과 미초대144명이다. 전체 참석률37.5%, 초대자 참석률93.75%, 참석자 수료율82.22%. 수료는 출결 기준이며 학습성취와 별개다.', '',
        '## 3. 비교 결과', '', statement, '',
        f"주 비교의 조건부95% 구간은 {fmt(primary['ci95_low'])}~{fmt(primary['ci95_high'])}점이다. |SMD|>.10인 사전변수는 매칭 직후 {matched_flags}/7개, 주 분석 표본 {complete_flags}/7개다. 통계적 구간과 가정·표본 범위를 함께 보고한다.", '',
        '## 4. 주관식 근거와 반례', '',
        f"{examples[0]['comment_id']} / {examples[0]['form_id']} / {examples[0]['wave_id']}: 불참 리더 {examples[0]['leader_id']}의 부하평가에 ‘{examples[0]['evidence_excerpt']}’라는 지원 요구가 있다. 이는 업무 지원 요구이며 교육 참석자의 수강 피드백이나 효과 증거로 해석하지 않는다. {examples[5]['comment_id']} / {examples[5]['form_id']} / {examples[5]['wave_id']}: 참석 리더 {examples[5]['leader_id']}의 부하평가에는 ‘{examples[5]['evidence_excerpt']}’라는 관찰 한계가 있다. 선정된 8건은 모두 EDU 맥락이며 참석 리더 관련 3건·불참 리더 관련 5건이다. 대표 표본이나 전수 빈도가 아니므로 전체 리더의 의견 비율이나 교육 효과로 확대하지 않는다.", '',
        '## 5. 다음 운영 제안', '',
        '1. 교육 전 비교대상과 추적응답 계획을 확보하고, 가능한 범위에서 일정·선정방식을 사전에 설계한다.',
        '2. 차시별 불참·부분참석 원인을 점검하고, 자료입력·검토책임·코칭 후속질문의 지원 예시를 보완한다.',
        '3. 동일 평가자 유지와 관찰기회를 확보하고, 결측·공변량 균형·사전 변화가 충분한지 먼저 점검한다.', '',
        '## 6. 근거 파일', '',
        '[전체 참석현황](../../04_운영/01_전체리더_참석현황.csv), [매칭쌍](01_매칭쌍.csv), [DID](05_DID결과.csv), [최종 표본 균형](09_최종표본균형.csv), [주관식 예시](11_주관식_코딩예시.csv).', '',
        '이 문서의 보고 문장을 복사한 뒤 자기 판단 근거를 추가한다. 수치에 맞춰 효과를 과장하는 문장으로 바꾸지 않는다.', '']
    (out / '12_한장결과보고_예시답안.md').write_text('\n'.join(report), encoding='utf-8')
    print(json.dumps({'verified_primary_pairs': len(used), 'did_points': float(primary['did_points']), 'matched_smd_flags': matched_flags,
                      'complete_sample_smd_flags': complete_flags, 'comment_examples': len(examples)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
