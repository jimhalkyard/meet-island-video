import importlib.util
from pathlib import Path
from types import ModuleType

SCRIPT_PATH = Path(__file__).resolve().parent.parent / "scripts" / "generate-tts.py"


def _load_generate_tts() -> ModuleType:
    spec = importlib.util.spec_from_file_location("generate_tts", SCRIPT_PATH)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


tts = _load_generate_tts()


def test_prettify_display_text_restores_terms() -> None:
    raw = (
        "Use g dot co slash present or g dot co slash companion for Q and A, "
        "respect D L P, share an I D E, or press Command or Control plus D."
    )
    expected = (
        "Use g.co/present or g.co/companion for Q&A, "
        "respect DLP, share an IDE, or press Cmd/Ctrl + D."
    )
    assert tts.prettify_display_text(raw) == expected


def test_parse_srt_preserves_commas_in_spoken_text() -> None:
    srt = (
        "1\n"
        "00:00:00,100 --> 00:00:04,250\n"
        "Use it for chat, Q and A, raising your hand, or checking in.\n"
        "\n"
        "2\n"
        "00:00:04,250 --> 00:00:08,000\n"
        "Without saying next slide, please twenty times.\n"
    )
    cues = tts.parse_srt_or_vtt_cues(srt)
    assert len(cues) == 2
    assert cues[0]["startSec"] == 0.1
    assert cues[0]["endSec"] == 4.25
    assert cues[0]["text"] == "Use it for chat, Q&A, raising your hand, or checking in."
    assert cues[1]["text"] == "Without saying next slide, please twenty times."


def test_normalize_and_split_cues_removes_overlaps_and_splits_long_lines() -> None:
    long_line = (
        "Because Island enforces enterprise browser headers, you will not see the Meet "
        "shortcut icon inside the Google Slides toolbar, and that tricks people into "
        "sharing a raw editor window."
    )
    raw = [
        {"startSec": 0.1, "endSec": 11.248, "text": long_line},
        {"startSec": 11.198, "endSec": 13.0, "text": "Don't do that."},
    ]
    out = tts.normalize_and_split_cues(raw, max_chars=84)
    assert len(out) > 2
    for idx, cue in enumerate(out):
        assert len(cue["text"]) <= 84
        assert cue["endSec"] > cue["startSec"]
        if idx > 0:
            assert cue["startSec"] >= out[idx - 1]["endSec"]
    assert " ".join(c["text"] for c in out[:-1]) == long_line
    assert out[-1]["text"] == "Don't do that."


def test_format_srt_time() -> None:
    assert tts.format_srt_time(0.0) == "00:00:00,000"
    assert tts.format_srt_time(12.345) == "00:00:12,345"
    assert tts.format_srt_time(3661.007) == "01:01:01,007"
    assert tts.format_srt_time(-1.5) == "00:00:00,000"


def test_scenes_json_schema() -> None:
    scenes = tts.SCENES
    assert len(scenes) == 8
    required_keys = {
        "id",
        "index",
        "shortLabel",
        "title",
        "subtitle",
        "onScreenText",
        "voiceover",
        "ttsText",
        "padSec",
    }
    for expected_idx, scene in enumerate(scenes):
        assert required_keys.issubset(scene.keys())
        assert scene["index"] == expected_idx
        assert scene["id"] == f"scene-{expected_idx}"
        assert scene["padSec"] > 0
