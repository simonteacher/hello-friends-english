"""
원어민(미국 영어) 신경망 음성으로 모든 수업 문장을 mp3로 미리 만들어 둡니다.
- GitHub Actions 빌드 때 자동 실행됩니다 (인터넷 필요).
- 직접 실행: pip install edge-tts  →  npm run voices
이미 만들어진 파일은 건너뛰므로, 수업을 추가해도 새 문장만 생성됩니다.
"""
import asyncio
import json
import os
import sys

import edge_tts

# Windows 빌드 서버에서 한글 출력 때문에 멈추지 않도록
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
VOICE_DIR = os.path.join(ROOT, "assets", "voices")

# 선생님별 목소리 (첫 번째가 실패하면 두 번째 사용)
VOICES = {
    "emma": (["en-US-AvaNeural", "en-US-JennyNeural"], "-8%", "+4Hz"),
    "tom": (["en-US-AndrewNeural", "en-US-GuyNeural"], "-8%", "+0Hz"),
    "kid": (["en-US-AnaNeural"], "-5%", "+0Hz"),
}


async def make(line, sem, done):
    out = os.path.join(VOICE_DIR, line["id"] + ".mp3")
    if os.path.exists(out) and os.path.getsize(out) > 0:
        done.append(line["id"])
        return
    names, rate, pitch = VOICES[line["voice"]]
    async with sem:
        for name in names:
            for attempt in range(3):
                try:
                    comm = edge_tts.Communicate(line["text"], name, rate=rate, pitch=pitch)
                    await comm.save(out)
                    if os.path.getsize(out) > 0:
                        done.append(line["id"])
                        return
                except Exception as e:  # noqa: BLE001
                    print(f"  retry {name} ({attempt + 1}): {line['text'][:40]} - {e}")
                    await asyncio.sleep(1.5)
    print(f"!! 실패: {line['text']}")


async def main():
    with open(os.path.join(VOICE_DIR, "lines.json"), encoding="utf-8") as f:
        lines = json.load(f)
    sem = asyncio.Semaphore(6)
    done = []
    await asyncio.gather(*(make(l, sem, done) for l in lines))
    with open(os.path.join(VOICE_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(sorted(set(done)), f)
    print(f"음성 {len(done)}/{len(lines)}개 준비 완료")
    if len(done) < len(lines) * 0.9:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
