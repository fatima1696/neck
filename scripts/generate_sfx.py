import argparse
import json
import subprocess
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 44100


def write_wav(path: Path, stereo: np.ndarray):
    stereo = np.clip(stereo, -0.98, 0.98)
    pcm = (stereo * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def to_stereo(m: np.ndarray) -> np.ndarray:
    return np.stack([m, m], axis=1)


def synth_ambient_bed(duration: float):
    """Low warm crimson-charcoal room drone."""
    n = int((duration + 0.5) * SR)
    t = np.linspace(0, duration + 0.5, n, endpoint=False)
    sig = (
        0.16 * np.sin(2 * np.pi * 110.0 * t) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.06 * t))
        + 0.11 * np.sin(2 * np.pi * 164.81 * t) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.09 * t + 1.2))
        + 0.07 * np.sin(2 * np.pi * 220.0 * t)
    )
    fade_in = np.minimum(1.0, t / 1.2)
    fade_out = np.minimum(1.0, (duration + 0.5 - t) / 1.8)
    return to_stereo(sig * fade_in * np.maximum(0.0, fade_out) * 0.45)


def synth_neck_crack():
    """Crisp joint-pop transient + subtle low thud."""
    dur = 0.24
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(101)
    pop = np.sin(2 * np.pi * (1450 * np.exp(-38 * t) + 180) * t) * np.exp(-42 * t) * 0.85
    crisp = rng.normal(0, 0.45, n) * np.exp(-75 * t)
    return to_stereo(pop + crisp)


def synth_artery_whoosh(dur=0.45, f0=180, f1=720):
    """Filtered blood-flow / camera push sweep."""
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.4
    phase = 2 * np.pi * (f0 * t + 0.5 * (f1 - f0) * (t ** 2) / dur)
    noise = np.random.default_rng(202).normal(0, 0.18, n)
    return to_stereo((0.35 * np.sin(phase) + noise) * env * 0.68)


def synth_heartbeat():
    """Lub-dub pulse for arterial dissection & clot blocking flow."""
    dur = 0.92
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = np.zeros(n)
    for beat_t in [0.06, 0.26, 0.62, 0.80]:
        dt = t - beat_t
        m = (dt >= 0) & (dt < 0.14)
        sig[m] += np.sin(2 * np.pi * (78 * np.exp(-9 * dt[m]) + 38) * dt[m]) * np.exp(-24 * dt[m]) * 0.88
    return to_stereo(sig)


def synth_alert_ping():
    """Clean urgent warning ping for stroke symptom callouts."""
    dur = 0.34
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    tone = 0.55 * np.sin(2 * np.pi * 880 * t) + 0.35 * np.sin(2 * np.pi * 1318.5 * t)
    return to_stereo(tone * np.exp(-11 * t) * 0.42)


def synth_soft_chime():
    """Calm harmonic chime for gentle stretching."""
    dur = 0.80
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    tone = 0.45 * np.sin(2 * np.pi * 440 * t) + 0.30 * np.sin(2 * np.pi * 659.25 * t)
    return to_stereo(tone * np.exp(-4.2 * t) * 0.30)


SCENE_SFX = [
    "neck_crack.wav",     # 0: aggressive neck crack hook
    "artery_whoosh.wav",  # 1: vital artery & stroke warning
    "artery_whoosh.wav",  # 2: push into posterior brain
    "neck_crack.wav",     # 3: vertebral arteries along spine
    "heartbeat.wav",      # 4: oxygen-rich flow to back of brain
    "neck_crack.wav",     # 5: sharp forceful twist
    "artery_whoosh.wav",  # 6: arterial dissection tear
    "heartbeat.wav",      # 7: blood entering wall / narrowing lumen
    "artery_whoosh.wav",  # 8: choking off normal flow
    "heartbeat.wav",      # 9: blood clot forming at tear
    "alert_ping.wav",     # 10: clot blocks vessel in brain
    "heartbeat.wav",      # 11: oxygen deprivation
    "alert_ping.wav",     # 12: ischemic stroke warning
    "soft_chime.wav",     # 13: rare / uncertain risk
    "alert_ping.wav",     # 14: sudden severe headache
    "alert_ping.wav",     # 15: dizziness / double vision / weakness
    "alert_ping.wav",     # 16: emergency medical care
    "soft_chime.wav",     # 17: gentle stretch & calm close
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", choices=["en", "es"], required=True)
    args = ap.parse_args()

    data = json.loads((ROOT / "src" / "generated" / f"data_{args.lang}.json").read_text(encoding="utf-8"))
    dur = float(data["duration"])
    fps = float(data.get("fps", 30))
    scenes = data["scenes"]

    sfx_dir = ROOT / "audio" / "sfx"
    sfx_dir.mkdir(parents=True, exist_ok=True)
    write_wav(sfx_dir / "ambient_bed.wav", synth_ambient_bed(dur))
    write_wav(sfx_dir / "neck_crack.wav", synth_neck_crack())
    write_wav(sfx_dir / "artery_whoosh.wav", synth_artery_whoosh())
    write_wav(sfx_dir / "heartbeat.wav", synth_heartbeat())
    write_wav(sfx_dir / "alert_ping.wav", synth_alert_ping())
    write_wav(sfx_dir / "soft_chime.wav", synth_soft_chime())

    vo_path = ROOT / "audio" / f"voiceover_{args.lang}.mp3"
    out_mp3 = ROOT / "public" / f"audio_master_{args.lang}.mp3"

    inputs = ["-y", "-i", str(vo_path), "-i", str(sfx_dir / "ambient_bed.wav")]
    filters = [
        "[0:a]aresample=44100,aformat=channel_layouts=stereo,volume=1.0[vo]",
        "[1:a]aresample=44100,aformat=channel_layouts=stereo,volume=-27dB[bed]",
    ]
    labels = ["[vo]", "[bed]"]

    for idx, sc in enumerate(scenes):
        if idx >= len(SCENE_SFX):
            break
        t_sec = max(0.02, sc["startFrame"] / fps)
        if t_sec >= dur - 0.1:
            continue
        ms = int(round(t_sec * 1000))
        inputs.extend(["-i", str(sfx_dir / SCENE_SFX[idx])])
        filters.append(f"[{idx + 2}:a]aresample=44100,aformat=channel_layouts=stereo,volume=-15dB,adelay={ms}|{ms}[s{idx}]")
        labels.append(f"[s{idx}]")

    filters.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:normalize=0,alimiter=limit=0.95[outa]")

    subprocess.run(
        [
            "ffmpeg", *inputs,
            "-filter_complex", ";".join(filters),
            "-map", "[outa]",
            "-t", f"{dur:.4f}",
            "-ar", "44100", "-ac", "2", "-b:a", "192k",
            str(out_mp3),
        ],
        check=True,
    )
    print(f"[sfx] Mixed layered audio -> {out_mp3}")


if __name__ == "__main__":
    main()
