"""짧은 한국어 자료 한 건을 전사하거나 MP3로 낭독한다."""
import argparse
import os
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=["stt", "tts"])
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if not args.source.is_file():
        parser.error("입력 파일의 위치를 확인하세요.")
    expected = ".txt" if args.mode == "stt" else ".mp3"
    if args.output.suffix.lower() != expected or args.output.exists():
        parser.error(f"아직 사용하지 않은 {expected} 출력 파일명을 지정하세요.")
    if not os.getenv("OPENAI_API_KEY"):
        parser.error("이 터미널에 OPENAI_API_KEY를 설정하세요.")
    from openai import OpenAI
    client = OpenAI()
    if args.mode == "stt":
        with args.source.open("rb") as audio:
            result = client.audio.transcriptions.create(
                model="gpt-4o-mini-transcribe", file=audio, language="ko"
            )
        args.output.write_text(result.text, encoding="utf-8")
    else:
        script = args.source.read_text(encoding="utf-8-sig").strip()
        response = client.audio.speech.create(
            model="gpt-4o-mini-tts", voice="coral", input=script,
            instructions="한국어로, 동료에게 실습을 안내하듯 또렷하게 읽어 주세요.",
            response_format="mp3",
        )
        args.output.write_bytes(response.content)

if __name__ == "__main__":
    main()
