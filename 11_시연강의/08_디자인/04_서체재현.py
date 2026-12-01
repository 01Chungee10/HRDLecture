#!/usr/bin/env python3
"""Noto Sans KR의 확인된 원본·라이선스로 공개 WOFF2를 재현하거나 검증."""
from pathlib import Path
import argparse
import hashlib
import io
import urllib.request

HERE = Path(__file__).resolve().parent
COMMIT = '4efc2774c63917927efe769ca845def6bd6debae'
BASE = f'https://raw.githubusercontent.com/google/fonts/{COMMIT}/ofl/notosanskr/'
TTF_HASH = '194018e6b2b293a7964f037b25c0249ce1418bc9ab3c971060a03aa57861e252'
OFL_HASH = '1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9'
WOFF_HASH = 'f484190a87503ac2af2cf9771ec35122128453fe0cd92f4368117562d99547e6'

def verified(data, expected, label):
    actual = hashlib.sha256(data).hexdigest()
    if actual != expected:
        raise ValueError(f'{label}: SHA-256 mismatch ({actual})')
    return data

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--check', action='store_true')
    group.add_argument('--download', action='store_true')
    group.add_argument('--source-dir', type=Path)
    parser.add_argument('--ttf-output', type=Path,
                        help='검증한 TTF와 라이선스를 지정 경로에 저장; WOFF2 변환 생략')
    args = parser.parse_args()
    if args.check and args.ttf_output:
        parser.error('--ttf-output은 --download 또는 --source-dir과 사용')
    if args.check:
        verified((HERE/'02_NotoSansKR.woff2').read_bytes(), WOFF_HASH, 'WOFF2')
        verified((HERE/'03_OFL.txt').read_bytes(), OFL_HASH, 'OFL')
        print('PASS: Noto Sans KR WOFF2 and OFL hashes')
        return
    if args.download:
        with urllib.request.urlopen(BASE+'NotoSansKR%5Bwght%5D.ttf', timeout=60) as response:
            ttf = response.read()
        with urllib.request.urlopen(BASE+'OFL.txt', timeout=60) as response:
            ofl = response.read()
    else:
        ttf = (args.source_dir/'NotoSansKR.ttf').read_bytes()
        ofl = (args.source_dir/'OFL.txt').read_bytes()
    verified(ttf, TTF_HASH, 'TTF')
    verified(ofl, OFL_HASH, 'OFL')
    if args.ttf_output:
        target = args.ttf_output.expanduser().resolve()
        license_target = target.with_suffix('.OFL.txt')
        for path, data in [(target, ttf), (license_target, ofl)]:
            if path.exists() and path.read_bytes() != data:
                raise FileExistsError(f'기존 파일 보존: {path}')
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(ttf)
        license_target.write_bytes(ofl)
        print(f'PASS: verified TTF and OFL saved to {target.parent}')
        return
    from fontTools.ttLib import TTFont
    font = TTFont(io.BytesIO(ttf), recalcTimestamp=False)
    font.flavor = 'woff2'
    output = io.BytesIO()
    font.save(output, reorderTables=False)
    binary = verified(output.getvalue(), WOFF_HASH, 'Reproduced WOFF2')
    (HERE/'02_NotoSansKR.woff2').write_bytes(binary)
    (HERE/'03_OFL.txt').write_bytes(ofl)
    print(f'PASS: reproduced {len(binary):,} bytes with matching hashes')

if __name__ == '__main__':
    main()
