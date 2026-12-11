"""Prépare les images du site à partir des photos récupérées sur yvonpeintre.ca.

Utilisation : python outils/preparer-images.py <dossier des photos d'origine>

Chaque photo est enregistrée en WebP en deux tailles (grande et petite),
dans img/projets. Le logo blanc d'origine sert aussi à faire une version noire.
"""
import sys
from pathlib import Path

from PIL import Image

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / "img" / "projets"

# Nom dans le site : fichier d'origine
PHOTOS = {
    "porte-eglise-1": "Peinture-decorative-sur-mesure-3-scaled.webp",
    "porte-eglise-2": "entreprise-de-peinture-Montreal-2.webp",
    "porte-eglise-3": "entreprise-de-peinture-a-Montreal-6.webp",
    "porte-eglise-4": "peinture-a-Montreal-4.webp",
    "clocher-1": "peinture-a-Montreal-3.webp",
    "clocher-2": "entreprise-de-peinture-a-Montreal-5.webp",
    "clocher-3": "entreprise-de-peinture-Montreal-1.webp",
    "plex-1": "entreprise-de-peinture-Montreal-5.webp",
    "plex-2": "entreprise-de-peinture-a-Montreal-12.webp",
    "plex-3": "peinture-a-Montreal-10.webp",
    "lucarnes-1": "entreprise-de-peinture-Montreal-1-1.webp",
    "lucarnes-2": "entreprise-de-peinture-a-Montreal-7.webp",
    "lucarnes-3": "peinture-a-Montreal-5.webp",
    "lucarnes-nb": "Entreprise-de-peinture-professionnelle-a-Montreal.webp",
    "pierre-1": "entreprise-de-peinture-Montreal-3.webp",
    "pierre-2": "entreprise-de-peinture-a-Montreal-8.webp",
    "pierre-3": "peinture-a-Montreal-6.webp",
    "hino-1": "entreprise-de-peinture-a-Montreal-9.webp",
    "hino-2": "peinture-a-Montreal-7.webp",
    "hino-3": "entreprise-de-peinture-Montreal-1-2.webp",
    "garage-1": "entreprise-de-peinture-a-Montreal-3-scaled.webp",
    "garage-2": "peinture-a-Montreal-9.webp",
    "silos-1": "entreprise-de-peinture-Montreal-1-4.webp",
    "silos-2": "entreprise-de-peinture-a-Montreal-13.webp",
    "silos-3": "peinture-a-Montreal-11.webp",
    "silos-4": "Travaux-de-peinture-exterieure-a-Montreal-1.webp",
    "concession-1": "entreprise-de-peinture-Montreal.webp",
    "concession-2": "entreprise-de-peinture-a-Montreal-4.webp",
    "concession-3": "peinture-a-Montreal-2.webp",
    "concession-4": "entreprise-de-peinture-Montreal-1-3.webp",
    "interieur-1": "entreprise-de-peinture-Montreal-4.webp",
    "interieur-2": "entreprise-de-peinture-a-Montreal-10.webp",
    "interieur-3": "peinture-a-Montreal-8.webp",
    "interieur-4": "peinture-Montreal-scaled.webp",
    "bardeau-1": "Peintre-professionnel-a-Montreal-3-scaled.webp",
    "entrepot-1": "Peintre-en-batiment-Montreal.webp",
}

GRANDE = 1400
PETITE = 720


def enregistrer(image, nom, taille, largeur):
    copie = image.copy()
    copie.thumbnail((largeur, largeur * 2))
    copie.save(SORTIE / f"{nom}-{taille}.webp", "WEBP", quality=78, method=6)


def main():
    if len(sys.argv) != 2:
        sys.exit("Indiquez le dossier des photos d'origine.")
    source = Path(sys.argv[1])
    SORTIE.mkdir(parents=True, exist_ok=True)

    for nom, fichier in PHOTOS.items():
        with Image.open(source / fichier) as image:
            image = image.convert("RGB")
            enregistrer(image, nom, "grand", min(GRANDE, image.width))
            enregistrer(image, nom, "petit", PETITE)

    # Logo : l'original est blanc sur fond transparent
    with Image.open(source / "les-entreprises-de-peintres-yvon-pelletier-incpng-Quebec-1.png") as logo:
        logo = logo.convert("RGBA")
        logo = logo.crop(logo.getbbox())
        logo.save(RACINE / "img" / "logo-blanc.png", optimize=True)
        noir = Image.new("RGBA", logo.size, (22, 21, 19, 255))
        noir.putalpha(logo.split()[3])
        noir.save(RACINE / "img" / "logo-noir.png", optimize=True)


if __name__ == "__main__":
    main()
