'use strict';
/* ====== PLANO: dibujo ====== */
const PV = { s: 40, tx: 20, ty: 20, mode: 'sel', draw: [], hover: null, drag: null, ptrs: new Map(), pinch: null, fitKey: '', ortho: true, cal: [], W: 600, H: 500 };
const X = x => PV.tx + x * PV.s, Y = y => PV.ty + y * PV.s;
const fx = v => Math.round(v * 10) / 10;
const ptsStr = p => p.map(([x, y]) => fx(X(x)) + ',' + fx(Y(y))).join(' ');

function openingGeom(room, hx) {
  const p = room.pts; if (!Number.isInteger(hx.lado) || hx.lado < 0 || hx.lado >= p.length) return null;
  const e = edge(p, hx.lado), n = outN(p, hx.lado);
  const d0 = Math.max(0, Math.min(e.L, num(hx.desde))), d1 = Math.max(d0, Math.min(e.L, d0 + num(hx.ancho)));
  const a = [e.a[0] + e.ux * d0, e.a[1] + e.uy * d0], b = [e.a[0] + e.ux * d1, e.a[1] + e.uy * d1];
  return { a, b, n, e, t: wallThick(room, hx.lado), w: d1 - d0 };
}

function stairLines(room) {
  const bb = bbox([room.pts]); const w = bb.x1 - bb.x0, d = bb.y1 - bb.y0; let s = '';
  const alongY = d >= w; const L = alongY ? d : w; const n = Math.max(3, Math.round(L / 0.28));
  for (let i = 1; i < n; i++) {
    if (alongY) { const y = bb.y0 + L * i / n; s += `<line x1="${fx(X(bb.x0))}" y1="${fx(Y(y))}" x2="${fx(X(bb.x1))}" y2="${fx(Y(y))}"/>`; }
    else { const x = bb.x0 + L * i / n; s += `<line x1="${fx(X(x))}" y1="${fx(Y(bb.y0))}" x2="${fx(X(x))}" y2="${fx(Y(bb.y1))}"/>`; }
  }
  const c = [(bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2];
  if (alongY) s += `<line class="arw" x1="${fx(X(c[0]))}" y1="${fx(Y(bb.y1 - 0.15))}" x2="${fx(X(c[0]))}" y2="${fx(Y(bb.y0 + 0.25))}" marker-end="url(#arrow)"/>`;
  else s += `<line class="arw" x1="${fx(X(bb.x0 + 0.15))}" y1="${fx(Y(c[1]))}" x2="${fx(X(bb.x1 - 0.25))}" y2="${fx(Y(c[1]))}" marker-end="url(#arrow)"/>`;
  return `<g class="stair">${s}</g>`;
}

function openingSVG(room, hx) {
  const g = openingGeom(room, hx); if (!g) return '';
  const { a, b, n, t } = g; const ext = 0.012;
  const A = [a[0] - n[0] * ext, a[1] - n[1] * ext], B = [b[0] - n[0] * ext, b[1] - n[1] * ext];
  const C = [b[0] + n[0] * (t + ext), b[1] + n[1] * (t + ext)], D = [a[0] + n[0] * (t + ext), a[1] + n[1] * (t + ext)];
  let s = `<polygon class="gap" points="${ptsStr([A, B, C, D])}"/>`;
  const ins = [-n[0], -n[1]];
  const line = (p, q, c = '') => `<line ${c ? `class="${c}"` : ''} x1="${fx(X(p[0]))}" y1="${fx(Y(p[1]))}" x2="${fx(X(q[0]))}" y2="${fx(Y(q[1]))}"/>`;
  const arc = (hinge, from, to, r) => `<path class="sw" d="M${fx(X(from[0]))},${fx(Y(from[1]))} A${fx(r * PV.s)},${fx(r * PV.s)} 0 0 ${sweep(hinge, from, to)} ${fx(X(to[0]))},${fx(Y(to[1]))}"/>`;
  const leaf = (hinge, len, toward) => { const tip = [hinge[0] + ins[0] * len, hinge[1] + ins[1] * len]; return line(hinge, tip, 'leaf') + arc(hinge, tip, toward, len); };
  if (hx.tipo === 'puerta' || hx.tipo === 'entrada') s += leaf(a, g.w, b);
  else if (hx.tipo === 'doble') { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; s += leaf(a, g.w / 2, m) + leaf(b, g.w / 2, m); }
  else if (hx.tipo === 'ventana' || hx.tipo === 'balconera') {
    for (const k of [0.35, 0.65]) s += line([a[0] + n[0] * t * k, a[1] + n[1] * t * k], [b[0] + n[0] * t * k, b[1] + n[1] * t * k], hx.tipo === 'balconera' ? 'win bal' : 'win');
    s += line(a, [a[0] + n[0] * t, a[1] + n[1] * t], 'win') + line(b, [b[0] + n[0] * t, b[1] + n[1] * t], 'win');
  } else if (hx.tipo === 'garaje') s += line([a[0] + n[0] * t / 2, a[1] + n[1] * t / 2], [b[0] + n[0] * t / 2, b[1] + n[1] * t / 2], 'dash');
  return s;
}
function sweep(c, p, q) { const v1 = [p[0] - c[0], p[1] - c[1]], v2 = [q[0] - c[0], q[1] - c[1]]; return (v1[0] * v2[1] - v1[1] * v2[0]) > 0 ? 1 : 0; }

function planMarkup(pid, opt = {}) {
  const pl = S.plantas[pid] || {}; const rooms = roomsOf(pid).filter(e => !(opt.noExt && isExt(e))); const sel = opt.sel || null;
  const exts = rooms.filter(isExt), ints = rooms.filter(e => !isExt(e));
  let s = `<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker>
  <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1" opacity=".45"/></pattern></defs>`;
  s += `<rect data-k="bg" x="0" y="0" width="${PV.W}" height="${PV.H}" class="bg"/>`;
  if (opt.grid) {
    let g = ''; const x0 = Math.floor(-PV.tx / PV.s) - 1, x1 = Math.ceil((PV.W - PV.tx) / PV.s) + 1, y0 = Math.floor(-PV.ty / PV.s) - 1, y1 = Math.ceil((PV.H - PV.ty) / PV.s) + 1;
    if (x1 - x0 < 400 && y1 - y0 < 400) { for (let x = x0; x <= x1; x++) g += `<line x1="${fx(X(x))}" y1="0" x2="${fx(X(x))}" y2="${PV.H}"/>`; for (let y = y0; y <= y1; y++) g += `<line x1="0" y1="${fx(Y(y))}" x2="${PV.W}" y2="${fx(Y(y))}"/>`; }
    s += `<g class="grid">${g}</g>`;
  }
  if (pl.plano && okId(pl.plano.id)) s += `<image href="${blobUrl(pl.plano.id)}" x="${fx(X(num(pl.plano.x)))}" y="${fx(Y(num(pl.plano.y)))}" width="${fx(num(pl.plano.w) * PV.s)}" height="${fx(num(pl.plano.h) * PV.s)}" opacity="${num(pl.plano.op, .55)}" preserveAspectRatio="none" pointer-events="none"/>`;
  exts.forEach(e => { s += `<polygon data-k="room" data-id="${h(e._id)}" class="ext ${e.tipo === 'aparcamiento' ? 'park' : ''} ${sel === e._id ? 'on' : ''}" points="${ptsStr(e.pts)}"/>`; });
  const hasC = pl.contorno && pl.contorno.length > 2;
  if (hasC) s += `<polygon class="mass" points="${ptsStr(pl.contorno)}"/>`;
  ints.forEach(e => { s += `<polygon data-k="room" data-id="${h(e._id)}" class="room ${hasC ? '' : 'solo'} ${sel === e._id ? 'on' : ''}" points="${ptsStr(e.pts)}"/>`; });
  ints.forEach(e => (e.elementos || []).forEach(el => { if (el.pts) s += `<polygon class="elem" points="${ptsStr(el.pts)}"/>`; }));
  ints.forEach(e => { if (e.tipo === 'escalera') s += stairLines(e); });
  let ops = ''; rooms.forEach(e => (e.huecos || []).forEach(hx => { ops += openingSVG(e, hx); }));
  s += `<g class="ops">${ops}</g>`;
  if (opt.tags) { const td = tagData(pid); td.edges.forEach(t => { s += `<g class="tg"><circle cx="${fx(X(t.p[0]))}" cy="${fx(Y(t.p[1]))}" r="10"/><text x="${fx(X(t.p[0]))}" y="${fx(Y(t.p[1]) + 4)}">${t.n}</text></g>`; }); td.ops.forEach(t => { s += `<g class="tg op"><rect x="${fx(X(t.p[0]) - 12)}" y="${fx(Y(t.p[1]) - 9)}" width="24" height="18"/><text x="${fx(X(t.p[0]))}" y="${fx(Y(t.p[1]) + 4)}">V${t.n}</text></g>`; }); }
  /* etiquetas */
  const holesFor = e => isExt(e) ? rooms.filter(o => o !== e).map(o => o.pts).concat(hasC ? [pl.contorno] : []) : [];
  rooms.forEach(e => {
    const c = labelPoint(e.pts, holesFor(e)); const bb = bbox([e.pts]); const wpx = (bb.x1 - bb.x0) * PV.s, hpx = (bb.y1 - bb.y0) * PV.s;
    if (wpx < 34 || hpx < 22) return; if (opt.tags && !isExt(e) && area(e.pts) < 4.5) return;
    const big = wpx > 90 && hpx > 44; const nm = e.nombre || ''; const maxCh = Math.max(4, Math.floor(wpx / 7.4));
    const name = nm.length > maxCh ? nm.slice(0, maxCh - 1) + '…' : nm;
    s += `<g class="lab ${isExt(e) ? 'labx' : ''}" pointer-events="none"><text x="${fx(X(c[0]))}" y="${fx(Y(c[1]) - (big ? 4 : 0))}">${h(name)}</text>`;
    if (big) s += `<text class="a" x="${fx(X(c[0]))}" y="${fx(Y(c[1]) + 13)}">${h(fmt(area(e.pts), 1))} m²${e.estimada && !isExt(e) ? ' ≈' : ''}</text>`;
    s += `</g>`;
  });
  /* cotas de la estancia elegida */
  const r = sel && S.estancias[sel];
  if (r && r.plantaId === pid) {
    const p = r.pts; let d = '';
    for (let i = 0; i < p.length; i++) {
      const e = edge(p, i), n = outN(p, i); const m = [(e.a[0] + e.b[0]) / 2 - n[0] * 0.32, (e.a[1] + e.b[1]) / 2 - n[1] * 0.32];
      if (e.L * PV.s < 40) continue;
      const rot = Math.abs(e.uy) > Math.abs(e.ux) ? ` transform="rotate(-90 ${fx(X(m[0]))} ${fx(Y(m[1]))})"` : '';
      d += `<text class="dim" x="${fx(X(m[0]))}" y="${fx(Y(m[1]) + 4)}"${rot}>${opt.edgeNums ? 'L' + (i + 1) + ' · ' : ''}${fmt(e.L, 2)}</text>`;
    }
    s += `<g pointer-events="none">${d}</g>`;
    if (opt.edit) p.forEach((q, i) => { s += `<circle data-k="v" data-i="${i}" class="vh" cx="${fx(X(q[0]))}" cy="${fx(Y(q[1]))}" r="9"/>`; });
  }
  /* dibujo en curso */
  if (PV.mode === 'draw' && PV.draw.length) {
    const pts = PV.draw.concat(PV.hover ? [PV.hover] : []);
    s += `<polyline class="drawing" points="${ptsStr(pts)}"/>`;
    PV.draw.forEach((q, i) => { s += `<circle class="dv ${i === 0 ? 'first' : ''}" cx="${fx(X(q[0]))}" cy="${fx(Y(q[1]))}" r="${i === 0 ? 9 : 5}"/>`; });
    if (PV.hover) { const l = PV.draw[PV.draw.length - 1]; const L = Math.hypot(PV.hover[0] - l[0], PV.hover[1] - l[1]); s += `<text class="dim" x="${fx(X(PV.hover[0]) + 12)}" y="${fx(Y(PV.hover[1]) - 10)}">${fmt(L, 2)} m</text>`; }
  }
  if (PV.mode === 'cal') PV.cal.forEach(q => { s += `<circle class="dv first" cx="${fx(X(q[0]))}" cy="${fx(Y(q[1]))}" r="8"/>`; });
  if (PV.mode === 'cal' && PV.cal.length === 2) s += `<line class="drawing" x1="${fx(X(PV.cal[0][0]))}" y1="${fx(Y(PV.cal[0][1]))}" x2="${fx(X(PV.cal[1][0]))}" y2="${fx(Y(PV.cal[1][1]))}"/>`;
  /* norte de la casa: calle / jardín */
  if (opt.compass !== false && hasC && !rooms.some(e => e.tipo === 'exterior')) {
    const bb = bbox([pl.contorno]);
    s += `<text class="side" x="${fx(X((bb.x0 + bb.x1) / 2))}" y="${fx(Y(bb.y1) + 18)}">Calle · entrada</text><text class="side" x="${fx(X((bb.x0 + bb.x1) / 2))}" y="${fx(Y(bb.y0) - 8)}">Jardín</text>`;
  }
  return s;
}

function tagData(pid) {
  const edges = [], ops = []; let n = 0, k = 0;
  roomsOf(pid).filter(e => !isExt(e)).sort((a, b) => { const ca = centroid(a.pts), cb = centroid(b.pts); return (ca[1] - cb[1]) || (ca[0] - cb[0]); }).forEach(e => {
    e.pts.forEach((q, i) => { const ed = edge(e.pts, i), nn = outN(e.pts, i); if (ed.L < 0.25) return; n++; edges.push({ n, room: e.nombre, lado: 'L' + (i + 1), L: ed.L, p: [(ed.a[0] + ed.b[0]) / 2 - nn[0] * 0.2, (ed.a[1] + ed.b[1]) / 2 - nn[1] * 0.2] }); });
    (e.huecos || []).forEach(hx => { const g = openingGeom(e, hx); if (!g) return; k++; ops.push({ n: k, room: e.nombre, hx, p: [(g.a[0] + g.b[0]) / 2 - g.n[0] * 0.45 + g.e.ux * Math.min(0.35, g.w / 3), (g.a[1] + g.b[1]) / 2 - g.n[1] * 0.45 + g.e.uy * Math.min(0.35, g.w / 3)] }); });
  });
  return { edges, ops };
}
const PLAN_CSS = `.tg circle{fill:#fff;stroke:#111;stroke-width:1.2}.tg rect{fill:#ffe600;stroke:#111;stroke-width:1}.tg text{font:700 11px "Hanken Grotesk",sans-serif;text-anchor:middle;fill:#111}
.bg{fill:var(--bg)}.grid line{stroke:var(--rule);stroke-width:1}
.mass{fill:var(--wall)}.room{fill:var(--bg);stroke:none;cursor:pointer}.room.solo{stroke:var(--wall);stroke-width:3}.room.on{fill:var(--y)}
.ext{fill:var(--con2);stroke:var(--mute);stroke-width:1;stroke-dasharray:5 4;cursor:pointer}.ext.park{fill:url(#hatch);color:var(--mute)}.ext.on{fill:var(--y);fill-opacity:.55}
.elem{fill:url(#hatch);stroke:var(--wall);stroke-width:1.5;color:var(--wall)}
.stair line{stroke:var(--mute);stroke-width:1}.stair .arw{stroke:var(--ink);stroke-width:1.3;color:var(--ink)}
.gap{fill:var(--bg)}.ops line,.ops path{stroke:var(--ink);fill:none;stroke-width:1.3}.ops .sw{stroke-width:.9;stroke-dasharray:3 3}.ops .win{stroke-width:1.1}.ops .bal{stroke-width:2}.ops .dash{stroke-dasharray:6 4}
.lab text{font:700 13px "Hanken Grotesk",system-ui,sans-serif;fill:var(--ink);text-anchor:middle;paint-order:stroke;stroke:var(--bg);stroke-width:3px}.lab .a{font-weight:500;font-size:12px;fill:var(--mute)}.labx text{fill:var(--mute);font-weight:500}
.dim{font:700 12px "Hanken Grotesk",system-ui,sans-serif;fill:var(--ink);text-anchor:middle;paint-order:stroke;stroke:var(--y);stroke-width:4px}
.vh{fill:var(--bg);stroke:var(--ink);stroke-width:2.5;cursor:move}
.drawing{fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:6 4}.dv{fill:var(--ink)}.dv.first{fill:var(--y);stroke:var(--ink);stroke-width:2}
.side{font:500 12px "Hanken Grotesk",system-ui,sans-serif;fill:var(--mute);text-anchor:middle}`;

/* ====== PLANO: interacción ====== */
function planFit(pid, force) {
  const svg = $('#plan'); if (!svg) return;
  const r = svg.getBoundingClientRect(); PV.W = Math.max(200, r.width); PV.H = Math.max(200, r.height);
  const key = pid + ':' + Math.round(PV.W) + 'x' + Math.round(PV.H);
  if (!force && PV.fitKey === key) return; PV.fitKey = key;
  const pl = S.plantas[pid] || {}; const polys = roomsOf(pid).filter(e => !isExt(e) || e.tipo === 'aparcamiento').map(e => e.pts); if (pl.contorno) polys.push(pl.contorno);
  if (pl.plano && !polys.length) polys.push([[num(pl.plano.x), num(pl.plano.y)], [num(pl.plano.x) + num(pl.plano.w), num(pl.plano.y) + num(pl.plano.h)]]);
  const bb = polys.length ? bbox(polys) : { x0: 0, y0: 0, x1: 9, y1: 11 };
  const bw = bb.x1 - bb.x0 + 1.6, bh = bb.y1 - bb.y0 + 1.6;
  PV.s = Math.max(8, Math.min((PV.W) / bw, (PV.H) / bh));
  PV.tx = PV.W / 2 - (bb.x0 + bb.x1) / 2 * PV.s; PV.ty = PV.H / 2 - (bb.y0 + bb.y1) / 2 * PV.s;
}
function drawPlan() {
  const svg = $('#plan'); if (!svg) return; const pid = S.ui.planta;
  const r = svg.getBoundingClientRect(); PV.W = Math.max(200, r.width); PV.H = Math.max(200, r.height);
  svg.setAttribute('viewBox', `0 0 ${PV.W} ${PV.H}`);
  svg.innerHTML = `<style>${PLAN_CSS}</style>` + planMarkup(pid, { sel: S.ui.room, edit: S.canWrite && PV.mode === 'sel', grid: PV.mode !== 'sel' || PV.showGrid, edgeNums: true });
  svg.classList.toggle('draw', PV.mode === 'draw' || PV.mode === 'cal');
}
function toModel(ev) { const r = $('#plan').getBoundingClientRect(); const sx = ev.clientX - r.left, sy = ev.clientY - r.top; return { sx, sy, x: (sx - PV.tx) / PV.s, y: (sy - PV.ty) / PV.s }; }
function snapPt(x, y, prev) {
  let px = snapV(x), py = snapV(y);
  const tol = 12 / PV.s; let best = null, bd = tol;
  roomsOf(S.ui.planta).forEach(e => e.pts.forEach(q => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = q; } }));
  const pl = S.plantas[S.ui.planta]; if (pl && pl.contorno) pl.contorno.forEach(q => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = q; } });
  if (best) { px = best[0]; py = best[1]; }
  else if (prev && PV.ortho) { if (Math.abs(px - prev[0]) < Math.abs(py - prev[1])) px = prev[0]; else py = prev[1]; }
  return [Math.round(px * 1000) / 1000, Math.round(py * 1000) / 1000];
}
function bindPlan() {
  const svg = $('#plan'); if (!svg || svg.dataset.bound) return; svg.dataset.bound = '1';
  svg.addEventListener('pointerdown', ev => {
    svg.setPointerCapture(ev.pointerId);
    const m = toModel(ev); PV.ptrs.set(ev.pointerId, m);
    if (PV.ptrs.size === 2) { const [a, b] = [...PV.ptrs.values()]; PV.pinch = { d: Math.hypot(a.sx - b.sx, a.sy - b.sy), s: PV.s, tx: PV.tx, ty: PV.ty, cx: (a.sx + b.sx) / 2, cy: (a.sy + b.sy) / 2 }; PV.drag = null; return; }
    const t = ev.target.closest('[data-k]'); const k = t ? t.dataset.k : 'bg';
    PV.drag = { kind: 'pan', sx: m.sx, sy: m.sy, tx: PV.tx, ty: PV.ty, moved: false, start: m, target: t };
    if (PV.mode !== 'sel' || !S.canWrite) return;
    if (k === 'v') { const r = S.estancias[S.ui.room]; PV.drag = { kind: 'v', i: +t.dataset.i, orig: clone(r.pts), rect: isRect(r.pts), start: m, moved: false }; }
    else if (k === 'room' && t.dataset.id === S.ui.room) { const r = S.estancias[S.ui.room]; PV.drag = { kind: 'room', orig: clone(r.pts), start: m, moved: false, origEl: clone(r.elementos || []) }; }
  });
  svg.addEventListener('pointermove', ev => {
    if (!PV.ptrs.has(ev.pointerId)) { if (PV.mode === 'draw' && PV.draw.length) { const m = toModel(ev); PV.hover = snapPt(m.x, m.y, PV.draw[PV.draw.length - 1]); drawPlan(); } return; }
    const m = toModel(ev); PV.ptrs.set(ev.pointerId, m);
    if (PV.pinch && PV.ptrs.size === 2) { const [a, b] = [...PV.ptrs.values()]; const d = Math.hypot(a.sx - b.sx, a.sy - b.sy); const k = d / PV.pinch.d; const ns = Math.max(6, Math.min(400, PV.pinch.s * k)); const cx = (a.sx + b.sx) / 2, cy = (a.sy + b.sy) / 2; PV.tx = cx - (PV.pinch.cx - PV.pinch.tx) * ns / PV.pinch.s; PV.ty = cy - (PV.pinch.cy - PV.pinch.ty) * ns / PV.pinch.s; PV.s = ns; drawPlan(); return; }
    const D = PV.drag; if (!D) return;
    if (Math.hypot(m.sx - D.start.sx, m.sy - D.start.sy) > 5) D.moved = true;
    if (!D.moved) return;
    if (D.kind === 'pan') { PV.tx = D.tx + (m.sx - D.sx); PV.ty = D.ty + (m.sy - D.sy); drawPlan(); }
    else if (D.kind === 'room') { const dx = snapV(m.x - D.start.x), dy = snapV(m.y - D.start.y); const r = S.estancias[S.ui.room]; r.pts = D.orig.map(([x, y]) => [Math.round((x + dx) * 1000) / 1000, Math.round((y + dy) * 1000) / 1000]); if (r.elementos) r.elementos = D.origEl.map(el => Object.assign({}, el, { pts: (el.pts || []).map(([x, y]) => [x + dx, y + dy]) })); drawPlan(); }
    else if (D.kind === 'v') { const r = S.estancias[S.ui.room]; const [nx, ny] = snapPt(m.x, m.y); const o = D.orig[D.i];
      r.pts = D.orig.map((q, j) => { if (j === D.i) return [nx, ny]; if (!D.rect) return q.slice(); return [Math.abs(q[0] - o[0]) < 1e-6 ? nx : q[0], Math.abs(q[1] - o[1]) < 1e-6 ? ny : q[1]]; }); drawPlan(); }
  });
  const end = ev => {
    if (!PV.ptrs.has(ev.pointerId)) return; const m = toModel(ev); PV.ptrs.delete(ev.pointerId);
    if (PV.pinch) { if (PV.ptrs.size < 2) PV.pinch = null; PV.drag = null; return; }
    const D = PV.drag; PV.drag = null; if (!D) return;
    if (D.moved) { if (D.kind === 'room' || D.kind === 'v') { put('estancias', S.ui.room, S.estancias[S.ui.room]); renderRoomPanel(); } return; }
    if (PV.mode === 'draw') { addDrawPoint(m); return; }
    if (PV.mode === 'cal') { PV.cal.push([m.x, m.y]); if (PV.cal.length === 2) openSheet({ kind: 'cal' }); drawPlan(); return; }
    const t = D.target; if (t && t.dataset.k === 'room') { selectRoom(t.dataset.id); } else if (!t || t.dataset.k === 'bg') { if (S.ui.room) { S.ui.room = null; drawPlan(); renderRoomPanel(); } }
  };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', ev => { PV.ptrs.delete(ev.pointerId); PV.pinch = null; PV.drag = null; });
  svg.addEventListener('wheel', ev => { ev.preventDefault(); const m = toModel(ev); const k = Math.exp(-ev.deltaY * 0.0015); const ns = Math.max(6, Math.min(400, PV.s * k)); PV.tx = m.sx - (m.sx - PV.tx) * ns / PV.s; PV.ty = m.sy - (m.sy - PV.ty) * ns / PV.s; PV.s = ns; drawPlan(); }, { passive: false });
  svg.addEventListener('pointerleave', () => { if (PV.mode === 'draw') { PV.hover = null; drawPlan(); } });
  const ro = new ResizeObserver(() => { const old = PV.fitKey; planFit(S.ui.planta); if (old !== PV.fitKey) drawPlan(); }); ro.observe(svg);
}
function addDrawPoint(m) {
  const prev = PV.draw[PV.draw.length - 1]; const p = snapPt(m.x, m.y, prev);
  if (PV.draw.length >= 3 && Math.hypot(p[0] - PV.draw[0][0], p[1] - PV.draw[0][1]) < 14 / PV.s) { finishDraw(); return; }
  if (prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) < 0.02) return;
  PV.draw.push(p); drawPlan(); renderPlanBar();
}
function finishDraw() {
  if (PV.draw.length < 3) { toast('Marca al menos 3 esquinas.'); return; }
  const id = S.ui.planta + '-' + uid();
  put('estancias', id, { plantaId: S.ui.planta, nombre: 'Estancia nueva', tipo: 'otro', pts: PV.draw.slice(), altura: null, enAlcance: true, estimada: true, huecos: [], fotos: [], revision: {}, medidas: [], notas: '' });
  PV.draw = []; PV.hover = null; PV.mode = 'sel'; S.ui.room = id; S.ui.roomTab = 'datos'; render();
}
function selectRoom(id) { S.ui.room = id; if (!S.ui.roomTab) S.ui.roomTab = 'datos'; drawPlan(); renderRoomPanel(); const p = $('#roompanel'); if (p && window.innerWidth < 900) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function zoomBy(k) { const cx = PV.W / 2, cy = PV.H / 2; const ns = Math.max(6, Math.min(400, PV.s * k)); PV.tx = cx - (cx - PV.tx) * ns / PV.s; PV.ty = cy - (cy - PV.ty) * ns / PV.s; PV.s = ns; drawPlan(); }

/* ====== EXPORTAR PLANO (SVG y DXF) ====== */
function exportSVG(pid) {
  return exportSheet(pid, false).svg;
}
function exportSheet(pid, tags) {
  const pl = S.plantas[pid]; const rooms = roomsOf(pid); const polys = rooms.filter(e => !isExt(e)).map(e => e.pts); if (pl.contorno) polys.push(pl.contorno);
  const bb = bbox(polys); const PX = 3.7795, K = 20 * PX; /* 1:50: 20 mm por metro, en px a 96 ppp */
  const mg = 46; const Wm = (bb.x1 - bb.x0) * K + 2 * mg + 50, Hm = (bb.y1 - bb.y0) * K + 2 * mg + 96;
  const keep = { s: PV.s, tx: PV.tx, ty: PV.ty, W: PV.W, H: PV.H, mode: PV.mode };
  PV.s = K; PV.tx = mg - bb.x0 * K; PV.ty = mg + 6 - bb.y0 * K; PV.W = Wm; PV.H = Hm; PV.mode = 'sel';
  let body = planMarkup(pid, { sel: null, grid: false, compass: true, noExt: true, tags });
  /* cotas generales */
  const cx0 = X(bb.x0), cx1 = X(bb.x1), cy0 = Y(bb.y0), cy1 = Y(bb.y1);
  body += `<g class="cota"><line x1="${cx0}" y1="${cy1 + 46}" x2="${cx1}" y2="${cy1 + 46}"/><line x1="${cx0}" y1="${cy1 + 40}" x2="${cx0}" y2="${cy1 + 52}"/><line x1="${cx1}" y1="${cy1 + 40}" x2="${cx1}" y2="${cy1 + 52}"/><text x="${(cx0 + cx1) / 2}" y="${cy1 + 42}">${fmt(bb.x1 - bb.x0, 2)} m ≈</text>
  <line x1="${cx1 + 18}" y1="${cy0}" x2="${cx1 + 18}" y2="${cy1}"/><line x1="${cx1 + 12}" y1="${cy0}" x2="${cx1 + 24}" y2="${cy0}"/><line x1="${cx1 + 12}" y1="${cy1}" x2="${cx1 + 24}" y2="${cy1}"/><text transform="translate(${cx1 + 14},${(cy0 + cy1) / 2}) rotate(-90)">${fmt(bb.y1 - bb.y0, 2)} m ≈</text></g>`;
  body += `<text class="tit" x="${mg}" y="${Hm - 34}">${h(pl.nombre)} · Reforma del chalet · escala 1:50 impreso en A3</text><text class="sub" x="${mg}" y="${Hm - 14}">Borrador con medidas aproximadas (≈), a comprobar en obra. Fachada de calle abajo. ${hoy()}.</text>`;
  Object.assign(PV, keep);
  const css = PLAN_CSS.replace(/var\(--bg\)/g, '#fff').replace(/var\(--ink\)/g, '#111').replace(/var\(--wall\)/g, '#1d1d1b').replace(/var\(--mute\)/g, '#666').replace(/var\(--con2\)/g, '#f2f2ef').replace(/var\(--rule\)/g, '#ddd').replace(/var\(--y\)/g, '#ffe600') + '.cota line{stroke:#111;stroke-width:1}.cota text{font:600 13px sans-serif;text-anchor:middle;fill:#111}.tit{font:800 18px sans-serif}.sub{font:400 12px sans-serif;fill:#555}';
  const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${fx(Wm / PX)}mm" height="${fx(Hm / PX)}mm" viewBox="0 0 ${fx(Wm)} ${fx(Hm)}"><style>${css}</style>${body}</svg>`;
  return { svg, wmm: Wm / PX, hmm: Hm / PX };
}
function printSheetHTML() {
  const blank = '<td class="b"></td>'; let pages = '';
  plantasOrd().forEach(pl => {
    const ints = roomsOf(pl.id).filter(e => !isExt(e)); if (!ints.length) return;
    const sh = exportSheet(pl.id, true); const td = tagData(pl.id);
    const port = sh.hmm > 273 && sh.wmm <= 273; /* planta alargada: A3 vertical */
    pages += `<section class="pg plan${port ? ' port' : ''}"><div class="svgw">${sh.svg.replace(/^<\?xml[^>]*>\s*/, '')}</div></section>`;
    pages += `<section class="pg"><h1>${h(pl.nombre)} · hoja de toma de datos</h1><p>Mide cada lado de pared por dentro, a 1 m del suelo, de esquina a esquina. Los números son los círculos del plano; las V, los rectángulos amarillos. "Aprox." es la medida del borrador.</p>
    <div class="cols"><table><thead><tr><th>Nº</th><th>Estancia</th><th>Lado</th><th>Aprox. (m)</th><th>Real (m)</th></tr></thead><tbody>${td.edges.map(t => `<tr><td>${t.n}</td><td>${h(t.room)}</td><td>${t.lado}</td><td>${fmt(t.L, 2)}</td>${blank}</tr>`).join('')}</tbody></table>
    <div><table><thead><tr><th>V</th><th>Estancia</th><th>Tipo</th><th>Aprox. ancho × alto</th><th>Real ancho</th><th>Real alto</th><th>Alféizar</th></tr></thead><tbody>${td.ops.map(t => `<tr><td>V${t.n}</td><td>${h(t.room)}</td><td>${h((byId(KB.huecos, t.hx.tipo) || {}).nombre || t.hx.tipo)}</td><td>${fmt(num(t.hx.ancho), 2)} × ${fmt(num(t.hx.alto), 2)}</td>${blank}${blank}${blank}</tr>`).join('')}</tbody></table>
    <table style="margin-top:6mm"><thead><tr><th>Estancia</th><th>Altura aprox.</th><th>Altura real</th><th>Radiadores (nº y ancho)</th></tr></thead><tbody>${ints.map(e => `<tr><td>${h(e.nombre)}</td><td>${fmt(roomH(e), 2)}</td>${blank}${blank}</tr>`).join('')}</tbody></table>
    ${roomsOf(pl.id).some(isExt) ? `<table style="margin-top:6mm"><thead><tr><th>Exterior</th><th>Largo real</th><th>Ancho real</th><th>Notas</th></tr></thead><tbody>${roomsOf(pl.id).filter(isExt).map(e => `<tr><td>${h(e.nombre)}</td>${blank}${blank}${blank}</tr>`).join('')}</tbody></table>` : ''}</div></div></section>`;
  });
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Toma de datos · Reforma del chalet</title><style>@page{size:A3 landscape;margin:10mm}@page port{size:A3 portrait;margin:10mm}.pg.port{page:port;width:277mm!important;height:400mm!important}*{box-sizing:border-box}body{margin:0;font:11px/1.35 "Hanken Grotesk",Arial,sans-serif;color:#111}.pg{width:400mm;height:277mm;page-break-after:always;overflow:hidden;padding:2mm}.pg:last-child{page-break-after:auto}.plan .svgw{width:100%;height:100%;display:flex;justify-content:center;align-items:center}.plan svg{display:block}h1{font-size:20px;margin:0 0 2mm}.cols{display:grid;grid-template-columns:1fr 1.35fr;gap:8mm;align-items:start}table{border-collapse:collapse;width:100%}th,td{border:.3mm solid #999;padding:1.1mm 2mm;text-align:left;font-size:10.5px}th{background:#efefeb}td.b{min-width:18mm}</style></head><body>${pages}</body></html>`;
}
function exportDXF(pid, all) {
  const out = []; const P = (...a) => out.push(...a.map(String)); let OX = 0;
  P(0, 'SECTION', 2, 'HEADER', 9, '$INSUNITS', 70, 6, 0, 'ENDSEC', 0, 'SECTION', 2, 'TABLES', 0, 'TABLE', 2, 'LAYER', 70, 5);
  [['MUROS', 7], ['ESTANCIAS', 8], ['HUECOS', 4], ['TEXTOS', 3], ['EXTERIOR', 9]].forEach(([n, c]) => P(0, 'LAYER', 2, n, 70, 0, 62, c, 6, 'CONTINUOUS'));
  P(0, 'ENDTAB', 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES');
  const L = (a, b, layer) => P(0, 'LINE', 8, layer, 10, (a[0] + OX).toFixed(3), 20, (-a[1]).toFixed(3), 30, 0, 11, (b[0] + OX).toFixed(3), 21, (-b[1]).toFixed(3), 31, 0);
  const poly = (p, layer) => p.forEach((q, i) => L(q, p[(i + 1) % p.length], layer));
  const T = (q, txt, hgt, layer = 'TEXTOS') => P(0, 'TEXT', 8, layer, 10, (q[0] + OX).toFixed(3), 20, (-q[1]).toFixed(3), 30, 0, 40, hgt, 1, String(txt).replace(/[\r\n]/g, ' '), 72, 1, 11, (q[0] + OX).toFixed(3), 21, (-q[1]).toFixed(3), 31, 0);
  const one = pid => { const pl = S.plantas[pid]; if (pl.contorno) poly(pl.contorno, 'MUROS');
  const bbp = bbox(roomsOf(pid).filter(e => !isExt(e)).map(e => e.pts).concat(pl.contorno ? [pl.contorno] : []));
  T([(bbp.x0 + bbp.x1) / 2, bbp.y1 + 1.2], pl.nombre, 0.35);
  roomsOf(pid).forEach(e => {
    poly(e.pts, isExt(e) ? 'EXTERIOR' : 'ESTANCIAS');
    const c = labelPoint(e.pts); T(c, e.nombre, 0.18); T([c[0], c[1] + 0.3], fmt(area(e.pts), 2) + ' m2', 0.13);
    (e.huecos || []).forEach(hx => { const g = openingGeom(e, hx); if (!g) return; const { a, b, n, t } = g; L(a, [a[0] + n[0] * t, a[1] + n[1] * t], 'HUECOS'); L(b, [b[0] + n[0] * t, b[1] + n[1] * t], 'HUECOS'); L([a[0] + n[0] * t / 2, a[1] + n[1] * t / 2], [b[0] + n[0] * t / 2, b[1] + n[1] * t / 2], 'HUECOS'); T([(a[0] + b[0]) / 2 - n[0] * 0.25, (a[1] + b[1]) / 2 - n[1] * 0.25], `${hx.tipo} ${fmt(num(hx.ancho), 2)}x${fmt(num(hx.alto), 2)}`, 0.08, 'HUECOS'); });
  }); return bbp; };
  if (all) plantasOrd().forEach(p => { const bb = one(p.id); OX += (bb.x1 - bb.x0) + 4; }); else one(pid);
  P(0, 'ENDSEC', 0, 'EOF');
  return out.join('\r\n');
}

/* ====== MEDIOS ====== */
async function toJpeg(file, max = 2000, q = 0.85) {
  let src = null, w = 0, hh = 0;
  try { src = await createImageBitmap(file); w = src.width; hh = src.height; }
  catch (e) { src = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); }); w = src.naturalWidth; hh = src.naturalHeight; }
  const k = Math.min(1, max / Math.max(w, hh)); const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(hh * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); return { blob, w: c.width, h: c.height };
}
async function uploadImg(file) { const j = await toJpeg(file); const r = await S.assets.upload(j.blob, { type: 'image/jpeg' }); return { id: r.id, w: j.w, h: j.h }; }
async function videoFrames(file, n = 8) {
  const url = URL.createObjectURL(file); const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error('No se puede leer el vídeo en este navegador')); });
  try { await v.play(); v.pause(); } catch (e) { }
  const dur = v.duration || 1; const out = []; const c = document.createElement('canvas'); const k = Math.min(1, 1600 / Math.max(v.videoWidth || 1, v.videoHeight || 1)); c.width = Math.round((v.videoWidth || 1280) * k); c.height = Math.round((v.videoHeight || 720) * k);
  for (let i = 0; i < n; i++) { v.currentTime = Math.min(dur - 0.05, (i + 0.5) * dur / n); await new Promise(r => { const t = setTimeout(r, 2500); v.onseeked = () => { clearTimeout(t); r(); }; }); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); out.push(await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85))); }
  URL.revokeObjectURL(url); return out;
}
async function uploadGLB(file) {
  if (file.size > 45 * 1024 * 1024) throw new Error('El modelo pesa más de 45 MB. Expórtalo con menos calidad.');
  const r = await S.assets.upload(file, { type: 'model/gltf-binary' }); return r.id;
}

/* ====== 3D ====== */
const T3 = { ready: false, mode: 'casa', planta: null, corte: true, room: null, loading: null };
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('No se pudo cargar ' + src)); document.head.appendChild(s); }); }
async function load3D() {
  if (window.THREE && THREE.OrbitControls && THREE.GLTFLoader) return;
  if (T3.loading) return T3.loading;
  const base = 'https://cdn.jsdelivr.net/npm/three@0.147.0/';
  T3.loading = (async () => { await loadScript(base + 'build/three.min.js'); await loadScript(base + 'examples/js/controls/OrbitControls.js'); await loadScript(base + 'examples/js/loaders/GLTFLoader.js'); })();
  return T3.loading;
}
function cssColor(v) { const d = document.createElement('div'); d.style.color = `var(${v})`; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; }
function start3D(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(50, 1, 0.05, 400);
  const ctl = new THREE.OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = 0.08;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a80, 0.85)); const sun = new THREE.DirectionalLight(0xffffff, 0.55); sun.position.set(-6, 14, 12); scene.add(sun);
  T3.R = R; T3.scene = scene; T3.cam = cam; T3.ctl = ctl; T3.group = new THREE.Group(); scene.add(T3.group);
  const fit = () => { const w = canvas.clientWidth || 600, hh = canvas.clientHeight || 400; R.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); };
  T3.ro = new ResizeObserver(fit); T3.ro.observe(canvas); fit();
  R.setAnimationLoop(() => { ctl.update(); R.render(scene, cam); });
  T3.ready = true;
}
function stop3D() { if (T3.R) { T3.R.setAnimationLoop(null); try { T3.ro.disconnect(); } catch (e) { } T3.R.dispose(); T3.R = null; } T3.ready = false; }
function clearGroup() { const g = T3.group; while (g.children.length) { const o = g.children.pop(); o.traverse && o.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material) { (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } }); } }
const MATS = {};
function mat(color, opts = {}) { const k = color + JSON.stringify(opts); if (!MATS[k]) MATS[k] = new THREE.MeshLambertMaterial(Object.assign({ color: new THREE.Color(color) }, opts)); return MATS[k]; }
function floorColor(e) {
  const s = Object.values(S.selecciones).find(x => x.cuenta !== false && x.cat === 'suelo' && (x.estancias || []).includes(e._id));
  if (s) return s.color || (matInfo(s.mat) || {}).color || '#c9c3b8';
  return { exterior: e.nombre && /jard/i.test(e.nombre) ? '#9fb28a' : '#d5d2cb', aparcamiento: '#bdbab2', terraza: '#cbc5ba', bano: '#e6e3dc', aseo: '#e6e3dc', cocina: '#ddd8cf', escalera: '#cdbfae' }[e.tipo] || '#d9cfbf';
}
function wallColor(e) { const s = Object.values(S.selecciones).find(x => x.cuenta !== false && x.cat === 'pared' && x.color && (x.estancias || []).includes(e._id)); return s ? s.color : '#f1efe9'; }
function label3D(text, pos) {
  const c = document.createElement('canvas'); const g = c.getContext('2d'); g.font = '700 44px Hanken Grotesk, sans-serif'; const w = Math.ceil(g.measureText(text).width) + 30; c.width = w; c.height = 64;
  g.font = '700 44px Hanken Grotesk, sans-serif'; g.fillStyle = 'rgba(255,255,255,.88)'; g.fillRect(0, 0, w, 64); g.fillStyle = '#141414'; g.textBaseline = 'middle'; g.fillText(text, 15, 34);
  const tx = new THREE.CanvasTexture(c); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false })); sp.scale.set(w / 64 * 0.32, 0.32, 1); sp.position.copy(pos); sp.renderOrder = 10; return sp;
}
function buildHouse() {
  clearGroup(); const g = T3.group; const pls = plantasOrd(); if (!pls.length) return;
  const show = T3.mode === 'paseo' ? [S.estancias[T3.room] ? S.estancias[T3.room].plantaId : pls[0].id] : (T3.planta === 'todas' ? pls.map(p => p.id) : [T3.planta || pls[0].id]);
  const top = show[show.length - 1];
  pls.forEach((pl, pi) => {
    if (!show.includes(pl.id)) return;
    const base = num(pl.nivel, pi * 2.9); const rooms = roomsOf(pl.id);
    const nextLevel = (pls[pi + 1] ? num(pls[pi + 1].nivel, base + 2.9) : base + 2.9);
    const ops = []; rooms.forEach(e => (e.huecos || []).forEach(hx => { const o = openingGeom(e, hx); if (o) ops.push({ a: o.a, b: o.b, alf: num(hx.alf), alto: num(hx.alto, 2.1), tipo: hx.tipo }); }));
    rooms.forEach(e => {
      const sh = new THREE.Shape(e.pts.map(([x, y]) => new THREE.Vector2(x, -y)));
      const fl = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(floorColor(e))); fl.rotation.x = -Math.PI / 2; fl.position.y = base + (isExt(e) ? -0.03 : 0.002); g.add(fl);
      if (isExt(e)) {
        if (e.tipo === 'aparcamiento') { const bb = bbox([e.pts]); const hgt = 2.35; [[bb.x0, bb.y0], [bb.x1, bb.y0], [bb.x0, bb.y1], [bb.x1, bb.y1]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, hgt, 0.12), mat('#6f6a61')); p.position.set(x, base + hgt / 2, z); g.add(p); });
          for (let x = bb.x0; x <= bb.x1 + 1e-6; x += 0.5) { const sl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, bb.y1 - bb.y0 + 0.2), mat('#a39b8e')); sl.position.set(x, base + hgt, (bb.y0 + bb.y1) / 2); g.add(sl); } }
        return;
      }
      const H = roomH(e); const cut = T3.mode === 'casa' && T3.corte && pl.id === top ? Math.min(H, 1.15) : H; const wc = mat(wallColor(e));
      const p = e.pts;
      for (let i = 0; i < p.length; i++) {
        const ed = edge(p, i), n = outN(p, i); const ext = isExteriorEdge(e, i); const t = ext ? Math.max(0.2, wallThick(e, i)) : 0.05;
        const cuts = [];
        ops.forEach(o => { const v1 = [o.a[0] - ed.a[0], o.a[1] - ed.a[1]], v2 = [o.b[0] - ed.a[0], o.b[1] - ed.a[1]]; const c1 = v1[0] * ed.uy - v1[1] * ed.ux, c2 = v2[0] * ed.uy - v2[1] * ed.ux; if (Math.abs(c1) > 0.45 || Math.abs(c2) > 0.45 || Math.abs(c1 - c2) > 0.02) return; let t0 = v1[0] * ed.ux + v1[1] * ed.uy, t1 = v2[0] * ed.ux + v2[1] * ed.uy; if (t0 > t1) [t0, t1] = [t1, t0]; t0 = Math.max(0, t0); t1 = Math.min(ed.L, t1); if (t1 - t0 > 0.05) cuts.push({ t0, t1, lo: o.alf, hi: o.alf + o.alto, tipo: o.tipo }); });
        cuts.sort((a, b) => a.t0 - b.t0);
        const piece = (t0, t1, y0, y1) => { if (t1 - t0 < 0.01 || y1 - y0 < 0.01) return; const L = t1 - t0; const m = new THREE.Mesh(new THREE.BoxGeometry(L + (ext ? t : 0.0), y1 - y0, t), wc); const tm = (t0 + t1) / 2; m.position.set(ed.a[0] + ed.ux * tm + n[0] * t / 2, base + (y0 + y1) / 2, ed.a[1] + ed.uy * tm + n[1] * t / 2); m.rotation.y = -Math.atan2(ed.uy, ed.ux); g.add(m); };
        let cur = 0;
        cuts.forEach(c => { piece(cur, c.t0, 0, cut); piece(c.t0, c.t1, 0, Math.min(cut, c.lo)); if (c.hi < cut) piece(c.t0, c.t1, c.hi, cut);
          if ((c.tipo === 'ventana' || c.tipo === 'balconera') && c.lo < cut) { const top2 = Math.min(cut, c.hi); const gl = new THREE.Mesh(new THREE.PlaneGeometry(c.t1 - c.t0, top2 - c.lo), mat('#8fb6d9', { transparent: true, opacity: 0.35, side: THREE.DoubleSide })); const tm = (c.t0 + c.t1) / 2; gl.position.set(ed.a[0] + ed.ux * tm + n[0] * t / 2, base + (c.lo + top2) / 2, ed.a[1] + ed.uy * tm + n[1] * t / 2); gl.rotation.y = -Math.atan2(ed.uy, ed.ux); g.add(gl); }
          cur = Math.max(cur, c.t1); });
        piece(cur, ed.L, 0, cut);
      }
      (e.elementos || []).forEach(el => { if (!el.pts) return; const bb = bbox([el.pts]); const m = new THREE.Mesh(new THREE.BoxGeometry(bb.x1 - bb.x0, 1.1, bb.y1 - bb.y0), mat('#9b948a')); m.position.set((bb.x0 + bb.x1) / 2, base + 0.55, (bb.y0 + bb.y1) / 2); g.add(m); });
      if (e.tipo === 'escalera' && pi < pls.length - 1) {
        const bb = bbox([e.pts]); const w = bb.x1 - bb.x0, d = bb.y1 - bb.y0; const rise = nextLevel - base; const n = Math.max(6, Math.round(rise / 0.18)); const along = d >= w; const L = along ? d : w; const half = Math.ceil(n / 2);
        for (let k = 0; k < n; k++) { const flight = k < half ? 0 : 1; const kk = flight ? k - half : k; const run = (L - 0.9) / half; const hgt = (k + 1) * rise / n;
          const geo = along ? new THREE.BoxGeometry(w / 2 - 0.04, 0.05, run) : new THREE.BoxGeometry(run, 0.05, d / 2 - 0.04); const st = new THREE.Mesh(geo, mat('#b39b7f'));
          if (along) st.position.set(flight ? bb.x0 + w * 0.75 : bb.x0 + w * 0.25, base + hgt, flight ? bb.y0 + 0.9 + run * (kk + .5) : bb.y1 - run * (kk + .5));
          else st.position.set(flight ? bb.x0 + 0.9 + run * (kk + .5) : bb.x1 - run * (kk + .5), base + hgt, flight ? bb.y0 + d * 0.75 : bb.y0 + d * 0.25);
          g.add(st); }
      }
      if (T3.mode === 'casa' && pl.id === top && show.length === 1) { const c = labelPoint(e.pts); g.add(label3D(e.nombre, new THREE.Vector3(c[0], base + 0.25, c[1]))); }
    });
  });
}
function aim3D() {
  const pls = plantasOrd(); if (!pls.length || !T3.cam) return;
  if (T3.mode === 'paseo' && S.estancias[T3.room]) {
    const e = S.estancias[T3.room]; const pl = S.plantas[e.plantaId] || {}; const c = labelPoint(e.pts); const y = num(pl.nivel) + 1.6;
    T3.cam.position.set(c[0], y, c[1]); T3.ctl.target.set(c[0], y, c[1] - 0.05); T3.ctl.enableZoom = false; T3.ctl.enablePan = false; T3.ctl.rotateSpeed = -0.35; T3.cam.fov = 70; T3.cam.updateProjectionMatrix(); return;
  }
  T3.ctl.enableZoom = true; T3.ctl.enablePan = true; T3.ctl.rotateSpeed = 1; T3.cam.fov = 50; T3.cam.updateProjectionMatrix();
  const ids = T3.planta === 'todas' ? pls.map(p => p.id) : [T3.planta || pls[0].id];
  const polys = []; ids.forEach(id => { roomsOf(id).filter(e => !isExt(e)).forEach(e => polys.push(e.pts)); });
  const bb = polys.length ? bbox(polys) : { x0: 0, y0: 0, x1: 8, y1: 10 }; const cx = (bb.x0 + bb.x1) / 2, cz = (bb.y0 + bb.y1) / 2; const lv = num((S.plantas[ids[ids.length - 1]] || {}).nivel);
  const R = Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0);
  T3.ctl.target.set(cx, lv * 0.6, cz); T3.cam.position.set(cx + R * 0.3, lv + R * 1.55, cz + R * 0.95);
}
function walk3D(d) { if (!T3.cam) return; const v = new THREE.Vector3(); T3.cam.getWorldDirection(v); v.y = 0; v.normalize().multiplyScalar(d); T3.cam.position.add(v); T3.ctl.target.add(v); }
async function show3DModel(e) {
  clearGroup(); if (!e || !okId(e.modelo3d)) return;
  let buf = new Uint8Array(await (await fetch(await Supa.urlAsync(e.modelo3d))).arrayBuffer());
  if (!(buf[0] === 0x67 && buf[1] === 0x6c && buf[2] === 0x54 && buf[3] === 0x46)) { /* modelos antiguos guardados en base64 */
    const bin = atob(new TextDecoder().decode(buf).trim()); buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i); }
  await new Promise((res, rej) => new THREE.GLTFLoader().parse(buf.buffer, '', gl => { T3.group.add(gl.scene); const box = new THREE.Box3().setFromObject(gl.scene); const c = box.getCenter(new THREE.Vector3()); const sz = box.getSize(new THREE.Vector3()).length(); T3.ctl.enableZoom = true; T3.ctl.enablePan = true; T3.ctl.rotateSpeed = 1; T3.ctl.target.copy(c); T3.cam.position.set(c.x + sz * 0.6, c.y + sz * 0.6, c.z + sz * 0.6); res(); }, rej));
}
async function showPano(e) {
  clearGroup(); if (!e || !okId(e.pano)) return;
  const tx = new THREE.TextureLoader().load(await Supa.urlAsync(e.pano)); const sp = new THREE.Mesh(new THREE.SphereGeometry(30, 60, 40), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide })); sp.scale.x = -1; T3.group.add(sp);
  T3.cam.position.set(0, 0, 0.01); T3.ctl.target.set(0, 0, 0); T3.ctl.enableZoom = false; T3.ctl.enablePan = false; T3.ctl.rotateSpeed = -0.35; T3.cam.fov = 75; T3.cam.updateProjectionMatrix();
}
