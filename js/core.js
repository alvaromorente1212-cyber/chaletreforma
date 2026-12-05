'use strict';
/* ===== utilidades ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const h = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = (v, d = 0) => { const n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.')); return Number.isFinite(n) ? n : d; };
const grp = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const eur = n => { const v = Math.round(n || 0); return (v < 0 ? '−' : '') + grp(String(Math.abs(v))) + ' €'; };
const keur = n => { const v = n || 0; return Math.abs(v) >= 10000 ? (v / 1000).toLocaleString('es-ES', { maximumFractionDigits: 0 }) + 'k €' : eur(v); };
const fmt = (n, d = 2) => (Math.round((n || 0) * 10 ** d) / 10 ** d).toLocaleString('es-ES', { maximumFractionDigits: d });
const m2 = n => fmt(n, 1) + ' m²';
const okId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{6,64}$/.test(id);
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const blobUrl = id => okId(id) ? (Supa.url(id) || PIXEL) : '';
const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const clone = o => JSON.parse(JSON.stringify(o));
const byId = (arr, id) => arr.find(x => x.id === id);
const tipoInfo = t => byId(KB.tipos, t) || byId(KB.tipos, 'otro');
const matInfo = id => byId(KB.materiales, id);
const capInfo = id => byId(KB.capitulos, id) || { id, nombre: id };
const setPath = (o, path, v) => { const k = path.split('.'); let t = o; for (let i = 0; i < k.length - 1; i++) { if (typeof t[k[i]] !== 'object' || t[k[i]] === null) t[k[i]] = {}; t = t[k[i]]; } t[k[k.length - 1]] = v; };
const getPath = (o, path) => path.split('.').reduce((t, k) => (t == null ? undefined : t[k]), o);

/* ===== estado ===== */
const COLS = ['plantas', 'estancias', 'selecciones', 'partidas', 'ayudas', 'novedades'];
const DEF_CFG = { presupuesto: 150000, colchon: 6, iva: 10, icio: 4, tasa: 1, icioOn: false, factura: false, alturaDef: 2.55, inicio: '2027-01',
  hogar: { ninos: true, mascota: true, teletrabajo: true }, sueloRadiante: false, revGeneral: {}, guia: {}, casa: '',
  ayudas: { pagadores: 2, renta: null, miembros: 4, catastral: null, sim: {} } };
const S = { cfg: clone(DEF_CFG), plantas: {}, estancias: {}, selecciones: {}, partidas: {}, ayudas: {}, novedades: {},
  mode: 'cargando', loaded: false, empty: false, canWrite: true, assets: null, sample: null, downloads: null, imgMax: 0,
  ui: { view: 'resumen', planta: null, room: null, roomTab: 'datos', matCat: 'suelo', compRooms: null, sheet: null, open: {}, fase: 'todas' } };

/* ===== almacenamiento: Supabase (tablas rf_*), compartido en tiempo real ===== */
let DB = null;
const W = {};
const ACT_EXTRA = {}; /* acciones de los módulos (ayudas, cómo usar) */

function save(col, id) {
  if (S.mode !== 'db') return;
  const k = col + '/' + id; const w = W[k] || (W[k] = {});
  clearTimeout(w.t); w.t = setTimeout(() => flush(col, id), 450);
}
async function flush(col, id) {
  const k = col + '/' + id; const w = W[k];
  if (w.busy) { w.again = true; return; }
  w.busy = true; w.t = null;
  try {
    const data = col === 'cfg' ? S.cfg : S[col][id];
    if (data === undefined) await DB.doc(k).delete(); else await DB.doc(k).set(clone(data));
    setSync('ok');
  } catch (e) {
    setSync('err', e && e.code);
    if (e && (e.code === '42501' || e.code === 'PGRST301')) { S.canWrite = false; render(); }
  }
  w.busy = false;
  if (w.again) { w.again = false; flush(col, id); }
}
function pending(col, id) { const w = W[col + '/' + id]; return w && (w.t || w.busy); }
function put(col, id, data) { if (col === 'cfg') { S.cfg = data; save('cfg', 'main'); } else { S[col][id] = data; save(col, id); } }
function del(col, id) { delete S[col][id]; save(col, id); }

let syncState = 'ok';
function setSync(s, code) { syncState = s; const el = $('#sync'); if (!el) return;
  el.textContent = S.mode === 'db' ? (s === 'err' ? (navigator.onLine === false ? 'Sin conexión: no se ha guardado' : 'No se pudo guardar') : 'Guardado y compartido') : 'Conectando…';
  el.dataset.s = s; }

async function boot() {
  render();
  const user = await Gate.start();
  Gate.mostrarUsuario(user);
  S.user = user; S.assets = Supa.assets; S.downloads = Supa.downloads; S.sample = null;
  let rt = null; Supa.onUrls(() => { clearTimeout(rt); rt = setTimeout(render, 60); });
  const db = Supa.db;
  DB = db; S.mode = 'db';
  const got = {}; let firstReal = false;
  const timer = setTimeout(() => { if (!S.loaded) { S.slow = true; render(); } }, 10000);
  const done = () => { if (COLS.every(c => got[c]) && got.cfg && !S.loaded) { S.loaded = true; clearTimeout(timer); S.empty = !Object.keys(S.estancias).length && !Object.keys(S.partidas).length; render(); } };
  const onErr = e => { clearTimeout(timer); S.dbError = e && e.code; render(); };
  db.collection('cfg').onSnapshot(snap => {
    snap.docs.forEach(d => { if (d.id === 'main' && !pending('cfg', 'main')) S.cfg = Object.assign(clone(DEF_CFG), clone(d.data())); });
    if (!snap.metadata.fromCache) got.cfg = true; done(); if (S.loaded) render();
  }, onErr);
  COLS.forEach(col => db.collection(col).onSnapshot(snap => {
    const next = {};
    snap.docs.forEach(d => { next[d.id] = pending(col, d.id) ? S[col][d.id] : clone(d.data()); });
    Object.keys(S[col]).forEach(id => { if (pending(col, id) && S[col][id] !== undefined) next[id] = S[col][id]; });
    S[col] = next;
    if (!snap.metadata.fromCache) got[col] = true; done(); if (S.loaded) render();
  }, onErr));
  setSync('ok');
}

/* ===== geometría ===== */
function areaS(p) { let a = 0; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; a += x0 * y1 - x1 * y0; } return a / 2; }
const area = p => Math.abs(areaS(p || []));
function perim(p) { let s = 0; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; s += Math.hypot(x1 - x0, y1 - y0); } return s; }
function centroid(p) { const A = areaS(p); if (Math.abs(A) < 1e-6) { const n = p.length || 1; return [p.reduce((s, q) => s + q[0], 0) / n, p.reduce((s, q) => s + q[1], 0) / n]; }
  let cx = 0, cy = 0; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; const f = x0 * y1 - x1 * y0; cx += (x0 + x1) * f; cy += (y0 + y1) * f; } return [cx / (6 * A), cy / (6 * A)]; }
function inPoly(pt, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) c = !c; } return c; }
function labelPoint(p, holes) { const c = centroid(p); const hs = (holes || []).filter(x => x && x.length > 2); if (inPoly(c, p) && !hs.some(x => inPoly(c, x))) return c; let best = c, bd = -1; const bb = bbox([p]);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const q = [bb.x0 + (i + .5) * (bb.x1 - bb.x0) / 16, bb.y0 + (j + .5) * (bb.y1 - bb.y0) / 16]; if (!inPoly(q, p) || hs.some(x => inPoly(q, x))) continue; let d = distEdge(q, p); hs.forEach(x => { d = Math.min(d, distEdge(q, x)); }); if (d > bd) { bd = d; best = q; } } return best; }
function distSeg(q, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1]; const L = dx * dx + dy * dy || 1e-9; let t = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); }
function distEdge(q, p) { let d = 1e9; for (let i = 0; i < p.length; i++) d = Math.min(d, distSeg(q, p[i], p[(i + 1) % p.length])); return d; }
function bbox(polys) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; polys.forEach(p => (p || []).forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); })); if (x0 > x1) return { x0: 0, y0: 0, x1: 8, y1: 10 }; return { x0, y0, x1, y1 }; }
function edge(p, i) { const a = p[i], b = p[(i + 1) % p.length]; const dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1e-9; return { a, b, L, ux: dx / L, uy: dy / L }; }
/* normal exterior de un lado (hacia fuera de la estancia) */
function outN(p, i) { const e = edge(p, i); const s = areaS(p) > 0 ? 1 : -1; return [e.uy * s, -e.ux * s]; }
function isRect(p) { if (!p || p.length !== 4) return false; const xs = new Set(p.map(q => Math.round(q[0] * 1000))), ys = new Set(p.map(q => Math.round(q[1] * 1000))); return xs.size === 2 && ys.size === 2; }
const snapV = (v, s = 0.05) => Math.round(v / s) * s;

/* grosor del muro al otro lado de un lado de la estancia */
function wallThick(room, i) {
  const p = room.pts, e = edge(p, i), n = outN(p, i);
  const mid = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  for (const d of [0.08, 0.12, 0.2, 0.3, 0.35]) {
    const q = [mid[0] + n[0] * d, mid[1] + n[1] * d];
    for (const o of roomsOf(room.plantaId)) if (o !== room && !tipoInfo(o.tipo).exterior && inPoly(q, o.pts)) return Math.min(0.35, d);
  }
  const pl = S.plantas[room.plantaId];
  if (pl && pl.contorno && pl.contorno.length > 2) {
    for (let d = 0.05; d <= 0.6; d += 0.05) { const q = [mid[0] + n[0] * d, mid[1] + n[1] * d]; if (!inPoly(q, pl.contorno)) return Math.round(d * 100) / 100; }
  }
  return 0.10;
}
function isExteriorEdge(room, i) { const pl = S.plantas[room.plantaId]; if (!pl || !pl.contorno) return false; const e = edge(room.pts, i), n = outN(room.pts, i); const mid = [(e.a[0] + e.b[0]) / 2 + n[0] * 0.45, (e.a[1] + e.b[1]) / 2 + n[1] * 0.45]; return !inPoly(mid, pl.contorno); }

/* ===== datos derivados ===== */
const plantasOrd = () => Object.entries(S.plantas).map(([id, p]) => Object.assign({ id }, p)).sort((a, b) => (a.orden || 0) - (b.orden || 0));
function roomsOf(pid) { return Object.entries(S.estancias).filter(([, e]) => e.plantaId === pid).map(([id, e]) => Object.assign(e, { _id: id })); }
const roomsAll = () => Object.entries(S.estancias).map(([id, e]) => Object.assign(e, { _id: id }));
const isExt = e => !!tipoInfo(e.tipo).exterior;
const roomH = e => num(e.altura, 0) || num((S.plantas[e.plantaId] || {}).altura, 0) || num(S.cfg.alturaDef, 2.5);

function roomStats(e) {
  const A = area(e.pts), P = perim(e.pts), H = roomH(e);
  let huecosA = 0, puertasW = 0, nVent = 0, aVent = 0;
  (e.huecos || []).forEach(x => { const a = num(x.ancho) * num(x.alto) * (num(x.cant, 1) || 1); huecosA += a; if (['puerta', 'doble', 'paso', 'entrada', 'garaje', 'balconera'].includes(x.tipo)) puertasW += num(x.ancho) * (num(x.cant, 1) || 1); if (['ventana', 'balconera'].includes(x.tipo)) { nVent += (num(x.cant, 1) || 1); aVent += a; } });
  return { A, P, H, walls: Math.max(0, P * H - huecosA), ceil: A, rod: Math.max(0, P - puertasW), huecosA, nVent, aVent };
}

function selBase(sel, e) {
  const st = roomStats(e);
  if (sel.cat === 'suelo' || sel.cat === 'techo') return st.A;
  if (sel.cat === 'rodapie') return st.rod;
  if (sel.cat === 'pared') { const ha = num(sel.alturaAplic); return ha > 0 ? Math.max(0, st.P * Math.min(ha, st.H)) : st.walls; }
  return 0;
}
function selCalc(sel) {
  const rows = (sel.estancias || []).filter(id => S.estancias[id]).map(id => { const e = S.estancias[id]; const b = selBase(sel, e); return { id, nombre: e.nombre, base: b }; });
  const base = rows.reduce((s, r) => s + r.base, 0);
  const qty = base * (1 + num(sel.merma) / 100);
  const cost = qty * num(sel.precioMat) + base * num(sel.precioMo);
  return { rows, base, qty, cost, ud: sel.cat === 'rodapie' ? 'ml' : 'm²' };
}
const selCap = sel => { const m = sel.mat; if (sel.cat === 'suelo' || sel.cat === 'rodapie' || m === 'azulejo') return 'suelos'; if (m === 'pladur') return 'albanil'; return 'pintura'; };

/* ===== IVA =====
   Los importes se guardan SIN IVA (base). Cada partida tiene su tipo (iva: 10, 21 o 0) y si lleva factura:
   factura 'si' (siempre: compra o empresa), 'no' (nunca) o vacío (lo que diga el ajuste general).
   De cada partida salen tres cifras: sin IVA, con IVA (si todo llevara factura) y a pagar (lo que de verdad pagáis). */
const IVA_TIENDA = 21;
const r2 = v => Math.round(v * 100) / 100;
const ivaRate = x => (x && x.iva !== undefined && x.iva !== null && x.iva !== '') ? num(x.iva) : num(S.cfg.iva);
const conFactura = x => { const f = x && x.factura; if (f === 'si' || f === true) return true; if (f === 'no' || f === false) return false; return S.cfg.factura !== false; };
const hasMed = p => p && p.med !== null && p.med !== undefined && p.med !== '' && p.precio !== null && p.precio !== undefined && p.precio !== '';
function partBase(p) {
  const of = p.ofertas || []; const o = Number.isInteger(p.elegida) ? of[p.elegida] : null;
  if (o) return o.ivaIncl === false ? num(o.importe) : num(o.importe) / (1 + ivaRate(p) / 100);
  if (hasMed(p)) return num(p.med) * num(p.precio);
  if (p.base !== undefined && p.base !== null && p.base !== '') return num(p.base);
  return num(p.estimado) / (1 + ivaRate(p) / 100); /* datos antiguos: estimación con IVA */
}
function partSplit(p) {
  const base = partBase(p), ivaT = base * ivaRate(p) / 100, f = conFactura(p);
  return { base, ivaT, con: base + ivaT, iva: f ? ivaT : 0, v: base + (f ? ivaT : 0), evitado: f ? 0 : ivaT, factura: f };
}
function partImporte(p) { return partSplit(p).v; }
/* fija el importe de una partida desde "sin IVA" o "con IVA"; si tiene medición, recalcula el precio unitario */
function setPartImporte(p, v, modo) {
  const base = r2(modo === 'con' ? num(v) / (1 + ivaRate(p) / 100) : num(v));
  p.base = base; delete p.estimado;
  if (num(p.med) > 0) p.precio = Math.round(base / num(p.med) * 10000) / 10000; else { p.med = null; p.precio = null; }
}
/* acabados de Materiales: precios SIN IVA. Sin factura, el material se compra en tienda (con IVA) y la mano de obra va sin IVA */
function selSplit(s) {
  const r = selCalc(s), k = ivaRate(s) / 100; const mat = r.qty * num(s.precioMat), mo = r.base * num(s.precioMo);
  const base = mat + mo, ivaT = base * k, f = conFactura(s); const iva = f ? ivaT : mat * IVA_TIENDA / 100;
  return { base, ivaT, con: base + ivaT, iva, v: base + iva, evitado: Math.max(0, ivaT - iva), factura: f };
}
const cuenta = p => p.estado !== 'idea' && p.estado !== 'descartada';
const enFase = (p, f) => f === 'todas' || String(p.fase || 1) === String(f);

function budget(fase = 'todas') {
  const z = () => ({ sin: 0, con: 0, iva: 0, evitado: 0, v: 0 });
  const add = (a, sp) => { a.sin += sp.base; a.con += sp.con; a.iva += sp.iva; a.evitado += sp.evitado; a.v += sp.v; };
  const caps = {}; KB.capitulos.forEach(c => caps[c.id] = { id: c.id, nombre: c.nombre, previsto: 0, ideas: 0, comprometido: 0, pagado: 0, rows: [], m: z(), mi: z() });
  const M = z(), MI = z(); let comprometido = 0, pagado = 0, obraSinIva = 0;
  Object.entries(S.partidas).forEach(([id, p]) => {
    const c = caps[p.cap] || caps.otros; const sp = partSplit(p);
    if (!enFase(p, fase)) return;
    c.rows.push({ id, p, v: sp.v, sp, iva: sp.iva, factura: sp.factura });
    if (p.estado === 'descartada') return;
    if (cuenta(p)) { add(c.m, sp); add(M, sp); if (c.id !== 'gestion') obraSinIva += sp.base; if (p.estado === 'contratado' || p.estado === 'hecho') { c.comprometido += sp.v; comprometido += sp.v; } }
    else { add(c.mi, sp); add(MI, sp); }
    c.pagado += num(p.pagado); pagado += num(p.pagado);
  });
  const sels = [];
  Object.entries(S.selecciones).forEach(([id, s]) => {
    if (s.cuenta === false) return; if (fase !== 'todas' && String(s.fase || 1) !== String(fase)) return;
    const sp = selSplit(s); const c = caps[selCap(s)]; add(c.m, sp); add(M, sp); obraSinIva += sp.base; sels.push({ id, s, v: sp.v, sp, iva: sp.iva, cap: c.id });
  });
  const icio = S.cfg.icioOn !== false ? obraSinIva * (num(S.cfg.icio) + num(S.cfg.tasa)) / 100 : 0;
  if (icio) { const sp = { base: icio, con: icio, iva: 0, evitado: 0, v: icio }; add(caps.gestion.m, sp); add(M, sp); }
  Object.values(caps).forEach(c => { c.previsto = c.m.v; c.ideas = c.mi.v; });
  const k = num(S.cfg.colchon) / 100;
  const colchon = M.v * k, total = M.v + colchon;
  const tot = { sin: M.sin * (1 + k), con: M.con * (1 + k), v: total, iva: M.iva * (1 + k), evitado: M.evitado * (1 + k) };
  return { caps: Object.values(caps), sels, previsto: M.v, ideas: MI.v, ideasM: MI, comprometido, pagado, icio, colchon, total, tot, m: M,
    colchonSin: M.sin * k, colchonCon: M.con * k, libre: num(S.cfg.presupuesto) - total, obraSinIva, iva: M.iva, ivaEvitado: M.evitado };
}

function paqCalc(pq) {
  const c = pq.calc; const rs = roomsAll().filter(e => e.enAlcance !== false);
  const util = rs.filter(e => tipoInfo(e.tipo).habitable).reduce((s, e) => s + area(e.pts), 0);
  let n = 1, det = '';
  switch (c.tipo) {
    case 'fijo': n = 1; break;
    case 'pctObra': { const b = budget(); const o = b.obraSinIva; return { min: o * c.min / 100, max: o * c.max / 100, det: `${c.min}–${c.max} % de ${eur(o)} sin IVA` }; }
    case 'porTipos': { const sel = roomsAll().filter(e => c.tipos.includes(e.tipo)); if (c.m2) { n = sel.reduce((s, e) => s + area(e.pts), 0); det = m2(n); } else { n = sel.length; det = `${n} ${n === 1 ? 'estancia' : 'estancias'}`; } break; }
    case 'm2util': n = util; det = m2(util) + ' útiles'; break;
    case 'm2huecos': { let a = 0, k = 0; roomsAll().forEach(e => (e.huecos || []).forEach(x => { if (c.huecos.includes(x.tipo)) { a += num(x.ancho) * num(x.alto) * (num(x.cant, 1) || 1); k += num(x.cant, 1) || 1; } })); n = a || 14 * 1.8; det = a ? `${k} huecos, ${m2(a)}` : 'sin huecos medidos: 14 × 1,8 m²'; break; }
    case 'udHuecos': { let k = 0; roomsAll().forEach(e => (e.huecos || []).forEach(x => { if (c.huecos.includes(x.tipo)) k += num(x.cant, 1) || 1; })); n = k || 12; det = k ? `${k} unidades` : 'sin huecos: 12 ud'; break; }
    case 'porPlanta': { const ps = plantasOrd().filter(p => roomsOf(p.id).some(e => tipoInfo(e.tipo).habitable && e.enAlcance !== false)); n = ps.length || 1; det = `${n} plantas`; break; }
    case 'm2fachada': { let a = 0; plantasOrd().forEach(p => { if (!roomsOf(p.id).some(e => e.enAlcance !== false && !isExt(e))) return; const pr = p.contorno ? perim(p.contorno) : 0; a += pr * 0.5 * num(p.altura, 2.6); }); n = a || 150; det = a ? `≈ ${m2(a)} de fachada libre` : '≈ 150 m²'; break; }
  }
  return { min: n * c.min, max: n * c.max, det };
}

/* ===== avisos ===== */
function avisosSel(sel, e) {
  const out = []; const m = matInfo(sel.mat); if (!m) return out; const t = e.tipo, ti = tipoInfo(t), H = S.cfg.hogar || {};
  const add = (n, tt, d) => out.push({ n, t: tt, d, room: e._id || '', sel: sel._id || '' });
  if (m.cat === 'suelo') {
    if (ti.humeda && m.hum === 0) add(t === 'cocina' ? 'medio' : 'alto', `${m.nombre} en ${e.nombre}`, t === 'cocina' ? 'En cocina solo laminado hidrófugo con garantía para cocinas: una fuga del lavavajillas lo hincha.' : 'No apto para baños: el agua entra por las juntas y lo hincha. Usa porcelánico o SPC.');
    if ((t === 'garaje' || t === 'trastero') && !['porc', 'pulir', 'spc'].includes(m.id)) add('medio', `Suelo de ${e.nombre}`, 'En garaje o trastero mejor porcelánico antideslizante, gres técnico o pintura epoxi.');
    if (ti.exterior && m.id !== 'porc') add('alto', `Exterior: ${e.nombre}`, 'En exterior solo porcelánico antideslizante (clase 3) apto para heladas.');
    if (H.mascota && m.ray <= 2) add('medio', `Se rayará con el perro (${e.nombre})`, m.consejo);
    if (H.ninos && m.cal <= 1 && ['salon', 'dormitorio', 'despacho', 'buhardilla'].includes(t)) add('info', `Suelo frío y duro en ${e.nombre}`, 'Zona de juego: prevé alfombras o usa SPC o laminado en dormitorios.');
    if (S.cfg.sueloRadiante && m.rad === 0) add('alto', `${m.nombre} con suelo radiante`, 'No es compatible con suelo radiante.');
    if (sel.sobreExistente) {
      if (m.esp > 0) add('info', `Encima del suelo actual en ${e.nombre}`, `Ahorras demolición y escombro, pero el suelo sube unos ${m.esp} mm: recortar puertas, perfiles de transición y, si cambia toda una planta, el primer o último peldaño de la escalera queda a distinta altura.`);
      if ((e.revision || {}).suelohueco === 'si') add('alto', `Suelo hueco en ${e.nombre}`, 'No pongas suelo encima de baldosas huecas: hay que levantarlas.');
    }
  }
  if (m.cat === 'pared') {
    if (ti.humeda && ['pint_lav', 'papel', 'pint_cer'].includes(m.id) && t !== 'cocina') add('medio', `Pintura en zona húmeda (${e.nombre})`, 'Usa pintura antimoho y alicatado en la zona de ducha.');
    if (H.ninos && m.id === 'papel' && ['dormitorio', 'salon', 'pasillo', 'escalera'].includes(t)) add('info', `Papel pintado en ${e.nombre}`, 'Con niños pequeños, mejor en una sola pared y siempre vinílico.');
  }
  return out;
}
function avisos() {
  const out = []; const H = S.cfg.hogar || {};
  /* selecciones */
  const sueloPor = {};
  Object.entries(S.selecciones).forEach(([id, s]) => { s._id = id; if (s.cuenta === false) return; (s.estancias || []).forEach(rid => { const e = S.estancias[rid]; if (!e) return; e._id = rid; avisosSel(s, e).forEach(a => out.push(a)); if (s.cat === 'suelo') (sueloPor[rid] = sueloPor[rid] || []).push(s.nombre); }); });
  Object.entries(sueloPor).forEach(([rid, l]) => { if (l.length > 1) out.push({ n: 'alto', t: `${S.estancias[rid].nombre}: ${l.length} suelos a la vez`, d: `Tiene elegidos ${l.join(' y ')}. Desmarca uno o pásalo a "no cuenta" para no sumarlo dos veces.`, room: rid }); });
  const hayPint = Object.values(S.selecciones).filter(s => s.cuenta !== false && s.cat === 'pared' && String(s.mat || '').startsWith('pint'));
  if (H.ninos && hayPint.length && !hayPint.some(s => ['pint_lav', 'pint_cer'].includes(s.mat))) out.push({ n: 'medio', t: 'Pintura con niños', d: 'Ninguna pintura elegida es clase 1 lavable.' });
  /* revisiones */
  roomsAll().forEach(e => { const r = e.revision || {}; KB.revision.forEach(q => { if (r[q.id] === 'si' && q.si) out.push({ n: q.si[0], t: `${q.si[1]}: ${e.nombre}`, d: q.si[2], room: e._id }); }); });
  const rg = S.cfg.revGeneral || {}; KB.revisionCasa.forEach(q => { if (rg[q.id] === 'si') out.push({ n: q.si[0], t: q.si[1], d: q.si[2] }); });
  /* presupuesto */
  const b = budget();
  if (b.libre < 0) out.push({ n: 'alto', t: `Os pasáis ${eur(-b.libre)} del presupuesto`, d: 'Mueve partidas a fase 2 o a "idea", o rebaja calidades. El colchón de imprevistos ya está incluido.', tab: 'presupuesto' });
  if (!num(S.cfg.colchon)) out.push({ n: 'medio', t: 'Sin colchón para imprevistos', d: 'En una casa de 1993 es habitual reservar un 10 %.' });
  const est = roomsAll().filter(e => e.estimada && !isExt(e)).length;
  if (est) out.push({ n: 'info', t: `${est} estancias con medidas estimadas`, d: 'Cuando midas la casa, corrige ancho y fondo en Planos o pásame las medidas.', tab: 'planos' });
  const ord = { alto: 0, medio: 1, info: 2 };
  return out.sort((a, c) => ord[a.n] - ord[c.n]);
}
