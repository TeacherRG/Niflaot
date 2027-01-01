#!/usr/bin/env python3
"""Голос ролика «Тора, в которую играют»: scripts/data/promo/voice.json → scripts/data/promo/voice-<язык>/N.mp3.
Gemini TTS (Charon, основная модель «Слушать») — обычно один запрос на весь текст. Запускает .github/workflows/promo-voice.yml."""
import importlib.util, json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('mishlei', f'{ROOT}/scripts/mishlei-video.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
m.TTS_MODELS = m.TTS_MODELS[:1]  # запасные модели щёлкают
lang = sys.argv[1] if len(sys.argv) > 1 else 'ru'
texts = json.load(open(f'{ROOT}/scripts/data/promo/voice.json', encoding='utf8'))[lang]
out = f'{ROOT}/scripts/data/promo/voice-{lang}'
os.makedirs(out, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    wavs = [f'{tmp}/{i + 1}.wav' for i in range(len(texts))]
    if not m.speak_many(texts, wavs, lang): sys.exit('голос не записан')
    for i, w in enumerate(wavs):
        print(i + 1, round(m.wav_len(w), 2), texts[i])
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-b:a', '128k', f'{out}/{i + 1}.mp3'], check=True)
