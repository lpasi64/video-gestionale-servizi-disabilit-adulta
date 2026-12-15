# Video: gestionale per i servizi alla disabilità adulta

Video promozionale (2:25, 1920×1080, voce narrante e musica, senza sottotitoli) per centri diurni, comunità alloggio e servizi residenziali. Mostra il colloquio ICF-ADAT su [app.progettodivita.org](https://app.progettodivita.org) e la bozza di progetto («Già disponibile · si prova oggi»), poi il gestionale GestICare con cartella, diario dettato dall'educatore e verifiche («In costruzione · con gli enti pilota»), le quattro garanzie e i tre modi di adozione.

Persone, nomi e servizi nel video sono di esempio.

C'è anche una **seconda versione, per adulti e minori** (`PdV-APP_GestICare_adulti-e-minori.mp4`, sorgenti in `sorgente-adulti-minori/`). È lo stesso video, con in più una menzione degli altri destinatari: il titolo cita i servizi educativi e riabilitativi per i minori, una scena mostra la scelta del questionario nell'app (ICF-ADAT per gli adulti, ICF-VR per le disabilità complesse, ICF-Scuola per bambini e ragazzi) e nel gestionale compaiono anche minori e servizi per l'età evolutiva. Chiude con il logo GestICare. Anche questa si guarda online: [GestICare · Servizi per adulti e minori con disabilità](https://claude.ai/artifact/MZcwD35bBz92JhprHY5on2).

La pagina animata, con voce e musica, si guarda anche online: [GestICare · Servizi per la disabilità adulta](https://claude.ai/artifact/6YxgmRvZTfNs5Rdw4QJBPm).

- `PdV-APP_GestICare_disabilita-adulta.mp4`: il video finito.
- `sorgente/video.html`, `sorgente/timeline.js` e `sorgente/audio/narrazione.mp3`: la pagina animata con la sua traccia audio; aperta in un browser parte con il pulsante «Guarda il video».
- `sorgente/narr.json`: i testi della voce, una frase per scena; `sorgente/scenedur.json`: la durata di ogni scena in secondi.
- `sorgente/strumenti/`: gli script per rigenerare voce, musica e video.

## Rigenerare il video

Servono Python 3 con `edge-tts` e `numpy`, Node con Playwright e Chromium, e `ffmpeg`. Dalla cartella `sorgente` (per la seconda versione, da `sorgente-adulti-minori`, con gli stessi script di `../sorgente/strumenti/` e il nome del file finale cambiato):

```bash
python3 strumenti/genera_voce.py
```

```bash
python3 strumenti/musica_e_mix.py
```

```bash
node strumenti/registra_video.js
```

```bash
ffmpeg -y -i build/silent.mp4 -i build/mix.wav -af "loudnorm=I=-16:TP=-1.5:LRA=11" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest ../PdV-APP_GestICare_disabilita-adulta.mp4
```

Se si cambiano i testi in `narr.json`, le durate in `scenedur.json` vanno aggiornate a mano: in questa versione ogni scena dura quanto la sua frase più 1,6 secondi circa (vedi `build/vodur.json`).

### Versione con voce registrata

`PdV-APP_GestICare_adulti-e-minori_voce-registrata.mp4` (3:11) è la versione per adulti e minori letta da una voce registrata, con una musica di sottofondo diversa (pianoforte elettrico, generata da `sorgente/strumenti/musica_b_e_mix.py`). Il testo letto è quello di `sorgente-adulti-minori/copione-voce.md`, con piccole variazioni. La pagina online ora usa questa voce.

- `sorgente-adulti-minori/audio/narrazione-voce-registrata.mp3`: voce e musica già mescolate.
- `sorgente-adulti-minori/scenedur-voce-registrata.json`: la durata delle scene sul ritmo della voce; le animazioni vengono allungate o accorciate scena per scena.
- `sorgente-adulti-minori/voce-registrata.js`: da includere nella pagina prima di `timeline.js` per usare la voce registrata.

Per registrare il video con questa voce, da `sorgente-adulti-minori`:

```bash
SCN2=scenedur-voce-registrata.json node ../sorgente/strumenti/registra_video.js
```

```bash
ffmpeg -y -i build/silent.mp4 -i audio/narrazione-voce-registrata.mp3 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest ../PdV-APP_GestICare_adulti-e-minori_voce-registrata.mp4
```
