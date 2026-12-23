# Eleven v4 re-render scripts

- tts.py <slug> <en|es>: one eleven_v4 call per film and language with timestamps. Reads the key from ELEVENLABS_API_KEY.
- build.py <slug> <lang>: re-times the original picture, mixes narration and score, writes assets/documentary/v4/<slug>-<lang>.mp4 and .vtt.

Production archive: paths assume a work folder at /workspace/ft-v4work (PR #62 captions unpacked under pr62/, TTS output under audio/) and this checkout at /workspace/family-tree-eleven-v4.
