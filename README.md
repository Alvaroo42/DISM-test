# DISM · Parcial 2 · Practica el test

Web para preparar el test del Parcial 2 de **Dispositivos e Infraestructuras para Sistemas Multimedia** (3.º de Ingeniería Multimedia, Universidad de Alicante). Examen: martes 19 de enero de 2027.

Abrir: https://alvaroo42.github.io/dism-test/

## Qué tiene

- **Simulacro**: reparto por temas como el examen de enero de 2026, con tiempo, penalización opcional, hoja de respuestas y nota solo al entregar. Modo «más difícil que el examen».
- **Enero 2026**: las 27 preguntas reales del Parcial 2 del curso pasado, en su orden, en modo examen o con corrección.
- **Práctica**: corrección y explicación al momento; filtra por tema, origen (examen 2026, exámenes anteriores, diapositivas, cálculos) y dificultad.
- **Cálculos generados**: 20 tipos (Amdahl, hilos ociosos, malla 2D, ocupación del SM, warps, copias en memoria compartida, índices, registros, CPI, MIPS, SIMD, MQTT, ESB…) con números nuevos en cada intento y trampas basadas en errores típicos.
- **Todas**: el banco completo, guardando por dónde vas.
- **Por temas y apartados**, **Falladas** (vuelven hasta acertarlas dos veces seguidas), **Chuleta** y **Progreso** con copia de seguridad.

Las opciones se barajan en cada intento y el banco está equilibrado para que la opción correcta no sea la más larga.

## Banco

| Tema | Clave |
|---|---|
| CUDA (sesiones 1–3 y problemas) | `CUDA` |
| Procesadores (SoC, Arm, RISC-V, GPU) | `PRO` |
| IoT y servicios | `IOT` |
| Arquitecturas paralelas (Tema 5) | `PAR` |
| Android e iOS | `SOM` |
| Telefonía móvil 2G–6G | `TEL` |
| Repaso del 1.er parcial | `REP` |

Orígenes: `E26` examen de enero de 2026 · `DP` exámenes anteriores · `D` diapositivas 2026-27 · `EJ` cálculo · `PR` boletines de problemas de CUDA · `ANT` temario antiguo · `ADP` opciones reconstruidas.

Formato de cada fila en `js/data/*.js`:

```js
[fuente, enunciado, [opciones], índiceCorrecta, explicación, dificultad 1-3, apartado, {fix, ex}]
```

Sin dependencias ni compilación: HTML, CSS y JavaScript. El progreso se guarda en `localStorage`.
