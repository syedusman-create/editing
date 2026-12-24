# editing

A video studio for Instagram Reels, run by Claude Code: property and product showcases, narrated explainers, data and map stories, and footage edits, in English and Hindi. All tools are free and run locally.

```bash
bash setup.sh
```

Then open the folder in Claude Code and describe the video.

| Folder | What |
|---|---|
| `projects/` | one folder per video |
| `footage/` | your clips (not committed) |
| `tools/say.py` | voiceover, English and Hindi |
| `tools/transcribe.py` | captions from speech |
| `.claude/skills/` | how Claude makes the videos; `studio` is the entry point |

Third-party parts keep their licences: HyperFrames skills (Apache-2.0), PixelFX (MIT), sound effects (Pixabay). Lemo Opuscar, Kokoro and Whisper are downloaded by the setup, not stored here.
