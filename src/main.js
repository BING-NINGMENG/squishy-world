import * as THREE from "three";

const container = document.querySelector("#canvas-container");
const shell = document.querySelector(".game-shell");
const soundButton = document.querySelector(".sound-button");
const backButton = document.querySelector(".back-button");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xffdbe8, 0.018);

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 0.25, 11.5);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

const ambientLight = new THREE.HemisphereLight(0xfffbff, 0xe99eb6, 2.1);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
keyLight.position.set(-4.5, 7, 8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.left = -5;
keyLight.shadow.camera.right = 5;
keyLight.shadow.camera.top = 5;
keyLight.shadow.camera.bottom = -5;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xffc1d3, 1.4);
rimLight.position.set(5, 1, -4);
scene.add(rimLight);

const fillLight = new THREE.PointLight(0xffedf5, 1.8, 20);
fillLight.position.set(0, -2, 5);
scene.add(fillLight);

function makePeachGeometry() {
  const geometry = new THREE.SphereGeometry(2.55, 96, 72);
  const position = geometry.attributes.position;
  const vertex = new THREE.Vector3();

  for (let i = 0; i < position.count; i += 1) {
    vertex.fromBufferAttribute(position, i);
    let x = vertex.x;
    let y = vertex.y;
    let z = vertex.z;

    const normalizedY = y / 2.55;
    const shoulder = 1 - 0.09 * Math.max(0, normalizedY);
    const lowerRoundness = 1 - 0.11 * Math.exp(-Math.pow((normalizedY + 0.42) * 2.1, 2));
    const widthScale = shoulder * lowerRoundness;
    x *= widthScale;

    const lobeSplit = 1 - 0.105 * Math.exp(-Math.pow(normalizedY * 1.15, 2));
    if (x >= 0) {
      x -= 0.055 * Math.cos(normalizedY * Math.PI * 0.5);
    } else {
      x += 0.055 * Math.cos(normalizedY * Math.PI * 0.5);
    }

    const leftOrRight = x / 2.55;
    const lobeBias = 1 - 0.026 * Math.pow(Math.abs(leftOrRight), 1.7);
    z *= lobeBias;
    x *= lobeSplit;

    const topShape = Math.max(0, normalizedY);
    y -= 0.12 * topShape * topShape;

    const bottomTaper = 1 - 0.07 * Math.max(0, -normalizedY);
    y *= bottomTaper;

    const cleftAmount =
      0.34 * Math.exp(-Math.pow((z - 0.05) / 0.34, 2)) *
      Math.exp(-Math.pow((normalizedY - 0.12) / 1.08, 2));
    x -= cleftAmount * Math.sign(x || 1) * 0.75;

    const fuzzScale = 1 + 0.006 * Math.sin(x * 11 + z * 8) * Math.sin(y * 9);
    position.setXYZ(i, x * fuzzScale, y * 1.04, z * fuzzScale);
  }

  geometry.computeVertexNormals();
  return geometry;
}

function makePeach() {
  const peach = new THREE.Group();
  peach.name = "粉桃";

  const peachMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffa8bd,
    roughness: 0.38,
    metalness: 0,
    clearcoat: 0.28,
    clearcoatRoughness: 0.48,
    sheen: 0.85,
    sheenColor: new THREE.Color(0xffd8e4),
    ior: 1.35,
  });

  const peachMesh = new THREE.Mesh(makePeachGeometry(), peachMaterial);
  peachMesh.castShadow = true;
  peachMesh.receiveShadow = true;
  peachMesh.position.y = -0.08;
  peach.add(peachMesh);

  const blushMaterial = new THREE.MeshBasicMaterial({
    color: 0xf58da8,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  for (const side of [-1, 1]) {
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.27, 32), blushMaterial);
    blush.scale.set(1.35, 0.78, 1);
    blush.position.set(side * 1.38, -0.28, 2.05);
    blush.rotation.y = side * -0.42;
    peach.add(blush);
  }

  const faceMaterial = new THREE.MeshBasicMaterial({
    color: 0x9e6172,
    transparent: true,
    opacity: 0.78,
  });

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), faceMaterial);
    eye.scale.set(0.72, 1.05, 0.18);
    eye.position.set(side * 0.48, -0.08, 2.48);
    peach.add(eye);
  }

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.018, 12, 24, Math.PI),
    faceMaterial,
  );
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, -0.49, 2.47);
  peach.add(mouth);

  const stem = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.11, 0.55, 8, 16),
    new THREE.MeshStandardMaterial({
      color: 0x8f704e,
      roughness: 0.62,
      metalness: 0,
    }),
  );
  stem.position.set(0.03, 2.65, -0.05);
  stem.rotation.z = -0.16;
  stem.castShadow = true;
  peach.add(stem);

  const leafMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x87bd91,
    roughness: 0.5,
    clearcoat: 0.18,
    side: THREE.DoubleSide,
  });

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.55, 0.48, 1.28, 0.32, 1.48, -0.04);
  leafShape.bezierCurveTo(1.12, -0.42, 0.48, -0.38, 0, 0);
  const leafGeometry = new THREE.ShapeGeometry(leafShape, 24);
  const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
  leaf.position.set(0.08, 2.72, 0.12);
  leaf.rotation.set(-0.28, -0.14, 0.22);
  leaf.scale.set(0.82, 0.82, 0.82);
  leaf.castShadow = true;
  peach.add(leaf);

  peach.rotation.set(-0.05, -0.12, -0.04);
  peach.position.y = 0.12;
  return peach;
}

const peach = makePeach();
scene.add(peach);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(4.8, 64),
  new THREE.ShadowMaterial({
    color: 0xb85d83,
    opacity: 0.13,
  }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -2.78;
ground.receiveShadow = true;
scene.add(ground);

function updateLayout() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;

  const portrait = height >= width;
  camera.fov = portrait ? 32 : 38;
  camera.position.z = portrait ? 21.5 : 9.8;
  camera.position.y = portrait ? 0.25 : 0.15;

  peach.scale.setScalar(portrait ? Math.min(0.9, Math.max(0.72, width / 440)) : 0.82);
  peach.position.y = portrait ? 0.12 : -0.12;
  camera.updateProjectionMatrix();
}

function onResize() {
  updateLayout();
}

window.addEventListener("resize", onResize, { passive: true });
window.addEventListener("orientationchange", onResize, { passive: true });
updateLayout();

let soundEnabled = true;
soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.setAttribute("aria-label", soundEnabled ? "声音已开启" : "声音已关闭");
  soundButton.style.opacity = soundEnabled ? "1" : "0.48";
  const svg = soundButton.querySelector("svg");
  svg.innerHTML = soundEnabled
    ? '<path d="M4 9v6h4l5 4V5L8 9H4Z"></path><path d="M16 8.2a5 5 0 0 1 0 7.6M18.7 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path>'
    : '<path d="M4 9v6h4l5 4V5L8 9H4Z"></path><path d="m16 9 5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path>';
});

backButton.addEventListener("click", () => {
  shell.animate(
    [
      { transform: "scale(1)", filter: "brightness(1)" },
      { transform: "scale(0.985)", filter: "brightness(0.96)" },
      { transform: "scale(1)", filter: "brightness(1)" },
    ],
    { duration: 280, easing: "ease-out" },
  );
});

const clock = new THREE.Clock();

function animate() {
  const elapsed = clock.getElapsedTime();
  peach.position.y += (0.12 + Math.sin(elapsed * 1.15) * 0.025 - peach.position.y) * 0.025;
  peach.rotation.z = -0.04 + Math.sin(elapsed * 0.72) * 0.012;
  peach.rotation.y = -0.12 + Math.sin(elapsed * 0.48) * 0.018;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
