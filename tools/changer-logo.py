#!/usr/bin/env python3
"""Remplace le logo de RéviseBF partout (icône de l'application, écran d'ouverture, favicon Google, iPhone).

Utilisation (depuis la racine du projet) :
    pip install pillow
    python3 tools/changer-logo.py chemin/vers/nouveau-logo.png

Le logo doit être carré (idéalement 1024 x 1024 px, PNG). Le script écrit dans public/ :
    icon-512.png, icon-192.png, apple-touch-icon.png (180), favicon.png (64)
"""
import sys
from pathlib import Path
from PIL import Image

if len(sys.argv) != 2:
    sys.exit(__doc__)
logo = Image.open(sys.argv[1]).convert("RGBA")
w, h = logo.size
cote = min(w, h)  # recadrage carré au centre si le logo n'est pas parfaitement carré
logo = logo.crop(((w - cote) // 2, (h - cote) // 2, (w + cote) // 2, (h + cote) // 2))
public = Path(__file__).resolve().parent.parent / "public"
for nom, taille in [("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180), ("favicon.png", 64)]:
    img = logo.resize((taille, taille), Image.LANCZOS)
    if nom == "apple-touch-icon.png":  # iPhone n'aime pas la transparence : fond blanc
        fond = Image.new("RGB", img.size, "white"); fond.paste(img, mask=img.split()[3]); img = fond
    img.save(public / nom, optimize=True)
    print("écrit", public / nom)
