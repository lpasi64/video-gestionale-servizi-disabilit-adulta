# Sintetizza la musica di sottofondo e la mescola con la voce (ducking sulla voce).
# Uso, dalla cartella sorgente, dopo genera_voce.py:  python3 strumenti/musica_e_mix.py
import numpy as np, wave, json, subprocess
durs = json.load(open('scenedur.json')); D = sum(durs)
sr = 44100; n = int(sr*D)
def f(m): return 440*2**((m-69)/12)
prog = [[50,62,66,69,74],[47,59,62,66,71],[43,55,62,67,71],[45,57,61,64,69]]
seg = 4.0; out = np.zeros(n)
for k in range(int(D/seg)+1):
    ch = prog[k%4]; s0 = int(k*seg*sr); s1 = min(n, s0+int((seg+1.5)*sr))
    if s0 >= n: break
    tt = np.arange(s1-s0)/sr; env = np.minimum(1, tt/1.2)*np.clip((seg+1.5-tt)/1.5, 0, 1)
    for j, m in enumerate(ch):
        fr = f(m); a = 0.5 if j == 0 else 0.22
        w = np.sin(2*np.pi*fr*tt)+0.25*np.sin(2*np.pi*2*fr*tt+0.3)+0.08*np.sin(2*np.pi*3*fr*tt)
        out[s0:s1] += a*w*(1+0.15*np.sin(2*np.pi*0.25*tt+j))*env
    for q in range(8):
        st = s0+int(q*0.5*sr)
        if st >= n: break
        m = ch[1:][[0,1,2,3,2,1,0,2][q]]+12; L2 = min(n-st, int(1.6*sr)); tt2 = np.arange(L2)/sr
        out[st:st+L2] += 0.10*np.sin(2*np.pi*f(m)*tt2)*np.exp(-tt2*3.2)*np.minimum(1, tt2/0.01)
for d, g in [(0.137,0.35),(0.211,0.28),(0.293,0.22)]:
    k = int(d*sr); y = out.copy()
    for i in range(3): y[k*(i+1):] += out[:-k*(i+1)]*g**(i+1)
    out = y
fade = np.ones(n); fade[:2*sr] = np.linspace(0,1,2*sr); fade[-4*sr:] = np.linspace(1,0,4*sr)
out = out*fade/np.max(np.abs(out))*0.35
st = np.stack([out, np.roll(out, int(0.012*sr))], 1)
w = wave.open('build/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
starts = np.cumsum([0]+durs[:-1]); inputs = []; flt = []
for i, s in enumerate(starts):
    ms = int((s+(0.8 if i == 0 else 0.5))*1000); inputs += ['-i', f'build/vo/{i:02d}.wav']
    flt.append(f'[{i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{i}]')
flt.append(''.join(f'[v{i}]' for i in range(len(starts)))+f'amix=inputs={len(starts)}:normalize=0,apad=whole_dur={D}[out]')
subprocess.run(['ffmpeg','-y','-loglevel','error',*inputs,'-filter_complex',';'.join(flt),'-map','[out]','-t',str(D),'build/voice.wav'],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','build/music.wav','-i','build/voice.wav','-filter_complex',
 '[0:a]lowpass=f=5000,volume=0.55[m];[1:a]asplit=2[vs][vm];[m][vs]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];[md][vm]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]',
 '-map','[a]','build/mix.wav'],check=True)
print('ok', D)
