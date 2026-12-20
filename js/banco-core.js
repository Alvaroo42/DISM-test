// Núcleo del banco: se carga antes que los ficheros de preguntas
(function () {
  // Opciones «meta» que van siempre al final: «Ninguna de las anteriores», «Todas son correctas», «Marca ésta si…»
  var META = /^(marca (é|e)sta si .*|(todas|todos|ninguna|ninguno)( de)?( las| los)?( anteriores| respuestas anteriores| otras)?( son| es)?( correctas?| ciertas?| verdaderas?| falsas?| incorrectas?| válidas?)?\.?)$/i;
  var cnt = {};
  window.B = {
    preguntas: [],
    chuleta: [],
    // Fila: [fuente, enunciado, opciones, índice correcta, explicación, dificultad 1-3, apartado, extra]
    // extra (opcional): { fix: 1 } no baraja las opciones · { ex: n } orden en el examen de enero de 2026
    add: function (tema, filas) {
      var self = this;
      filas.forEach(function (r) {
        var o = r[2], x = r[7] || {};
        cnt[tema] = (cnt[tema] || 0) + 1;
        if (r[3] < 0 || r[3] >= o.length) throw new Error("Índice de respuesta fuera de rango: " + r[1]);
        self.preguntas.push({
          id: tema + "-" + String(cnt[tema]).padStart(3, "0"),
          t: tema,
          src: r[0].split(","),
          q: r[1],
          o: o,
          a: r[3],
          e: r[4] || "",
          d: r[5] || 2,
          sub: r[6] || "",
          fix: !!x.fix || o.length === 2,
          ex: x.ex || 0,
          meta: o.map(function (s, k) { return META.test(s.trim()) ? k : -1; }).filter(function (k) { return k >= 0; })
        });
      });
    },
    resumen: function (tema, filas) { this.chuleta.push({ t: tema, f: filas }); }
  };
})();
