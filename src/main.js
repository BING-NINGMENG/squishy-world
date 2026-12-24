import * as THREE from "three";

const container = document.querySelector("#canvas-container");
const shell = document.querySelector(".game-shell");
const soundButton = document.querySelector(".sound-button");
const backButton = document.querySelector(".back-button");
const statusMessage = document.querySelector(".status-card > span:last-child");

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
const crackOverlays = new Set();
const pointerNdc = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const contactRadius = 0.58;
let statusResetTimer;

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

function addCrackOverlay(uv, held = false) {
  const width = 512;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return;

  const centerX = uv.x * width;
  const centerY = (1 - uv.y) * height;
  const cracks = [];
  const drawPath = (points) => {
    context.beginPath();
    context.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      context.lineTo(points[i][0], points[i][1]);
    }
    cracks.push(points);
  };

  const armCount = 7 + Math.floor(Math.random() * 3);
  for (let arm = 0; arm < armCount; arm += 1) {
    const angle = (arm / armCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const length = 20 + Math.random() * 22;
    const directionX = Math.cos(angle);
    const directionY = Math.sin(angle) * 0.52;
    const bend = (Math.random() - 0.5) * 7;
    const points = [
      [centerX, centerY],
      [centerX + directionX * length * 0.42 - directionY * bend, centerY + directionY * length * 0.42 + directionX * bend],
      [centerX + directionX * length * 0.72 + directionY * bend, centerY + directionY * length * 0.72 - directionX * bend],
      [centerX + directionX * length, centerY + directionY * length],
    ];
    drawPath(points);

    if (Math.random() < 0.72) {
      const branchAt = 0.48 + Math.random() * 0.28;
      const branchX = centerX + directionX * length * branchAt;
      const branchY = centerY + directionY * length * branchAt;
      const branchAngle = angle + (Math.random() < 0.5 ? -1 : 1) * (0.65 + Math.random() * 0.7);
      const branchLength = length * (0.25 + Math.random() * 0.22);
      drawPath([
        [branchX, branchY],
        [
          branchX + Math.cos(branchAngle) * branchLength * 0.55,
          branchY + Math.sin(branchAngle) * branchLength * 0.29,
        ],
        [
          branchX + Math.cos(branchAngle) * branchLength,
          branchY + Math.sin(branchAngle) * branchLength * 0.52,
        ],
      ]);
    }
  }

  context.lineCap = "round";
  context.lineJoin = "round";
  for (const points of cracks) {
    context.beginPath();
    context.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      context.lineTo(points[i][0], points[i][1]);
    }
    context.strokeStyle = "rgba(151, 66, 94, 0.7)";
    context.lineWidth = 2.8;
    context.stroke();
    context.strokeStyle = "rgba(255, 246, 249, 0.95)";
    context.lineWidth = 1.1;
    context.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    side: THREE.DoubleSide,
  });
  const overlay = new THREE.Mesh(peachGeometry, material);
  overlay.position.copy(peachMesh.position);
  overlay.renderOrder = 2;
  peach.add(overlay);
  const crack = { mesh: overlay, material, texture, held, remaining: 1.5 };
  crackOverlays.add(crack);

  if (crackOverlays.size > 6) {
    removeCrackOverlay(crackOverlays.values().next().value);
  }
  return crack;
}

function removeCrackOverlay(overlay) {
  if (!overlay) return;
  peach.remove(overlay.mesh);
  overlay.material.dispose();
  overlay.texture.dispose();
  crackOverlays.delete(overlay);
}

function updateCrackOverlays(deltaTime) {
  for (const overlay of crackOverlays) {
    if (overlay.held) {
      overlay.remaining = 1.5;
      overlay.material.opacity = 0.92;
      continue;
    }

    overlay.remaining -= deltaTime;
    if (overlay.remaining <= 0) {
      removeCrackOverlay(overlay);
    } else {
      overlay.material.opacity = 0.92 * Math.min(1, overlay.remaining / 0.45);
    }
  }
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

function playCrackleSound(strength = 1) {
  if (!soundEnabled || !audioContext) return;

  const now = audioContext.currentTime;
  for (let burst = 0; burst < 3; burst += 1) {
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
  if (press.crackOverlay) press.crackOverlay.held = false;
  const isTap = !press.moved && performance.now() - press.startedAt < 220;
  if (isTap) {
    if (tapSqueezes.length >= 4) tapSqueezes.shift();
    tapSqueezes.push({ point: press.point.clone(), duration: 0.22, remaining: 0.22 });
  }
  renderer.domElement.classList.toggle("is-squeezing", activePresses.size > 0);
  if (activePresses.size > 0) return;

  playSquishSound(true);
  updateStatus(isTap ? "啵～弹回来啦" : "慢慢回弹中…", 700);
}

renderer.domElement.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  const contact = findPeachContact(event);
  if (!contact) return;

  event.preventDefault();
  renderer.domElement.setPointerCapture(event.pointerId);
  const press = {
    point: contact.point,
    uv: contact.uv,
    origin: contact.point.clone(),
    lastCrackPoint: contact.point.clone(),
    strength: 1,
    startedAt: performance.now(),
    lastCrackleAt: performance.now(),
    moved: false,
  };
  activePresses.set(event.pointerId, press);
  renderer.domElement.classList.add("is-squeezing");
  updateStatus("咔嚓～");
  press.crackOverlay = addCrackOverlay(contact.uv, true);
  playSquishSound();
  playCrackleSound();
});

renderer.domElement.addEventListener("pointermove", (event) => {
  const press = activePresses.get(event.pointerId);
  if (!press) return;
  const contact = findPeachContact(event);
  if (contact) {
    press.point.lerp(contact.point, 0.72);
    press.uv.copy(contact.uv);
    if (press.origin.distanceToSquared(press.point) > 0.01) press.moved = true;
    const now = performance.now();
    if (press.lastCrackPoint.distanceToSquared(press.point) > 0.09 && now - press.lastCrackleAt > 90) {
      if (press.crackOverlay) press.crackOverlay.held = false;
      press.crackOverlay = addCrackOverlay(press.uv, true);
      playCrackleSound(0.68);
      press.lastCrackPoint.copy(press.point);
      press.lastCrackleAt = now;
    }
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

const clock = new THREE.Clock();

function animate() {
  const deltaTime = Math.min(clock.getDelta(), 0.033);
  const elapsed = clock.elapsedTime;
  peach.position.y += (0.12 + Math.sin(elapsed * 1.15) * 0.025 - peach.position.y) * 0.025;
  peach.rotation.z = -0.04 + Math.sin(elapsed * 0.72) * 0.012;
  peach.rotation.y = -0.12 + Math.sin(elapsed * 0.48) * 0.018;

  updatePeachDeformation(deltaTime);
  updateCrackOverlays(deltaTime);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
