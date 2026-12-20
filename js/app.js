/* DISM · Parcial 2 — lógica de la aplicación (sin dependencias) */
(function () {
  "use strict";

  // ——— Datos fijos ———
  const Q = B.preguntas;
  const byId = Object.create(null);
  Q.forEach(q => (byId[q.id] = q));

  // Ordenados por peso en el examen de enero de 2026 (ex = preguntas de las 27)
  const TEMAS = [
    { k: "CUDA", n: "CUDA", d: "Sesiones 1 a 3 · GPU, hilos y bloques, warps, memorias y problemas", ex: 12 },
    { k: "PRO", n: "Procesadores", d: "Tema 3 · SoC, x86 y Arm, Cortex, DynamIQ, RISC-V y GPU", ex: 6 },
    { k: "IOT", n: "IoT y servicios", d: "Tema 4 · Big Data, MOM, MQTT, SOAP y REST, ESB, microservicios", ex: 4 },
    { k: "PAR", n: "Arquitecturas paralelas", d: "Tema 5 · Rendimiento, Amdahl, segmentación, ILP, Flynn y MIMD", ex: 3 },
    { k: "SOM", n: "Android e iOS", d: "Tema 3 · Capas, ART y Dalvik, frameworks", ex: 1 },
    { k: "TEL", n: "Telefonía móvil", d: "Tema 3 · GSM, GPRS, UMTS, LTE, 5G y 6G", ex: 0 },
    { k: "REP", n: "Repaso del 1.er parcial", d: "Aplicaciones multimedia y multiplataforma", ex: 1 }
  ];
  const TN = Object.fromEntries(TEMAS.map(t => [t.k, t]));
  const EX_TOTAL = TEMAS.reduce((a, t) => a + t.ex, 0);
  const SRC = { E26: "Examen enero 2026", DP: "Examen anterior", D: "Diapositivas", EJ: "Cálculo", PR: "Problemas CUDA", ANT: "Temario antiguo", ADP: "Reconstruida", GEN: "Generada" };
  // Reparto de un simulacro: según el examen de 2026, con algo de Telefonía porque es temario nuevo
  const PESOS = { CUDA: 12, PRO: 8, PAR: 8, IOT: 6, TEL: 5, SOM: 3, REP: 1 };
  const TIPS = {
    CUDA: "Casi la mitad del examen. Teoría de las tres sesiones y cálculos: hilos totales y ociosos, copias en memoria compartida, Amdahl con GPU.",
    PRO: "SoC (ventajas y qué integra), perfiles Cortex, DynamIQ (8 núcleos), RISC-V y GPU frente a CPU.",
    IOT: "MOM (asíncrono, desacoplado, persistente), SOAP frente a REST y tipos de datos de Big Data.",
    PAR: "VLIW, los 3 riesgos de la segmentación y el clúster (débilmente acoplado). Los exámenes antiguos cargan mucho este tema.",
    SOM: "ART frente a Dalvik (AOT y JIT) y las capas de cada sistema.",
    TEL: "No cayó en 2026, pero entra este curso: equivalencias entre generaciones, bases de datos GSM y 5G.",
    REP: "Cayó la localidad de las aplicaciones multimedia: alta espacial y baja temporal."
  };
  const NEG = /\b(NO|FALSA|FALSO|INCORRECTA|INCORRECTO|EVITAR)\b/;

  const has = (q, s) => q.src.includes(s);
  const isGen = q => has(q, "GEN");
  const isCalc = q => has(q, "EJ") || has(q, "PR") || isGen(q);
  const isExam = q => has(q, "E26") || has(q, "DP");
  const isTheory = q => has(q, "D") && !isCalc(q);
  const isOld = q => has(q, "ANT");
  const isHard = q => q.d >= 3 || NEG.test(q.q) || has(q, "ADP") || has(q, "E26") || q.meta.length > 0;
  const subsOf = k => [...new Set(Q.filter(q => q.t === k).map(q => q.sub).filter(Boolean))];
  const E26 = Q.filter(q => q.ex).sort((a, b) => a.ex - b.ex);

  // ——— Almacenamiento (solo en este navegador) ———
  const KEY = "dism-test-v1";
  const DEF = () => ({ q: {}, gen: {}, hist: [], mar: null, set: { pen: "0.3333", theme: null, fecha: "", sim: { n: 27, t: "60", src: "mix", dif: "normal" }, calc: { n: 15, kinds: null } } });
  let S = load();
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!raw) return DEF();
      const d = DEF();
      return Object.assign(d, raw, { set: Object.assign(d.set, raw.set || {}), gen: raw.gen || {} });
    } catch (e) { return DEF(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento */ } }
  function rec(id, ok) {
    const q = byId[id];
    if (q && isGen(q)) {
      const g = S.gen[q.gen] || (S.gen[q.gen] = { n: 0, c: 0 });
      g.n++; if (ok) g.c++;
      return;
    }
    const r = S.q[id] || (S.q[id] = { n: 0, c: 0, s: 0, l: -1 });
    r.n++; if (ok) { r.c++; r.s++; } else r.s = 0;
    r.l = ok ? 1 : 0;
  }
  const st = id => S.q[id];
  const status = id => { const r = st(id); return !r ? "" : r.l === 1 ? "ok" : "ko"; };
  const pending = id => { const r = st(id); return r && r.c < r.n && r.s < 2; };

  // ——— Utilidades ———
  const $ = s => document.querySelector(s);
  const main = $("#main");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const fmt1 = n => (Math.round(n * 100) / 100).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const L4 = ["A", "B", "C", "D"];
  const EXAMEN = "2027-01-19";
  const examDate = () => { const f = S.set.fecha || EXAMEN; const [y, m, d] = f.split("-").map(Number); return new Date(y, m - 1, d); };
  const daysLeft = () => { const e = examDate(); const t = new Date(); t.setHours(0, 0, 0, 0); return Math.max(0, Math.round((e - t) / 86400000)); };
  const fechaTxt = () => examDate().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
  const fmtTxt = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  const TAGC = { E26: "ex", DP: "dp", EJ: "real", PR: "real", GEN: "real", ANT: "hard", ADP: "sub" };
  const srcTags = q => q.src.map(s => `<span class="tag ${TAGC[s] || ""}">${esc(SRC[s] || s)}</span>`).join("");
  const subTag = q => (q.sub ? `<span class="tag sub">${esc(q.sub)}</span>` : "");

  // ——— Tema claro / oscuro ———
  function applyTheme() {
    const t = S.set.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = t;
  }
  $("#theme").addEventListener("click", () => {
    S.set.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    save(); applyTheme();
  });
  applyTheme();

  // ——— Diálogo ———
  const dlg = $("#dlg");
  function ask(title, body, okText, onOk, cancelText = "Seguir") {
    dlg.innerHTML = `<h2>${esc(title)}</h2><p class="muted">${body}</p><div class="row"><button class="btn ghost" data-x>${esc(cancelText)}</button><button class="btn" data-ok>${esc(okText)}</button></div>`;
    dlg.querySelector("[data-x]").onclick = () => dlg.close();
    dlg.querySelector("[data-ok]").onclick = () => { dlg.close(); onOk(); };
    dlg.showModal();
    dlg.querySelector("[data-ok]").focus();
  }

  // ——— Sesión de preguntas ———
  let sess = null;
  let tick = null;

  function makeItems(ids) {
    return ids.filter(id => byId[id]).map(id => {
      const q = byId[id];
      // Se barajan todas salvo las «meta» (Ninguna, Todas…), que van al final, y las que dependen del orden (fix)
      const idx = q.o.map((_, i) => i);
      const order = q.fix ? idx : shuffle(idx.filter(i => !q.meta.includes(i))).concat(q.meta);
      return { id, order, ans: null, flag: false, done: false };
    });
  }
  function startSession(o) {
    stopTimer();
    (o.gen || []).forEach(q => (byId[q.id] = q));
    const ids = (o.ids || []).concat((o.gen || []).map(q => q.id));
    sess = Object.assign({ i: 0, start: Date.now(), limit: 0, finished: false, pen: Number(S.set.pen) }, o);
    sess.items = makeItems(o.keepOrder ? ids : (o.gen && o.gen.length ? shuffle(ids) : ids));
    if (!sess.items.length) { location.hash = "#/"; return; }
    if (sess.limit) startTimer();
    if (location.hash === "#/test") renderQuiz(); else location.hash = "#/test";
  }
  function startTimer() {
    tick = setInterval(() => {
      if (!sess || sess.finished) return stopTimer();
      const left = sess.limit - (Date.now() - sess.start) / 1000;
      const el = $("#timer");
      if (el) { el.textContent = mmss(left); el.classList.toggle("low", left < 120); }
      if (left <= 0) { stopTimer(); finish(true); }
    }, 500);
  }
  function stopTimer() { if (tick) clearInterval(tick); tick = null; }

  // ——— Selección de preguntas ———
  function poolFor(src, dif) {
    let p = Q;
    if (src === "examen") p = Q.filter(isExam);
    else if (src === "teoria") p = Q.filter(q => !isCalc(q));
    if (dif === "dificil") p = p.filter(q => q.d >= 2 || isHard(q));
    return p;
  }
  function pickWeighted(pool, n) {
    const want = {};
    let acc = 0;
    const ks = TEMAS.map(t => t.k).filter(k => pool.some(q => q.t === k));
    const tot = ks.reduce((a, k) => a + PESOS[k], 0) || 1;
    TEMAS.forEach(t => { want[t.k] = ks.includes(t.k) ? Math.floor((PESOS[t.k] * n) / tot) : 0; acc += want[t.k]; });
    const order = ks.slice().sort((a, b) => PESOS[b] - PESOS[a]);
    for (let i = 0; acc < n && order.length; i = (i + 1) % order.length) { want[order[i]]++; acc++; }
    let out = [];
    TEMAS.forEach(t => {
      // prioriza lo menos visto y lo fallado, con azar
      const cand = shuffle(pool.filter(q => q.t === t.k)).sort((a, b) => score(a) - score(b));
      out = out.concat(cand.slice(0, want[t.k]).map(q => q.id));
    });
    if (out.length < n) {
      const rest = shuffle(pool.filter(q => !out.includes(q.id))).slice(0, n - out.length).map(q => q.id);
      out = out.concat(rest);
    }
    return shuffle(out);
  }
  function score(q) {
    const r = st(q.id);
    if (!r) return Math.random();
    return r.n + (r.l === 0 ? -1.5 : 0) + Math.random();
  }
  // Simulacro: banco ponderado y, si toca, un 20 % de cálculos generados al momento
  function buildSim() {
    const c = S.set.sim;
    const g = c.src === "mix" ? Math.round(c.n * 0.2) : 0;
    const ids = pickWeighted(poolFor(c.src, c.dif), c.n - g);
    const gen = g ? GEN.mix(g, ["CUDA", "CUDA", "PAR", "IOT"]) : [];
    if (c.dif === "dificil") gen.forEach((q, i) => { if (q.d < 2) gen[i] = GEN.make(q.gen); });
    return { ids, gen };
  }

  // ——— Router ———
  const routes = {
    "": renderHome, simulacro: renderSimCfg, practica: renderPracCfg, temas: renderTemas, enero2026: renderE26, calculos: renderCalc,
    maraton: renderMaraton, falladas: renderFalladas, stats: renderStats, chuleta: renderChuleta, test: renderQuiz, resultado: renderResult
  };
  function route() {
    const r = (location.hash.replace(/^#\/?/, "").split("?")[0]) || "";
    if (r !== "test") stopTimer();
    if (r === "test" && sess && !sess.finished && sess.limit && !tick) startTimer();
    document.querySelectorAll(".nav a").forEach(a => { if (a.dataset.r === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    (routes[r] || renderHome)();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  // ——— Inicio ———
  function temaStats(k) {
    const qs = Q.filter(q => q.t === k);
    let seen = 0, n = 0, c = 0, mast = 0;
    qs.forEach(q => { const r = st(q.id); if (r) { seen++; n += r.n; c += r.c; if (r.s >= 2) mast++; } });
    return { total: qs.length, seen, acc: pct(c, n), n, c, mast, qs };
  }
  function dotsHTML(qs) {
    return `<div class="dots" aria-hidden="true">${qs.map(q => { const s = status(q.id); return `<i class="dot ${s === "ok" ? (st(q.id).s >= 2 ? "ok" : "s") : s === "ko" ? "ko" : ""}"></i>`; }).join("")}</div>`;
  }
  const prio = n => (n >= 10 ? ["Imprescindible", "p1"] : n >= 4 ? ["Muy alta", "p2"] : n >= 2 ? ["Alta", "p3"] : n === 1 ? ["Media", "p4"] : ["Nuevo este curso", "p5"]);
  function impHTML() {
    return `<div class="imp">${TEMAS.map(t => {
      const [lab, cls] = prio(t.ex);
      return `<div class="imp-row"><div class="imp-name"><b>${esc(t.n)}</b><span class="pill ${cls}">${lab}</span></div>
        <div class="imp-bar" aria-hidden="true"><i style="width:${Math.max(t.ex ? 4 : 0, Math.round((100 * t.ex) / 12))}%"></i></div>
        <div class="imp-n"><b>${t.ex}</b> de ${EX_TOTAL}</div><p class="imp-tip">${esc(TIPS[t.k])}</p></div>`;
    }).join("")}</div>`;
  }
  function bestOf(kind) {
    const h = S.hist.filter(x => x.k === kind);
    return h.length ? Math.max(...h.map(x => (x.pen > 0 ? x.nota : x.sin))) : null;
  }
  function renderHome() {
    const seen = Object.keys(S.q).filter(id => byId[id]).length;
    let n = 0, c = 0; Object.keys(S.q).forEach(id => { if (byId[id]) { n += S.q[id].n; c += S.q[id].c; } });
    const calc = Q.filter(isCalc).length;
    const pend = Q.filter(q => pending(q.id)).length;
    const d = daysLeft();
    const g = Object.values(S.gen).reduce((a, x) => ({ n: a.n + x.n, c: a.c + x.c }), { n: 0, c: 0 });
    const best = bestOf("enero2026");
    main.innerHTML = `
      <section class="hero">
        <div>
          <p class="kicker">DISM · Parcial 2 · Ingeniería Multimedia</p>
          <h1>Entrena el test hasta que el examen te parezca fácil</h1>
          <p class="lead">${Q.length} preguntas de telefonía, procesadores, Android e iOS, IoT, arquitecturas paralelas y CUDA: las 27 del examen de enero de 2026, ${Q.filter(q => has(q, "DP")).length} de exámenes anteriores y el resto sacadas de las diapositivas de este curso. Además, cálculos generados al momento para que nunca repitas enunciado.</p>
          <div class="row">
            <a class="btn big" href="#/simulacro">Hacer un simulacro</a>
            <a class="btn big ghost" href="#/enero2026">Examen de enero 2026</a>
          </div>
        </div>
        <button class="count count-set" id="setdate" type="button" aria-label="Cambiar la fecha del examen"><span class="n">${d}</span><span class="l">${d === 1 ? "día" : "días"} para el examen<br>del ${esc(fechaTxt())}</span></button>
      </section>
      <div class="facts">
        <span><b>${Q.length}</b>preguntas en el banco</span>
        <span><b>${calc}</b>de cálculo y problemas</span>
        <span><b>${GEN.TYPES.length}</b>tipos de cálculo generado</span>
        <span><b>${seen}</b>ya respondidas</span>
        <span><b>${n ? pct(c, n) + " %" : "—"}</b>de acierto global</span>
        <span><b>${pend}</b>falladas por repasar</span>
        <span><b>${g.n ? pct(g.c, g.n) + " %" : "—"}</b>en cálculos generados</span>
      </div>
      <a class="prob-strip" href="#/enero2026">
        <span class="ps-k">Ene 2026</span>
        <span class="ps-t"><b>El examen real del año pasado</b><span>Las 27 preguntas del Parcial 2 de enero de 2026 en su orden, como un examen: sin corrección hasta entregar. ${best === null ? "Hazlo cuando hayas repasado CUDA." : "Tu mejor nota: " + fmt1(best) + "."}</span></span>
        <span class="ps-go">Hacerlo</span>
      </a>
      <div class="sec-h"><h2>Qué pesa más en el examen</h2><span class="muted small">Reparto de las 27 preguntas de enero de 2026 por tema. El simulacro sigue este reparto.</span></div>
      ${impHTML()}
      <div class="sec-h"><h2>Modos de estudio</h2></div>
      <div class="modes">
        <a class="mode" href="#/simulacro"><h3>Simulacro de examen</h3><p>Reparto como el de 2026, con tiempo y penalización. No ves si aciertas hasta entregar.</p><span class="go">Empezar</span></a>
        <a class="mode" href="#/practica"><h3>Práctica</h3><p>Corrección y explicación en cuanto respondes. Eliges temas, fuente y dificultad.</p><span class="go">Configurar</span></a>
        <a class="mode" href="#/calculos"><h3>Cálculos generados</h3><p>${GEN.TYPES.length} tipos (Amdahl, hilos ociosos, ocupación, índices, MQTT, ESB…) con números nuevos cada vez.</p><span class="go">Generar</span></a>
        <a class="mode" href="#/maraton"><h3>Todas las preguntas</h3><p>Las ${Q.length} del banco, barajadas y con corrección. Se guarda por dónde vas.</p><span class="go">${S.mar && S.mar.i < S.mar.order.length ? "Continuar" : "Empezar"}</span></a>
        <a class="mode" href="#/temas"><h3>Por temas y apartados</h3><p>Un tema entero o solo un apartado (warps, MQTT, DynamIQ, VLIW…), en práctica o en examen.</p><span class="go">Elegir tema</span></a>
        <a class="mode" href="#/falladas"><h3>Repaso de falladas</h3><p>Cada fallo vuelve hasta que lo aciertes dos veces seguidas.</p><span class="go">${pend ? pend + " pendientes" : "Sin pendientes"}</span></a>
      </div>
      <div class="sec-h"><h2>Tu hoja de respuestas por tema</h2>
        <div class="legend"><span><i class="dot"></i>sin responder</span><span><i class="dot s"></i>acertada una vez</span><span><i class="dot ok"></i>dominada (2 seguidas)</span><span><i class="dot ko"></i>fallada la última vez</span></div>
      </div>
      <div class="sheetmap">
        ${TEMAS.map(t => { const s = temaStats(t.k); return `<a class="sm-row" href="#/temas" data-t="${t.k}"><span class="sm-name"><b>${esc(t.n)}</b><span>${esc(t.d)}</span></span>${dotsHTML(s.qs)}<span class="sm-pct">${s.n ? s.acc + " %" : "—"}</span></a>`; }).join("")}
      </div>
      <div class="row trap-row"><button class="btn ghost" type="button" data-trampa>Modo trampa: preguntas en negativo, «ninguna de las anteriores» y las más difíciles</button></div>`;
    main.querySelector("[data-trampa]").addEventListener("click", e => { e.preventDefault(); startTrampa(); });
    main.querySelectorAll(".sm-row").forEach(a => a.addEventListener("click", e => { e.preventDefault(); temaAction(a.dataset.t); }));
    $("#setdate").onclick = askDate;
  }
  function askDate() {
    dlg.innerHTML = `<h2>Fecha del Parcial 2</h2><p class="muted">Se guarda solo en este navegador y sirve para la cuenta atrás.</p>
      <form id="fd" method="dialog"><label class="fld" for="fecha">Día del examen</label><input id="fecha" type="date" value="${esc(S.set.fecha || EXAMEN)}" min="2026-12-01" max="2027-07-31">
      <div class="row"><button class="btn ghost" type="button" data-x>Cancelar</button>${S.set.fecha ? `<button class="btn quiet" type="button" data-del>Volver al 19 de enero</button>` : ""}<button class="btn" type="submit">Guardar</button></div></form>`;
    dlg.querySelector("[data-x]").onclick = () => dlg.close();
    const del = dlg.querySelector("[data-del]"); if (del) del.onclick = () => { S.set.fecha = ""; save(); dlg.close(); renderHome(); };
    dlg.querySelector("#fd").onsubmit = e => { e.preventDefault(); const v = dlg.querySelector("#fecha").value; if (v) { S.set.fecha = v; save(); } dlg.close(); renderHome(); };
    dlg.showModal();
    dlg.querySelector("#fecha").focus();
  }
  function startTrampa() {
    const ids = shuffle(Q.filter(q => isHard(q) && !q.ex)).slice(0, 25).map(q => q.id);
    const gen = GEN.mix(5, ["CUDA", "PAR"]).map(q => (q.d >= 2 ? q : GEN.make(q.gen)));
    startSession({ ids, gen, mode: "practice", kind: "trampa", title: "Modo trampa" });
  }

  // ——— Examen de enero de 2026 ———
  function renderE26() {
    const by = {}; E26.forEach(q => (by[q.t] = (by[q.t] || 0) + 1));
    const tries = S.hist.filter(h => h.k === "enero2026");
    main.innerHTML = `
      <div class="page-h"><h1>Examen de enero de 2026</h1>
      <p>Las 27 preguntas del Parcial 2 del curso pasado, en el orden en que salieron. Es la mejor pista de cómo será el tuyo: hazlo en modo examen cuando hayas repasado y repítelo hasta sacar un 10 sin dudar.</p></div>
      <div class="e26">
        <div class="panel">
          <h2 class="h-s">Cómo se repartió</h2>
          <div class="bars">${TEMAS.filter(t => by[t.k]).map(t => `<div class="bar-row"><span>${esc(t.n)}</span><span class="bar"><i class="a" style="width:${pct(by[t.k], 27)}%"></i></span><span class="v">${by[t.k]} · ${pct(by[t.k], 27)} %</span></div>`).join("")}</div>
          <p class="hint">CUDA se llevó 12 de las 27 (44 %) y Telefonía no apareció. Hay 3 preguntas cuyas opciones se han reconstruido porque la imagen no se leía bien: lo explica cada una al corregir.</p>
        </div>
        <form class="panel cfg" id="f">
          <fieldset><legend>Tiempo</legend><div class="chips">
            ${[["0", "Sin límite"], ["60", "1 min por pregunta (27 min)"], ["40", "40 s por pregunta (18 min)"]].map(([v, l], i) => `<label class="chip"><input type="radio" name="t" value="${v}" ${i === 1 ? "checked" : ""}><span>${l}</span></label>`).join("")}
          </div></fieldset>
          <fieldset><legend>Penalización por fallo</legend><div class="chips">
            ${[["0", "Sin penalización"], ["0.3333", "−1/3 por fallo"], ["0.25", "−1/4 por fallo"]].map(([v, l]) => `<label class="chip"><input type="radio" name="p" value="${v}" ${S.set.pen === v ? "checked" : ""}><span>${l}</span></label>`).join("")}
          </div></fieldset>
          <div class="row"><button class="btn big" type="submit">Hacer el examen</button><button class="btn big ghost" type="button" id="prac">Repasarlo con corrección</button></div>
          ${tries.length ? `<p class="muted small">Intentos: ${tries.length} · mejor nota ${fmt1(bestOf("enero2026"))} · último ${fmt1(tries[0].pen > 0 ? tries[0].nota : tries[0].sin)}</p>` : ""}
        </form>
      </div>`;
    $("#f").addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(e.target);
      S.set.pen = f.get("p"); save();
      startSession({ ids: E26.map(q => q.id), keepOrder: true, mode: "exam", kind: "enero2026", title: "Examen de enero de 2026", limit: Number(f.get("t")) * E26.length });
    });
    $("#prac").onclick = () => startSession({ ids: E26.map(q => q.id), keepOrder: true, mode: "practice", kind: "enero2026p", title: "Enero 2026 con corrección" });
  }

  // ——— Simulacro ———
  function renderSimCfg() {
    const c = S.set.sim;
    main.innerHTML = `
      <div class="page-h"><h1>Simulacro de examen</h1>
      <p>Preguntas de todos los temas con el peso del examen de 2026 (CUDA la que más). No verás si aciertas hasta entregar. Puedes dejar preguntas en blanco y marcar las dudosas.</p></div>
      <form class="panel cfg" id="f">
        <fieldset><legend>Número de preguntas</legend><div class="chips">
          ${[20, 27, 40, 60].map(n => `<label class="chip"><input type="radio" name="n" value="${n}" ${c.n == n || (![20, 27, 40, 60].includes(Number(c.n)) && n === 27) ? "checked" : ""}><span>${n}${n === 27 ? " (como en 2026)" : ""}</span></label>`).join("")}
        </div></fieldset>
        <fieldset><legend>Tiempo</legend><div class="chips">
          ${[["0", "Sin límite"], ["60", "1 min por pregunta"], ["45", "45 s por pregunta (presión)"]].map(([v, l]) => `<label class="chip"><input type="radio" name="t" value="${v}" ${c.t === v ? "checked" : ""}><span>${l}</span></label>`).join("")}
        </div><p class="hint">Al acabar el tiempo se entrega solo.</p></fieldset>
        <fieldset><legend>Penalización por fallo</legend><div class="chips">
          ${[["0", "Sin penalización"], ["0.3333", "−1/3 por fallo"], ["0.25", "−1/4 por fallo"]].map(([v, l]) => `<label class="chip"><input type="radio" name="p" value="${v}" ${S.set.pen === v ? "checked" : ""}><span>${l}</span></label>`).join("")}
        </div><p class="hint">Practica con −1/3 para no contestar a ciegas; en el resultado verás también la nota sin penalizar.</p></fieldset>
        <fieldset><legend>Preguntas</legend><div class="chips">
          ${[["mix", "Banco + 20 % de cálculos generados"], ["teoria", "Solo teoría"], ["examen", "Solo de exámenes reales"]].map(([v, l]) => `<label class="chip"><input type="radio" name="s" value="${v}" ${c.src === v ? "checked" : ""}><span>${l}</span></label>`).join("")}
        </div></fieldset>
        <fieldset><legend>Dificultad</legend><div class="chips">
          ${[["normal", "Como el examen"], ["dificil", "Más difícil que el examen"]].map(([v, l]) => `<label class="chip"><input type="radio" name="d" value="${v}" ${c.dif === v ? "checked" : ""}><span>${l}</span></label>`).join("")}
        </div><p class="hint">«Más difícil» quita las preguntas más fáciles y prioriza las de nivel alto, en negativo y con «ninguna de las anteriores».</p></fieldset>
        <div class="row"><button class="btn big" type="submit">Empezar el simulacro</button></div>
      </form>`;
    $("#f").addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(e.target);
      S.set.sim = { n: Number(f.get("n")), t: f.get("t"), src: f.get("s"), dif: f.get("d") };
      S.set.pen = f.get("p");
      save();
      const { ids, gen } = buildSim();
      startSession({ ids, gen, mode: "exam", kind: "simulacro", title: "Simulacro", limit: Number(S.set.sim.t) * (ids.length + gen.length) });
    });
  }

  // ——— Práctica ———
  function renderPracCfg() {
    main.innerHTML = `
      <div class="page-h"><h1>Práctica con corrección</h1>
      <p>Respondes y ves al momento si es correcta y por qué. Sirve para aprender; para medirte, usa el simulacro.</p></div>
      <form class="panel cfg" id="f">
        <fieldset><legend>Temas</legend><div class="chips">
          ${TEMAS.map(t => `<label class="chip"><input type="checkbox" name="t" value="${t.k}" checked><span>${esc(t.n)}</span></label>`).join("")}
        </div><p class="hint"><button class="btn quiet" type="button" id="all">Marcar todos</button> <button class="btn quiet" type="button" id="none">Quitar todos</button></p></fieldset>
        <fieldset><legend>Origen de la pregunta</legend><div class="chips">
          <label class="chip"><input type="checkbox" name="s" value="e26" checked><span>Examen de enero 2026 (${Q.filter(q => has(q, "E26")).length})</span></label>
          <label class="chip"><input type="checkbox" name="s" value="dp" checked><span>Exámenes anteriores (${Q.filter(q => has(q, "DP")).length})</span></label>
          <label class="chip"><input type="checkbox" name="s" value="d" checked><span>Teoría de las diapositivas (${Q.filter(isTheory).length})</span></label>
          <label class="chip"><input type="checkbox" name="s" value="ej" checked><span>Cálculos y problemas (${Q.filter(isCalc).length})</span></label>
        </div><p class="hint">Las del temario antiguo (coherencia de cachés, snoopy…) van dentro de «Exámenes anteriores» y llevan su aviso.</p></fieldset>
        <fieldset><legend>Qué preguntas</legend><div class="chips">
          ${[["all", "Cualquiera"], ["unseen", "Las que no he visto"], ["fail", "Las que he fallado alguna vez"], ["hard", "Difíciles, en negativo y con trampa"]].map(([v, l], i) => `<label class="chip"><input type="radio" name="f" value="${v}" ${i ? "" : "checked"}><span>${l}</span></label>`).join("")}
        </div></fieldset>
        <fieldset><legend>Cantidad</legend><div class="chips">
          ${[["10", "10"], ["20", "20"], ["30", "30"], ["50", "50"], ["0", "Todas las que encajen"]].map(([v, l]) => `<label class="chip"><input type="radio" name="n" value="${v}" ${v === "20" ? "checked" : ""}><span>${l}</span></label>`).join("")}
        </div></fieldset>
        <fieldset><legend>Extra</legend><div class="chips"><label class="chip"><input type="checkbox" name="g" value="1"><span>Añadir cálculos generados (1 de cada 5)</span></label></div></fieldset>
        <p class="muted" id="cnt" aria-live="polite"></p>
        <div class="row"><button class="btn big" type="submit">Empezar a practicar</button></div>
      </form>`;
    const f = $("#f");
    const sel = () => {
      const fd = new FormData(f);
      const ts = fd.getAll("t"), ss = fd.getAll("s"), filt = fd.get("f");
      return Q.filter(q => ts.includes(q.t)
        && ((ss.includes("e26") && has(q, "E26")) || (ss.includes("dp") && has(q, "DP")) || (ss.includes("d") && isTheory(q)) || (ss.includes("ej") && isCalc(q)))
        && (filt === "all" || (filt === "unseen" && !st(q.id)) || (filt === "fail" && st(q.id) && st(q.id).c < st(q.id).n) || (filt === "hard" && isHard(q))));
    };
    const upd = () => { const n = sel().length; $("#cnt").textContent = n ? `${n} preguntas encajan con estos filtros.` : "Ninguna pregunta encaja con estos filtros: amplía los temas o el origen."; };
    f.addEventListener("change", upd); upd();
    $("#all").onclick = () => { f.querySelectorAll("[name=t]").forEach(i => (i.checked = true)); upd(); };
    $("#none").onclick = () => { f.querySelectorAll("[name=t]").forEach(i => (i.checked = false)); upd(); };
    f.addEventListener("submit", e => {
      e.preventDefault();
      const pool = sel(); if (!pool.length) return;
      const fd = new FormData(f);
      const n = Number(fd.get("n")) || pool.length;
      const ids = shuffle(pool).slice(0, n).map(q => q.id);
      const ts = fd.getAll("t").filter(t => GEN.TYPES.some(x => x.t === t));
      const gen = fd.get("g") && ts.length ? GEN.mix(Math.max(1, Math.round(ids.length / 4)), ts) : [];
      startSession({ ids, gen, mode: "practice", kind: "practica", title: "Práctica" });
    });
  }

  // ——— Cálculos generados ———
  function renderCalc() {
    const c = S.set.calc;
    const chosen = c.kinds || GEN.TYPES.map(t => t.k);
    const groups = TEMAS.filter(t => GEN.TYPES.some(x => x.t === t.k));
    main.innerHTML = `
      <div class="page-h"><h1>Cálculos generados</h1>
      <p>Cada pregunta se genera al momento con números nuevos, y las opciones incorrectas salen de los errores típicos (usar ⌊⌋ en vez de ⌈⌉, olvidar la parte secuencial, multiplicar solo los márgenes…). La explicación muestra el cálculo completo.</p></div>
      <form class="panel cfg" id="f">
        ${groups.map(t => `<fieldset><legend>${esc(t.n)}</legend><div class="chips">${GEN.TYPES.filter(x => x.t === t.k).map(x => { const g = S.gen[x.k]; return `<label class="chip"><input type="checkbox" name="k" value="${x.k}" ${chosen.includes(x.k) ? "checked" : ""}><span>${esc(x.n)}${g && g.n ? ` <small class="muted">· ${pct(g.c, g.n)} %</small>` : ""}</span></label>`; }).join("")}</div></fieldset>`).join("")}
        <p class="hint"><button class="btn quiet" type="button" id="all">Marcar todos</button> <button class="btn quiet" type="button" id="none">Quitar todos</button> <button class="btn quiet" type="button" id="cuda">Solo CUDA</button></p>
        <fieldset><legend>Cantidad</legend><div class="chips">
          ${[10, 15, 25, 40].map(n => `<label class="chip"><input type="radio" name="n" value="${n}" ${c.n == n || (![10, 15, 25, 40].includes(Number(c.n)) && n === 15) ? "checked" : ""}><span>${n}</span></label>`).join("")}
        </div></fieldset>
        <fieldset><legend>Modo</legend><div class="chips">
          <label class="chip"><input type="radio" name="m" value="practice" checked><span>Práctica (corrección al momento)</span></label>
          <label class="chip"><input type="radio" name="m" value="exam"><span>Examen (90 s por pregunta)</span></label>
        </div></fieldset>
        <div class="row"><button class="btn big" type="submit">Generar</button></div>
      </form>`;
    const f = $("#f");
    const setAll = v => f.querySelectorAll("[name=k]").forEach(i => (i.checked = typeof v === "function" ? v(i.value) : v));
    $("#all").onclick = () => setAll(true);
    $("#none").onclick = () => setAll(false);
    $("#cuda").onclick = () => setAll(k => GEN.TYPES.find(x => x.k === k).t === "CUDA");
    f.addEventListener("submit", e => {
      e.preventDefault();
      const fd = new FormData(f);
      const kinds = fd.getAll("k"); if (!kinds.length) return;
      S.set.calc = { n: Number(fd.get("n")), kinds }; save();
      const gen = GEN.mix(S.set.calc.n, null, kinds);
      const exam = fd.get("m") === "exam";
      startSession({ ids: [], gen, mode: exam ? "exam" : "practice", kind: "calculos", title: "Cálculos generados", limit: exam ? 90 * gen.length : 0 });
    });
  }

  // ——— Por temas ———
  function subStats(k, sub) {
    const qs = Q.filter(q => q.t === k && q.sub === sub);
    let n = 0, c = 0, seen = 0;
    qs.forEach(q => { const r = st(q.id); if (r) { seen++; n += r.n; c += r.c; } });
    return { qs, n, c, seen, acc: pct(c, n) };
  }
  function renderTemas() {
    main.innerHTML = `
      <div class="page-h"><h1>Por temas y apartados</h1><p>Cada punto es una pregunta del tema. Practica el tema entero, hazlo en modo examen o entra solo en un apartado: el porcentaje de cada uno te dice dónde flojeas.</p></div>
      <div class="tlist">${TEMAS.map(t => {
        const s = temaStats(t.k); const cc = s.qs.filter(isCalc).length; const te = s.qs.filter(isExam).length;
        return `<div class="titem"><div><h3>${esc(t.n)} <span class="pill ${prio(t.ex)[1]}">${t.ex} en 2026</span></h3><p>${esc(t.d)}</p><p>${s.total} preguntas (${te} de exámenes, ${cc} de cálculo) · vistas ${s.seen} · dominadas ${s.mast}${s.n ? " · acierto " + s.acc + " %" : ""}</p></div>
          <div class="row"><button class="btn" data-p="${t.k}">Practicar</button><button class="btn ghost" data-e="${t.k}">Examen del tema</button></div>${dotsHTML(s.qs)}
          <div class="subs" role="group" aria-label="Apartados de ${esc(t.n)}">${subsOf(t.k).map(sb => { const x = subStats(t.k, sb); return `<button class="sub-b" type="button" data-sub="${esc(t.k + "|" + sb)}"><span>${esc(sb)}</span><small>${x.qs.length} · ${x.n ? x.acc + " %" : "sin hacer"}</small></button>`; }).join("")}</div></div>`;
      }).join("")}</div>`;
    main.querySelectorAll("[data-p]").forEach(b => b.onclick = () => startTema(b.dataset.p, "practice"));
    main.querySelectorAll("[data-e]").forEach(b => b.onclick = () => startTema(b.dataset.e, "exam"));
    main.querySelectorAll("[data-sub]").forEach(b => b.onclick = () => { const [k, sb] = b.dataset.sub.split("|"); startSub(k, sb); });
  }
  function startSub(k, sb) {
    const ids = shuffle(Q.filter(q => q.t === k && q.sub === sb)).map(q => q.id);
    startSession({ ids, mode: "practice", kind: "sub", title: `${TN[k].n} · ${sb}`, sub: [k, sb] });
  }
  function temaAction(k) {
    const t = TN[k];
    ask(`${t.n}`, `${esc(t.d)}. ¿Cómo quieres hacerlo? En práctica ves la corrección en cada pregunta; en examen, al entregar.`, "Practicar", () => startTema(k, "practice"), "Cancelar");
    const b = document.createElement("button"); b.className = "btn ghost"; b.textContent = "Examen del tema";
    b.onclick = () => { dlg.close(); startTema(k, "exam"); };
    dlg.querySelector(".row").insertBefore(b, dlg.querySelector("[data-ok]"));
  }
  function startTema(k, mode) {
    const ids = shuffle(Q.filter(q => q.t === k)).map(q => q.id);
    startSession({ ids, mode, kind: "tema", title: TN[k].n, tema: k, limit: 0 });
  }

  // ——— Todas las preguntas (maratón) ———
  function renderMaraton() {
    const m = S.mar;
    const going = m && m.i < m.order.length;
    main.innerHTML = `
      <div class="page-h"><h1>Todas las preguntas</h1><p>Las ${Q.length} preguntas del banco, barajadas y con corrección al momento. Se guarda dónde lo dejas, así que puedes hacerlas en varios días.</p></div>
      <div class="panel">
        ${going ? `<p><b>Vas por la ${m.i + 1} de ${m.order.length}.</b> Llevas ${m.ok} aciertos y ${m.ko} fallos (${pct(m.ok, m.ok + m.ko)} %).</p>` : m ? `<p><b>Terminaste la vuelta completa:</b> ${m.ok} aciertos y ${m.ko} fallos (${pct(m.ok, m.ok + m.ko)} %).</p>` : `<p>Aún no has empezado ninguna vuelta.</p>`}
        <div class="row">${going ? `<button class="btn big" id="go">Continuar</button><button class="btn ghost" id="new">Empezar otra vuelta</button>` : `<button class="btn big" id="new">Empezar una vuelta</button>`}</div>
      </div>`;
    const go = $("#go"); if (go) go.onclick = resumeMaraton;
    $("#new").onclick = () => {
      const start = () => { S.mar = { order: shuffle(Q.map(q => q.id)), i: 0, ok: 0, ko: 0 }; save(); resumeMaraton(); };
      if (going) ask("¿Empezar otra vuelta?", "Perderás la posición de la vuelta actual. Tus estadísticas por pregunta se mantienen.", "Empezar de nuevo", start, "Cancelar"); else start();
    };
  }
  function resumeMaraton() {
    const m = S.mar;
    // Si el banco ha crecido desde que empezaste, las nuevas se añaden al final
    Q.forEach(q => { if (!m.order.includes(q.id)) m.order.push(q.id); });
    m.order = m.order.filter(id => byId[id]);
    save();
    const ids = m.order.slice(m.i);
    startSession({ ids, keepOrder: true, mode: "practice", kind: "maraton", title: "Todas las preguntas", offset: m.i, total: m.order.length });
  }

  // ——— Falladas ———
  function renderFalladas() {
    const ids = Q.filter(q => pending(q.id)).map(q => q.id);
    if (!ids.length) {
      main.innerHTML = `<div class="page-h"><h1>Repaso de falladas</h1></div><div class="empty"><h2>No tienes falladas pendientes</h2><p>Cuando falles una pregunta aparecerá aquí, y saldrá de la lista al acertarla dos veces seguidas.</p><div class="row" style="justify-content:center"><a class="btn" href="#/simulacro">Hacer un simulacro</a><a class="btn ghost" href="#/practica">Practicar</a></div></div>`;
      return;
    }
    const by = {}; ids.forEach(id => (by[byId[id].t] = (by[byId[id].t] || 0) + 1));
    main.innerHTML = `
      <div class="page-h"><h1>Repaso de falladas</h1><p>Tienes ${ids.length} preguntas pendientes. Cada una sale de la lista cuando la aciertas dos veces seguidas.</p></div>
      <div class="panel"><div class="bars">${TEMAS.filter(t => by[t.k]).map(t => `<div class="bar-row"><span>${esc(t.n)}</span><span class="bar"><i class="r" style="width:${pct(by[t.k], ids.length)}%"></i></span><span class="v">${by[t.k]}</span></div>`).join("")}</div>
      <div class="row" style="margin-top:1.2rem"><button class="btn big" id="go">Repasar las ${ids.length}</button></div></div>`;
    $("#go").onclick = () => startSession({ ids: shuffle(ids), mode: "practice", kind: "falladas", title: "Repaso de falladas" });
  }

  // ——— Pantalla de pregunta ———
  function renderQuiz() {
    if (!sess) { location.hash = "#/"; return; }
    if (sess.finished) { location.hash = "#/resultado"; return; }
    const it = sess.items[sess.i];
    const q = byId[it.id];
    const exam = sess.mode === "exam";
    const n = sess.items.length;
    const shownN = sess.kind === "maraton" ? `${sess.offset + sess.i + 1} de ${sess.total}` : `${sess.i + 1} de ${n}`;
    const answered = sess.items.filter(x => x.ans !== null).length;
    const progress = exam ? pct(answered, n) : pct(sess.items.filter(x => x.done).length, n);
    const left = sess.limit ? sess.limit - (Date.now() - sess.start) / 1000 : 0;

    const optHTML = it.order.map((oi, pos) => {
      let cls = "", dis = "";
      if (!exam && it.done) {
        dis = "disabled";
        if (oi === q.a) cls = "right"; else if (oi === it.ans) cls = "wrong"; else cls = "dim";
      }
      return `<li><button class="opt ${cls}" type="button" data-oi="${oi}" aria-pressed="${it.ans === oi}" ${dis}><span class="bub" aria-hidden="true">${L4[pos]}</span><span>${esc(q.o[oi])}</span></button></li>`;
    }).join("");

    let expl = "";
    if (!exam && it.done) {
      const ok = it.ans === q.a;
      const goodPos = it.order.indexOf(q.a);
      expl = `<div class="expl ${ok ? "ok" : "ko"}" role="status"><h3>${ok ? "Correcto" : `Incorrecto: la correcta es la ${L4[goodPos]}`}</h3><p>${esc(q.e)}</p></div>`;
    }

    const sheet = exam ? `
      <aside class="sheet" aria-label="Hoja de respuestas">
        <h3>Hoja de respuestas</h3><p class="sub">${answered} de ${n} contestadas${sess.items.some(x => x.flag) ? " · " + sess.items.filter(x => x.flag).length + " dudosas" : ""}</p>
        <div class="grid-ans" style="--rows:${Math.ceil(n / 2)}">${sess.items.map((x, k) => {
          const cells = [0, 1, 2, 3].map(p => p < x.order.length ? `<span class="c ${x.ans !== null && x.order[p] === x.ans ? "f" : ""}"></span>` : `<span></span>`).join("");
          return `<button type="button" class="ans ${k === sess.i ? "cur" : ""} ${x.flag ? "fl" : ""}" data-go="${k}" aria-label="Pregunta ${k + 1}${x.ans !== null ? ", contestada" : ", en blanco"}${x.flag ? ", dudosa" : ""}"><span class="n">${k + 1}</span>${cells}</button>`;
        }).join("")}</div>
        <div class="row"><button class="btn" id="submit" type="button">Entregar examen</button></div>
      </aside>` : "";

    main.innerHTML = `
      <div class="quiz ${exam ? "" : "solo"}">
        <div>
          <div class="qbar">
            <button class="btn quiet" id="quit" type="button">Salir</button>
            <span class="muted small">${esc(sess.title)}</span>
            <span class="prog" aria-hidden="true"><i style="width:${progress}%"></i></span>
            ${sess.limit ? `<span class="timer ${left < 120 ? "low" : ""}" id="timer" aria-label="Tiempo restante">${mmss(left)}</span>` : ""}
            ${!exam ? `<span class="muted small">${sess.items.filter(x => x.done && x.ans === byId[x.id].a).length} ✓ · ${sess.items.filter(x => x.done && x.ans !== byId[x.id].a).length} ✗</span>` : ""}
          </div>
          <article class="qcard">
            ${exam ? "" : `<div class="qmeta"><span class="tag">${esc(TN[q.t].n)}</span>${subTag(q)}${srcTags(q)}${it.done && q.d >= 3 ? '<span class="tag hard">Difícil</span>' : ""}</div>`}
            <p class="qnum">Pregunta ${shownN}</p>
            <h2 class="qtext" id="qt">${esc(q.q)}</h2>
            <ol class="opts" aria-labelledby="qt">${optHTML}</ol>
            ${expl}
            <div class="qfoot">
              <div class="row">
                ${exam ? `<button class="btn quiet" id="prev" type="button" ${sess.i === 0 ? "disabled" : ""}>Anterior</button>` : ""}
                ${exam ? `<button class="btn quiet flag" id="flag" type="button" aria-pressed="${it.flag}">${it.flag ? "Marcada como dudosa" : "Marcar como dudosa"}</button>` : ""}
                ${exam && it.ans !== null ? `<button class="btn quiet" id="clear" type="button">Dejar en blanco</button>` : ""}
              </div>
              <div class="row">
                <span class="kbd">Teclas <kbd>1</kbd>–<kbd>4</kbd> para responder, <kbd>Intro</kbd> para seguir${exam ? ", <kbd>←</kbd> <kbd>→</kbd> para moverte, <kbd>M</kbd> dudosa" : ""}</span>
                ${exam ? `<button class="btn" id="next" type="button">${sess.i < n - 1 ? "Siguiente" : "Revisar y entregar"}</button>`
                       : it.done ? `<button class="btn" id="next" type="button">${sess.i < n - 1 ? "Siguiente" : "Ver resultado"}</button>` : ""}
              </div>
            </div>
          </article>
        </div>
        ${sheet}
      </div>`;

    main.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => choose(Number(b.dataset.oi))));
    const nx = $("#next"); if (nx) nx.onclick = next;
    const pv = $("#prev"); if (pv) pv.onclick = () => go(sess.i - 1);
    const fl = $("#flag"); if (fl) fl.onclick = () => { it.flag = !it.flag; renderQuiz(); };
    const cl = $("#clear"); if (cl) cl.onclick = () => { it.ans = null; renderQuiz(); };
    const sb = $("#submit"); if (sb) sb.onclick = confirmSubmit;
    main.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(Number(b.dataset.go)));
    $("#quit").onclick = quit;
    const exp = main.querySelector(".expl");
    if (exp && nx) { nx.focus({ preventScroll: true }); exp.scrollIntoView({ block: "nearest" }); }
  }

  function choose(oi) {
    const it = sess.items[sess.i];
    if (sess.mode === "exam") {
      it.ans = it.ans === oi ? null : oi;
      renderQuiz();
      return;
    }
    if (it.done) return;
    const q = byId[it.id];
    it.ans = oi; it.done = true;
    const ok = oi === q.a;
    rec(q.id, ok);
    if (sess.kind === "maraton" && S.mar) { S.mar.i++; ok ? S.mar.ok++ : S.mar.ko++; }
    save();
    renderQuiz();
  }
  function go(k) { if (k < 0 || k >= sess.items.length) return; sess.i = k; renderQuiz(); }
  function next() {
    const n = sess.items.length;
    if (sess.mode === "exam") { if (sess.i < n - 1) go(sess.i + 1); else confirmSubmit(); return; }
    const it = sess.items[sess.i];
    if (!it.done) return;
    if (sess.i < n - 1) go(sess.i + 1); else finish(false);
  }
  function confirmSubmit() {
    const blank = sess.items.filter(x => x.ans === null).length;
    const flags = sess.items.filter(x => x.flag).length;
    const extra = [blank ? `${blank} en blanco` : "", flags ? `${flags} marcadas como dudosas` : ""].filter(Boolean).join(" y ");
    ask("¿Entregar el examen?", extra ? `Tienes ${extra}. Después de entregar ya no podrás cambiar respuestas.` : "Has contestado todas. Después de entregar ya no podrás cambiar respuestas.", "Entregar", () => finish(false), "Seguir revisando");
  }
  function quit() {
    const doneAny = sess.items.some(x => x.done || x.ans !== null);
    if (!doneAny) { sess = null; stopTimer(); location.hash = "#/"; return; }
    if (sess.mode === "exam") {
      ask("¿Salir del examen?", "Si sales sin entregar, este intento no cuenta para tus estadísticas.", "Salir sin entregar", () => { sess = null; stopTimer(); location.hash = "#/"; }, "Seguir");
    } else {
      ask("¿Terminar aquí?", "Verás el resultado de las que has respondido. Lo que llevas ya está guardado.", "Ver resultado", () => finish(false), "Seguir");
    }
  }

  function finish(byTime) {
    stopTimer();
    if (sess.mode === "exam") sess.items.forEach(x => { if (x.ans !== null) rec(x.id, x.ans === byId[x.id].a); });
    const items = sess.mode === "exam" ? sess.items : sess.items.filter(x => x.done);
    const ok = items.filter(x => x.ans === byId[x.id].a).length;
    const bl = items.filter(x => x.ans === null).length;
    const ko = items.length - ok - bl;
    const n = items.length || 1;
    sess.res = {
      n: items.length, ok, ko, bl, byTime,
      nota: Math.max(0, ((ok - ko * sess.pen) / n) * 10),
      notaSin: (ok / n) * 10,
      dur: Math.round((Date.now() - sess.start) / 1000)
    };
    sess.finished = true;
    if (items.length) {
      S.hist.unshift({ d: Date.now(), k: sess.kind, m: sess.mode, t: sess.title, n: items.length, ok, ko, bl, nota: sess.res.nota, sin: sess.res.notaSin, pen: sess.mode === "exam" ? sess.pen : 0, dur: sess.res.dur });
      S.hist = S.hist.slice(0, 200);
    }
    save();
    if (location.hash === "#/resultado") renderResult(); else location.hash = "#/resultado";
  }

  // ——— Resultado ———
  function renderResult() {
    if (!sess || !sess.finished) { location.hash = "#/"; return; }
    const r = sess.res;
    const exam = sess.mode === "exam";
    const items = exam ? sess.items : sess.items.filter(x => x.done);
    if (!items.length) { main.innerHTML = `<div class="empty"><h2>No has respondido ninguna pregunta</h2><div class="row" style="justify-content:center"><a class="btn" href="#/">Volver al inicio</a></div></div>`; return; }
    const show = exam && sess.pen > 0 ? r.nota : r.notaSin;
    const byT = {};
    items.forEach(x => { const t = byId[x.id].t; const o = byT[t] || (byT[t] = { ok: 0, ko: 0, bl: 0 }); if (x.ans === null) o.bl++; else if (x.ans === byId[x.id].a) o.ok++; else o.ko++; });
    const filt = sess.filt || (r.ko + r.bl ? "mal" : "todas");
    const list = items.map((x, k) => ({ x, k })).filter(({ x }) => {
      const good = x.ans === byId[x.id].a;
      return filt === "todas" || (filt === "mal" && !good) || (filt === "bien" && good) || (filt === "duda" && x.flag);
    });
    const verdict = show >= 9.5 ? "Nivel 10. Repite otro para confirmarlo." : show >= 8.5 ? "Muy cerca del 10: repasa las falladas." : show >= 7 ? "Bien, pero aún hay huecos: mira qué tema falla." : show >= 5 ? "Aprobado justo: toca repasar el tema más flojo." : "Todavía no: practica por temas con corrección.";
    main.innerHTML = `
      <section class="res-top">
        <div class="grade ${show >= 5 ? "pass" : "fail"}">${fmt1(show)}<small> / 10</small></div>
        <div>
          <h1 style="font-size:clamp(1.6rem,1.2rem+1.6vw,2.4rem)">${r.byTime ? "Se acabó el tiempo: examen entregado" : esc(sess.title) + (exam ? " entregado" : " terminado")}</h1>
          <p class="muted">${verdict}</p>
          <div class="res-nums">
            <span><b>${r.ok}</b>aciertos</span><span><b>${r.ko}</b>fallos</span>${exam ? `<span><b>${r.bl}</b>en blanco</span>` : ""}
            ${exam && sess.pen > 0 ? `<span><b>${fmt1(r.notaSin)}</b>sin penalización</span>` : ""}
            <span><b>${mmss(r.dur)}</b>tiempo</span>
          </div>
          <div class="row" style="margin-top:1rem">
            <button class="btn" id="again">${sess.kind === "simulacro" ? "Otro simulacro" : sess.kind === "enero2026" ? "Repetir el examen" : "Repetir con otras preguntas"}</button>
            ${r.ko + r.bl ? `<button class="btn ghost" id="redo">Practicar las falladas y en blanco</button>` : ""}
            <a class="btn quiet" href="#/">Inicio</a>
          </div>
        </div>
      </section>
      <div class="sec-h"><h2>Por tema</h2></div>
      <div class="panel bars">${TEMAS.filter(t => byT[t.k]).map(t => { const o = byT[t.k]; const tot = o.ok + o.ko + o.bl; return `<div class="bar-row"><span>${esc(t.n)}</span><span class="bar"><i class="g" style="width:${pct(o.ok, tot)}%"></i><i class="r" style="width:${pct(o.ko, tot)}%"></i></span><span class="v">${o.ok}/${tot}</span></div>`; }).join("")}</div>
      <div class="sec-h"><h2>Revisión</h2></div>
      <div class="filters" role="group" aria-label="Filtrar la revisión">
        ${[["mal", "Falladas y en blanco"], ["bien", "Acertadas"], ...(exam ? [["duda", "Dudosas"]] : []), ["todas", "Todas"]].map(([v, l]) => `<button class="btn ${filt === v ? "" : "quiet"}" data-f="${v}" type="button" aria-pressed="${filt === v}">${l}</button>`).join("")}
      </div>
      <div class="review">${list.length ? list.map(({ x, k }) => reviewItem(x, k)).join("") : `<p class="muted">No hay preguntas en este filtro.</p>`}</div>`;
    main.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { sess.filt = b.dataset.f; renderResult(); });
    $("#again").onclick = again;
    const rd = $("#redo");
    if (rd) rd.onclick = () => {
      const bad = items.filter(x => x.ans !== byId[x.id].a).map(x => byId[x.id]);
      // Los cálculos generados vuelven con números nuevos
      startSession({ ids: shuffle(bad.filter(q => !isGen(q)).map(q => q.id)), gen: bad.filter(isGen).map(q => GEN.make(q.gen)), mode: "practice", kind: "falladas", title: "Repetir las falladas" });
    };
  }
  function reviewItem(x, k) {
    const q = byId[x.id];
    const good = x.ans === q.a; const blank = x.ans === null;
    return `<div class="rv ${blank ? "bl" : good ? "ok" : "ko"}">
      <div class="qmeta"><span class="tag">${k + 1} · ${esc(TN[q.t].n)}</span>${subTag(q)}${srcTags(q)}${x.flag ? '<span class="tag dp">Dudosa</span>' : ""}${blank ? '<span class="tag dp">En blanco</span>' : ""}</div>
      <p class="q">${esc(q.q)}</p>
      <ol>${x.order.map((oi, p) => `<li class="${oi === q.a ? "c" : oi === x.ans ? "x" : ""}"><span>${L4[p]})</span><span>${esc(q.o[oi])}</span></li>`).join("")}</ol>
      <p class="muted small">${esc(q.e)}</p></div>`;
  }
  function again() {
    const k = sess.kind;
    if (k === "simulacro") { const { ids, gen } = buildSim(); startSession({ ids, gen, mode: "exam", kind: "simulacro", title: "Simulacro", limit: Number(S.set.sim.t) * (ids.length + gen.length) }); }
    else if (k === "tema") startTema(sess.tema, sess.mode);
    else if (k === "sub" && sess.sub) startSub(sess.sub[0], sess.sub[1]);
    else if (k === "trampa") startTrampa();
    else if (k === "calculos") location.hash = "#/calculos";
    else if (k === "enero2026" || k === "enero2026p") location.hash = "#/enero2026";
    else if (k === "maraton") location.hash = "#/maraton";
    else if (k === "falladas") location.hash = "#/falladas";
    else location.hash = "#/practica";
  }

  // ——— Progreso ———
  function renderStats() {
    let n = 0, c = 0, seen = 0, mast = 0;
    Q.forEach(q => { const r = st(q.id); if (r) { seen++; n += r.n; c += r.c; if (r.s >= 2) mast++; } });
    const sims = S.hist.filter(h => h.k === "simulacro");
    const avg = sims.length ? sims.slice(0, 5).reduce((a, h) => a + (h.pen > 0 ? h.nota : h.sin), 0) / Math.min(5, sims.length) : null;
    const gk = GEN.TYPES.filter(t => S.gen[t.k] && S.gen[t.k].n);
    main.innerHTML = `
      <div class="page-h"><h1>Tu progreso</h1><p>Se guarda solo en este navegador. Para pasarlo a otro dispositivo, usa la copia de seguridad del final.</p></div>
      <div class="facts">
        <span><b>${seen} / ${Q.length}</b>preguntas vistas</span>
        <span><b>${mast}</b>dominadas (2 seguidas)</span>
        <span><b>${n ? pct(c, n) + " %" : "—"}</b>de acierto global</span>
        <span><b>${sims.length}</b>simulacros entregados</span>
        <span><b>${avg === null ? "—" : fmt1(avg)}</b>media de los 5 últimos</span>
        <span><b>${bestOf("enero2026") === null ? "—" : fmt1(bestOf("enero2026"))}</b>mejor nota en enero 2026</span>
      </div>
      <div class="sec-h"><h2>Acierto por tema</h2><span class="muted small">Verde, aciertos; rojo, fallos. A la derecha, cuánto del tema has visto.</span></div>
      <div class="panel bars wide">${TEMAS.map(t => { const s = temaStats(t.k); return `<div class="bar-row"><span>${esc(t.n)}</span><span class="bar" title="${s.seen} de ${s.total} vistas"><i class="g" style="width:${s.n ? s.acc : 0}%"></i><i class="r" style="width:${s.n ? 100 - s.acc : 0}%"></i></span><span class="v">${s.n ? s.acc + " %" : "—"} · ${pct(s.seen, s.total)} % visto</span></div>`; }).join("")}</div>
      <div class="sec-h"><h2>Apartados más flojos</h2><span class="muted small">Los apartados con al menos 3 respuestas, de peor a mejor acierto. Pulsa uno para practicarlo.</span></div>
      ${(() => {
        const rows = [];
        TEMAS.forEach(t => subsOf(t.k).forEach(sb => { const x = subStats(t.k, sb); if (x.n >= 3) rows.push({ k: t.k, sb, x }); }));
        rows.sort((a, b) => a.x.acc - b.x.acc);
        return rows.length ? `<div class="panel bars wide">${rows.slice(0, 10).map(r => `<button class="bar-row as-btn" type="button" data-sub="${esc(r.k + "|" + r.sb)}"><span>${esc(r.sb)} <small class="muted">${esc(TN[r.k].n)}</small></span><span class="bar"><i class="g" style="width:${r.x.acc}%"></i><i class="r" style="width:${100 - r.x.acc}%"></i></span><span class="v">${r.x.acc} % · ${r.x.c}/${r.x.n}</span></button>`).join("")}</div>`
          : `<div class="panel"><p class="muted">Cuando respondas al menos 3 preguntas de un apartado, aparecerá aquí.</p></div>`;
      })()}
      <div class="sec-h"><h2>Cálculos generados</h2></div>
      ${gk.length ? `<div class="panel bars wide">${gk.map(t => { const g = S.gen[t.k]; return `<div class="bar-row"><span>${esc(t.n)} <small class="muted">${esc(TN[t.t].n)}</small></span><span class="bar"><i class="g" style="width:${pct(g.c, g.n)}%"></i><i class="r" style="width:${100 - pct(g.c, g.n)}%"></i></span><span class="v">${pct(g.c, g.n)} % · ${g.c}/${g.n}</span></div>`; }).join("")}</div>`
        : `<div class="panel"><p class="muted">Aún no has hecho cálculos generados.</p></div>`}
      <div class="sec-h"><h2>Historial</h2></div>
      ${S.hist.length ? `<div class="panel" style="overflow-x:auto"><table class="hist"><thead><tr><th>Fecha</th><th>Modo</th><th>Preguntas</th><th>Aciertos</th><th>Fallos</th><th>Nota</th><th>Tiempo</th></tr></thead><tbody>
        ${S.hist.slice(0, 40).map(h => `<tr><td>${new Date(h.d).toLocaleString("es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td><td>${esc(h.t)}${h.m === "exam" ? "" : " (práctica)"}</td><td class="num">${h.n}</td><td class="num">${h.ok}</td><td class="num">${h.ko}${h.bl ? " + " + h.bl + " en blanco" : ""}</td><td class="num"><b>${fmt1(h.m === "exam" && h.pen > 0 ? h.nota : h.sin)}</b></td><td class="num">${mmss(h.dur)}</td></tr>`).join("")}
      </tbody></table></div>` : `<div class="empty"><h2>Todavía no hay intentos</h2><p>Haz un simulacro o una práctica y aquí verás cómo evolucionas.</p></div>`}
      <div class="sec-h"><h2>Copia de seguridad</h2></div>
      <div class="panel"><p class="muted">Descarga tu progreso para pasarlo a otro dispositivo, o bórralo para empezar de cero.</p>
        <div class="row"><button class="btn quiet" id="exp">Descargar progreso</button><label class="btn quiet" for="imp">Cargar progreso</label><input id="imp" type="file" accept="application/json" class="hide"><button class="btn quiet" id="reset" style="color:var(--red)">Borrar todo el progreso</button></div></div>`;
    main.querySelectorAll("[data-sub]").forEach(b => b.onclick = () => { const [k, sb] = b.dataset.sub.split("|"); startSub(k, sb); });
    $("#exp").onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" }));
      a.download = "dism-test-progreso.json"; a.click();
    };
    $("#imp").onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(t => { try { const d = JSON.parse(t); if (!d.q) throw 0; const def = DEF(); S = Object.assign(def, d, { set: Object.assign(def.set, d.set || {}), gen: d.gen || {} }); save(); renderStats(); } catch (err) { ask("No se ha podido cargar", "El archivo no es una copia de progreso de esta web.", "Entendido", () => {}, "Cerrar"); } });
    };
    $("#reset").onclick = () => ask("¿Borrar todo el progreso?", "Se borran las estadísticas de todas las preguntas y de los cálculos, el historial y la vuelta de «Todas las preguntas». La fecha del examen se mantiene. No se puede deshacer.", "Borrar", () => { const f = S.set.fecha, th = S.set.theme; S = DEF(); S.set.fecha = f; S.set.theme = th; save(); renderStats(); }, "Cancelar");
  }

  // ——— Chuleta ———
  function renderChuleta() {
    const BL = TEMAS.concat([{ k: "TRAMPAS", n: "Trampas conocidas", d: "Respuestas que cambian entre exámenes antiguos y diapositivas, y las que ya cayeron" }]);
    const C = Object.fromEntries(B.chuleta.map(c => [c.t, c.f]));
    main.innerHTML = `
      <div class="page-h"><h1>Chuleta del Parcial 2</h1><p>Lo que hay que saber de cada tema, sacado de las diapositivas de este curso, en el orden de peso del examen. Busca un concepto para filtrar.</p></div>
      <div class="chu-tools"><label class="fld" for="chq">Buscar en la chuleta</label><input id="chq" type="search" placeholder="Ej.: warp, DynamIQ, QoS, VLIW, HLR…" autocomplete="off">
        <nav class="chu-nav" aria-label="Temas de la chuleta">${BL.filter(b => C[b.k]).map(b => `<a href="#/chuleta" data-go="${b.k}">${esc(b.n)}</a>`).join("")}</nav></div>
      <div id="chu">${BL.filter(b => C[b.k]).map(b => `<section class="chu" id="c-${b.k}" data-k="${b.k}"><div class="chu-h"><h2>${esc(b.n)}</h2><span class="muted">${esc(b.d)}</span>${TN[b.k] ? `<button class="btn quiet" type="button" data-p="${b.k}">Practicar este tema</button>` : ""}</div>
        <dl>${C[b.k].map(([t, d]) => `<div class="chu-i"><dt>${fmtTxt(t)}</dt><dd>${fmtTxt(d)}</dd></div>`).join("")}</dl></section>`).join("")}</div>
      <p class="muted" id="chn" aria-live="polite"></p>`;
    const q = $("#chq");
    q.addEventListener("input", () => {
      const v = q.value.trim().toLowerCase(); let vis = 0;
      main.querySelectorAll(".chu").forEach(sec => {
        let any = 0;
        sec.querySelectorAll(".chu-i").forEach(i => { const ok = !v || i.textContent.toLowerCase().includes(v); i.hidden = !ok; if (ok) any++; });
        sec.hidden = !any; vis += any;
      });
      $("#chn").textContent = v ? (vis ? `${vis} apartados contienen «${q.value.trim()}».` : `Nada contiene «${q.value.trim()}».`) : "";
    });
    main.querySelectorAll("[data-go]").forEach(a => a.onclick = e => { e.preventDefault(); const el = $("#c-" + a.dataset.go); if (el) el.scrollIntoView({ block: "start" }); });
    main.querySelectorAll("[data-p]").forEach(b => b.onclick = () => startTema(b.dataset.p, "practice"));
  }

  // ——— Teclado ———
  document.addEventListener("keydown", e => {
    if (location.hash !== "#/test" || !sess || sess.finished || dlg.open) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA")) return;
    const it = sess.items[sess.i];
    const key = e.key.toLowerCase();
    const map = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 };
    if (key in map) {
      const pos = map[key];
      if (pos < it.order.length) { e.preventDefault(); choose(it.order[pos]); }
      return;
    }
    if (key === "enter" && !(t && t.tagName === "BUTTON")) { e.preventDefault(); next(); }
    else if (sess.mode === "exam" && key === "arrowright") go(sess.i + 1);
    else if (sess.mode === "exam" && key === "arrowleft") go(sess.i - 1);
    else if (sess.mode === "exam" && key === "m") { it.flag = !it.flag; renderQuiz(); }
  });

  route();
})();
