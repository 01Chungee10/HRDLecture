#!/usr/bin/env python3
"""Check navigable numbered lessons and traceable delivered analysis artifacts."""
import csv
import json
import math
import re
import sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]


def read(rel):
    with (ROOT / rel).open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def main():
    # Generated publish/export folders are separate artifacts, not numbered source lessons.
    paths = [p for p in ROOT.rglob('*') if not any(x.startswith('.') or x in ('__pycache__', 'node_modules', '_site', '_learner', 'private') for x in p.relative_to(ROOT).parts)]
    for p in paths:
        if p == ROOT / 'AGENTS.md':  # Codex가 지정 이름으로 읽는 도구 지침이다.
            continue
        assert re.match(r'^\d{2}_.+', p.name), 'Numbered path required: ' + str(p)
    docs = [p for p in paths if p.suffix == '.md']
    checked = 0
    for p in docs:
        text = re.sub(r'```[\s\S]*?```', '', p.read_text(encoding='utf-8'))
        for url in re.findall(r'\[[^\]]+\]\(([^)]+)\)', text):
            if re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:', url) or url.startswith('#'):
                continue
            dest = unquote(url.split('#')[0])
            if not dest:
                continue
            target = (p.parent / dest).resolve()
            assert target.is_relative_to(ROOT.resolve()), 'Link escaped repository: ' + str(p) + ': ' + url
            assert target.exists(), 'Broken lesson link: ' + str(p) + ': ' + url
            checked += 1
    for stage in ['01_요구분석', '02_설계', '03_개발', '04_운영', '05_평가']:
        assert (ROOT / stage / '00_진행안내.md').exists()
    required = ['00_시작하기.md', '00_강의안내/00_전체진행_길잡이.md',
        '01_요구분석/04_요구분석_실습.md', '01_요구분석/05_요구분석_작성양식.md', '01_요구분석/06_요구분석_예시답안.md',
        '02_설계/05_과정설계_실습.md', '02_설계/06_한장기획안_작성양식.md', '02_설계/07_한장기획안_예시답안.md',
        '03_개발/02_기본화면.html', '03_개발/03_기능추가_실습.md', '03_개발/04_완성화면.html',
        '04_운영/07_운영_실습.md', '04_운영/08_운영일지_예시답안.md',
        '05_평가/02_평가_실습.md', '05_평가/04_결과보고_작성양식.md',
        '05_평가/06_분석결과/12_한장결과보고_예시답안.md', '08_실습산출물/00_저장안내.md']
    assert all((ROOT / p).is_file() for p in required)
    course_id = 'SYN_COURSE_AI_LEADER_2026_01'
    master = {r['leader_id']: r for r in read('04_운영/01_전체리더_참석현황.csv')}
    result_dir = ROOT / '05_평가/06_분석결과'
    result_csv = sorted(result_dir.glob('*.csv'))
    assert len(result_csv) == 11, 'Expected eight R outputs, balance, descriptive and coding CSVs'
    for p in result_csv:
        rows = read(p.relative_to(ROOT))
        assert rows and all(r['course_id'] == course_id for r in rows)
        assert all(r['is_synthetic'].lower() in ('true', '1') for r in rows)
    pairs = read('05_평가/06_분석결과/01_매칭쌍.csv')
    assert len({p['attendee_leader_id'] for p in pairs}) == len(pairs)
    assert len({p['nonattendee_leader_id'] for p in pairs}) == len(pairs)
    for p in pairs:
        a, b = master[p['attendee_leader_id']], master[p['nonattendee_leader_id']]
        assert a['attended'] == '1' and b['attended'] == '0' and a['unit_id'] == b['unit_id']
    source = {r['comment_id']: r for r in read('05_평가/05_원자료/01_주관식의견.csv')}
    examples = read('05_평가/06_분석결과/11_주관식_코딩예시.csv')
    assert len(examples) == len({r['comment_id'] for r in examples}) == 8
    for x in examples:
        s = source[x['comment_id']]
        assert x['source_text'] == s['comment_text'] and x['evidence_excerpt'] in s['comment_text']
        assert all(x[k] == s[k] for k in ['form_id', 'leader_id', 'wave_id', 'rater_role'])
        assert x['attended'] == master[x['leader_id']]['attended']
    primary = next(r for r in read('05_평가/06_분석결과/05_DID결과.csv') if r['comparison_id'] == 'primary_post2')
    assert math.isclose(float(primary['did_points']), float(primary['mean_change_attendee']) - float(primary['mean_change_nonattendee']), abs_tol=1e-7)
    for p in read('00_강의안내/04_경로변경_대조표.csv'):
        assert (ROOT / p['new_path']).exists()
        assert not (ROOT / p['old_path']).exists(), 'Legacy duplicate: ' + p['old_path']
    print(json.dumps({'result': 'PASS', 'numbered_paths': len(paths), 'markdown_files': len(docs),
                      'relative_links': checked, 'result_csv_files': len(result_csv), 'comment_examples': len(examples),
                      'matched_pairs': len(pairs), 'primary_complete_pairs': int(primary['n_complete_pairs'])}, ensure_ascii=False))


if __name__ == '__main__':
    main()
