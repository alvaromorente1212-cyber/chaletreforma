'use strict';
/* ====== router y render ====== */
const VIEWS = { resumen: vResumen, planos: vPlanos, 'vista-3d': v3D, materiales: vMateriales, presupuesto: vPresupuesto, ayudas: vAyudas, guia: vGuia, 'como-usar': vComoUsar };
function route() { const k = (location.hash || '').slice(1); S.ui.view = VIEWS[k] ? k : 'resumen'; render(true); }
window.addEventListener('hashchange', route);
function isEditing() { const a = document.activeElement; return !!(a && a.closest && a.closest('#view,#sheet') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !['checkbox', 'radio', 'range', 'file', 'color', 'button'].includes(a.type)); }
let dirty = false;
document.addEventListener('focusout', () => setTimeout(() => { if (dirty && !isEditing()) render(); }, 0));
function render(nav) {
  if (!nav && isEditing()) { dirty = true; return; } dirty = false;
  renderTop();
  const v = S.ui.view, main = $('#view');
  $$('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  if (v !== 'vista-3d' && main.dataset.v === 'vista-3d') stop3D();
  if (!S.loaded) { main.innerHTML = `<section class="band"><p>${S.dbError ? 'No se pudo leer la base de datos.' : S.slow ? 'Los datos tardan en llegar. Si sigue así, recarga la página.' : 'Cargando la obra…'}</p></section>`; main.dataset.v = ''; return; }
  if (nav && main.dataset.v !== v) window.scrollTo(0, 0);
  VIEWS[v](main); main.dataset.v = v;
  renderSheet();
}
function renderTop() {
  const b = budget();
  $('#casa').textContent = S.cfg.casa || 'Chalet de 1993 · Rivas-Vaciamadrid';
  const libre = b.libre;
  $('#meta').innerHTML = `<div><div class="k">Presupuesto</div><div class="v">${eur(S.cfg.presupuesto)}</div></div>
   <div><div class="k">A pagar con colchón</div><div class="v">${eur(b.total)}</div></div>
   <div><div class="k">${libre < 0 ? 'Os pasáis' : 'Libre'}</div><div class="v ${libre < 0 ? 'alto' : ''}">${eur(Math.abs(libre))}</div></div>
   <div style="grid-column:1/-1;border-bottom:0">${(() => { const P = Math.max(1, num(S.cfg.presupuesto)), sc = Math.max(P, b.total); return `<div class="mini"><i style="width:${Math.min(P, b.total) / sc * 100}%"></i>${b.total > P ? `<i style="left:${P / sc * 100}%;width:${(b.total - P) / sc * 100}%;background:var(--red)"></i>` : ''}</div><div class="s" style="margin-top:6px">Sin IVA ${eur(b.tot.sin)} · con IVA ${eur(b.tot.con)}</div>`; })()}</div>`;
  setSync(syncState);
  const w = $('#who'); if (w && !S.user) w.textContent = ''; else if (w && !w.dataset.on) Gate.mostrarUsuario(S.user);
}
function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3200); }
const ro = () => S.canWrite ? '' : 'disabled';
const fieldAttrs = (col, id, path, type = 'text') => `data-ch="f" data-col="${col}" data-id="${h(id)}" data-path="${path}" data-type="${type}" ${ro()}`;
const opt = (v, l, cur) => `<option value="${h(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${h(l)}</option>`;

/* ====== RESUMEN ====== */
function meterHTML(b) {
  const P = num(S.cfg.presupuesto), scale = Math.max(P, b.total + b.ideas, 1);
  const seg = (v, c, t) => v > 0 ? `<i title="${h(t)}" style="width:${v / scale * 100}%;background:${c}"></i>` : '';
  return `<div class="meter">${seg(b.comprometido, 'var(--ink)', 'Contratado')}${seg(b.previsto - b.comprometido, 'color-mix(in srgb,var(--ink) 55%,var(--bg))', 'Previsto')}${seg(b.colchon, 'repeating-linear-gradient(135deg,var(--mute) 0 2px,transparent 2px 7px)', 'Colchón')}${seg(b.ideas, 'repeating-linear-gradient(90deg,var(--con) 0 6px,transparent 6px 10px)', 'Ideas')}<span class="lim" style="left:calc(${P / scale * 100}% - 1px)"></span></div>
  <div class="leg"><span style="--c:var(--ink)">Contratado ${eur(b.comprometido)}</span><span style="--c:color-mix(in srgb,var(--ink) 55%,var(--bg))">Previsto a pagar ${eur(b.previsto - b.comprometido)}</span><span style="--c:var(--mute)">Colchón ${num(S.cfg.colchon)} % ${eur(b.colchon)}</span><span style="--c:var(--con)">Ideas, si se hicieran ${eur(b.ideas)}</span><span style="--c:var(--red)">Tope ${eur(P)}</span></div>`;
}
/* barra de un importe: negro sin IVA, azul IVA que se paga, rayado IVA que no se paga */
function ivaBar(m, mx, extra = 0) {
  const w = v => (mx > 0 ? Math.max(0, v || 0) / mx * 100 : 0); const sin = m.sin !== undefined ? m.sin : m.base;
  return `<span class="ib"><i style="width:${w(sin)}%"></i><b style="left:${w(sin)}%;width:${w(m.iva)}%"></b><u style="left:${w(sin + m.iva)}%;width:${w(m.evitado)}%"></u>${extra ? `<s style="left:${w(sin + m.iva + m.evitado)}%;width:${w(extra)}%"></s>` : ''}</span>`;
}
const ivaLeg = (m, ideas) => `<div class="leg"><span style="--c:var(--ink)">Sin IVA ${eur(m.sin)}</span><span style="--c:var(--blue)">IVA que pagáis ${eur(m.iva)}</span>${m.evitado ? `<span class="hat">IVA que no pagáis (sin factura) ${eur(m.evitado)}</span>` : ''}${ideas ? `<span class="dot">Ideas sin sumar ${eur(ideas)} sin IVA</span>` : ''}</div>`;
function barsHTML(b) {
  const caps = b.caps.filter(c => c.m.con + c.mi.sin > 0).sort((x, y) => y.m.con - x.m.con); const mx = Math.max(1, ...caps.map(c => c.m.con + c.mi.sin));
  return `<div class="bars2">${caps.map(c => `<div class="r"><div class="row" style="justify-content:space-between;gap:8px"><span>${h(c.nombre)}</span><span class="n"><b>${eur(c.m.v)}</b> <span class="s">a pagar</span></span></div>${ivaBar(c.m, mx, c.mi.sin)}<div class="s">${eur(c.m.sin)} sin IVA · ${eur(c.m.con)} con IVA${c.mi.sin ? ` · ideas ${eur(c.mi.sin)}` : ''}</div></div>`).join('')}</div>`;
}
function ivaTiles(t, sub) {
  return `<div class="ivat"><div><div class="k">Sin IVA</div><div class="v">${eur(t.sin)}</div><div class="s">${sub || 'base de todo'}</div></div>
    <div><div class="k">Con IVA</div><div class="v">${eur(t.con)}</div><div class="s">si todo llevara factura</div></div>
    <div class="on"><div class="k">A pagar</div><div class="v">${eur(t.v)}</div><div class="s">IVA solo en lo que lleva factura</div></div></div>`;
}
function hojaHTML(b) {
  const H = S.cfg.hoja; if (!H) return '';
  const k = 1 + num(S.cfg.colchon) / 100; const grp = o => Object.values(S.partidas).filter(p => p.origen === o && cuenta(p)).reduce((s, p) => s + partSplit(p).base, 0);
  const cun = grp('cunado'), dec = grp('decision'), otros = Object.values(S.partidas).filter(p => !['cunado', 'decision'].includes(p.origen) && cuenta(p)).reduce((s, p) => s + partSplit(p).base, 0);
  const nIdeas = Object.values(S.partidas).filter(p => p.origen === 'claude' && p.estado === 'idea').length;
  return `<div class="panel"><h3>De dónde sale el presupuesto</h3>
    <div class="stat"><div><div class="k">Hoja de tu cuñado</div><div class="v">${eur(cun * k)}</div><div class="s">${eur(cun)} + ${num(S.cfg.colchon)} %</div></div>
    <div><div class="k">Vuestras decisiones</div><div class="v">${eur(dec * k)}</div><div class="s">aerotermia, placas, certificados</div></div>${otros ? `<div><div class="k">Otras partidas</div><div class="v">${eur(otros * k)}</div></div>` : ''}</div>
    <p class="s">Todo sin IVA. La hoja original suma ${eur(H.total)} (${eur(H.ejecucion)} + ${num(H.contingencias)} % de contingencias)${Math.abs(cun * k - H.total) > 1 ? '; habéis cambiado partidas desde entonces' : ''}. ${nIdeas} ideas de Claude que no estaban en la hoja esperan como «idea» en Presupuesto.</p></div>`;
}
function ayResumenHTML() {
  if (typeof simCalc !== 'function') return ''; const r = simCalc();
  return `<div class="panel"><h3>Ayudas que os tocan</h3><p>Por ventanas, aerotermia y placas podéis recuperar <b>${keur(r.min)}–${keur(r.max)}</b> en ${r.ded[2] ? '3' : '2'} años, sobre ${eur(r.coste)} con factura.</p>
    <p class="s">Lo principal es la deducción del 60 % del IRPF: pedid el certificado energético antes de empezar la obra. Fichas, condiciones y novedades de cada sábado en <a href="#ayudas">Ayudas</a>.</p></div>`;
}
function vResumen(main) {
  if (S.empty) { main.innerHTML = `<section class="band"><div class="empty"><h2>Aún no hay datos</h2><p>Empieza creando una planta en Planos.</p><div class="row" style="justify-content:center;margin-top:12px"><a class="btn pri" href="#planos">Ir a Planos</a></div></div></section>`; return; }
  const f = S.ui.fase; const b = budget(), b1 = budget('1'), b2 = budget('2'), bf = f === 'todas' ? b : budget(f);
  const P = num(S.cfg.presupuesto);
  const head = b.libre < 0 ? `A pagar ${eur(b.total)}: ${eur(-b.libre)} más de los ${eur(P)} que tenéis` : `A pagar ${eur(b.total)} de ${eur(P)}: quedan ${eur(b.libre)}`;
  const av = avisos(); const showAll = S.ui.open.avisos; const avs = showAll ? av : av.slice(0, 6);
  const pasos = []; KB.guia.forEach(F => F.pasos.forEach(p => { if (!(S.cfg.guia || {})[p.id] && pasos.length < 4) pasos.push(Object.assign({ fase: F.fase }, p)); }));
  const util = roomsAll().filter(e => !isExt(e)).reduce((s, e) => s + area(e.pts), 0); const fotos = roomsAll().reduce((s, e) => s + (e.fotos || []).length, 0);
  const H = S.cfg.hogar || {};
  main.innerHTML = `
  <section class="band" style="padding-left:0;padding-right:0">
    <h2>${h(head)}</h2>
    <p class="muted">Fase 1 (antes de entrar a vivir): <b>${eur(b1.total)}</b> · Fase 2 (más adelante): <b>${eur(b2.total)}</b> · Ideas sin sumar: ${eur(b.ideasM.sin)} sin IVA. Incluye ${num(S.cfg.colchon)} % de colchón${b.icio ? `, ICIO y tasa (${eur(b.icio)})` : ', sin ICIO'}. ${S.cfg.factura !== false ? 'Obra con factura.' : 'Obra de los amigos sin factura: el IVA solo se paga en compras y empresas.'}</p>
    ${ivaTiles(b.tot, 'con ' + num(S.cfg.colchon) + ' % de colchón')}
    <div style="margin-top:12px">${ivaBar(b.tot, b.tot.con)}${ivaLeg(b.tot)}</div>
    <h3 style="margin-top:18px">Frente a vuestro presupuesto</h3>
    <div style="margin-top:8px">${meterHTML(b)}</div>
  </section>
  <section class="g2" style="align-items:start">
    <div class="panel"><div class="row" style="justify-content:space-between"><h3>Por capítulos</h3><div class="chips">${['todas', '1', '2'].map(x => `<button class="chip ${f === x ? 'on' : ''}" data-act="fase" data-v="${x}">${x === 'todas' ? 'Todo' : 'Fase ' + x}</button>`).join('')}</div></div>
      <p class="s">Negro sin IVA, azul IVA que pagáis, rayado IVA que no pagáis, punteado ideas que aún no suman.</p>${barsHTML(bf)}
      <p class="s" style="margin-top:10px">Total ${f === 'todas' ? '' : 'fase ' + f + ' '}con colchón: <b>${eur(bf.total)}</b> a pagar · ${eur(bf.tot.sin)} sin IVA · ${eur(bf.tot.con)} con IVA</p></div>
    <div class="panel"><div class="row" style="justify-content:space-between"><h3>Avisos</h3><span class="s">${av.length} en total</span></div>
      ${avs.map(a => `<div class="av"><span class="tag ${a.n}">${a.n === 'alto' ? 'Importante' : a.n === 'medio' ? 'Revisar' : 'Info'}</span><div><b>${h(a.t)}</b><div class="s">${h(a.d)}</div>${a.room ? `<button class="ghost sm" data-act="goroom" data-id="${h(a.room)}">Ver estancia</button>` : ''}</div></div>`).join('') || '<p class="s">Sin avisos.</p>'}
      ${av.length > 6 ? `<button class="ghost" data-act="toggle" data-k="avisos">${showAll ? 'Ver menos' : 'Ver todos'}</button>` : ''}</div>
  </section>
  <section class="g2" style="align-items:start;margin-top:16px">${hojaHTML(b)}${ayResumenHTML()}</section>
  <section class="g2" style="align-items:start;margin-top:16px">
    <div class="panel"><h3>Próximos pasos</h3>${pasos.map(p => `<label class="ck"><input type="checkbox" data-ch="guia" data-id="${p.id}" ${ro()}> <span><b>${h(p.t)}</b><br><span class="s">${h(p.fase)} · ${h(p.q)}</span></span></label>`).join('')}<a class="btn sm" href="#guia" style="margin-top:8px">Ver la guía completa</a></div>
    <div class="panel"><h3>La casa en números</h3><div class="stat">
      ${plantasOrd().map(p => `<div><div class="k">${h(p.nombre)}</div><div class="v">${m2(roomsOf(p.id).filter(e => !isExt(e)).reduce((s, e) => s + area(e.pts), 0))}</div></div>`).join('')}
      <div><div class="k">Útiles en total</div><div class="v">${m2(util)}</div></div><div><div class="k">Estancias</div><div class="v">${roomsAll().filter(e => !isExt(e)).length}</div></div><div><div class="k">Fotos</div><div class="v">${fotos}</div></div></div>
      <p class="note">Superficies calculadas del plano. Las marcadas con ≈ son estimadas hasta que midas.</p></div>
  </section>
  <section class="g2" style="align-items:start;margin-top:16px">
    <div class="panel"><h3>Ajustes</h3><div class="g2">
      <label class="f"><span>Presupuesto total (€)</span><input inputmode="decimal" value="${h(S.cfg.presupuesto)}" ${fieldAttrs('cfg', 'main', 'presupuesto', 'num')}></label>
      <label class="f"><span>Colchón de imprevistos (%)</span><input inputmode="decimal" value="${h(S.cfg.colchon)}" ${fieldAttrs('cfg', 'main', 'colchon', 'num')}></label>
      <label class="f"><span>IVA por defecto de la obra (%)</span><input inputmode="decimal" value="${h(S.cfg.iva)}" ${fieldAttrs('cfg', 'main', 'iva', 'num')}></label>
      <label class="f"><span>ICIO + tasa (%)</span><div class="row" style="flex-wrap:nowrap"><input inputmode="decimal" value="${h(S.cfg.icio)}" ${fieldAttrs('cfg', 'main', 'icio', 'num')}><input inputmode="decimal" value="${h(S.cfg.tasa)}" ${fieldAttrs('cfg', 'main', 'tasa', 'num')}></div></label>
      <label class="f"><span>Inicio de obra</span><input type="month" value="${h(S.cfg.inicio)}" ${fieldAttrs('cfg', 'main', 'inicio')}></label>
      <label class="f"><span>Altura de techo por defecto (m)</span><input inputmode="decimal" value="${h(S.cfg.alturaDef)}" ${fieldAttrs('cfg', 'main', 'alturaDef', 'num')}></label>
    </div>
    <label class="ck"><input type="checkbox" ${S.cfg.icioOn !== false ? 'checked' : ''} ${fieldAttrs('cfg', 'main', 'icioOn', 'bool')}> Sumar ICIO y tasa automáticamente</label>
    <label class="ck"><input type="checkbox" ${S.cfg.factura !== false ? 'checked' : ''} ${fieldAttrs('cfg', 'main', 'factura', 'bool')}> La obra general va con factura (pagar IVA)</label>
    <p class="s">Afecta a las partidas con «Según ajuste general». Las marcadas «IVA siempre» (tiendas, empresas, equipos) lo pagan siempre. Los importes se guardan sin IVA, así que cambiar esto no toca ninguna cifra base.</p>
    <h3 style="margin-top:12px">Vuestro hogar</h3><p class="s">Cambia los consejos y avisos.</p>
    <label class="ck"><input type="checkbox" ${H.ninos ? 'checked' : ''} ${fieldAttrs('cfg', 'main', 'hogar.ninos', 'bool')}> Niños pequeños</label>
    <label class="ck"><input type="checkbox" ${H.mascota ? 'checked' : ''} ${fieldAttrs('cfg', 'main', 'hogar.mascota', 'bool')}> Perro</label>
    <label class="ck"><input type="checkbox" ${H.teletrabajo ? 'checked' : ''} ${fieldAttrs('cfg', 'main', 'hogar.teletrabajo', 'bool')}> Teletrabajo</label>
    <label class="ck"><input type="checkbox" ${S.cfg.sueloRadiante ? 'checked' : ''} ${fieldAttrs('cfg', 'main', 'sueloRadiante', 'bool')}> Suelo radiante</label></div>
    <div class="panel"><h3>Revisión general de la casa</h3><p class="s">Responde en la visita. Lo que marques como "sí" aparece en avisos.</p>
      ${KB.revisionCasa.map(q => qRow(q, (S.cfg.revGeneral || {})[q.id], 'revg', '')).join('')}</div>
  </section>
  <section class="panel" style="margin-top:16px"><h3>Cómo documentar la casa</h3><div class="g2">${KB.capturas.map(([t, d]) => `<div><b>${h(t)}</b><p class="s">${h(d)}</p></div>`).join('')}</div></section>`;
}
function qRow(q, v, act, rid) {
  return `<div style="padding:8px 0;border-bottom:1px solid var(--rule)"><div>${h(q.q)}</div><div class="q3" style="margin-top:6px">${[['si', 'Sí'], ['no', 'No'], ['ns', 'No sé']].map(([k, l]) => `<button class="${v === k ? 'on' : ''}" data-act="${act}" data-q="${q.id}" data-v="${k}" data-id="${h(rid)}" ${ro()}>${l}</button>`).join('')}</div>${v === 'si' && q.si ? `<p class="s ${q.si[0]}" style="margin-top:4px">${h(q.si[2])}</p>` : ''}</div>`;
}

/* ====== PLANOS ====== */
function vPlanos(main) {
  const pls = plantasOrd(); if (!S.ui.planta || !S.plantas[S.ui.planta]) S.ui.planta = pls[0] ? pls[0].id : null;
  if (S.ui.room && (!S.estancias[S.ui.room] || S.estancias[S.ui.room].plantaId !== S.ui.planta)) S.ui.room = null;
  const pid = S.ui.planta; const pl = pid ? S.plantas[pid] : null;
  if (!pid) { main.innerHTML = `<section class="band"><div class="empty"><h2>Crea la primera planta</h2><p>Después podrás subir el plano, dibujar las estancias o añadirlas con sus medidas.</p><button class="pri" data-act="newplanta" ${ro()}>Nueva planta</button> ${S.empty ? `<button data-act="seed" ${ro()}>Cargar el borrador de la casa</button>` : ''}</div></section>`; return; }
  const rooms = roomsOf(pid).sort((a, b) => (isExt(a) - isExt(b)) || area(b.pts) - area(a.pts));
  main.innerHTML = `
  <section class="band" style="padding-left:0;padding-right:0;padding-bottom:12px">
    <div class="row" style="justify-content:space-between"><div class="ptabs">${pls.map(p => `<button class="chip ${p.id === pid ? 'on' : ''}" data-act="planta" data-id="${h(p.id)}">${h(p.nombre)}</button>`).join('')}<button class="chip" data-act="newplanta" ${ro()}>+ Planta</button></div>
    <div class="row"><button class="sm" data-act="editplanta" data-id="${h(pid)}" ${ro()}>Ajustes de planta</button>${S.downloads ? `<button class="sm" data-act="dl" data-f="hoja">Hoja de toma de datos</button><button class="sm" data-act="dl" data-f="svg">Plano SVG</button><button class="sm" data-act="dl" data-f="dxf">DXF (todas)</button>` : ''}</div></div>
    ${roomsAll().some(e => e.estimada && !isExt(e)) ? `<p class="note" style="margin-top:10px">Borrador a escala aproximada, dibujado con la fachada de 8,60 m, las superficies de catastro y tu descripción. Las cotas con ≈ son estimadas: cuando midas, corrígelas aquí o pásamelas.</p>` : ''}
    ${pl.nota ? `<p class="s">${h(pl.nota)}</p>` : ''}
  </section>
  <div class="plangrid">
    <div class="pa"><div class="planbox"><div class="planbar" id="planbar"></div><svg id="plan" role="img" aria-label="Plano de ${h(pl.nombre)}"></svg><div class="hint" id="hint"></div></div></div>
    <aside class="panel" id="roompanel"></aside>
    <div class="pl"><div class="scroll"><table class="stack"><thead><tr><th>Estancia</th><th>Tipo</th><th class="n">Superficie</th><th class="n">Perímetro</th><th class="n">Paredes</th><th>Medidas</th></tr></thead><tbody>
      ${rooms.map(e => { const st = roomStats(e); return `<tr data-act="goroom" data-id="${h(e._id)}" style="cursor:pointer;${S.ui.room === e._id ? 'background:var(--y);color:var(--yink)' : ''}"><td data-l="Estancia"><b>${h(e.nombre)}</b></td><td data-l="Tipo">${h(tipoInfo(e.tipo).nombre)}</td><td class="n" data-l="Superficie">${m2(st.A)}</td><td class="n" data-l="Perímetro">${fmt(st.P, 2)} m</td><td class="n" data-l="Paredes">${isExt(e) ? '' : m2(st.walls)}</td><td data-l="Medidas">${isExt(e) ? 'exterior' : e.estimada ? 'aprox.' : 'medidas'}</td></tr>`; }).join('')}
      </tbody></table></div></div>
  </div>`;
  planFit(pid); renderPlanBar(); drawPlan(); bindPlan(); renderRoomPanel();
}
function renderPlanBar() {
  const bar = $('#planbar'); if (!bar) return; const pl = S.plantas[S.ui.planta] || {};
  const b = (act, label, on, extra = '') => `<button class="${on ? 'on' : ''}" data-act="${act}" ${extra}>${label}</button>`;
  if (PV.mode === 'draw') bar.innerHTML = b('pv', 'Ortogonal', PV.ortho, 'data-v="ortho"') + b('pv', 'Deshacer punto', false, 'data-v="undo"') + b('pv', 'Terminar', false, 'data-v="finish"') + b('pv', 'Cancelar', false, 'data-v="cancel"');
  else if (PV.mode === 'cal') bar.innerHTML = b('pv', 'Cancelar calibración', false, 'data-v="cancel"');
  else bar.innerHTML = (S.canWrite ? b('pv', 'Dibujar estancia', false, 'data-v="draw"') + b('pv', '+ Rectángulo', false, 'data-v="rect"') + (pl.plano ? b('pv', 'Calibrar plano', false, 'data-v="cal"') : '') : '') + b('pv', '−', false, 'data-v="out" aria-label="Alejar"') + b('pv', '+', false, 'data-v="in" aria-label="Acercar"') + b('pv', 'Encajar', false, 'data-v="fit"') + b('pv', 'Rejilla', PV.showGrid, 'data-v="grid"');
  const hint = $('#hint'); if (hint) hint.textContent = PV.mode === 'draw' ? 'Toca cada esquina. Toca la primera para cerrar. Se ajusta a 5 cm y a esquinas cercanas.' : PV.mode === 'cal' ? `Toca dos puntos del plano de los que sepas la distancia real (${PV.cal.length}/2).` : 'Toca una estancia para verla. Arrastra la elegida para moverla o sus esquinas para cambiarla. Pellizca o usa la rueda para acercar.';
}
function rtab(id, l) { return `<button class="${S.ui.roomTab === id ? 'on' : ''}" data-act="rtab" data-v="${id}">${l}</button>`; }
function renderRoomPanel() {
  const box = $('#roompanel'); if (!box) return; const id = S.ui.room; const e = id && S.estancias[id];
  if (!e) { const pl = S.plantas[S.ui.planta] || {}; const rs = roomsOf(S.ui.planta).filter(r => !isExt(r)); box.innerHTML = `<h3>${h(pl.nombre || '')}</h3><p class="s">Toca una estancia del plano para ver sus medidas, fotos, revisión y acabados.</p><div class="stat"><div><div class="k">Superficie útil</div><div class="v">${m2(rs.reduce((s, r) => s + area(r.pts), 0))}</div></div><div><div class="k">Estancias</div><div class="v">${rs.length}</div></div><div><div class="k">Altura</div><div class="v">${fmt(num(pl.altura, S.cfg.alturaDef), 2)} m</div></div></div>
    <h3 style="margin-top:12px">Plano de fondo</h3><p class="s">Sube una foto del plano o de un croquis y calibra la escala con una medida que conozcas. Luego dibuja encima.</p>${S.assets && S.canWrite ? `<label class="btn sm">Subir imagen del plano<input type="file" accept="image/*" hidden data-ch="planimg"></label>` : '<p class="s">Para subir imágenes necesitas permiso de edición.</p>'}
    ${pl.plano ? `<label class="f" style="margin-top:8px"><span>Transparencia del plano</span><input type="range" min="0.1" max="1" step="0.05" value="${h(num(pl.plano.op, .55))}" data-ch="planop"></label><button class="ghost sm" data-act="delplano">Quitar plano de fondo</button>` : ''}`; return; }
  const st = roomStats(e); const tabs = [['datos', 'Datos'], ['huecos', 'Puertas y ventanas'], ['fotos', 'Fotos'], ['revision', 'Revisión'], ['acabados', 'Acabados']];
  let body = '';
  const t = S.ui.roomTab;
  if (t === 'datos') {
    const rect = isRect(e.pts); const bb = bbox([e.pts]);
    body = `<label class="f"><span>Nombre</span><input value="${h(e.nombre)}" ${fieldAttrs('estancias', id, 'nombre')}></label>
    <div class="g2"><label class="f"><span>Tipo</span><select ${fieldAttrs('estancias', id, 'tipo')}>${KB.tipos.map(x => opt(x.id, x.nombre, e.tipo)).join('')}</select></label>
    <label class="f"><span>Altura (m)</span><input inputmode="decimal" placeholder="${h(fmt(roomH(e), 2))}" value="${h(e.altura == null ? '' : e.altura)}" ${fieldAttrs('estancias', id, 'altura', 'numnull')}></label></div>
    ${rect ? `<div class="g2"><label class="f"><span>Ancho (izquierda–derecha, m)</span><input inputmode="decimal" value="${h(fmt(bb.x1 - bb.x0, 3))}" data-ch="rectdim" data-dim="w" ${ro()}></label><label class="f"><span>Fondo (arriba–abajo, m)</span><input inputmode="decimal" value="${h(fmt(bb.y1 - bb.y0, 3))}" data-ch="rectdim" data-dim="h" ${ro()}></label></div>` :
      `<details><summary class="s">Esquinas (x, y en metros)</summary><div class="g2" style="margin-top:6px">${e.pts.map((q, i) => `<label class="f"><span>Esquina ${i + 1}</span><div class="row" style="flex-wrap:nowrap"><input inputmode="decimal" value="${h(fmt(q[0], 3))}" data-ch="vtx" data-i="${i}" data-c="0" ${ro()}><input inputmode="decimal" value="${h(fmt(q[1], 3))}" data-ch="vtx" data-i="${i}" data-c="1" ${ro()}></div></label>`).join('')}</div></details>`}
    <div class="stat"><div><div class="k">Suelo</div><div class="v">${m2(st.A)}</div></div><div><div class="k">Perímetro</div><div class="v">${fmt(st.P, 2)} m</div></div>${isExt(e) ? '' : `<div><div class="k">Paredes netas</div><div class="v">${m2(st.walls)}</div></div><div><div class="k">Rodapié</div><div class="v">${fmt(st.rod, 1)} ml</div></div>`}</div>
    <label class="ck"><input type="checkbox" ${e.estimada ? '' : 'checked'} data-ch="medok" ${ro()}> Medidas comprobadas en la casa</label>
    <label class="ck"><input type="checkbox" ${e.enAlcance !== false ? 'checked' : ''} ${fieldAttrs('estancias', id, 'enAlcance', 'bool')}> Entra en la reforma</label>
    <h3 style="margin-top:10px">Otras medidas</h3><p class="s">Alféizares, pilares, radiadores, altura de enchufes…</p>
    ${(e.medidas || []).map((m, i) => `<div class="row" style="flex-wrap:nowrap;margin-top:6px"><input placeholder="Qué" value="${h(m.k)}" data-ch="med" data-i="${i}" data-p="k" ${ro()}><input placeholder="Medida" value="${h(m.v)}" data-ch="med" data-i="${i}" data-p="v" ${ro()} style="max-width:9em"><button class="sm" data-act="delmed" data-i="${i}" aria-label="Quitar" ${ro()}>×</button></div>`).join('')}
    <button class="sm" data-act="addmed" style="margin-top:6px" ${ro()}>+ Añadir medida</button>
    <label class="f" style="margin-top:10px"><span>Notas</span><textarea ${fieldAttrs('estancias', id, 'notas')}>${h(e.notas)}</textarea></label>
    <div class="row" style="margin-top:8px"><button class="sm" data-act="duproom" ${ro()}>Duplicar</button><button class="sm" data-act="delroom" ${ro()}>${S.ui.confirmDel === id ? '¿Seguro? Toca otra vez para borrar' : 'Borrar estancia'}</button></div>`;
  } else if (t === 'huecos') {
    const p = e.pts;
    body = `<p class="s">"Lado" es el número de pared que ves en el plano (L1, L2…). "Desde" es la distancia en metros desde el inicio de ese lado.</p>
    ${(e.huecos || []).map((x, i) => `<div style="border-top:1px solid var(--rule);padding:8px 0"><div class="g3">
      <label class="f"><span>Tipo</span><select data-ch="hx" data-i="${i}" data-p="tipo" ${ro()}>${KB.huecos.map(k => opt(k.id, k.nombre, x.tipo)).join('')}</select></label>
      <label class="f"><span>Lado</span><select data-ch="hx" data-i="${i}" data-p="lado" data-t="int" ${ro()}>${opt('', 'Sin situar', Number.isInteger(x.lado) ? '' : '')}${p.map((q, j) => opt(j, 'L' + (j + 1) + ' (' + fmt(edge(p, j).L, 2) + ' m)', x.lado)).join('')}</select></label>
      <label class="f"><span>Desde (m)</span><input inputmode="decimal" value="${h(fmt(num(x.desde), 2))}" data-ch="hx" data-i="${i}" data-p="desde" data-t="num" ${ro()}></label>
      <label class="f"><span>Ancho (m)</span><input inputmode="decimal" value="${h(fmt(num(x.ancho), 2))}" data-ch="hx" data-i="${i}" data-p="ancho" data-t="num" ${ro()}></label>
      <label class="f"><span>Alto (m)</span><input inputmode="decimal" value="${h(fmt(num(x.alto), 2))}" data-ch="hx" data-i="${i}" data-p="alto" data-t="num" ${ro()}></label>
      <label class="f"><span>Alféizar (m)</span><input inputmode="decimal" value="${h(fmt(num(x.alf), 2))}" data-ch="hx" data-i="${i}" data-p="alf" data-t="num" ${ro()}></label></div>
      <button class="ghost sm" data-act="delhx" data-i="${i}" ${ro()}>Quitar</button></div>`).join('') || '<p class="s">Sin puertas ni ventanas.</p>'}
    <div class="row" style="margin-top:8px">${KB.huecos.slice(0, 6).map(k => `<button class="sm" data-act="addhx" data-v="${k.id}" ${ro()}>+ ${h(k.nombre)}</button>`).join('')}</div>`;
  } else if (t === 'fotos') {
    const fotos = e.fotos || [];
    body = `${S.assets && S.canWrite ? `<div class="row"><label class="btn pri sm">Subir fotos<input type="file" accept="image/*" multiple hidden data-ch="fotos"></label><label class="btn sm">Vídeo → fotogramas<input type="file" accept="video/*" hidden data-ch="video"></label></div>
      <p class="s">Las fotos se reducen a 2.000 px. De cada vídeo saco 8 fotogramas y guardo el vídeo si pesa menos de 45 MB.</p>` : `<p class="note">No tienes permiso para subir fotos.</p>`}
    ${S.ui.busy === 'up' ? '<p><b>Subiendo…</b></p>' : ''}
    <div class="gal" style="margin-top:10px">${fotos.map((f, i) => `<figure>${f.tipo === 'video' ? `<video src="${blobUrl(f.id)}" controls preload="metadata"></video>` : `<img src="${blobUrl(f.id)}" alt="${h(f.nota || e.nombre)}" loading="lazy">`}

      <figcaption><select data-ch="foto" data-i="${i}" data-p="et" ${ro()} style="min-height:32px;padding:2px 4px;font-size:13px">${['antes', 'detalle', 'idea', 'obra', 'después'].map(k => opt(k, k, f.et || 'antes')).join('')}</select>
      <input value="${h(f.nota || '')}" placeholder="Nota" data-ch="foto" data-i="${i}" data-p="nota" ${ro()} style="min-height:32px;padding:4px;font-size:13px;margin-top:4px"><button class="ghost sm" data-act="delfoto" data-i="${i}" ${ro()}>Quitar</button></figcaption></figure>`).join('')}</div>
    ${fotos.length ? '' : '<p class="s">Aún no hay fotos de esta estancia.</p>'}
    <h3 style="margin-top:14px">3D de esta estancia</h3>
    <p class="s">Modelo escaneado en GLB (3D Scanner App o Polycam) o foto panorámica 360. Se ven en la pestaña 3D.</p>
    ${S.assets && S.canWrite ? `<div class="row"><label class="btn sm">${e.modelo3d ? 'Cambiar modelo GLB' : 'Subir modelo GLB'}<input type="file" accept=".glb,model/gltf-binary" hidden data-ch="glb"></label><label class="btn sm">${e.pano ? 'Cambiar foto 360' : 'Subir foto 360'}<input type="file" accept="image/*" hidden data-ch="pano"></label></div>` : ''}
    <p class="s">${e.modelo3d ? 'Modelo 3D guardado. ' : ''}${e.pano ? 'Foto 360 guardada.' : ''}</p>`;
  } else if (t === 'revision') {
    const qs = KB.revision.filter(q => q.aplica === '*' || q.aplica.includes(e.tipo));
    body = `<p class="s">Contesta en la visita. Lo que marques como "sí" va a avisos y te dice qué hacer.</p>${qs.map(q => qRow(q, (e.revision || {})[q.id], 'rev', id)).join('')}`;
  } else if (t === 'acabados') {
    const sels = Object.entries(S.selecciones).filter(([, s]) => (s.estancias || []).includes(id));
    body = `${sels.map(([sid, s]) => { const b = selBase(s, e); const c = b * (1 + num(s.merma) / 100) * num(s.precioMat) + b * num(s.precioMo); return `<div class="prow" data-act="opensel" data-id="${h(sid)}" style="cursor:pointer"><div><b>${h(s.nombre)}</b><div class="s">${h({ suelo: 'Suelo', pared: 'Paredes', techo: 'Techo', rodapie: 'Rodapié' }[s.cat])} · ${fmt(b, 1)} ${s.cat === 'rodapie' ? 'ml' : 'm²'}${s.cuenta === false ? ' · no cuenta' : ''}</div></div><span class="sw" style="background:${h(/^#[0-9a-f]{6}$/i.test(s.color || '') ? s.color : 'transparent')}"></span><b class="n">${eur(c)}</b></div>`; }).join('') || '<p class="s">Sin acabados elegidos.</p>'}
    <div class="row" style="margin-top:10px">${[['suelo', 'Elegir suelo'], ['pared', 'Paredes'], ['techo', 'Techo'], ['rodapie', 'Rodapié']].map(([c, l]) => `<button class="sm" data-act="matfor" data-cat="${c}">${l}</button>`).join('')}</div>
    ${avisosRoom(e)}`;
  }
  box.innerHTML = `<div class="rtabs">${tabs.map(([k, l]) => rtab(k, l)).join('')}</div><div class="row" style="justify-content:space-between;margin-bottom:8px"><h3>${h(e.nombre)}</h3><span class="s">${h(tipoInfo(e.tipo).nombre)}${e.estimada && !isExt(e) ? ' · medidas ≈' : ''}</span></div>${body}`;
}
function avisosRoom(e) { const l = []; Object.entries(S.selecciones).forEach(([sid, s]) => { s._id = sid; if (s.cuenta !== false && (s.estancias || []).includes(e._id)) avisosSel(s, e).forEach(a => l.push(a)); }); return l.length ? `<h3 style="margin-top:12px">Avisos</h3>` + l.map(a => `<div class="av"><span class="tag ${a.n}">${a.n === 'alto' ? 'Importante' : a.n === 'medio' ? 'Revisar' : 'Info'}</span><div><b>${h(a.t)}</b><div class="s">${h(a.d)}</div></div></div>`).join('') : ''; }

/* ====== 3D ====== */
function v3D(main) {
  const pls = plantasOrd(); if (!T3.planta) T3.planta = pls[0] ? pls[0].id : 'todas';
  if (!T3.room || !S.estancias[T3.room]) { const r = roomsAll().find(e => e.tipo === 'salon') || roomsAll().find(e => !isExt(e)); T3.room = r ? r._id : null; }
  const rooms = roomsAll().filter(e => !isExt(e)); const cur = S.estancias[T3.room];
  if (main.dataset.v !== 'vista-3d' || !$('#c3d')) {
    main.innerHTML = `<section class="band" style="padding-left:0;padding-right:0;padding-bottom:12px" id="ctl3d"></section><div class="fig3d"><canvas id="c3d"></canvas><div class="hint" id="hint3d">Cargando el visor 3D…</div></div><p class="note" style="margin-top:10px">Vista generada desde el plano: muros, puertas, ventanas, suelos y colores de pintura que elijas. Con las medidas reales y un escaneo LiDAR de cada estancia queda mucho más fiel.</p>`;
    load3D().then(() => { if (S.ui.view !== 'vista-3d') return; start3D($('#c3d')); refresh3D(true); }).catch(err => { $('#hint3d').textContent = 'No se pudo cargar el visor 3D: ' + err.message; });
  } else if (T3.ready) refresh3D(false);
  const m = T3.mode;
  $('#ctl3d').innerHTML = `<div class="row" style="justify-content:space-between"><div class="chips">${[['casa', 'Casa'], ['paseo', 'Recorrer'], ['escaneo', 'Modelo escaneado'], ['360', 'Foto 360']].map(([k, l]) => `<button class="chip ${m === k ? 'on' : ''}" data-act="m3d" data-v="${k}">${l}</button>`).join('')}</div>
    ${m === 'casa' ? `<div class="chips">${pls.map(p => `<button class="chip ${T3.planta === p.id ? 'on' : ''}" data-act="p3d" data-v="${h(p.id)}">${h(p.nombre)}</button>`).join('')}<button class="chip ${T3.planta === 'todas' ? 'on' : ''}" data-act="p3d" data-v="todas">Todas</button><button class="chip ${T3.corte ? 'on' : ''}" data-act="cut3d">Muros cortados</button></div>` :
    `<div class="row"><select data-ch="room3d" style="width:auto">${rooms.map(e => opt(e._id, (S.plantas[e.plantaId] || {}).nombre + ' · ' + e.nombre, T3.room)).join('')}</select>${m === 'paseo' ? '<button class="sm" data-act="walk" data-v="1">Avanzar</button><button class="sm" data-act="walk" data-v="-1">Retroceder</button>' : ''}</div>`}</div>
    ${m === 'escaneo' && cur && !cur.modelo3d ? '<p class="s">Esta estancia aún no tiene modelo escaneado: súbelo en Planos → Fotos.</p>' : ''}${m === '360' && cur && !cur.pano ? '<p class="s">Esta estancia aún no tiene foto 360: súbela en Planos → Fotos.</p>' : ''}`;
}
async function refresh3D(first) {
  if (!T3.ready) return; const hint = $('#hint3d'); const cur = S.estancias[T3.room];
  const bg = cssColor('--con2'); try { T3.R.setClearColor(new THREE.Color(bg)); } catch (e) { }
  try {
    if (T3.mode === 'escaneo') { if (cur && cur.modelo3d) { hint.textContent = 'Cargando modelo…'; await show3DModel(cur); hint.textContent = 'Arrastra para girar · pellizca para acercar'; } else { clearGroup(); hint.textContent = 'Sin modelo escaneado para esta estancia.'; } return; }
    if (T3.mode === '360') { if (cur && cur.pano) { showPano(cur); hint.textContent = 'Arrastra para mirar alrededor'; } else { clearGroup(); hint.textContent = 'Sin foto 360 para esta estancia.'; } return; }
    buildHouse(); if (first || T3.reaim) { aim3D(); T3.reaim = false; }
    hint.textContent = T3.mode === 'paseo' ? 'Arrastra para mirar alrededor · Avanzar / Retroceder para moverte' : 'Arrastra para girar · pellizca para acercar · dos dedos para desplazar';
  } catch (err) { hint.textContent = 'Error en el 3D: ' + (err && err.message || err); }
}

/* ====== MATERIALES ====== */
const CAT_N = { suelo: 'Suelos', pared: 'Paredes', techo: 'Techos', rodapie: 'Rodapiés' };
function defaultRooms(cat) {
  const ex = Object.values(S.selecciones).filter(s => s.cat === cat && s.cuenta !== false).flatMap(s => s.estancias || []);
  if (ex.length) return Array.from(new Set(ex)).filter(id => S.estancias[id]);
  return roomsAll().filter(e => e.enAlcance !== false && !isExt(e) && (cat === 'suelo' || cat === 'rodapie' ? !tipoInfo(e.tipo).humeda : true) && e.tipo !== 'escalera').map(e => e._id);
}
function compCost(m, rooms) {
  const fake = { cat: m.cat }; const base = rooms.reduce((s, id) => s + (S.estancias[id] ? selBase(fake, S.estancias[id]) : 0), 0);
  const q = base * (1 + m.merma / 100); return { base, min: q * m.mat[0] + base * m.mo[0], max: q * m.mat[1] + base * m.mo[1] };
}
function dots(n) { return `<span class="dots" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`; }
function vMateriales(main) {
  const cat = S.ui.matCat; if (!S.ui.compRooms || S.ui.compRooms.cat !== cat) S.ui.compRooms = { cat, ids: defaultRooms(cat) };
  const ids = S.ui.compRooms.ids; const mats = KB.materiales.filter(m => m.cat === cat);
  const sels = Object.entries(S.selecciones).filter(([, s]) => s.cat === cat);
  const byPl = plantasOrd().map(p => ({ p, rs: roomsOf(p.id).filter(e => !isExt(e)) })).filter(x => x.rs.length);
  const totS = Object.values(S.selecciones).filter(s => s.cuenta !== false).map(selSplit); const tot = totS.reduce((s, x) => s + x.base, 0), totC = totS.reduce((s, x) => s + x.con, 0);
  const nRef = Object.values(S.selecciones).filter(s => s.cuenta === false).length;
  main.innerHTML = `
  <section class="band" style="padding-left:0;padding-right:0">
    <h2>Acabados${tot ? `: ${eur(tot)} sin IVA en lo que suma` : ''}</h2><p class="muted">Compara materiales con los m² del plano, la merma y la mano de obra. Precios de tus elecciones sin IVA.${nRef ? ` ${nRef} ${nRef === 1 ? 'elección es' : 'elecciones son'} solo de referencia: el presupuesto usa las mediciones de tu cuñado.` : ''}${tot ? ` Con IVA: ${eur(totC)}.` : ''}</p>
    <div class="chips" style="margin-top:12px">${Object.entries(CAT_N).map(([k, l]) => `<button class="chip ${cat === k ? 'on' : ''}" data-act="matcat" data-v="${k}">${l}</button>`).join('')}</div>
  </section>
  <div class="g2" style="align-items:start">
    <div class="panel"><h3>Comparar ${h(CAT_N[cat].toLowerCase())}</h3><p class="s">Estancias incluidas (toca para quitar o poner):</p>
      ${byPl.map(({ p, rs }) => `<div style="margin-top:6px"><span class="s">${h(p.nombre)}</span><div class="chips">${rs.map(e => `<button class="chip ${ids.includes(e._id) ? 'on' : ''}" data-act="comproom" data-id="${h(e._id)}">${h(e.nombre)}</button>`).join('')}</div></div>`).join('')}
      <div class="scroll" style="margin-top:12px"><table><thead><tr><th>Material</th><th class="n">Precio/${cat === 'rodapie' ? 'ml' : 'm²'} sin IVA</th><th class="n">Total sin IVA</th><th></th></tr></thead><tbody>
      ${mats.map(m => { const c = compCost(m, ids); const fakeSel = { cat: m.cat, mat: m.id, cuenta: true }; let n = 0; ids.forEach(id => { const e = S.estancias[id]; if (e) n += avisosSel(fakeSel, Object.assign(e, { _id: id })).filter(a => a.n !== 'info').length; }); return `<tr><td><b>${h(m.nombre)}</b>${n ? ` <span class="tag medio">${n} ${n === 1 ? 'aviso' : 'avisos'}</span>` : ''}</td><td class="n">${eur((m.mat[0] + m.mo[0]) / 1.1)}–${eur((m.mat[1] + m.mo[1]) / 1.1)}<div class="s">${eur(m.mat[0] + m.mo[0])}–${eur(m.mat[1] + m.mo[1])} con IVA</div></td><td class="n"><b>${keur(c.min / 1.1)}–${keur(c.max / 1.1)}</b><div class="s">${keur(c.min)}–${keur(c.max)} con IVA</div></td><td><button class="sm" data-act="newsel" data-v="${m.id}" ${ro()}>Elegir</button></td></tr>`; }).join('')}
      </tbody></table></div><p class="s">${ids.length} estancias, ${fmt(ids.reduce((s, id) => s + (S.estancias[id] ? selBase({ cat }, S.estancias[id]) : 0), 0), 1)} ${cat === 'rodapie' ? 'ml' : 'm²'}. Precios orientativos de Madrid 2026, material + colocación, sin IVA (debajo, con el 10 %).</p></div>
    <div class="panel"><h3>Tus elecciones de ${h(CAT_N[cat].toLowerCase())}</h3>
      ${sels.map(([id, s]) => { const r = selCalc(s); const sp = selSplit(s); return `<div class="prow ${s.cuenta === false ? 'idea' : ''}" data-act="opensel" data-id="${h(id)}" style="cursor:pointer"><div><b>${h(s.nombre)}</b><div class="s">${r.rows.length} estancias · ${fmt(r.base, 1)} ${r.ud}${s.cuenta === false ? ' · referencia, no suma' : ''}</div></div><span class="sw" style="background:${h(/^#[0-9a-f]{6}$/i.test(s.color || '') ? s.color : 'transparent')}"></span>${moneyHTML(sp)}</div>`; }).join('') || '<p class="s">Aún nada. Pulsa "Elegir" en un material.</p>'}
    </div>
  </div>
  <section style="margin-top:18px"><h3>Qué hay que saber de cada uno</h3><div class="g2" style="margin-top:10px">
    ${mats.map(m => `<div class="mat"><div class="row" style="justify-content:space-between"><b>${h(m.nombre)}</b>${m.color ? `<span class="sw" style="background:${h(m.color)}"></span>` : ''}</div>
      ${m.cat === 'suelo' ? `<div class="s">Rayado ${dots(m.ray)} · Calidez ${dots(m.cal)} · Agua ${dots(m.hum * 2 + 1)}</div>` : ''}
      <div class="s">Material ${eur(m.mat[0])}–${eur(m.mat[1])} · colocación ${eur(m.mo[0])}–${eur(m.mo[1])} por ${m.ud === 'ml' ? 'ml' : 'm²'} · merma ${m.merma} %</div>
      <div><b class="s" style="color:var(--ink)">A favor</b><ul style="margin:4px 0 0 18px;padding:0">${m.pros.map(x => `<li>${h(x)}</li>`).join('')}</ul></div>
      <div><b class="s" style="color:var(--ink)">En contra</b><ul style="margin:4px 0 0 18px;padding:0">${m.contras.map(x => `<li>${h(x)}</li>`).join('')}</ul></div>
      <p class="note">${h(m.consejo)}</p></div>`).join('')}</div></section>`;
}

/* ====== PRESUPUESTO ====== */
function vPresupuesto(main) {
  const f = S.ui.fase; const b = budget(f);
  const stat = (k, v, c = '') => `<div><div class="k">${k}</div><div class="v ${c}">${v}</div></div>`;
  main.innerHTML = `
  <section class="band" style="padding-left:0;padding-right:0">
    <h2>${f === 'todas' ? 'Presupuesto completo' : 'Fase ' + f}: ${eur(b.total)} a pagar con colchón</h2>
    <div class="row" style="justify-content:space-between;margin-top:10px"><div class="chips">${['todas', '1', '2'].map(x => `<button class="chip ${f === x ? 'on' : ''}" data-act="fase" data-v="${x}">${x === 'todas' ? 'Todo' : x === '1' ? 'Fase 1 · antes de entrar' : 'Fase 2 · después'}</button>`).join('')}</div>
    <div class="row"><button class="pri sm" data-act="newpart" ${ro()}>+ Partida</button><button class="sm" data-act="sug">Sugerencias</button><button class="sm" data-act="copylist">Copiar lista para pedir precios</button>${S.downloads ? '<button class="sm" data-act="dlcsv">Descargar CSV</button>' : ''}</div></div>
    ${ivaTiles(b.tot, 'con ' + num(S.cfg.colchon) + ' % de colchón')}
    <div style="margin-top:10px">${ivaBar(b.tot, b.tot.con)}${ivaLeg(b.tot, b.ideasM.sin)}</div>
    <div class="stat">${stat('Presupuesto', eur(S.cfg.presupuesto))}${stat(b.libre < 0 ? 'Os pasáis' : 'Libre', eur(Math.abs(b.libre)), b.libre < 0 ? 'alto' : '')}${stat('Colchón ' + num(S.cfg.colchon) + ' %', eur(b.colchon))}${stat('Contratado', eur(b.comprometido))}${stat('Pagado', eur(b.pagado))}${stat('Ideas sin IVA', eur(b.ideasM.sin))}</div>
    <p class="s">En cada partida: <b>en negrita lo que pagáis</b> (con IVA si lleva factura, sin IVA si no). Si eliges una oferta, cuenta la oferta. Las ideas no suman hasta que las pases a «previsto». Toca una partida para cambiar su importe.</p>
  </section>
  ${b.caps.filter(c => c.rows.length || c.previsto > 0).map(c => {
    const open = S.ui.open['cap-' + c.id] !== false; const sels = b.sels.filter(x => x.cap === c.id);
    return `<div class="cap"><header data-act="toggle" data-k="cap-${c.id}" data-def="1"><h3>${h(c.nombre)}</h3><span class="n2"><b>${eur(c.m.v)}</b><span class="s">${eur(c.m.sin)} sin IVA · ${eur(c.m.con)} con IVA</span>${c.mi.sin ? `<span class="s">+ ${eur(c.mi.sin)} en ideas</span>` : ''}</span></header>
    ${ivaBar(c.m, Math.max(1, c.m.con + c.mi.sin), c.mi.sin)}
    ${open ? c.rows.sort((x, y) => (cuenta(y.p) - cuenta(x.p)) || String(x.p.codigo || 'zz').localeCompare(String(y.p.codigo || 'zz')) || y.sp.con - x.sp.con).map(({ id, p, sp }) => `<div class="prow ${cuenta(p) ? '' : 'idea'}" data-act="openpart" data-id="${h(id)}" style="cursor:pointer"><div><b>${p.codigo ? `<span class="cod">${h(p.codigo)}</span> ` : ''}${h(p.titulo)}</b><div class="st s">${h(estN(p.estado))} · fase ${h(p.fase || 1)}${hasMed(p) && !Number.isInteger(p.elegida) ? ` · ${fmt(num(p.med), 2)} ${h(p.ud || 'ud')} × ${eur2(num(p.precio))}` : ''}${(p.ofertas || []).length ? ` · ${(p.ofertas || []).length} ${(p.ofertas || []).length === 1 ? 'oferta' : 'ofertas'}` : ''}${p.notas ? ' · ' + h(p.notas) : ''}</div></div><span class="tag ${sp.factura ? 'fx' : 'nf'}">${sp.factura ? 'Con factura' : 'Sin factura'}</span>${moneyHTML(sp)}</div>`).join('') +
      sels.map(x => `<div class="prow" data-act="opensel" data-id="${h(x.id)}" style="cursor:pointer"><div><b>${h(x.s.nombre)}</b><div class="s">Calculado en Materiales · ${fmt(selCalc(x.s).base, 1)} ${x.s.cat === 'rodapie' ? 'ml' : 'm²'}</div></div><span class="tag ${x.sp.factura ? 'fx' : 'nf'}">${x.sp.factura ? 'Con factura' : 'Material con IVA'}</span>${moneyHTML(x.sp)}</div>`).join('') +
      (c.id === 'gestion' && b.icio ? `<div class="prow"><div><b>ICIO y tasa (${fmt(num(S.cfg.icio) + num(S.cfg.tasa), 2)} %)</b><div class="s">Sobre ${eur(b.obraSinIva)} de obra sin IVA. Automático: se cambia en Resumen.</div></div><span></span><b class="n">${eur(b.icio)}</b></div>` : '') : ''}</div>`;
  }).join('')}`;
}
const eur2 = n => (Math.round((n || 0) * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(Math.round((n || 0) * 100) / 100) ? 0 : 2, maximumFractionDigits: 2 }) + ' €';
/* importe de una partida: sin IVA y con IVA; en negrita lo que se paga */
function moneyHTML(sp) {
  return `<span class="n2"><span class="${sp.factura ? '' : 'pay'}">${eur(sp.base)} <small>sin IVA</small></span><span class="${sp.factura ? 'pay' : ''}">${eur(sp.con)} <small>con IVA</small></span></span>`;
}
const estN = s => ({ idea: 'idea', previsto: 'previsto', pidiendo: 'pidiendo precios', contratado: 'contratado', hecho: 'hecho', descartada: 'descartada' }[s] || 'previsto');

/* ====== GUÍA ====== */
function vGuia(main) {
  const g = S.cfg.guia || {}; const all = KB.guia.flatMap(F => F.pasos); const done = all.filter(p => g[p.id]).length; const H = S.cfg.hogar || {};
  main.innerHTML = `
  <section class="band" style="padding-left:0;padding-right:0"><h2>Cómo se hace una reforma, paso a paso</h2><p class="muted">El orden que sigue un arquitecto. Lo que te toca a ti está marcado como "tú"; lo estructural, el arquitecto. ${done} de ${all.length} hechos.</p>
  <div class="mini" style="height:12px"><i style="width:${done / all.length * 100}%"></i></div></section>
  <div class="g2" style="align-items:start">${KB.guia.map(F => `<div class="panel"><h3>${h(F.fase)}</h3>${F.pasos.map((p, i) => `<label class="step ${g[p.id] ? 'done' : ''}"><input type="checkbox" data-ch="guia" data-id="${p.id}" ${g[p.id] ? 'checked' : ''} ${ro()}><span><b class="tt">${i + 1}. ${h(p.t)}</b> <span class="tag info">${h(p.q)}</span>${p.d ? `<br><span class="s">${h(p.d)}</span>` : ''}</span></label>`).join('')}</div>`).join('')}</div>
  <section style="margin-top:18px"><h3>Para vosotros</h3><div class="g3" style="margin-top:8px">${[['ninos', 'Con niños'], ['mascota', 'Con perro'], ['teletrabajo', 'Teletrabajo']].filter(([k]) => H[k]).map(([k, l]) => `<div class="panel"><b>${l}</b><ul style="margin:6px 0 0 18px;padding:0">${KB.perfil[k].map(x => `<li>${h(x)}</li>`).join('')}</ul></div>`).join('')}</div></section>
  <section style="margin-top:18px"><h3>Normativa, impuestos y ayudas</h3><p class="s">Revisado en ${h(KB.version)}. No es asesoramiento legal ni fiscal: confírmalo con tu gestor y tu arquitecto.</p><div class="g2" style="margin-top:8px">${KB.normativa.map(n => `<div class="panel"><b>${h(n.t)}</b><p class="s" style="color:var(--ink)">${h(n.d)}</p><p class="s">${n.u ? `<a href="${h(n.u)}" target="_blank" rel="noopener">${h(n.f)}</a>` : h(n.f)}</p></div>`).join('')}</div></section>
  <section style="margin-top:18px" class="g2"><details class="panel"><summary><b>Glosario</b></summary><dl>${KB.glosario.map(([t, d]) => `<dt><b>${h(t)}</b></dt><dd class="s" style="margin:0 0 8px">${h(d)}</dd>`).join('')}</dl></details>
  <details class="panel"><summary><b>Fuentes de precios</b></summary><ul>${KB.fuentes.map(([t, u]) => `<li><a href="${h(u)}" target="_blank" rel="noopener">${h(t)}</a></li>`).join('')}</ul><p class="s">Precios orientativos con IVA de guías de 2026 y del presupuesto de noviembre. Pide siempre presupuesto.</p></details></section>`;
}

/* ====== CLAUDE ====== */

/* ====== HOJAS (diálogos) ====== */
function openSheet(s) { S.ui.sheet = s; renderSheet(); }
function closeSheet() { S.ui.sheet = null; renderSheet(); }
function renderSheet() {
  const el = $('#sheet'); const s = S.ui.sheet; if (!s) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false; let body = '', title = '';
  const d = s.d || {};
  const sd = (path, type = 'text') => `data-ch="sd" data-path="${path}" data-type="${type}"`;
  if (s.kind === 'sel') {
    const m = matInfo(d.mat) || {}; title = s.id ? 'Editar acabado' : 'Nuevo acabado';
    const r = selCalc(d); const fake = Object.assign({}, d); const av = []; (d.estancias || []).forEach(id => { const e = S.estancias[id]; if (e) avisosSel(fake, Object.assign(e, { _id: id })).forEach(a => av.push(a)); });
    const byPl = plantasOrd().map(p => ({ p, rs: roomsOf(p.id).filter(e => !isExt(e)) })).filter(x => x.rs.length);
    const ssp = selSplit(d);
    body = `<p class="s">${h(m.nombre || '')} · orientativo sin IVA: material ${eur((m.mat || [0])[0] / 1.1)}–${eur((m.mat || [0, 0])[1] / 1.1)}, colocación ${eur((m.mo || [0])[0] / 1.1)}–${eur((m.mo || [0, 0])[1] / 1.1)}</p>
    <label class="f"><span>Nombre o modelo concreto</span><input value="${h(d.nombre)}" ${sd('nombre')}></label>
    <div class="g3"><label class="f"><span>Material (€/${r.ud} sin IVA)</span><input inputmode="decimal" value="${h(d.precioMat)}" ${sd('precioMat', 'num')}></label><label class="f"><span>Colocación (€/${r.ud} sin IVA)</span><input inputmode="decimal" value="${h(d.precioMo)}" ${sd('precioMo', 'num')}></label><label class="f"><span>Merma (%)</span><input inputmode="decimal" value="${h(d.merma)}" ${sd('merma', 'num')}></label></div>
    <div class="g3">${d.cat === 'pared' ? `<label class="f"><span>Altura de aplicación (m, vacío = toda)</span><input inputmode="decimal" value="${h(d.alturaAplic || '')}" ${sd('alturaAplic', 'num')}></label>` : ''}<label class="f"><span>Color</span><input type="color" value="${h(/^#[0-9a-f]{6}$/i.test(d.color || '') ? d.color : (m.color || '#cccccc'))}" ${sd('color')}></label><label class="f"><span>Fase</span><select ${sd('fase')}>${opt(1, 'Fase 1', d.fase || 1)}${opt(2, 'Fase 2', d.fase || 1)}</select></label><label class="f"><span>Factura</span><select ${sd('factura')}>${opt('', 'Según ajuste general', d.factura || '')}${opt('si', 'Con factura', d.factura || '')}${opt('no', 'Sin factura (material con IVA)', d.factura || '')}</select></label></div>
    ${d.cat === 'suelo' ? `<label class="ck"><input type="checkbox" ${d.sobreExistente ? 'checked' : ''} ${sd('sobreExistente', 'bool')}> Colocar encima del suelo actual (sin levantarlo)</label>` : ''}
    <label class="ck"><input type="checkbox" ${d.cuenta !== false ? 'checked' : ''} ${sd('cuenta', 'bool')}> Cuenta en el presupuesto</label>${d.cuenta === false ? '<p class="s">Ahora es solo de referencia. Si la marcas, descarta la partida equivalente de tu cuñado para no sumarlo dos veces.</p>' : ''}
    <div><span class="s">Dónde va</span>${byPl.map(({ p, rs }) => `<div style="margin-top:4px"><span class="s">${h(p.nombre)}</span><div class="chips">${rs.map(e => `<button class="chip ${(d.estancias || []).includes(e._id) ? 'on' : ''}" data-act="sdroom" data-id="${h(e._id)}">${h(e.nombre)}</button>`).join('')}</div></div>`).join('')}</div>
    <div class="scroll" data-live><table><thead><tr><th>Estancia</th><th class="n">${r.ud}</th><th class="n">Con merma</th><th class="n">Sin IVA</th></tr></thead><tbody>${r.rows.map(x => { const q = x.base * (1 + num(d.merma) / 100); return `<tr><td>${h(x.nombre)}</td><td class="n">${fmt(x.base, 2)}</td><td class="n">${fmt(q, 2)}</td><td class="n">${eur(q * num(d.precioMat) + x.base * num(d.precioMo))}</td></tr>`; }).join('')}<tr><td><b>Total</b></td><td class="n"><b>${fmt(r.base, 2)}</b></td><td class="n"><b>${fmt(r.qty, 2)}</b></td><td class="n"><b>${eur(r.cost)}</b></td></tr></tbody></table></div>
    <div class="ivabox" data-live>${ivaBar(ssp, ssp.con)}<p class="s">${eur(ssp.base)} sin IVA · ${eur(ssp.con)} con IVA · <b>a pagar ${eur(ssp.v)}</b>${ssp.factura ? '' : ' (sin factura: el material se compra con IVA)'}</p></div>
    ${av.length ? av.map(a => `<div class="av"><span class="tag ${a.n}">${a.n === 'alto' ? 'Importante' : a.n === 'medio' ? 'Revisar' : 'Info'}</span><div><b>${h(a.t)}</b><div class="s">${h(a.d)}</div></div></div>`).join('') : ''}
    ${m.consejo ? `<p class="note">${h(m.consejo)}</p>` : ''}
    <label class="f"><span>Notas (tienda, referencia, enlace)</span><textarea ${sd('notas')}>${h(d.notas)}</textarea></label>
    <div class="row"><button class="pri" data-act="savesel" ${ro()}>Guardar</button><button data-act="close">Cancelar</button>${s.id ? `<button class="ghost" data-act="delsel" ${ro()}>${s.confirm ? '¿Seguro? Toca otra vez' : 'Borrar'}</button>` : ''}</div>`;
  } else if (s.kind === 'part') {
    title = s.id ? 'Partida' : 'Nueva partida'; const of = d.ofertas || [];
    const cheap = of.length ? of.reduce((bi, o, i) => (num(o.importe) * (o.ivaIncl === false ? 1 + num(S.cfg.iva) / 100 : 1)) < (num(of[bi].importe) * (of[bi].ivaIncl === false ? 1 + num(S.cfg.iva) / 100 : 1)) ? i : bi, 0) : -1;
    const sp = partSplit(d); const ofEl = Number.isInteger(d.elegida) && of[d.elegida];
    body = `<label class="f"><span>Qué es</span><input value="${h(d.titulo)}" ${sd('titulo')}></label>
    <div class="impbox"><h3>Importe</h3>
      ${ofEl ? `<p class="note">Cuenta la oferta elegida (${h(ofEl.empresa || 'sin nombre')}). Para volver a la estimación, quita la marca «Elegida» de abajo.</p>` : ''}
      <div class="g4"><label class="f"><span>Unidad</span><select ${sd('ud')}>${['', 'ud', 'm²', 'ml', 'PA'].map(u => opt(u, u || '—', d.ud || '')).join('')}</select></label>
        <label class="f"><span>Medición</span><input inputmode="decimal" value="${h(d.med == null ? '' : d.med)}" ${sd('med', 'numnull')}></label>
        <label class="f"><span>Precio por unidad sin IVA (€)</span><input inputmode="decimal" value="${h(d.precio == null ? '' : d.precio)}" ${sd('precio', 'numnull')}></label>
        <label class="f"><span>Código (hoja)</span><input value="${h(d.codigo || '')}" ${sd('codigo')}></label></div>
      <div class="g4"><label class="f"><span>Sin IVA (€)</span><input inputmode="decimal" value="${h(r2(partBase(d)))}" data-ch="sdimp" data-m="sin" ${ofEl ? 'disabled' : ''}></label>
        <label class="f"><span>Con IVA (€)</span><input inputmode="decimal" value="${h(r2(sp.con))}" data-ch="sdimp" data-m="con" ${ofEl ? 'disabled' : ''}></label>
        <label class="f"><span>Tipo de IVA</span><select ${sd('iva', 'num')}>${opt(10, '10 % obra en vivienda', ivaRate(d))}${opt(21, '21 % compras, equipos, técnicos', ivaRate(d))}${opt(0, 'Sin IVA (exento)', ivaRate(d))}</select></label>
        <label class="f"><span>Factura</span><select ${sd('factura')}>${opt('', 'Según ajuste general (' + (S.cfg.factura !== false ? 'con factura' : 'sin factura') + ')', d.factura || '')}${opt('si', 'IVA siempre (tienda o empresa)', d.factura || '')}${opt('no', 'Sin factura', d.factura || '')}</select></label></div>
      <div data-live>${ivaBar(sp, sp.con)}
      <p><b>A pagar ${eur(sp.v)}</b> <span class="s">· ${eur(sp.base)} sin IVA · ${eur(sp.ivaT)} de IVA (${fmt(ivaRate(d), 0)} %) · ${eur(sp.con)} con IVA${sp.evitado ? ` · sin factura no pagáis ${eur(sp.evitado)}` : ''}</span></p></div></div>
    <div class="g3"><label class="f"><span>Capítulo</span><select ${sd('cap')}>${KB.capitulos.map(c => opt(c.id, c.nombre, d.cap)).join('')}</select></label>
    <label class="f"><span>Estado</span><select ${sd('estado')}>${['idea', 'previsto', 'pidiendo', 'contratado', 'hecho', 'descartada'].map(k => opt(k, estN(k), d.estado || 'previsto')).join('')}</select></label>
    <label class="f"><span>Prioridad</span><select ${sd('prioridad')}>${opt('basica', 'Básica', d.prioridad)}${opt('recomendable', 'Recomendable', d.prioridad)}</select></label>
    <label class="f"><span>Fase</span><select ${sd('fase', 'int')}>${opt(1, 'Fase 1 · antes de entrar', d.fase || 1)}${opt(2, 'Fase 2 · después', d.fase || 1)}</select></label>
    <label class="f"><span>Pagado (€)</span><input inputmode="decimal" value="${h(d.pagado || 0)}" ${sd('pagado', 'num')}></label></div>
    <label class="f"><span>Estancia (opcional)</span><select ${sd('estancia')}>${opt('', '—', d.estancia)}${roomsAll().filter(e => !isExt(e)).map(e => opt(e._id, (S.plantas[e.plantaId] || {}).nombre + ' · ' + e.nombre, d.estancia)).join('')}</select></label>
    <h3>Ofertas</h3>${of.map((o, i) => `<div style="border-top:1px solid var(--rule);padding:8px 0"><div class="g3"><label class="f"><span>Empresa</span><input value="${h(o.empresa)}" data-ch="of" data-i="${i}" data-p="empresa"></label><label class="f"><span>Importe (€)</span><input inputmode="decimal" value="${h(o.importe)}" data-ch="of" data-i="${i}" data-p="importe" data-t="num"></label><label class="f"><span>Fecha</span><input type="date" value="${h(o.fecha || '')}" data-ch="of" data-i="${i}" data-p="fecha"></label></div>
      <div class="row"><label class="ck"><input type="checkbox" ${o.ivaIncl !== false ? 'checked' : ''} data-ch="of" data-i="${i}" data-p="ivaIncl" data-t="bool"> IVA incluido</label><label class="ck"><input type="radio" name="eleg" ${d.elegida === i ? 'checked' : ''} data-ch="ofsel" data-i="${i}"> Elegida</label>${i === cheap && of.length > 1 ? '<span class="tag info">La más barata</span>' : ''}<button class="ghost sm" data-act="delof" data-i="${i}">Quitar</button></div>
      <input placeholder="Qué incluye / qué no" value="${h(o.nota || '')}" data-ch="of" data-i="${i}" data-p="nota"></div>`).join('')}
    <button class="sm" data-act="addof">+ Añadir oferta</button>
    <label class="f"><span>Notas</span><textarea ${sd('notas')}>${h(d.notas)}</textarea></label>
    <div class="row"><button class="pri" data-act="savepart" ${ro()}>Guardar</button><button data-act="close">Cancelar</button>${s.id ? `<button class="ghost" data-act="delpart" ${ro()}>${s.confirm ? '¿Seguro? Toca otra vez' : 'Borrar'}</button>` : ''}</div>`;
  } else if (s.kind === 'rect') {
    title = 'Nueva estancia';
    body = `<label class="f"><span>Nombre</span><input value="${h(d.nombre)}" ${sd('nombre')}></label><div class="g3"><label class="f"><span>Tipo</span><select ${sd('tipo')}>${KB.tipos.map(x => opt(x.id, x.nombre, d.tipo)).join('')}</select></label><label class="f"><span>Ancho (m)</span><input inputmode="decimal" value="${h(d.w)}" ${sd('w', 'num')}></label><label class="f"><span>Fondo (m)</span><input inputmode="decimal" value="${h(d.hh)}" ${sd('hh', 'num')}></label></div><p class="s">Aparece a la derecha de lo que ya hay. Luego arrástrala a su sitio.</p><div class="row"><button class="pri" data-act="saverect">Crear</button><button data-act="close">Cancelar</button></div>`;
  } else if (s.kind === 'planta') {
    title = s.id ? 'Ajustes de planta' : 'Nueva planta';
    body = `<label class="f"><span>Nombre</span><input value="${h(d.nombre)}" ${sd('nombre')}></label><div class="g3"><label class="f"><span>Orden</span><input inputmode="decimal" value="${h(d.orden)}" ${sd('orden', 'num')}></label><label class="f"><span>Nivel del suelo (m)</span><input inputmode="decimal" value="${h(d.nivel)}" ${sd('nivel', 'num')}></label><label class="f"><span>Altura de techo (m)</span><input inputmode="decimal" value="${h(d.altura)}" ${sd('altura', 'num')}></label></div>
    <label class="f"><span>Nota</span><textarea ${sd('nota')}>${h(d.nota)}</textarea></label><div class="row"><button class="pri" data-act="saveplanta">Guardar</button><button data-act="close">Cancelar</button>${s.id ? `<button class="ghost" data-act="delplanta">${s.confirm ? '¿Seguro? Se borran sus estancias' : 'Borrar planta'}</button>` : ''}</div>`;
  } else if (s.kind === 'cal') {
    title = 'Calibrar el plano'; const L = PV.cal.length === 2 ? Math.hypot(PV.cal[1][0] - PV.cal[0][0], PV.cal[1][1] - PV.cal[0][1]) : 0;
    body = `<p>Ahora mismo esa distancia mide ${fmt(L, 2)} m en el plano. ¿Cuánto mide de verdad?</p><label class="f"><span>Distancia real (m)</span><input inputmode="decimal" value="${h(d.real || '')}" ${sd('real', 'num')}></label><div class="row"><button class="pri" data-act="savecal">Aplicar escala</button><button data-act="cancelcal">Cancelar</button></div>`;
  } else if (s.kind === 'sug') {
    title = 'Partidas que suelen hacer falta';
    const have = new Set(Object.values(S.partidas).map(p => p.paq).filter(Boolean));
    body = `<p class="s">Calculadas con los datos del plano; importes con IVA (salvo los que dicen «sin IVA»). Se añaden como "idea" con el punto medio del rango, pasado a sin IVA; luego ajústalas.</p>${KB.paquetes.map(pq => { const c = paqCalc(pq); return `<div class="prow"><div><b>${h(pq.nombre)}</b><div class="s">${h(capInfo(pq.cap).nombre)} · ${h(c.det)}${pq.nota ? ' · ' + h(pq.nota) : ''}</div></div><span class="n">${keur(c.min)}–${keur(c.max)}</span><button class="sm" data-act="addpaq" data-v="${pq.id}" ${have.has(pq.id) ? 'disabled' : ''} ${ro()}>${have.has(pq.id) ? 'Añadida' : 'Añadir'}</button></div>`; }).join('')}<div class="row"><button data-act="close">Cerrar</button></div>`;
  }
  const html = `<div class="box" role="dialog" aria-modal="true" aria-label="${h(title)}"><div class="hd"><h2>${h(title)}</h2><button class="sm" data-act="close" aria-label="Cerrar">×</button></div>${body}</div>`;
  if (isEditing() && el.contains(document.activeElement)) { patchSheet(el, html); return; }
  el.innerHTML = html;
}
/* mientras se escribe en la ficha: actualiza las demás casillas y los cálculos sin quitar el foco */
function patchSheet(el, html) {
  const tpl = document.createElement('template'); tpl.innerHTML = html;
  const a = $$('input,select,textarea', el), b = $$('input,select,textarea', tpl.content);
  if (a.length === b.length) a.forEach((x, i) => { const y = b[i]; if (x === document.activeElement || x.tagName !== y.tagName) return;
    if (x.type === 'checkbox' || x.type === 'radio') x.checked = y.hasAttribute('checked');
    else if (x.tagName === 'SELECT') { const o = y.querySelector('option[selected]') || y.querySelector('option'); if (o) x.value = o.getAttribute('value'); }
    else if (x.tagName === 'TEXTAREA') x.value = y.textContent; else x.value = y.getAttribute('value') || ''; });
  const la = $$('[data-live]', el), lb = $$('[data-live]', tpl.content); if (la.length === lb.length) la.forEach((x, i) => { x.innerHTML = lb[i].innerHTML; });
}

/* ====== ACCIONES ====== */
function newPartida(o) { const id = 'p' + uid(); const d = Object.assign({ cap: 'otros', titulo: '', base: 0, prioridad: 'basica', fase: 1, estado: 'idea', ofertas: [], elegida: null, pagado: 0, estancia: '', origen: 'manual', notas: '' }, o);
  if (o && o.estimado !== undefined) { d.base = r2(num(o.estimado) / (1 + ivaRate(d) / 100)); delete d.estimado; } /* importes de sugerencias y de Claude: con IVA */
  put('partidas', id, d); return id; }
function normPartida(d) { d = clone(d); if (hasMed(d)) d.base = r2(num(d.med) * num(d.precio)); else if (d.base === undefined && d.estimado !== undefined) d.base = r2(num(d.estimado) / (1 + ivaRate(d) / 100)); delete d.estimado; return d; }
const ACT = {
  fase: t => { S.ui.fase = t.dataset.v; render(); },
  toggle: t => { const k = t.dataset.k; const cur = S.ui.open[k]; S.ui.open[k] = t.dataset.def ? (cur === false ? true : false) : !cur; render(); },
  goroom: t => { const e = S.estancias[t.dataset.id]; if (!e) return; S.ui.planta = e.plantaId; S.ui.room = t.dataset.id; S.ui.roomTab = S.ui.roomTab || 'datos'; PV.fitKey = ''; if (S.ui.view !== 'planos') location.hash = '#planos'; else render(); },
  planta: t => { S.ui.planta = t.dataset.id; S.ui.room = null; PV.fitKey = ''; PV.mode = 'sel'; PV.draw = []; render(); },
  newplanta: () => { const n = Object.keys(S.plantas).length; openSheet({ kind: 'planta', d: { nombre: 'Planta ' + (n + 1), orden: n, nivel: n * 2.9, altura: S.cfg.alturaDef, nota: '' } }); },
  editplanta: t => { openSheet({ kind: 'planta', id: t.dataset.id, d: clone(S.plantas[t.dataset.id]) }); },
  saveplanta: () => { const s = S.ui.sheet; const id = s.id || 'pl-' + uid(); const prev = S.plantas[id] || {}; put('plantas', id, Object.assign({}, prev, s.d)); S.ui.planta = id; PV.fitKey = ''; closeSheet(); render(); },
  delplanta: () => { const s = S.ui.sheet; if (!s.confirm) { s.confirm = true; renderSheet(); return; } roomsOf(s.id).forEach(e => del('estancias', e._id)); del('plantas', s.id); S.ui.planta = null; closeSheet(); render(); },
  pv: t => { const v = t.dataset.v;
    if (v === 'draw') { PV.mode = 'draw'; PV.draw = []; S.ui.room = null; } else if (v === 'cancel') { PV.mode = 'sel'; PV.draw = []; PV.cal = []; }
    else if (v === 'undo') PV.draw.pop(); else if (v === 'finish') { finishDraw(); return; } else if (v === 'ortho') PV.ortho = !PV.ortho;
    else if (v === 'in') zoomBy(1.25); else if (v === 'out') zoomBy(0.8); else if (v === 'fit') planFit(S.ui.planta, true); else if (v === 'grid') PV.showGrid = !PV.showGrid;
    else if (v === 'cal') { PV.mode = 'cal'; PV.cal = []; } else if (v === 'rect') { openSheet({ kind: 'rect', d: { nombre: 'Estancia nueva', tipo: 'dormitorio', w: 3, hh: 3 } }); return; }
    renderPlanBar(); drawPlan(); renderRoomPanel(); },
  saverect: () => { const d = S.ui.sheet.d; const w = Math.max(0.3, num(d.w, 3)), hh = Math.max(0.3, num(d.hh, 3)); const rs = roomsOf(S.ui.planta).filter(e => !isExt(e)); const bb = rs.length ? bbox(rs.map(e => e.pts)) : { x1: -0.5, y0: 0 }; const x0 = snapV(bb.x1 + 0.6), y0 = snapV(bb.y0);
    const id = S.ui.planta + '-' + uid(); put('estancias', id, { plantaId: S.ui.planta, nombre: d.nombre || 'Estancia', tipo: d.tipo || 'otro', pts: [[x0, y0], [x0 + w, y0], [x0 + w, y0 + hh], [x0, y0 + hh]], altura: null, enAlcance: true, estimada: true, huecos: [], fotos: [], revision: {}, medidas: [], notas: '' });
    S.ui.room = id; closeSheet(); PV.fitKey = ''; render(); },
  rtab: t => { S.ui.roomTab = t.dataset.v; renderRoomPanel(); },
  addmed: () => { const e = S.estancias[S.ui.room]; (e.medidas = e.medidas || []).push({ k: '', v: '' }); put('estancias', S.ui.room, e); renderRoomPanel(); },
  delmed: t => { const e = S.estancias[S.ui.room]; e.medidas.splice(+t.dataset.i, 1); put('estancias', S.ui.room, e); renderRoomPanel(); },
  duproom: () => { const e = clone(S.estancias[S.ui.room]); delete e._id; e.nombre += ' (copia)'; e.pts = e.pts.map(([x, y]) => [x + 0.5, y + 0.5]); e.fotos = []; e.ia = null; const id = e.plantaId + '-' + uid(); put('estancias', id, e); S.ui.room = id; render(); },
  delroom: () => { const id = S.ui.room; if (S.ui.confirmDel !== id) { S.ui.confirmDel = id; renderRoomPanel(); return; } S.ui.confirmDel = null; Object.entries(S.selecciones).forEach(([sid, s]) => { if ((s.estancias || []).includes(id)) { s.estancias = s.estancias.filter(x => x !== id); put('selecciones', sid, s); } }); del('estancias', id); S.ui.room = null; render(); },
  addhx: t => { const e = S.estancias[S.ui.room]; const k = byId(KB.huecos, t.dataset.v); (e.huecos = e.huecos || []).push({ id: 'h' + uid(), tipo: k.id, lado: 0, desde: 0.3, ancho: k.ancho, alto: k.alto, alf: k.alf }); put('estancias', S.ui.room, e); renderRoomPanel(); drawPlan(); },
  delhx: t => { const e = S.estancias[S.ui.room]; e.huecos.splice(+t.dataset.i, 1); put('estancias', S.ui.room, e); renderRoomPanel(); drawPlan(); },
  delfoto: t => { const e = S.estancias[S.ui.room]; const f = e.fotos.splice(+t.dataset.i, 1)[0]; put('estancias', S.ui.room, e); renderRoomPanel(); if (f && S.assets && okId(f.id)) S.assets.delete(f.id).catch(() => { }); },
  delplano: () => { const pl = S.plantas[S.ui.planta]; delete pl.plano; put('plantas', S.ui.planta, pl); render(); },
  rev: t => { const e = S.estancias[t.dataset.id]; e.revision = e.revision || {}; e.revision[t.dataset.q] = e.revision[t.dataset.q] === t.dataset.v ? '' : t.dataset.v; put('estancias', t.dataset.id, e); renderRoomPanel(); },
  revg: t => { const g = S.cfg.revGeneral = S.cfg.revGeneral || {}; g[t.dataset.q] = g[t.dataset.q] === t.dataset.v ? '' : t.dataset.v; put('cfg', 'main', S.cfg); render(); },
  matfor: t => { S.ui.matCat = t.dataset.cat; S.ui.compRooms = { cat: t.dataset.cat, ids: [S.ui.room] }; location.hash = '#materiales'; },
  matcat: t => { S.ui.matCat = t.dataset.v; render(); },
  comproom: t => { const c = S.ui.compRooms; const id = t.dataset.id; c.ids = c.ids.includes(id) ? c.ids.filter(x => x !== id) : c.ids.concat(id); render(); },
  newsel: t => { const m = matInfo(t.dataset.v); openSheet({ kind: 'sel', d: { cat: m.cat, mat: m.id, nombre: m.nombre, precioMat: Math.round((m.mat[0] + m.mat[1]) / 2 / 1.1 * 10) / 10, precioMo: Math.round((m.mo[0] + m.mo[1]) / 2 / 1.1 * 10) / 10, merma: m.merma, estancias: (S.ui.compRooms || {}).ids ? S.ui.compRooms.ids.slice() : [], cuenta: true, color: m.color || '', fase: 1, notas: '' } }); },
  opensel: t => { openSheet({ kind: 'sel', id: t.dataset.id, d: clone(S.selecciones[t.dataset.id]) }); },
  sdroom: t => { const d = S.ui.sheet.d; const id = t.dataset.id; d.estancias = (d.estancias || []).includes(id) ? d.estancias.filter(x => x !== id) : (d.estancias || []).concat(id); renderSheet(); },
  savesel: () => { const s = S.ui.sheet; const id = s.id || 's' + uid(); const d = clone(s.d); delete d._id; put('selecciones', id, d); closeSheet(); render(); },
  delsel: () => { const s = S.ui.sheet; if (!s.confirm) { s.confirm = true; renderSheet(); return; } del('selecciones', s.id); closeSheet(); render(); },
  newpart: () => openSheet({ kind: 'part', d: { cap: 'otros', codigo: '', titulo: '', ud: '', med: null, precio: null, base: 0, prioridad: 'basica', fase: 1, estado: 'previsto', ofertas: [], elegida: null, pagado: 0, estancia: '', notas: '', origen: 'manual' } }),
  openpart: t => openSheet({ kind: 'part', id: t.dataset.id, d: clone(S.partidas[t.dataset.id]) }),
  addof: () => { const d = S.ui.sheet.d; (d.ofertas = d.ofertas || []).push({ empresa: '', importe: 0, ivaIncl: true, fecha: hoy(), nota: '' }); renderSheet(); },
  delof: t => { const d = S.ui.sheet.d; const i = +t.dataset.i; d.ofertas.splice(i, 1); if (d.elegida === i) d.elegida = null; else if (d.elegida > i) d.elegida--; renderSheet(); },
  savepart: () => { const s = S.ui.sheet; const id = s.id || 'p' + uid(); put('partidas', id, normPartida(s.d)); closeSheet(); render(); },
  delpart: () => { const s = S.ui.sheet; if (!s.confirm) { s.confirm = true; renderSheet(); return; } del('partidas', s.id); closeSheet(); render(); },
  sug: () => openSheet({ kind: 'sug' }),
  addpaq: t => { const pq = byId(KB.paquetes, t.dataset.v); const c = paqCalc(pq); const mid = Math.round((c.min + c.max) / 2 / 10) * 10; newPartida(pq.calc.tipo === 'pctObra' ? { cap: pq.cap, titulo: pq.nombre, base: mid, paq: pq.id, origen: 'sugerencia', notas: c.det } : { cap: pq.cap, titulo: pq.nombre, estimado: mid, paq: pq.id, origen: 'sugerencia', notas: c.det }); renderSheet(); render(); },
  close: () => { if (S.ui.sheet && S.ui.sheet.kind === 'cal') { PV.cal = []; PV.mode = 'sel'; renderPlanBar(); drawPlan(); } closeSheet(); },
  cancelcal: () => { PV.cal = []; PV.mode = 'sel'; closeSheet(); renderPlanBar(); drawPlan(); },
  savecal: () => { const real = num(S.ui.sheet.d.real); const [a, b] = PV.cal; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const pl = S.plantas[S.ui.planta];
    if (real > 0 && L > 0 && pl.plano) { const k = real / L; pl.plano.x = a[0] - (a[0] - num(pl.plano.x)) * k; pl.plano.y = a[1] - (a[1] - num(pl.plano.y)) * k; pl.plano.w = num(pl.plano.w) * k; pl.plano.h = num(pl.plano.h) * k; put('plantas', S.ui.planta, pl); }
    PV.cal = []; PV.mode = 'sel'; closeSheet(); PV.fitKey = ''; render(); },
  m3d: t => { T3.mode = t.dataset.v; T3.reaim = true; render(); },
  p3d: t => { T3.planta = t.dataset.v; T3.reaim = true; render(); },
  cut3d: () => { T3.corte = !T3.corte; render(); },
  walk: t => walk3D(0.5 * num(t.dataset.v)),
  stopchat: () => { if (S.ui.ctl) S.ui.ctl.abort(); },
  clearchat: () => { S.ui.chat = []; render(); },
  copylist: async () => { const b = budget(); let txt = `Reforma de vivienda unifamiliar (1993) en Rivas-Vaciamadrid. Lista de partidas para presupuestar:\n`;
    b.caps.forEach(c => { const rows = c.rows.filter(r => cuenta(r.p)); const sels = b.sels.filter(x => x.cap === c.id); if (!rows.length && !sels.length) return; txt += `\n${c.nombre.toUpperCase()}\n`; rows.forEach(r => { txt += `- ${r.p.titulo}${r.p.notas ? ' (' + r.p.notas + ')' : ''}\n`; }); sels.forEach(x => { const r = selCalc(x.s); txt += `- ${x.s.nombre}: ${fmt(r.base, 1)} ${r.ud} (${r.rows.map(q => q.nombre).join(', ')})\n`; }); });
    try { await navigator.clipboard.writeText(txt); toast('Lista copiada. Pégala en un correo o WhatsApp.'); } catch (e) { toast('No se pudo copiar.'); } },
  dl: async t => { const f = t.dataset.f; const pl = S.plantas[S.ui.planta]; const name = 'plano-' + (pl.nombre || 'planta').toLowerCase().replace(/[^a-z0-9]+/gi, '-');
    try { if (f === 'svg') await S.downloads.save({ filename: name + '.svg', data: new Blob([exportSVG(S.ui.planta)], { type: 'image/svg+xml' }) });
      else if (f === 'hoja') await S.downloads.save({ filename: 'toma-de-datos-chalet.html', data: new Blob([printSheetHTML()], { type: 'text/html' }) });
      else await S.downloads.save({ filename: 'planos-chalet.dxf', data: new Blob([exportDXF(S.ui.planta, true)], { type: 'application/dxf' }) }); } catch (e) { toast('No se pudo descargar.'); } },
  dlcsv: async () => { const b = budget(); const q = v => '"' + String(v).replace(/"/g, '""') + '"'; let csv = 'Capítulo;Código;Partida;Estado;Fase;Ud;Medición;Precio sin IVA;Sin IVA;Tipo IVA;IVA;Con IVA;Factura;A pagar;Pagado;Notas\n'; const nn = v => String(Math.round(v * 100) / 100).replace('.', ',');
    b.caps.forEach(c => { c.rows.forEach(r => { const sp = r.sp; csv += [c.nombre, r.p.codigo || '', r.p.titulo, estN(r.p.estado), r.p.fase || 1, r.p.ud || '', hasMed(r.p) ? nn(num(r.p.med)) : '', hasMed(r.p) ? nn(num(r.p.precio)) : '', nn(sp.base), ivaRate(r.p) + ' %', nn(sp.ivaT), nn(sp.con), sp.factura ? 'sí' : 'no', nn(sp.v), nn(num(r.p.pagado)), r.p.notas || ''].map(q).join(';') + '\n'; }); b.sels.filter(x => x.cap === c.id).forEach(x => { const sp = x.sp; csv += [c.nombre, '', x.s.nombre, 'previsto', x.s.fase || 1, '', '', '', nn(sp.base), ivaRate(x.s) + ' %', nn(sp.ivaT), nn(sp.con), sp.factura ? 'sí' : 'material', nn(sp.v), 0, 'calculado'].map(q).join(';') + '\n'; }); });
    csv += ['', '', 'Colchón ' + num(S.cfg.colchon) + ' %', '', '', '', '', '', nn(b.colchonSin), '', '', nn(b.colchonCon), '', nn(b.colchon), '', ''].map(q).join(';') + '\n';
    csv += ['', '', 'TOTAL', '', '', '', '', '', nn(b.tot.sin), '', '', nn(b.tot.con), '', nn(b.total), '', ''].map(q).join(';') + '\n';
    try { await S.downloads.save({ filename: 'presupuesto-reforma.csv', data: new Blob(['﻿' + csv], { type: 'text/csv' }) }); } catch (e) { toast('No se pudo descargar.'); } }
};
document.addEventListener('click', ev => { const t = ev.target.closest('[data-act]'); if (!t || t.disabled) return; const f = ACT[t.dataset.act] || ACT_EXTRA[t.dataset.act]; if (!f) return; if (t.tagName !== 'INPUT') ev.preventDefault(); f(t, ev); });

/* ====== CAMBIOS EN CAMPOS ====== */
function cast(v, type, el) { if (type === 'num') return num(v); if (type === 'numnull') return v === '' ? null : num(v); if (type === 'int') return v === '' ? null : parseInt(v, 10); if (type === 'bool') return !!el.checked; return v; }
const CH = {
  f: t => { const { col, id, path, type } = t.dataset; const doc = col === 'cfg' ? S.cfg : S[col][id]; if (!doc) return; setPath(doc, path, cast(t.value, type, t)); put(col, col === 'cfg' ? 'main' : id, doc); if (col === 'estancias' && (path === 'tipo' || path === 'nombre')) { drawPlan(); } setTimeout(render, 0); },
  sd: t => { const d = S.ui.sheet && S.ui.sheet.d; if (!d) return; setPath(d, t.dataset.path, cast(t.value, t.dataset.type, t)); if (S.ui.sheet.kind === 'part' && ['med', 'precio'].includes(t.dataset.path) && hasMed(d)) d.base = r2(num(d.med) * num(d.precio)); setTimeout(renderSheet, 0); },
  sdimp: t => { const d = S.ui.sheet && S.ui.sheet.d; if (!d) return; setPartImporte(d, t.value, t.dataset.m); setTimeout(renderSheet, 0); },
  of: t => { const d = S.ui.sheet.d; const o = d.ofertas[+t.dataset.i]; o[t.dataset.p] = cast(t.value, t.dataset.t, t); setTimeout(renderSheet, 0); },
  ofsel: t => { S.ui.sheet.d.elegida = +t.dataset.i; renderSheet(); },
  guia: t => { S.cfg.guia = S.cfg.guia || {}; S.cfg.guia[t.dataset.id] = t.checked; put('cfg', 'main', S.cfg); render(); },
  rectdim: t => { const e = S.estancias[S.ui.room]; const bb = bbox([e.pts]); const v = Math.max(0.2, num(t.value)); const w = t.dataset.dim === 'w' ? v : bb.x1 - bb.x0, hh = t.dataset.dim === 'h' ? v : bb.y1 - bb.y0;
    e.pts = [[bb.x0, bb.y0], [bb.x0 + w, bb.y0], [bb.x0 + w, bb.y0 + hh], [bb.x0, bb.y0 + hh]].map(q => q.map(c => Math.round(c * 1000) / 1000)); put('estancias', S.ui.room, e); drawPlan(); setTimeout(render, 0); },
  vtx: t => { const e = S.estancias[S.ui.room]; e.pts[+t.dataset.i][+t.dataset.c] = num(t.value); put('estancias', S.ui.room, e); drawPlan(); setTimeout(render, 0); },
  medok: t => { const e = S.estancias[S.ui.room]; e.estimada = !t.checked; put('estancias', S.ui.room, e); setTimeout(render, 0); },
  med: t => { const e = S.estancias[S.ui.room]; e.medidas[+t.dataset.i][t.dataset.p] = t.value; put('estancias', S.ui.room, e); },
  hx: t => { const e = S.estancias[S.ui.room]; const x = e.huecos[+t.dataset.i]; x[t.dataset.p] = cast(t.value, t.dataset.t, t); if (t.dataset.p === 'tipo') { const k = byId(KB.huecos, t.value); if (k) { x.alto = k.alto; x.alf = k.alf; } } put('estancias', S.ui.room, e); drawPlan(); setTimeout(renderRoomPanel, 0); },
  foto: t => { const e = S.estancias[S.ui.room]; e.fotos[+t.dataset.i][t.dataset.p] = t.value; put('estancias', S.ui.room, e); },
  room3d: t => { T3.room = t.value; T3.reaim = true; render(); },
  planop: t => { const pl = S.plantas[S.ui.planta]; pl.plano.op = num(t.value); put('plantas', S.ui.planta, pl); drawPlan(); },
  fotos: async t => { const id = S.ui.room; const files = Array.from(t.files || []); if (!files.length || !S.assets) return; S.ui.busy = 'up'; renderRoomPanel();
    let ok = 0; for (const f of files) { try { const r = await uploadImg(f); const e = S.estancias[id]; (e.fotos = e.fotos || []).push({ id: r.id, et: 'antes', nota: '', fecha: hoy() }); put('estancias', id, e); ok++; } catch (e) { toast(e && e.code === 'quota_or_state' ? 'Sin espacio para más archivos.' : 'Una foto no se pudo subir.'); } }
    S.ui.busy = null; renderRoomPanel(); if (ok) toast(ok + (ok === 1 ? ' foto subida.' : ' fotos subidas.')); },
  video: async t => { const id = S.ui.room; const f = t.files && t.files[0]; if (!f || !S.assets) return; S.ui.busy = 'up'; renderRoomPanel();
    try { const frames = await videoFrames(f, 8); const e = S.estancias[id]; for (const b of frames) { const r = await S.assets.upload(b, { type: 'image/jpeg' }); (e.fotos = e.fotos || []).push({ id: r.id, et: 'antes', nota: 'Fotograma de vídeo', fecha: hoy() }); }
      if (/^video\/(mp4|webm|quicktime)$/.test(f.type) && f.size < 45 * 1024 * 1024) { const r = await S.assets.upload(f, { type: f.type }); e.fotos.push({ id: r.id, tipo: 'video', et: 'antes', nota: f.name, fecha: hoy() }); }
      put('estancias', id, e); toast('Vídeo convertido en ' + frames.length + ' fotos.'); } catch (e) { toast((e && e.message) || 'No se pudo procesar el vídeo. Pásamelo por el chat.'); }
    S.ui.busy = null; renderRoomPanel(); },
  glb: async t => { const id = S.ui.room; const f = t.files && t.files[0]; if (!f || !S.assets) return; S.ui.busy = 'up'; renderRoomPanel(); try { const aid = await uploadGLB(f); const e = S.estancias[id]; e.modelo3d = aid; put('estancias', id, e); toast('Modelo guardado. Míralo en 3D → Modelo escaneado.'); } catch (e) { toast((e && e.message) || 'No se pudo subir el modelo.'); } S.ui.busy = null; renderRoomPanel(); },
  pano: async t => { const id = S.ui.room; const f = t.files && t.files[0]; if (!f || !S.assets) return; S.ui.busy = 'up'; renderRoomPanel(); try { const j = await toJpeg(f, 4096, 0.85); const r = await S.assets.upload(j.blob, { type: 'image/jpeg' }); const e = S.estancias[id]; e.pano = r.id; put('estancias', id, e); toast('Foto 360 guardada. Mírala en 3D → Foto 360.'); } catch (e) { toast('No se pudo subir la foto 360.'); } S.ui.busy = null; renderRoomPanel(); },
  planimg: async t => { const f = t.files && t.files[0]; if (!f || !S.assets) return; toast('Subiendo plano…'); try { const r = await uploadImg(f); const pl = S.plantas[S.ui.planta]; const rs = roomsOf(S.ui.planta); const bb = rs.length ? bbox(rs.map(e => e.pts)) : { x0: 0, y0: 0, x1: 10, y1: 10 }; const w = (bb.x1 - bb.x0) || 10; pl.plano = { id: r.id, x: bb.x0, y: bb.y0, w, h: w * r.h / r.w, op: 0.55 }; put('plantas', S.ui.planta, pl); PV.fitKey = ''; render(); toast('Plano subido. Ahora usa "Calibrar plano".'); } catch (e) { toast('No se pudo subir el plano.'); } }
};
document.addEventListener('change', ev => { const t = ev.target.closest('[data-ch]'); if (t && CH[t.dataset.ch]) CH[t.dataset.ch](t, ev); });
document.addEventListener('input', ev => { const t = ev.target; if (t.dataset && t.dataset.ch === 'planop') CH.planop(t); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && S.ui.sheet) closeSheet(); });


route(); boot();
