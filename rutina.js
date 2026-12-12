// ===== RUTINA DE EJERCICIO =====
// Un tipo de barra especial ("rutina"), para quien quiere que la app lo guíe paso a paso.
// (Quien ya hace ejercicio por su cuenta usa la barra simple "Ejercicio": esta es opcional.)
// - En reposo funciona como las de arrastrar: se vacía con el tiempo (por defecto 3 días)
//   y cuenta los días en que la llenaste.
// - Con el botón "Abrir rutina" se abre la VISTA GRANDE: figura animada, nombre, tiempo
//   corriendo y la barra subiendo. Letras grandes: el celular está lejos mientras haces ejercicio.
// - Cada ejercicio arranca con un toque. Al acabar su tiempo el celular vibra y espera otro toque
//   (cada quien descansa lo que necesite).
// - La barra sube según el tiempo hecho de toda la rutina. Si sales a la mitad, queda hasta donde
//   llegaste (nunca baja por salir). Al terminar todo, queda llena.
// - Usa lo mismo de siempre para llenar (historial, contador de días y XP), una sola vez al salir.
// - Cada barra de rutina guarda su propia rutina (actividad.rutina) si la persona la edita;
//   si no, usa la de por defecto.

// ===== LA RUTINA DE POR DEFECTO =====
// 4 ejercicios sin aparatos (la gente está en su casa). Pocos a propósito: una lista larga da pereza.
// El cardio va primero para calentar; después se alterna cardio y fuerza.
const RUTINA_POR_DEFECTO = {
  vueltas: 4,
  ejercicios: [
    { nombre: "Saltos de tijera", segundos: 40 },
    { nombre: "Sentadillas",      segundos: 40 },
    { nombre: "Rodillas altas",   segundos: 40 },
    { nombre: "Flexiones",        segundos: 40 },
  ],
};
const SEGUNDOS_MIN = 10;
const SEGUNDOS_MAX = 120;
const VUELTAS_MAX = 10;
const FELICITACIONES = ["¡Bien hecho!", "¡Excelente!", "¡Increíble!"];

// Cómo se hace cada ejercicio conocido (se reconoce por el nombre, sin tildes ni mayúsculas)
const INSTRUCCIONES = {
  tijera:     "Abre y cierra piernas y brazos saltando suave.",
  sentadilla: "Baja como si te sentaras en una silla, espalda recta.",
  rodilla:    "Trota en el sitio subiendo las rodillas.",
  flexion:    "Si cuestan, hazlas con las rodillas en el piso o contra la pared.",
};

// ===== LAS FIGURAS ANIMADAS =====
// Figuras de palitos hechas aquí mismo (nada descargado). Cada una tiene dos posturas que se
// turnan (estilos.css, .postura-a y .postura-b), así se entiende el movimiento.
// Todas en un cuadro de 100 x 120.
const CABEZA = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="8"/>';
const FIGURAS = {
  tijera: {
    a: CABEZA(50, 18) + '<path d="M50 26V64M50 34L42 60M50 34L58 60M50 64L46 106M50 64L54 106"/>',
    b: CABEZA(50, 18) + '<path d="M50 26V64M50 34L30 8M50 34L70 8M50 64L32 106M50 64L68 106"/>',
  },
  sentadilla: {
    a: CABEZA(50, 16) + '<path d="M50 24V64M50 34L58 58M50 64L50 106M50 106H62"/>',
    b: CABEZA(46, 42) + '<path d="M46 50L38 80M44 58L72 58M38 80L62 82L60 106M60 106H72"/>',
  },
  rodilla: {
    a: CABEZA(50, 16) + '<path d="M50 24V64M50 34L60 48L68 38M50 34L40 50M50 64L48 106M50 64L68 68L64 90"/>',
    b: CABEZA(50, 16) + '<path d="M50 24V64M50 34L40 48L34 38M50 34L60 50M50 64L54 106M50 64L66 72L60 92"/>',
  },
  flexion: {
    a: CABEZA(20, 54) + '<path d="M27 59L88 90M32 61L32 92M6 94H96"/>',
    b: CABEZA(20, 76) + '<path d="M27 80L88 92M32 82L42 76L36 93M6 95H96"/>',
  },
};
// Para los ejercicios que agregue la persona: una figurita con los brazos arriba, quieta
const FIGURA_GENERICA = CABEZA(50, 22) + '<path d="M50 30V68M50 38L34 18M50 38L66 18M50 68L40 106M50 68L60 106"/>';

// ===== DATOS =====
function sinTildesRutina(texto) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Qué ejercicio conocido es (o null): "Saltos de tijera" → "tijera"
function claveDeEjercicio(nombre) {
  const limpio = sinTildesRutina(nombre);
  return Object.keys(INSTRUCCIONES).find(clave => limpio.includes(clave)) || null;
}

// La rutina de esta barra (una copia: así editar no cambia la de por defecto)
function rutinaDe(actividad) {
  const propia = actividad && actividad.rutina;
  const valida = propia && Array.isArray(propia.ejercicios) && propia.ejercicios.length > 0;
  return JSON.parse(JSON.stringify(valida ? propia : RUTINA_POR_DEFECTO));
}

function dibujoDeEjercicio(nombre) {
  const figura = FIGURAS[claveDeEjercicio(nombre)];
  const inicio = '<svg class="figura-ejercicio" viewBox="0 0 100 120" aria-hidden="true">';
  if (!figura) return inicio + '<g class="quieta">' + FIGURA_GENERICA + "</g></svg>";
  return inicio + '<g class="postura-a">' + figura.a + '</g><g class="postura-b">' + figura.b + "</g></svg>";
}

// ===== LA VISTA GRANDE =====
const vistaRutina = document.getElementById("vista-rutina");
let sesion = null;      // Lo de la rutina que se está haciendo (null si no hay ninguna abierta)
let relojRutina = null; // El que actualiza el tiempo cada rato
let candado = null;     // Para mantener la pantalla encendida (si el celular deja)

function abrirRutina(id) {
  const actividad = actividades.find(a => a.id === id);
  if (!actividad) return;
  const rutina = rutinaDe(actividad);
  sesion = {
    id: id,
    rutina: rutina,
    vuelta: 0,                 // De 0 a vueltas - 1
    ejercicio: 0,              // De 0 a ejercicios - 1
    estado: "espera",          // espera → corriendo ⇄ pausa → (siguiente) … → fin
    faltan: rutina.ejercicios[0].segundos * 1000, // Lo que falta del ejercicio de ahora (ms)
    termina: 0,                // Hora en que se acaba el ejercicio de ahora (cuando está corriendo)
    hechos: 0,                 // Segundos ya hechos de los ejercicios terminados
    total: rutina.ejercicios.reduce((suma, e) => suma + e.segundos, 0) * rutina.vueltas,
    nivelInicial: calcularPorcentaje(id),
    primero: true,             // ¿Todavía no ha empezado ningún ejercicio?
  };
  document.getElementById("rutina-titulo").textContent = actividad.nombre;
  document.getElementById("rutina-fin").hidden = true;
  document.getElementById("rutina-juego").hidden = false;
  vistaRutina.hidden = false;
  document.body.classList.add("con-rutina"); // Que la página de atrás no se mueva
  pedirPantallaEncendida();
  pintarRutina();
}

// El ejercicio de ahora
function ejercicioActual() {
  return sesion.rutina.ejercicios[sesion.ejercicio];
}

// Cuánto lleva hecho de toda la rutina (0 a 100)
function progresoRutina() {
  let hechos = sesion.hechos;
  if (sesion.estado === "corriendo" || sesion.estado === "pausa") {
    const faltan = sesion.estado === "corriendo" ? Math.max(0, sesion.termina - Date.now()) : sesion.faltan;
    hechos += ejercicioActual().segundos - faltan / 1000;
  }
  return Math.min(100, (hechos / sesion.total) * 100);
}

function pintarRutina() {
  if (!sesion) return;
  const ejercicio = ejercicioActual();
  const cuantos = sesion.rutina.ejercicios.length;
  document.getElementById("rutina-indicador").textContent =
    "Vuelta " + (sesion.vuelta + 1) + " de " + sesion.rutina.vueltas + " · Ejercicio " + (sesion.ejercicio + 1) + " de " + cuantos;
  document.getElementById("rutina-suave").hidden = sesion.vuelta !== 0 || sesion.rutina.vueltas === 1;
  const figura = document.getElementById("rutina-figura");
  if (figura.dataset.nombre !== ejercicio.nombre) {
    figura.innerHTML = dibujoDeEjercicio(ejercicio.nombre);
    figura.dataset.nombre = ejercicio.nombre;
  }
  figura.classList.toggle("moviendo", sesion.estado === "corriendo");
  document.getElementById("rutina-nombre").textContent = ejercicio.nombre;
  const clave = claveDeEjercicio(ejercicio.nombre);
  document.getElementById("rutina-instruccion").textContent = clave ? INSTRUCCIONES[clave] : "";

  // El tiempo
  const faltan = sesion.estado === "corriendo" ? Math.max(0, sesion.termina - Date.now()) : sesion.faltan;
  const segundos = Math.ceil(faltan / 1000);
  document.getElementById("rutina-tiempo").textContent = Math.floor(segundos / 60) + ":" + String(segundos % 60).padStart(2, "0");

  // La barra subiendo (nunca por debajo de como estaba)
  const nivel = Math.max(sesion.nivelInicial, progresoRutina());
  const relleno = document.getElementById("rutina-relleno");
  relleno.style.height = nivel + "%";
  relleno.style.background = nivel > 50 ? "var(--acento)" : nivel > 20 ? "#f2c200" : "#e03131";

  // El botón grande y el texto de "siguiente"
  const principal = document.getElementById("rutina-principal");
  const siguiente = document.getElementById("rutina-siguiente");
  if (sesion.estado === "espera") {
    principal.textContent = "Empezar";
    siguiente.textContent = sesion.primero ? "Toca Empezar cuando estés listo." : "Siguiente: " + ejercicio.nombre + ". Toca para empezar.";
  } else if (sesion.estado === "corriendo") {
    principal.textContent = "Pausa";
    siguiente.textContent = "";
  } else if (sesion.estado === "pausa") {
    principal.textContent = "Seguir";
    siguiente.textContent = "En pausa.";
  }
  principal.classList.toggle("suave", sesion.estado === "corriendo");
  document.getElementById("rutina-editar").hidden = sesion.estado === "corriendo";
}

// El botón grande: Empezar / Pausa / Seguir
function tocarPrincipal() {
  if (!sesion) return;
  if (sesion.estado === "espera" || sesion.estado === "pausa") {
    sesion.estado = "corriendo";
    sesion.primero = false;
    sesion.termina = Date.now() + sesion.faltan;
    clearInterval(relojRutina);
    relojRutina = setInterval(revisarTiempo, 200);
  } else if (sesion.estado === "corriendo") {
    sesion.estado = "pausa";
    sesion.faltan = Math.max(0, sesion.termina - Date.now());
    clearInterval(relojRutina);
  }
  pintarRutina();
}

// Cada rato: ¿ya se acabó el ejercicio?
function revisarTiempo() {
  if (!sesion || sesion.estado !== "corriendo") return;
  if (Date.now() >= sesion.termina) {
    clearInterval(relojRutina);
    terminarEjercicio();
  } else {
    pintarRutina();
  }
}

function terminarEjercicio() {
  // Vibra (si el celular puede y la persona ya tocó la pantalla, como pide el navegador)
  const yaToco = !navigator.userActivation || navigator.userActivation.hasBeenActive;
  if (navigator.vibrate && yaToco) navigator.vibrate([250, 120, 250]);
  sesion.hechos += ejercicioActual().segundos;
  sesion.ejercicio++;
  if (sesion.ejercicio >= sesion.rutina.ejercicios.length) {
    sesion.ejercicio = 0;
    sesion.vuelta++;
  }
  if (sesion.vuelta >= sesion.rutina.vueltas) return completarRutina();
  sesion.estado = "espera";
  sesion.faltan = ejercicioActual().segundos * 1000;
  pintarRutina();
}

// ¡Terminó todo! La barra queda llena y sale un mensaje bonito
function completarRutina() {
  sesion.estado = "fin";
  sesion.hechos = sesion.total;
  llenarConLaRutina(100);
  document.getElementById("rutina-juego").hidden = true;
  document.getElementById("rutina-felicitacion").textContent =
    FELICITACIONES[Math.floor(Math.random() * FELICITACIONES.length)];
  const fin = document.getElementById("rutina-fin");
  fin.hidden = false;
  // Una pequeña lluvia de papelitos
  const papelitos = document.getElementById("rutina-papelitos");
  papelitos.innerHTML = "";
  for (let i = 0; i < 18; i++) {
    const papelito = document.createElement("i");
    papelito.style.left = Math.random() * 100 + "%";
    papelito.style.animationDelay = Math.random() * 0.8 + "s";
    papelito.style.background = ["var(--acento)", "#f2c200", "#e8537a", "#4aa3df"][i % 4];
    papelitos.append(papelito);
  }
}

// Sube la barra de verdad (con historial, contador de días y XP), sin bajarla nunca
function llenarConLaRutina(progreso) {
  const id = sesion.id;
  const antes = calcularPorcentaje(id);
  const despues = Math.max(antes, Math.min(100, progreso));
  if (despues - antes < 0.5) return; // No subió nada: no anoto nada
  localStorage.setItem(id + "-anterior", leerUltimaVez(id)); // Para que Deshacer funcione igual
  ponerNivel(id, despues);
  anotarHistorial(id, antes, despues);
  ganarXP(id, antes, despues); // xp.js
  if (despues >= 100) saltito(id);
}

// "Salir": lo que hizo queda en la barra
function salirDeRutina() {
  if (!sesion) return cerrarVistaRutina();
  if (sesion.estado !== "fin") {
    const avance = progresoRutina();
    if (avance > 0 && !confirm("¿Salir de la rutina? Lo que hiciste queda en tu barra.")) return;
    llenarConLaRutina(avance);
  }
  cerrarVistaRutina();
}

function cerrarVistaRutina() {
  clearInterval(relojRutina);
  sesion = null;
  vistaRutina.hidden = true;
  document.body.classList.remove("con-rutina");
  soltarPantallaEncendida();
}

// ===== PANTALLA ENCENDIDA =====
// Si el navegador lo permite, la pantalla no se apaga mientras está la rutina abierta.
// Si no lo permite (algunos iPhone), no pasa nada: la rutina funciona igual.
async function pedirPantallaEncendida() {
  try {
    if ("wakeLock" in navigator) candado = await navigator.wakeLock.request("screen");
  } catch (error) {
    candado = null;
  }
}
function soltarPantallaEncendida() {
  if (candado) candado.release().catch(() => {});
  candado = null;
}
// Al volver a la app (el candado se suelta solo si cambias de app), lo pido otra vez
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && sesion) pedirPantallaEncendida();
});

document.getElementById("rutina-principal").onclick = tocarPrincipal;
document.getElementById("rutina-salir").onclick = salirDeRutina;
document.getElementById("rutina-volver").onclick = cerrarVistaRutina;
document.getElementById("rutina-editar").onclick = function () {
  if (!sesion) return;
  if (sesion.estado === "corriendo") tocarPrincipal(); // Por si acaso: la pauso
  abrirEditorRutina(sesion.id);
};

// ===== EDITAR LA RUTINA =====
// Lista de ejercicios (nombre y segundos), subir/bajar, quitar, agregar; las vueltas;
// y "Restaurar la de por defecto". Se guarda en esa barra (actividad.rutina).
const ventanaEditor = document.getElementById("ventana-rutina");
let borrador = null; // La rutina mientras se edita (se guarda solo al tocar "Guardar")
let editandoId = null;

function abrirEditorRutina(id) {
  editandoId = id;
  borrador = rutinaDe(actividades.find(a => a.id === id));
  pintarEditor();
  ventanaEditor.hidden = false;
}

function pintarEditor() {
  document.getElementById("rutina-vueltas").value = borrador.vueltas;
  const lista = document.getElementById("lista-ejercicios");
  lista.innerHTML = "";
  borrador.ejercicios.forEach(function (ejercicio, i) {
    const fila = document.createElement("li");
    const nombre = document.createElement("input");
    nombre.type = "text";
    nombre.maxLength = 30;
    nombre.value = ejercicio.nombre;
    nombre.setAttribute("aria-label", "Nombre del ejercicio");
    nombre.oninput = function () { ejercicio.nombre = this.value; };
    const segundos = document.createElement("input");
    segundos.type = "number";
    segundos.min = SEGUNDOS_MIN;
    segundos.max = SEGUNDOS_MAX;
    segundos.value = ejercicio.segundos;
    segundos.setAttribute("aria-label", "Segundos");
    segundos.oninput = function () { ejercicio.segundos = Number(this.value); };
    const unidad = document.createElement("span");
    unidad.textContent = "s";
    const botones = document.createElement("div");
    botones.className = "botones-ejercicio";
    const crearBoton = function (nombreIcono, etiqueta, deshabilitado, accion) {
      const boton = document.createElement("button");
      boton.innerHTML = icono(nombreIcono);
      boton.setAttribute("aria-label", etiqueta);
      boton.disabled = deshabilitado;
      boton.onclick = function () { accion(); pintarEditor(); };
      return boton;
    };
    botones.append(
      crearBoton("subir", "Subir", i === 0, () => borrador.ejercicios.splice(i - 1, 0, borrador.ejercicios.splice(i, 1)[0])),
      crearBoton("abajo", "Bajar", i === borrador.ejercicios.length - 1, () => borrador.ejercicios.splice(i + 1, 0, borrador.ejercicios.splice(i, 1)[0])),
      crearBoton("borrar", "Quitar", borrador.ejercicios.length === 1, () => borrador.ejercicios.splice(i, 1))
    );
    fila.append(nombre, segundos, unidad, botones);
    lista.append(fila);
  });
  document.getElementById("mensaje-rutina").textContent = "";
}

function guardarEditor() {
  const vueltas = Math.round(Number(document.getElementById("rutina-vueltas").value));
  const mensaje = document.getElementById("mensaje-rutina");
  const ejercicios = borrador.ejercicios.map(e => ({ nombre: e.nombre.trim(), segundos: Math.round(e.segundos) }));
  if (!(vueltas >= 1 && vueltas <= VUELTAS_MAX)) return (mensaje.textContent = "Las vueltas van de 1 a " + VUELTAS_MAX + ".");
  if (ejercicios.some(e => e.nombre === "")) return (mensaje.textContent = "Cada ejercicio necesita un nombre.");
  if (ejercicios.some(e => !(e.segundos >= SEGUNDOS_MIN && e.segundos <= SEGUNDOS_MAX))) {
    return (mensaje.textContent = "Los segundos van de " + SEGUNDOS_MIN + " a " + SEGUNDOS_MAX + ".");
  }
  const actividad = actividades.find(a => a.id === editandoId);
  const nueva = { vueltas: vueltas, ejercicios: ejercicios };
  // Si quedó igual a la de por defecto, no guardo nada (así sigue la de por defecto)
  if (JSON.stringify(nueva) === JSON.stringify(RUTINA_POR_DEFECTO)) delete actividad.rutina;
  else actividad.rutina = nueva;
  guardarActividades(); // nube.js nota el cambio y lo sube solo
  ventanaEditor.hidden = true;
  // Si la rutina estaba abierta y en espera, empieza de nuevo con la rutina nueva
  if (sesion && sesion.id === editandoId && sesion.estado !== "corriendo") {
    const id = sesion.id;
    cerrarVistaRutina();
    abrirRutina(id);
  }
  mostrarAviso("Rutina guardada.");
}

document.getElementById("agregar-ejercicio").onclick = function () {
  borrador.ejercicios.push({ nombre: "", segundos: 40 });
  pintarEditor();
  const campos = document.querySelectorAll("#lista-ejercicios input[type=text]");
  campos[campos.length - 1].focus();
};
document.getElementById("restaurar-rutina").onclick = function () {
  borrador = JSON.parse(JSON.stringify(RUTINA_POR_DEFECTO));
  pintarEditor();
};
document.getElementById("guardar-rutina").onclick = guardarEditor;
document.getElementById("cancelar-rutina").onclick = function () { ventanaEditor.hidden = true; };
document.getElementById("cerrar-editor-rutina").onclick = function () { ventanaEditor.hidden = true; };
document.getElementById("rutina-vueltas").oninput = function () { borrador.vueltas = Number(this.value); };
