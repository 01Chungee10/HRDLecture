"""교육 공지 표지를 ArtCraft로 렌더링한다."""
import argparse
import shutil
import subprocess
import tempfile
from html import escape
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("round", help="표지에 표시할 차수 (예: 2차)")
    parser.add_argument("output", type=Path, help="출력 WebP 경로")
    args = parser.parse_args()
    if args.output.suffix.lower() != ".webp" or not 1 <= len(args.round.strip()) <= 10:
        parser.error("차수는 1~10자, 출력 확장자는 .webp로 지정하세요.")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.output.parent) as temp:
        work = Path(temp)
        svg = work / "notice.svg"
        svg.write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
<rect width="960" height="540" fill="#133f3a"/><rect x="64" y="76" width="72" height="8" fill="#8be4b9"/>
<g font-family="Apple SD Gothic Neo, Malgun Gothic, sans-serif" fill="#ffffff">
<text x="64" y="190" font-size="42">교육 안내 · {escape(args.round.strip())}</text>
<text x="64" y="305" font-size="72">인수인계 메모 작성</text>
<text x="64" y="415" font-size="34">다음 행동 · 담당자 · 마감일</text></g></svg>''', encoding="utf-8")
        for command in (["vectorcraft-cli","convert",svg,work/"notice.png"],
                        ["photocraft-cli","convert",work/"notice.png",work/"notice.webp"]):
            name = command[0]
            command[0] = shutil.which(name) or str(Path.home()/".local/bin"/name)
            subprocess.run(command, check=True)
        (work / "notice.webp").replace(args.output)

if __name__ == "__main__":
    main()
