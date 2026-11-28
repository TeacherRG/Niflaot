/**
 * The 3D dreidel of «Дрейдл» (Three.js, loaded only on that page — `Dreidel3D.tsx` imports this file lazily).
 * After the owner's model (28.11.2026): a sapphire body with golden edges and glowing letters, a golden handle, a dark table
 * with a golden ring, glow and sparks. The server chooses the letter: `spin(face)` spins the dreidel, slows it down and lays it
 * on its side with that letter up; `show(face)` lays it there at once (reconnect, reduced motion); without a face it stands
 * and turns slowly. Drag sideways to turn the camera (vertical drags scroll the page).
 */
import * as THREE from 'three';

export type SceneFace = 'נ' | 'ג' | 'ה' | 'ש';

/** Angle of the spinning group at which the face lies upward after the fall (the order of the BoxGeometry faces below). */
const STOP: Record<SceneFace, number> = { 'נ': 0, 'ג': Math.PI / 2, 'ה': Math.PI, 'ש': (3 * Math.PI) / 2 };
const MAX_SPIN_SPEED = 20;
const SPIN_SECONDS = 0.9;
const STOP_SECONDS = 1.35;

export interface DreidelScene {
  spin(face: SceneFace, onLanded: () => void): void;
  show(face: SceneFace | undefined): void;
  dispose(): void;
}

function faceTexture(letter: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const bg = ctx.createRadialGradient(size * 0.5, size * 0.45, 30, size * 0.5, size * 0.5, size * 0.72);
  bg.addColorStop(0, '#1e40af');
  bg.addColorStop(0.55, '#172554');
  bg.addColorStop(1, '#0b1330');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, size - 48, size - 48);
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, size - 84, size - 84);
  ctx.fillStyle = '#fbbf24';
  for (const [cx, cy] of [[42, 42], [size - 42, 42], [42, size - 42], [size - 42, size - 42]]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 10, cy);
    ctx.lineTo(cx, cy + 10);
    ctx.lineTo(cx - 10, cy);
    ctx.closePath();
    ctx.fill();
  }
  const glow = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, 165);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.25)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  const text = ctx.createLinearGradient(0, 120, 0, 390);
  text.addColorStop(0, '#fef3c7');
  text.addColorStop(0.45, '#fbbf24');
  text.addColorStop(1, '#b45309');
  ctx.font = 'bold 265px "Frank Ruhl Libre", "Times New Roman", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(245, 158, 11, 0.75)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = text;
  ctx.fillText(letter, size / 2, size / 2 + 12);
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.65)';
  ctx.strokeText(letter, size / 2, size / 2 + 12);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function glowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 5, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
  g.addColorStop(0.45, 'rgba(59, 130, 246, 0.16)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** WebGL here? (Otherwise `Dreidel3D` shows the flat SVG dreidel.) */
export function webglOk(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function createDreidelScene(container: HTMLElement, reduced: boolean): DreidelScene {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070c1a, 0.045);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  container.appendChild(renderer.domElement);

  // lights (intensities × π and no decay — as the r128 model looked)
  scene.add(new THREE.AmbientLight(0xcbd5e1, 0.65 * Math.PI));
  const key = new THREE.DirectionalLight(0xfff1d0, 1.85 * Math.PI);
  key.position.set(4.5, 8.5, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { near: 1, far: 25, left: -5, right: 5, top: 5, bottom: -5 });
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.PointLight(0x3b82f6, 2.2 * Math.PI, 16, 0);
  rim.position.set(-4.5, 4, -4);
  scene.add(rim);
  const warm = new THREE.PointLight(0xf59e0b, 1.3 * Math.PI, 12, 0);
  warm.position.set(3, 2, -3.5);
  scene.add(warm);

  // the table, its ring, the glow and the sparks
  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: 0x0b1226, metalness: 0.65, roughness: 0.35 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.35, 2.38, 64),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.25, side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.005;
  scene.add(ring);
  const glowMat = new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), glowMat);
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.01;
  scene.add(glow);
  const count = 90;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 1.6 + Math.random() * 4.5;
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = 0.2 + Math.random() * 4.5;
    pos[i * 3 + 2] = Math.sin(a) * r;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sparkles = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({ color: 0xfde68a, size: 0.065, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  scene.add(sparkles);

  // the dreidel: (0, 0, 0) is the tip
  const root = new THREE.Group();
  const spinGroup = new THREE.Group();
  root.add(spinGroup);
  const gold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.88, roughness: 0.22 });
  const sapphire = new THREE.MeshStandardMaterial({ color: 0x172554, metalness: 0.45, roughness: 0.25 });
  const faceMat = (l: string) => new THREE.MeshStandardMaterial({ map: faceTexture(l), metalness: 0.35, roughness: 0.28 });
  // +X, -X, +Y, -Y, +Z, -Z: after the fall (tilt −π/2) the face at +Z looks up; turning by STOP[face] brings that face there
  const boxMats = [faceMat('ש'), faceMat('ג'), sapphire, sapphire, faceMat('נ'), faceMat('ה')];
  const bodyWidth = 1.4;
  const bodyHeight = 1.5;
  const tipHeight = 1.1;
  const body = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth, bodyHeight, bodyWidth), boxMats);
  body.position.y = tipHeight + bodyHeight / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  spinGroup.add(body);
  const pillarGeo = new THREE.CylinderGeometry(0.045, 0.045, bodyHeight + 0.02, 12);
  const half = bodyWidth / 2;
  for (const [px, pz] of [[half, half], [-half, half], [half, -half], [-half, -half]]) {
    const pillar = new THREE.Mesh(pillarGeo, gold);
    pillar.position.set(px, tipHeight + bodyHeight / 2, pz);
    pillar.castShadow = true;
    spinGroup.add(pillar);
  }
  const coneRadius = half / Math.SQRT1_2;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(coneRadius, tipHeight, 4), sapphire);
  tip.rotation.set(Math.PI, Math.PI / 4, 0);
  tip.position.y = tipHeight / 2;
  tip.castShadow = true;
  spinGroup.add(tip);
  const tipCap = new THREE.Mesh(new THREE.ConeGeometry(coneRadius * 0.28, tipHeight * 0.28, 4), gold);
  tipCap.rotation.set(Math.PI, Math.PI / 4, 0);
  tipCap.position.y = (tipHeight * 0.28) / 2;
  spinGroup.add(tipCap);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), gold);
  ball.position.y = 0.04;
  spinGroup.add(ball);
  const topY = tipHeight + bodyHeight;
  const bevel = new THREE.Mesh(new THREE.CylinderGeometry(coneRadius * 0.42, coneRadius, 0.24, 4), gold);
  bevel.rotation.y = Math.PI / 4;
  bevel.position.y = topY + 0.12;
  bevel.castShadow = true;
  spinGroup.add(bevel);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 12, 24), gold);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = topY + 0.26;
  spinGroup.add(collar);
  const stemHeight = 1.05;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, stemHeight, 24), gold);
  stem.position.y = topY + 0.24 + stemHeight / 2;
  stem.castShadow = true;
  spinGroup.add(stem);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 24), gold);
  finial.position.y = topY + 0.24 + stemHeight + 0.06;
  finial.castShadow = true;
  spinGroup.add(finial);
  scene.add(root);

  // state
  let state: 'idle' | 'spinning' | 'stopping' = 'idle';
  let spinSpeed = 0;
  let tilt = 0;
  let wobble = 0;
  let spinLeft = 0;
  let face: SceneFace = 'ג';
  let target = 0;
  let progress = 0;
  let startAngle = 0;
  let startTilt = 0;
  let landed: (() => void) | null = null;
  let camTheta = 0.55;
  let camPhi = 1.05;
  let camRadius = 8.5;
  let targetTheta = camTheta;
  let targetPhi = camPhi;
  let targetRadius = 8.5;
  let lookY = 1.95;

  const placeRoot = (t: number) => {
    const a = Math.abs(t);
    const cornerY = 1.1 * Math.cos(a) - 0.7 * Math.sin(a);
    root.position.y = -Math.min(0, cornerY);
    root.position.z = Math.sin(a) * 1.85;
  };
  const lay = (f: SceneFace) => {
    state = 'idle';
    spinSpeed = 0;
    tilt = -Math.PI / 2;
    spinGroup.rotation.y = STOP[f];
    root.rotation.set(-Math.PI / 2, 0, 0);
    placeRoot(-Math.PI / 2);
  };
  const stand = () => {
    state = 'idle';
    tilt = 0;
    root.rotation.set(0, 0, 0);
    placeRoot(0);
  };

  const resize = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    targetRadius = Math.max(3.25 / tanV, 2.75 / (tanV * camera.aspect));
  };
  resize();
  camRadius = targetRadius;
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // drag sideways — turn the camera
  const el = renderer.domElement;
  let down = false;
  let lastX = 0;
  let lastY = 0;
  const onDown = (e: PointerEvent) => { down = true; lastX = e.clientX; lastY = e.clientY; };
  const onMove = (e: PointerEvent) => {
    if (!down) return;
    targetTheta -= (e.clientX - lastX) * 0.008;
    if (e.pointerType === 'mouse') targetPhi = Math.max(0.32, Math.min(1.42, targetPhi - (e.clientY - lastY) * 0.008));
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onUp = () => { down = false; };
  el.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  const clock = new THREE.Clock();
  let raf = 0;
  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(container);

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible && state === 'idle') return;
    wobble += dt;
    camTheta += (targetTheta - camTheta) * Math.min(1, dt * 8);
    camPhi += (targetPhi - camPhi) * Math.min(1, dt * 8);
    camRadius += (targetRadius - camRadius) * Math.min(1, dt * 8);
    lookY += ((Math.abs(tilt) > 0.8 ? 0.75 : 1.95) - lookY) * Math.min(1, dt * 6);
    camera.position.set(
      camRadius * Math.sin(camPhi) * Math.sin(camTheta),
      Math.max(0.8, lookY + camRadius * Math.cos(camPhi)),
      camRadius * Math.sin(camPhi) * Math.cos(camTheta),
    );
    camera.lookAt(0, lookY, 0);

    if (state === 'spinning') {
      spinSpeed += (MAX_SPIN_SPEED - spinSpeed) * Math.min(1, dt * 4.5);
      spinGroup.rotation.y += spinSpeed * dt;
      tilt += (0 - tilt) * Math.min(1, dt * 6.5);
      root.rotation.x = tilt + Math.sin(wobble * 6.5) * 0.045;
      root.rotation.z = Math.cos(wobble * 6.5) * 0.045;
      placeRoot(root.rotation.x);
      sparkles.rotation.y += dt * 0.45;
      glowMat.opacity = 0.85 + Math.sin(wobble * 6) * 0.15;
      spinLeft -= dt;
      if (spinLeft <= 0) {
        state = 'stopping';
        const y = spinGroup.rotation.y;
        target = (Math.floor(y / (Math.PI * 2)) + 2) * Math.PI * 2 + STOP[face];
        startAngle = y;
        startTilt = tilt;
        progress = 0;
      }
    } else if (state === 'stopping') {
      progress = Math.min(1, progress + dt / STOP_SECONDS);
      const ease = 1 - Math.pow(1 - progress, 3);
      const fall = progress < 0.35 ? 0 : Math.pow((progress - 0.35) / 0.65, 2.2);
      spinGroup.rotation.y = startAngle + (target - startAngle) * ease;
      const fade = (1 - progress) * 0.12;
      tilt = startTilt + (-Math.PI / 2 - startTilt) * fall;
      root.rotation.x = tilt + Math.sin(wobble * 11) * fade;
      root.rotation.z = Math.cos(wobble * 11) * fade;
      placeRoot(Math.max(-Math.PI / 2, tilt));
      sparkles.rotation.y += dt * 0.15;
      glowMat.opacity = 0.55;
      if (progress >= 1) {
        lay(face);
        const cb = landed;
        landed = null;
        cb?.();
      }
    } else {
      if (Math.abs(tilt) < 0.1) {
        spinGroup.rotation.y += dt * 0.45;
        root.rotation.x = Math.sin(wobble * 1.5) * 0.025;
        root.rotation.z = Math.cos(wobble * 1.5) * 0.025;
        placeRoot(0);
      }
      sparkles.rotation.y += dt * 0.08;
      glowMat.opacity = 0.42 + Math.sin(wobble * 2) * 0.08;
    }
    renderer.render(scene, camera);
  };
  stand();
  frame();

  return {
    spin(f, onLanded) {
      face = f;
      if (reduced) {
        lay(f);
        onLanded();
        return;
      }
      landed = onLanded;
      state = 'spinning';
      spinLeft = SPIN_SECONDS;
    },
    show(f) {
      if (state !== 'idle') return;
      if (f) lay(f);
      else stand();
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        for (const mat of mats) {
          (mat as THREE.MeshStandardMaterial).map?.dispose();
          mat.dispose();
        }
      });
      renderer.dispose();
      el.remove();
    },
  };
}
