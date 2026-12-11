// Comportements de la page : nuancier, filtres, visionneuse, bandeau, formulaire.

const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Nuancier : chaque carte change la couleur de la section ----------
const sectionNuancier = document.querySelector(".nuancier-section");
const cartes = [...document.querySelectorAll(".carte-teinte")];

function choisirTeinte(carte) {
  cartes.forEach((autre) => {
    const choisie = autre === carte;
    autre.setAttribute("aria-selected", choisie);
    autre.tabIndex = choisie ? 0 : -1;
    document.getElementById(autre.getAttribute("aria-controls")).hidden = !choisie;
  });
  sectionNuancier.dataset.teinte = carte.dataset.teinte;
}

cartes.forEach((carte, i) => {
  carte.addEventListener("click", () => choisirTeinte(carte));
  // Flèches gauche et droite pour passer d'une carte à l'autre
  carte.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const pas = e.key === "ArrowRight" ? 1 : -1;
    const suivante = cartes[(i + pas + cartes.length) % cartes.length];
    choisirTeinte(suivante);
    suivante.focus();
  });
});

// ---------- Filtres des réalisations ----------
const filtres = [...document.querySelectorAll(".filtre")];
const projets = [...document.querySelectorAll(".projet")];

filtres.forEach((filtre) => {
  filtre.addEventListener("click", () => {
    filtres.forEach((f) => f.setAttribute("aria-pressed", f === filtre));
    const choix = filtre.dataset.filtre;
    projets.forEach((p) => { p.hidden = choix !== "tout" && p.dataset.type !== choix; });
  });
});

// ---------- Visionneuse : toutes les photos d'un projet ----------
const visionneuse = document.querySelector(".visionneuse");
const imageVisionneuse = visionneuse.querySelector(".visionneuse-image");
const titreVisionneuse = visionneuse.querySelector("#visionneuse-titre");
const compteVisionneuse = visionneuse.querySelector(".visionneuse-compte");
let photos = [];
let position = 0;

function afficherPhoto() {
  imageVisionneuse.src = `img/projets/${photos[position]}-grand.webp`;
  imageVisionneuse.alt = `${titreVisionneuse.textContent}, photo ${position + 1}`;
  compteVisionneuse.textContent = `${position + 1} sur ${photos.length}`;
}

document.querySelectorAll(".projet-bouton").forEach((bouton) => {
  bouton.setAttribute("aria-label", `Voir les photos : ${bouton.dataset.titre}`);
  bouton.addEventListener("click", () => {
    photos = bouton.dataset.photos.split(",");
    position = 0;
    titreVisionneuse.textContent = bouton.dataset.titre;
    afficherPhoto();
    visionneuse.showModal();
  });
});

visionneuse.querySelectorAll("[data-sens]").forEach((bouton) => {
  bouton.addEventListener("click", () => {
    position = (position + Number(bouton.dataset.sens) + photos.length) % photos.length;
    afficherPhoto();
  });
});
visionneuse.querySelector(".visionneuse-fermer").addEventListener("click", () => visionneuse.close());
visionneuse.addEventListener("click", (e) => { if (e.target === visionneuse) visionneuse.close(); });

// ---------- Bandeau : il penche selon la vitesse du défilement ----------
const piste = document.querySelector(".bandeau-piste");
if (piste && !mouvementReduit) {
  let dernierY = window.scrollY;
  let penche = 0;
  function suivreVitesse() {
    const vitesse = window.scrollY - dernierY;
    dernierY = window.scrollY;
    penche += (Math.max(-12, Math.min(12, vitesse * 0.4)) - penche) * 0.12;
    piste.style.setProperty("--penche-vitesse", `${penche.toFixed(2)}deg`);
    requestAnimationFrame(suivreVitesse);
  }
  requestAnimationFrame(suivreVitesse);
}

// ---------- Formulaire : vérifie les champs obligatoires avant l'envoi ----------
const formulaire = document.querySelector(".bon");
const erreur = formulaire.querySelector(".bon-erreur");

// La page de remerciement suit l'adresse du site affiché (aussi sur un aperçu)
formulaire.querySelector('[name="_next"]').value = new URL("merci.html", window.location.href).href;

formulaire.addEventListener("submit", (e) => {
  const manquants = [...formulaire.querySelectorAll("[required]")].filter((champ) => !champ.value.trim());
  formulaire.querySelectorAll("[required]").forEach((champ) => {
    champ.setAttribute("aria-invalid", manquants.includes(champ));
  });
  if (manquants.length) {
    e.preventDefault();
    erreur.hidden = false;
    manquants[0].focus();
  }
});
