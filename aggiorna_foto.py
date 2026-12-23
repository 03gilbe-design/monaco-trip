#!/usr/bin/env python3
"""Compatibilità con il comando storico `python aggiorna_foto.py places.json`.

Esegue lo stesso controllo di check_images.py (immagini locali e URL esterni).
"""
from check_images import main

if __name__ == "__main__":
    raise SystemExit(main())
