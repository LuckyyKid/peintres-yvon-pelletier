// Base commune pour une scène 3D posée par-dessus la page.
// Rendu transparent : la couleur de la section reste visible derrière l'objet,
// et un sol et un mur invisibles ne gardent que l'ombre de l'objet.

function creerScene3D(conteneur, reglages) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = reglages.exposition;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  conteneur.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // Reflets de studio pour les métaux et le vernis
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(reglages.champ, 1, 0.1, 100);

  // Une seule lumière, en haut à gauche, comme les ombres de la page
  const lumiere = new THREE.DirectionalLight(0xffffff, reglages.lumiere);
  lumiere.position.set(-4, 7, 5);
  lumiere.castShadow = true;
  lumiere.shadow.mapSize.set(2048, 2048);
  lumiere.shadow.radius = 6;
  lumiere.shadow.bias = -0.0004;
  const zone = lumiere.shadow.camera;
  zone.left = -6; zone.right = 6; zone.top = 6; zone.bottom = -6; zone.far = 30;
  scene.add(lumiere);
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));

  // Sol et mur qui ne montrent que l'ombre
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: reglages.ombre }));
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol);

  const mur = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: reglages.ombre * 0.6 }));
  mur.position.z = -3;
  mur.receiveShadow = true;
  scene.add(mur);

  function ajuster() {
    const { width, height } = conteneur.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (reglages.surRedimension) reglages.surRedimension(camera.aspect);
  }
  new ResizeObserver(ajuster).observe(conteneur);

  return { renderer, scene, camera, lumiere, sol, mur, ajuster };
}

// Texture dessinée sur un canevas 2D
function textureCanevas(largeur, hauteur, dessiner) {
  const canevas = document.createElement("canvas");
  canevas.width = largeur;
  canevas.height = hauteur;
  dessiner(canevas.getContext("2d"), largeur, hauteur);
  const texture = new THREE.CanvasTexture(canevas);
  texture.anisotropy = 8;
  return texture;
}

// Bruit fin pour casser les aplats trop parfaits
function ajouterGrain(ctx, largeur, hauteur, force) {
  const image = ctx.getImageData(0, 0, largeur, hauteur);
  for (let i = 0; i < image.data.length; i += 4) {
    const n = (Math.random() - 0.5) * force;
    image.data[i] += n; image.data[i + 1] += n; image.data[i + 2] += n;
  }
  ctx.putImageData(image, 0, 0);
}
