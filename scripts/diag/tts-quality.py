"""Temporary (02.12.2026): records the same Russian text with several Gemini TTS models and counts dropouts
(holes of exact silence 20–750 ms between sounds — the same rule as src/core/speech.ts `dropouts`)."""
import base64, json, os, sys, time, urllib.request, urllib.error
from array import array

KEY = os.environ['KEY']
texts = json.load(open(sys.argv[1]))
STYLE = 'Прочитай вслух по-русски, спокойно и тепло:'

def dropouts(pcm, rate):
    lo, hi = rate * 0.02, rate * 0.75
    a, b = 0, len(pcm) - 1
    while a < len(pcm) and abs(pcm[a]) <= 3: a += 1
    while b > a and abs(pcm[b]) <= 3: b -= 1
    holes = run = 0
    for i in range(a, b + 1):
        if abs(pcm[i]) <= 3: run += 1
        else:
            if lo <= run < hi: holes += 1
            run = 0
    return holes

for model in sys.argv[2:]:
    for name in ('piece', 'whole'):
        for take in (1, 2):
            body = {'contents': [{'parts': [{'text': f'{STYLE}\n\n{texts[name]}'}]}],
                    'generationConfig': {'responseModalities': ['AUDIO'],
                                         'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': 'Charon'}}}}}
            req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
                                         data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': KEY})
            t = time.time()
            try:
                out = json.load(urllib.request.urlopen(req, timeout=300))
            except urllib.error.HTTPError as e:
                err = json.loads(e.read() or b'{}').get('error', {})
                print(f'{model} {name} #{take}: HTTP {e.code} {err.get("status")} {str(err.get("message"))[:200]}',
                      [d.get('violations') for d in err.get('details', []) if d.get('violations')])
                continue
            parts = [p['inlineData'] for p in out['candidates'][0]['content'].get('parts', []) if 'inlineData' in p]
            if not parts:
                print(f'{model} {name} #{take}: no audio, finish={out["candidates"][0].get("finishReason")}'); continue
            rate = int(parts[0]['mimeType'].split('rate=')[1].split(';')[0]) if 'rate=' in parts[0]['mimeType'] else 24000
            pcm = array('h', b''.join(base64.b64decode(p['data']) for p in parts))
            fn = f'{model}-{name}-{take}.wav'
            print(f'{model} {name} #{take}: {len(texts[name])} chars → {len(pcm)/rate:.1f} s, {time.time()-t:.1f} s to make, '
                  f'mime {parts[0]["mimeType"]}, dropouts {dropouts(pcm, rate)}, peak {max(abs(x) for x in pcm)}')
