/**
 * Generates the animated SVG banners used in README.md.
 * Edit CONFIG below, then run:  node scripts/generate.js
 *
 * Everything is pure SVG (SMIL + CSS animations) so it renders on GitHub,
 * which strips JavaScript from READMEs. Big lettering is converted to vector
 * outlines (Orbitron Black, SIL Open Font License) and extruded into 3D, so it
 * looks identical for every visitor. 3D wireframes are real 3D models projected
 * with perspective and pre-computed into path keyframes.
 */
const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');

// ───────────────────────────── EDIT ME ─────────────────────────────
const CONFIG = {
  username: 'TopStarAIStudio', // GitHub account the live stats are read from
  brand: 'TOPSTAR',
  brandSub: 'AI STUDIO',
  tagline: 'Crafting intelligent apps from pixels to production',
  aiTopics: ['LLMs & RAG', 'AI Agents', 'Deep Learning', 'Computer Vision', 'NLP', 'MLOps'],
  stack: [
    { name: 'FRONTEND', color: '#22d3ee', tech: 'React · Next.js · Tailwind' },
    { name: 'BACKEND', color: '#a855f7', tech: 'Node.js · Express · GraphQL' },
    { name: 'DATABASE', color: '#ec4899', tech: 'PostgreSQL · MongoDB · Redis' },
    { name: 'DEVOPS', color: '#f59e0b', tech: 'Docker · AWS · CI/CD' },
  ],
  aiLine: 'Claude API · LangChain · RAG',
  services: [
    { title: 'AI AGENTS', shape: 'ico', color: '#a855f7', desc: ['LLM assistants & copilots', 'RAG · tools · reasoning'] },
    { title: 'WEB APPS', shape: 'cube', color: '#22d3ee', desc: ['Fast, beautiful full stack', 'products that scale'] },
    { title: 'AUTOMATION', shape: 'torus', color: '#ec4899', desc: ['Workflows that run', 'themselves, 24/7'] },
  ],
  sectionTitles: { 'title-tech.svg': 'TECH ARSENAL', 'title-stats.svg': 'GITHUB STATS' },
};
// ───────────────────────────────────────────────────────────────────

const OUT = path.join(__dirname, '..', 'assets');
fs.mkdirSync(OUT, { recursive: true });

const fontBuf = fs.readFileSync(require.resolve('@fontsource/orbitron/files/orbitron-latin-900-normal.woff'));
const FONT3D = opentype.parse(fontBuf.buffer.slice(fontBuf.byteOffset, fontBuf.byteOffset + fontBuf.byteLength));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = (n) => Math.round(n * 10) / 10;
let seed = 1337;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = (a, b) => a + rand() * (b - a);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
let uid = 0;

const FONT = "'Segoe UI', Inter, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'JetBrains Mono', 'Fira Code', Consolas, 'Courier New', monospace";

// ───────────── 3D lettering ─────────────
function layout(text, size, spacing = 0) {
  const scale = size / FONT3D.unitsPerEm;
  const glyphs = FONT3D.stringToGlyphs(text);
  const pos = [];
  let w = 0;
  glyphs.forEach((g, i) => {
    pos.push(w);
    w += g.advanceWidth * scale + spacing;
    if (i < glyphs.length - 1) w += FONT3D.getKerningValue(g, glyphs[i + 1]) * scale;
  });
  return { glyphs, pos, width: w - spacing };
}

/**
 * Extruded 3D letters. anim: wave | pop | flip | glitch
 * front: fill for the face, side: [back colour, near colour] of the extrusion.
 */
function text3d({ text, x, y, size, anchor = 'middle', depth = 12, front = 'url(#holo)', side = ['#1e0b3d', '#7c3aed'], anim = 'wave', spacing = 0, swing = true, rgb = false, step = size / 80 }) {
  const { glyphs, pos, width } = layout(text, size, spacing);
  const x0 = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  let defs = '', body = '';
  glyphs.forEach((g, i) => {
    const gp = g.getPath(0, 0, size);
    if (!gp.commands.length) return;
    const id = `L${uid++}`, bb = gp.getBoundingBox();
    defs += `<path id="${id}" d="${gp.toPathData(1)}"/><clipPath id="${id}c"><use xlink:href="#${id}"/></clipPath>`;
    let layers = '';
    for (let k = depth; k >= 1; k--) {
      const kx = r1(k * step), ky = r1(k * step);
      const sw = swing
        ? `<animateTransform attributeName="transform" type="translate" values="${kx},${ky};${-kx},${ky};${kx},${ky}" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="6s" repeatCount="indefinite"/>`
        : '';
      layers += `<use xlink:href="#${id}" fill="${mix(side[0], side[1], 1 - k / depth)}" transform="translate(${kx},${ky})">${sw}</use>`;
    }
    const rgbLayers = rgb
      ? `<use xlink:href="#${id}" class="rgbA" fill="#22d3ee"/><use xlink:href="#${id}" class="rgbB" fill="#ec4899"/>`
      : '';
    const t = (0.1 + i * 0.035).toFixed(3), t2 = (0.1 + i * 0.035 + 0.12).toFixed(3);
    const shine = `<g clip-path="url(#${id}c)"><rect y="${r1(bb.y1 - 10)}" width="${r1(size * 0.22)}" height="${r1(bb.y2 - bb.y1 + 20)}" fill="#fff" opacity=".75" transform="skewX(-20)"><animate attributeName="x" values="${r1(bb.x1 - size * 0.6)};${r1(bb.x1 - size * 0.6)};${r1(bb.x2 + size * 0.6)};${r1(bb.x2 + size * 0.6)}" keyTimes="0;${t};${t2};1" dur="4s" repeatCount="indefinite"/></rect></g>`;
    const delay = anim === 'flip' ? i * 0.15 : i * 0.1;
    body += `<g transform="translate(${r1(x0 + pos[i])} ${y})"><g class="L-${anim}" style="animation-delay:${delay.toFixed(2)}s">${layers}${rgbLayers}<use xlink:href="#${id}" fill="${front}" stroke="#fff" stroke-opacity=".55" stroke-width="${r1(size / 90)}"/>${shine}</g></g>`;
  });
  return { defs, body, width, x0 };
}

/** Neon sign letters that draw their outline, light up, then flicker. */
function neon({ text, x, y, size, color, spacing = 0, dur = 8 }) {
  const { glyphs, pos, width } = layout(text, size, spacing);
  const x0 = x - width / 2;
  let body = '';
  glyphs.forEach((g, i) => {
    const d = g.getPath(x0 + pos[i], y, size).toPathData(1);
    if (!d) return;
    const s = i * 0.035;
    body += `<path d="${d}" pathLength="100" stroke="${color}" stroke-width="1.8" fill="${color}" fill-opacity="0" stroke-dasharray="100" stroke-dashoffset="100">
      <animate attributeName="stroke-dashoffset" values="100;100;0;0;100" keyTimes="0;${s.toFixed(3)};${(s + 0.3).toFixed(3)};.95;1" dur="${dur}s" repeatCount="indefinite"/>
      <animate attributeName="fill-opacity" values="0;0;.9;.9;0" keyTimes="0;${(s + 0.32).toFixed(3)};${(s + 0.36).toFixed(3)};.92;1" dur="${dur}s" repeatCount="indefinite"/></path>`;
  });
  return `<g filter="url(#neon)"><animate attributeName="opacity" values="1;1;.35;1;.6;1;1" keyTimes="0;.6;.62;.64;.66;.68;1" dur="${dur / 2}s" repeatCount="indefinite"/>${body}</g>`;
}

const LETTER_CSS = `
  .L-wave,.L-pop,.L-flip,.L-glitch{transform-box:fill-box;transform-origin:center}
  .L-wave{animation:Lwave 2.6s ease-in-out infinite}
  @keyframes Lwave{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-12px) rotate(-3deg)}50%{transform:translateY(0) rotate(0)}}
  .L-pop{animation:Lpop 3.5s cubic-bezier(.3,1.6,.5,1) infinite}
  @keyframes Lpop{0%,55%,100%{transform:scale(1) rotate(0)}65%{transform:scale(1.28) rotate(-8deg)}75%{transform:scale(.92) rotate(4deg)}85%{transform:scale(1) rotate(0)}}
  .L-flip{animation:Lflip 5s ease-in-out infinite}
  @keyframes Lflip{0%,60%,100%{transform:scaleX(1)}68%{transform:scaleX(0) translateY(-8px)}76%{transform:scaleX(-1) translateY(-14px)}84%{transform:scaleX(0) translateY(-8px)}92%{transform:scaleX(1)}}
  .L-glitch{animation:Lglitch 4s steps(1) infinite}
  @keyframes Lglitch{0%,86%,100%{transform:none}88%{transform:translate(-4px,0) skewX(12deg)}90%{transform:translate(5px,-2px)}92%{transform:translate(-2px,2px) skewX(-8deg)}94%{transform:none}}
  .rgbA,.rgbB{opacity:0;animation:rgb 4s steps(1) infinite}
  .rgbB{animation-delay:.08s}
  @keyframes rgb{0%,86%,100%{opacity:0;transform:none}87%{opacity:.9;transform:translate(-6px,1px)}90%{opacity:.9;transform:translate(6px,-2px)}93%{opacity:.9;transform:translate(-3px,0)}95%{opacity:0}}
`;

const holo = (id, colors, dur = '3s') => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1" spreadMethod="repeat">
  ${colors.map((c, i) => `<stop offset="${(i / (colors.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join('')}
  <animateTransform attributeName="gradientTransform" type="translate" values="0 0;1 1" dur="${dur}" repeatCount="indefinite"/>
</linearGradient>`;
const HOLO = holo('holo', ['#ffffff', '#67e8f9', '#c084fc', '#f9a8d4', '#ffffff']);
const PLASMA = holo('plasma', ['#22d3ee', '#3b82f6', '#a855f7', '#ec4899', '#f59e0b', '#22d3ee'], '4s');

const sparkle = (x, y, s, delay, color = '#fff') =>
  `<g transform="translate(${x} ${y})"><path d="M0,-10L2,-2L10,0L2,2L0,10L-2,2L-10,0L-2,-2Z" fill="${color}" filter="url(#glow)" transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;${s};0;0" keyTimes="0;.15;.3;1" dur="3s" begin="${delay}s" repeatCount="indefinite"/></path></g>`;

// ───────────── 3D wireframe helpers ─────────────
function project([x, y, z], ang, tilt, persp) {
  let c = Math.cos(ang), s = Math.sin(ang);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(tilt); s = Math.sin(tilt);
  [y, z] = [y * c - z * s, y * s + z * c];
  const f = persp / (persp - z);
  return [x * f, y * f];
}

function wireframe({ verts = [], edges = [], polylines = [], sweep, frames, tilt, cx, cy, scale, persp = 5 }) {
  const ds = [];
  for (let i = 0; i <= frames; i++) {
    const a = (sweep * i) / frames;
    const pt = (p) => {
      const [x, y] = project(p, a, tilt, persp);
      return `${r1(cx + x * scale)},${r1(cy - y * scale)}`;
    };
    let d = '';
    for (const [u, v] of edges) d += `M${pt(verts[u])}L${pt(verts[v])}`;
    for (const pl of polylines) d += 'M' + pl.map(pt).join('L');
    ds.push(d);
  }
  return ds;
}

const animPath = (ds, dur, attrs) =>
  `<path d="${ds[0]}" ${attrs}><animate attributeName="d" dur="${dur}" repeatCount="indefinite" values="${ds.join(';')}"/></path>`;
/** One animated model drawn twice (soft glow + crisp line) without duplicating keyframes. */
const glowModel = (ds, dur, glowAttrs, lineAttrs) => {
  const id = `M${uid++}`;
  return `<defs><path id="${id}" d="${ds[0]}"><animate attributeName="d" dur="${dur}" repeatCount="indefinite" values="${ds.join(';')}"/></path></defs><use xlink:href="#${id}" ${glowAttrs}/><use xlink:href="#${id}" ${lineAttrs}/>`;
};

const CUBE = (() => {
  const verts = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) verts.push([x, y, z]);
  const edges = [];
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++)
      if (verts[i].filter((v, k) => v !== verts[j][k]).length === 1) edges.push([i, j]);
  return { verts, edges };
})();

const ICO = (() => {
  const p = (1 + Math.sqrt(5)) / 2;
  const raw = [];
  for (const a of [-1, 1]) for (const b of [-p, p]) raw.push([0, a, b], [a, b, 0], [b, 0, a]);
  const edges = [];
  for (let i = 0; i < raw.length; i++)
    for (let j = i + 1; j < raw.length; j++) {
      const d2 = raw[i].reduce((s, v, k) => s + (v - raw[j][k]) ** 2, 0);
      if (Math.abs(d2 - 4) < 1e-6) edges.push([i, j]);
    }
  const n = Math.hypot(1, p);
  return { verts: raw.map((v) => v.map((c) => c / n)), edges };
})();

const GLOBE = (() => {
  const lines = [];
  for (let k = 0; k < 6; k++) {
    const th = (k * Math.PI) / 6, pl = [];
    for (let i = 0; i <= 32; i++) {
      const t = (i * 2 * Math.PI) / 32;
      pl.push([Math.cos(t) * Math.cos(th), Math.sin(t), Math.cos(t) * Math.sin(th)]);
    }
    lines.push(pl);
  }
  for (const lat of [-60, -30, 0, 30, 60]) {
    const ph = (lat * Math.PI) / 180, pl = [];
    for (let i = 0; i <= 24; i++) {
      const t = (i * 2 * Math.PI) / 24;
      pl.push([Math.cos(ph) * Math.cos(t), Math.sin(ph), Math.cos(ph) * Math.sin(t)]);
    }
    lines.push(pl);
  }
  return lines;
})();

const TORUS = (() => {
  const R = 0.8, r = 0.32, lines = [];
  const P = (u, v) => [(R + r * Math.cos(v)) * Math.cos(u), (R + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v)];
  for (let k = 0; k < 14; k++) {
    const u = (k * 2 * Math.PI) / 14;
    lines.push(Array.from({ length: 17 }, (_, i) => P(u, (i * 2 * Math.PI) / 16)));
  }
  for (let k = 0; k < 4; k++) {
    const v = (k * Math.PI) / 2;
    lines.push(Array.from({ length: 33 }, (_, i) => P((i * 2 * Math.PI) / 32, v)));
  }
  return lines;
})();

const FILTERS = `<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="neon" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.5" result="a"/><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="a"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".6"/></filter>`;

const svg = (w, h, css, defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">
<style>${LETTER_CSS}${css}</style>
<defs>${FILTERS}${HOLO}${PLASMA}${defs}</defs>
${body}
</svg>\n`;

// ───────────── HEADER ─────────────
function flatPath(text, x, y, size, spacing = 0, anchor = 'middle') {
  const { glyphs, pos, width } = layout(text, size, spacing);
  const x0 = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  let d = '', bb = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };
  glyphs.forEach((g, i) => {
    const p = g.getPath(x0 + pos[i], y, size);
    if (!p.commands.length) return;
    d += p.toPathData(1);
    const b = p.getBoundingBox();
    bb = { x1: Math.min(bb.x1, b.x1), y1: Math.min(bb.y1, b.y1), x2: Math.max(bb.x2, b.x2), y2: Math.max(bb.y2, b.y2) };
  });
  return { d, bb, x0, width };
}

function header() {
  const W = 1200, H = 470, CX = 600, AY = 300, AS = 210, SP = 18;
  const flat = flatPath('AI', CX, AY, AS, SP);
  const bb = flat.bb;
  const ai = text3d({ text: 'AI', x: CX, y: AY, size: AS, depth: 20, step: 1.3, anim: 'none', spacing: SP, front: 'url(#plasma)', side: ['#05031a', '#4338ca'] });
  const brand = text3d({ text: CONFIG.brand, x: CX, y: 108, size: 44, depth: 7, anim: 'wave', spacing: 16 });

  // circuit traces flowing into the letters
  let traces = '';
  for (let i = 0; i < 18; i++) {
    const left = i % 2 === 0;
    const sy = r1(pick(120, 420)), ey = r1(pick(bb.y1 + 15, bb.y2 - 15));
    const ex = r1(bb.x1 - pick(18, 70));
    const dy = Math.abs(ey - sy);
    const mid = Math.max(20, Math.min(pick(120, 260), ex - dy - 15));
    const pts = [[0, sy], [mid, sy], [Math.min(mid + dy, ex - 8), ey], [ex, ey]].map(([x, y]) => [left ? x : r1(W - x), y]);
    const d = 'M' + pts.map((p) => p.join(',')).join('L');
    const c = ['#22d3ee', '#818cf8', '#e879f9'][i % 3];
    const [px, py] = pts[3];
    traces += `<path d="${d}" stroke="${c}" stroke-width="1.2" opacity=".22"/>
      <path d="${d}" pathLength="100" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="7 93" filter="url(#glow)"><animate attributeName="stroke-dashoffset" values="100;0" dur="${r1(pick(1.8, 3.6))}s" begin="-${r1(pick(0, 3))}s" repeatCount="indefinite"/></path>
      <circle cx="${px}" cy="${py}" r="3.5" fill="#0b0f2a" stroke="${c}" stroke-width="1.5"><animate attributeName="r" values="3;5;3" dur="${r1(pick(1.2, 2.4))}s" repeatCount="indefinite"/></circle>`;
  }

  // 3D rings that pass behind and in front of the letters
  const rings = [
    { rx: 340, ry: 58, rot: -8, cy: AY - 70, dur: 6, color: '#22d3ee' },
    { rx: 300, ry: 44, rot: 11, cy: AY - 60, dur: 8, color: '#e879f9' },
  ];
  let ringBack = '', ringFront = '';
  rings.forEach((r) => {
    const L = CX - r.rx, tf = `rotate(${r.rot} ${CX} ${r.cy})`;
    const back = `M${L},${r.cy} a${r.rx},${r.ry} 0 1,1 ${2 * r.rx},0`;
    const front = `M${L},${r.cy} a${r.rx},${r.ry} 0 1,0 ${2 * r.rx},0`;
    const motion = `M${L},${r.cy} a${r.rx},${r.ry} 0 1,0 ${2 * r.rx},0 a${r.rx},${r.ry} 0 1,0 ${-2 * r.rx},0`;
    const dot = (vis) => `<g filter="url(#glow)" opacity="0"><animate attributeName="opacity" values="${vis}" keyTimes="0;.5" calcMode="discrete" dur="${r.dur}s" repeatCount="indefinite"/><circle r="6" fill="#fff"/><circle r="11" fill="${r.color}" opacity=".35"/><animateMotion dur="${r.dur}s" repeatCount="indefinite" path="${motion}"/></g>`;
    ringBack += `<g transform="${tf}"><path d="${back}" stroke="${r.color}" stroke-width="1.5" opacity=".35"/>${dot('0;1')}</g>`;
    ringFront += `<g transform="${tf}"><path d="${front}" stroke="${r.color}" stroke-width="2.2" opacity=".85" filter="url(#glow)"/>${dot('1;0')}</g>`;
  });

  // electric arcs crackling around the letters
  let arcs = '';
  const anchors = [
    [[bb.x1 - 10, bb.y1 + 40], [bb.x1 - 90, bb.y1 - 10]],
    [[bb.x2 + 10, bb.y1 + 30], [bb.x2 + 100, bb.y1 - 20]],
    [[bb.x1 + 30, bb.y2 + 5], [bb.x1 - 60, bb.y2 + 50]],
    [[bb.x2 - 10, bb.y2 + 5], [bb.x2 + 80, bb.y2 + 45]],
    [[CX - 10, bb.y1 - 5], [CX + 40, bb.y1 - 70]],
  ];
  anchors.forEach(([p, q], i) => {
    const variants = Array.from({ length: 4 }, () => {
      let d = `M${r1(p[0])},${r1(p[1])}`;
      const nx = -(q[1] - p[1]), ny = q[0] - p[0], nl = Math.hypot(nx, ny);
      for (let s = 1; s < 8; s++) {
        const t = s / 8, j = pick(-14, 14);
        d += `L${r1(p[0] + (q[0] - p[0]) * t + (nx / nl) * j)},${r1(p[1] + (q[1] - p[1]) * t + (ny / nl) * j)}`;
      }
      return d + `L${r1(q[0])},${r1(q[1])}`;
    });
    const dur = r1(pick(3, 6));
    arcs += `<path d="${variants[0]}" stroke="#cffafe" stroke-width="2" stroke-linejoin="round" filter="url(#glow)" opacity="0">
      <animate attributeName="d" values="${variants.join(';')}" dur=".32s" calcMode="discrete" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;1;.2;1;0;0" keyTimes="0;.03;.06;.09;.13;1" dur="${dur}s" begin="${r1(i * 0.9)}s" repeatCount="indefinite"/></path>`;
  });

  // glitch slices of the letters
  const bands = [[bb.y1 + 20, 18], [bb.y1 + 75, 12], [bb.y2 - 40, 16]];
  let slices = '', sliceDefs = '';
  bands.forEach(([y, h], k) => {
    sliceDefs += `<clipPath id="band${k}"><rect x="0" y="${r1(y)}" width="${W}" height="${h}"/></clipPath>`;
    slices += `<g clip-path="url(#band${k})"><path class="slice s${k}" d="${flat.d}" fill="${k % 2 ? '#ec4899' : '#22d3ee'}"/></g>`;
  });

  // energy particles rising around the core
  let particles = '';
  for (let i = 0; i < 36; i++) {
    const x = r1(pick(CX - 380, CX + 380)), dur = r1(pick(3, 7)), b = r1(pick(0, 7));
    particles += `<circle cx="${x}" cy="${H}" r="${r1(pick(0.8, 2.4))}" fill="${i % 3 ? '#a5f3fc' : '#f0abfc'}"><animate attributeName="cy" values="${H};${r1(pick(60, 200))}" dur="${dur}s" begin="-${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${dur}s" begin="-${b}s" repeatCount="indefinite"/></circle>`;
  }

  // typing tagline
  const tag = CONFIG.tagline, n = tag.length, cw = 10.8, w = n * cw, x0 = CX - w / 2, TY = 436;
  const T = [0], V = [0];
  for (let i = 0; i <= n; i++) { T.push(0.05 + (0.45 * i) / n); V.push(i * cw); }
  T.push(0.85); V.push(w);
  for (let i = n - 1; i >= 0; i--) { T.push(0.85 + (0.12 * (n - i)) / n); V.push(i * cw); }
  const kt = T.map((t) => t.toFixed(4)).join(';');

  // HUD corners
  const hud = (x, y, sx, sy) => `<path d="M${x},${y + sy * 34} V${y} H${x + sx * 34}" stroke="#67e8f9" stroke-width="2" opacity=".7"/>`;
  const bars = Array.from({ length: 6 }, (_, i) => `<rect x="${118 + i * 7}" y="${H - 48}" width="4" height="14" fill="#22d3ee" opacity=".8"><animate attributeName="height" values="4;14;7;12;4" dur="${r1(0.8 + i * 0.17)}s" repeatCount="indefinite"/><animate attributeName="y" values="${H - 38};${H - 48};${H - 41};${H - 46};${H - 38}" dur="${r1(0.8 + i * 0.17)}s" repeatCount="indefinite"/></rect>`).join('');

  const css = `
  .slice{opacity:0;animation:slice 3.2s steps(1) infinite}
  .s1{animation-delay:.12s}.s2{animation-delay:.24s}
  @keyframes slice{0%,82%,100%{opacity:0;transform:none}84%{opacity:.95;transform:translateX(-18px)}87%{opacity:.95;transform:translateX(14px)}90%{opacity:.95;transform:translateX(-6px)}92%{opacity:0}}
  .spin{animation:spin 40s linear infinite;transform-origin:${CX}px ${AY - 70}px}
  .spinR{animation:spin 26s linear infinite reverse;transform-origin:${CX}px ${AY - 70}px}
  @keyframes spin{to{transform:rotate(360deg)}}
  .blink{animation:blink 1.2s steps(1) infinite}
  @keyframes blink{50%{opacity:0}}
  .core{animation:core 3s ease-in-out infinite;transform-origin:${CX}px ${AY - 70}px}
  @keyframes core{0%,100%{transform:scale(1);opacity:.75}50%{transform:scale(1.12);opacity:1}}`;

  const defs = `
  <radialGradient id="bg" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#1a1250"/><stop offset=".55" stop-color="#070a24"/><stop offset="1" stop-color="#02030c"/></radialGradient>
  <radialGradient id="coreG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6366f1" stop-opacity=".7"/><stop offset=".5" stop-color="#a855f7" stop-opacity=".25"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></radialGradient>
  <pattern id="hex" width="34" height="58.9" patternUnits="userSpaceOnUse"><path d="M17,0 L34,9.8 L34,29.4 L17,39.3 L0,29.4 L0,9.8 Z M17,39.3 L17,58.9" stroke="#1e1b4b" stroke-width="1"/></pattern>
  <pattern id="scan" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="2" fill="#fff"/><animateTransform attributeName="patternTransform" type="translate" values="0 0;0 6" dur=".6s" repeatCount="indefinite"/></pattern>
  <linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="lineG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee" stop-opacity="0"/><stop offset=".5" stop-color="#e879f9"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></linearGradient>
  <clipPath id="aiClip"><path d="${flat.d}"/></clipPath>
  <clipPath id="typeClip"><rect x="${r1(x0)}" y="${TY - 20}" height="30" width="0"><animate attributeName="width" values="${V.map(r1).join(';')}" keyTimes="${kt}" calcMode="discrete" dur="9s" repeatCount="indefinite"/></rect></clipPath>
  ${sliceDefs}${ai.defs}${brand.defs}`;

  const body = `
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect width="${W}" height="${H}" fill="url(#hex)" opacity=".7"/>
${traces}
<circle class="core" cx="${CX}" cy="${AY - 70}" r="230" fill="url(#coreG)"/>
<g class="spin" stroke="#4f46e5" opacity=".5"><circle cx="${CX}" cy="${AY - 70}" r="205" stroke-dasharray="3 9"/><circle cx="${CX}" cy="${AY - 70}" r="225" stroke-dasharray="40 20 4 20" stroke-width="2"/></g>
<g class="spinR" stroke="#c026d3" opacity=".45"><circle cx="${CX}" cy="${AY - 70}" r="180" stroke-dasharray="90 40" stroke-width="1.5"/></g>
${particles}
${ringBack}

<!-- the star of the show: AI -->
${ai.body}
<g clip-path="url(#aiClip)">
  <rect x="${r1(bb.x1)}" y="${r1(bb.y1)}" width="${r1(bb.x2 - bb.x1)}" height="${r1(bb.y2 - bb.y1)}" fill="url(#scan)" opacity=".16"/>
  <rect x="${r1(bb.x1 - 10)}" width="${r1(bb.x2 - bb.x1 + 20)}" height="36" fill="url(#beamG)" opacity=".55"><animate attributeName="y" values="${r1(bb.y1 - 50)};${r1(bb.y2 + 20)}" dur="2.8s" repeatCount="indefinite"/></rect>
</g>
<path d="${flat.d}" stroke="#e0f2fe" stroke-width="1.5" pathLength="100" stroke-dasharray="14 86" filter="url(#glow)"><animate attributeName="stroke-dashoffset" values="100;0" dur="3.5s" repeatCount="indefinite"/></path>
${slices}
${ringFront}
${arcs}

${brand.body}
<line x1="${CX - 330}" y1="128" x2="${CX + 330}" y2="128" stroke="url(#lineG)" stroke-width="1.5"/>
<line x1="${CX - 260}" y1="352" x2="${CX - 150}" y2="352" stroke="url(#lineG)" stroke-width="2"/>
<line x1="${CX + 150}" y1="352" x2="${CX + 260}" y2="352" stroke="url(#lineG)" stroke-width="2"/>
${neon({ text: CONFIG.brandSub.replace(/^AI\s*/, ''), x: CX, y: 366, size: 32, color: '#f0abfc', spacing: 20 })}

<g clip-path="url(#typeClip)">
  <text x="${r1(x0)}" y="${TY}" textLength="${r1(w)}" lengthAdjust="spacing" font-family="${MONO}" font-size="18" fill="#cbd5e1">${esc(tag)}</text>
</g>
<rect y="${TY - 17}" width="3" height="22" fill="#22d3ee" x="${r1(x0)}">
  <animate attributeName="x" values="${V.map((v) => r1(x0 + v)).join(';')}" keyTimes="${kt}" calcMode="discrete" dur="9s" repeatCount="indefinite"/>
  <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/>
</rect>

<!-- HUD -->
${hud(24, 24, 1, 1)}${hud(W - 24, 24, -1, 1)}${hud(24, H - 24, 1, -1)}${hud(W - 24, H - 24, -1, -1)}
<g font-family="${MONO}" font-size="11" letter-spacing="2" fill="#67e8f9" opacity=".8">
  <circle class="blink" cx="${46}" cy="${50}" r="4" fill="#22c55e"/>
  <text x="58" y="54">NEURAL CORE // ONLINE</text>
  <text x="${W - 46}" y="54" text-anchor="end">TOPSTAR.AI</text>
  <text x="46" y="${H - 36}">SYS</text>${bars}
  <text x="${W - 46}" y="${H - 36}" text-anchor="end">MODEL v2.0 <tspan class="blink">▮</tspan></text>
</g>`;
  return svg(W, H, css, defs, body);
}

// ───────────── SERVICES (What we build) ─────────────
function services() {
  const W = 1200, H = 440;
  const title = text3d({ text: 'WHAT WE BUILD', x: 600, y: 72, size: 46, depth: 9, anim: 'pop', spacing: 3 });
  let defs = title.defs, cards = '';
  CONFIG.services.forEach((s, i) => {
    const x = 60 + i * 380, y = 115, cw = 320, ch = 290, cx = x + cw / 2, cy = y + 100;
    const model =
      s.shape === 'cube' ? wireframe({ ...CUBE, sweep: Math.PI / 2, frames: 12, tilt: 0.5, cx, cy, scale: 40, persp: 4 })
      : s.shape === 'torus' ? wireframe({ polylines: TORUS, sweep: Math.PI, frames: 18, tilt: 0.9, cx, cy, scale: 62, persp: 5 })
      : wireframe({ ...ICO, sweep: Math.PI * 2, frames: 36, tilt: 0.4, cx, cy, scale: 62, persp: 5 });
    const dur = s.shape === 'cube' ? '4s' : s.shape === 'torus' ? '7s' : '14s';
    const label = text3d({ text: s.title, x: cx, y: y + 212, size: 24, depth: 6, anim: 'wave', spacing: 2, side: [mix(s.color, '#000000', 0.8), mix(s.color, '#000000', 0.3)] });
    defs += label.defs + `<linearGradient id="card${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".22"/><stop offset=".5" stop-color="#0b0620" stop-opacity=".9"/><stop offset="1" stop-color="${s.color}" stop-opacity=".12"/></linearGradient>
      <linearGradient id="cardStroke${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.color}"/><stop offset=".5" stop-color="${s.color}" stop-opacity=".15"/><stop offset="1" stop-color="${s.color}"/></linearGradient>
      <clipPath id="cardClip${i}"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="22"/></clipPath>`;
    cards += `<g class="card" style="animation-delay:-${i * 1.3}s">
      <rect x="${x + 10}" y="${y + 14}" width="${cw}" height="${ch}" rx="22" fill="${s.color}" opacity=".18"/>
      <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="22" fill="url(#card${i})" stroke="url(#cardStroke${i})" stroke-width="1.5" filter="url(#shadow)"/>
      <g clip-path="url(#cardClip${i})"><rect x="${x - 200}" y="${y - 20}" width="70" height="${ch + 40}" fill="#fff" opacity=".07" transform="skewX(-20)"><animate attributeName="x" values="${x - 200};${x + cw + 200}" dur="5s" begin="${i * 0.8}s" repeatCount="indefinite"/></rect></g>
      <circle cx="${cx}" cy="${cy}" r="70" fill="${s.color}" opacity=".18" filter="url(#softGlow)"/>
      ${glowModel(model, dur, `stroke="${s.color}" stroke-width="5" opacity=".3" filter="url(#softGlow)"`, `stroke="${mix(s.color, '#ffffff', 0.35)}" stroke-width="1.4" stroke-linejoin="round"`)}
      ${label.body}
      ${s.desc.map((d, k) => `<text x="${cx}" y="${y + 246 + k * 20}" text-anchor="middle" font-family="${FONT}" font-size="14" fill="#a5b4c8">${esc(d)}</text>`).join('')}
    </g>`;
  });

  const css = `
  .card{animation:card 6s ease-in-out infinite}
  @keyframes card{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}`;
  defs += `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#07041a"/><stop offset="1" stop-color="#160a33"/></linearGradient>
  <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#2a1f4d"/></pattern>`;
  return svg(W, H, css, defs, `<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#dots)"/>${title.body}${cards}`);
}

// ───────────── EXPLORE AI ─────────────
function aiBanner() {
  const W = 1200, H = 440;
  const layers = [4, 6, 6, 3], xs = [90, 210, 330, 450], CY = 285, SP = 42;
  const colors = ['#22d3ee', '#818cf8', '#c084fc', '#f472b6'];
  const nodes = layers.map((n, l) => Array.from({ length: n }, (_, i) => [xs[l], CY + (i - (n - 1) / 2) * SP]));

  let edges = '';
  for (let l = 0; l < 3; l++)
    for (const a of nodes[l]) for (const b of nodes[l + 1]) edges += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;

  let pulses = '';
  for (let i = 0; i < 14; i++) {
    const route = nodes.map((layer) => layer[Math.floor(rand() * layer.length)]);
    const d = 'M' + route.map((p) => p.join(',')).join('L');
    const c = i % 2 ? '#f472b6' : '#22d3ee';
    const begin = `-${r1(i * 0.31)}s`;
    const motion = `<animateMotion dur="2.6s" begin="${begin}" repeatCount="indefinite" path="${d}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="2.6s" begin="${begin}" repeatCount="indefinite"/>`;
    pulses += `<circle r="7" fill="${c}" opacity=".3">${motion}</circle><circle r="3" fill="#fff">${motion}</circle>`;
  }

  let nodeSvg = '';
  nodes.forEach((layer, l) =>
    layer.forEach(([x, y]) => {
      nodeSvg += `<circle cx="${x}" cy="${y}" r="10" fill="#0a0f24" stroke="${colors[l]}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4.5" fill="${colors[l]}"><animate attributeName="opacity" values=".2;1;.2" dur="${r1(pick(1.5, 3))}s" begin="-${r1(pick(0, 3))}s" repeatCount="indefinite"/></circle>`;
    })
  );

  const CX = 760, CYc = 260;
  const ico = wireframe({ ...ICO, sweep: Math.PI * 2, frames: 36, tilt: 0.4, cx: CX, cy: CYc, scale: 92, persp: 5 });
  const inner = wireframe({ ...ICO, sweep: -Math.PI * 2, frames: 36, tilt: -0.3, cx: CX, cy: CYc, scale: 40, persp: 5 });

  const orbit = (angle, rx, ry, dur, color) => {
    const p = `M${CX - rx},${CYc} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0`;
    return `<g transform="rotate(${angle} ${CX} ${CYc})"><path d="${p}" stroke="${color}" stroke-width="1" opacity=".35"/><circle r="5" fill="${color}" filter="url(#glow)"><animateMotion dur="${dur}" repeatCount="indefinite" path="${p}"/></circle></g>`;
  };

  let chips = '', links = '';
  CONFIG.aiTopics.forEach((t, i) => {
    const y = 125 + i * 50, c = colors[i % 4];
    links += `<path d="M${CX},${CYc} C${CX + 120},${CYc} 930,${y + 17} 1000,${y + 17}" stroke="${c}" stroke-width="1.2" stroke-dasharray="4 8" opacity=".55"><animate attributeName="stroke-dashoffset" values="24;0" dur="1s" repeatCount="indefinite"/></path>`;
    chips += `<g transform="translate(1000 ${y})"><g class="float" style="animation-delay:-${i * 0.6}s">
      <rect y="6" width="180" height="34" rx="17" fill="${mix(c, '#000000', 0.55)}"/>
      <g class="press" style="animation-delay:${i * 0.5}s"><rect width="180" height="34" rx="17" fill="#120a2e" stroke="${c}" stroke-width="1.5"/>
      <rect x="10" y="4" width="160" height="10" rx="5" fill="#fff" opacity=".06"/>
      <circle cx="18" cy="17" r="4" fill="${c}"><animate attributeName="opacity" values="1;.2;1" dur="1.4s" begin="-${i * 0.2}s" repeatCount="indefinite"/></circle>
      <text x="99" y="22" text-anchor="middle" font-family="${FONT}" font-size="14" font-weight="700" fill="#f1f5f9">${esc(t)}</text></g></g></g>`;
  });

  const t1 = text3d({ text: 'EXPLORE', x: 60, y: 82, size: 50, anchor: 'start', depth: 10, anim: 'flip', spacing: 3 });
  const aiX = 60 + t1.width + 26;
  const t2 = text3d({ text: 'AI', x: aiX, y: 90, size: 72, anchor: 'start', depth: 14, anim: 'pop', spacing: 6, front: 'url(#plasma)', side: ['#14052e', '#be185d'] });
  const title = {
    defs: t1.defs + t2.defs,
    body: t1.body + `<ellipse cx="${r1(aiX + t2.width / 2)}" cy="62" rx="${r1(t2.width / 2 + 30)}" ry="48" fill="#ec4899" opacity=".18" filter="url(#softGlow)"/>` + t2.body +
      `<rect x="${r1(aiX)}" y="102" height="4" rx="2" fill="url(#plasma)" filter="url(#glow)"><animate attributeName="width" values="0;${r1(t2.width)};${r1(t2.width)};0" keyTimes="0;.3;.85;1" dur="3s" repeatCount="indefinite"/></rect>`,
  };
  const css = `
  .float{animation:float 4s ease-in-out infinite}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  .press{animation:press 3s ease-in-out infinite}
  @keyframes press{0%,80%,100%{transform:translateY(0)}88%{transform:translateY(5px)}}
  .spin{animation:spin 30s linear infinite;transform-origin:${CX}px ${CYc}px}
  @keyframes spin{to{transform:rotate(360deg)}}`;
  const defs = `
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050816"/><stop offset="1" stop-color="#0f0a2a"/></linearGradient>
  <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#1e293b"/></pattern>
  <radialGradient id="core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#a855f7" stop-opacity=".6"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></radialGradient>
  <linearGradient id="icoG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#ec4899"/></linearGradient>
  ${title.defs}`;
  const body = `
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect width="${W}" height="${H}" fill="url(#dots)"/>
${title.body}
<text x="62" y="118" font-family="${MONO}" font-size="14" fill="#94a3b8">// teaching machines to think, one layer at a time</text>
<g stroke="#334155" stroke-width="1" opacity=".7">${edges}</g>
${pulses}
${nodeSvg}
${links}
<circle cx="${CX}" cy="${CYc}" r="120" fill="url(#core)"><animate attributeName="r" values="100;130;100" dur="3s" repeatCount="indefinite"/></circle>
<g class="spin" stroke-dasharray="2 10" stroke="#475569"><circle cx="${CX}" cy="${CYc}" r="150"/></g>
${orbit(-25, 175, 44, '3.2s', '#22d3ee')}
${orbit(30, 175, 44, '4.1s', '#f472b6')}
${orbit(90, 165, 40, '5s', '#a78bfa')}
${glowModel(ico, '16s', 'stroke="url(#icoG)" stroke-width="5" opacity=".35" filter="url(#softGlow)"', 'stroke="url(#icoG)" stroke-width="1.8" stroke-linejoin="round"')}
${animPath(inner, '10s', 'stroke="#f0abfc" stroke-width="1.2" opacity=".8"')}
${neon({ text: 'AI', x: CX, y: CYc + 12, size: 30, color: '#ffffff', dur: 5 })}
${chips}`;
  return svg(W, H, css, defs, body);
}

// ───────────── FULL STACK ─────────────
function stackBanner() {
  const W = 1200, H = 450, CX = 290;
  const tops = [110, 190, 270, 350];
  const face = (pts, color, op) => `<polygon points="${pts}" fill="#0a0f24"/><polygon points="${pts}" fill="${color}" fill-opacity="${op}" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/>`;

  let slabs = '';
  for (let i = CONFIG.stack.length - 1; i >= 0; i--) {
    const { name, color } = CONFIG.stack[i];
    slabs += `<g transform="translate(${CX} ${tops[i]})"><g class="float" style="animation-delay:-${i * 0.5}s">
      ${face('-110,0 0,55 0,85 -110,30', color, 0.45)}
      ${face('0,55 110,0 110,30 0,85', color, 0.28)}
      ${face('0,-55 110,0 0,55 -110,0', color, 0.16)}
      <path d="M-55,-27.5 L55,27.5 M55,-27.5 L-55,27.5" stroke="${color}" stroke-width=".6" opacity=".35"/>
      <text transform="matrix(.894 .447 0 1 -55 42.5)" text-anchor="middle" dy="5" font-family="${FONT}" font-size="14" font-weight="800" letter-spacing="3" fill="#fff">${esc(name)}</text>
      ${[[66, 37], [77, 31.5], [88, 26]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#fff"><animate attributeName="opacity" values="1;.15;1" dur="${0.8 + k * 0.35}s" repeatCount="indefinite"/></circle>`).join('')}
    </g></g>`;
  }

  let labels = '';
  CONFIG.stack.forEach(({ name, color, tech }, i) => {
    const y = tops[i] + 11;
    labels += `<line x1="${CX + 116}" y1="${y}" x2="${CX + 160}" y2="${y}" stroke="${color}" stroke-width="1.2" stroke-dasharray="3 4"><animate attributeName="stroke-dashoffset" values="14;0" dur="1s" repeatCount="indefinite"/></line>
    <circle cx="${CX + 163}" cy="${y}" r="3" fill="${color}"/>
    <text x="${CX + 175}" y="${y - 3}" font-family="${FONT}" font-size="14" font-weight="800" letter-spacing="2" fill="${color}">${esc(name)}</text>
    <text x="${CX + 175}" y="${y + 16}" font-family="${MONO}" font-size="12" fill="#94a3b8">${esc(tech)}</text>`;
  });

  let packets = '';
  for (let i = 0; i < 6; i++) {
    const up = i % 2 === 0, c = CONFIG.stack[i % 4].color;
    packets += `<rect x="-4" y="-4" width="8" height="8" fill="${c}" transform="rotate(45)" filter="url(#glow)"><animateMotion dur="3s" begin="-${i * 0.5}s" repeatCount="indefinite" path="${up ? `M${CX},430 L${CX},50` : `M${CX},50 L${CX},430`}"/></rect>`;
  }

  const TX = 700, TY = 112, TW = 460, TH = 310, LX = TX + 24;
  const rows = [
    [['$', '#22c55e'], [' npx create-fullstack-app my-idea', '#e2e8f0']],
    ...CONFIG.stack.map((s) => [['✔', '#22c55e'], [s.name.toLowerCase(), s.color, 22], [s.tech, '#cbd5e1', 125]]),
    [['✔', '#22c55e'], ['ai', '#f0abfc', 22], [CONFIG.aiLine, '#cbd5e1', 125]],
    [['→', '#facc15'], [' deployed to production in 42s', '#facc15']],
  ];
  let term = '';
  rows.forEach((cols, i) => {
    const t = 0.06 + i * 0.075;
    const y = TY + 66 + i * 32;
    const spans = cols.map(([txt, col, dx]) => `<tspan ${dx !== undefined ? `x="${LX + dx}"` : ''} fill="${col}">${esc(txt)}</tspan>`).join('');
    term += `<text x="${LX}" y="${y}" font-family="${MONO}" font-size="14" xml:space="preserve" opacity="0">${spans}<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;${t.toFixed(3)};${(t + 0.01).toFixed(3)};.93;1" dur="12s" repeatCount="indefinite"/></text>`;
  });
  const lastY = TY + 66 + rows.length * 32;
  term += `<text x="${LX}" y="${lastY}" font-family="${MONO}" font-size="14" fill="#22c55e">$</text><rect x="${LX + 14}" y="${lastY - 13}" width="9" height="16" fill="#e2e8f0"><animate attributeName="opacity" values="1;0;1" dur="1s" calcMode="discrete" repeatCount="indefinite"/></rect>`;

  const title = text3d({ text: 'FULL STACK', x: TX, y: 66, size: 44, anchor: 'start', depth: 9, anim: 'glitch', spacing: 3, rgb: true, side: ['#2a0a2e', '#db2777'] });
  const css = `
  .float{animation:float 3.5s ease-in-out infinite}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}`;
  const defs = `
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f0a2a"/><stop offset="1" stop-color="#050816"/></linearGradient>
  <pattern id="iso" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0,10 L20,0 L40,10 L20,20 Z" stroke="#1e1b4b" stroke-width=".8"/></pattern>
  <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22d3ee" stop-opacity="0"/><stop offset=".5" stop-color="#a855f7" stop-opacity=".8"/><stop offset="1" stop-color="#ec4899" stop-opacity="0"/></linearGradient>
  ${title.defs}`;
  const body = `
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect width="640" height="${H}" fill="url(#iso)" opacity=".8"/>
<ellipse cx="${CX}" cy="435" rx="150" ry="20" fill="#a855f7" opacity=".25" filter="url(#softGlow)"/>
${slabs}
<line x1="${CX}" y1="40" x2="${CX}" y2="445" stroke="url(#beam)" stroke-width="3" opacity=".7" filter="url(#glow)"/>
${packets}
${labels}
${title.body}
<text x="${TX + 2}" y="96" font-family="${MONO}" font-size="13" fill="#94a3b8">// pixel → API → data → cloud</text>
<rect x="${TX}" y="${TY}" width="${TW}" height="${TH}" rx="12" fill="#0b1020" stroke="#334155"/>
<rect x="${TX}" y="${TY}" width="${TW}" height="32" rx="12" fill="#111833"/>
<rect x="${TX}" y="${TY + 20}" width="${TW}" height="12" fill="#111833"/>
<circle cx="${TX + 20}" cy="${TY + 16}" r="6" fill="#ef4444"/><circle cx="${TX + 40}" cy="${TY + 16}" r="6" fill="#f59e0b"/><circle cx="${TX + 60}" cy="${TY + 16}" r="6" fill="#22c55e"/>
<text x="${TX + TW / 2}" y="${TY + 21}" text-anchor="middle" font-family="${MONO}" font-size="12" fill="#64748b">~/topstar — zsh</text>
${term}`;
  return svg(W, H, css, defs, body);
}

// ───────────── SECTION TITLES ─────────────
function sectionTitle(text) {
  const W = 1200, H = 120;
  const t = text3d({ text, x: 600, y: 80, size: 40, depth: 9, anim: 'wave', spacing: 4 });
  const half = t.width / 2 + 30;
  const defs = `${t.defs}<linearGradient id="lineL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee" stop-opacity="0"/><stop offset="1" stop-color="#a855f7"/></linearGradient>
  <linearGradient id="lineR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ec4899"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></linearGradient>`;
  const diamond = (x, c, d) => `<rect x="-6" y="-6" width="12" height="12" fill="${c}" filter="url(#glow)" transform="translate(${r1(x)} 66) rotate(45)"><animateTransform attributeName="transform" type="rotate" additive="sum" values="0;180" dur="3s" begin="${d}s" repeatCount="indefinite"/></rect>`;
  const body = `
<line x1="${r1(600 - half - 260)}" y1="66" x2="${r1(600 - half)}" y2="66" stroke="url(#lineL)" stroke-width="2" stroke-dasharray="14 6"><animate attributeName="stroke-dashoffset" values="40;0" dur="1.5s" repeatCount="indefinite"/></line>
<line x1="${r1(600 + half)}" y1="66" x2="${r1(600 + half + 260)}" y2="66" stroke="url(#lineR)" stroke-width="2" stroke-dasharray="14 6"><animate attributeName="stroke-dashoffset" values="0;40" dur="1.5s" repeatCount="indefinite"/></line>
${diamond(600 - half, '#a855f7', 0)}${diamond(600 + half, '#ec4899', 1.5)}
${t.body}
${sparkle(r1(600 - half + 40), 30, 0.9, 0.4)}${sparkle(r1(600 + half - 40), 90, 0.8, 1.7, '#67e8f9')}`;
  return svg(W, H, '', defs, body);
}

// ───────────── WAVE DIVIDER ─────────────
function divider() {
  const W = 1200, H = 80;
  const wave = (amp, phase, base, freq) => {
    let d = `M0,${H}`;
    for (let x = 0; x <= W; x += 50) d += `L${x},${r1(base + amp * Math.sin((x / W) * Math.PI * 2 * freq + phase))}`;
    return d + `L${W},${H}Z`;
  };
  const frames = (amp, base, freq) => Array.from({ length: 9 }, (_, k) => wave(amp, (k * Math.PI * 2) / 8, base, freq));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
<defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#a855f7"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs>
${animPath(frames(14, 40, 2), '6s', 'fill="url(#wg)" opacity=".35"')}
${animPath(frames(10, 50, 3).reverse(), '4s', 'fill="url(#wg)" opacity=".55"')}
</svg>\n`;
}

// ───────────── LIVE GITHUB STATS ─────────────
const STATS_CACHE = path.join(OUT, 'stats.json');

async function fetchStats() {
  const user = CONFIG.username;
  const headers = { 'User-Agent': 'profile-banner-generator', Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const get = async (url) => {
    const r = await fetch(url, { headers });
    if (!r.ok) throw new Error(`${url} → ${r.status}`);
    return r.json();
  };
  const prev = fs.existsSync(STATS_CACHE) ? JSON.parse(fs.readFileSync(STATS_CACHE, 'utf8')) : {};
  try {
    const u = await get(`https://api.github.com/users/${user}`);
    let repos = [], page = 1, batch;
    do {
      batch = await get(`https://api.github.com/users/${user}/repos?per_page=100&page=${page++}`);
      repos = repos.concat(batch);
    } while (batch.length === 100);
    const stats = {
      repos: u.public_repos,
      stars: repos.reduce((s, r) => s + r.stargazers_count, 0),
      followers: u.followers,
    };
    fs.writeFileSync(STATS_CACHE, JSON.stringify(stats, null, 2) + '\n');
    return stats;
  } catch (e) {
    console.warn(`  ! could not fetch GitHub stats (${e.message}); using cached values`);
    return { repos: 0, stars: 0, followers: 0, ...prev };
  }
}

const fmt = (n) => (n == null ? '—' : n >= 10000 ? `${Math.round(n / 1000)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

function statsBanner(stats) {
  const W = 1200, H = 300;
  const cards = [
    { label: 'REPOSITORIES', value: stats.repos, color: '#22d3ee', shape: 'cube' },
    { label: 'STARS EARNED', value: stats.stars, color: '#f59e0b', shape: 'ico' },
    { label: 'FOLLOWERS', value: stats.followers, color: '#ec4899', shape: 'globe' },
  ];
  const cw = 320, gap = 40, x0 = (W - (3 * cw + 2 * gap)) / 2, y = 25, ch = 245;
  let defs = '', body = '';
  cards.forEach((c, i) => {
    const x = x0 + i * (cw + gap), cx = x + cw / 2, cy = y + 72;
    const model =
      c.shape === 'cube' ? wireframe({ ...CUBE, sweep: Math.PI / 2, frames: 12, tilt: 0.5, cx, cy, scale: 28, persp: 4 })
      : c.shape === 'globe' ? wireframe({ polylines: GLOBE, sweep: Math.PI / 6, frames: 6, tilt: 0.35, cx, cy, scale: 42, persp: 6 })
      : c.shape === 'torus' ? wireframe({ polylines: TORUS, sweep: Math.PI, frames: 18, tilt: 0.9, cx, cy, scale: 44, persp: 5 })
      : wireframe({ ...ICO, sweep: Math.PI * 2, frames: 36, tilt: 0.4, cx, cy, scale: 44, persp: 5 });
    const dur = c.shape === 'cube' ? '4s' : c.shape === 'globe' ? '1.6s' : c.shape === 'torus' ? '7s' : '14s';
    const num = text3d({ text: fmt(c.value), x: cx, y: y + 178, size: 46, depth: 9, anim: 'pop', spacing: 2, side: [mix(c.color, '#000000', 0.85), mix(c.color, '#000000', 0.35)] });
    defs += num.defs + `<linearGradient id="sc${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.color}" stop-opacity=".22"/><stop offset=".5" stop-color="#0b0620" stop-opacity=".9"/><stop offset="1" stop-color="${c.color}" stop-opacity=".12"/></linearGradient>
      <linearGradient id="ss${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.color}"/><stop offset=".5" stop-color="${c.color}" stop-opacity=".15"/><stop offset="1" stop-color="${c.color}"/></linearGradient>
      <clipPath id="sclip${i}"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="20"/></clipPath>`;
    body += `<g class="card" style="animation-delay:-${i * 0.9}s">
      <rect x="${x + 8}" y="${y + 10}" width="${cw}" height="${ch}" rx="20" fill="${c.color}" opacity=".18"/>
      <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="20" fill="url(#sc${i})" stroke="url(#ss${i})" stroke-width="1.5" filter="url(#shadow)"/>
      <g clip-path="url(#sclip${i})"><rect x="${x - 160}" y="${y - 20}" width="60" height="${ch + 40}" fill="#fff" opacity=".07" transform="skewX(-20)"><animate attributeName="x" values="${x - 160};${x + cw + 160}" dur="5s" begin="${i * 0.6}s" repeatCount="indefinite"/></rect></g>
      <circle cx="${cx}" cy="${cy}" r="48" fill="${c.color}" opacity=".18" filter="url(#softGlow)"/>
      ${glowModel(model, dur, `stroke="${c.color}" stroke-width="4" opacity=".3" filter="url(#softGlow)"`, `stroke="${mix(c.color, '#ffffff', 0.35)}" stroke-width="1.3" stroke-linejoin="round"`)}
      ${num.body}
      <text x="${cx}" y="${y + 218}" text-anchor="middle" font-family="${MONO}" font-size="12" letter-spacing="3" fill="#a5b4c8">${c.label}</text>
    </g>`;
  });
  const css = `.card{animation:card 6s ease-in-out infinite}@keyframes card{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}`;
  defs += `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#07041a"/><stop offset="1" stop-color="#160a33"/></linearGradient>
  <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#2a1f4d"/></pattern>`;
  return svg(W, H, css, defs, `<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#dots)"/>${body}`);
}

(async () => {
  const stats = await fetchStats();
  console.log(`  stats: ${JSON.stringify(stats)}`);
  const files = {
    'header.svg': header(),
    'services.svg': services(),
    'explore-ai.svg': aiBanner(),
    'full-stack.svg': stackBanner(),
    'stats.svg': statsBanner(stats),
    'divider.svg': divider(),
  };
  for (const [file, text] of Object.entries(CONFIG.sectionTitles)) files[file] = sectionTitle(text);
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(OUT, name), content);
    console.log(`✔ assets/${name}  (${(content.length / 1024).toFixed(1)} KB)`);
  }
})();
