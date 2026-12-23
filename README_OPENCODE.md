# Monaco 2026 · Sito + Area aggiornamenti

Repo: `03gilbe-design/monaco-trip` · Sito: **https://03gilbe-design.github.io/monaco-trip/**

## Struttura
- `index.html`, `styles.css`, `app.js`: guida interattiva (luoghi, itinerari, mappa, dritte, scelti condivisibili).
- `places.json`: dati del sito (`luoghi`, `itinerari`, `dritte`). È la fonte caricata da `app.js`; `dati.js` resta solo come fallback offline.
- `aggiungi.html`: pagina di gestione per aggiungere/modificare eventi, luoghi, foto e GIF.
- `check_images.py` / `aggiorna_foto.py`: validano `places.json` e verificano che tutte le immagini esistano.
- `img/`: foto e GIF nuove caricate dalla pagina di gestione.

## Aggiungere un evento / foto / GIF (dal browser, anche telefono)
1. Apri **https://03gilbe-design.github.io/monaco-trip/aggiungi.html**.
2. Crea una volta un token GitHub fine-grained: <https://github.com/settings/personal-access-tokens/new>
   - Repository access: `03gilbe-design/monaco-trip`
   - Permissions → Contents: **Read and write**
3. Incolla il token e premi «Salva token in questo browser».
4. Compila i campi, scegli foto o GIF (le GIF animate vengono caricate senza ricodifica) e premi «Pubblica sul sito».
5. GitHub Pages si aggiorna in circa 1 minuto.

In alternativa si possono modificare a mano `places.json` e caricare i file in `img/`, poi commit e push su `main`.

## Controlli locali
```powershell
python -m json.tool places.json > $null
python check_images.py places.json
python aggiorna_foto.py places.json
```

## Sync rapido da Termux
`push_monaco.sh` valida `places.json`, committa e fa push (modificare il path `REPO` se diverso da `$HOME/monaco-copia`).
