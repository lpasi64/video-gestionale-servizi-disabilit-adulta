# Musica alternativa: piano elettrico in Fa maggiore, 84 bpm, basso morbido e shaker leggero.
# Uso: dopo musica_e_mix.py (che crea build/voice.wav), dalla stessa cartella: python3 ../sorgente/strumenti/musica_b_e_mix.py
import numpy as np, wave, json, subprocess
durs=json.load(open('scenedur.json')); D=sum(durs); sr=44100; n=int(sr*D)
rng=np.random.default_rng(7)
def f(m): return 440*2**((m-69)/12)
beat=60/84; bar=4*beat
# F - C/E - Dm - Bb ; poi F - Am - Bb - C
prog=[(41,[65,69,72,77]),(40,[64,67,72,76]),(38,[62,65,69,74]),(34,[62,65,70,74]),
      (41,[65,69,72,77]),(45,[64,69,72,76]),(34,[62,65,70,74]),(36,[64,67,70,72])]
L=np.zeros(n); R=np.zeros(n)
def add(buf,st,sig):
    if st>=n: return
    e=min(n,st+len(sig)); buf[st:e]+=sig[:e-st]
def epiano(fr,dur,vel):
    t=np.arange(int(dur*sr))/sr
    mod=np.sin(2*np.pi*fr*t)*1.2*np.exp(-t*4)
    s=np.sin(2*np.pi*fr*t+mod)*np.exp(-t*1.1)+0.15*np.sin(2*np.pi*2*fr*t)*np.exp(-t*3)
    return vel*s*np.minimum(1,t/0.004)
def bass(fr,dur):
    t=np.arange(int(dur*sr))/sr
    s=np.sin(2*np.pi*fr*t)+0.3*np.sin(2*np.pi*2*fr*t)
    return 0.42*s*np.minimum(1,t/0.02)*np.clip((dur-t)/0.15,0,1)
def shaker(dur,vel):
    k=int(dur*sr); t=np.arange(k)/sr; x=rng.standard_normal(k)
    x=np.diff(x,prepend=0); x=np.diff(x,prepend=0)
    return vel*0.05*x*np.exp(-t*40)
nb=int(D/bar)+1
for b in range(nb):
    root,ch=prog[b%8]; s0=b*bar
    # piano: accordo sul primo tempo, ribattuto in levare
    for k,(off,vel) in enumerate([(0,0.22),(1.5,0.12),(2.5,0.15),(3.5,0.10)]):
        for j,m in enumerate(ch):
            sig=epiano(f(m),2.6,vel*(1 if j else 1.1))
            pan=0.35+0.3*j/3
            add(L,int((s0+off*beat+0.008*j)*sr),sig*(1-pan)); add(R,int((s0+off*beat+0.008*j)*sr),sig*pan)
    # melodia lieve ogni due battute
    if b%2==1:
        for q,m in enumerate([ch[2]+12,ch[3]+12,ch[1]+12]):
            sig=epiano(f(m),1.8,0.07); add(L,int((s0+(q+1)*beat)*sr),sig*0.4); add(R,int((s0+(q+1)*beat)*sr),sig*0.6)
    for q,off in enumerate([0,2,2.75]):
        sig=bass(f(root if q<2 else root+7),beat*(1.9 if q==0 else 0.7)); add(L,int((s0+off*beat)*sr),sig); add(R,int((s0+off*beat)*sr),sig)
    if b>=2:
        for e in range(8):
            sig=shaker(0.12,1.0 if e%2 else 0.5); add(L,int((s0+e*beat/2)*sr),sig*0.6); add(R,int((s0+e*beat/2)*sr),sig)
out=np.stack([L,R],1)
for d,g in [(0.173,0.25),(0.251,0.18)]:
    k=int(d*sr); y=out.copy(); y[k:]+=out[:-k][:, ::-1]*g; out=y
fade=np.ones(n); fade[:3*sr]=np.linspace(0,1,3*sr); fade[-5*sr:]=np.linspace(1,0,5*sr)
out=out*fade[:,None]; out=out/np.max(np.abs(out))*0.4
w=wave.open('build/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','build/music.wav','-i','build/voice.wav','-filter_complex',
 '[0:a]lowpass=f=6000,volume=0.5[m];[1:a]asplit=2[vs][vm];[m][vs]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];[md][vm]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]',
 '-map','[a]','build/mix.wav'],check=True)
print('ok',D)
