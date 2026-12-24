# Video studio

This repo makes videos for Instagram Reels: property and product showcases, narrated explainers, data and map stories, and edits of the owner's own footage. Languages: English and Hindi.

**For any video request, load the `studio` skill first.** It picks the tools and holds the house rules.

- New machine or missing tools: `bash setup.sh` (about 2.5 GB of free tools and models; `--check` only reports).
- Each video lives in `projects/<name>/`. Source clips go in `footage/`. Neither renders nor footage are committed.
- Use only free, local tools unless the owner asks otherwise: no paid generation, no HeyGen sign-in by default.
- HyperFrames usage reporting stays off: set `HYPERFRAMES_NO_TELEMETRY=1`, and don't send its `events` note.
