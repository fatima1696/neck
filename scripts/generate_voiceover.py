import argparse
import asyncio
import json
import subprocess
import tempfile
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent


async def synth_seg(text: str, voice: str, rate: str, pitch: str, out_mp3: Path):
    comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
    await comm.save(str(out_mp3))


async def build_varied_voiceover(lang: str, force: bool = False):
    audio_dir = ROOT / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    final_mp3 = audio_dir / f"voiceover_{lang}.mp3"
    if final_mp3.exists() and final_mp3.stat().st_size > 10000 and not force:
        print(f"[tts] Using existing {final_mp3}")
        return

    cfg = json.loads((ROOT / "config" / "scripts.json").read_text(encoding="utf-8"))[lang]
    voice = cfg["voice"]
    segments = cfg["segments"]

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        list_file = tmp_dir / "concat.txt"
        lines = []

        for idx, seg in enumerate(segments):
            seg_mp3 = tmp_dir / f"seg_{idx:02d}.mp3"
            await synth_seg(
                seg["text"],
                voice=voice,
                rate=seg.get("rate", "+0%"),
                pitch=seg.get("pitch", "+0Hz"),
                out_mp3=seg_mp3,
            )
            lines.append(f"file '{seg_mp3.as_posix()}'")

        list_file.write_text("\n".join(lines) + "\n", encoding="utf-8")
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-f", "concat", "-safe", "0",
                "-i", str(list_file),
                "-c:a", "libmp3lame", "-b:a", "192k",
                str(final_mp3),
            ],
            check=True,
        )
    print(f"[tts] Built {len(segments)}-cadence varied voiceover -> {final_mp3}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", choices=["en", "es"], required=True)
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    asyncio.run(build_varied_voiceover(args.lang, args.force))
