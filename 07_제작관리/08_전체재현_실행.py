#!/usr/bin/env python3
"""Rebuild and verify the numbered single-course teaching package (no downloads)."""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check-only', action='store_true', help='Verify delivered files without regenerating outputs')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    rscript, node = shutil.which('Rscript'), shutil.which('node')
    missing = [name for name, found in [('Rscript', rscript), ('node', node)] if not found]
    if missing:
        parser.error('실행 경로에서 찾을 수 없음: ' + ', '.join(missing) + '. 환경 안내의 개별 명령 또는 제공 결과 파일을 사용하세요. 자동 설치하지 않습니다.')
    steps = []
    if not args.check_only:
        steps.append([sys.executable, '07_제작관리/04_전체데이터_생성.py'])
    steps.append([sys.executable, '07_제작관리/05_데이터_검증.py', *([] if args.check_only else ['--reproduce'])])
    if not args.check_only:
        steps.append([rscript, '05_평가/03_PSM_DID_분석.R'])
    steps.append([rscript, '07_제작관리/06_분석_검증.R'])
    if not args.check_only:
        steps.append([sys.executable, '07_제작관리/07_결과요약_생성.py'])
    steps += [[node, '03_개발/07_기능검증.mjs'], [sys.executable, '07_제작관리/11_강의구성_검증.py']]
    for i, command in enumerate(steps, 1):
        print(f'[{i}/{len(steps)}] ' + ' '.join(str(x) for x in command), flush=True)
        subprocess.run(command, cwd=root, check=True)
    print('PASS: 단일 과정의 데이터·분석·화면 로직·강의 경로 검증 완료. 현장 장비 및 실제 강의 리허설은 별도입니다.')


if __name__ == '__main__':
    main()
