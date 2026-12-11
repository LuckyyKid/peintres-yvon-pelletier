# Peintres Yvon Pelletier

Site d'une page pour Les Entreprises de Peintres Yvon Pelletier inc., peintre en bâtiment à Montréal (licence RBQ 2436-6700-26).
Site statique : HTML, CSS et JavaScript simples, sans outil de compilation. Le code appartient au client.

## Voir le site en local

```bash
python -m http.server 8000
```

Puis ouvrir http://localhost:8000 dans le navigateur. La page s'ouvre aussi en double-cliquant sur `index.html`, mais le formulaire et le pot en 3D marchent mieux avec le petit serveur.

## Déployer sur Vercel

1. Importer le dépôt dans Vercel (New Project).
2. Framework preset : **Other**. Aucune commande de build, dossier de sortie : la racine.
3. Domaine prévu : `www.yvonpeintre.ca` (utilisé dans `index.html`, `robots.txt` et `sitemap.xml`).

## La demande de soumission

Le formulaire est envoyé par **FormSubmit** (gratuit, sans compte) à `yvon@yvonpeintre.com`.

**Activation obligatoire au premier envoi.** La première demande envoyée depuis le site en ligne n'est pas transmise : FormSubmit envoie d'abord un courriel « Activate Form » à `yvon@yvonpeintre.com`. Il faut cliquer sur le lien d'activation ; les demandes suivantes arrivent ensuite normalement. Faire un envoi d'essai juste après la mise en ligne et vérifier les pourriels.

Après l'envoi, le visiteur arrive sur `merci.html`.

## Où trouver quoi

| Fichier | Rôle |
|---|---|
| `index.html` | Toute la page et son contenu (services, projets, avis, coordonnées) |
| `css/styles.css` | Le style ; les couleurs et les tailles sont en haut du fichier |
| `js/site.js` | Nuancier, filtres, visionneuse des photos, bandeau, formulaire |
| `js/scene.js` | Le pot de peinture en 3D du haut de page ; les réglages sont en haut |
| `lib/base3d.js` | Base commune de la scène 3D (lumière, ombres, reflets) |
| `lib/three.min.js`, `lib/RoomEnvironment.js` | three.js r147 (licence MIT) |
| `img/projets/` | Photos de chantier en deux tailles (`-grand` et `-petit`) |
| `outils/preparer-images.py` | Refait les images à partir des photos d'origine |
| `DESIGN.md` | Les choix de design et les règles à garder |

## Ajouter un projet

1. Ajouter la photo d'origine dans le dictionnaire `PHOTOS` de `outils/preparer-images.py`, puis lancer `python outils/preparer-images.py <dossier des photos>`.
2. Copier un bloc `<li class="projet">` dans la section « Le mur du chantier » de `index.html`, changer le titre, le type (`maisons`, `patrimoine`, `commerces` ou `industriel`) et la liste des photos.
3. Mettre à jour le nombre affiché sur les filtres.

## Provenance du contenu

Textes, services, avis, photos et logo : site actuel du client (yvonpeintre.ca) et ancien site (yvonpeintre.com). Rabais CAA : fiche CAA-Québec de l'entreprise. Aucun chiffre n'a été inventé.
