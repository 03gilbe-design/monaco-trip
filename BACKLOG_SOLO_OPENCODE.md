# Stato progetto & Backlog SOLO OpenCode + Script (Monaco 2026)

Data: 23 dicembre 2026
Repo: `C:\Users\Gilberto Bizzo\Documents\VIAGGIO_MONACO\sito` (`03gilbe-design/monaco-trip`)
Cartella Drive: `v13_Modulare`

## 1. Difetti e blocchi ancora aperti
1. Pack v13 non ancora estratto nella repo locale (manca `places.json` / `check_images.py` in locale).
2. Controllo link immagine non ancora eseguito su `places.json`.
3. SSH locale USB (`10.172.24.247`) ancora da sbloccare; **Tailscale** e gia attivo su `100.70.98.89` (`desktop-16uqv1b.tail3ac6bb.ts.net`, account `03gilbe@gmail.com`).
4. Google Drive Desktop non installato e Chrome Remote Desktop host non ancora configurato.
5. Verifica finale orari di dicembre (24-25-26 dic), costi e serate electronic/rock/punk.

## 2. Lavori fattibili con script (zero token AI)
- Validazione JSON: `python -m json.tool places.json`
- Controllo immagini: `python aggiorna_foto.py places.json`
- Cartella `img/` locale per sostituire link esterni fragili (`"img": "img/nome.jpg"`).
- Sync da Termux: `bash push_monaco.sh`
