# DESIGN.md : Peintres Yvon Pelletier

```
couleurs   appret #F2EEE5 · appret-fonce #E4DED1 · encre #161513 · encre-douce #4A4640
           ciel #3D84D6 · ciel-fonce #2F70BE · ruban #E8DCB5
nuancier   interieur #E2D2AC · exterieur #2F5FA8 · decoratif #9C3B2A · reste #3F6B55
polices    Anybody (titres, largeur variable) · Public Sans (texte) · Caveat (notes sur ruban)
tailles    14 · 16 · 19 · 24 · 36 · 56 · 88 · prénom géant 33vw
arrondis   3px (papier) · pilule (boutons et filtres)
```

## Concept

Le site est construit comme le mur d'atelier du peintre : un mur apprêté où les photos de chantier sont collées au ruban de masquage, des notes écrites à la main sur le ruban, un nuancier pour choisir le service, et un pot de peinture au centre.

L'ancre : les vraies photos de l'équipe sont des photos de téléphone, grand angle, au soleil. Dans une mise en page de luxe, elles feraient amateur ; collées au mur comme des tirages de chantier, elles deviennent la preuve.

## Registre

Services locaux, références n° 1 et 2, registre vivant. Personnalité « entre les deux » : une entreprise familiale de 30 ans, recommandée par CAA, avec une vraie touche d'artiste (murales, trompe-l'œil). Structure classique et rassurante, un seul geste fort : le pot en 3D.

## Ambiance et couleurs

- Le bleu vient du ciel des photos de chantier ; le blanc d'apprêt, de la peinture elle-même ; le noir, du logo.
- Le nuancier a ses quatre teintes ; la section prend la couleur de la carte choisie.
- Pas d'orange de chantier par réflexe : les nacelles orange sont déjà dans les photos.

## Composants

- **Pot de peinture 3D** (three.js) : étiquette noire avec le vrai logo, bande bleue, coulures de peinture blanche, anse rabattue. Tombe à l'arrivée, tourne au défilement, penche avec la souris, petit saut toutes les 6,5 s.
- **Photo collée** : tirage à bordure crème, bout de ruban en haut, légère inclinaison, ombre vers le bas à droite.
- **Note sur ruban** : ruban de masquage aux bouts déchirés, texte en Caveat.
- **Nuancier** : quatre cartes en éventail autour d'un rivet ; onglets accessibles au clavier (flèches).
- **Bon de soumission** : feuille de papier collée par deux rubans, champs soulignés.

## Mise en page

Haut de page bleu (couches : photos, prénom géant, pot, texte), bandeau noir, nuancier en couleur, mur crème, Yvon sur noir, avis sur apprêt, soumission sur bleu, pied noir avec le logo géant.

## À faire

- Garder une seule direction de lumière : en haut à gauche, ombres vers le bas à droite.
- Utiliser seulement de vraies photos de l'équipe.
- Écrire les notes de ruban courtes, comme un peintre les écrirait.

## À ne pas faire

- Pas de photo de banque d'images (le site actuel en contient quelques-unes : elles ont été écartées).
- Pas de faux avant et après, pas de chiffre inventé.
- Pas de verre dépoli : rien ne bouge derrière les cartes.

## Téléphone

Le pot passe au-dessus du titre ; les projets et les avis se font glisser du doigt ; la barre garde seulement le logo et le téléphone.
