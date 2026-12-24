import * as THREE from "three";

const container = document.querySelector("#canvas-container");
const shell = document.querySelector(".game-shell");
const soundButton = document.querySelector(".sound-button");
const backButton = document.querySelector(".back-button");
const statusMessage = document.querySelector(".status-card > span:last-child");
const progressFill = document.querySelector(".progress-fill");
const progressValue = document.querySelector(".progress-value");
const progressTrack = document.querySelector(".progress-track");
const progressPanel = document.querySelector(".progress-panel");
const statusCard = document.querySelector(".status-card");
const victoryOverlay = document.querySelector(".victory-overlay");
const replayButton = document.querySelector(".replay-button");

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
  peachMesh.name = "peach-surface";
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
    blush.name = "face-blush";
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
    eye.name = "face-eye";
    eye.scale.set(0.72, 1.05, 0.18);
    eye.position.set(side * 0.48, -0.08, 2.48);
    peach.add(eye);
  }

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.018, 12, 24, Math.PI),
    faceMaterial,
  );
  mouth.name = "face-mouth";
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
  stem.name = "peach-stem";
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
  leaf.name = "peach-leaf";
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
const peachMesh = peach.getObjectByName("peach-surface");
const peachGeometry = peachMesh.geometry;
const peachPositions = peachGeometry.attributes.position;
peachPositions.setUsage(THREE.DynamicDrawUsage);
const originalPositions = peachPositions.array.slice();
const deformation = new Float32Array(peachPositions.count);
const deformationVelocity = new Float32Array(peachPositions.count);
const deformationTarget = new Float32Array(peachPositions.count);
const activePresses = new Map();
const tapSqueezes = [];
const damageMarks = [];
const fracturePieces = [];
const pointerNdc = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const contactRadius = 0.58;
let statusResetTimer;
let filmClearTimer;
let squeezeProgress = 0;
let gameWon = false;

const filmCanvas = document.createElement("canvas");
filmCanvas.width = 512;
filmCanvas.height = 256;
const filmContext = filmCanvas.getContext("2d");
const filmTexture = new THREE.CanvasTexture(filmCanvas);
filmTexture.colorSpace = THREE.SRGBColorSpace;
filmTexture.wrapS = THREE.RepeatWrapping;
filmTexture.wrapT = THREE.ClampToEdgeWrapping;
const filmMaterial = new THREE.MeshBasicMaterial({
  map: filmTexture,
  transparent: true,
  opacity: 0.82,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -1,
  polygonOffsetUnits: -1,
  side: THREE.DoubleSide,
});
const filmMesh = new THREE.Mesh(peachGeometry, filmMaterial);
filmMesh.position.copy(peachMesh.position);
filmMesh.renderOrder = 2;
peach.add(filmMesh);

const damageCanvas = document.createElement("canvas");
damageCanvas.width = 512;
damageCanvas.height = 256;
const damageContext = damageCanvas.getContext("2d");
const damageTexture = new THREE.CanvasTexture(damageCanvas);
damageTexture.colorSpace = THREE.SRGBColorSpace;
damageTexture.wrapS = THREE.RepeatWrapping;
damageTexture.wrapT = THREE.ClampToEdgeWrapping;
const peelCanvas = document.createElement("canvas");
peelCanvas.width = 512;
peelCanvas.height = 256;
const peelContext = peelCanvas.getContext("2d");
const peelTexture = new THREE.CanvasTexture(peelCanvas);
peelTexture.wrapS = THREE.RepeatWrapping;
peelTexture.wrapT = THREE.ClampToEdgeWrapping;
const damageMaterial = new THREE.MeshBasicMaterial({
  map: damageTexture,
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2,
  side: THREE.DoubleSide,
});
const damageMesh = new THREE.Mesh(peachGeometry, damageMaterial);
damageMesh.position.copy(peachMesh.position);
damageMesh.renderOrder = 3;
peach.add(damageMesh);

function findPeachContact(event) {
  const bounds = renderer.domElement.getBoundingClientRect();
  pointerNdc.set(
    ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
    -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
  );
  raycaster.setFromCamera(pointerNdc, camera);
  const hit = raycaster.intersectObject(peachMesh, false)[0];
  return hit
    ? {
        point: peachMesh.worldToLocal(hit.point.clone()),
        uv: hit.uv.clone(),
      }
    : null;
}

function updateStatus(message, resetAfter = 0) {
  window.clearTimeout(statusResetTimer);
  statusMessage.textContent = message;
  if (resetAfter > 0) {
    statusResetTimer = window.setTimeout(() => {
      if (activePresses.size === 0) statusMessage.textContent = "轻轻捏捏它";
    }, resetAfter);
  }
}

function drawDamageCracks() {
  damageContext.clearRect(0, 0, damageCanvas.width, damageCanvas.height);
  const width = damageCanvas.width;
  const height = damageCanvas.height;

  for (const mark of damageMarks) {
    const centerX = mark.uv.x * width;
    const centerY = (1 - mark.uv.y) * height;
    const scale = 0.55 + mark.intensity * 0.78;
    const creaseCount = 8 + Math.floor(mark.intensity * 5);
    const copies = [centerX];
    if (centerX < 72) copies.push(centerX + width);
    if (centerX > width - 72) copies.push(centerX - width);

    for (const copyX of copies) {
      const random = (value) => {
        const wave = Math.sin(value * 127.1 + 311.7) * 43758.5453;
        return wave - Math.floor(wave);
      };
      const radiusX = (17 + mark.intensity * 16 + squeezeProgress * 12) * scale;
      const radiusY = radiusX * 0.72;
      const drawFold = (path, color, lineWidth, offset = 0) => {
        damageContext.beginPath();
        damageContext.moveTo(path[0][0] + offset, path[0][1] + offset);
        for (let point = 1; point < path.length; point += 1) {
          damageContext.lineTo(path[point][0] + offset, path[point][1] + offset);
        }
        damageContext.strokeStyle = color;
        damageContext.lineWidth = lineWidth;
        damageContext.lineCap = "round";
        damageContext.lineJoin = "round";
        damageContext.stroke();
      };

      for (let i = 0; i < creaseCount; i += 1) {
        const seed = mark.seed + i * 19.19;
        const angle = (i / creaseCount) * Math.PI * 2 + (random(seed) - 0.5) * 0.44;
        const startRadius = 0.5 + random(seed + 1) * 0.44;
        const length = (8 + random(seed + 2) * 11 + squeezeProgress * 10) * scale;
        const direction = angle + Math.PI * 0.5 + (random(seed + 3) - 0.5) * 0.7;
        let currentX = copyX + Math.cos(angle) * radiusX * startRadius;
        let currentY = centerY + Math.sin(angle) * radiusY * startRadius;
        const points = [[currentX, currentY]];

        for (let step = 0; step < 3; step += 1) {
          const turn = (random(seed + 4 + step) - 0.5) * 1.1;
          const distance = length / 3 * (0.65 + random(seed + 12 + step) * 0.68);
          currentX += Math.cos(direction + turn) * distance;
          currentY += Math.sin(direction + turn) * distance * 0.74;
          points.push([currentX, currentY]);
        }

        drawFold(points, `rgba(255, 247, 249, ${0.24 + mark.intensity * 0.24})`, 1 + mark.intensity * 0.7, -0.7);
        drawFold(points, `rgba(137, 54, 82, ${0.17 + mark.intensity * 0.24})`, 0.7 + mark.intensity * 0.75);
      }

      const spurCount = 2 + Math.floor(mark.intensity * 2);
      for (let i = 0; i < spurCount; i += 1) {
        const seed = mark.seed + 500 + i * 7.3;
        const angle = random(seed) * Math.PI * 2;
        const start = 0.45 + random(seed + 1) * 0.28;
        const startX = copyX + Math.cos(angle) * radiusX * start;
        const startY = centerY + Math.sin(angle) * radiusY * start;
        const direction = angle + (random(seed + 2) - 0.5) * 0.72;
        const length = 9 + squeezeProgress * 14 + random(seed + 3) * 8;
        const path = [
          [startX, startY],
          [startX + Math.cos(direction) * length * 0.55, startY + Math.sin(direction) * length * 0.42],
          [startX + Math.cos(direction + 0.2) * length, startY + Math.sin(direction + 0.2) * length * 0.78],
        ];
        drawFold(path, `rgba(255, 247, 249, ${0.28 + mark.intensity * 0.2})`, 0.9, -0.6);
        drawFold(path, `rgba(137, 54, 82, ${0.2 + mark.intensity * 0.3})`, 0.7 + mark.intensity * 0.5);
      }
    }
  }

  damageTexture.needsUpdate = true;
}

function updateProgress(amount, uv, point) {
  if (gameWon || amount <= 0) return;
  const previousPercent = Math.round(squeezeProgress * 100);
  squeezeProgress = Math.min(1, squeezeProgress + amount);
  if (uv) {
    const existing = damageMarks.find(
      (mark) => Math.abs(mark.uv.x - uv.x) < 0.075 && Math.abs(mark.uv.y - uv.y) < 0.12,
    );
    if (existing) {
      existing.intensity = Math.min(1, existing.intensity + amount * 0.95);
      if (point) existing.point.copy(point);
    } else {
      damageMarks.push({
        uv: uv.clone(),
        point: point?.clone(),
        seed: Math.random() * 1000,
        intensity: Math.min(1, 0.35 + squeezeProgress * 0.65),
      });
    }
    if (damageMarks.length > 28) damageMarks.shift();
  }

  const percent = Math.round(squeezeProgress * 100);
  for (const mark of damageMarks) {
    mark.intensity = Math.min(1, mark.intensity + amount * 0.55);
  }
  if (uv || percent !== previousPercent) drawDamageCracks();
  progressFill.style.width = `${percent}%`;
  progressValue.textContent = `${percent}%`;
  progressTrack.setAttribute("aria-valuenow", String(percent));
  shell.classList.toggle("is-damaged", percent > 0);
  if (squeezeProgress >= 1) breakPeachShell();
}

function createPeachFragments() {
  const pieces = [];
  const marks = damageMarks.slice(-12);
  for (const mark of marks) {
    const point = mark.point;
    if (!point) continue;
    const normal = point.clone().normalize();
    const center = peachMesh.position.clone().add(point).addScaledVector(normal, 0.035);
    const chipCount = 1 + Math.floor(mark.intensity * 2);
    const tangent = new THREE.Vector3(1, 0, 0);
    tangent.addScaledVector(normal, -tangent.dot(normal)).normalize();
    const bitangent = normal.clone().cross(tangent).normalize();

    for (let chip = 0; chip < chipCount; chip += 1) {
      const shape = new THREE.Shape();
      const sides = 6 + Math.floor(Math.random() * 3);
      const radius = 0.035 + Math.random() * 0.035;
      const points = [];
      for (let i = 0; i < sides; i += 1) {
        const angle = (i / sides) * Math.PI * 2;
        const distance = radius * (0.58 + Math.random() * 0.68);
        points.push([Math.cos(angle) * distance, Math.sin(angle) * distance]);
      }
      shape.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i += 1) {
        shape.lineTo(points[i][0], points[i][1]);
      }
      shape.closePath();

      const geometry = new THREE.ShapeGeometry(shape, 1);
      const material = peachMesh.material.clone();
      material.side = THREE.DoubleSide;
      material.alphaMap = null;
      material.transparent = false;
      material.depthWrite = true;
      material.color.offsetHSL(0, 0.03, (Math.random() - 0.5) * 0.12);
      const flake = new THREE.Mesh(geometry, material);
      const tangentAngle = mark.seed + (chip / chipCount) * Math.PI * 2;
      const direction = tangent.clone().multiplyScalar(Math.cos(tangentAngle))
        .addScaledVector(bitangent, Math.sin(tangentAngle));
      const flakeNormal = normal.clone().addScaledVector(direction, (Math.random() - 0.5) * 0.18).normalize();
      flake.position.copy(center).addScaledVector(direction, 0.12 + mark.intensity * 0.13);
      flake.position.addScaledVector(flakeNormal, 0.02);
      flake.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), flakeNormal);
      flake.renderOrder = 5;
      peach.add(flake);

      pieces.push({
        mesh: flake,
        origin: flake.position.clone(),
        offset: tangent.multiplyScalar(0.035 + Math.random() * 0.045),
        rotation: new THREE.Vector3(
          (Math.random() - 0.5) * 0.18,
          (Math.random() - 0.5) * 0.18,
          (Math.random() - 0.5) * 0.22,
        ),
        opening: 0,
      });
    }
  }
  return pieces;
}

function drawPeelMask() {
  peelContext.fillStyle = "#ffffff";
  peelContext.fillRect(0, 0, peelCanvas.width, peelCanvas.height);

  for (const mark of damageMarks) {
    const centerX = mark.uv.x * peelCanvas.width;
    const centerY = (1 - mark.uv.y) * peelCanvas.height;
    const radiusX = 7 + mark.intensity * 52;
    const radiusY = radiusX * (0.58 + mark.intensity * 0.16);
    const copies = [centerX];
    if (centerX < radiusX) copies.push(centerX + peelCanvas.width);
    if (centerX > peelCanvas.width - radiusX) copies.push(centerX - peelCanvas.width);

    for (const copyX of copies) {
      peelContext.beginPath();
      const points = 13;
      for (let i = 0; i < points; i += 1) {
        const angle = (i / points) * Math.PI * 2;
        const roughness = 0.68 + Math.abs(Math.sin(mark.seed + i * 4.7)) * 0.52;
        const x = copyX + Math.cos(angle) * radiusX * roughness;
        const y = centerY + Math.sin(angle) * radiusY * roughness;
        if (i === 0) peelContext.moveTo(x, y);
        else peelContext.lineTo(x, y);
      }
      peelContext.closePath();
      peelContext.fillStyle = "#000000";
      peelContext.fill();
    }
  }

  peelTexture.needsUpdate = true;
}

function breakPeachShell() {
  if (gameWon) return;
  gameWon = true;
  activePresses.clear();
  tapSqueezes.length = 0;
  renderer.domElement.classList.remove("is-squeezing");
  window.clearTimeout(filmClearTimer);
  drawFilmWrinkles();
  filmMesh.visible = false;
  for (const child of peach.children) {
    if (child.name.startsWith("face-")) child.visible = false;
  }
  peach.getObjectByName("peach-stem").position.y = 2.08;
  peach.getObjectByName("peach-leaf").position.y = 2.15;
  progressPanel.hidden = true;
  statusCard.hidden = true;
  drawPeelMask();
  peachMesh.scale.set(1, 0.76, 0.9);
  peachMesh.material.alphaMap = peelTexture;
  peachMesh.material.transparent = true;
  peachMesh.material.depthWrite = false;
  peachMesh.material.needsUpdate = true;

  const softCore = new THREE.Mesh(
    new THREE.SphereGeometry(2.55, 64, 48),
    new THREE.MeshPhysicalMaterial({
      color: 0xffded7,
      roughness: 0.82,
      clearcoat: 0.08,
      sheen: 0.72,
      sheenColor: new THREE.Color(0xffe6eb),
    }),
  );
  softCore.name = "soft-peach-core";
  softCore.position.copy(peachMesh.position);
  softCore.scale.set(0.82, 0.62, 0.78);
  softCore.castShadow = true;
  peach.add(softCore);

  fracturePieces.push(...createPeachFragments());
  victoryOverlay.hidden = false;
  updateStatus("脆皮碎开啦！", 0);
  playSquishSound();
  playCrackleSound(1.7, 14);
}

function animateFracturePieces(deltaTime) {
  for (const piece of fracturePieces) {
    piece.opening = Math.min(1, piece.opening + deltaTime / 0.62);
    const easedOpen = 1 - (1 - piece.opening) ** 3;
    piece.mesh.position.copy(piece.origin).addScaledVector(piece.offset, easedOpen);
    piece.mesh.rotation.set(
      piece.rotation.x * easedOpen,
      piece.rotation.y * easedOpen,
      piece.rotation.z * easedOpen,
    );
  }
}

function drawFilmWrinkles() {
  filmContext.clearRect(0, 0, filmCanvas.width, filmCanvas.height);
  if (activePresses.size === 0) {
    filmTexture.needsUpdate = true;
    return;
  }

  const width = filmCanvas.width;
  const height = filmCanvas.height;
  filmContext.lineCap = "round";
  filmContext.lineJoin = "round";

  for (const press of activePresses.values()) {
    const centerX = press.uv.x * width;
    const centerY = (1 - press.uv.y) * height;
    const pressure = press.strength;
    const radiusX = (34 + pressure * 24) * (0.85 + press.dragAmount * 0.25);
    const radiusY = (23 + pressure * 18) * (0.85 + press.dragAmount * 0.25);
    const copies = [centerX];
    if (centerX < radiusX) copies.push(centerX + width);
    if (centerX > width - radiusX) copies.push(centerX - width);

    for (const copyX of copies) {
      const halo = filmContext.createRadialGradient(
        copyX, centerY, 2, copyX, centerY, Math.max(radiusX, radiusY) * 1.35,
      );
      halo.addColorStop(0, `rgba(255, 255, 255, ${0.08 + pressure * 0.055})`);
      halo.addColorStop(0.55, "rgba(255, 255, 255, 0.035)");
      halo.addColorStop(1, "rgba(255, 255, 255, 0)");
      filmContext.fillStyle = halo;
      filmContext.beginPath();
      filmContext.ellipse(copyX, centerY, radiusX * 1.4, radiusY * 1.4, 0, 0, Math.PI * 2);
      filmContext.fill();

      const foldCount = 21;
      for (let i = 0; i < foldCount; i += 1) {
        const angle = (i / foldCount) * Math.PI * 2 + 0.09 * Math.sin(i * 7.3);
        const inner = 0.25 + ((i * 17) % 9) * 0.047;
        const outer = 0.57 + ((i * 13) % 8) * 0.07;
        const bend = Math.sin(i * 13.1) * 11 + Math.cos(i * 3.2) * 4;
        const startX = copyX + Math.cos(angle) * radiusX * inner;
        const startY = centerY + Math.sin(angle) * radiusY * inner;
        const endX = copyX + Math.cos(angle) * radiusX * outer;
        const endY = centerY + Math.sin(angle) * radiusY * outer;
        const controlX =
          copyX + Math.cos(angle + 0.24 * Math.sin(i * 2.8)) * radiusX * (inner + outer) * 0.5 +
          Math.sin(angle) * bend;
        const controlY =
          centerY + Math.sin(angle + 0.24 * Math.cos(i * 3.1)) * radiusY * (inner + outer) * 0.5 -
          Math.cos(angle) * bend;

        filmContext.beginPath();
        filmContext.moveTo(startX, startY);
        filmContext.quadraticCurveTo(controlX, controlY, endX, endY);
        filmContext.strokeStyle = `rgba(159, 84, 111, ${0.08 + pressure * 0.075})`;
        filmContext.lineWidth = 0.85 + (i % 3) * 0.32;
        filmContext.stroke();

        filmContext.beginPath();
        filmContext.moveTo(startX - 0.8, startY - 0.8);
        filmContext.quadraticCurveTo(controlX - 0.8, controlY - 0.8, endX - 0.8, endY - 0.8);
        filmContext.strokeStyle = `rgba(255, 255, 255, ${0.24 + pressure * 0.14})`;
        filmContext.lineWidth = 0.8 + (i % 2) * 0.28;
        filmContext.stroke();
      }
    }
  }

  filmTexture.needsUpdate = true;
}

function addPressureTarget(point, strength) {
  for (let i = 0; i < peachPositions.count; i += 1) {
    const offset = i * 3;
    const dx = originalPositions[offset] - point.x;
    const dy = originalPositions[offset + 1] - point.y;
    const dz = originalPositions[offset + 2] - point.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const center = Math.exp(-(distance * distance) / (2 * contactRadius * contactRadius));
    const ringDistance = (distance - contactRadius * 1.28) / 0.2;
    const softRim = Math.exp(-(ringDistance * ringDistance));
    deformationTarget[i] += strength * (-0.48 * center + 0.095 * softRim);
  }
}

function updatePeachDeformation(deltaTime) {
  if (
    activePresses.size === 0 &&
    tapSqueezes.length === 0 &&
    !deformation.some((value) => Math.abs(value) > 0.0001)
  ) {
    return;
  }

  deformationTarget.fill(0);
  for (const press of activePresses.values()) {
    addPressureTarget(press.point, press.strength);
  }
  for (let i = tapSqueezes.length - 1; i >= 0; i -= 1) {
    const tap = tapSqueezes[i];
    tap.remaining -= deltaTime;
    if (tap.remaining <= 0) {
      tapSqueezes.splice(i, 1);
    } else {
      addPressureTarget(tap.point, 1.15 * (tap.remaining / tap.duration));
    }
  }

  const spring = 115;
  const damping = 16;
  const velocityRetention = Math.exp(-damping * deltaTime);
  let hasMovement = activePresses.size > 0;

  for (let i = 0; i < peachPositions.count; i += 1) {
    const acceleration = (deformationTarget[i] - deformation[i]) * spring;
    deformationVelocity[i] = (deformationVelocity[i] + acceleration * deltaTime) * velocityRetention;
    deformation[i] += deformationVelocity[i] * deltaTime;
    if (Math.abs(deformation[i]) > 0.0001 || Math.abs(deformationVelocity[i]) > 0.001) {
      hasMovement = true;
    } else {
      deformation[i] = 0;
      deformationVelocity[i] = 0;
    }

    const offset = i * 3;
    const baseX = originalPositions[offset];
    const baseY = originalPositions[offset + 1];
    const baseZ = originalPositions[offset + 2];
    const normalLength = Math.sqrt(baseX * baseX + baseY * baseY + baseZ * baseZ);
    const displacement = deformation[i] / normalLength;
    peachPositions.array[offset] = baseX + baseX * displacement;
    peachPositions.array[offset + 1] = baseY + baseY * displacement;
    peachPositions.array[offset + 2] = baseZ + baseZ * displacement;
  }

  if (hasMovement) {
    peachPositions.needsUpdate = true;
    peachGeometry.computeVertexNormals();
  }
}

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
let audioContext;

function playSquishSound(isRelease = false) {
  if (!soundEnabled) return;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    updateStatus("此浏览器暂不支持音效", 1400);
    return;
  }

  audioContext ??= new AudioContextClass();
  if (audioContext.state === "suspended") audioContext.resume();

  const now = audioContext.currentTime;
  const duration = isRelease ? 0.18 : 0.26;
  const frameCount = Math.floor(audioContext.sampleRate * duration);
  const noiseBuffer = audioContext.createBuffer(1, frameCount, audioContext.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    noiseData[i] = (Math.random() * 2 - 1) * (1 - i / frameCount);
  }

  const noise = audioContext.createBufferSource();
  noise.buffer = noiseBuffer;
  const lowPass = audioContext.createBiquadFilter();
  lowPass.type = "lowpass";
  lowPass.frequency.setValueAtTime(isRelease ? 580 : 920, now);
  lowPass.Q.value = 0.8;
  const noiseGain = audioContext.createGain();
  const peak = isRelease ? 0.045 : 0.11;
  noiseGain.gain.setValueAtTime(0.001, now);
  noiseGain.gain.exponentialRampToValueAtTime(peak, now + 0.025);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  noise.connect(lowPass).connect(noiseGain).connect(audioContext.destination);
  noise.start(now);
  noise.stop(now + duration);

  if (!isRelease) {
    const softTone = audioContext.createOscillator();
    const toneGain = audioContext.createGain();
    softTone.type = "sine";
    softTone.frequency.setValueAtTime(175, now);
    softTone.frequency.exponentialRampToValueAtTime(92, now + duration);
    toneGain.gain.setValueAtTime(0.001, now);
    toneGain.gain.exponentialRampToValueAtTime(0.035, now + 0.025);
    toneGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    softTone.connect(toneGain).connect(audioContext.destination);
    softTone.start(now);
    softTone.stop(now + duration);
  }
}

function playCrackleSound(strength = 1, burstCount = 3) {
  if (!soundEnabled || !audioContext) return;

  const now = audioContext.currentTime;
  for (let burst = 0; burst < burstCount; burst += 1) {
    const duration = 0.022 + Math.random() * 0.022;
    const frameCount = Math.floor(audioContext.sampleRate * duration);
    const noiseBuffer = audioContext.createBuffer(1, frameCount, audioContext.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < frameCount; i += 1) {
      noiseData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / frameCount, 2);
    }

    const startAt = now + burst * 0.014 + Math.random() * 0.012;
    const noise = audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    const highPass = audioContext.createBiquadFilter();
    highPass.type = "highpass";
    highPass.frequency.setValueAtTime(1250 + Math.random() * 850, startAt);
    const crackGain = audioContext.createGain();
    const peak = 0.052 * strength * (0.72 + Math.random() * 0.56);
    crackGain.gain.setValueAtTime(0.001, startAt);
    crackGain.gain.exponentialRampToValueAtTime(peak, startAt + 0.002);
    crackGain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    noise.connect(highPass).connect(crackGain).connect(audioContext.destination);
    noise.start(startAt);
    noise.stop(startAt + duration);
  }
}

function releasePress(pointerId) {
  const press = activePresses.get(pointerId);
  if (!press) return;
  activePresses.delete(pointerId);
  const isTap = !press.moved && performance.now() - press.startedAt < 220;
  if (isTap) {
    if (tapSqueezes.length >= 4) tapSqueezes.shift();
    tapSqueezes.push({ point: press.point.clone(), duration: 0.22, remaining: 0.22 });
      updateProgress(0.07, press.uv, press.point);
  }
  renderer.domElement.classList.toggle("is-squeezing", activePresses.size > 0);
  window.clearTimeout(filmClearTimer);
  if (activePresses.size > 0) {
    drawFilmWrinkles();
  } else {
    filmClearTimer = window.setTimeout(drawFilmWrinkles, 320);
  }
  if (activePresses.size > 0) return;

  playSquishSound(true);
  updateStatus(isTap ? "啵～弹回来啦" : "慢慢回弹中…", 700);
}

renderer.domElement.addEventListener("pointerdown", (event) => {
  if (gameWon) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;
  const contact = findPeachContact(event);
  if (!contact) return;

  event.preventDefault();
  renderer.domElement.setPointerCapture(event.pointerId);
  window.clearTimeout(filmClearTimer);
  const press = {
    point: contact.point,
    uv: contact.uv,
    origin: contact.point.clone(),
    lastCrackPoint: contact.point.clone(),
    lastProgressPoint: contact.point.clone(),
    strength: 1,
    dragAmount: 0,
    startedAt: performance.now(),
    lastCrackleAt: performance.now(),
    moved: false,
  };
  activePresses.set(event.pointerId, press);
  renderer.domElement.classList.add("is-squeezing");
  updateStatus("沙沙脆脆～");
  drawFilmWrinkles();
  playSquishSound();
  playCrackleSound();
  updateProgress(0.18, contact.uv, contact.point);
});

renderer.domElement.addEventListener("pointermove", (event) => {
  const press = activePresses.get(event.pointerId);
  if (!press) return;
  const contact = findPeachContact(event);
  if (contact) {
    press.point.lerp(contact.point, 0.72);
    press.uv.copy(contact.uv);
    const travelSquared = press.origin.distanceToSquared(press.point);
    press.dragAmount = Math.min(1, Math.sqrt(travelSquared) / 0.8);
    if (travelSquared > 0.01) press.moved = true;
    const progressStep = press.point.distanceTo(press.lastProgressPoint);
    if (progressStep > 0.025) {
      updateProgress(progressStep * 0.05, press.uv, press.point);
      press.lastProgressPoint.copy(press.point);
    }
    const now = performance.now();
    if (press.lastCrackPoint.distanceToSquared(press.point) > 0.045 && now - press.lastCrackleAt > 70) {
      playCrackleSound(0.68);
      press.lastCrackPoint.copy(press.point);
      press.lastCrackleAt = now;
    }
    drawFilmWrinkles();
  }
});

renderer.domElement.addEventListener("pointerup", (event) => releasePress(event.pointerId));
renderer.domElement.addEventListener("pointercancel", (event) => releasePress(event.pointerId));
renderer.domElement.addEventListener("lostpointercapture", (event) => releasePress(event.pointerId));
window.addEventListener("blur", () => {
  for (const pointerId of activePresses.keys()) releasePress(pointerId);
});

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.setAttribute("aria-label", soundEnabled ? "声音已开启" : "声音已关闭");
  soundButton.style.opacity = soundEnabled ? "1" : "0.48";
  const svg = soundButton.querySelector("svg");
  svg.innerHTML = soundEnabled
    ? '<path d="M4 9v6h4l5 4V5L8 9H4Z"></path><path d="M16 8.2a5 5 0 0 1 0 7.6M18.7 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path>'
    : '<path d="M4 9v6h4l5 4V5L8 9H4Z"></path><path d="m16 9 5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path>';
  updateStatus(soundEnabled ? "声音已开启" : "声音已关闭", 1200);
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

replayButton.addEventListener("click", () => window.location.reload());

const clock = new THREE.Clock();

function animate() {
  const deltaTime = Math.min(clock.getDelta(), 0.033);
  const elapsed = clock.elapsedTime;
  if (gameWon) {
    animateFracturePieces(deltaTime);
  } else {
    peach.position.y += (0.12 + Math.sin(elapsed * 1.15) * 0.025 - peach.position.y) * 0.025;
    peach.rotation.z = -0.04 + Math.sin(elapsed * 0.72) * 0.012;
    peach.rotation.y = -0.12 + Math.sin(elapsed * 0.48) * 0.018;
    for (const press of activePresses.values()) updateProgress(deltaTime * 0.15);
    updatePeachDeformation(deltaTime);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
