#!/usr/bin/env python3
"""이전 분리 배포 도구의 전환 안내. 원본 HRDLecture를 Clone한다.

PowerShell: py -3.11 "07_제작관리/14_학습배포본_준비.py"
원본 저장소 공개 지시에 따라 별도 저장소용 배포본 생성은 사용하지 않는다.
이 안내는 파일·Git·네트워크·공개 상태를 변경하지 않는다.
"""
from __future__ import annotations

import argparse


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.parse_args()
    print("학습 자료 정본: https://github.com/01chungee10/HRDLecture")
    print("처음 시작: 00_강의안내/07_Windows_환경설정.md")
    print("Pages 빌드: py -3.11 07_제작관리/12_Pages_빌드.py")
    print("공개 준비 상태: 07_제작관리/15_Pages_게시준비.md")
    print("별도 배포본 생성·저장소 생성·공개 변경은 수행하지 않았습니다.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
