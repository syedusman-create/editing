# The owner's footage

1. Put clips in `footage/`; never change the originals. `ffprobe` first: size, rotation, frame rate, HDR (phones often record HLG: convert to BT.709 or colours wash out).
2. `tools/transcribe.py footage/clip.mp4 --lang en|hi` for speech. Read the transcript, choose the best lines, show the proposed cut as a short list of times before a long edit.
3. Look at the picture: a contact sheet (`ffmpeg -vf "fps=1/2,scale=300:-1,tile=6x4"`).
4. Cut with ffmpeg, re-encoding (`-c copy` cuts land on the wrong frame). Dead air over 0.5 s goes; leave about 0.1 s around words.
5. Landscape to vertical: crop on the subject, or the full shot over a blurred, darkened copy. Check heads at several times.
6. Titles, captions and grade in HyperFrames over the cut clip (`data-has-audio="true"`).
7. Don't alter how real people look or what they say.
