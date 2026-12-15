# Genera le clip della voce narrante (edge-tts, it-IT-IsabellaNeural, +6%) e ne misura la durata.
# Uso, dalla cartella sorgente:  python3 strumenti/genera_voce.py
import json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))
N = json.load(open('narr.json'))
os.makedirs('build/vo', exist_ok=True)
def g(i):
    mp3, wav = f'build/vo/{i:02d}.mp3', f'build/vo/{i:02d}.wav'
    subprocess.run(['python3', os.path.join(HERE, 'tts.py'), N[i], mp3, 'it-IT-IsabellaNeural', '+6%'], check=True, timeout=120)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-af',
        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', wav], check=True)
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
with ThreadPoolExecutor(4) as ex: D = list(ex.map(g, range(len(N))))
json.dump(D, open('build/vodur.json', 'w'))
print([round(x, 2) for x in D], round(sum(D), 1))
