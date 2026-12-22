#!/usr/bin/env python3
"""
Generate per-scene TTS narration MP3s, src/data/timings.json,
and combined output/google-meet-island-explainer.srt.

Single source of truth for scenes: src/data/scenes.json
Primary engine: edge-tts (neural voice en-US-GuyNeural at -2%).
Automatic fallback: macOS /usr/bin/say + /usr/bin/afconvert.
Use --rebuild-cues to repair timings.json and SRT from existing MP3s without re-synthesizing.
"""

import argparse
import asyncio
import json
import math
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
OUTPUT_DIR = ROOT / "output"
SCENES_JSON_PATH = ROOT / "src" / "data" / "scenes.json"
TIMINGS_PATH = ROOT / "src" / "data" / "timings.json"
SRT_PATH = OUTPUT_DIR / "google-meet-island-explainer.srt"

FPS = 30
DEFAULT_VOICE = "en-US-GuyNeural"
DEFAULT_RATE = "-2%"

SCENES = json.loads(SCENES_JSON_PATH.read_text(encoding="utf-8"))


def prettify_display_text(text: str) -> str:
    """Restore crisp on-screen caption text from TTS-normalized phrasing."""
    replacements = [
        ("g dot co slash present", "g.co/present"),
        ("g dot co slash companion", "g.co/companion"),
        ("Q and A", "Q&A"),
        ("D L P", "DLP"),
        ("I D E", "IDE"),
        ("Command or Control plus D", "Cmd/Ctrl + D"),
    ]
    out = text
    for old, new in replacements:
        out = out.replace(old, new)
    return out


def measure_duration(audio_path: Path) -> float:
    """Measure exact audio duration in seconds via ffprobe (cross-platform) or macOS afinfo."""
    ffprobe_bin = shutil.which("ffprobe")
    if ffprobe_bin:
        proc = subprocess.run(
            [
                ffprobe_bin,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(audio_path),
            ],
            check=True,
            capture_output=True,
            text=True,
        )
        return float(proc.stdout.strip())

    afinfo_bin = Path("/usr/bin/afinfo")
    if afinfo_bin.exists():
        proc = subprocess.run(
            [str(afinfo_bin), str(audio_path)],
            check=True,
            capture_output=True,
            text=True,
        )
        m = re.search(r"estimated duration:\s*([0-9.]+)\s*sec", proc.stdout)
        if m:
            return float(m.group(1))
        raise RuntimeError(f"Could not parse duration from afinfo for {audio_path}:\n{proc.stdout}")

    raise RuntimeError(f"Neither ffprobe nor /usr/bin/afinfo is available to measure {audio_path}.")


def parse_timestamp(ts: str) -> float:
    ts = ts.strip().replace(",", ".")
    parts = ts.split(":")
    if len(parts) == 3:
        h, m, s = parts
        return int(h) * 3600 + int(m) * 60 + float(s)
    if len(parts) == 2:
        m, s = parts
        return int(m) * 60 + float(s)
    return float(ts)


def format_srt_time(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    h = ms_total // 3_600_000
    rem = ms_total % 3_600_000
    m = rem // 60_000
    rem %= 60_000
    s = rem // 1000
    ms = rem % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def parse_srt_or_vtt_cues(raw: str) -> list[dict]:
    """Parse SRT or WebVTT cue text without mutating punctuation inside spoken lines."""
    cues: list[dict] = []
    blocks = re.split(r"\r?\n\r?\n", raw.strip())
    for block in blocks:
        lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
        if not lines or lines[0].startswith("WEBVTT"):
            continue
        ts_idx = -1
        for i, ln in enumerate(lines):
            if "-->" in ln:
                ts_idx = i
                break
        if ts_idx == -1:
            continue
        ts_line = re.sub(r"(\d{2}:\d{2}:\d{2}),(\d{3})", r"\1.\2", lines[ts_idx])
        start_s, end_s = [p.strip().split(" ")[0] for p in ts_line.split("-->")]
        text = " ".join(lines[ts_idx + 1 :]).strip()
        if text:
            cues.append(
                {
                    "startSec": round(parse_timestamp(start_s), 3),
                    "endSec": round(parse_timestamp(end_s), 3),
                    "text": prettify_display_text(text),
                }
            )
    return cues


def split_sentences(text: str) -> list[str]:
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s.strip()]


def _split_text_balanced(text: str, max_chars: int = 84) -> list[str]:
    """Recursively split a long cue into balanced chunks <= max_chars at natural boundaries."""
    text = text.strip()
    if len(text) <= max_chars:
        return [text]

    mid = len(text) / 2
    best_idx = None
    best_sep_len = 0

    # Prefer natural clause breaks near the midpoint before falling back to spaces
    for pattern, keep_left in [
        (r" — ", False),
        (r"; ", True),
        (r", ", True),
        (r" ", False),
    ]:
        candidates = []
        for m in re.finditer(pattern, text):
            pos = m.end() if keep_left else m.start()
            left_len = pos
            right_len = len(text) - (m.end() if not keep_left else pos)
            if left_len >= 16 and right_len >= 16:
                candidates.append((abs(pos - mid), pos, m.end() if not keep_left else pos))
        if candidates:
            candidates.sort(key=lambda item: item[0])
            _, best_idx, best_sep_len = candidates[0]
            break

    if best_idx is None:
        return [text]

    left = text[:best_idx].strip()
    right = text[best_sep_len:].strip()
    return _split_text_balanced(left, max_chars) + _split_text_balanced(right, max_chars)


def normalize_and_split_cues(cues: list[dict], max_chars: int = 84) -> list[dict]:
    """Fix overlapping cue timestamps and split long sentences into crisp 1-2 line chunks."""
    if not cues:
        return []

    # 1. Remove overlaps and keep strictly monotonic cues
    cleaned = [dict(c) for c in cues]
    for i in range(len(cleaned) - 1):
        if cleaned[i]["endSec"] > cleaned[i + 1]["startSec"]:
            cleaned[i]["endSec"] = round(cleaned[i + 1]["startSec"], 3)
        if cleaned[i]["endSec"] <= cleaned[i]["startSec"]:
            cleaned[i]["endSec"] = round(cleaned[i]["startSec"] + 0.05, 3)

    # 2. Split overly long cues proportionally across their time span
    result: list[dict] = []
    for c in cleaned:
        chunks = _split_text_balanced(c["text"], max_chars=max_chars)
        if len(chunks) == 1:
            result.append(
                {
                    "startSec": round(c["startSec"], 3),
                    "endSec": round(c["endSec"], 3),
                    "text": chunks[0],
                }
            )
            continue

        total_chars = sum(len(ch) for ch in chunks) or 1
        span = max(0.1, c["endSec"] - c["startSec"])
        cursor = c["startSec"]
        for idx, ch in enumerate(chunks):
            end = (
                c["endSec"]
                if idx == len(chunks) - 1
                else cursor + span * (len(ch) / total_chars)
            )
            result.append(
                {
                    "startSec": round(cursor, 3),
                    "endSec": round(max(cursor + 0.05, end), 3),
                    "text": ch,
                }
            )
            cursor = result[-1]["endSec"]

    # 3. Final pass to guarantee zero overlaps after rounding
    for i in range(len(result) - 1):
        if result[i]["endSec"] > result[i + 1]["startSec"]:
            result[i]["endSec"] = round(result[i + 1]["startSec"], 3)

    return result


def synthesize_fallback_cues(text: str, duration_sec: float) -> list[dict]:
    """Sentence-level proportional cues when word/sentence boundaries aren't available."""
    sentences = split_sentences(text)
    total_chars = sum(len(s) for s in sentences) or 1
    cursor = 0.0
    cues = []
    for s in sentences:
        dur = duration_sec * (len(s) / total_chars)
        cues.append(
            {
                "startSec": round(cursor, 3),
                "endSec": round(min(duration_sec, cursor + dur), 3),
                "text": prettify_display_text(s),
            }
        )
        cursor += dur
    return normalize_and_split_cues(cues)


def group_word_cues_if_needed(cues: list[dict]) -> list[dict]:
    """If edge-tts emits single-word cues, group them into crisp 7-11 word subtitle lines."""
    if not cues:
        return cues
    avg_words = sum(len(c["text"].split()) for c in cues) / len(cues)
    if avg_words >= 3.0:
        return cues

    grouped = []
    buf_words = []
    start = None
    end = None
    for c in cues:
        if start is None:
            start = c["startSec"]
        buf_words.append(c["text"])
        end = c["endSec"]
        joined = " ".join(buf_words)
        ends_sentence = joined.endswith((".", "?", "!", "—"))
        if len(buf_words) >= 10 or (ends_sentence and len(buf_words) >= 4) or len(joined) >= 64:
            grouped.append(
                {
                    "startSec": round(start, 3),
                    "endSec": round(end, 3),
                    "text": prettify_display_text(joined),
                }
            )
            buf_words = []
            start = None
    if buf_words and start is not None and end is not None:
        grouped.append(
            {
                "startSec": round(start, 3),
                "endSec": round(end, 3),
                "text": prettify_display_text(" ".join(buf_words)),
            }
        )
    return grouped


def cleanup_orphaned_audio_artifacts() -> None:
    """Remove unused .aiff, .m4a (when .mp3 exists), and .vtt files from public/audio/."""
    for pattern in ("*.aiff", "*.vtt"):
        for path in AUDIO_DIR.glob(pattern):
            path.unlink(missing_ok=True)
    for path in AUDIO_DIR.glob("*.m4a"):
        if path.with_suffix(".mp3").exists():
            path.unlink(missing_ok=True)


async def generate_with_edge_tts(voice: str, rate: str) -> list[dict]:
    import edge_tts

    results = []
    for scene in SCENES:
        mp3_path = AUDIO_DIR / f"{scene['id']}.mp3"
        print(f"[edge-tts] Synthesizing {scene['id']} ({voice}, {rate})...")

        communicate = edge_tts.Communicate(
            scene["ttsText"],
            voice=voice,
            rate=rate,
        )
        submaker = edge_tts.SubMaker()
        with open(mp3_path, "wb") as audio_file:
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    data = chunk.get("data")
                    if data:
                        audio_file.write(data)
                elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                    submaker.feed(chunk)

        srt_raw = submaker.get_srt() if hasattr(submaker, "get_srt") else ""
        cues = parse_srt_or_vtt_cues(srt_raw) if srt_raw.strip() else []
        dur = measure_duration(mp3_path)

        if not cues:
            cues = synthesize_fallback_cues(scene["ttsText"], dur)
        else:
            cues = group_word_cues_if_needed(cues)
            # If sentence counts match, restore exact source punctuation verbatim
            pretty_sents = split_sentences(prettify_display_text(scene["ttsText"]))
            if len(cues) == len(pretty_sents):
                for cue, sent in zip(cues, pretty_sents, strict=True):
                    cue["text"] = sent
            cues = normalize_and_split_cues(cues)

        results.append(
            {
                "id": scene["id"],
                "index": scene["index"],
                "title": scene["title"],
                "audioFile": f"audio/{scene['id']}.mp3",
                "audioDurationSec": round(dur, 3),
                "padSec": scene["padSec"],
                "cues": cues,
            }
        )
        print(f"  -> {scene['id']}: {dur:.2f}s ({len(cues)} cues)")
    cleanup_orphaned_audio_artifacts()
    return results


def generate_with_macos_say() -> list[dict]:
    results = []
    for scene in SCENES:
        aiff_path = AUDIO_DIR / f"{scene['id']}.aiff"
        mp3_path = AUDIO_DIR / f"{scene['id']}.mp3"
        m4a_path = AUDIO_DIR / f"{scene['id']}.m4a"
        print(f"[macOS say] Synthesizing {scene['id']} (Samantha, 180wpm)...")
        subprocess.run(
            ["/usr/bin/say", "-v", "Samantha", "-r", "180", "-o", str(aiff_path), scene["ttsText"]],
            check=True,
        )
        subprocess.run(
            [
                "/usr/bin/afconvert",
                "-f",
                "m4af",
                "-d",
                "aac@44100",
                "-s",
                "2",
                str(aiff_path),
                str(m4a_path),
            ],
            check=True,
        )
        aiff_path.unlink(missing_ok=True)
        mp3_path.unlink(missing_ok=True)
        dur = measure_duration(m4a_path)
        cues = synthesize_fallback_cues(scene["ttsText"], dur)
        results.append(
            {
                "id": scene["id"],
                "index": scene["index"],
                "title": scene["title"],
                "audioFile": f"audio/{scene['id']}.m4a",
                "audioDurationSec": round(dur, 3),
                "padSec": scene["padSec"],
                "cues": cues,
            }
        )
        print(f"  -> {scene['id']}: {dur:.2f}s ({len(cues)} cues)")
    cleanup_orphaned_audio_artifacts()
    return results


def rebuild_cues_from_existing() -> tuple[str, str, str, list[dict]]:
    """Repair timings.json and SRT from existing MP3s and timestamps without re-synthesizing."""
    existing = json.loads(TIMINGS_PATH.read_text(encoding="utf-8")) if TIMINGS_PATH.exists() else {}
    existing_by_id = {sc["id"]: sc for sc in existing.get("scenes", [])}
    engine = existing.get("engine", "edge-tts")
    voice_used = existing.get("voice", DEFAULT_VOICE)
    rate_used = existing.get("rate", DEFAULT_RATE)

    results = []
    for scene in SCENES:
        mp3_path = AUDIO_DIR / f"{scene['id']}.mp3"
        if not mp3_path.exists():
            raise FileNotFoundError(f"Missing existing audio file: {mp3_path}")

        dur = measure_duration(mp3_path)
        vtt_path = AUDIO_DIR / f"{scene['id']}.vtt"
        raw_cues: list[dict] = []

        if vtt_path.exists():
            raw_cues = parse_srt_or_vtt_cues(vtt_path.read_text(encoding="utf-8", errors="replace"))
        elif scene["id"] in existing_by_id:
            raw_cues = [dict(c) for c in existing_by_id[scene["id"]].get("cues", [])]

        pretty_sents = split_sentences(prettify_display_text(scene["ttsText"]))
        if raw_cues and len(raw_cues) == len(pretty_sents):
            # 1-to-1 sentence match: restore exact original punctuation verbatim
            for cue, sent in zip(raw_cues, pretty_sents, strict=True):
                cue["text"] = sent
            cues = normalize_and_split_cues(raw_cues)
        elif raw_cues:
            # Already split or non-matching cue count: preserve clean text & re-normalize
            cues = normalize_and_split_cues(raw_cues)
        else:
            cues = synthesize_fallback_cues(scene["ttsText"], dur)

        results.append(
            {
                "id": scene["id"],
                "index": scene["index"],
                "title": scene["title"],
                "audioFile": f"audio/{scene['id']}.mp3",
                "audioDurationSec": round(dur, 3),
                "padSec": scene["padSec"],
                "cues": cues,
            }
        )
        print(f"[rebuild-cues] {scene['id']}: {dur:.2f}s ({len(cues)} cues)")

    cleanup_orphaned_audio_artifacts()
    return engine, voice_used, rate_used, results


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--voice", default=DEFAULT_VOICE)
    parser.add_argument("--rate", default=DEFAULT_RATE)
    parser.add_argument("--force-say", action="store_true")
    parser.add_argument(
        "--rebuild-cues",
        action="store_true",
        help="Repair timings.json and SRT from existing MP3 audio without re-synthesizing.",
    )
    args = parser.parse_args()

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    TIMINGS_PATH.parent.mkdir(parents=True, exist_ok=True)

    if args.rebuild_cues:
        engine, voice_used, rate_used, scene_results = rebuild_cues_from_existing()
    else:
        engine = "edge-tts"
        voice_used = args.voice
        rate_used = args.rate
        try:
            if args.force_say:
                raise ImportError("Forced macOS say fallback")
            scene_results = asyncio.run(generate_with_edge_tts(args.voice, args.rate))
        except Exception as exc:
            print(f"[warn] edge-tts unavailable or failed ({exc}); falling back to macOS say.")
            engine = "macos-say"
            voice_used = "Samantha"
            rate_used = "180wpm"
            scene_results = generate_with_macos_say()

    cumulative_frame = 0
    scenes_out = []
    srt_entries = []
    srt_idx = 1

    for sc in scene_results:
        scene_dur_sec = sc["audioDurationSec"] + sc["padSec"]
        dur_frames = int(math.ceil(scene_dur_sec * FPS))
        start_frame = cumulative_frame
        start_sec = start_frame / FPS

        # Emit global SRT cues
        for cue in sc["cues"]:
            srt_start = format_srt_time(start_sec + cue["startSec"])
            srt_end = format_srt_time(start_sec + cue["endSec"])
            srt_entries.append(f"{srt_idx}\n{srt_start} --> {srt_end}\n{cue['text']}\n")
            srt_idx += 1

        scenes_out.append(
            {
                **sc,
                "startFrame": start_frame,
                "durationInFrames": dur_frames,
                "startSec": round(start_sec, 3),
                "durationSec": round(dur_frames / FPS, 3),
            }
        )
        cumulative_frame += dur_frames

    total_sec = cumulative_frame / FPS
    payload = {
        "engine": engine,
        "voice": voice_used,
        "rate": rate_used,
        "fps": FPS,
        "width": 1920,
        "height": 1080,
        "totalDurationInFrames": cumulative_frame,
        "totalDurationSec": round(total_sec, 3),
        "scenes": scenes_out,
    }

    TIMINGS_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    SRT_PATH.write_text("\n".join(srt_entries), encoding="utf-8")

    mins = int(total_sec // 60)
    secs = total_sec - mins * 60
    print(f"\nDone! Engine={engine}, Voice={voice_used}, Rate={rate_used}")
    print(
        f"Total duration: {mins}m{secs:04.1f}s "
        f"({total_sec:.2f}s / {cumulative_frame} frames @ {FPS}fps)"
    )
    print(f"Wrote: {TIMINGS_PATH}")
    print(f"Wrote: {SRT_PATH}")


if __name__ == "__main__":
    main()
