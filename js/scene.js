// Le pot de peinture du haut de page, en 3D.
// Il tombe à l'arrivée, tourne avec le défilement, penche avec la souris,
// et refait un petit saut de temps en temps.

// ---------- Réglages ----------
const REGLAGES = {
  exposition: 0.75,
  lumiere: 1.25,
  ombre: 0.22,
  champ: 24,
  couleurPeinture: 0xf2eee5,   // blanc d'apprêt qui coule du couvercle
  couleurEtiquette: "#161513",
  couleurBande: "#3D84D6",
  tourParPixel: 0.0035,        // rotation par pixel défilé
  pauseEntreSauts: 6.5,        // secondes
};

(function () {
  const conteneur = document.getElementById("scene-pot");
  if (!conteneur || !window.THREE || !window.creerScene3D) return;

  const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let base;
  try {
    base = creerScene3D(conteneur, { ...REGLAGES, surRedimension: placer });
  } catch (e) {
    return; // pas de WebGL : la page reste lisible sans le pot
  }
  const { renderer, scene, camera, sol, mur } = base;

  const RAYON = 1;
  const HAUTEUR = 2.2;
  const HAUT = HAUTEUR / 2;

  // ---------- Matières ----------
  const stries = textureCanevas(512, 512, (ctx, l, h) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, l, h);
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},0,${Math.random() * 0.25})`;
      ctx.fillRect(0, y, l, 1);
    }
  });
  const acier = new THREE.MeshStandardMaterial({
    color: 0xc8cbcf, metalness: 1, roughness: 0.42, roughnessMap: stries,
  });
  const peinture = new THREE.MeshPhysicalMaterial({
    color: REGLAGES.couleurPeinture, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15,
  });

  // Étiquette : dessinée sur un canevas, refaite quand le logo et les polices sont prêts
  const L = 4096, H = 1436;
  const etiquetteCanevas = document.createElement("canvas");
  etiquetteCanevas.width = L; etiquetteCanevas.height = H;
  const etiquette = new THREE.CanvasTexture(etiquetteCanevas);
  etiquette.encoding = THREE.sRGBEncoding;
  etiquette.anisotropy = 8;

  // Carte métal et rugosité : bleu = métal, vert = rugosité
  const metalRugosite = textureCanevas(64, H, (ctx, l, h) => {
    ctx.fillStyle = "rgb(0,150,0)";
    ctx.fillRect(0, 0, l, h);
    ctx.fillStyle = "rgb(0,90,255)";
    ctx.fillRect(0, 0, l, 60);
    ctx.fillRect(0, h - 60, l, 60);
  });

  const relief = textureCanevas(1024, 256, (ctx, l, h) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, l, h);
    ajouterGrain(ctx, l, h, 60);
  });

  function dessinerEtiquette(logo) {
    const ctx = etiquetteCanevas.getContext("2d");
    // Acier en haut et en bas, papier noir au centre
    ctx.fillStyle = "#b9bcc0";
    ctx.fillRect(0, 0, L, H);
    ctx.fillStyle = REGLAGES.couleurEtiquette;
    ctx.fillRect(0, 60, L, H - 120);

    // Bande bleue
    ctx.fillStyle = REGLAGES.couleurBande;
    ctx.fillRect(0, 1010, L, 56);

    // Logo de face (u = 0,5 : face à la caméra quand le pot est tourné d'un demi-tour)
    if (logo) {
      const largeur = 1250;
      const hauteur = largeur * logo.naturalHeight / logo.naturalWidth;
      ctx.drawImage(logo, L / 2 - largeur / 2, 420, largeur, hauteur);
    }

    ctx.fillStyle = "#F2EEE5";
    ctx.textAlign = "center";
    ctx.font = "800 72px Anybody, 'Arial Narrow', sans-serif";
    ctx.fillText("INTÉRIEUR   EXTÉRIEUR   DÉCORATIF", L / 2, 1180);
    ctx.font = "600 46px 'Public Sans', sans-serif";
    ctx.fillText("Peintres en bâtiment, Montréal", L / 2, 1270);

    // Dos du pot : les renseignements, comme sur un vrai pot
    ctx.textAlign = "left";
    ctx.font = "600 44px 'Public Sans', sans-serif";
    const lignes = [
      "Les Entreprises de Peintres Yvon Pelletier inc.",
      "1678, rue Logan, Montréal",
      "Licence RBQ 2436-6700-26",
      "514 521-7543",
    ];
    lignes.forEach((ligne, i) => ctx.fillText(ligne, 260, 480 + i * 70));
    ctx.font = "800 120px Anybody, 'Arial Narrow', sans-serif";
    ctx.fillText("3,78 L", 3250, 720);

    // Coulures et traces de pinceau laissées par le peintre
    ctx.fillStyle = "rgba(242,238,229,.9)";
    [[2700, 60, 26, 260], [1350, 60, 18, 130], [3560, 60, 30, 380]].forEach(([x, y, l, h]) => {
      ctx.beginPath();
      ctx.moveTo(x - l, y);
      ctx.quadraticCurveTo(x - l * 0.4, y + h * 0.6, x - l * 0.2, y + h);
      ctx.arc(x, y + h, l * 0.45, Math.PI, 0, true);
      ctx.quadraticCurveTo(x + l * 0.4, y + h * 0.6, x + l, y);
      ctx.fill();
    });
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 14; i++) {
      ctx.fillRect(900 + Math.random() * 200, 90 + i * 3 + Math.random() * 6, 220 + Math.random() * 160, 2);
    }
    ctx.globalAlpha = 1;
    ajouterGrain(ctx, L, H, 18);
    etiquette.needsUpdate = true;
  }
  dessinerEtiquette(null);

  const logo = new Image();
  logo.src = "img/logo-blanc.png";
  Promise.all([
    logo.decode().catch(() => null),
    document.fonts ? document.fonts.ready : Promise.resolve(),
  ]).then(() => dessinerEtiquette(logo.complete && logo.naturalWidth ? logo : null));

  const corpsMatiere = new THREE.MeshPhysicalMaterial({
    map: etiquette,
    metalness: 1,
    metalnessMap: metalRugosite,
    roughness: 1,
    roughnessMap: metalRugosite,
    bumpMap: relief,
    bumpScale: 0.002,
    clearcoat: 0.3,
    clearcoatRoughness: 0.5,
  });

  // ---------- Le pot ----------
  const pot = new THREE.Group();
  const ombre = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

  pot.add(ombre(new THREE.Mesh(new THREE.CylinderGeometry(RAYON, RAYON, HAUTEUR, 128, 1, true), corpsMatiere)));

  // Rebords roulés en haut et en bas
  const rebordHaut = ombre(new THREE.Mesh(new THREE.TorusGeometry(RAYON, 0.05, 20, 128), acier));
  rebordHaut.rotation.x = Math.PI / 2;
  rebordHaut.position.y = HAUT;
  pot.add(rebordHaut);
  const rebordBas = ombre(new THREE.Mesh(new THREE.TorusGeometry(RAYON - 0.005, 0.04, 20, 128), acier));
  rebordBas.rotation.x = Math.PI / 2;
  rebordBas.position.y = -HAUT + 0.02;
  pot.add(rebordBas);

  // Couvercle avec sa rainure
  const couvercle = ombre(new THREE.Mesh(new THREE.CylinderGeometry(RAYON - 0.03, RAYON - 0.03, 0.05, 128), acier));
  couvercle.position.y = HAUT - 0.005;
  pot.add(couvercle);
  const rainure = ombre(new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.03, 16, 128), acier));
  rainure.rotation.x = Math.PI / 2;
  rainure.position.y = HAUT + 0.02;
  pot.add(rainure);

  // Peinture restée dans la rainure, sur une partie du tour seulement
  const restant = ombre(new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.034, 16, 64, 2.3), peinture));
  restant.rotation.x = Math.PI / 2;
  restant.rotation.z = 2.2;
  restant.position.y = HAUT + 0.025;
  pot.add(restant);

  // Coulures en relief qui partent du rebord (angle, longueur, épaisseur)
  [[Math.PI + 0.62, 0.42, 0.055], [Math.PI - 1.05, 0.22, 0.04], [Math.PI + 1.62, 0.62, 0.065]].forEach(([angle, longueur, epaisseur]) => {
    const coulure = ombre(new THREE.Mesh(new THREE.CapsuleGeometry(epaisseur, longueur, 8, 16), peinture));
    coulure.position.set(Math.sin(angle) * RAYON, HAUT - longueur / 2 - 0.02, Math.cos(angle) * RAYON);
    coulure.rotation.y = angle;
    coulure.scale.z = 0.45;
    pot.add(coulure);
    const goutte = ombre(new THREE.Mesh(new THREE.SphereGeometry(epaisseur * 1.5, 16, 12), peinture));
    goutte.position.set(Math.sin(angle) * (RAYON + 0.01), HAUT + 0.02, Math.cos(angle) * (RAYON + 0.01));
    goutte.scale.set(1.4, 0.6, 1.2);
    goutte.rotation.y = angle;
    pot.add(goutte);
  });

  // Anse en fil d'acier, rabattue vers l'arrière
  const anse = new THREE.Group();
  const courbe = new THREE.CatmullRomCurve3(
    Array.from({ length: 13 }, (_, i) => {
      const a = Math.PI * (i / 12);
      return new THREE.Vector3(-Math.cos(a) * (RAYON + 0.06), Math.sin(a) * 1.05, 0);
    })
  );
  anse.add(ombre(new THREE.Mesh(new THREE.TubeGeometry(courbe, 64, 0.022, 10), acier)));
  anse.position.y = HAUT - 0.25;
  anse.rotation.x = -1.15;
  pot.add(anse);
  [-1, 1].forEach((cote) => {
    const oreille = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 24), acier));
    oreille.rotation.z = Math.PI / 2;
    oreille.position.set(cote * (RAYON + 0.01), HAUT - 0.25, 0);
    pot.add(oreille);
  });

  const support = new THREE.Group(); // sert au saut et à l'écrasement
  support.add(pot);
  scene.add(support);
  sol.position.y = -HAUT - 0.06;

  // ---------- Placement selon l'écran ----------
  const telephone = () => window.innerWidth < 860;
  function placer() {
    if (telephone()) {
      support.position.x = 0.7;
      camera.position.set(0, 1.4, 11.5);
    } else {
      support.position.x = 1.45;
      camera.position.set(0, 1.5, 11);
    }
    camera.lookAt(0, 0.25, 0);
    mur.position.z = -2.6;
  }
  base.ajuster();

  // ---------- Mouvement ----------
  const souris = { x: 0, y: 0 };
  const penche = { x: 0, z: 0 };
  window.addEventListener("pointermove", (e) => {
    souris.x = e.clientX / window.innerWidth - 0.5;
    souris.y = e.clientY / window.innerHeight - 0.5;
  });

  const rebond = (p) => {
    // chute avec deux petits rebonds
    if (p < 0.6) return 1 - (p / 0.6) ** 2;
    if (p < 0.85) { const q = (p - 0.725) / 0.125; return 0.08 * (1 - q * q); }
    const q = (p - 0.925) / 0.075; return 0.02 * (1 - q * q);
  };
  const adoucir = (p) => p * p * (3 - 2 * p);

  let depart = performance.now();
  let visible = true;
  new IntersectionObserver(([entree]) => { visible = entree.isIntersecting; }).observe(conteneur);

  function image(maintenant) {
    const t = (maintenant - depart) / 1000;
    let hauteur = 0;
    let ecrase = 1;
    let tourSaut = 0;

    if (!mouvementReduit) {
      if (t < 1.3) {
        hauteur = Math.max(0, rebond(t / 1.3)) * 4.5;
      } else {
        // Petit saut au repos : 1,2 s de geste, puis une longue pause
        const cycle = (t - 1.3) % (REGLAGES.pauseEntreSauts + 1.2);
        if (cycle > REGLAGES.pauseEntreSauts) {
          const p = (cycle - REGLAGES.pauseEntreSauts) / 1.2;
          if (p < 0.12) ecrase = 1 - 0.05 * Math.sin((p / 0.12) * Math.PI);
          else if (p < 0.82) {
            const q = (p - 0.12) / 0.7;
            hauteur = Math.sin(q * Math.PI) * 0.45;
            tourSaut = adoucir(q) * Math.PI * 0.5;
          } else {
            ecrase = 1 - 0.07 * Math.sin(((p - 0.82) / 0.18) * Math.PI);
            tourSaut = Math.PI * 0.5;
          }
        }
      }
    }

    // Tour complet du dernier saut gardé pour ne pas revenir en arrière d'un coup
    const sautsFaits = Math.max(0, Math.floor((t - 1.3) / (REGLAGES.pauseEntreSauts + 1.2)));
    const angleSauts = mouvementReduit ? 0 : sautsFaits * Math.PI * 0.5;

    penche.x += (souris.y * 0.18 - penche.x) * 0.06;
    penche.z += (-souris.x * 0.12 - penche.z) * 0.06;

    support.position.y = hauteur;
    support.scale.set(1 + (1 - ecrase) * 0.6, ecrase, 1 + (1 - ecrase) * 0.6);
    pot.rotation.y = Math.PI - 0.35 + window.scrollY * REGLAGES.tourParPixel + angleSauts + tourSaut + (mouvementReduit ? 0 : penche.z * 2);
    pot.rotation.x = mouvementReduit ? 0 : penche.x * 0.5;
    support.rotation.z = mouvementReduit ? 0 : penche.z * 0.4;

    if (visible) renderer.render(scene, camera);
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
})();
