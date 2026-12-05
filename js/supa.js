'use strict';
/* ===== Capa Supabase: sesión, documentos con sincronización en tiempo real y ficheros privados =====
   Mantiene la misma forma que usa core.js: collection(col).onSnapshot(cb) y doc('col/id').set()/delete(). */
const Supa = (() => {
  const C = window.RF_CONFIG;
  const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' }
  });
  const T = col => C.tablePrefix + col;
  const err = e => ({ code: (e && (e.code || e.error_code || e.name)) || 'error', message: (e && e.message) || String(e) });

  /* ---------- sesión ---------- */
  async function session() { const { data } = await sb.auth.getSession(); return data.session; }
  async function esMiembro() {
    const { data, error } = await sb.from(T('miembros')).select('email').limit(1);
    if (error) throw err(error);
    return data.length > 0;
  }
  async function enviarEnlace(email) {
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
    if (error) throw err(error);
  }
  async function verificarCodigo(email, token) {
    const { data, error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
    if (error) throw err(error);
    return data.session;
  }
  async function entrarConClave(email, password) {
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw err(error);
    return data.session;
  }
  async function cambiarClave(password) {
    const { data, error } = await sb.auth.updateUser({ password, data: { temporal: false } });
    if (error) throw err(error);
    return data.user;
  }
  async function salir() { await sb.auth.signOut(); }

  /* ---------- documentos ---------- */
  const cols = {};
  function emit(st) { st.cb({ docs: Array.from(st.docs.entries()).map(([id, d]) => ({ id, data: () => d })), metadata: { fromCache: false } }); }
  async function fetchAll(st) {
    const { data, error } = await sb.from(T(st.col)).select('id,data');
    if (error) throw err(error);
    st.docs = new Map(data.map(r => [r.id, r.data]));
    emit(st);
  }
  function listen(col, cb, onErr) {
    const st = cols[col] = { col, cb, onErr, docs: new Map(), stale: false };
    st.ch = sb.channel('rf-' + col)
      .on('postgres_changes', { event: '*', schema: 'public', table: T(col) }, p => {
        if (p.eventType === 'DELETE') { if (p.old && p.old.id) st.docs.delete(p.old.id); }
        else if (p.new && p.new.id) st.docs.set(p.new.id, p.new.data);
        emit(st);
      })
      .subscribe(status => {
        if (status === 'SUBSCRIBED' && st.stale) { st.stale = false; fetchAll(st).catch(() => { }); }
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') st.stale = true;
      });
    fetchAll(st).catch(e => onErr(e));
  }
  /* al volver a la app (móvil dormido, sin red…) se recarga todo para no perder cambios del otro */
  async function resync() { for (const st of Object.values(cols)) { try { await fetchAll(st); } catch (e) { } } }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') resync(); });
  window.addEventListener('online', resync);

  const db = {
    collection: col => ({ onSnapshot(cb, onErr) { listen(col, cb, onErr || (() => { })); return () => { }; } }),
    doc: path => {
      const i = path.indexOf('/'); const col = path.slice(0, i), id = path.slice(i + 1);
      return {
        async set(data) { const { error } = await sb.from(T(col)).upsert({ id, data }); if (error) throw err(error); },
        async delete() { const { error } = await sb.from(T(col)).delete().eq('id', id); if (error) throw err(error); }
      };
    }
  };

  /* ---------- ficheros (bucket privado, URLs firmadas) ---------- */
  const URLS = {}, PEND = new Set(); let tmr = null, onUrls = null;
  const VIDA = 6 * 3600;
  const vale = u => u && u.exp > Date.now();
  async function firmar() {
    const ids = Array.from(PEND); PEND.clear(); if (!ids.length) return;
    const { data, error } = await sb.storage.from(C.bucket).createSignedUrls(ids, VIDA);
    if (error || !data) return;
    const exp = Date.now() + (VIDA - 600) * 1000;
    data.forEach(d => { if (d.signedUrl && d.path) URLS[d.path] = { url: d.signedUrl, exp }; });
    if (onUrls) onUrls();
  }
  /* síncrona para las plantillas: devuelve la URL si ya está firmada; si no, la pide y avisa al llegar */
  function url(id) { const u = URLS[id]; if (vale(u)) return u.url; PEND.add(id); clearTimeout(tmr); tmr = setTimeout(firmar, 30); return null; }
  async function urlAsync(id) {
    const u = URLS[id]; if (vale(u)) return u.url;
    const { data, error } = await sb.storage.from(C.bucket).createSignedUrl(id, VIDA);
    if (error) throw err(error);
    URLS[id] = { url: data.signedUrl, exp: Date.now() + (VIDA - 600) * 1000 };
    return data.signedUrl;
  }
  const nuevoId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(16) + Math.random().toString(16).slice(2)).replace(/-/g, '');
  const assets = {
    async upload(blob, opts = {}) {
      const id = nuevoId();
      const { error } = await sb.storage.from(C.bucket).upload(id, blob, { contentType: opts.type || blob.type || 'application/octet-stream', upsert: false });
      if (error) throw err(error);
      return { id };
    },
    async delete(id) { await sb.storage.from(C.bucket).remove([id]); delete URLS[id]; }
  };

  const downloads = {
    async save({ filename, data }) {
      const u = URL.createObjectURL(data); const a = document.createElement('a');
      a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 5000);
    }
  };

  return { sb, session, esMiembro, enviarEnlace, verificarCodigo, entrarConClave, cambiarClave, salir, db, assets, downloads, url, urlAsync, onUrls: f => { onUrls = f; } };
})();

/* ===== Acceso: email y contraseña (la primera vez se cambia la contraseña provisional).
   El enlace mágico queda disponible si RF_CONFIG.enlace es true (requiere configurar URLs y correo en Supabase). ===== */
const Gate = (() => {
  const MSG = {
    invalid_credentials: 'Email o contraseña incorrectos.',
    email_not_confirmed: 'Este email aún no está confirmado. Pide a Álvaro que lo revise.',
    weak_password: 'La contraseña es demasiado débil: usa al menos 8 caracteres.',
    same_password: 'La contraseña nueva tiene que ser distinta de la provisional.',
    email_address_not_authorized: 'Supabase todavía no puede enviar correos a este email: falta configurar el envío de correos del proyecto.',
    over_email_send_rate_limit: 'Se han enviado demasiados correos en poco tiempo. Espera un rato y vuelve a probar.',
    over_request_rate_limit: 'Demasiados intentos seguidos. Espera un minuto.',
    otp_expired: 'El código ha caducado o no es correcto. Pide otro.',
    validation_failed: 'Revisa el email.'
  };
  const txt = e => MSG[e && e.code] || (e && e.message) || 'No se pudo completar.';
  const conEnlace = !!(window.RF_CONFIG && window.RF_CONFIG.enlace);
  let email = '', alCambiar = null;
  const $id = id => document.getElementById(id);

  function show(on) { $id('login').hidden = !on; }
  function msg(t, bad) { const p = $id('lmsg'); p.textContent = t || ''; p.dataset.bad = bad ? '1' : ''; }
  function paso(n) { $id('lf').hidden = n !== 1; $id('lc').hidden = n !== 2; $id('lno').hidden = n !== 3; $id('lpw').hidden = n !== 4; }

  async function comprobar() {
    try { if (await Supa.esMiembro()) return true; } catch (e) { msg(txt(e), true); return false; }
    const s = await Supa.session();
    $id('lnoe').textContent = (s && s.user && s.user.email) || '';
    paso(3); show(true); msg('');
    return false;
  }
  function limpiarUrl() { if (/access_token|error_description|type=magiclink/.test(location.hash)) history.replaceState(null, '', location.pathname + '#resumen'); }
  /* pide una contraseña nueva; resuelve cuando se ha guardado (o se cancela si es opcional) */
  function pedirClave(obligatoria) {
    return new Promise(res => {
      alCambiar = res; paso(4); show(true);
      $id('lpwt').textContent = obligatoria ? 'Elige tu contraseña' : 'Cambiar contraseña';
      $id('lpwi').textContent = obligatoria ? 'Estás entrando con una contraseña provisional. Elige la tuya (mínimo 8 caracteres).' : 'Mínimo 8 caracteres.';
      $id('lpwc').style.display = obligatoria ? 'none' : ''; msg(''); setTimeout(() => $id('lpw1').focus(), 50);
    });
  }

  function start() {
    $id('lenlace').style.display = conEnlace ? '' : 'none';
    return new Promise(async res => {
      let hecho = false, enCurso = false;
      const entrar = async ses => {
        if (hecho || enCurso || !ses) return; enCurso = true;
        try {
          if (!(await comprobar())) return;
          if (ses.user && ses.user.user_metadata && ses.user.user_metadata.temporal) await pedirClave(true);
          hecho = true; limpiarUrl(); show(false); res(ses.user);
        } finally { enCurso = false; }
      };
      Supa.sb.auth.onAuthStateChange((ev, ses) => { if (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION') setTimeout(() => entrar(ses), 0); });

      $id('lf').addEventListener('submit', async ev => {
        ev.preventDefault(); email = $id('lemail').value.trim().toLowerCase(); const pw = $id('lpass').value; if (!email || !pw) return;
        const b = $id('lentrar'); b.disabled = true; msg('Entrando…');
        try { const s = await Supa.entrarConClave(email, pw); msg(''); await entrar(s); } catch (e) { msg(txt(e), true); }
        b.disabled = false;
      });
      $id('lenlace').addEventListener('click', async () => {
        email = $id('lemail').value.trim().toLowerCase(); if (!email) { msg('Escribe tu email.', true); return; }
        msg('Enviando…');
        try { await Supa.enviarEnlace(email); paso(2); msg('Te he enviado un correo a ' + email + '. Ábrelo en este mismo móvil u ordenador y pulsa el enlace. Si trae un código, escríbelo aquí.'); }
        catch (e) { msg(txt(e), true); }
      });
      $id('lc').addEventListener('submit', async ev => {
        ev.preventDefault(); const code = $id('lcode').value.replace(/\s/g, ''); if (!code) return;
        try { const s = await Supa.verificarCodigo(email, code); await entrar(s); } catch (e) { msg(txt(e), true); }
      });
      $id('lpw').addEventListener('submit', async ev => {
        ev.preventDefault(); const a = $id('lpw1').value, c = $id('lpw2').value;
        if (a.length < 8) { msg('Usa al menos 8 caracteres.', true); return; }
        if (a !== c) { msg('Las dos contraseñas no coinciden.', true); return; }
        const b = $id('lpwok'); b.disabled = true; msg('Guardando…');
        try { await Supa.cambiarClave(a); $id('lpw').reset(); msg('Contraseña guardada.'); const f = alCambiar; alCambiar = null; if (f) f(true); }
        catch (e) { msg(txt(e), true); }
        b.disabled = false;
      });
      $id('lpwc').addEventListener('click', () => { $id('lpw').reset(); const f = alCambiar; alCambiar = null; show(false); if (f) f(false); });
      $id('lback').addEventListener('click', () => { paso(1); msg(''); });
      $id('lout').addEventListener('click', async () => { await Supa.salir(); paso(1); msg(''); });

      const s = await Supa.session();
      if (s) await entrar(s);
      if (!hecho) { if ($id('lno').hidden && $id('lpw').hidden) paso(1); show(true); limpiarUrl(); }
    });
  }

  function mostrarUsuario(user) {
    const w = document.getElementById('who'); if (!w) return;
    w.dataset.on = '1'; w.innerHTML = `${h(user.email || '')} · <a href="#" id="clave">Contraseña</a> · <a href="#" id="salir">Salir</a>`;
    document.getElementById('clave').addEventListener('click', async ev => { ev.preventDefault(); if (await pedirClave(false)) setTimeout(() => show(false), 900); });
    document.getElementById('salir').addEventListener('click', async ev => { ev.preventDefault(); await Supa.salir(); location.reload(); });
  }
  return { start, mostrarUsuario };
})();
