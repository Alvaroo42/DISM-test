// Chuleta del Parcial 2 de DISM (diapositivas 2026-27). `texto` se muestra como fórmula.
B.resumen("CUDA", [
  ["Moore", "1965: los transistores se duplican cada `12 meses`; 1975: lo corrige a cada `24 meses`. Los «18 meses» son la versión popular (aparece en exámenes antiguos). Problemas: efecto túnel, consumo y calor → multinúcleo."],
  ["Historia GPU", "GeForce 256: «primera GPU» (T&L en un chip). GeForce 3: shaders de vértices y píxeles programables. Antes de CUDA (Cg, GLSL): curva de OpenGL/DirectX, float/double no garantizados, sin depuración. CUDA llega con la GeForce 8800 GTX."],
  ["CPU frente a GPU", "CPU: latencia baja (cachés grandes, control complejo con predicción de saltos y forwarding, ALU complejas). GPU: ancho de banda (cachés pequeñas, control simple, muchas ALU simples muy segmentadas, muchos hilos ligeros para ocultar latencias). RTX 4080: `9.728 núcleos = 76 SM × 128`."],
  ["Streaming Multiprocessor", "Scheduler, CUDA cores, unidades load-store, SFU (funciones especiales), memoria compartida, caché de texturas y registros. La memoria global (DRAM) está fuera del SM."],
  ["Stack CUDA", "Aplicación → bibliotecas (cuFFT, cuBLAS) → CUDA Runtime → Driver API → driver. Alternativas: OpenCL (Khronos, abierto), SYCL, Intel DPC++."],
  ["Jerarquía de hilos", "Kernel = función que ejecuta cada hilo · hilo · bloque (1D/2D/3D, en un único SM) · grid = todos los bloques. Variables: `gridDim`, `blockDim`, `blockIdx`, `threadIdx`. Warp = 32 hilos = unidad de ejecución (la sesión 1 llama al hilo «unidad de ejecución»: trampa)."],
  ["Índices", "1D: `i = blockIdx.x·blockDim.x + threadIdx.x`. Total de hilos: `gridDim.x·blockDim.x`. 2D: `col = blockIdx.x·blockDim.x + threadIdx.x`, `fila = blockIdx.y·blockDim.y + threadIdx.y`, `idx = fila·ancho + col`. 3D: `idx = x + y·Nx + z·Nx·Ny`."],
  ["Lanzamiento", "`kernel<<<malla, bloque, compartida_bytes, stream>>>(args)` (los dos últimos opcionales). Driver API: `cuLaunchKernel` con X, Y, Z sueltos. El lanzamiento es asíncrono; `cudaMemcpy` y `cudaDeviceSynchronize` bloquean al host. Sin memoria virtual ni swapping: out of memory."],
  ["Flujo del host", "Inicializar GPU → reservar (host y device) → copiar host→device → lanzar kernel → copiar device→host → (repetir) → liberar."],
  ["Bloques e hilos ociosos", "`bloques = ⌈N / tamBloque⌉`, `hilos = bloques·tamBloque`, `ociosos = hilos − N`. Con bloques no múltiplos de 32 se desperdician lanes: `warps = ⌈b/32⌉`, lanes perdidos `= 32·warps − b`."],
  ["Ocupación del SM", "Bloques activos `= mín(máx bloques/SM, ⌊máx hilos/SM ÷ b⌋)` (y además b ≤ máx hilos/bloque). Hilos activos = bloques·b. G80: 512 hilos/bloque, 768/SM, 8 bloques/SM. GT200: 512/bloque, 1024/SM, 8 bloques. Fermi: 1024/bloque, 1536/SM, 8 bloques/SM."],
  ["Escalabilidad transparente", "Los bloques son independientes y se reparten entre los SM: con más SM, menos «rondas» y más velocidad sin tocar el código."],
  ["Sincronización y divergencia", "Dentro del bloque: barreras (`__syncthreads()`), atómicas y memoria compartida. Bloques distintos no se sincronizan. Divergencia: hilos del MISMO warp por ramas distintas → se serializan. `threadIdx.x / 32` no diverge; `threadIdx.x > 2` sí. Predicado: if/else corto sin saltos."],
  ["Tiempos", "Reloj de CPU: hace falta `cudaDeviceSynchronize()` antes de t1. Eventos: Create → Record(ini) → kernel → Record(fin) → Synchronize(fin) → ElapsedTime (en ms). Streams: colas que solapan copias y kernels."],
  ["Memorias", "Registros: por hilo, latencia mínima. Local: por hilo, en DRAM, cacheable L1/L2 (spilling). Compartida: por bloque, en el SM. Global: todo el grid, alta latencia, `cudaMalloc/cudaMemcpy`. Constante (`__constant__`, `cudaMemcpyToSymbol`) y texturas: solo lectura para los hilos."],
  ["Copias de una variable", "Variable local (registro): una copia por hilo → `bloques·hilos`. Variable `__shared__`: una copia por bloque → `bloques`. Global: una sola."],
  ["Pascal (GTX 1080) por SM", "`64 K registros`, `96 KiB` compartida, `48 KiB` L1, `16 KiB` constantes, `2048 hilos` → 32 registros por hilo a plena ocupación."],
  ["Compartida dinámica", "`extern __shared__ float s[];` y el tamaño en bytes como 3.er parámetro. Patrón: declarar → copiar de global → `__syncthreads()` → usar. Ventaja falsa típica: «la gestiona la CPU» o «comunica bloques distintos»."],
  ["Acceso coalescente", "Hilos consecutivos → posiciones consecutivas: `x[tid]`. Malo: `x[tid·100]`, aleatorio."],
  ["Amdahl en GPU", "`S = 1 / ((1 − f) + f/k)`; techo `1/(1 − f)`. Depende más del % de tiempo en el kernel que del número de núcleos. Aceleraciones típicas: 25–100× (datos y control adaptados) y 100–500× (código malo para CPU y optimizado en GPU)."]
]);
B.resumen("PRO", [
  ["SoC", "CPU, GPU, módem, DSP, ISP… en un chip. Ventajas: menor tamaño, consumo y coste en volumen; más rendimiento (menor retardo de propagación y de puerta); menos de 2 V. Limitación: no se puede actualizar un componente. La RAM va en módulos aparte."],
  ["Procesador de aplicaciones", "Es donde ocurre el procesamiento multimedia (CPU + GPU en el SoC), separado del de banda base (módem)."],
  ["x86 frente a Arm", "x86: CISC, longitud variable, internamente traduce a microoperaciones RISC; licencia cerrada (Intel, AMD). Arm: RISC, bajo consumo, se licencia (cuota inicial + por chip). RISC-V: ISA abierta, sin licencia."],
  ["Historia Arm", "1983 Acorn (sustituir al 6502). Arm2: instrucción MAC (DSP), 30.000 transistores. Arm11 (Armv6, primer iPhone): SIMD; Arm1176 + TrustZone. Armv7: familia Cortex, Thumb-2 y Neon. Armv8-A: 64 bits (AArch64 + AArch32)."],
  ["Perfiles Cortex", "A (aplicaciones: MMU, Neon, VFP, TrustZone, big.LITTLE, LPAE) · R (tiempo real: tolerancia a fallos, módems, discos) · M (microcontroladores: pipeline de 3 etapas, determinista, bajo consumo, Thumb-2; el más usado en embebidos)."],
  ["big.LITTLE y DynamIQ", "big.LITTLE: núcleos grandes y pequeños en clústeres separados. DynamIQ: núcleos distintos en el MISMO clúster, con DSU (caché L3 compartida). Respuesta de test: máximo `8` núcleos por clúster (DSU-110 llega a 12 y DSU-120 a 14)."],
  ["Neon y LPAE", "Neon: SIMD de 64 y 128 bits (entera y coma flotante), 2–4× la SIMD de Armv6. LPAE: hasta 1 TB de memoria física en Armv7-A de 32 bits."],
  ["Intel Atom", "x86 de bajo consumo (2008) para móviles; hoy en redes y sistemas embebidos."],
  ["RISC-V", "Berkeley (2010); hoy RISC-V International (Suiza, sin ánimo de lucro). ISA abierta para diseñar SoC propios. Motores: IA y edge con extensión vectorial RVV. DARE: proyecto europeo (240 M€, 38 socios)."],
  ["GPU", "Nacen para gráficos 3D. GPGPU: cualquier cálculo. Más núcleos y más simples que la CPU, frecuencia MENOR. Bloques: SM (NVIDIA) y CU (AMD). Móviles: Adreno (de Imageon de ATI), Mali (Arm), PowerVR."],
  ["SoC comerciales", "Apple A11 Bionic: 6 núcleos (2 Monsoon + 4 Mistral) y GPU propia de 3 núcleos. Qualcomm Snapdragon (Kryo + Adreno), Samsung Exynos, MediaTek."]
]);
B.resumen("PAR", [
  ["Muros", "Potencia (calor: frecuencia estancada en 3–5 GHz desde ~2005), memoria (la RAM va más lenta que la CPU), ILP (cada vez menos paralelismo extraíble) y tamaño (efecto túnel)."],
  ["Proceso, hilo, concurrencia", "Proceso: memoria y recursos propios. Hilos: comparten la memoria del proceso, cambiar entre ellos es barato. Concurrencia: se turnan; paralelismo: a la vez en varias unidades. La multiprogramación es concurrencia."],
  ["Rendimiento", "`T = N · CPI · τ = N · CPI / F`. `MIPS = F(MHz) / CPI`. CPI ponderado: `Σ (% · ciclos)` (no la media simple). Para comparar: benchmarks (SPEC CPU 2017), no MIPS ni frecuencia."],
  ["Amdahl", "`S = 1 / ((1 − f) + f/p)` y `S ≤ 1/(1 − f)`. Hay que reducir la parte secuencial."],
  ["Segmentación", "Paralelismo temporal (varias instrucciones en etapas distintas). Típica de RISC. Riesgos: estructurales (parada o duplicar recurso), de datos (forwarding) y de control (predicción, salto retardado). Dependencia de procedimiento = de control."],
  ["RAW, WAW, WAR", "RAW: leer después de escribir (verdadera). WAW: escribir tras escribir (salida). WAR: escribir tras leer (antidependencia). WAW y WAR se quitan con renombrado de registros (o, más caro, memoria alternativa)."],
  ["Superescalar", "Replica cauces: grado m → hasta m instrucciones por ciclo (CPI < 1). Hoy ~6 (Golden Cove) y ~8 (Zen 5, Apple M). Exámenes antiguos dicen «3 o 4». Más circuitería → más calor → limita la frecuencia."],
  ["Supersegmentado", "Divide cada etapa en n subetapas y usa un reloj n veces más rápido: `τ_reloj = τ / n`. Varios ciclos de reloj por etapa."],
  ["VLIW", "El compilador empaqueta operaciones independientes en una instrucción larga. HW más simple y menor consumo (bueno para DSP y embebidos). Inconvenientes: compilador complejo, recompilar al cambiar el HW, NOP que inflan el código."],
  ["Flynn", "SISD (monoprocesador, aunque sea superescalar), SIMD (vectoriales, MMX/SSE/AVX, GPU), MISD (casi vacía), MIMD (multiprocesadores y multicomputadores)."],
  ["SIMD", "Carriles = `ancho del registro / tamaño del dato` (AVX-512 con float: 16). MMX 64 bits, SSE 128, AVX 256, AVX-512. SVE y RVV: ancho variable (128–2048). Rinde poco con saltos divergentes, dependencias y datos dispersos. SIMT (GPU): warps de 32."],
  ["Memoria compartida", "UMA (mismo tiempo de acceso, SMP), NUMA (más rápido a la local; servidores multisocket = ccNUMA), COMA (la memoria local actúa de caché). Fuertemente acoplados: escalabilidad limitada por el ancho de banda de memoria."],
  ["Clúster", "Multicomputador débilmente acoplado: nodos con memoria propia unidos por red, paso de mensajes (MPI). Alta disponibilidad, balanceo, escalabilidad. Modelo SPMD: mismo programa, datos según el rank. Pasos: dividir → calcular → comunicar → combinar."]
]);
B.resumen("IOT", [
  ["IoT", "Kevin Ashton (MIT, 1999). 3 capas: dispositivos (sensor, ADC, MCU, radio; FreeRTOS/Zephyr) → redes (gateway: traduce, filtra en el borde y protege; Linux embebido) → nube (recepción, analítica, mantenimiento predictivo, apps)."],
  ["Big Data", "5 V: volumen, velocidad, variedad, veracidad, valor. Datos estructurados, semiestructurados (JSON, XML) y no estructurados. Unidades GB → TB → PB → EB → ZB. Fuentes: web, M2M (RFID, GPS, medidores: lo propio de IoT), transaccionales, biométricos, generados por personas."],
  ["MOM", "Mensajería asíncrona, desacoplada y persistente. Cola: punto a punto 1:1 (cada mensaje, un consumidor). Topic: publicación/suscripción 1:N."],
  ["MQTT", "IBM 1999 → OASIS 2013 → ISO/IEC 20922 2016. Broker central en estrella sobre TCP. CONNECT → CONNACK → SUBSCRIBE → SUBACK → PUBLISH → DISCONNECT; PINGREQ/PINGRESP mantienen viva la conexión."],
  ["Cabecera MQTT", "Fija de 2 a 5 bytes: tipo (4 bits) + indicadores (4 bits) + longitud restante (1–4 bytes). Primer byte = `tipo·16 + indicadores`: CONNECT `0x10`, CONNACK `0x20`, PUBLISH `0x30`, PUBACK `0x40`, PUBREL `0x62`, SUBSCRIBE `0x82`, SUBACK `0x90`, PINGRESP `0xD0`, DISCONNECT `0xE0`. Payload máximo 256 MB."],
  ["QoS", "0: como máximo una vez (PUBLISH). 1: al menos una (PUBLISH + PUBACK, puede duplicar). 2: exactamente una (PUBLISH + PUBREC + PUBREL + PUBCOMP). TLS en `8883`; sin cifrar `1883`."],
  ["SOAP frente a REST", "SOAP: XML, contrato WSDL, tipado fuerte, WS-Security, independiente del transporte, síncrono o asíncrono con estado; Envelope (Header opcional + Body). REST: Fielding 2000, URI + GET/POST/PUT/DELETE, JSON o XML, OpenAPI, síncrono y sin estado, HTTPS."],
  ["SOA y ESB", "SOA es una arquitectura (registro, proveedor, consumidor); SOAP, un protocolo. ESB: enruta, transforma y asegura. Conexiones: sin ESB hasta `N(N−1)/2`, con ESB `N`. Ejemplo 3 + 3: `M·N = 9` frente a `M + N = 6`."],
  ["Microservicios", "Fowler y Lewis (2014); Amazon, Netflix, eBay, PayPal. Cada servicio se despliega y escala solo; más complejidad. Docker + Kubernetes. El servicio web es la tecnología; el microservicio, el estilo de diseño."],
  ["gRPC y GraphQL", "~2015, complementan a REST. gRPC (Google): HTTP/2 + Protocol Buffers + .proto, entre microservicios. GraphQL (Facebook): un endpoint, el cliente elige los campos."]
]);
B.resumen("TEL", [
  ["GSM (2G)", "Voz 13,6 kbps, datos 9,6 kbps. Códecs FR, HR, EFR, AMR. MS (ME con IMEI + SIM) · BSS (BTS + BSC) · NSS (MSC, HLR, VLR, EIR, AuC, GMSC, SMSC) · OSS. Interfaces Um (MS–BTS), Abis (BTS–BSC), A (BSC–MSC)."],
  ["Bases de datos", "HLR: todos los abonados y dónde están. VLR: copia parcial con los de su Location Area. EIR: IMEI y listas negras. AuC: claves. GMSC: recibe llamadas de fuera y pregunta al HLR. MSRN: número temporal para encaminar llamadas y SMS entrantes."],
  ["Procedimientos", "IMSI Attach (al encender; VLR pide copia al HLR). IMSI Detach (sin confirmación de la red). Location Update (lo detecta el MÓVIL por el código de LA del broadcast)."],
  ["GPRS y EDGE", "Paquetes sobre TDMA, tarifa por volumen, always connected. Terminal 4+1 = 4 slots de bajada y 1 de subida. Clases A (simultáneo), B (no simultáneo, la mayoría), C (manual)."],
  ["3G UMTS", "W-CDMA en 5 MHz. 144 kbps / 384 kbps / 2 Mbps. HSDPA 14,4 y HSUPA 5,76 Mbps. UE (ME + USIM) · UTRAN (Nodo B + RNC) · CN (MSC/VLR, GMSC, SGSN, GGSN, HLR). Autenticación mutua."],
  ["4G LTE", "OFDMA bajada, SC-FDMA subida. Todo IP: voz por VoLTE o CS Fallback. E-UTRAN solo eNodeB. EPC: MME (control), S-GW (datos), P-GW (salida a Internet), HSS, PCRF. Para la ITU el 4G real es LTE-Advanced (1 Gbps / 100 Mbps)."],
  ["LTE-A y WiMAX", "Carrier aggregation hasta 100 MHz (5 × 20). 800 MHz alcance; 1800/2600 capacidad. WiMAX: trama 5 ms (LTE 10 ms), 120 km/h (LTE 500), no compatible con 2G/3G."],
  ["5G", "20 Gbps, 1 ms, 99,999 %, 1000× capacidad. Massive MIMO, beamforming, small cells, edge. Slicing: eMBB, URLLC, mMTC. Núcleo SBA: AMF, SMF, UPF, AUSF (autentica), UDM, NRF (registro de funciones), NSSF (slices), NEF. SUPI permanente, SUCI oculto."],
  ["6G", "IMT-2030: 0,1–1 ms, 1–100 millones de dispositivos/km². ISAC: comunicación y sensado integrados."],
  ["Equivalencias", "Radio: BTS/BSC → Nodo B/RNC → eNodeB → gNB. Abonados: HLR → HLR → HSS → UDM. Acceso: TDMA → W-CDMA → OFDMA/SC-FDMA."]
]);
B.resumen("SOM", [
  ["Pila Android", "De abajo arriba: kernel de Linux → HAL → librerías nativas (C/C++) y ART → framework de aplicaciones (Java/Kotlin) → aplicaciones. Cada capa usa la inferior."],
  ["Kernel y HAL", "Kernel: seguridad, memoria, procesos, red, drivers (NO el ciclo de vida de las actividades). HAL: interfaces estándar por tipo de hardware que implementa el fabricante. Project Treble: actualizar sin rehacer drivers."],
  ["Librerías nativas", "Skia (2D), OpenGL ES (3D), Stagefright/MediaCodec (códecs), Surface Manager, SQLite, SSL, FreeType y la libc derivada de la de BSD."],
  ["ART y Dalvik", "Dalvik: JIT en cada ejecución. ART: AOT al instalar (opcional en 4.4 KitKat, definitivo en 5.0 Lollipop). ART: menos CPU, más rendimiento, menos batería; a cambio la instalación es MÁS lenta. Ejecutan .dex (basados en registros). Cada app en su proceso con su VM."],
  ["Framework", "Activity Manager (ciclo de vida), Resource Manager (textos, imágenes, layouts), Content Providers (compartir datos), Notification, Location, Telephony, Package Manager."],
  ["iOS", "Core OS (memoria virtual, procesos e hilos, archivos, red de bajo nivel; Libsystem en C) → Core Services → Media → Cocoa Touch (UIKit, gestos, notificaciones). Equivalencia: Cocoa Touch + Core Services ≈ framework de Android."]
]);
B.resumen("REP", [
  ["Aplicaciones multimedia", "Alta localidad espacial y baja temporal (los datos se procesan y se descartan). Tipos pequeños (8 bits 40 %, 16 bits 51 %, 32 bits 9 %), mucho ancho de banda y paralelismo de datos."],
  ["Multiplataforma", "Cordova/PhoneGap: HTML + CSS + JS en un WebView, hardware por plugins. Xamarin: C# (no JavaScript) para apps con aspecto nativo."]
]);
B.resumen("TRAMPAS", [
  ["DynamIQ", "El test da por buena «8 núcleos como máximo». Las diapositivas citan 8, 12 (DSU-110) y 14 (DSU-120): si sale, marca 8."],
  ["Moore", "Diapositivas de CUDA: 12 → 24 meses. Exámenes antiguos de Daypo: «18 meses con coste determinado». Lee bien el enunciado."],
  ["Unidad de ejecución", "Warp = unidad de ejecución (32 hilos). Pero la sesión 1 define el hilo como «unidad de ejecución»: si piden la MÍNIMA unidad que planifica el SM, warp."],
  ["Fermi", "8 bloques por SM (no 16), 1536 hilos por SM, 1024 por bloque. Pregunta de 2026: la incorrecta era «16 bloques por SM»."],
  ["Clúster", "Débilmente acoplado (no fuertemente). Fuertemente acoplado = memoria compartida."],
  ["Superescalares", "Daypo antiguo: grado «3 o 4». Diapositivas actuales: ~6–8. Si la pregunta es del examen viejo, 3 o 4."],
  ["GPU", "Frecuencia MENOR que la CPU. La afirmación «mayor frecuencia» es la falsa."],
  ["VLIW", "La FALSA del examen fue «mayor consumo y potencia»: VLIW consume menos."],
  ["Memoria compartida CUDA", "No la gestiona la CPU: la declara el kernel y la usan los hilos del bloque."],
  ["Coherencia de caché", "Snoopy, write-broadcast y soluciones estáticas son temario antiguo (ANT): salen en Daypo, no en las diapositivas de 2026."]
]);
