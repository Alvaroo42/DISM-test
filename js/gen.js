/* DISM · Parcial 2 — generador de preguntas de cálculo (enunciados nuevos en cada intento) */
(function () {
  "use strict";
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  // Números en formato español: 16.384 · 4,71
  function nf(x, d) {
    if (d === undefined) d = 2;
    const neg = x < 0; x = Math.abs(x);
    const p = Math.pow(10, d);
    let r = Math.round(x * p) / p;
    let [i, f] = r.toFixed(d).split(".");
    f = (f || "").replace(/0+$/, "");
    i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? "−" : "") + i + (f ? "," + f : "");
  }
  const ceil = Math.ceil, floor = Math.floor;

  // Monta la pregunta: la correcta y las trampas, sin repetidas. Si faltan, se inventan cerca de la correcta.
  function build(o) {
    const fmt = o.fmt || (v => String(v));
    const seen = new Set();
    const out = [];
    const good = fmt(o.ans);
    seen.add(good); out.push(good);
    (o.bad || []).forEach(v => {
      if (out.length >= 4) return;
      if (typeof v === "number" && (!isFinite(v) || v < 0)) return;
      const s = fmt(v);
      if (!seen.has(s)) { seen.add(s); out.push(s); }
    });
    let k = 0;
    while (out.length < 4 && k < 40) {
      k++;
      const v = typeof o.ans === "number" ? o.ans * pick([0.5, 0.75, 1.25, 1.5, 2, 0.9, 1.1]) + (o.int ? pick([-2, -1, 1, 2]) : 0) : null;
      if (v === null) break;
      const s = fmt(o.int ? Math.max(0, Math.round(v)) : v);
      if (!seen.has(s)) { seen.add(s); out.push(s); }
    }
    return { t: o.t, sub: o.sub, q: o.q, o: out, a: 0, e: o.e, d: o.d || 2 };
  }

  const TYPES = [
    // ——— Tema 5 ———
    { k: "amdahl", t: "PAR", n: "Ley de Amdahl", f() {
      const f = pick([0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95]), p = pick([2, 4, 8, 16, 32]);
      const S = 1 / ((1 - f) + f / p);
      return build({ t: "PAR", sub: "Amdahl", d: 2,
        q: `Un programa es paralelizable en un ${nf(f * 100)} % y se ejecuta con ${p} procesadores. Según la ley de Amdahl, ¿qué ganancia obtiene?`,
        ans: S, bad: [p, 1 / (1 - f), 1 / (f + (1 - f) / p), f * p], fmt: v => nf(v) + "×",
        e: `S = 1 / ((1 − f) + f/p) = 1 / (${nf(1 - f)} + ${nf(f)}/${p}) = 1 / ${nf((1 - f) + f / p, 4)} ≈ ${nf(S)}. Trampas: ${p}× sería el caso ideal sin parte secuencial y ${nf(1 / (1 - f))}× el techo con infinitos procesadores.` }); } },
    { k: "techo", t: "PAR", n: "Techo de Amdahl", f() {
      const s = pick([2, 4, 5, 8, 10, 20, 25]);
      return build({ t: "PAR", sub: "Amdahl", d: 1,
        q: `El ${nf(s)} % de un programa es secuencial. ¿Cuál es la ganancia máxima posible aunque se usen infinitos procesadores?`,
        ans: 100 / s, bad: [100 - s, (100 - s) / s, 1 / (1 - s / 100)], fmt: v => nf(v) + "×",
        e: `S ≤ 1 / (1 − f) = 1 / ${nf(s / 100)} = ${nf(100 / s)}. La parte secuencial tarda lo mismo con más procesadores.` }); } },
    { k: "cpi", t: "PAR", n: "CPI ponderado", f() {
      const c = [pick([1, 2]), pick([2, 3, 4]), pick([4, 5, 6])];
      const p1 = pick([30, 40, 45, 50, 55]), p2 = pick([20, 25, 30, 35]); const p3 = 100 - p1 - p2;
      if (p3 <= 0) return this.f();
      const cpi = (p1 * c[0] + p2 * c[1] + p3 * c[2]) / 100;
      return build({ t: "PAR", sub: "Rendimiento", d: 2,
        q: `Un programa tiene un ${p1} % de instrucciones de ${c[0]} ciclo${c[0] > 1 ? "s" : ""}, un ${p2} % de ${c[1]} ciclos y un ${p3} % de ${c[2]} ciclos. ¿Cuál es su CPI?`,
        ans: cpi, bad: [(c[0] + c[1] + c[2]) / 3, (p3 * c[0] + p2 * c[1] + p1 * c[2]) / 100, c[2], cpi + 1], fmt: v => nf(v),
        e: `CPI = Σ(frecuencia · ciclos) = ${nf(p1 / 100)}·${c[0]} + ${nf(p2 / 100)}·${c[1]} + ${nf(p3 / 100)}·${c[2]} = ${nf(cpi)}. La media simple (${nf((c[0] + c[1] + c[2]) / 3)}) ignora las frecuencias.` }); } },
    { k: "mips", t: "PAR", n: "MIPS y tiempo de CPU", f() {
      const F = pick([800, 1000, 1500, 2000, 2500, 3000, 3500, 4000]), cpi = pick([1.25, 1.5, 2, 2.5, 4]);
      if (Math.random() < 0.5) {
        const m = F / cpi;
        return build({ t: "PAR", sub: "Rendimiento", d: 1,
          q: `Un procesador a ${F >= 1000 ? nf(F / 1000) + " GHz" : F + " MHz"} ejecuta un programa con CPI = ${nf(cpi)}. ¿Cuántos MIPS da?`,
          ans: m, bad: [F * cpi, cpi * 1000 / F, F / cpi / 1000, F], fmt: v => nf(v),
          e: `MIPS = F (MHz) / CPI = ${nf(F)} / ${nf(cpi)} = ${nf(m)}.` });
      }
      const N = pick([200, 300, 450, 600, 900, 1200]);
      const T = (N * 1e6 * cpi) / (F * 1e6);
      return build({ t: "PAR", sub: "Rendimiento", d: 2,
        q: `Un programa de ${N} millones de instrucciones con CPI = ${nf(cpi)} se ejecuta a ${F >= 1000 ? nf(F / 1000) + " GHz" : F + " MHz"}. ¿Cuánto tarda?`,
        ans: T, bad: [T * 10, (N * 1e6) / (F * 1e6 * cpi), T * 1000, (N * cpi) / F / 10], fmt: v => nf(v, 4) + " s",
        e: `T = N · CPI / F = ${N}·10⁶ · ${nf(cpi)} / ${nf(F)}·10⁶ = ${nf(T, 4)} s.` }); } },
    { k: "simd", t: "PAR", n: "Carriles SIMD", f() {
      const r = pick([["MMX", 64], ["SSE", 128], ["AVX", 256], ["AVX-512", 512]]);
      const e = pick([["bytes (8 bits)", 8], ["enteros de 16 bits", 16], ["float de 32 bits", 32], ["double de 64 bits", 64]]);
      if (e[1] > r[1]) return this.f();
      const L = r[1] / e[1];
      return build({ t: "PAR", sub: "SIMD", d: 1, int: true,
        q: `¿Cuántos ${e[0]} procesa a la vez una instrucción ${r[0]} de ${r[1]} bits?`,
        ans: L, bad: [r[1] / 8, L * 2, L / 2, e[1] / 8], fmt: v => nf(v, 0),
        e: `Carriles = ancho del registro / tamaño del dato = ${r[1]} / ${e[1]} = ${L}.` }); } },
    { k: "superseg", t: "PAR", n: "Supersegmentación", f() {
      const tau = pick([1, 2, 3, 4, 6, 8, 12]), n = pick([2, 3, 4]);
      return build({ t: "PAR", sub: "Supersegmentados", d: 2,
        q: `Un cauce tiene etapas de τ = ${tau} ns. Si se supersegmenta con grado n = ${n}, ¿cuánto dura el ciclo de reloj?`,
        ans: tau / n, bad: [tau * n, tau, tau / (n + 1), tau / n / 2], fmt: v => nf(v) + " ns",
        e: `Cada etapa se divide en ${n} subetapas y el reloj va ${n} veces más rápido: τ / n = ${tau} / ${n} = ${nf(tau / n)} ns.` }); } },
    { k: "cluster", t: "PAR", n: "Reparto en un clúster", f() {
      const p = pick([4, 8, 16, 32, 64]), N = pick([1, 2, 4, 8]) * 1000;
      return build({ t: "PAR", sub: "Clúster y MPI", d: 1, int: true,
        q: `Se suman ${nf(N)} millones de números en un clúster de ${p} nodos con SPMD: cada nodo suma su parte y la envía al nodo 0. ¿Cuántos mensajes con sumas parciales recibe el nodo 0?`,
        ans: p - 1, bad: [p, N / p, 1, 2 * (p - 1)], fmt: v => nf(v, 0),
        e: `Los ${p - 1} nodos distintos del 0 envían una suma parcial cada uno; el nodo 0 suma la suya sin enviarse nada. Cada nodo procesa ${nf(N / p)} millones.` }); } },
    // ——— Tema 4 ———
    { k: "esb", t: "IOT", n: "Conexiones con y sin ESB", f() {
      if (Math.random() < 0.6) {
        const N = R(4, 15);
        const a = (N * (N - 1)) / 2;
        return build({ t: "IOT", sub: "SOA y ESB", d: 2,
          q: `Hay que integrar ${N} aplicaciones. ¿Cuántas conexiones hacen falta como máximo punto a punto y cuántas con un ESB?`,
          ans: `${a} sin ESB y ${N} con ESB`, bad: [`${N * (N - 1)} sin ESB y ${N} con ESB`, `${N * N} sin ESB y ${2 * N} con ESB`, `${a} sin ESB y 1 con ESB`],
          e: `Punto a punto: N(N−1)/2 = ${N}·${N - 1}/2 = ${a}. Con ESB, una conexión por aplicación al bus: ${N}.` });
      }
      const M = R(2, 6), K = R(3, 7);
      return build({ t: "IOT", sub: "SOA y ESB", d: 2,
        q: `${M} aplicaciones de un lado deben hablar con ${K} del otro. ¿Cuántas conexiones hay sin ESB y con ESB?`,
        ans: `${M * K} sin ESB y ${M + K} con ESB`, bad: [`${M + K} sin ESB y ${M * K} con ESB`, `${((M + K) * (M + K - 1)) / 2} sin ESB y ${M + K} con ESB`, `${M * K} sin ESB y ${Math.max(M, K)} con ESB`, `${M * K} sin ESB y 1 con ESB`],
        e: `Como en el ejemplo de la diapositiva (3 + 3): sin ESB cada una con cada una, M × N = ${M * K}; con ESB, una por aplicación, M + N = ${M + K}.` }); } },
    { k: "mqtt", t: "IOT", n: "Códigos MQTT", f() {
      const T = [["CONNECT", 1, 0], ["CONNACK", 2, 0], ["PUBLISH", 3, 0], ["PUBACK", 4, 0], ["PUBREC", 5, 0], ["PUBREL", 6, 2], ["PUBCOMP", 7, 0], ["SUBSCRIBE", 8, 2], ["SUBACK", 9, 0], ["UNSUBSCRIBE", 10, 2], ["UNSUBACK", 11, 0], ["PINGREQ", 12, 0], ["PINGRESP", 13, 0], ["DISCONNECT", 14, 0]];
      const m = pick(T);
      const hx = v => "0x" + v.toString(16).toUpperCase().padStart(2, "0");
      const code = m[1] * 16 + m[2];
      const bits = v => v.toString(2).padStart(4, "0");
      if (Math.random() < 0.55) {
        return build({ t: "IOT", sub: "MQTT", d: 2,
          q: `${m[0]} es el tipo ${m[1]} de MQTT${m[2] ? ` y lleva obligatoriamente los indicadores ${bits(m[2])}` : ", con los 4 bits de indicadores a cero"}. ¿Qué código tiene el primer byte de la cabecera fija?`,
          ans: hx(code), bad: [hx(m[1] + m[2] * 16), hx(m[1] * 16 + (m[2] ? 0 : 2)), hx(((m[1] + 1) % 16) * 16 + m[2]), "0x" + m[1] + (m[2] || 0)],
          e: `Los 4 bits altos son el tipo y los 4 bajos los indicadores: ${bits(m[1])} ${bits(m[2])} = ${hx(code)}.` });
      }
      const others = T.filter(x => x !== m);
      const near = others.sort((a, b) => Math.abs(a[1] - m[1]) - Math.abs(b[1] - m[1]));
      return build({ t: "IOT", sub: "MQTT", d: 3,
        q: `El primer byte de un mensaje MQTT vale ${hx(code)}. ¿Qué mensaje es?`,
        ans: m[0], bad: near.slice(0, 3).map(x => x[0]),
        e: `${hx(code)} = ${bits(m[1])} ${bits(m[2])}: tipo ${m[1]} = ${m[0]}${m[2] ? ", con los indicadores 0010 obligatorios (como PUBREL, SUBSCRIBE y UNSUBSCRIBE)" : ""}.` }); } },
    { k: "lecturas", t: "IOT", n: "Lecturas de un sensor", f() {
      const s = pick([2, 5, 10, 15, 20, 30, 60]);
      return build({ t: "IOT", sub: "Arquitectura IoT", d: 1, int: true,
        q: `Un sensor IoT envía una lectura cada ${s} s. ¿Cuántas lecturas genera al día?`,
        ans: 86400 / s, bad: [1440 / s, 3600 / s, 86400 * s / 60, 86400 / s / 2], fmt: v => nf(v, 1),
        e: `Un día tiene 86.400 s: 86.400 / ${s} = ${nf(86400 / s, 1)} lecturas (el ejemplo de las diapositivas, con 10 s, da 8.640).` }); } },
    // ——— CUDA ———
    { k: "gpuh", t: "CUDA", n: "Aceleración con GPU (horas)", f() {
      const A = pick([5, 10, 15, 20, 25, 30]), P = pick([40, 50, 60, 80, 90, 120]), k = pick([4, 8, 10, 12.5, 20, 30, 50]);
      const tg = A + P / k;
      const S = (A + P) / tg;
      return build({ t: "CUDA", sub: "Problemas de rendimiento", d: 2,
        q: `Un código tarda ${A + P} h en la CPU: ${A} h no son paralelizables y ${P} h sí. Una GPU hace la parte paralelizable en ${nf(P / k)} h. ¿Qué aceleración global consigue?`,
        ans: S, bad: [k, (A + P) / A, P / tg, (A + P) / (P / k)], fmt: v => nf(v),
        e: `Con la GPU: ${A} + ${nf(P / k)} = ${nf(tg)} h → ${A + P} / ${nf(tg)} ≈ ${nf(S)}. ${nf(k)} es la aceleración de la parte paralela y ${nf((A + P) / A)} el techo aunque la GPU tardase 0 h.` }); } },
    { k: "gpuf", t: "CUDA", n: "% de GPU necesario", f() {
      const k = pick([5, 10, 20, 50]), S = pick([2, 3, 4]);
      if (S >= k) return this.f();
      const f = (1 - 1 / S) / (1 - 1 / k);
      return build({ t: "CUDA", sub: "Problemas de rendimiento", d: 3,
        q: `Una GPU acelera ${k} veces un algoritmo. ¿Qué porcentaje del tiempo debe ejecutarse en la GPU para conseguir una aceleración global de ${S}?`,
        ans: f * 100, bad: [(1 - 1 / S) * 100, (S / k) * 100, (1 / S) * 100, ((S - 1) / k) * 100], fmt: v => v.toFixed(1).replace(".", ",") + " %",
        e: `${S} = 1 / ((1 − f) + f/${k}) → 1 − f·(1 − 1/${k}) = 1/${S} → f = (1 − 1/${S}) / (1 − 1/${k}) = ${nf(f * 100, 1)} %. ${nf((1 - 1 / S) * 100, 1)} % sería con una GPU infinitamente rápida.` }); } },
    { k: "hilos1d", t: "CUDA", n: "Bloques e hilos ociosos (1D)", f() {
      const B = pick([128, 256, 512, 1024]);
      let N = R(3, 120) * B + R(1, B - 1);
      if (Math.random() < 0.3) N = R(2, 60) * 1000 + pick([0, 30, 300]);
      const nb = ceil(N / B), tot = nb * B, idle = tot - N;
      const v = R(0, 2);
      if (v === 0) return build({ t: "CUDA", sub: "Bloques e hilos", d: 1, int: true,
        q: `Un vector de ${nf(N, 0)} elementos se procesa con un hilo por elemento y bloques de ${B} hilos. ¿Cuántos bloques hay que lanzar?`,
        ans: nb, bad: [floor(N / B), nb + 1, ceil(N / 32)], fmt: x => nf(x, 0),
        e: `⌈${nf(N, 0)} / ${B}⌉ = ${nb} bloques (con ⌊⌋ quedarían ${N - floor(N / B) * B} elementos sin hilo).` });
      if (v === 1) return build({ t: "CUDA", sub: "Bloques e hilos", d: 2, int: true,
        q: `Un vector de ${nf(N, 0)} elementos se procesa con bloques de ${B} hilos y un hilo por elemento. ¿Cuántos hilos se lanzan en total?`,
        ans: tot, bad: [N, floor(N / B) * B, (nb + 1) * B], fmt: x => nf(x, 0),
        e: `${nb} bloques (⌈${nf(N, 0)} / ${B}⌉) × ${B} = ${nf(tot, 0)} hilos.` });
      return build({ t: "CUDA", sub: "Bloques e hilos", d: 2, int: true,
        q: `Un vector de ${nf(N, 0)} elementos se procesa con bloques de ${B} hilos y un hilo por elemento. ¿Cuántos hilos quedan ociosos?`,
        ans: idle, bad: [N % B, B, 0, B - idle + B], fmt: x => nf(x, 0),
        e: `${nb} × ${B} = ${nf(tot, 0)} hilos; ${nf(tot, 0)} − ${nf(N, 0)} = ${nf(idle, 0)} ociosos (deben comprobar i < N).` }); } },
    { k: "hilos2d", t: "CUDA", n: "Malla 2D para una imagen", f() {
      const b = pick([8, 16, 32]);
      let W = R(10, 120) * 10 + pick([0, 5]), H = R(10, 120) * 10 + pick([0, 5]);
      if (W % b === 0) W += pick([5, 10, 30]);
      if (H % b === 0) H += pick([5, 10, 30]);
      const gx = ceil(W / b), gy = ceil(H / b);
      const idle = gx * b * gy * b - W * H;
      if (Math.random() < 0.5) return build({ t: "CUDA", sub: "Bloques e hilos", d: 2,
        q: `Imagen de ${W} × ${H} píxeles (ancho × alto), un hilo por píxel y bloques de ${b} × ${b}. ¿Qué malla (gridDim.x × gridDim.y) hay que lanzar?`,
        ans: `${gx} × ${gy}`, bad: [`${floor(W / b)} × ${floor(H / b)}`, `${gy} × ${gx}`, `${gx} × ${floor(H / b)}`, `${floor(W / b)} × ${gy}`, `${gx + 1} × ${gy + 1}`],
        e: `⌈${W}/${b}⌉ = ${gx} y ⌈${H}/${b}⌉ = ${gy}. Con ⌊⌋ quedarían píxeles sin hilo; gridDim.x va con el ancho.` });
      return build({ t: "CUDA", sub: "Bloques e hilos", d: 3, int: true,
        q: `Imagen de ${W} × ${H} píxeles, un hilo por píxel y bloques de ${b} × ${b}. ¿Cuántos hilos quedan ociosos?`,
        ans: idle, bad: [(gx * b - W) * (gy * b - H), (gx * b - W) * H + (gy * b - H) * W, (gx * b - W) + (gy * b - H)], fmt: x => nf(x, 0),
        e: `Malla ${gx} × ${gy} → ${gx * b} × ${gy * b} = ${nf(gx * b * gy * b, 0)} hilos; menos ${nf(W * H, 0)} píxeles = ${nf(idle, 0)} ociosos. Error típico: multiplicar solo los márgenes.` }); } },
    { k: "ocupa", t: "CUDA", n: "Ocupación del SM", f() {
      const A = pick([["G80", 512, 768, 8], ["GT200", 512, 1024, 8], ["Fermi", 1024, 1536, 8], ["una GPU", 1024, 2048, 16], ["una GPU", 1024, 2048, 32]]);
      const b = pick([32, 64, 96, 128, 192, 256, 384, 512, 768, 1024]);
      const desc = `${A[0] === "una GPU" ? "Una GPU" : "La arquitectura " + A[0]} admite ${A[1]} hilos por bloque, ${nf(A[2], 0)} hilos por SM y ${A[3]} bloques por SM`;
      const NO = "0: el bloque no se puede lanzar";
      const H = x => nf(x, 0) + " hilos";
      if (b > A[1]) return build({ t: "CUDA", sub: "Ocupación", d: 3,
        q: `${desc}. Con bloques de ${b} hilos, ¿cuántos hilos hay activos en cada SM?`,
        ans: NO, bad: [H(A[2]), H(A[1]), H(Math.min(A[3] * b, A[2])), H(floor(A[2] / A[1]) * A[1]), H(A[3] * 32)],
        e: `${b} > ${A[1]} hilos por bloque: el kernel ni se lanza (como el estudiante de la sesión 2 con 1024 hilos en G80).` });
      const nbk = Math.min(A[3], floor(A[2] / b)), act = nbk * b;
      const bad = [...new Set([A[2], A[3] * b, floor(A[2] / b) * b, b, act / 2, A[1]])].filter(x => x !== act && x > 0).map(H);
      return build({ t: "CUDA", sub: "Ocupación", d: 3,
        q: `${desc}. Con bloques de ${b} hilos, ¿cuántos hilos hay activos en cada SM?`,
        ans: H(act), bad: [bad[0], NO].concat(bad.slice(1)),
        e: `Bloques = mín(${A[3]}, ⌊${nf(A[2], 0)}/${b}⌋) = ${nbk} → ${nbk} × ${b} = ${nf(act, 0)} hilos (${Math.round(100 * act / A[2])} % de ocupación).` }); } },
    { k: "warps", t: "CUDA", n: "Warps y lanes perdidos", f() {
      const b = R(1, 31) * 32 + pick([0, R(1, 31)]);
      const w = ceil(b / 32), lost = w * 32 - b;
      if (Math.random() < 0.5) return build({ t: "CUDA", sub: "Warps", d: 1, int: true,
        q: `Un bloque de ${b} hilos, ¿cuántos warps ocupa?`,
        ans: w, bad: [floor(b / 32), w + 1, ceil(b / 64), b % 32], fmt: x => nf(x, 0),
        e: `⌈${b} / 32⌉ = ${w} warps.` });
      return build({ t: "CUDA", sub: "Warps", d: 2, int: true,
        q: `Un bloque tiene ${b} hilos. ¿Cuántos lanes de sus warps quedan sin usar?`,
        ans: lost, bad: [b % 32, 32 - lost, 32, 0], fmt: x => nf(x, 0),
        e: `${w} warps = ${w * 32} lanes; ${w * 32} − ${b} = ${lost}${lost ? "" : " (el bloque es múltiplo de 32)"}.` }); } },
    { k: "copias", t: "CUDA", n: "Copias de una variable", f() {
      const G = pick([16, 32, 64, 128, 256]), B = pick([64, 128, 256, 512]);
      const v = R(0, 2);
      if (v === 0) return build({ t: "CUDA", sub: "Memoria compartida", d: 2, int: true,
        q: `Un kernel se lanza con ${G} bloques de ${B} hilos y declara una variable local int a. ¿Cuántas copias de a hay durante la ejecución?`,
        ans: G * B, bad: [G, B, 1], fmt: x => nf(x, 0),
        e: `Una variable local (registro) es privada de cada hilo: ${G} × ${B} = ${nf(G * B, 0)} copias.` });
      if (v === 1) return build({ t: "CUDA", sub: "Memoria compartida", d: 2, int: true,
        q: `Un kernel se lanza con ${G} bloques de ${B} hilos y declara __shared__ int s. ¿Cuántas copias de s hay durante la ejecución?`,
        ans: G, bad: [G * B, B, 1], fmt: x => nf(x, 0),
        e: `La memoria compartida es por bloque: una copia por bloque, ${G}.` });
      const K = pick([B, 2 * B, B / 2]);
      return build({ t: "CUDA", sub: "Memoria compartida", d: 3, int: true,
        q: `Un kernel se lanza con ${G} bloques de ${B} hilos y declara __shared__ float buf[${K}]. ¿Cuántos float de memoria compartida se reservan en total?`,
        ans: G * K, bad: [K, G * B * K, B * K], fmt: x => nf(x, 0),
        e: `Un array por bloque: ${G} × ${K} = ${nf(G * K, 0)} float. Si fuera local, sería uno por hilo.` }); } },
    { k: "idx2d", t: "CUDA", n: "Índice global 2D", f() {
      const bx = pick([8, 16, 32]), by = bx === 32 ? pick([8, 16, 32]) : bx;
      const W = pick([256, 512, 640, 800, 1024, 1280, 1920]);
      const Bx = R(0, floor(W / bx) - 1), By = R(0, 20), tx = R(0, bx - 1), ty = R(0, by - 1);
      const col = Bx * bx + tx, row = By * by + ty, idx = row * W + col;
      return build({ t: "CUDA", sub: "Índices", d: 3, int: true,
        q: `Kernel 2D sobre una imagen de ${W} píxeles de ancho con bloques de ${bx} × ${by}. ¿Qué índice lineal le toca al hilo threadIdx = (${tx}, ${ty}) del bloque blockIdx = (${Bx}, ${By})?`,
        ans: idx, bad: [col * W + row, (By + ty) * W + (Bx + tx), ty * W + tx + By * by + Bx * bx, row * bx + col], fmt: x => nf(x, 0),
        e: `col = ${Bx}·${bx} + ${tx} = ${col}; fila = ${By}·${by} + ${ty} = ${row}; idx = fila·ancho + col = ${row}·${W} + ${col} = ${nf(idx, 0)}.` }); } },
    { k: "idx1d", t: "CUDA", n: "Índice global 1D", f() {
      const B = pick([64, 128, 256, 512, 1024]), b = R(1, 60), t = R(0, B - 1);
      return build({ t: "CUDA", sub: "Índices", d: 1, int: true,
        q: `En un kernel 1D con bloques de ${B} hilos, ¿qué índice global tiene el hilo threadIdx.x = ${t} del bloque blockIdx.x = ${b}?`,
        ans: b * B + t, bad: [b + t, t * B + b, (b + 1) * B + t, b * t], fmt: x => nf(x, 0),
        e: `i = blockIdx.x · blockDim.x + threadIdx.x = ${b}·${B} + ${t} = ${nf(b * B + t, 0)}.` }); } },
    { k: "regs", t: "CUDA", n: "Registros por hilo", f() {
      const A = pick([[65536, 2048, "64 K"], [32768, 1536, "32 K"], [65536, 1024, "64 K"]]);
      const r = pick([16, 32, 64, 128]);
      const act = Math.min(A[1], floor(A[0] / r));
      return build({ t: "CUDA", sub: "Rendimiento de memoria", d: 3, int: true,
        q: `Un SM tiene ${A[2]} registros (${nf(A[0], 0)}) y admite ${nf(A[1], 0)} hilos. Si un kernel necesita ${r} registros por hilo, ¿cuántos hilos pueden estar activos a la vez en el SM (sin tener en cuenta otros límites)?`,
        ans: act, bad: [A[1], floor(A[0] / r) === act ? floor(A[0] / (r * 2)) : floor(A[0] / r), A[0] / A[1], r * 32], fmt: x => nf(x, 0),
        e: `Por registros caben ⌊${nf(A[0], 0)} / ${r}⌋ = ${nf(floor(A[0] / r), 0)} hilos; el SM admite ${nf(A[1], 0)}: el mínimo es ${nf(act, 0)}. Si se pasan, register spilling o menos hilos.` }); } }
  ];

  let seq = 0;
  function make(k) {
    const T = TYPES.find(x => x.k === k) || pick(TYPES);
    const q = T.f();
    seq++;
    return Object.assign(q, { id: `GEN-${T.k}-${Date.now().toString(36)}${seq}`, gen: T.k, src: ["GEN"], fix: false, meta: [], ex: 0 });
  }
  function mix(n, temas, kinds) {
    const pool = TYPES.filter(t => (!temas || temas.includes(t.t)) && (!kinds || kinds.includes(t.k)));
    if (!pool.length) return [];
    const out = [];
    let bag = [];
    for (let i = 0; i < n; i++) {
      if (!bag.length) bag = pool.slice().sort(() => Math.random() - 0.5);
      out.push(make(bag.pop().k));
    }
    return out;
  }
  window.GEN = { TYPES, make, mix };
})();
