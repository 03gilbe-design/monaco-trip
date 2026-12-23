#!/data/data/com.termux/files/usr/bin/bash
set -e
REPO="$HOME/monaco-copia"
DL="$HOME/storage/downloads/places.json"

if [ ! -f "$DL" ]; then
  echo "File non trovato: $DL"
  exit 1
fi

python -m json.tool "$DL" > /dev/null
cp "$DL" "$REPO/places.json"
cd "$REPO"
git add places.json
git commit -m "aggiornamento places $(date +%d-%m)" || echo "Nessuna modifica da committare"
git push
echo "Sync completato!"
