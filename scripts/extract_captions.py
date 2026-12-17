import argparse
import difflib
import json
import re
import subprocess
from pathlib import Path
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
FPS = 30

# 18 scenes locked to spoken anchor words in EN & ES
SCENE_ANCHORS = [
    {"id": 0,  "en": ["cracking", "neck"],          "es": ["tronarte", "cuello"]},
    {"id": 1,  "en": ["vital", "artery"],           "es": ["desgarrar", "arteria"]},
    {"id": 2,  "en": ["trigger", "stroke"],         "es": ["provocar", "derrame"]},
    {"id": 3,  "en": ["running", "spine"],          "es": ["lados", "columna"]},
    {"id": 4,  "en": ["vertebral", "arteries"],     "es": ["arterias", "vertebrales"]},
    {"id": 5,  "en": ["sharp", "twist"],            "es": ["giro", "brusco"]},
    {"id": 6,  "en": ["arterial", "dissection"],    "es": ["disección", "arterial"]},
    {"id": 7,  "en": ["lining", "tears"],           "es": ["rompe", "sangre"]},
    {"id": 8,  "en": ["pinching", "narrower"],      "es": ["estrechando", "flujo"]},
    {"id": 9,  "en": ["blood", "clot"],             "es": ["coágulo", "desgarro"]},
    {"id": 10, "en": ["blocks", "completely"],      "es": ["bloquear", "completo"]},
    {"id": 11, "en": ["oxygen", "cells"],           "es": ["oxígeno", "neuronas"]},
    {"id": 12, "en": ["ischemic", "stroke"],        "es": ["isquémico", "rápidamente"]},
    {"id": 13, "en": ["rare", "researchers"],       "es": ["frecuente", "riesgo"]},
    {"id": 14, "en": ["sudden", "severe"],          "es": ["repentino", "intenso"]},
    {"id": 15, "en": ["dizziness", "vision"],       "es": ["mareos", "visión"]},
    {"id": 16, "en": ["emergency", "right"],        "es": ["atención", "inmediato"]},
    {"id": 17, "en": ["stiff", "stretch"],          "es": ["rigidez", "estira"]},
]

# Syllable-locked micro-events inside scenes (matched to first occurrence of word in script)
BEAT_CUES = {
    "en": {
        "crack": 0.0, "twist": 0.0, "tear": 0.0, "rip": 0.0,
        "clot": 0.0, "oxygen": 0.0, "stroke": 0.0,
        "headache": 0.0, "dizziness": 0.0, "vision": 0.0, "weakness": 0.0, "speaking": 0.0,
        "gently": 0.0,
    },
    "es": {
        "cuello": 0.0, "giro": 0.0, "desgarrar": 0.0, "rasgar": 0.0,
        "coágulo": 0.0, "oxígeno": 0.0, "derrame": 0.0,
        "cabeza": 0.0, "mareos": 0.0, "visión": 0.0, "debilidad": 0.0, "hablar": 0.0,
        "suavidad": 0.0,
    },
}


def norm_tok(s: str) -> str:
    return re.sub(r"[^a-z0-9áéíóúüñ%]+", "", s.lower())


def get_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def align_words_to_script(whisper_words, segments_cfg):
    ref_tokens = " ".join(s["text"].strip() for s in segments_cfg).split()
    if not whisper_words or not ref_tokens:
        return whisper_words
    w_norm = [norm_tok(w["text"]) for w in whisper_words]
    r_norm = [norm_tok(t) for t in ref_tokens]
    sm = difflib.SequenceMatcher(None, r_norm, w_norm, autojunk=False)
    aligned = []
    for _, i1, i2, j1, j2 in sm.get_opcodes():
        r_slice = ref_tokens[i1:i2]
        w_slice = whisper_words[j1:j2]
        if not r_slice:
            continue
        if w_slice:
            t_start, t_end = w_slice[0]["start"], w_slice[-1]["end"]
        else:
            prev_end = aligned[-1]["end"] if aligned else 0.0
            t_start, t_end = prev_end, prev_end + 0.22 * len(r_slice)
        span = max(0.08 * len(r_slice), t_end - t_start)
        step = span / len(r_slice)
        for k, tok in enumerate(r_slice):
            aligned.append({
                "text": tok,
                "start": round(t_start + k * step, 3),
                "end": round(t_start + (k + 1) * step, 3),
            })
    return aligned


def build_phrases(words):
    phrases, buf = [], []
    for w in words:
        buf.append(w)
        joined = " ".join(x["text"] for x in buf)
        ends_punct = w["text"][-1:] in ".,!?;:—"
        if len(buf) >= 4 or len(joined) >= 26 or ends_punct:
            phrases.append({"start": buf[0]["start"], "end": buf[-1]["end"], "text": joined, "words": buf})
            buf = []
    if buf:
        phrases.append({"start": buf[0]["start"], "end": buf[-1]["end"], "text": " ".join(x["text"] for x in buf), "words": buf})
    return phrases


def build_word_locked_scenes(words, duration: float, lang: str):
    n = len(SCENE_ANCHORS)
    total_frames = int(round(duration * FPS))
    starts = [0.0] * n
    search_idx = 0
    for i in range(1, n):
        fallback = (i / n) * duration
        keys = SCENE_ANCHORS[i].get(lang) or SCENE_ANCHORS[i]["en"]
        min_t = starts[i - 1] + 1.1
        max_t = min(duration - 1.0, fallback + 5.0)
        matched = -1.0
        for j in range(search_idx, len(words)):
            wt = words[j]["start"]
            if wt < min_t:
                continue
            if wt > max_t:
                break
            tok = norm_tok(words[j]["text"])
            if any(k in tok for k in keys):
                matched = max(min_t, wt - 0.10)
                search_idx = j + 1
                break
        starts[i] = matched if matched > 0 else max(min_t, fallback)
    scenes = []
    for i in range(n):
        sf = int(round(starts[i] * FPS))
        ef = int(round(starts[i + 1] * FPS)) if i < n - 1 else total_frames
        if ef <= sf:
            ef = sf + 15
        scenes.append({"id": i, "startFrame": sf, "endFrame": ef})
    scenes[-1]["endFrame"] = max(scenes[-1]["endFrame"], total_frames)
    return scenes, total_frames


def compute_word_cues(words, lang: str):
    cues = {}
    targets = BEAT_CUES.get(lang, BEAT_CUES["en"])
    for key in targets:
        for w in words:
            if key in norm_tok(w["text"]):
                cues[key] = int(round(w["start"] * FPS))
                break
    return cues


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", choices=["en", "es"], required=True)
    ap.add_argument("--model", default="base")
    args = ap.parse_args()

    audio_path = ROOT / "audio" / f"voiceover_{args.lang}.mp3"
    segments_cfg = json.loads((ROOT / "config" / "scripts.json").read_text(encoding="utf-8"))[args.lang]["segments"]
    duration = get_duration(audio_path)

    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(audio_path), language=args.lang, word_timestamps=True, vad_filter=True)

    raw_words = []
    for seg in segments:
        for w in (seg.words or []):
            txt = (w.word or "").strip()
            if txt:
                raw_words.append({"text": txt, "start": round(float(w.start), 3), "end": round(float(w.end), 3)})

    clean_words = align_words_to_script(raw_words, segments_cfg)
    phrases = build_phrases(clean_words)
    scenes, total_frames = build_word_locked_scenes(clean_words, duration, args.lang)
    word_cues = compute_word_cues(clean_words, args.lang)

    payload = {
        "language": args.lang,
        "fps": FPS,
        "duration": round(duration, 4),
        "durationInFrames": total_frames,
        "words": clean_words,
        "phrases": phrases,
        "scenes": scenes,
        "wordCues": word_cues,
    }
    txt = json.dumps(payload, indent=2, ensure_ascii=False)
    (ROOT / "public" / f"captions_{args.lang}.json").write_text(txt, encoding="utf-8")
    (ROOT / "src" / "generated" / f"data_{args.lang}.json").write_text(txt, encoding="utf-8")
    print(f"[captions] Wrote {len(phrases)} phrases, {len(scenes)} scenes, {len(word_cues)} syllable cues ({duration:.2f}s)")


if __name__ == "__main__":
    main()
