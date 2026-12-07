#!/usr/bin/env python3
"""Smoke-test the Markdown build. No browser, no pytest.

    python3 tests/smoke.py
"""
from __future__ import annotations

import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUILD = ROOT / "authoring" / "build_deck.py"


def build(source: Path, out: Path, public: bool = False) -> str:
    cmd = [sys.executable, str(BUILD), str(source), "-o", str(out)]
    if public:
        cmd.append("--public")
    proc = subprocess.run(cmd, text=True, capture_output=True)
    if proc.returncode:
        raise AssertionError(proc.stderr or proc.stdout)
    return out.read_text(encoding="utf-8")


def main() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        for example in ("help", "keynote", "workshop", "client-course", "portrait", "notebook"):
            src = ROOT / "examples" / example / "deck.md"
            out = tmp_path / f"{example}.html"
            html = build(src, out)
            assert '<section class="slide' in html, example
            assert "data-reveal=" not in html, f"{example}: reveal not mapped"
            assert "<aside class=\"notes\">" in html, f"{example}: notes not mapped"
            assert "window.DECK_CONFIG" in html, f"{example}: no config"

        keynote = (tmp_path / "keynote.html").read_text(encoding="utf-8")
        assert 'data-orientation="portrait"' in keynote, "keynote: no portrait slide"

        help_deck = (tmp_path / "help.html").read_text(encoding="utf-8")
        assert 'data-orientation="portrait"' not in help_deck, "help: should be pure landscape"
        assert "<kbd>" in help_deck, "help: no keyboard keys"

        # themes: every deck links every built-in theme so S and L work live
        assert 'data-theme="default"' in help_deck, "help: no default theme"
        assert "theme/themes/light.css" in help_deck, "help: light scheme not linked"
        for name in ("notebook", "plain", "retro"):
            assert f"theme/themes/{name}.css" in help_deck, f"help: {name} not linked"
        assert '"themes": ["default", "notebook", "plain", "retro"]' in help_deck, "help: no theme list"
        notebook = (tmp_path / "notebook.html").read_text(encoding="utf-8")
        assert 'data-theme="notebook"' in notebook, "notebook: theme not set"

        lit = tmp_path / "lit.md"
        lit.write_text("---\ntheme: notebook\nscheme: dark\n---\n# x\n", encoding="utf-8")
        lit_html = build(lit, tmp_path / "lit.html")
        assert 'data-theme="notebook" data-scheme="dark"' in lit_html, "scheme not set"
        lit.write_text("---\ntheme: light\n---\n# x\n", encoding="utf-8")
        lit_html = build(lit, tmp_path / "lit.html")
        assert 'data-theme="default" data-scheme="light"' in lit_html, "theme: light not mapped"

        # two kinds of notes; a notes block may contain other divs
        assert notebook.count('<aside class="notes-script">') == 4, "notebook: script blocks"
        assert notebook.count('<aside class="notes">') == 5, "notebook: cue blocks"
        assert '<div class="script">' not in notebook, "notebook: script div left in"
        pocket = notebook.index('class="pocket"')
        assert notebook.rfind("<aside", 0, pocket) > notebook.rfind("</aside>", 0, pocket), \
            "notebook: nested div fell outside its notes"
        assert '<aside class="notes-script">' in help_deck, "help: script not mapped"

        public_nb = build(ROOT / "examples" / "notebook" / "deck.md", tmp_path / "public-nb.html", public=True)
        assert "<aside" not in public_nb, "public: script or cues left in"
        assert "NEXT SLIDE" not in public_nb, "public: script text left in"

        bad = tmp_path / "bad.md"
        bad.write_text("---\ntheme: nope\n---\n# x\n", encoding="utf-8")
        proc = subprocess.run([sys.executable, str(BUILD), str(bad)], text=True, capture_output=True)
        assert proc.returncode and "unknown theme" in proc.stderr, "unknown theme should fail"

        public = build(ROOT / "examples" / "keynote" / "deck.md", tmp_path / "public.html", public=True)
        assert "<aside class=\"notes\">" not in public, "public: notes left in"
        assert public.count('<section class="slide') == keynote.count('<section class="slide')

    print("smoke: ok")


if __name__ == "__main__":
    main()
