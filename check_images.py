#!/usr/bin/env python3
"""Valida places.json e controlla tutte le immagini (locali, http/https) di ogni luogo/evento.

Uso: python check_images.py [places.json]
Stampa solo i problemi [KO] e un riepilogo finale. Exit code 1 se trova KO.
"""
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

IMG_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg")


def iter_places(data):
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        if isinstance(data.get("luoghi"), list):
            return data["luoghi"]
        if isinstance(data.get("places"), list):
            return data["places"]
    return []


def check_remote(url: str, timeout: int = 10):
    headers = {"User-Agent": "Mozilla/5.0 (compatible; MonacoTripChecker/1.0)"}
    for method in ("HEAD", "GET"):
        req = urllib.request.Request(url, method=method, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                status = getattr(resp, "status", 200)
                if 200 <= status < 400:
                    return True, None
                return False, f"status={status}"
        except urllib.error.HTTPError as e:
            if method == "HEAD" and e.code in (400, 403, 405, 501):
                continue
            return False, f"status={e.code}"
        except Exception as e:
            return False, str(e)
    return False, "HEAD/GET falliti"


def check_image(value: str, base_dir: Path):
    if not value:
        return False, "immagine mancante"
    if value.startswith(("http://", "https://")):
        return check_remote(value)
    path = (base_dir / value).resolve()
    if not path.is_file():
        return False, f"file non trovato: {path}"
    if path.stat().st_size == 0:
        return False, f"file vuoto: {path}"
    return True, None


def main():
    arg = sys.argv[1] if len(sys.argv) > 1 else "places.json"
    places_path = Path(arg)
    if not places_path.is_file():
        alt = Path(__file__).resolve().parent / places_path
        if alt.is_file():
            places_path = alt
        else:
            print(f"[KO] File non trovato: {arg}")
            return 1
    base_dir = places_path.resolve().parent

    try:
        with places_path.open("r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception as e:
        print(f"[KO] JSON non valido in {places_path}: {e}")
        return 1

    places = iter_places(data)
    if not places:
        print(f"[KO] Nessun elenco 'luoghi' trovato in {places_path}")
        return 1

    ko = 0
    checked = 0
    for idx, place in enumerate(places):
        if not isinstance(place, dict):
            ko += 1
            print(f"[KO] voce {idx}: non è un oggetto")
            continue
        name = place.get("nome") or place.get("id") or f"voce {idx}"
        img = str(place.get("img") or "").strip()
        ok, err = check_image(img, base_dir)
        checked += 1
        if not ok:
            ko += 1
            print(f"[KO] {name} (img) -> {err} | {img or '(vuoto)'}")

    print(f"Controllo immagini: {checked} immagini verificate, {ko} KO, {checked - ko} OK")
    return 1 if ko else 0


if __name__ == "__main__":
    sys.exit(main())
