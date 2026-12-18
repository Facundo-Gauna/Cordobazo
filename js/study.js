// Funciones de estudio sin interfaz: repaso espaciado de tarjetas, registro de horas y combinación de respaldos.
// No tocan la página ni el almacenamiento, así que se pueden probar solas.
window.Study = (() => {
  const DAY = 864e5;
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const today = () => ymd(new Date());
  const addDays = (s, n) => { const d = parse(s) || new Date(); d.setDate(d.getDate() + n); return ymd(d); };
  const between = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
  const isDay = s => typeof s === 'string' && !!parse(s);

  // ---------- tarjetas ----------
  // Cada tarjeta: s (estación), q (pregunta), a (respuesta), c (creada), d (próximo repaso, AAAA-MM-DD),
  // i (días hasta el próximo repaso), e (facilidad, como en SM-2), n (repasos), l (veces que se olvidó), r (último repaso).
  const FIRM = 21; // desde 21 días de intervalo, la tarjeta cuenta como firme
  const newId = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const newCard = (s, q, a) => ({ s, q: String(q).trim().slice(0, 600), a: String(a).trim().slice(0, 1500), c: Date.now(), d: today(), i: 0, e: 2.5, n: 0, l: 0, r: 0 });

  // nota: 0 otra vez, 1 difícil, 2 bien, 3 fácil. Devuelve el intervalo nuevo, la facilidad y los olvidos.
  function next(c, g) {
    let i = c.i || 0, e = c.e || 2.5, l = c.l || 0;
    if (g === 0) { if (c.n) { l++; e = Math.max(1.3, e - 0.2); } i = 0; }
    else if (i === 0) i = c.n ? [0, 1, 1, 3][g] : [0, 1, 2, 4][g]; // tarjeta nueva o recién olvidada
    else if (g === 1) { e = Math.max(1.3, e - 0.15); i = Math.max(1, Math.round(i * 1.2)); }
    else if (g === 2) i = Math.max(i + 1, Math.round(i * e));
    else { e = Math.min(3.5, e + 0.15); i = Math.max(i + 2, Math.round(i * e * 1.3)); }
    return { i: Math.min(i, 365), e: Math.round(e * 100) / 100, l };
  }
  function grade(c, g, day) {
    const r = next(c, g), d = day || today();
    return Object.assign({}, c, r, { n: (c.n || 0) + 1, d: addDays(d, r.i), r: Date.now() });
  }
  const label = i => i === 0 ? 'hoy' : i === 1 ? '1 día' : i < 30 ? i + ' días' : i < 60 ? '1 mes' : Math.round(i / 30) + ' meses';
  const isDue = (c, day) => c.d <= (day || today());
  const firm = c => (c.i || 0) >= FIRM;

  // valida una tarjeta que viene del almacenamiento o de un respaldo
  function clean(c, okStation) {
    if (!c || typeof c !== 'object' || typeof c.q !== 'string' || typeof c.a !== 'string' || !okStation(c.s)) return null;
    const q = c.q.trim().slice(0, 600), a = c.a.trim().slice(0, 1500);
    if (!q || !a) return null;
    const num = (v, lo, hi, def) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def);
    return { s: c.s, q, a, c: num(c.c, 0, 9e15, Date.now()), d: isDay(c.d) ? c.d : today(), i: Math.round(num(c.i, 0, 365, 0)), e: num(c.e, 1.3, 3.5, 2.5), n: Math.round(num(c.n, 0, 1e5, 0)), l: Math.round(num(c.l, 0, 1e5, 0)), r: num(c.r, 0, 9e15, 0) };
  }

  // lee las tarjetas que arma la IA: "P: …" y "R: …", una línea en blanco entre tarjetas
  function parseCards(text) {
    const out = []; let cur = null, field = null;
    const push = () => { if (cur && cur.q.trim() && cur.a.trim()) out.push({ q: cur.q.trim().slice(0, 600), a: cur.a.trim().slice(0, 1500) }); cur = null; field = null; };
    for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
      const ln = raw.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').replace(/\*\*/g, '').trim();
      let m;
      if ((m = /^(?:P|Pregunta|Q)\s*\d*\s*[:：]\s*(.*)$/i.exec(ln))) { push(); cur = { q: m[1], a: '' }; field = 'q'; continue; }
      if ((m = /^(?:R|Respuesta|A)\s*\d*\s*[:：]\s*(.*)$/i.exec(ln)) && cur) { cur.a = m[1]; field = 'a'; continue; }
      if (!ln) { if (field === 'a' && cur.a) push(); continue; }
      if (cur && field) cur[field] += (cur[field] ? '\n' : '') + ln;
    }
    push();
    return out.slice(0, 15);
  }

  // ---------- horas de estudio ----------
  // log: { 'AAAA-MM-DD': { idDeEstacion: minutos } }
  const dayTotal = (log, d) => Object.values(log[d] || {}).reduce((a, b) => a + b, 0);
  const totalFor = (log, s) => Object.values(log).reduce((a, d) => a + (d[s] || 0), 0);
  const allMinutes = log => Object.keys(log).reduce((a, d) => a + dayTotal(log, d), 0);
  const monday = s => { const d = parse(s); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return ymd(d); };
  function weeks(log, count, day) {
    const end = monday(day || today()), out = [];
    for (let k = count - 1; k >= 0; k--) {
      const start = addDays(end, -7 * k); let m = 0;
      for (let j = 0; j < 7; j++) m += dayTotal(log, addDays(start, j));
      out.push({ start, min: m });
    }
    return out;
  }
  function streak(log, day) {
    const t = day || today();
    let d = dayTotal(log, t) > 0 ? t : addDays(t, -1), cur = 0;
    while (dayTotal(log, d) > 0) { cur++; d = addDays(d, -1); }
    const days = Object.keys(log).filter(k => dayTotal(log, k) > 0).sort();
    let best = 0, run = 0, prev = null;
    for (const k of days) { run = prev && between(prev, k) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = k; }
    return { cur, best: Math.max(best, cur) };
  }

  // ---------- combinar dos respaldos (para usar el mapa en más de un dispositivo) ----------
  // a es lo de este navegador y b lo que llega. Las preferencias (fecha, ritmo, tema) quedan como en a.
  function merge(a, b) {
    const S = JSON.parse(JSON.stringify(a)), notes = { both: 0 };
    Object.assign(S.done, b.done); Object.assign(S.res, b.res);
    for (const [k, v] of Object.entries(b.notes || {})) {
      const mine = S.notes[k];
      if (!mine || mine.includes(v)) { if (!mine) S.notes[k] = v; continue; }
      if (v.includes(mine)) { S.notes[k] = v; continue; }
      S.notes[k] = (mine.replace(/\s+$/, '') + '\n\n— Del otro dispositivo:\n' + v).slice(0, 50000); notes.both++;
    }
    for (const [k, list] of Object.entries(b.chats || {})) {
      const seen = new Set(), all = [];
      for (const m of (S.chats[k] || []).concat(list)) { const key = m.r + '|' + (m.at || '') + '|' + m.t; if (!seen.has(key)) { seen.add(key); all.push(m); } }
      all.sort((x, y) => (x.at || 0) - (y.at || 0));
      S.chats[k] = all.slice(-60);
    }
    for (const [id, c] of Object.entries(b.cards || {})) {
      const mine = S.cards[id];
      if (!mine || (c.r || 0) > (mine.r || 0)) S.cards[id] = c;
    }
    for (const [k, v] of Object.entries(b.conf || {})) if (!S.conf[k]) S.conf[k] = v;
    for (const [d, per] of Object.entries(b.log || {})) {
      const mine = S.log[d] || (S.log[d] = {});
      for (const [s, m] of Object.entries(per)) mine[s] = Math.max(mine[s] || 0, m); // el mismo registro en los dos no se suma dos veces
    }
    return { S, notes };
  }

  return { ymd, parse, today, addDays, between, isDay, FIRM, newId, newCard, next, grade, label, isDue, firm, clean, parseCards, dayTotal, totalFor, allMinutes, weeks, streak, monday, merge };
})();
