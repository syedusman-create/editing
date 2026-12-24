# Voiceover and captions

```bash
.venv/bin/python tools/say.py projects/x/script.txt -o projects/x/assets/vo.wav --voice heart
```

- English: `heart`, `bella` (US female), `michael`, `fenrir` (US male), `emma` (UK female), `george` (UK male). Hindi: `alpha`, `beta` (female), `omega`, `psi` (male).
- One sentence a line; a blank line is a longer pause. About 2.5 English words a second: 60–70 words fill 30 s.
- `vo.json` beside it holds each sentence's measured start and end: time scenes and captions from it.
- Hindi: write in Devanagari, numbers and symbols as words (`चार`, not `4`; `एक करोड़ रुपये`, not `₹1,00,00,000`). English loan words in Devanagari (`बेडरूम`).
- Check a take by transcribing it: `tools/transcribe.py vo.wav --lang hi`. A wrong word there usually means a wrong pronunciation: respell it with `--respell "Kabir=Kabeer"` (captions keep the real spelling).
- Captions: phrases of 2–5 words, bottom of the safe area, one clip per phrase on a `captions` track. Phrase times are measured; word times inside a phrase are estimates.
- The voices are synthetic. Kokoro does not clone anyone's voice.

## Which voice

The owner found Kokoro `michael` robotic. Default to Supertonic 3: `--voice s0` … `s9`, each speaks English and Hindi. `s5` has the liveliest pitch by measurement; s6, s7 and s9 are the deepest. Write short spoken lines, and vary their length.
