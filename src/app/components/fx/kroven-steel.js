// The hero: a slab of polished steel with KROVEN stamped into it.
// Moving across it heats the steel like a torch. The hot spot glows, and as it
// cools it leaves temper colours (pale straw, bronze, purple, blue), the same
// oxide colours real steel shows after heating. They fade over about 20 seconds.
//
// Cost control: the heat field runs at a quarter of the canvas size, the canvas
// is capped in pixels, and drawing stops when nothing is changing, when the
// hero is off screen, or when the tab is hidden.

const VERT = `#version 300 es
in vec2 p;
out vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

// Heat field: r = heat now (cools in about a second), g = the hottest the
// steel got recently (its temper colour, fades slowly).
const SIM = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 o;
uniform sampler2D prev;
uniform vec2 texel;
uniform vec2 aspect;
uniform vec2 a;
uniform vec2 b;
uniform float power;
uniform float radius;
uniform float coolHeat;
uniform float coolOxide;
void main() {
  vec4 c = texture(prev, uv);
  float around = texture(prev, uv + vec2(texel.x, 0.0)).r + texture(prev, uv - vec2(texel.x, 0.0)).r
               + texture(prev, uv + vec2(0.0, texel.y)).r + texture(prev, uv - vec2(0.0, texel.y)).r;
  float heat = mix(c.r, around * 0.25, 0.3);
  vec2 p = uv * aspect;
  vec2 pa = p - a * aspect;
  vec2 ba = (b - a) * aspect;
  float t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  float d = length(pa - ba * t);
  heat += power * exp(-(d * d) / (radius * radius));
  heat = min(heat * coolHeat, 1.15);
  float oxide = max(c.g * coolOxide, smoothstep(0.04, 1.0, heat));
  o = vec4(heat, oxide, 0.0, 1.0);
}`;

const DRAW = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 o;
uniform sampler2D heatTex;
uniform sampler2D maskTex;
uniform sampler2D bevelTex;
uniform vec2 res;
uniform vec2 light;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// Oxide film colours, in the order steel shows them as it gets hotter.
vec3 temper(float x) {
  vec3 c = vec3(1.0);
  c = mix(c, vec3(1.00, 0.86, 0.52), smoothstep(0.05, 0.15, x));
  c = mix(c, vec3(0.86, 0.55, 0.24), smoothstep(0.15, 0.27, x));
  c = mix(c, vec3(0.62, 0.27, 0.50), smoothstep(0.27, 0.39, x));
  c = mix(c, vec3(0.22, 0.32, 0.82), smoothstep(0.39, 0.53, x));
  c = mix(c, vec3(0.55, 0.70, 0.88), smoothstep(0.58, 0.85, x));
  return c;
}
// Glow of hot steel: dull red, orange, then yellow-white.
vec3 glow(float h) {
  vec3 c = vec3(0.0);
  c = mix(c, vec3(0.55, 0.04, 0.0), smoothstep(0.32, 0.55, h));
  c = mix(c, vec3(1.0, 0.33, 0.04), smoothstep(0.55, 0.8, h));
  c = mix(c, vec3(1.0, 0.86, 0.58), smoothstep(0.8, 1.1, h));
  return c;
}
// A dark studio with two long softboxes, as seen reflected in the steel.
vec3 studio(vec2 uv, vec3 r) {
  float y = uv.y + r.y * 0.22;
  float x = uv.x + r.x * 0.15;
  vec3 c = mix(vec3(0.06, 0.07, 0.10), vec3(0.25, 0.28, 0.33), smoothstep(0.05, 1.0, y));
  float top = smoothstep(0.16, 0.0, abs(y - 0.86)) * smoothstep(-0.2, 0.3, x) * smoothstep(1.2, 0.75, x);
  float low = smoothstep(0.06, 0.0, abs(y - 0.12)) * smoothstep(0.1, 0.7, x);
  return c + vec3(0.62, 0.67, 0.74) * top + vec3(0.30, 0.34, 0.41) * low;
}
void main() {
  vec2 px = uv * res;
  vec2 tx = 1.0 / res;
  float m = texture(maskTex, uv).r;
  float bx = texture(bevelTex, uv + vec2(tx.x * 3.0, 0.0)).r - texture(bevelTex, uv - vec2(tx.x * 3.0, 0.0)).r;
  float by = texture(bevelTex, uv + vec2(0.0, tx.y * 3.0)).r - texture(bevelTex, uv - vec2(0.0, tx.y * 3.0)).r;

  // Brushed finish: fine streaks along the length of the slab.
  float g1 = vnoise(vec2(px.x * 0.015, px.y * 1.1)) - 0.5;
  float g2 = vnoise(vec2(px.x * 0.003, px.y * 0.28)) - 0.5;
  float grain = (g1 * 0.022 + g2 * 0.03) * (1.0 - m * 0.5);
  vec3 n = normalize(vec3(bx * 6.5, by * 6.5 + grain, 1.0));
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);

  vec3 steel = vec3(0.70, 0.72, 0.75);
  vec3 col = studio(uv, r) * steel * (1.0 + g1 * 0.10 + g2 * 0.14);
  float wall = n.y / max(n.z, 0.2);
  col += vec3(0.55, 0.58, 0.63) * smoothstep(0.0, 0.9, wall) * 0.42;
  col *= 1.0 - smoothstep(0.0, 0.9, -wall) * 0.55;
  col += vec3(0.30, 0.32, 0.36) * smoothstep(0.0, 0.9, -n.x / max(n.z, 0.2)) * 0.18;

  // Key light that follows the pointer, stretched along the brushing.
  vec3 l = normalize(vec3((light - uv) * vec2(res.x / res.y, 1.0), 0.55));
  vec3 h = normalize(l + vec3(0.0, 0.0, 1.0));
  float spec = exp(-((h.x * h.x) / 0.30 + (h.y * h.y) / 0.012) / (h.z * h.z));
  col += vec3(0.85, 0.88, 0.92) * spec * 0.55 * (1.0 - m * 0.65);

  // The stamped floor of each letter is rougher and darker.
  col = mix(col, col * 0.62 + vec3(0.025, 0.03, 0.04) + (hash(px) - 0.5) * 0.025, m * 0.9);

  vec2 heat = texture(heatTex, uv).rg;
  float film = smoothstep(0.03, 0.1, heat.g);
  col *= mix(vec3(1.0), temper(heat.g) * 1.35, film);
  col += glow(heat.r) * 1.5;

  vec2 v = (uv - 0.5) * vec2(1.0, 1.25);
  col *= 1.0 - 0.45 * dot(v, v);
  col = col / (1.0 + col * 0.35);
  col += (hash(px + 0.5) - 0.5) / 255.0;
  o = vec4(col, 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

function program(gl, frag) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(p, 0, 'p');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(p, i).name;
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

// Draws the word white on black twice: sharp (the letter floor) and blurred
// (the sloped walls of the stamp). Returns the word's box in uv units.
function stampCanvases(w, h, word, family) {
  const narrow = w / h < 0.95;
  const mask = document.createElement('canvas');
  const bevel = document.createElement('canvas');
  mask.width = bevel.width = w;
  mask.height = bevel.height = h;
  const mc = mask.getContext('2d');
  const bc = bevel.getContext('2d');

  const lines = narrow ? [word.slice(0, Math.ceil(word.length / 2)), word.slice(Math.ceil(word.length / 2))] : [word];
  mc.font = `900 100px ${family}`;
  const widest = Math.max(...lines.map((l) => mc.measureText(l).width));
  const m = mc.measureText(word);
  const capH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const gap = 0.12; // between stacked lines, in cap heights
  const blockRatio = (capH * (lines.length + gap * (lines.length - 1))) / widest;
  let width = w * (narrow ? 0.82 : 0.84);
  if (width * blockRatio > h * (narrow ? 0.5 : 0.5)) width = (h * 0.5) / blockRatio;
  const size = (100 * width) / widest;
  const font = `900 ${size}px ${family}`;
  const lineH = (capH * size) / 100;
  const textH = width * blockRatio;
  const cx = w / 2;
  const cy = h * (narrow ? 0.4 : 0.47);
  const top = cy - textH / 2;
  const baselines = lines.map((_, i) => top + lineH * (i + 1) + lineH * gap * i - ((m.actualBoundingBoxDescent * size) / 100));

  for (const c of [mc, bc]) {
    c.fillStyle = '#000';
    c.fillRect(0, 0, w, h);
    c.font = font;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
  }
  mc.fillStyle = '#fff';
  lines.forEach((l, i) => mc.fillText(l, cx, baselines[i]));

  // Blur through a shadow cast from outside the canvas: works in every browser.
  const blur = Math.max(3, size * 0.035);
  bc.shadowColor = '#fff';
  bc.shadowBlur = blur;
  bc.shadowOffsetX = w * 2;
  bc.fillStyle = '#fff';
  lines.forEach((l, i) => bc.fillText(l, cx - w * 2, baselines[i]));

  return {
    mask,
    bevel,
    box: { x0: (cx - width / 2) / w, x1: (cx + width / 2) / w, y: 1 - cy / h, h: textH / h, stacked: lines.length > 1 },
  };
}

// intro: 'load' runs the opening torch on page load, 'visible' when the slab first
// scrolls into view, 'none' skips it. Returns { gl, destroy }.
export function startSteel(canvas, { word = 'KROVEN', family = '"Big Shoulders Display Variable"', reducedMotion = false, intro: introMode = 'load' } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const floatOk = !!gl.getExtension('EXT_color_buffer_float');
  const sim = program(gl, SIM);
  const draw = program(gl, DRAW);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const coarse = matchMedia('(pointer: coarse)').matches;
  let W = 0, H = 0, SW = 0, SH = 0;
  let heat = [], fbo = [], maskTex = null, bevelTex = null, box = null;
  let cur = 0;

  function texture(w, h, data) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (data) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, data);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    } else if (floatOk) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    return t;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    let dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
    const maxPx = coarse ? 1.4e6 : 2.6e6;
    if (rect.width * rect.height * dpr * dpr > maxPx) dpr = Math.sqrt(maxPx / (rect.width * rect.height));
    W = Math.max(2, Math.round(rect.width * dpr));
    H = Math.max(2, Math.round(rect.height * dpr));
    canvas.width = W;
    canvas.height = H;
    SW = Math.max(64, Math.round(W / 4));
    SH = Math.max(64, Math.round(H / 4));

    for (const t of [...heat, maskTex, bevelTex]) if (t) gl.deleteTexture(t);
    for (const f of fbo) gl.deleteFramebuffer(f);
    heat = [texture(SW, SH), texture(SW, SH)];
    fbo = heat.map((t) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return f;
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const s = stampCanvases(W, H, word, family);
    maskTex = texture(W, H, s.mask);
    bevelTex = texture(W, H, s.bevel);
    box = s.box;
  }

  // Torch state, in uv units (0..1, y up).
  const torch = { x: 0, y: 0, px: 0, py: 0, on: false, fresh: true, moved: 0 };
  const lightAt = { x: 0.28, y: 0.82, tx: 0.28, ty: 0.82 };
  let intro = null;
  let lastActive = performance.now();
  let visible = true;
  let raf = 0;
  let last = performance.now();

  function step(dt, a, b, power) {
    const k = dt * 60;
    gl.useProgram(sim.p);
    gl.viewport(0, 0, SW, SH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[1 - cur]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, heat[cur]);
    gl.uniform1i(sim.u.prev, 0);
    gl.uniform2f(sim.u.texel, 1 / SW, 1 / SH);
    gl.uniform2f(sim.u.aspect, W / H, 1);
    gl.uniform2f(sim.u.a, a[0], a[1]);
    gl.uniform2f(sim.u.b, b[0], b[1]);
    gl.uniform1f(sim.u.power, power * k);
    // Torch size follows the slab's shape: thinner on a tall phone screen.
    gl.uniform1f(sim.u.radius, 0.045 * Math.min(1, Math.max(0.62, W / H)));
    gl.uniform1f(sim.u.coolHeat, Math.pow(0.986, k));
    gl.uniform1f(sim.u.coolOxide, Math.pow(floatOk ? 0.9993 : 0.992, k));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cur = 1 - cur;
  }

  function render() {
    gl.useProgram(draw.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    const units = [heat[cur], maskTex, bevelTex];
    ['heatTex', 'maskTex', 'bevelTex'].forEach((name, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, units[i]);
      gl.uniform1i(draw.u[name], i);
    });
    gl.uniform2f(draw.u.res, W, H);
    gl.uniform2f(draw.u.light, lightAt.x, lightAt.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // The torch path for the opening moment: once along the word, with a wobble.
  function introPoint(t) {
    const x = box.x0 - 0.02 + (box.x1 - box.x0 + 0.04) * t;
    const y = box.y + Math.sin(t * Math.PI * (box.stacked ? 2 : 3)) * box.h * (box.stacked ? 0.3 : 0.18);
    return [x, y];
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    let a = [0, 0], b = [0, 0], power = 0;

    if (intro && now >= intro.start) {
      // Advance by capped frame time, so a slow first frame doesn't make the torch jump.
      intro.t = Math.min(intro.t + (dt * 1000) / intro.ms, 1);
      const t = intro.t;
      const e = t;
      a = introPoint(intro.e);
      b = introPoint(e);
      intro.e = e;
      power = 0.13;
      lightAt.tx = b[0];
      lightAt.ty = b[1] + 0.25;
      lastActive = now;
      if (t >= 1) intro = null;
    } else if (torch.on) {
      a = [torch.px, torch.py];
      b = [torch.x, torch.y];
      torch.px = torch.x;
      torch.py = torch.y;
      power = 0.13 * Math.max(0, 1 - (now - torch.moved) / 500);
    }

    lightAt.x += (lightAt.tx - lightAt.x) * Math.min(1, dt * 4);
    lightAt.y += (lightAt.ty - lightAt.y) * Math.min(1, dt * 4);
    step(dt, a, b, power);
    render();
    // Keep drawing while there is heat or colour left to fade.
    if (intro) lastActive = now;
    if (visible && now - lastActive < 26000) raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (!raf && visible && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  function toUv(e) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  }

  const host = canvas.parentElement;
  const ac = new AbortController();
  const on = { signal: ac.signal };
  host.addEventListener('pointermove', (e) => {
    const [x, y] = toUv(e);
    if (torch.fresh || !torch.on) { torch.px = x; torch.py = y; torch.fresh = false; }
    torch.x = x;
    torch.y = y;
    torch.moved = performance.now();
    torch.on = e.pointerType === 'mouse' || e.buttons > 0 || e.pressure > 0;
    lightAt.tx = x;
    lightAt.ty = y + 0.2;
    lastActive = performance.now();
    wake();
  }, on);
  host.addEventListener('pointerdown', (e) => {
    const [x, y] = toUv(e);
    torch.px = torch.x = x;
    torch.py = torch.y = y;
    torch.moved = performance.now();
    torch.on = true;
    lastActive = performance.now();
    wake();
  }, on);
  for (const type of ['pointerleave', 'pointercancel', 'pointerup']) {
    host.addEventListener(type, (e) => {
      if (type === 'pointerup' && e.pointerType === 'mouse') return;
      torch.on = false;
      torch.fresh = true;
    }, on);
  }

  let introWaiting = false;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && introWaiting) {
      introWaiting = false;
      intro = { start: performance.now() + 250, ms: 2300, e: 0, t: 0 };
    }
    if (visible) wake();
  }, { threshold: 0.35 });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); }, on);

  let resizeTimer = 0;
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    // Phones fire resize when the address bar hides; only rebuild on a real width change.
    if (coarse && window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); render(); wake(); }, 150);
  }, on);

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    raf = 0;
    canvas.dispatchEvent(new CustomEvent('steel-lost', { bubbles: true }));
  }, on);

  resize();
  if (reducedMotion) {
    // No opening animation: lay the torch path down at once and show the result.
    let e0 = 0;
    for (let i = 1; i <= 90; i++) {
      const e1 = i / 90;
      step(1 / 60, introPoint(e0), introPoint(e1), 0.15);
      e0 = e1;
    }
    for (let i = 0; i < 120; i++) step(1 / 60, [0, 0], [0, 0], 0);
    render();
  } else if (introMode === 'load') {
    intro = { start: performance.now() + 450, ms: 2300, e: 0, t: 0 };
    render();
    wake();
  } else {
    introWaiting = introMode === 'visible';
    render();
  }

  function destroy() {
    ac.abort();
    io.disconnect();
    cancelAnimationFrame(raf);
    raf = 0;
    clearTimeout(resizeTimer);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return { gl, destroy };
}
