/**
 * The 3D dreidel of «Дрейдл» — plain WebGL, no library and no CDN (owner, 29.11.2026: «дрейдл возьми такой код» — his
 * «3D Дрейдл — без CDN — для WhatsApp» page): it runs in the WhatsApp in-app browser too. Loaded only on that page
 * (`Dreidel3D.tsx` imports this file lazily). A sapphire body with four golden letters, golden edges, handle and point, a soft
 * shadow on the floor and floating golden sparks. The server chooses the letter: `spin(face)` spins the dreidel, slows it down
 * and lays it on its side with that letter up; `show(face)` lays it there at once (reconnect, reduced motion); without a face
 * it stands and turns slowly. Drag sideways to turn the camera (vertical drags scroll the page; with a mouse — tilt).
 */
export type SceneFace = 'נ' | 'ג' | 'ה' | 'ש';

export interface DreidelScene {
  spin(face: SceneFace, onLanded: () => void): void;
  show(face: SceneFace | undefined): void;
  dispose(): void;
}

/** The order of the textured sides (0: +Z … 3: −X) and the spin angle at which each lies upward after the fall (tiltX = −π/2). */
const FACES: { letter: SceneFace; y: number }[] = [
  { letter: 'נ', y: 0 },
  { letter: 'ג', y: -Math.PI / 2 },
  { letter: 'ה', y: Math.PI },
  { letter: 'ש', y: Math.PI / 2 },
];
const SPIN_SECONDS = 0.9;
const STOP_SECONDS = 1.45;
const SPARKS = 46;
const TAU = Math.PI * 2;

/* ---------- 4×4 matrices (column-major, as WebGL wants) ---------- */
type M4 = Float32Array;
const ident = (): M4 => {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
};
function mul(a: M4, b: M4): M4 {
  const r = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let k = 0; k < 4; k++)
      r[c * 4 + k] = a[k] * b[c * 4] + a[4 + k] * b[c * 4 + 1] + a[8 + k] * b[c * 4 + 2] + a[12 + k] * b[c * 4 + 3];
  return r;
}
function perspective(fovy: number, aspect: number, near: number, far: number): M4 {
  const f = 1 / Math.tan(fovy / 2);
  const nf = 1 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}
function lookAt(eye: number[], center: number[]): M4 {
  let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;
  let xx = zz, xz = -zx; // up = (0, 1, 0)
  const xy = 0;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xz /= len;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  const m = new Float32Array(16);
  m[0] = xx; m[1] = yx; m[2] = zx;
  m[4] = xy; m[5] = yy; m[6] = zy;
  m[8] = xz; m[9] = yz; m[10] = zz;
  m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  m[15] = 1;
  return m;
}
const translate = (m: M4, x: number, y: number, z: number) => {
  const t = ident();
  t[12] = x; t[13] = y; t[14] = z;
  return mul(m, t);
};
const scale = (m: M4, x: number, y: number, z: number) => {
  const t = ident();
  t[0] = x; t[5] = y; t[10] = z;
  return mul(m, t);
};
function rotate(m: M4, axis: 'x' | 'y' | 'z', a: number): M4 {
  const t = ident();
  const c = Math.cos(a), s = Math.sin(a);
  if (axis === 'x') { t[5] = c; t[6] = s; t[9] = -s; t[10] = c; }
  else if (axis === 'y') { t[0] = c; t[2] = -s; t[8] = s; t[10] = c; }
  else { t[0] = c; t[1] = s; t[4] = -s; t[5] = c; }
  return mul(m, t);
}

/* ---------- textures drawn on a canvas: sapphire and gold ---------- */
function upload(gl: WebGLRenderingContext, c: HTMLCanvasElement, mip: boolean): WebGLTexture {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function faceTexture(gl: WebGLRenderingContext, letter: string): WebGLTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const bg = ctx.createRadialGradient(size * 0.5, size * 0.45, 30, size * 0.5, size * 0.5, size * 0.72);
  bg.addColorStop(0, '#2563eb');
  bg.addColorStop(0.55, '#17378a');
  bg.addColorStop(1, '#0b1b4a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  const gold = ctx.createLinearGradient(0, 0, size, size);
  gold.addColorStop(0, '#fef08a');
  gold.addColorStop(0.45, '#f59e0b');
  gold.addColorStop(0.75, '#fde047');
  gold.addColorStop(1, '#b45309');
  ctx.strokeStyle = gold;
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, size - 48, size - 48);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
  ctx.strokeRect(46, 46, size - 92, size - 92);
  ctx.fillStyle = '#fde047';
  for (const [cx, cy] of [[46, 46], [size - 46, 46], [46, size - 46], [size - 46, size - 46]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, TAU);
    ctx.fill();
  }
  const glow = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, 160);
  glow.addColorStop(0, 'rgba(253, 224, 71, 0.25)');
  glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  ctx.font = 'bold 290px "Frank Ruhl Libre", Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = gold;
  ctx.fillText(letter, size / 2, size / 2 + 12);
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.65)';
  ctx.strokeText(letter, size / 2, size / 2 + 12);
  return upload(gl, c, true);
}

function shadowTexture(gl: WebGLRenderingContext): WebGLTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  g.addColorStop(0.55, 'rgba(2, 6, 20, 0.25)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return upload(gl, c, false);
}

/* ---------- geometry ---------- */
type V3 = [number, number, number];
interface Mesh {
  pos: WebGLBuffer;
  norm: WebGLBuffer;
  uv: WebGLBuffer;
  idx: WebGLBuffer;
  count: number;
}

function meshBuilder() {
  const pos: number[] = [], norm: number[] = [], uv: number[] = [], idx: number[] = [];
  const quad = (p0: V3, p1: V3, p2: V3, p3: V3, n: V3) => {
    const b = pos.length / 3;
    pos.push(...p0, ...p1, ...p2, ...p3);
    norm.push(...n, ...n, ...n, ...n);
    uv.push(0, 1, 1, 1, 1, 0, 0, 0);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  const tri = (p0: V3, p1: V3, p2: V3) => {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    const b = pos.length / 3;
    pos.push(...p0, ...p1, ...p2);
    norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    uv.push(0.5, 0, 0, 1, 1, 1);
    idx.push(b, b + 1, b + 2);
  };
  const box = (cx: number, cy: number, cz: number, sx: number, sy: number, sz: number) => {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
  };
  const cylinder = (yb: number, yt: number, rb: number, rt: number, segs: number) => {
    const b = pos.length / 3;
    const sl = Math.hypot(yt - yb, rb - rt) || 1;
    const ny = (rb - rt) / sl, nr = (yt - yb) / sl;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * TAU, ca = Math.cos(a), sa = Math.sin(a);
      pos.push(ca * rb, yb, sa * rb, ca * rt, yt, sa * rt);
      norm.push(ca * nr, ny, sa * nr, ca * nr, ny, sa * nr);
      uv.push(i / segs, 1, i / segs, 0);
    }
    for (let i = 0; i < segs; i++) {
      const i0 = b + i * 2;
      idx.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2);
    }
  };
  const disk = (y: number, r: number, segs: number) => {
    const c = pos.length / 3;
    pos.push(0, y, 0);
    norm.push(0, 1, 0);
    uv.push(0.5, 0.5);
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * TAU;
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      norm.push(0, 1, 0);
      uv.push(0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a));
    }
    for (let i = 0; i < segs; i++) idx.push(c, c + i + 2, c + i + 1);
  };
  const build = (gl: WebGLRenderingContext): Mesh => {
    const buf = (target: number, data: ArrayBufferView) => {
      const b = gl.createBuffer()!;
      gl.bindBuffer(target, b);
      gl.bufferData(target, data, gl.STATIC_DRAW);
      return b;
    };
    return {
      pos: buf(gl.ARRAY_BUFFER, new Float32Array(pos)),
      norm: buf(gl.ARRAY_BUFFER, new Float32Array(norm)),
      uv: buf(gl.ARRAY_BUFFER, new Float32Array(uv)),
      idx: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx)),
      count: idx.length,
    };
  };
  return { quad, tri, box, cylinder, disk, build };
}

/* ---------- shaders ---------- */
const VS = `
attribute vec3 aPos; attribute vec3 aNorm; attribute vec2 aUv;
uniform mat4 uModel; uniform mat4 uViewProj;
varying vec3 vWorldPos; varying vec3 vNormal; varying vec2 vUv;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vWorldPos = w.xyz;
  vNormal = normalize(mat3(uModel) * aNorm);
  vUv = aUv;
  gl_Position = uViewProj * w;
}`;
const FS = `
precision mediump float;
varying vec3 vWorldPos; varying vec3 vNormal; varying vec2 vUv;
uniform vec3 uCamPos; uniform vec3 uBaseColor;
uniform float uUseTex; uniform float uMetal; uniform float uAlpha; uniform float uIsShadow;
uniform sampler2D uTex;
void main() {
  if (uIsShadow > 0.5) { vec4 s = texture2D(uTex, vUv); gl_FragColor = vec4(s.rgb, s.a * uAlpha); return; }
  vec3 albedo = uUseTex > 0.5 ? texture2D(uTex, vUv).rgb : uBaseColor;
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L1 = normalize(vec3(3.5, 6.0, 4.5));
  float diff1 = max(dot(N, L1), 0.0);
  float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), mix(32.0, 72.0, uMetal));
  vec3 L2 = normalize(vec3(-4.0, 2.5, -3.5));
  float diff2 = max(dot(N, L2), 0.0);
  float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 28.0);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  vec3 ambient = albedo * vec3(0.36, 0.40, 0.52);
  vec3 diffuse = albedo * (diff1 * vec3(1.05, 0.98, 0.88) + diff2 * vec3(0.35, 0.52, 0.85));
  vec3 specColor = mix(vec3(1.0, 0.96, 0.86), albedo * 1.35 + vec3(0.25), uMetal);
  vec3 specular = specColor * (spec1 * mix(0.45, 1.15, uMetal) + spec2 * 0.35);
  vec3 rim = vec3(1.0, 0.86, 0.48) * fresnel * mix(0.25, 0.55, uMetal);
  vec3 color = ambient + diffuse + specular + rim;
  color = color / (color + vec3(0.55)) * 1.48;
  gl_FragColor = vec4(color, uAlpha);
}`;
const SPARK_VS = `
attribute vec3 aPos; attribute float aSize;
uniform mat4 uViewProj; uniform float uTime;
varying float vAlpha;
void main() {
  vec3 p = aPos;
  p.y = mod(p.y + uTime * 0.22, 5.2) - 0.3;
  p.x += sin(uTime * 0.7 + aPos.z * 2.0) * 0.12;
  vAlpha = sin(uTime * 2.0 + aPos.x * 3.0) * 0.35 + 0.55;
  gl_Position = uViewProj * vec4(p, 1.0);
  gl_PointSize = aSize;
}`;
const SPARK_FS = `
precision mediump float;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - vec2(0.5));
  if (d > 0.5) discard;
  gl_FragColor = vec4(1.0, 0.86, 0.42, smoothstep(0.5, 0.05, d) * vAlpha * 0.75);
}`;

function program(gl: WebGLRenderingContext, vs: string, fs: string): WebGLProgram {
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'program');
  return p;
}

/** WebGL here? (Otherwise `Dreidel3D` shows the flat SVG dreidel.) */
export function webglOk(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const mod = (a: number) => ((a % TAU) + TAU) % TAU;

/** `pe` — the dreidel of Israel: the side of ש shows פ (it plays the same). */
export function createDreidelScene(container: HTMLElement, reduced: boolean, pe = false): DreidelScene {
  const painted = (letter: SceneFace) => (pe && letter === 'ש' ? 'פ' : letter);
  const canvas = document.createElement('canvas');
  container.appendChild(canvas);
  const gl = (canvas.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'high-performance' }) ||
    canvas.getContext('experimental-webgl', { antialias: true, alpha: true })) as WebGLRenderingContext | null;
  if (!gl) throw new Error('no WebGL');

  const main = program(gl, VS, FS);
  const at = (n: string) => gl.getAttribLocation(main, n);
  const un = (n: string) => gl.getUniformLocation(main, n);
  const L = {
    aPos: at('aPos'), aNorm: at('aNorm'), aUv: at('aUv'),
    uModel: un('uModel'), uViewProj: un('uViewProj'), uCamPos: un('uCamPos'), uBaseColor: un('uBaseColor'),
    uUseTex: un('uUseTex'), uMetal: un('uMetal'), uAlpha: un('uAlpha'), uIsShadow: un('uIsShadow'), uTex: un('uTex'),
  };
  const sparkProg = program(gl, SPARK_VS, SPARK_FS);
  const SL = {
    aPos: gl.getAttribLocation(sparkProg, 'aPos'), aSize: gl.getAttribLocation(sparkProg, 'aSize'),
    uViewProj: gl.getUniformLocation(sparkProg, 'uViewProj'), uTime: gl.getUniformLocation(sparkProg, 'uTime'),
  };

  // four sides with letters
  const h = 0.65;
  const sides: { p: [V3, V3, V3, V3]; n: V3 }[] = [
    { p: [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h]], n: [0, 0, 1] },
    { p: [[h, -h, h], [h, -h, -h], [h, h, -h], [h, h, h]], n: [1, 0, 0] },
    { p: [[h, -h, -h], [-h, -h, -h], [-h, h, -h], [h, h, -h]], n: [0, 0, -1] },
    { p: [[-h, -h, -h], [-h, -h, h], [-h, h, h], [-h, h, -h]], n: [-1, 0, 0] },
  ];
  const faceMeshes = sides.map((s) => {
    const mb = meshBuilder();
    mb.quad(...s.p, s.n);
    return mb.build(gl);
  });
  const faceTex = FACES.map((f) => faceTexture(gl, painted(f.letter)));
  // the letter font may still be loading — draw the letters again when it is here
  document.fonts?.load('bold 290px "Frank Ruhl Libre"', 'נגהשפ').then(() => {
    if (disposed) return;
    FACES.forEach((f, i) => {
      gl.deleteTexture(faceTex[i]);
      faceTex[i] = faceTexture(gl, painted(f.letter));
    });
  }).catch(() => {});

  const capMb = meshBuilder();
  capMb.quad([-h, h, h], [h, h, h], [h, h, -h], [-h, h, -h], [0, 1, 0]);
  capMb.quad([-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h], [0, -1, 0]);
  const caps = capMb.build(gl);

  // gold: edges, handle and the four-sided point
  const goldMb = meshBuilder();
  const e = 0.055, len = h * 2 + e * 0.4;
  for (const [x, z] of [[-h, h], [h, h], [h, -h], [-h, -h]]) goldMb.box(x, 0, z, e, len, e);
  for (const y of [-h, h]) {
    goldMb.box(0, y, h, len, e, e);
    goldMb.box(0, y, -h, len, e, e);
    goldMb.box(h, y, 0, e, e, len);
    goldMb.box(-h, y, 0, e, e, len);
  }
  goldMb.cylinder(h, h + 0.12, 0.28, 0.2, 24);
  goldMb.cylinder(h + 0.12, h + 0.72, 0.145, 0.165, 24);
  goldMb.cylinder(h + 0.72, h + 0.83, 0.21, 0.18, 24);
  goldMb.disk(h + 0.83, 0.18, 24);
  const tip: V3 = [0, -1.48, 0];
  const c0: V3 = [-h, -h, h], c1: V3 = [h, -h, h], c2: V3 = [h, -h, -h], c3: V3 = [-h, -h, -h];
  goldMb.tri(c0, tip, c1);
  goldMb.tri(c1, tip, c2);
  goldMb.tri(c2, tip, c3);
  goldMb.tri(c3, tip, c0);
  const gold = goldMb.build(gl);

  const shMb = meshBuilder();
  const sr = 1.65;
  shMb.quad([-sr, 0, sr], [sr, 0, sr], [sr, 0, -sr], [-sr, 0, -sr], [0, 1, 0]);
  const shadow = shMb.build(gl);
  const shadowTex = shadowTexture(gl);

  const spPos = new Float32Array(SPARKS * 3), spSize = new Float32Array(SPARKS);
  for (let i = 0; i < SPARKS; i++) {
    const a = Math.random() * TAU, r = 1.6 + Math.random() * 3;
    spPos.set([Math.cos(a) * r, Math.random() * 5, Math.sin(a) * r], i * 3);
    spSize[i] = 3 + Math.random() * 4.5;
  }
  const sparkPos = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, sparkPos);
  gl.bufferData(gl.ARRAY_BUFFER, spPos, gl.STATIC_DRAW);
  const sparkSize = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, sparkSize);
  gl.bufferData(gl.ARRAY_BUFFER, spSize, gl.STATIC_DRAW);

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  // state
  type Mode = 'idle' | 'spinning' | 'stopping' | 'fallen';
  const st = {
    mode: 'idle' as Mode, spinY: 0, speed: 0, tiltX: 0, tiltZ: 0, centerY: 1.48, camY: 1.42,
    spinLeft: 0, stopFrom: 0, stopTo: 0, stopT: 0, camYaw: 0.42, camPitch: 0.48,
  };
  let landed: (() => void) | null = null;
  let disposed = false;

  const lie = (face: SceneFace) => {
    st.mode = 'fallen';
    st.spinY = FACES.find((f) => f.letter === face)!.y;
    st.tiltX = -Math.PI / 2;
    st.tiltZ = 0;
    st.centerY = 0.65;
    st.camY = 0.72;
    st.camYaw = 0;
    st.camPitch = 0.86;
  };
  const stopOn = (face: SceneFace) => {
    st.mode = 'stopping';
    st.stopFrom = st.spinY;
    st.stopT = 0;
    let delta = mod(FACES.find((f) => f.letter === face)!.y) - mod(st.spinY);
    if (delta < 0) delta += TAU;
    st.stopTo = st.spinY + TAU * 3 + delta;
  };

  // size: the canvas follows its box
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(container.clientWidth * dpr));
    const hh = Math.max(1, Math.floor(container.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== hh) {
      canvas.width = w;
      canvas.height = hh;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  ro?.observe(container);
  resize();

  // drag sideways — turn the camera (vertical touch drags scroll the page; a mouse also tilts it)
  let drag: { x: number; y: number; mouse: boolean } | null = null;
  const onDown = (ev: PointerEvent) => {
    drag = { x: ev.clientX, y: ev.clientY, mouse: ev.pointerType === 'mouse' };
  };
  const onMove = (ev: PointerEvent) => {
    if (!drag) return;
    st.camYaw -= (ev.clientX - drag.x) * 0.009;
    if (drag.mouse) st.camPitch = Math.max(0.18, Math.min(1.25, st.camPitch + (ev.clientY - drag.y) * 0.007));
    drag.x = ev.clientX;
    drag.y = ev.clientY;
  };
  const onUp = () => {
    drag = null;
  };
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  const draw = (mesh: Mesh, model: M4, o: { tex?: WebGLTexture; color?: number[]; metal?: number; alpha?: number; shadow?: boolean }) => {
    gl.uniformMatrix4fv(L.uModel, false, model);
    gl.uniform3fv(L.uBaseColor, o.color || [1, 1, 1]);
    gl.uniform1f(L.uUseTex, o.tex ? 1 : 0);
    gl.uniform1f(L.uMetal, o.metal || 0);
    gl.uniform1f(L.uAlpha, o.alpha ?? 1);
    gl.uniform1f(L.uIsShadow, o.shadow ? 1 : 0);
    if (o.tex) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, o.tex);
      gl.uniform1i(L.uTex, 0);
    }
    for (const [buf, loc, n] of [[mesh.pos, L.aPos, 3], [mesh.norm, L.aNorm, 3], [mesh.uv, L.aUv, 2]] as const) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idx);
    gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
  };

  let raf = 0;
  let last = 0;
  const frame = (ms: number) => {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    const t = ms * 0.001;
    const dt = Math.min(0.05, last ? t - last : 0.016);
    last = t;
    const ease = (k: number) => Math.min(1, dt * k);

    if (st.mode === 'idle') {
      st.spinY += dt * 0.55;
      st.tiltX += (0 - st.tiltX) * ease(6);
      st.tiltZ += (Math.sin(t * 1.4) * 0.05 - st.tiltZ) * ease(6);
      st.centerY += (1.48 - st.centerY) * ease(6);
      st.camY += (1.42 - st.camY) * ease(5);
    } else if (st.mode === 'spinning') {
      st.spinY += st.speed * dt;
      st.tiltX += (Math.sin(t * 7.5) * 0.085 - st.tiltX) * ease(8);
      st.tiltZ += (Math.cos(t * 7.5) * 0.085 - st.tiltZ) * ease(8);
      st.centerY += (1.48 - st.centerY) * ease(8);
      st.camY += (1.42 - st.camY) * ease(5);
      st.spinLeft -= dt;
      if (st.spinLeft <= 0 && pending) stopOn(pending);
    } else if (st.mode === 'stopping') {
      st.stopT = Math.min(1, st.stopT + dt / STOP_SECONDS);
      st.spinY = st.stopFrom + (st.stopTo - st.stopFrom) * easeOut(st.stopT);
      // falls on its side during the last 58 % of the slow-down
      const fall = Math.max(0, (st.stopT - 0.42) / 0.58);
      const fe = easeOut(fall);
      st.tiltX = (-Math.PI / 2) * fe;
      st.tiltZ = Math.sin(fall * Math.PI) * 0.14 * (1 - fe);
      st.centerY = 1.48 + (0.65 - 1.48) * fe;
      st.camY += (0.72 - st.camY) * ease(4);
      st.camYaw += (0 - st.camYaw) * ease(2.5);
      st.camPitch += (0.86 - st.camPitch) * ease(2.5);
      if (st.stopT >= 1) {
        st.mode = 'fallen';
        st.tiltX = -Math.PI / 2;
        st.tiltZ = 0;
        st.centerY = 0.65;
        const cb = landed;
        landed = null;
        pending = null;
        cb?.();
      }
    } else {
      st.camY += (0.72 - st.camY) * ease(4);
    }

    // the camera keeps the whole dreidel in the frame, whatever the box
    const aspect = canvas.width / Math.max(1, canvas.height);
    const fovy = (42 * Math.PI) / 180;
    const half = Math.tan(fovy / 2);
    const dist = Math.max(1.72 / half, 1.72 / (half * aspect)); // the dreidel fills its frame — as big as it can (владелец, 09.12.2026)
    const eye = [
      Math.sin(st.camYaw) * Math.cos(st.camPitch) * dist,
      st.camY + Math.sin(st.camPitch) * dist,
      Math.cos(st.camYaw) * Math.cos(st.camPitch) * dist,
    ];
    const viewProj = mul(perspective(fovy, aspect, 0.1, 100), lookAt(eye, [0, st.camY, 0]));

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(main);
    gl.uniformMatrix4fv(L.uViewProj, false, viewProj);
    gl.uniform3fv(L.uCamPos, eye);

    gl.depthMask(false);
    const s = st.mode === 'fallen' ? 1.15 : 0.88;
    draw(shadow, scale(translate(ident(), 0, 0.01, 0), s, 1, s), { tex: shadowTex, shadow: true, alpha: 0.9 });
    gl.depthMask(true);

    // model: T · Rz · Rx · Ry
    const model = rotate(rotate(rotate(translate(ident(), 0, st.centerY, 0), 'z', st.tiltZ), 'x', st.tiltX), 'y', st.spinY);
    faceMeshes.forEach((m, i) => draw(m, model, { tex: faceTex[i], metal: 0.25 }));
    draw(caps, model, { color: [0.09, 0.22, 0.56], metal: 0.35 });
    draw(gold, model, { color: [0.96, 0.75, 0.24], metal: 0.92 });

    if (!reduced) {
      gl.useProgram(sparkProg);
      gl.depthMask(false);
      gl.uniformMatrix4fv(SL.uViewProj, false, viewProj);
      gl.uniform1f(SL.uTime, t);
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkPos);
      gl.enableVertexAttribArray(SL.aPos);
      gl.vertexAttribPointer(SL.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkSize);
      gl.enableVertexAttribArray(SL.aSize);
      gl.vertexAttribPointer(SL.aSize, 1, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, SPARKS);
      gl.depthMask(true);
    }
  };
  let pending: SceneFace | null = null;
  raf = requestAnimationFrame(frame);

  return {
    spin(face, onLanded) {
      if (reduced) {
        lie(face);
        setTimeout(onLanded, 300);
        return;
      }
      landed = onLanded;
      pending = face;
      st.mode = 'spinning';
      st.speed = 13.5 + Math.random() * 3.5;
      st.spinLeft = SPIN_SECONDS;
    },
    show(face) {
      landed = null;
      pending = null;
      if (face) lie(face);
      else if (st.mode !== 'idle') st.mode = 'idle';
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    },
  };
}
