// ===== CONFIGURACIÓN =====
// Duración que usa una barra si nunca le he configurado una (2 días)
const DURACION_POR_DEFECTO = 48 * 60 * 60 * 1000;

// Cuántos milisegundos tiene cada unidad
const UNIDADES = {
  horas: 60 * 60 * 1000,
  dias: 24 * 60 * 60 * 1000,
};

// Cuánto hay que mantener el dedo quieto sobre la barra antes de poder arrastrarla (milisegundos)
// Si el dedo se mueve antes de ese tiempo, se entiende que quería deslizar la página
const ESPERA_ARRASTRE = 300;

// Cuánto hay que mantener el dedo quieto sobre una tarjeta para despegarla y cambiarla de puesto
// (más largo que el de la barra: cambiar de puesto es raro, y así no se despega por accidente)
const ESPERA_MOVER = 700;

// Con el mouse no hay espera: la tarjeta se despega al moverla estos píxeles con el botón hundido
const DISTANCIA_MOUSE = 6;

// ===== TIPOS DE BARRA =====
// El tipo dice cómo se llena una barra:
// "clic":     un clic la llena entera
// "arrastre": la arrastro hasta el nivel que yo quiera
// "niveles":  la de Desarrollo: se llena arrastrando y muestra el contador de días
//             (se llama "niveles" por dentro porque así se llamaba antes; así la nube no tiene que cambiar)
// "rutina":   rutina de ejercicio con guía paso a paso (rutina.js): se arrastra como las de Desarrollo,
//             cuenta los días, y además tiene el botón "Abrir rutina"
// "conteo":   meta por conteo (ej: 6 vasos de agua): NO se vacía con el tiempo; cada toque suma 1
//             y vuelve a cero sola cada cierto tiempo (por defecto, cada día a medianoche). Ver "BARRAS POR CONTEO".
const TIPOS = {
  clic:     "Un clic",
  arrastre: "Arrastrando",
  niveles:  "Arrastrando, con contador de días",
  conteo:   "Por conteo (meta)",
  rutina:   "Rutina de ejercicio (con guía)",
};

// El tipo de las barras por conteo
const CONTEO = "conteo";

// Dice si una barra de ese tipo se llena arrastrando
function seArrastra(tipo) {
  return tipo === "arrastre" || tipo === "niveles" || tipo === "rutina";
}

// Dice si una barra de ese tipo muestra el contador de días
function cuentaDias(tipo) {
  return tipo === "niveles" || tipo === "rutina";
}

// ===== EJEMPLOS (BARRAS LISTAS PARA AGREGAR CON UN TOQUE) =====
// En la tarjeta de "Nueva barra", ordenados por tema. Los tres primeros siguen las fases del recorrido
// de Mao (Satisfacción → Desarrollo interno → Desarrollo externo): se sugiere el camino, no se obliga.
// Son solo ideas: nada se agrega solo,
// la persona escoge las que quiera (en el grupo que esté viendo) y las quita cuando quiera.
// Si ya tengo una barra con el mismo nombre, esa no aparece.
// "tipo" es opcional: si no lo pongo, se llena con un clic.
// "cantidad" y "unidad" dicen en cuánto se vacía (en las de conteo, cada cuánto vuelve a cero);
// si no las pongo, usa lo de siempre (2 días; las de conteo, 1 día).
const EJEMPLOS = {
  // Fase 1: las cosas que disfrutas (reconectan con lo que te alimenta)
  "Satisfacción": [
    { nombre: "Música",      boton: "Hice música" },
    { nombre: "Leer",        boton: "Leí" },
    { nombre: "Series",      boton: "Vi series" },
    { nombre: "Videojuegos", boton: "Jugué" },
    { nombre: "Cocinar",     boton: "Cociné" },
  ],
  // Fase 2: lo de adentro. Atrás de la tarjeta (¿Qué es esto?) explican qué las llena (voltear.js)
  "Desarrollo interno": [
    { nombre: "Superación",         boton: "Superé un reto",       tipo: "niveles", cantidad: 3, unidad: "dias" },
    { nombre: "Autonomía",          boton: "Lo hice por mi cuenta", tipo: "niveles", cantidad: 3, unidad: "dias" },
    { nombre: "Conexión emocional", boton: "Me abrí con alguien",  tipo: "niveles", cantidad: 3, unidad: "dias" },
    { nombre: "Socialización",      boton: "Compartí con alguien", tipo: "niveles", cantidad: 2, unidad: "dias" },
  ],
  // Fase 3: habilidades y retos concretos
  "Desarrollo externo": [
    { nombre: "Rutina de ejercicio", boton: "Hice la rutina", tipo: "rutina",  cantidad: 3, unidad: "dias" }, // Con guía paso a paso (rutina.js)
    { nombre: "Ejercicio",           boton: "Hice ejercicio", cantidad: 3, unidad: "dias" }, // Para quien ya tiene su rutina por fuera
    { nombre: "Aprender un idioma",  boton: "Practiqué",      tipo: "niveles", cantidad: 2, unidad: "dias" },
    { nombre: "Estudiar",            boton: "Estudié",        tipo: "niveles", cantidad: 2, unidad: "dias" },
    { nombre: "Instrumento",         boton: "Practiqué",      tipo: "niveles", cantidad: 2, unidad: "dias" },
  ],
  "Salud": [
    { nombre: "Agua",        boton: "Tomé un vaso",   tipo: "conteo", meta: 6, unidadConteo: "vasos" },
    { nombre: "Caminar",     boton: "Caminé",         tipo: "arrastre", cantidad: 1, unidad: "dias" },
    { nombre: "Medicamento", boton: "Lo tomé",        cantidad: 8, unidad: "horas" }, // Cada medicamento es su propia barra
    { nombre: "Dormir bien", boton: "Dormí bien",     cantidad: 1, unidad: "dias" },
  ],
  "Bienestar": [
    { nombre: "Descansar",   boton: "Descansé",       cantidad: 1, unidad: "dias" },
    { nombre: "Respirar",    boton: "Respiré tranquilo", cantidad: 1, unidad: "dias" },
    { nombre: "Agradecer",   boton: "Agradecí algo",  tipo: "conteo", meta: 3, unidadConteo: "cosas" },
    { nombre: "Desahogarme", boton: "Me desahogué", tipo: "arrastre", cantidad: 3, unidad: "dias" },
    { nombre: "Naturaleza",  boton: "Salí afuera",    cantidad: 3, unidad: "dias" },
  ],
};

// Todo lo que una barra guarda en la libreta (para borrarlo cuando se quita la barra)
// "-modo", "-puntos" y "-puntosAnterior" son de versiones viejas
const DATOS_BARRA = ["-ultimaVez", "-duracion", "-unidad", "-anterior", "-modo",
                     "-registro", "-contoRelleno", "-historial", "-anotoHistorial", "-techo", "-xpUltimo", "-xpLlenadas", "-xpBajada", "-xpConteo",
                     "-puntos", "-puntosAnterior"];

// ===== PRÁCTICA DEL RECORRIDO: COPIA DE LOS DATOS =====
// El recorrido (recorrido.js) deja practicar de verdad: llenar, sumar un vaso, deshacer...
// Antes de empezar se guarda aquí una copia de todo lo de la libreta, y al terminar se devuelve:
// así la práctica no deja huella (ni barras de ejemplo, ni historial, ni XP).
// Mientras se practica, la nube no sincroniza (nube.js mira "enPractica").
// Si la app se cerró a mitad de la práctica, al volver a abrirla se devuelve la copia antes de leer nada.
const CLAVE_COPIA = "recorrido-copia";
let enPractica = false;

// Lo que entra en la copia: todo, menos la foto de fondo (pesa mucho y la práctica no la toca)
// y la sesión de la nube (las claves "sb-...", que la librería de Supabase renueva sola)
function vaEnLaCopia(clave) {
  return clave !== CLAVE_COPIA && clave !== "fondo-foto" && !clave.startsWith("sb-");
}

function guardarCopia() {
  const copia = {};
  for (const clave of Object.keys(localStorage)) {
    if (vaEnLaCopia(clave)) copia[clave] = localStorage.getItem(clave);
  }
  localStorage.setItem(CLAVE_COPIA, JSON.stringify(copia));
}

// Deja la libreta exactamente como estaba antes de practicar
function devolverCopia() {
  const guardada = localStorage.getItem(CLAVE_COPIA);
  if (guardada === null) return;
  const copia = JSON.parse(guardada);
  for (const clave of Object.keys(localStorage)) {
    if (vaEnLaCopia(clave) && !(clave in copia)) localStorage.removeItem(clave);
  }
  for (const clave in copia) localStorage.setItem(clave, copia[clave]);
  localStorage.removeItem(CLAVE_COPIA);
}

if (localStorage.getItem(CLAVE_COPIA) !== null) devolverCopia();

// ===== GRUPOS (LAS PESTAÑAS DE ARRIBA) =====
// Cada persona arma sus propios grupos. Satisfacción siempre existe y va de primera,
// porque es el origen de la app: no se puede borrar ni cambiar de nombre.
const GRUPO_PRINCIPAL = { id: "satisfaccion", nombre: "Satisfacción" };

// Lee de la libreta los grupos de esta persona (si nunca los ha guardado, solo está Satisfacción)
function leerGrupos() {
  const guardado = localStorage.getItem("grupos");
  if (guardado === null) return [GRUPO_PRINCIPAL];
  return JSON.parse(guardado);
}

// Guarda la lista de grupos en la libreta
function guardarGrupos() {
  localStorage.setItem("grupos", JSON.stringify(grupos));
}

// La lista de grupos con la que trabaja la app mientras está abierta
let grupos = leerGrupos();

// Grupo que se está viendo ahora
let grupoActual = GRUPO_PRINCIPAL.id;

// ===== LISTA DE ACTIVIDADES =====
// Barras con las que arranca alguien que abre la app por primera vez
const ACTIVIDADES_INICIALES = [
  { id: "series",      nombre: "Series",      boton: "Vi series",        grupo: "satisfaccion", tipo: "clic" },
  { id: "videojuegos", nombre: "Videojuegos", boton: "Jugué",            grupo: "satisfaccion", tipo: "clic" },
  { id: "musica",      nombre: "Música",      boton: "Hice música",      grupo: "satisfaccion", tipo: "clic" },
  { id: "proyectos",   nombre: "Proyectos",   boton: "Avancé",           grupo: "satisfaccion", tipo: "clic" },
  { id: "amigos",      nombre: "Amigos",      boton: "Hablé con amigos", grupo: "satisfaccion", tipo: "clic" },
];

// Lee de la libreta la lista de barras de esta persona
// Si nunca la ha guardado, usa las iniciales
function leerActividades() {
  const guardado = localStorage.getItem("actividades");
  if (guardado === null) return ACTIVIDADES_INICIALES;
  return JSON.parse(guardado); // Convierte el texto guardado de vuelta en lista
}

// Guarda la lista de barras en la libreta (convertida a texto)
function guardarActividades() {
  localStorage.setItem("actividades", JSON.stringify(actividades));
}

// Si nunca ha guardado barras, es alguien que abre la app por primera vez
// (lo usa recorrido.js para ofrecer el recorrido de bienvenida)
const esPrimeraVez = localStorage.getItem("actividades") === null;

// La lista con la que trabaja la app mientras está abierta
let actividades = leerActividades();

// ===== FUNCIONES DE DATOS =====
// Lee de la libreta la última vez que hice esta actividad
// Si nunca la he registrado, arranca con la barra llena
function leerUltimaVez(id) {
  let guardado = localStorage.getItem(id + "-ultimaVez");
  if (guardado === null) {
    guardado = Date.now();
    localStorage.setItem(id + "-ultimaVez", guardado);
  }
  return Number(guardado);
}

// Lee de la libreta cuánto tarda esta barra en vaciarse
// Si nunca la he configurado, usa la de por defecto
function leerDuracion(id) {
  const guardado = localStorage.getItem(id + "-duracion");
  if (guardado !== null) return Number(guardado);
  return DURACION_POR_DEFECTO;
}

// Guarda la duración nueva, convertida a milisegundos
function guardarDuracion(id, cantidad, unidad) {
  localStorage.setItem(id + "-duracion", cantidad * UNIDADES[unidad]);
  localStorage.setItem(id + "-unidad", unidad);
  actualizarBarra(id);
}

// Dice de qué tipo es una barra (clic, arrastre, niveles o conteo)
function tipoDe(id) {
  return actividades.find(a => a.id === id).tipo;
}

// Dice si una barra sale en Mi informe (todas salen, menos las que la persona apagó en Ajustes)
function vaAlInforme(actividad) {
  return actividad.informe !== false && !actividad.guardada && !actividad.lograda;
}

// Cambia el tipo de una barra y la acomoda en pantalla
// (si deja de ser "con niveles", sus rellenos se quedan guardados por si vuelve)
function guardarTipo(id, tipo) {
  actividades.find(a => a.id === id).tipo = tipo;
  guardarActividades();
  aplicarTipo(id);
  actualizarBarra(id);
}

// Pone la barra en un nivel exacto (de 0 a 100)
// Truco: calcula qué "última vez" daría ese porcentaje y la guarda,
// así la barra sigue vaciándose normal desde ese nivel
function ponerNivel(id, porcentaje) {
  const tiempoPasado = (1 - porcentaje / 100) * leerDuracion(id);
  localStorage.setItem(id + "-ultimaVez", Math.round(Date.now() - tiempoPasado));
  actualizarBarra(id);
}

// Calcula qué tan llena está la barra de esta actividad
function calcularPorcentaje(id) {
  const tiempoPasado = Date.now() - leerUltimaVez(id);
  let porcentaje = 100 - (tiempoPasado / leerDuracion(id)) * 100;
  if (porcentaje < 0) porcentaje = 0;
  return porcentaje;
}

// Borra de la libreta todo lo que tenía guardado una barra
function borrarDatos(id) {
  for (const dato of DATOS_BARRA) {
    localStorage.removeItem(id + dato);
  }
}

// ===== HISTORIAL (TODAS LAS BARRAS) =====
// Cada vez que lleno una barra, de cualquier tipo, anoto cuándo fue, cómo estaba y cómo quedó.
// NO se muestra en la pantalla principal (ver cuánto hace que no hago algo se siente feo):
// es para el informe.
// Cada anotación es [hora, nivel antes, nivel después], con los niveles redondeados de 0 a 100.
// Ej: [1793248937776, 40, 100] = la llené del 40% al 100% en ese momento

// Lee el historial de una barra
function leerHistorial(id) {
  return JSON.parse(localStorage.getItem(id + "-historial") || "[]");
}

// Anota un llenado con la hora de ahora
// y deja una marca para que Deshacer sepa que tiene que borrarlo
// (si hay sesión iniciada, nube.js la sube también)
function anotarHistorial(id, antes, despues) {
  const historial = leerHistorial(id);
  const fila = [Date.now(), Math.round(antes), Math.round(despues)];
  historial.push(fila);
  localStorage.setItem(id + "-historial", JSON.stringify(historial));
  localStorage.setItem(id + "-anotoHistorial", "si");
  if (typeof nubeAnotar === "function") nubeAnotar(id, fila);
}

// Borra la última anotación (lo usa Deshacer)
function borrarUltimoHistorial(id) {
  const historial = leerHistorial(id);
  const fila = historial.pop(); // Quita la última de la lista
  localStorage.setItem(id + "-historial", JSON.stringify(historial));
  localStorage.removeItem(id + "-anotoHistorial");
  if (fila && typeof nubeBorrar === "function") nubeBorrar(id, fila[0]);
}

// ===== REGISTRO DE RELLENOS (DE LAS BARRAS CON NIVELES DE ANTES) =====
// Antes, las barras con niveles anotaban aquí la hora de cada relleno. Ya no se anota nada nuevo
// (ahora todo queda en el historial), pero se guarda para que el contador de días no pierda esos días.
function leerRegistro(id) {
  return JSON.parse(localStorage.getItem(id + "-registro") || "[]");
}

// ===== CONTADOR DE DÍAS (BARRAS DE DESARROLLO) =====
// Cuántos días distintos he subido esta barra, poco o mucho. Varias veces el mismo día cuentan como 1.
// Sale del historial (cada vez que subió) y de los rellenos de antes. No se vacía con el tiempo.
function contarDias(id) {
  const dias = new Set();
  const dia = hora => new Date(hora).toDateString(); // El mismo texto para todo un día
  for (const [hora, antes, despues] of leerHistorial(id)) {
    if (despues > antes) dias.add(dia(hora));
  }
  for (const hora of leerRegistro(id)) {
    if (hora > 0) dias.add(dia(hora)); // Los de hora 0 son puntos mudados de una versión vieja, sin fecha
  }
  return dias.size;
}

// ===== BARRAS POR CONTEO =====
// Barras como la del agua: NO se vacían con el tiempo. Cada toque suma 1 (ej: un vaso)
// y vuelven a 0 solas al empezar un periodo nuevo (por defecto cada día, a la medianoche).
// La barra se ve dividida en tantos cuadritos como la meta (ej: meta 6 = 6 cuadritos).
// El número NO se guarda aparte: se cuenta en el historial (cada toque es una anotación).
// Así, si tomo un vaso en el celular, el PC también lo ve (el historial ya va a la nube).
// Cada cuánto vuelve a cero se guarda en "-duracion" (lo mismo que en las otras es cuánto tarda en vaciarse).

const META_POR_DEFECTO = 6;
const META_MAXIMA = 100;

// La meta y la unidad de una barra por conteo (ej: 6 y "vasos")
function metaDe(id) {
  return actividades.find(a => a.id === id).meta || META_POR_DEFECTO;
}
function unidadConteoDe(id) {
  return actividades.find(a => a.id === id).unidadConteo || "veces";
}

// Número del periodo en el que cae una hora (por defecto, ahora), contado en la hora de aquí.
// Con periodo de 1 día cambia justo a la medianoche; con 12 horas, a la medianoche y al mediodía.
function periodoActual(id, hora) {
  const fecha = new Date(hora === undefined ? Date.now() : hora);
  const horaLocal = fecha.getTime() - fecha.getTimezoneOffset() * 60 * 1000;
  return Math.floor(horaLocal / leerDuracion(id));
}

// Cuántos toques llevo en este periodo (las anotaciones del historial que caen en él)
function leerConteo(id) {
  const periodo = periodoActual(id);
  let n = 0;
  for (const [hora] of leerHistorial(id)) {
    if (periodoActual(id, hora) === periodo) n++;
  }
  return n;
}

// Suma 1: lo anota en el historial (en porcentaje de la meta, como las demás barras,
// así Mi informe cuenta cada toque) y da su parte del XP
function sumarConteo(id) {
  const meta = metaDe(id);
  const antes = leerConteo(id);
  anotarHistorial(id, Math.min(100, (antes / meta) * 100), Math.min(100, ((antes + 1) / meta) * 100));
  ganarXPConteo(id, antes); // xp.js
  actualizarBarra(id);
  if (antes + 1 === meta) saltito(id); // ¡Meta cumplida!
}

// Resta 1 (lo usa Deshacer). Se puede usar varias veces, hasta llegar a 0.
// Borra del historial el último toque y devuelve el XP que dio.
function restarConteo(id) {
  if (leerConteo(id) === 0) return;
  borrarUltimoHistorial(id);
  devolverXPConteo(id); // xp.js
  actualizarBarra(id);
}

// Fabrica los cuadritos de la barra (uno por cada parte de la meta)
// Con muchas partes van pegados (sin espacio entre ellos) para que quepan
function pintarSegmentos(id) {
  const caja = document.getElementById("segmentos-" + id);
  const meta = metaDe(id);
  caja.innerHTML = "";
  caja.classList.toggle("muchos", meta > 20);
  for (let i = 0; i < meta; i++) {
    const segmento = document.createElement("div");
    segmento.className = "segmento";
    caja.append(segmento);
  }
}

// ===== FUNCIONES DE BOTONES =====
// Saltito de alegría de la barra (estilos.css)
function saltito(id) {
  const barra = document.getElementById("barra-" + id);
  barra.classList.remove("llenando");
  void barra.offsetWidth;
  barra.classList.add("llenando");
  barra.addEventListener("animationend", () => barra.classList.remove("llenando"), { once: true });
}

// Recarga la barra, anotando antes la hora vieja por si me equivoqué, y la anota en el historial
// (aunque ya estuviera llena: si oprimí el botón, es que lo hice otra vez)
// Las barras por conteo, en cambio, suman 1
function recargar(id) {
  if (tipoDe(id) === CONTEO) return sumarConteo(id);
  const nivelAntes = calcularPorcentaje(id);
  localStorage.setItem(id + "-anterior", leerUltimaVez(id));
  localStorage.setItem(id + "-ultimaVez", Date.now());
  anotarHistorial(id, nivelAntes, 100);
  ganarXP(id, nivelAntes, 100); // xp.js
  actualizarBarra(id);
  saltito(id);
}

// Deshace la última recarga de esta actividad
// (y si esa recarga había quedado en el historial, también la borra de ahí)
// (en las barras por conteo, quita el último toque)
function deshacer(id) {
  if (tipoDe(id) === CONTEO) return restarConteo(id);
  const anterior = localStorage.getItem(id + "-anterior");
  if (anterior === null) return;
  localStorage.setItem(id + "-ultimaVez", anterior);
  localStorage.removeItem(id + "-anterior");
  devolverXP(id); // Lo que había dado esa llenada (xp.js)
  if (localStorage.getItem(id + "-anotoHistorial") !== null) {
    borrarUltimoHistorial(id);
  }
  actualizarBarra(id);
}

// Abre o cierra la cajita de ajustes, rellenándola con lo que ya está guardado
function abrirAjustes(id) {
  const caja = document.getElementById("caja-" + id);
  const unidad = localStorage.getItem(id + "-unidad") || "dias";
  document.getElementById("cantidad-" + id).value = leerDuracion(id) / UNIDADES[unidad];
  document.getElementById("unidad-" + id).value = unidad;
  document.getElementById("tipo-" + id).value = tipoDe(id);
  document.getElementById("meta-" + id).value = metaDe(id);
  document.getElementById("unidadconteo-" + id).value = actividades.find(a => a.id === id).unidadConteo || "";
  document.getElementById("informe-" + id).checked = vaAlInforme(actividades.find(a => a.id === id));
  camposSegunTipo(id);
  caja.hidden = !caja.hidden;
}

// En Ajustes, muestra lo que corresponde al tipo escogido:
// las de conteo piden la meta y la unidad, y la duración se llama "Vuelve a cero cada"
function camposSegunTipo(id) {
  const conteo = document.getElementById("tipo-" + id).value === CONTEO;
  document.getElementById("campos-conteo-" + id).hidden = !conteo;
  document.getElementById("etiqueta-duracion-" + id).textContent = conteo ? "Vuelve a cero cada:" : "Se vacía en:";
}

// Conecta el arrastre de la barra (solo hace algo si es de tipo arrastre)
// En el celular hay que MANTENER el dedo quieto un momento antes de arrastrar;
// si el dedo se mueve enseguida, es que quería deslizar la página y la barra no se toca.
// En el PC, con el mouse, se arrastra de una.
// El dedo no tiene que caer justo encima de la barra: sirve toda la franja de la tarjeta a su altura
// (la "zona" de la barra). Antes, si el dedo caía un poquito al lado, se despegaba la tarjeta entera
// y parecía que la barra no funcionaba.
function conectarArrastre(id) {
  const barra = document.getElementById("barra-" + id);
  const zona = document.getElementById("zona-" + id);
  let arrastrando = false;  // ¿Ya estoy moviendo la barra?
  let temporizador = null;  // El reloj que cuenta el "mantener hundido"
  let inicioY = 0;          // Dónde puse el dedo
  let ultimoY = 0;          // Dónde está el dedo ahora
  let nivelAntes = 0;       // Cómo estaba la barra antes de arrastrar (para el historial)

  // Convierte una altura de la pantalla en un porcentaje de la barra
  function nivelDesdeAltura(y) {
    const caja = barra.getBoundingClientRect();
    let porcentaje = ((caja.bottom - y) / caja.height) * 100;
    if (porcentaje < 0) porcentaje = 0;
    if (porcentaje > 100) porcentaje = 100;
    return nivelDesdeAlturaVisible(id, porcentaje); // En las barras con forma, se ajusta (tienda.js)
  }

  // Empieza el arrastre: anoto el nivel viejo (para Deshacer) y aviso que ya agarró
  function empezar() {
    temporizador = null;
    arrastrando = true;
    barra.classList.add("agarrada");              // Se agranda un poquito
    if (navigator.vibrate) navigator.vibrate(30); // Vibra cortico (si el celular puede)
    nivelAntes = calcularPorcentaje(id);
    localStorage.setItem(id + "-anterior", leerUltimaVez(id));
    localStorage.removeItem(id + "-anotoHistorial"); // Lo anoto al soltar, si cambió algo
    ponerNivel(id, nivelDesdeAltura(ultimoY));
  }

  // Termina el arrastre (o cancela la espera si nunca empezó)
  // Si el nivel cambió, lo anoto en el historial
  function terminar() {
    clearTimeout(temporizador);
    temporizador = null;
    if (!arrastrando) return;
    arrastrando = false;
    barra.classList.remove("agarrada");
    const nivelDespues = calcularPorcentaje(id);
    if (Math.round(nivelDespues) !== Math.round(nivelAntes)) {
      anotarHistorial(id, nivelAntes, nivelDespues);
      contarArrastre();
      // Si la subí, gano XP; si la bajé a mano, se devuelve el de la última llenada (xp.js)
      if (nivelDespues > nivelAntes) {
        ganarXP(id, nivelAntes, nivelDespues);
      } else {
        bajarAMano(id, nivelAntes, nivelDespues);
      }
    }
  }

  // Al tocar la barra (o cerca de ella)
  zona.onpointerdown = function (evento) {
    if (!seArrastra(tipoDe(id))) return;
    inicioY = evento.clientY;
    ultimoY = evento.clientY;
    if (evento.pointerType === "mouse") {   // PC: arrastra de una
      zona.setPointerCapture(evento.pointerId);
      empezar();
      return;
    }
    temporizador = setTimeout(empezar, ESPERA_ARRASTRE); // Celular: espera
  };

  // Mientras muevo el dedo
  zona.onpointermove = function (evento) {
    ultimoY = evento.clientY;
    if (arrastrando) {
      ponerNivel(id, nivelDesdeAltura(ultimoY)); // La barra sigue al dedo
      return;
    }
    // Si se movió más de 10px antes de tiempo, era para deslizar: cancelo la espera
    if (temporizador !== null && Math.abs(ultimoY - inicioY) > 10) {
      clearTimeout(temporizador);
      temporizador = null;
    }
  };

  // Al soltar, o si el navegador se queda con el gesto para deslizar
  zona.onpointerup = terminar;
  zona.onpointercancel = terminar;

  // Ya agarrada la barra, que el dedo NO deslice la página
  zona.addEventListener("touchmove", function (evento) {
    if (arrastrando) evento.preventDefault();
  }, { passive: false });

  // Que al mantener hundido no salga el menú del navegador
  zona.oncontextmenu = function (evento) {
    if (seArrastra(tipoDe(id))) evento.preventDefault();
  };
}

// ===== PISTA "MANTÉN Y ARRASTRA" =====
// Sale para que alguien nuevo sepa que esa barra se arrastra. Cuando ya arrastró barras
// unas cuantas veces, ya aprendió: la pista se va de todas (queda el borde punteado como pista).
const ARRASTRES_PARA_APRENDER = 3;

function contarArrastre() {
  const hechos = Number(localStorage.getItem("arrastres-hechos") || 0) + 1;
  localStorage.setItem("arrastres-hechos", hechos);
  if (hechos >= ARRASTRES_PARA_APRENDER) document.body.classList.add("ya-sabe-arrastrar");
}

if (Number(localStorage.getItem("arrastres-hechos") || 0) >= ARRASTRES_PARA_APRENDER) {
  document.body.classList.add("ya-sabe-arrastrar");
}

// ===== DESPEGAR Y LLEVAR (TARJETAS Y PESTAÑAS, COMO LOS ÍCONOS DEL CELULAR) =====
// En el celular: mantengo el dedo medio segundo, el elemento se "despega" y lo llevo a donde quiera.
// En el PC: lo agarro con el mouse y lo muevo de una.
// Si el dedo se mueve antes de tiempo, era para deslizar la página: no pasa nada.
// Mientras lo llevo, abajo aparece la papelera: si lo suelto ahí, se borra (preguntando antes).
// "acciones" dice qué hacer en cada caso:
//   sePuedeAgarrar(tocado): si desde ese punto se puede agarrar (opcional; si no está, se puede siempre)
//   alMover():              algo que hacer mientras lo llevo, como cambiar de puesto (opcional)
//   alSoltar():             al soltarlo, caiga donde caiga (opcional)
//   alBorrar():             al soltarlo en la papelera
function hacerDespegable(elemento, acciones) {
  const papelera = document.getElementById("papelera");
  let apretado = false;     // ¿Tengo el dedo (o el mouse) hundido encima?
  let moviendo = false;     // ¿Ya se despegó?
  let recienMovido = false; // Para que soltarlo no cuente también como un clic
  let temporizador = null;  // El reloj que cuenta el medio segundo
  let dedo = null;          // Cuál dedo (o mouse) lo agarró
  let inicioX = 0, inicioY = 0; // Dónde puse el dedo
  let ultimoX = 0, ultimoY = 0; // Dónde está el dedo ahora
  let agarreX = 0, agarreY = 0; // Dónde lo agarré, medido desde su esquina

  // Dice si el dedo está encima de la papelera
  function sobrePapelera() {
    const caja = papelera.getBoundingClientRect();
    return ultimoX >= caja.left && ultimoX <= caja.right && ultimoY >= caja.top && ultimoY <= caja.bottom;
  }

  // Se despega: anoto de dónde lo agarré, saco la papelera y aviso con una vibración
  function empezar() {
    temporizador = null;
    moviendo = true;
    const caja = elemento.getBoundingClientRect();
    agarreX = inicioX - caja.left;
    agarreY = inicioY - caja.top;
    elemento.classList.add("levantada");
    papelera.hidden = false;
    if (navigator.vibrate) navigator.vibrate(30);
    seguirDedo();
  }

  // Hace lo que toque mientras lo llevo y lo dibujo justo debajo del dedo
  function seguirDedo() {
    const encima = sobrePapelera();
    papelera.classList.toggle("encima", encima);
    if (!encima && acciones.alMover) acciones.alMover(ultimoX, ultimoY);
    elemento.style.transform = ""; // Mido dónde quedaría quieto...
    const caja = elemento.getBoundingClientRect();
    const x = ultimoX - agarreX - caja.left; // ...y lo corro hasta el dedo
    const y = ultimoY - agarreY - caja.top;
    elemento.style.transform = "translate(" + x + "px, " + y + "px) scale(1.05)";
  }

  // Lo suelto: vuelve a su puesto, escondo la papelera, y si cayó en ella se borra
  function terminar() {
    apretado = false;
    clearTimeout(temporizador);
    temporizador = null;
    window.removeEventListener("pointermove", alMoverDedo);
    window.removeEventListener("pointerup", alSoltarDedo);
    window.removeEventListener("pointercancel", alSoltarDedo);
    if (!moviendo) return;
    moviendo = false;
    recienMovido = true;
    setTimeout(function () { recienMovido = false; }, 0);
    const enPapelera = sobrePapelera();
    papelera.hidden = true;
    papelera.classList.remove("encima");
    elemento.classList.remove("levantada");
    elemento.style.transform = "";
    if (acciones.alSoltar) acciones.alSoltar();
    if (enPapelera) acciones.alBorrar();
  }

  // Mientras el dedo está hundido, lo escucho en TODA la página y no solo encima del elemento:
  // al cambiarlo de puesto el navegador lo "suelta", y si muevo rápido el dedo se le escapa
  // (antes eso hacía que se quedara atascado a medio camino).
  elemento.addEventListener("pointerdown", function (evento) {
    if (acciones.sePuedeAgarrar && !acciones.sePuedeAgarrar(evento.target)) return;
    apretado = true;
    dedo = evento.pointerId;
    inicioX = ultimoX = evento.clientX;
    inicioY = ultimoY = evento.clientY;
    window.addEventListener("pointermove", alMoverDedo);
    window.addEventListener("pointerup", alSoltarDedo);
    window.addEventListener("pointercancel", alSoltarDedo);
    if (evento.pointerType !== "mouse") temporizador = setTimeout(empezar, ESPERA_MOVER);
  });

  // Solo hago caso al dedo que lo agarró (por si hay otro dedo tocando la pantalla)
  function alSoltarDedo(evento) {
    if (evento.pointerId === dedo) terminar();
  }

  function alMoverDedo(evento) {
    if (!apretado || evento.pointerId !== dedo) return;
    ultimoX = evento.clientX;
    ultimoY = evento.clientY;
    const distancia = Math.hypot(ultimoX - inicioX, ultimoY - inicioY);
    if (moviendo) {
      // Cerca del borde de arriba o de abajo, la página se desliza sola (menos encima de la papelera)
      if (ultimoY < 60) window.scrollBy(0, -12);
      if (ultimoY > window.innerHeight - 60 && !sobrePapelera()) window.scrollBy(0, 12);
      seguirDedo();
    } else if (evento.pointerType === "mouse") {
      if (distancia > DISTANCIA_MOUSE) empezar();  // PC: se despega al mover el mouse
    } else if (temporizador !== null && distancia > 10) {
      clearTimeout(temporizador);  // Celular: se movió antes de tiempo, quería deslizar
      temporizador = null;
    }
  }

  // Soltarlo no cuenta como clic (si no, al soltar una pestaña se abriría ese grupo)
  elemento.addEventListener("click", function (evento) {
    if (!recienMovido) return;
    evento.stopImmediatePropagation();
    evento.preventDefault();
  }, true);

  // Ya despegado, que el dedo NO deslice la página
  elemento.addEventListener("touchmove", function (evento) {
    if (moviendo) evento.preventDefault();
  }, { passive: false });

  // Que al mantener hundido no salga el menú del navegador
  elemento.addEventListener("contextmenu", function (evento) {
    if (!acciones.sePuedeAgarrar || acciones.sePuedeAgarrar(evento.target)) evento.preventDefault();
  });
}

// Hace que una tarjeta se pueda llevar a otro puesto o a la papelera.
// No se agarra desde los botones ni los ajustes, ni desde la zona de la barra si es de arrastre (ahí el dedo ajusta el nivel).
// Si la suelto sin pasar por encima de otra tarjeta, se queda donde estaba.
function conectarMover(id) {
  const tarjeta = document.getElementById("necesidad-" + id);
  hacerDespegable(tarjeta, {
    sePuedeAgarrar: function (tocado) {
      if (document.body.classList.contains("volteadas")) return false; // Volteadas: solo se lee (voltear.js)
      if (tocado.closest("button, input, select, .ajustes")) return false;
      if (tocado.closest(".zona-barra.manual")) return false;
      return true;
    },
    // Si el dedo está sobre otra tarjeta, me cambio de puesto con ella
    alMover: function (x, y) {
      const otra = document.elementsFromPoint(x, y)
        .map(elemento => elemento.closest(".necesidad"))
        .find(t => t && t !== tarjeta && t.id !== "tarjeta-agregar");
      if (!otra) return;
      if (tarjeta.compareDocumentPosition(otra) & Node.DOCUMENT_POSITION_FOLLOWING) {
        otra.after(tarjeta);  // La otra estaba después: me pongo detrás de ella
      } else {
        otra.before(tarjeta); // La otra estaba antes: me pongo delante de ella
      }
    },
    // Guardo el orden como quedó en pantalla
    alSoltar: function () {
      const orden = [...document.querySelectorAll("#panel .necesidad")].map(t => t.id.replace("necesidad-", ""));
      actividades.sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
      guardarActividades();
    },
    alBorrar: function () {
      quitarActividad(id);
    },
  });
}

// Agrega una barra nueva al final de la lista y la pone en pantalla
// Queda en el grupo que estoy viendo; si no digo el tipo, se llena con un clic
// "extra" trae lo de las barras por conteo (meta y unidad) y, si quiero, cada cuánto se vacía
function agregarActividad(nombre, boton, tipo, extra) {
  extra = extra || {};
  // Número único: los milisegundos de este instante (si justo ya existe, el siguiente)
  let numero = Date.now();
  while (actividades.some(a => a.id === "barra" + numero)) numero++;
  const nueva = {
    id: "barra" + numero,
    nombre: nombre,
    boton: boton || "Lo hice", // Si no escribió texto de botón, usa este
    grupo: grupoActual,
    tipo: tipo || "clic",
    creada: Date.now(),        // Para el informe: desde cuándo existe esta barra
  };
  if (nueva.tipo === CONTEO) {
    nueva.meta = extra.meta || META_POR_DEFECTO;
    if (extra.unidadConteo) nueva.unidadConteo = extra.unidadConteo;
  }
  // Cuánto tarda en vaciarse (las de conteo: cada cuánto vuelven a cero; por defecto, cada día)
  const cantidad = extra.cantidad || (nueva.tipo === CONTEO ? 1 : null);
  if (cantidad) {
    localStorage.setItem(nueva.id + "-duracion", cantidad * UNIDADES[extra.unidad || "dias"]);
    localStorage.setItem(nueva.id + "-unidad", extra.unidad || "dias");
  }
  actividades.push(nueva);
  guardarActividades();
  crearBarra(nueva);
  actualizarBarra(nueva.id);
  actualizarPreestablecidas();
  pintarGuardadas(); // Por si ya son muchas a la vista: sale el consejo
}

// Muestra solo los ejemplos que todavía no tengo agregados
function actualizarPreestablecidas() {
  const nombres = actividades.map(a => a.nombre.toLowerCase());
  for (const boton of document.querySelectorAll("#chips button")) {
    boton.hidden = nombres.includes(boton.textContent.toLowerCase());
  }
}

// Quita una barra (preguntando antes) y borra todo lo que tenía guardado
function quitarActividad(id) {
  const actividad = actividades.find(a => a.id === id);
  if (!confirm("¿Seguro que quieres quitar la barra " + actividad.nombre + "?")) return;

  actividades = actividades.filter(a => a.id !== id); // Deja todas menos esta
  guardarActividades();
  document.getElementById("necesidad-" + id).remove();
  borrarDatos(id);
  actualizarPreestablecidas(); // Si era un ejemplo, vuelve a aparecer para agregarlo
  pintarGuardadas();
}

// ===== FUNCIONES DE GRUPOS =====
// Pide un nombre y crea un grupo nuevo (vacío), y me lleva a verlo
function crearGrupo() {
  const nombre = (prompt("Nombre del grupo nuevo:") || "").trim().slice(0, 20);
  if (nombre === "") return;
  const nuevo = { id: "grupo" + Date.now(), nombre: nombre };
  grupos.push(nuevo);
  guardarGrupos();
  mostrarGrupo(nuevo.id);
}

// Cambia el nombre del grupo que estoy viendo (Satisfacción no se puede)
function renombrarGrupo() {
  const grupo = grupos.find(g => g.id === grupoActual);
  if (grupo.id === GRUPO_PRINCIPAL.id) return;
  const nombre = (prompt("Nuevo nombre del grupo:", grupo.nombre) || "").trim().slice(0, 20);
  if (nombre === "") return;
  grupo.nombre = nombre;
  guardarGrupos();
  pintarPestanas();
}

// Borra un grupo junto con sus barras (preguntando antes; Satisfacción no se puede)
function borrarGrupo(id) {
  const grupo = grupos.find(g => g.id === id);
  if (grupo.id === GRUPO_PRINCIPAL.id) return;
  const barras = actividades.filter(a => a.grupo === grupo.id);
  let pregunta = "¿Seguro que quieres borrar el grupo " + grupo.nombre + "?";
  if (barras.length === 1) pregunta += " También se borra su barra.";
  if (barras.length > 1) pregunta += " También se borran sus " + barras.length + " barras.";
  if (!confirm(pregunta)) return;

  for (const actividad of barras) {
    borrarDatos(actividad.id);
    document.getElementById("necesidad-" + actividad.id).remove();
  }
  actividades = actividades.filter(a => a.grupo !== grupo.id);
  grupos = grupos.filter(g => g.id !== grupo.id);
  guardarActividades();
  guardarGrupos();
  actualizarPreestablecidas();
  // Si estaba viendo el grupo que borré, vuelvo a Satisfacción; si no, me quedo donde estaba
  mostrarGrupo(grupoActual === grupo.id ? GRUPO_PRINCIPAL.id : grupoActual);
}

// ===== FUNCIONES DE PANTALLA =====
// Pinta UNA barra: altura y color según qué tan llena está
// Si es de Desarrollo (niveles), además escribe el contador de días
// Si es por conteo, pinta los cuadritos llenos y escribe "3 / 6 vasos"
function actualizarBarra(id) {
  if (tipoDe(id) === CONTEO) {
    const n = leerConteo(id);
    const segmentos = document.getElementById("segmentos-" + id).children;
    for (let i = 0; i < segmentos.length; i++) {
      segmentos[i].classList.toggle("lleno", i < n);
    }
    document.getElementById("conteo-" + id).textContent = n + " / " + metaDe(id) + " " + unidadConteoDe(id);
    document.getElementById("barra-" + id).classList.toggle("cumplida", n >= metaDe(id));
    return;
  }
  const relleno = document.getElementById("relleno-" + id);
  const porcentaje = calcularPorcentaje(id);

  relleno.style.height = alturaVisible(id, porcentaje) + "%"; // En las barras con forma, se ajusta (tienda.js)

  if (porcentaje > 50) {
    relleno.style.background = "var(--acento)";  // El color del tema (verde en el de siempre)
  } else if (porcentaje > 20) {
    relleno.style.background = "#f2c200";  // Amarillo
  } else {
    relleno.style.background = "#e03131";  // Rojo
  }

  if (cuentaDias(tipoDe(id))) {
    const dias = contarDias(id);
    document.getElementById("dias-" + id).textContent = dias + (dias === 1 ? " día" : " días");
  }
}

// Muestra lo que corresponde según el tipo de la barra:
// clic = botón de llenar; arrastre = barra arrastrable con su pista; niveles = arrastrable y contador de días
// conteo = botón de sumar, cuadritos y el texto "3 / 6 vasos"
function aplicarTipo(id) {
  const tipo = tipoDe(id);
  const conteo = tipo === CONTEO;
  document.getElementById("barra-" + id).classList.toggle("manual", seArrastra(tipo));
  document.getElementById("zona-" + id).classList.toggle("manual", seArrastra(tipo));
  document.getElementById("barra-" + id).classList.toggle("de-conteo", conteo);
  document.getElementById("boton-" + id).hidden = seArrastra(tipo);
  document.getElementById("pista-" + id).hidden = !seArrastra(tipo) || tipo === "rutina";
  document.getElementById("dias-" + id).hidden = !cuentaDias(tipo);
  // La rutina de ejercicio: su botón en la tarjeta y sus opciones en el menú ⋮ (rutina.js)
  for (const parte of ["rutina-", "abrir-rutina-", "editar-rutina-"]) {
    document.getElementById(parte + id).hidden = tipo !== "rutina";
  }
  document.getElementById("conteo-" + id).hidden = !conteo;
  document.getElementById("relleno-" + id).hidden = conteo;
  document.getElementById("segmentos-" + id).hidden = !conteo;
  if (conteo) pintarSegmentos(id);
}

// Pinta TODAS las barras
function actualizarTodas() {
  for (const actividad of actividades) {
    actualizarBarra(actividad.id);
  }
}

// Fabrica las opciones de un selector de tipo de barra
function opcionesDeTipo() {
  return Object.entries(TIPOS).map(([valor, texto]) => `<option value="${valor}">${texto}</option>`).join("");
}

// Fabrica el HTML de una barra y la mete en el panel
function crearBarra(actividad) {
  const tarjetaAgregar = document.getElementById("tarjeta-agregar");

  tarjetaAgregar.insertAdjacentHTML("beforebegin", `
    <div class="necesidad" id="necesidad-${actividad.id}">
      <div class="zona-barra" id="zona-${actividad.id}">
        <div class="barra" id="barra-${actividad.id}">
          <div class="relleno" id="relleno-${actividad.id}"></div>
          <div class="segmentos" id="segmentos-${actividad.id}" hidden></div>
        </div>
        <span class="adorno" id="adorno-${actividad.id}" hidden></span>
      </div>
      <p id="nombre-${actividad.id}"></p>
      <small class="dias" id="dias-${actividad.id}" hidden></small>
      <small class="conteo" id="conteo-${actividad.id}" hidden></small>
      <small class="pista" id="pista-${actividad.id}" hidden>${icono("arrastrar")} Mantén y arrastra</small>
      <button id="boton-${actividad.id}"></button>
      <button class="boton-rutina" id="rutina-${actividad.id}" hidden>${icono("empezar")} Abrir rutina</button>
      <button class="boton-menu" id="menu-${actividad.id}" aria-label="Más opciones">${icono("puntos")}</button>
      <div id="opciones-${actividad.id}" hidden>
        <button id="deshacer-${actividad.id}">Deshacer</button>
        <button id="abrir-rutina-${actividad.id}" hidden>${icono("empezar")} Abrir rutina</button>
        <button id="editar-rutina-${actividad.id}" hidden>${icono("editar")} Editar rutina</button>
        <button id="ajustes-${actividad.id}">${icono("ajustes")} Ajustes</button>
        <button id="mover-${actividad.id}">${icono("mover")} Mover a…</button>
        <button id="lograda-${actividad.id}">${icono("destello")} Lo logré</button>
        <button id="guardar-barra-${actividad.id}">${icono("archivar")} Pasar a Guardadas</button>
        <button id="adornar-boton-${actividad.id}">${icono("personalizar")} Personalizar</button>
      </div>
      <div class="ajustes" id="destinos-${actividad.id}" hidden></div>
      <div class="ajustes" id="adornar-${actividad.id}" hidden></div>
      <div class="ajustes" id="caja-${actividad.id}" hidden>
        <small id="etiqueta-duracion-${actividad.id}">Se vacía en:</small>
        <input type="number" id="cantidad-${actividad.id}" min="1">
        <select id="unidad-${actividad.id}">
          <option value="horas">Horas</option>
          <option value="dias">Días</option>
        </select>
        <small>Tipo de barra:</small>
        <select id="tipo-${actividad.id}">${opcionesDeTipo()}</select>
        <div id="campos-conteo-${actividad.id}" hidden>
          <small>Meta (en cuántas partes se divide):</small>
          <input type="number" id="meta-${actividad.id}" min="1" max="${META_MAXIMA}">
          <small>Unidad:</small>
          <input type="text" id="unidadconteo-${actividad.id}" maxlength="15" placeholder="Ej: vasos">
        </div>
        <label class="opcion-informe"><input type="checkbox" id="informe-${actividad.id}"> Agregar al informe</label>
        <button id="guardar-${actividad.id}">Guardar</button>
        <button class="boton-quitar" id="quitar-${actividad.id}">${icono("borrar")} Quitar barra</button>
      </div>
    </div>
  `);

  // Escribe el nombre y el texto del botón como texto puro
  // (así, si alguien escribe código raro como nombre, no se ejecuta)
  document.getElementById("nombre-" + actividad.id).textContent = actividad.nombre;
  document.getElementById("boton-" + actividad.id).textContent = actividad.boton;

  // Conecta el botón de quitar la barra
  document.getElementById("quitar-" + actividad.id).onclick = function () {
    quitarActividad(actividad.id);
  };

  // Al tocar el contador de días, explica qué significa
  document.getElementById("dias-" + actividad.id).onclick = function () {
    mostrarAviso("Días en que llenaste " + actividad.nombre + ": " + contarDias(actividad.id));
  };

  // Conecta el botón de recargar
  document.getElementById("boton-" + actividad.id).onclick = function () {
    recargar(actividad.id);
  };

  // Conecta el botón de deshacer
  document.getElementById("deshacer-" + actividad.id).onclick = function () {
    deshacer(actividad.id);
    document.getElementById("opciones-" + actividad.id).hidden = true; // Cierra el menú
  };

  // Conecta el botón que abre la cajita de ajustes
  document.getElementById("ajustes-" + actividad.id).onclick = function () {
    abrirAjustes(actividad.id);
    document.getElementById("opciones-" + actividad.id).hidden = true; // Cierra el menú
  };

  // Conecta el botón que muestra a qué grupos se puede mover
  document.getElementById("mover-" + actividad.id).onclick = function () {
    document.getElementById("opciones-" + actividad.id).hidden = true; // Cierra el menú
    mostrarDestinos(actividad.id);
  };

  // Los botones de la rutina de ejercicio (rutina.js)
  document.getElementById("rutina-" + actividad.id).onclick = function () {
    abrirRutina(actividad.id);
  };
  document.getElementById("abrir-rutina-" + actividad.id).onclick = function () {
    document.getElementById("opciones-" + actividad.id).hidden = true;
    abrirRutina(actividad.id);
  };
  document.getElementById("editar-rutina-" + actividad.id).onclick = function () {
    document.getElementById("opciones-" + actividad.id).hidden = true;
    abrirEditorRutina(actividad.id);
  };

  // Conecta "Lo logré" (objetivo cumplido: pasa a Logros)
  document.getElementById("lograda-" + actividad.id).onclick = function () {
    document.getElementById("opciones-" + actividad.id).hidden = true; // Cierra el menú
    marcarLograda(actividad.id);
  };

  // Conecta el botón que la manda a "Guardadas" (en pausa, al final del grupo)
  document.getElementById("guardar-barra-" + actividad.id).onclick = function () {
    document.getElementById("opciones-" + actividad.id).hidden = true; // Cierra el menú
    guardarBarra(actividad.id);
  };

  // Conecta el botón que muestra los adornos que tengo (tienda.js)
  document.getElementById("adornar-boton-" + actividad.id).onclick = function () {
    document.getElementById("opciones-" + actividad.id).hidden = true; // Cierra el menú
    mostrarPersonalizar(actividad.id);
  };

  // Conecta el botón ⋮ de la esquina
  document.getElementById("menu-" + actividad.id).onclick = function () {
    const opciones = document.getElementById("opciones-" + actividad.id);
    const caja = document.getElementById("caja-" + actividad.id);
    const destinos = document.getElementById("destinos-" + actividad.id);
    const adornar = document.getElementById("adornar-" + actividad.id);
    if (!caja.hidden || !destinos.hidden || !adornar.hidden) { // Si algo de esto está abierto, el ⋮ lo cierra
      caja.hidden = true;
      destinos.hidden = true;
      adornar.hidden = true;
      return;
    }
    // "Mover a…" solo sale si hay otro grupo a donde llevarla
    document.getElementById("mover-" + actividad.id).hidden = grupos.length < 2;
    // "Lo logré" no sale en Satisfacción (lo que disfrutas no se termina)
    document.getElementById("lograda-" + actividad.id).hidden = actividad.grupo === GRUPO_PRINCIPAL.id;
    opciones.hidden = !opciones.hidden; // Si no, abre o cierra el menú
  };

  // Conecta el botón de guardar los ajustes (duración y tipo)
  document.getElementById("guardar-" + actividad.id).onclick = function () {
    const cantidad = Number(document.getElementById("cantidad-" + actividad.id).value);
    const unidad = document.getElementById("unidad-" + actividad.id).value;
    const tipo = document.getElementById("tipo-" + actividad.id).value;
    if (cantidad <= 0) return; // No deja guardar cero ni números negativos
    if (tipo === CONTEO) {
      const meta = Math.round(Number(document.getElementById("meta-" + actividad.id).value));
      if (!(meta >= 1 && meta <= META_MAXIMA)) return; // La meta va de 1 a 100
      actividad.meta = meta;
      const unidadConteo = document.getElementById("unidadconteo-" + actividad.id).value.trim();
      if (unidadConteo) actividad.unidadConteo = unidadConteo;
      else delete actividad.unidadConteo;
    }
    guardarDuracion(actividad.id, cantidad, unidad);
    // Si sale o no en Mi informe: solo se anota cuando está apagado (así las barras de siempre no cambian)
    if (document.getElementById("informe-" + actividad.id).checked) delete actividad.informe;
    else actividad.informe = false;
    guardarTipo(actividad.id, tipo); // Este también guarda la lista de barras
    document.getElementById("caja-" + actividad.id).hidden = true;
  };

  // Al cambiar el tipo en Ajustes, cambian los campos (y una de conteo arranca volviendo a cero cada día)
  document.getElementById("tipo-" + actividad.id).onchange = function () {
    if (this.value === CONTEO && tipoDe(actividad.id) !== CONTEO) {
      document.getElementById("cantidad-" + actividad.id).value = 1;
      document.getElementById("unidad-" + actividad.id).value = "dias";
    }
    camposSegunTipo(actividad.id);
  };

  // Conecta el arrastre de la barra, el de mover la tarjeta, y la muestra según su tipo
  conectarArrastre(actividad.id);
  conectarMover(actividad.id);
  aplicarTipo(actividad.id);
  pintarPersonalizacion(actividad.id); // Su forma y su adorno de la tienda, si tiene (tienda.js)

  // Si no es del grupo que estoy viendo, la escondo
  document.getElementById("necesidad-" + actividad.id).hidden = !seVe(actividad);
}

// ===== GUARDADAS: BARRAS EN PAUSA DENTRO DEL GRUPO =====
// Las barras que no te comprometes a hacer ahora se pueden "pasar a Guardadas": salen del panel
// y quedan como un renglón con su nombre en una lista plegable al final del mismo grupo.
// Así no se ven vacías ni rojas (eso desanima). Mientras están guardadas quedan CONGELADAS:
// no se vacían, no salen en el informe y no cuentan para nada. Con "Traer" vuelven como estaban.
// Se guarda en actividad.guardada la hora en que se guardó (y en la nube, en la columna "guardada").

// Cuántas barras a la vista tiene un grupo antes de sugerir guardar algunas (Satisfacción no cuenta:
// las cosas que disfrutas pueden ser todas las que quieras)
const POCAS_BARRAS = 3;

// ¿Esta barra se ve en el panel ahora? (es del grupo que estoy viendo y no está guardada)
function seVe(actividad) {
  return actividad.grupo === grupoActual && !actividad.guardada && !actividad.lograda;
}

function guardarBarra(id) {
  const actividad = actividades.find(a => a.id === id);
  actividad.guardada = Date.now();
  guardarActividades(); // nube.js nota el cambio y lo sube solo
  document.getElementById("necesidad-" + id).hidden = true;
  pintarGuardadas();
  mostrarAviso(actividad.nombre + " quedó en Guardadas. Ahí no se vacía.");
}

// La trae de vuelta al panel, al final del grupo, con el mismo nivel que tenía al guardarla
function traerBarra(id) {
  const puesto = actividades.findIndex(a => a.id === id);
  const [actividad] = actividades.splice(puesto, 1);
  // Corro "la última vez" lo mismo que estuvo guardada (o en Logros): así ese tiempo no la vació
  const tiempoGuardada = Math.max(0, Date.now() - (actividad.guardada || actividad.lograda));
  const ultima = localStorage.getItem(id + "-ultimaVez");
  if (ultima !== null) localStorage.setItem(id + "-ultimaVez", Number(ultima) + tiempoGuardada);
  delete actividad.guardada;
  delete actividad.lograda;
  actividades.push(actividad);
  guardarActividades();
  const tarjeta = document.getElementById("necesidad-" + id);
  document.getElementById("tarjeta-agregar").before(tarjeta);
  tarjeta.hidden = !seVe(actividad);
  actualizarBarra(id);
  pintarGuardadas();
}

// Pinta la lista "Guardadas" del grupo que estoy viendo (si no hay ninguna, ni aparece)
// y, si hay muchas barras a la vista, el consejo de dejar pocas
function pintarGuardadas() {
  const caja = document.getElementById("guardadas");
  const lista = document.getElementById("lista-guardadas");
  const guardadas = actividades.filter(a => a.grupo === grupoActual && a.guardada);
  caja.hidden = guardadas.length === 0;
  document.getElementById("cuantas-guardadas").textContent = guardadas.length;
  if (guardadas.length === 0) lista.hidden = true;
  document.getElementById("abrir-guardadas").setAttribute("aria-expanded", String(!lista.hidden));
  lista.innerHTML = "";
  pintarLogros();
  for (const actividad of guardadas) {
    const fila = document.createElement("li");
    const nombre = document.createElement("span");
    nombre.textContent = actividad.nombre; // Como texto puro, por si el nombre trae algo raro
    const traer = document.createElement("button");
    traer.innerHTML = icono("traer") + " Traer";
    traer.onclick = function () {
      traerBarra(actividad.id);
    };
    fila.append(nombre, traer);
    lista.append(fila);
  }
  pintarConsejo();
}

// ===== LO LOGRÉ: OBJETIVOS CUMPLIDOS =====
// Hay barras que se MANTIENEN (ejercicio, dormir: siempre se vuelven a llenar) y otras que son
// OBJETIVOS: llega un día en que ya está (aprender algo hasta donde querías). Para esas,
// "Lo logré" la saca del panel y la pone en "Logros", al final del grupo: en vez de una barra
// vaciándose, queda algo de lo que estar orgulloso. Queda congelada como las guardadas y se
// puede traer de vuelta. Se guarda en actividad.lograda la hora (y en la nube, en "lograda").
// No sale en Satisfacción: lo que disfrutas no es un objetivo que se termina.
function marcarLograda(id) {
  const actividad = actividades.find(a => a.id === id);
  actividad.lograda = Date.now();
  guardarActividades();
  document.getElementById("necesidad-" + id).hidden = true;
  pintarGuardadas();
  mostrarAviso("¡Lo lograste! " + actividad.nombre + " quedó en tus Logros.");
}

function pintarLogros() {
  const caja = document.getElementById("logros");
  const lista = document.getElementById("lista-logros");
  const logros = actividades.filter(a => a.grupo === grupoActual && a.lograda);
  caja.hidden = logros.length === 0;
  document.getElementById("cuantos-logros").textContent = logros.length;
  if (logros.length === 0) lista.hidden = true;
  document.getElementById("abrir-logros").setAttribute("aria-expanded", String(!lista.hidden));
  lista.innerHTML = "";
  for (const actividad of logros) {
    const fila = document.createElement("li");
    const nombre = document.createElement("span");
    nombre.textContent = actividad.nombre;
    const fecha = document.createElement("small");
    fecha.textContent = "Logrado el " + new Date(actividad.lograda).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" });
    nombre.append(document.createElement("br"), fecha);
    const traer = document.createElement("button");
    traer.innerHTML = icono("traer") + " Traer";
    traer.onclick = function () {
      traerBarra(actividad.id);
    };
    fila.append(nombre, traer);
    lista.append(fila);
  }
}

document.getElementById("abrir-logros").onclick = function () {
  const lista = document.getElementById("lista-logros");
  lista.hidden = !lista.hidden;
  this.setAttribute("aria-expanded", String(!lista.hidden));
};

// Un consejo tranquilo cuando un grupo tiene más de 3 barras a la vista. Sale una vez por grupo:
// al tocar "Entendido" ya no vuelve a salir en ese grupo.
// Solo sale en Desarrollo externo (las metas, que pueden ser muchas: conviene ir por pocas a la vez).
// En Satisfacción cada quien hace las que quiera, y en Desarrollo interno todas son necesarias.
const GRUPOS_CON_CONSEJO = ["desarrollo externo", "externo"];
function pintarConsejo() {
  const consejo = document.getElementById("consejo-pocas");
  const vistos = JSON.parse(localStorage.getItem("consejo-pocas-visto") || "[]");
  const aLaVista = actividades.filter(seVe).length;
  const grupo = grupos.find(g => g.id === grupoActual);
  const conConsejo = grupo && GRUPOS_CON_CONSEJO.includes(grupo.nombre.trim().toLowerCase());
  consejo.hidden = !conConsejo || vistos.includes(grupoActual) || aLaVista <= POCAS_BARRAS;
}

document.getElementById("abrir-guardadas").onclick = function () {
  const lista = document.getElementById("lista-guardadas");
  lista.hidden = !lista.hidden;
  this.setAttribute("aria-expanded", String(!lista.hidden));
};
document.getElementById("consejo-entendido").onclick = function () {
  const vistos = JSON.parse(localStorage.getItem("consejo-pocas-visto") || "[]");
  if (!vistos.includes(grupoActual)) vistos.push(grupoActual);
  localStorage.setItem("consejo-pocas-visto", JSON.stringify(vistos));
  pintarConsejo();
};

// ===== MOVER UNA BARRA A OTRO GRUPO =====
// Muestra, dentro de la tarjeta, un botón por cada uno de los otros grupos
function mostrarDestinos(id) {
  const destinos = document.getElementById("destinos-" + id);
  destinos.innerHTML = "<small>Mover a:</small>";
  const actual = actividades.find(a => a.id === id).grupo;
  for (const grupo of grupos) {
    if (grupo.id === actual) continue;
    const boton = document.createElement("button");
    boton.textContent = grupo.nombre; // Como texto puro, por si el nombre trae algo raro
    boton.onclick = function () {
      destinos.hidden = true;
      moverBarra(id, grupo.id);
    };
    destinos.append(boton);
  }
  const cancelar = document.createElement("button");
  cancelar.className = "boton-cancelar";
  cancelar.textContent = "Cancelar";
  cancelar.onclick = function () {
    destinos.hidden = true;
  };
  destinos.append(cancelar);
  destinos.hidden = false;
}

// Pasa la barra a otro grupo. Es la misma barra (mismo id), así que conserva
// nivel, duración, historial y contadores; solo cambia su grupo. Queda de última en el grupo nuevo.
function moverBarra(id, grupoId) {
  const puesto = actividades.findIndex(a => a.id === id);
  const [actividad] = actividades.splice(puesto, 1);
  actividad.grupo = grupoId;
  actividades.push(actividad);
  guardarActividades(); // nube.js nota el cambio y lo sube solo

  // La tarjeta se va al final (antes de "Nueva barra") y se esconde, porque ya no es de este grupo
  const tarjeta = document.getElementById("necesidad-" + id);
  document.getElementById("tarjeta-agregar").before(tarjeta);
  tarjeta.hidden = !seVe(actividad);

  const destino = grupos.find(g => g.id === grupoId);
  mostrarAviso(actividad.nombre + " se movió a " + destino.nombre);
}

// Aviso cortico abajo de la pantalla, que se va solo
function mostrarAviso(texto) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = texto;
  aviso.hidden = false;
  aviso.classList.remove("saliendo");
  clearTimeout(mostrarAviso.espera);
  mostrarAviso.espera = setTimeout(function () {
    aviso.classList.add("saliendo"); // Se desvanece (estilos.css)...
    mostrarAviso.espera = setTimeout(() => { aviso.hidden = true; }, 400); // ...y después se esconde
  }, 2500);
}

// Fabrica un botón de pestaña por cada grupo, más el "+" para crear uno nuevo
// Las pestañas (menos Satisfacción) se pueden arrastrar para cambiarlas de puesto,
// o llevar a la papelera para borrar el grupo. Satisfacción siempre se queda de primera.
function pintarPestanas() {
  const contenedor = document.getElementById("pestanas");
  contenedor.innerHTML = "";
  for (const grupo of grupos) {
    const boton = document.createElement("button");
    boton.className = "pestana";
    boton.classList.toggle("activa", grupo.id === grupoActual);
    boton.textContent = grupo.nombre;
    boton.dataset.grupo = grupo.id; // Para saber de qué grupo es al reordenar
    boton.onclick = function () {
      mostrarGrupo(grupo.id);
    };
    if (grupo.id !== GRUPO_PRINCIPAL.id) {
      hacerDespegable(boton, {
        // Si el dedo pasó la mitad de otra pestaña (que no sea Satisfacción ni el "+"), me cambio con ella.
        // Lo de "la mitad" evita que tiemble cuando las pestañas son de distinto ancho.
        alMover: function (x, y) {
          const otra = document.elementsFromPoint(x, y)
            .map(elemento => elemento.closest(".pestana"))
            .find(p => p && p !== boton && p.dataset.grupo && p.dataset.grupo !== GRUPO_PRINCIPAL.id);
          if (!otra) return;
          const caja = otra.getBoundingClientRect();
          const mitad = caja.left + caja.width / 2;
          if (boton.compareDocumentPosition(otra) & Node.DOCUMENT_POSITION_FOLLOWING) {
            if (x > mitad) otra.after(boton);  // La otra estaba después: me pongo detrás de ella
          } else if (x < mitad) {
            otra.before(boton);                // La otra estaba antes: me pongo delante de ella
          }
        },
        // Guardo el orden de los grupos como quedó en pantalla
        alSoltar: function () {
          const orden = [...document.querySelectorAll("#pestanas .pestana")].map(p => p.dataset.grupo);
          grupos.sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
          guardarGrupos();
        },
        alBorrar: function () {
          borrarGrupo(grupo.id);
        },
      });
    }
    contenedor.append(boton);
  }
  const nuevo = document.createElement("button");
  nuevo.className = "pestana pestana-nueva";
  nuevo.textContent = "+";
  nuevo.setAttribute("aria-label", "Nuevo grupo");
  nuevo.onclick = crearGrupo;
  contenedor.append(nuevo);
}

// Muestra solo las barras de un grupo y pinta su pestaña
function mostrarGrupo(id) {
  grupoActual = id;
  let puesto = 0; // Para que las tarjetas aparezcan una tras otra
  for (const actividad of actividades) {
    const tarjeta = document.getElementById("necesidad-" + actividad.id);
    tarjeta.hidden = !seVe(actividad);
    if (!tarjeta.hidden) tarjeta.style.setProperty("--i", puesto++);
  }
  document.getElementById("tarjeta-agregar").style.setProperty("--i", puesto);
  // Animación de entrada (estilos.css): se quita al rato, para que no se repita al mover tarjetas
  const panel = document.getElementById("panel");
  panel.classList.remove("entrando");
  void panel.offsetWidth; // Obliga al navegador a notar que se quitó, para que vuelva a empezar
  panel.classList.add("entrando");
  clearTimeout(mostrarGrupo.espera);
  mostrarGrupo.espera = setTimeout(() => panel.classList.remove("entrando"), 1200);
  pintarPestanas();
  pintarGuardadas(); // La lista "Guardadas" de este grupo
  // En Desarrollo, una barra nueva arranca siendo de Desarrollo (arrastrar + contador de días)
  const tipoNuevo = document.getElementById("nuevo-tipo");
  tipoNuevo.value = id === "desarrollo" ? "niveles" : "clic";
  actualizarFormularioNuevo();
  // Si el grupo se llama como un tema de ejemplos (ej: "Desarrollo externo"), muestro ese tema.
  // Algunos nombres cortos también cuentan (ej: "Externo")
  const nombreGrupo = ((grupos.find(g => g.id === id) || {}).nombre || "").trim().toLowerCase();
  const NOMBRES_CORTOS = { "externo": "Desarrollo externo" };
  const tema = NOMBRES_CORTOS[nombreGrupo] || Object.keys(EJEMPLOS).find(t => t.toLowerCase() === nombreGrupo);
  if (tema && typeof pintarEjemplos === "function" && selectorEjemplos.value !== tema) {
    selectorEjemplos.value = tema;
    pintarEjemplos();
  }
  // Satisfacción no se puede renombrar ni borrar
  document.getElementById("renombrar-grupo").disabled = id === GRUPO_PRINCIPAL.id;
  document.getElementById("borrar-grupo").disabled = id === GRUPO_PRINCIPAL.id;
}

// ===== DESLIZAR A LOS LADOS PARA CAMBIAR DE GRUPO =====
// En el celular: deslizar el dedo rápido hacia la izquierda pasa al grupo de la derecha, y al revés
// (como pasar fotos). No da la vuelta: en el primer grupo y en el último no pasa nada.
// No choca con arrastrar barras ni con mover tarjetas: esos piden dejar el dedo quieto un momento
// antes de moverlo, y un deslizón arranca de una. Tampoco cuenta si el dedo va más hacia arriba
// o hacia abajo que de lado: eso era para bajar la página.
const DESLIZAR_DISTANCIA = 70; // Cuánto hay que deslizar de lado (píxeles)
const DESLIZAR_TIEMPO = 600;   // En cuánto tiempo, como máximo (milisegundos)
const DESLIZAR_ARRANQUE = 250; // Si el dedo se quedó quieto más que esto antes de moverse, no es un deslizón
let deslizon = null;           // Dónde y cuándo empezó el dedo (null si este toque no sirve para deslizar)

// No se desliza desde los campos, los menús, las ventanas ni el recorrido, ni si hay un solo grupo
function sePuedeDeslizar(tocado) {
  if (grupos.length < 2) return false;
  if (!document.getElementById("recorrido").hidden || !document.getElementById("informe").hidden) return false;
  return !tocado.closest("input, select, textarea, .ajustes, .ventana, #menu-principal, [id^='ventana-'], #oferta-recorrido");
}

document.addEventListener("touchstart", function (evento) {
  deslizon = null;
  if (evento.touches.length !== 1 || !sePuedeDeslizar(evento.target)) return;
  const dedo = evento.touches[0];
  deslizon = { x: dedo.clientX, y: dedo.clientY, hora: Date.now(), arranco: false };
}, { passive: true });

document.addEventListener("touchmove", function (evento) {
  if (!deslizon) return;
  // Si ya agarró una barra o despegó una tarjeta, esto no es un deslizón
  if (document.querySelector(".levantada, .agarrada")) { deslizon = null; return; }
  const dedo = evento.touches[0];
  if (!deslizon.arranco && Math.hypot(dedo.clientX - deslizon.x, dedo.clientY - deslizon.y) > 10) {
    deslizon.arranco = true;
    if (Date.now() - deslizon.hora > DESLIZAR_ARRANQUE) deslizon = null; // Se quedó quieto antes: era otra cosa
  }
}, { passive: true });

document.addEventListener("touchend", function (evento) {
  if (!deslizon) return;
  const dedo = evento.changedTouches[0];
  const dx = dedo.clientX - deslizon.x;
  const dy = dedo.clientY - deslizon.y;
  const tardo = Date.now() - deslizon.hora;
  deslizon = null;
  if (tardo > DESLIZAR_TIEMPO || Math.abs(dx) < DESLIZAR_DISTANCIA || Math.abs(dx) < 2 * Math.abs(dy)) return;
  irAlGrupoVecino(dx < 0 ? 1 : -1);
}, { passive: true });

document.addEventListener("touchcancel", function () {
  deslizon = null;
});

// Pasa al grupo de al lado (+1 el de la derecha, -1 el de la izquierda); las tarjetas entran por ese lado
function irAlGrupoVecino(paso) {
  const destino = grupos.findIndex(g => g.id === grupoActual) + paso;
  if (destino < 0 || destino >= grupos.length) return;
  mostrarGrupo(grupos[destino].id);
  const panel = document.getElementById("panel");
  panel.classList.remove("desde-derecha", "desde-izquierda");
  void panel.offsetWidth; // Para que la animación vuelva a empezar
  panel.classList.add(paso > 0 ? "desde-derecha" : "desde-izquierda");
  clearTimeout(irAlGrupoVecino.espera);
  irAlGrupoVecino.espera = setTimeout(() => panel.classList.remove("desde-derecha", "desde-izquierda"), 500);
  // La pestaña del grupo nuevo, a la vista (por si hay muchas)
  const pestana = document.querySelector(".pestana.activa");
  if (pestana) pestana.scrollIntoView({ block: "nearest", inline: "nearest" });
}

// ===== MUDANZA DE DATOS VIEJOS =====
// La versión anterior de Desarrollo guardaba puntos (10 por clic).
// Aquí los convierto en rellenos (10 puntos = 1 relleno) para no perder el nivel.
// Se anotan con fecha 0 (año 1970) para que sumen al nivel pero no a "hoy" ni a "mes".
// Solo hace algo la primera vez; después ya no quedan puntos que mudar.
for (const actividad of actividades) {
  const puntos = localStorage.getItem(actividad.id + "-puntos");
  if (puntos === null) continue;
  if (localStorage.getItem(actividad.id + "-registro") === null) {
    const cantidad = Math.floor(Number(puntos) / 10);
    localStorage.setItem(actividad.id + "-registro", JSON.stringify(new Array(cantidad).fill(0)));
  }
  localStorage.removeItem(actividad.id + "-puntos");
  localStorage.removeItem(actividad.id + "-puntosAnterior");
}

// ===== LIMPIEZA: SE QUITÓ LA PESTAÑA EMOCIONES =====
// Si alguien tenía barras de emociones, las borra junto con sus datos.
// Solo hace algo la primera vez; después ya no quedan.
if (actividades.some(a => a.tipo === "emociones")) {
  for (const actividad of actividades) {
    if (actividad.tipo === "emociones") borrarDatos(actividad.id);
  }
  actividades = actividades.filter(a => a.tipo !== "emociones");
  guardarActividades();
}

// ===== MUDANZA: DE PESTAÑAS FIJAS A GRUPOS Y TIPOS =====
// Antes "tipo" decía la pestaña (satisfaccion o desarrollo) y el modo de llenado se guardaba aparte.
// Ahora "grupo" dice la pestaña y "tipo" dice cómo se llena.
// Las de Desarrollo pasan a un grupo Desarrollo y quedan de tipo "con niveles".
// Solo hace algo la primera vez; después ya todas tienen grupo.
if (actividades.some(a => !a.grupo)) {
  for (const actividad of actividades) {
    if (actividad.grupo) continue;
    if (actividad.tipo === "desarrollo") {
      actividad.grupo = "desarrollo";
      actividad.tipo = "niveles";
    } else {
      actividad.grupo = GRUPO_PRINCIPAL.id;
      actividad.tipo = localStorage.getItem(actividad.id + "-modo") === "manual" ? "arrastre" : "clic";
    }
    localStorage.removeItem(actividad.id + "-modo");
  }
  if (actividades.some(a => a.grupo === "desarrollo") && !grupos.some(g => g.id === "desarrollo")) {
    grupos.push({ id: "desarrollo", nombre: "Desarrollo" });
    guardarGrupos();
  }
  guardarActividades();
}

// ===== MUDANZA: DESARROLLO EN UN SOLO TIPO =====
// Las barras del grupo Desarrollo pasan todas al tipo de Desarrollo (arrastrar + contador de días).
// Es la misma barra: no pierde nivel, duración, historial ni rellenos. Se hace una sola vez por dispositivo,
// así si después alguien pone una barra de un clic en Desarrollo, se respeta.
if (localStorage.getItem("mudanza-desarrollo") === null) {
  let cambio = false;
  for (const actividad of actividades) {
    if (actividad.grupo === "desarrollo" && actividad.tipo !== "niveles") {
      actividad.tipo = "niveles";
      cambio = true;
    }
  }
  if (cambio) guardarActividades();
  localStorage.setItem("mudanza-desarrollo", "si");
}

// Por si acaso: Satisfacción siempre existe, y una barra sin grupo conocido se va a Satisfacción
if (!grupos.some(g => g.id === GRUPO_PRINCIPAL.id)) {
  grupos.unshift(GRUPO_PRINCIPAL);
  guardarGrupos();
}
for (const actividad of actividades) {
  if (!grupos.some(g => g.id === actividad.grupo)) actividad.grupo = GRUPO_PRINCIPAL.id;
}

// ===== ARRANQUE =====
// Fabrica una barra por cada actividad de la lista
for (const actividad of actividades) {
  crearBarra(actividad);
}

// Llena el selector de tipo de la tarjeta "Nueva barra"
const selectorNuevoTipo = document.getElementById("nuevo-tipo");
selectorNuevoTipo.innerHTML = opcionesDeTipo();

// Muestra en "Nueva barra" los campos que tocan según el tipo:
// las de arrastre no tienen botón; las de conteo piden la meta y la unidad
function actualizarFormularioNuevo() {
  const tipo = selectorNuevoTipo.value;
  document.getElementById("campo-boton").hidden = seArrastra(tipo);
  document.getElementById("campos-conteo-nuevo").hidden = tipo !== CONTEO;
  document.getElementById("nuevo-boton").placeholder = tipo === CONTEO ? "Ej: Tomé un vaso" : "Ej: Cociné";
}
selectorNuevoTipo.onchange = actualizarFormularioNuevo;

// Conecta el botón que abre la cajita de "Nueva barra"
document.getElementById("abrir-agregar").onclick = function () {
  const caja = document.getElementById("caja-agregar");
  caja.hidden = !caja.hidden;
};

// Conecta el botón de "Agregar"
document.getElementById("confirmar-agregar").onclick = function () {
  const nombre = document.getElementById("nuevo-nombre").value.trim();
  const boton = document.getElementById("nuevo-boton").value.trim();
  if (nombre === "") return; // No deja crear una barra sin nombre
  const extra = {};
  if (selectorNuevoTipo.value === CONTEO) {
    extra.meta = Math.round(Number(document.getElementById("nueva-meta").value));
    if (!(extra.meta >= 1 && extra.meta <= META_MAXIMA)) return; // La meta va de 1 a 100
    extra.unidadConteo = document.getElementById("nueva-unidad").value.trim();
  }
  agregarActividad(nombre, boton, selectorNuevoTipo.value, extra);
  document.getElementById("nuevo-nombre").value = "";
  document.getElementById("nuevo-boton").value = "";
  document.getElementById("caja-agregar").hidden = true;
};

// Los ejemplos: un selector con los temas y, debajo, un botoncito por cada barra del tema escogido.
// Un toque y queda agregada en el grupo que estoy viendo.
const selectorEjemplos = document.getElementById("tema-ejemplos");
for (const tema of Object.keys(EJEMPLOS)) {
  const opcion = document.createElement("option");
  opcion.value = tema;
  opcion.textContent = tema;
  selectorEjemplos.append(opcion);
}

function pintarEjemplos() {
  const chips = document.getElementById("chips");
  chips.innerHTML = "";
  for (const ejemplo of EJEMPLOS[selectorEjemplos.value]) {
    const boton = document.createElement("button");
    boton.textContent = ejemplo.nombre;
    boton.onclick = function () {
      agregarActividad(ejemplo.nombre, ejemplo.boton, ejemplo.tipo, ejemplo);
      document.getElementById("caja-agregar").hidden = true;
    };
    chips.append(boton);
  }
  actualizarPreestablecidas();
}
selectorEjemplos.onchange = pintarEjemplos;
pintarEjemplos();

// ===== MENÚ ☰ Y RESPALDO =====
// Abre o cierra el menú de la esquina
document.getElementById("boton-menu-principal").onclick = function () {
  const menu = document.getElementById("menu-principal");
  menu.hidden = !menu.hidden;
  // Al abrirlo, pongo al día la línea de cómo va la nube (nube.js)
  if (!menu.hidden && typeof pintarEstadoNube === "function") pintarEstadoNube();
};

// Si toco cualquier otra parte de la página, el menú se cierra
document.addEventListener("click", function (evento) {
  const menu = document.getElementById("menu-principal");
  const boton = document.getElementById("boton-menu-principal");
  // (uso "contains" porque el toque puede caer en el dibujito del ícono, que está dentro del botón)
  if (!menu.contains(evento.target) && !boton.contains(evento.target)) menu.hidden = true;
});

// Conecta los botones del menú para renombrar y borrar el grupo que estoy viendo
document.getElementById("renombrar-grupo").onclick = function () {
  document.getElementById("menu-principal").hidden = true;
  renombrarGrupo();
};
document.getElementById("borrar-grupo").onclick = function () {
  document.getElementById("menu-principal").hidden = true;
  borrarGrupo(grupoActual);
};

// Dice si un dato de la libreta es de esta app
// (en mao-oss77.github.io todas mis páginas comparten la misma libreta,
//  así que solo tomo lo que es de las barras)
function esDatoDeLaApp(clave) {
  if (clave === "actividades" || clave === "grupos" || clave === "desarrolloPorDefecto") return true;
  if (clave === "mis-frases" || clave === "frases-activas" || clave === "frases-solo-mias") return true; // frases.js
  return actividades.some(a => clave.startsWith(a.id + "-"));
}

// Descarga un archivo con todos los datos de las barras
function exportarRespaldo() {
  const datos = {};
  for (let i = 0; i < localStorage.length; i++) {
    const clave = localStorage.key(i);
    if (esDatoDeLaApp(clave)) datos[clave] = localStorage.getItem(clave);
  }
  // La marca "app" sirve para reconocer el archivo al cargarlo
  const respaldo = { app: "barras", version: 1, fecha: new Date().toISOString(), datos: datos };

  // Convierte el respaldo en un archivo y lo descarga con un enlace invisible
  const archivo = new Blob([JSON.stringify(respaldo)], { type: "application/json" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = "respaldo-barras-" + new Date().toISOString().slice(0, 10) + ".json";
  enlace.click();
  setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 1000); // Limpia después
}

// Lee el archivo escogido y deja la app como estaba en ese respaldo
// (los respaldos viejos, sin grupos, se mudan solos al recargar)
function importarRespaldo(archivo) {
  const lector = new FileReader();
  lector.onload = function () {
    let respaldo = null;
    try {
      respaldo = JSON.parse(lector.result);
    } catch (error) {
      // No era un archivo de texto válido: respaldo se queda en null
    }
    if (!respaldo || respaldo.app !== "barras" || !respaldo.datos) {
      alert("Ese archivo no es un respaldo de las barras.");
      return;
    }
    const fecha = new Date(respaldo.fecha).toLocaleDateString();
    if (!confirm("¿Cargar el respaldo del " + fecha + "? Se reemplazan las barras que tienes ahora.")) return;

    // Primero anoto las claves (si borro mientras recorro, se corren los puestos)
    const claves = [];
    for (let i = 0; i < localStorage.length; i++) claves.push(localStorage.key(i));
    // Borro los datos actuales de las barras...
    for (const clave of claves) {
      if (esDatoDeLaApp(clave)) localStorage.removeItem(clave);
    }
    // ...y escribo los del respaldo
    for (const clave in respaldo.datos) {
      localStorage.setItem(clave, respaldo.datos[clave]);
    }
    location.reload(); // Vuelve a abrir la app con los datos nuevos
  };
  lector.readAsText(archivo);
}

// Conecta los botones del menú
document.getElementById("exportar").onclick = function () {
  exportarRespaldo();
  document.getElementById("menu-principal").hidden = true;
};
document.getElementById("importar").onclick = function () {
  document.getElementById("archivo-respaldo").click(); // Abre el selector de archivos
};
document.getElementById("archivo-respaldo").onchange = function () {
  const archivo = this.files[0];
  if (archivo) importarRespaldo(archivo);
  this.value = ""; // Para poder escoger el mismo archivo otra vez si hace falta
  document.getElementById("menu-principal").hidden = true;
};

// ===== APP INSTALABLE =====
// Enciende el ayudante que deja abrir la app sin internet (sw.js)
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(function () {
    // Si no se pudo, la app sigue funcionando igual, solo que no abre sin internet
  });
}

// El navegador avisa cuando se puede instalar: guardo ese aviso y muestro el botón del menú
let avisoInstalar = null;
window.addEventListener("beforeinstallprompt", function (evento) {
  evento.preventDefault(); // Que no salga su cartelito solo; lo saco yo cuando toque el botón
  avisoInstalar = evento;
  document.getElementById("instalar-app").hidden = false;
});
document.getElementById("instalar-app").onclick = function () {
  document.getElementById("menu-principal").hidden = true;
  if (!avisoInstalar) return;
  avisoInstalar.prompt();  // Sale la pregunta del navegador: "¿Instalar?"
  avisoInstalar = null;    // Solo sirve una vez
  this.hidden = true;
};
// Ya quedó instalada: el botón sobra
window.addEventListener("appinstalled", function () {
  document.getElementById("instalar-app").hidden = true;
});

mostrarGrupo(GRUPO_PRINCIPAL.id);   // Arranca en Satisfacción
actualizarTodas();                  // Las pinta al abrir
setInterval(actualizarTodas, 1000); // Y las repinta cada segundo
