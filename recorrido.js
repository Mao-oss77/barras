// ===== RECORRIDO DE PRÁCTICA =====
// Enseña a usar la app HACIÉNDOLO: oscurece la pantalla menos una parte (el "hueco de luz"),
// y el globito dice qué hacer. En los pasos de práctica, esa parte SÍ se puede tocar:
// cuando la persona lo hace (por ejemplo, toca «Vi series»), ve cómo sube la barra,
// recibe un "¡Muy bien!" y el recorrido sigue solo. Si se traba, puede omitir el paso.
//
// Es solo práctica: antes de empezar se guarda una copia de los datos (app.js, guardarCopia),
// y al terminar (o al saltarlo, o si se cierra la app a mitad) todo vuelve a quedar como estaba.
// Mientras tanto la nube no sincroniza, así nada de la práctica llega a los otros dispositivos.
// (Antes el recorrido era solo para mirar; a quien lo probó le pareció aburrido y se lo saltó entero.)

// Cuánto se queda el "¡Muy bien!" antes de pasar al siguiente paso (milisegundos)
const ESPERA_FELICITAR = 2000;

// Las barras con las que se practica: una de cada forma de llenarse.
// Si la persona ya tiene una así en Satisfacción, se usa la suya; si no, se pone una de ejemplo
// que desaparece al terminar (junto con todo lo demás de la práctica).
let practica = {};

const EJEMPLOS_PRACTICA = {
  clic:     { nombre: "Leer",    boton: "Leí" },
  arrastre: { nombre: "Caminar", boton: "Caminé" },
  conteo:   { nombre: "Agua",    boton: "Tomé un vaso", meta: 6, unidadConteo: "vasos" },
};

function barraDePractica(tipo) {
  const propia = actividades.find(a => a.grupo === GRUPO_PRINCIPAL.id &&
    (tipo === "arrastre" ? seArrastra(a.tipo) : a.tipo === tipo));
  if (propia) return propia;
  const nueva = Object.assign({ id: "practica-" + tipo, grupo: GRUPO_PRINCIPAL.id, tipo: tipo }, EJEMPLOS_PRACTICA[tipo]);
  if (tipo === CONTEO) {
    localStorage.setItem(nueva.id + "-duracion", UNIDADES.dias); // Vuelve a cero cada día
    localStorage.setItem(nueva.id + "-unidad", "dias");
  }
  actividades.push(nueva);
  guardarActividades();
  crearBarra(nueva);
  actualizarBarra(nueva.id);
  return nueva;
}

const tarjeta = actividad => actividad && document.getElementById("necesidad-" + actividad.id);
const largoHistorial = actividad => leerHistorial(actividad.id).length;

// Cada paso:
//   buscar:    qué parte iluminar (o null para el centro)
//   titulo, texto: lo que dice el globito (fijo, o una función si depende de la barra)
//   boton:     texto del botón para seguir (los pasos de práctica no tienen: se sigue haciéndolo)
//   hacer:     (solo en los de práctica) qué tiene que haber pasado para darlo por hecho
//   bien:      el mensaje de felicitación
//   alEmpezar: algo que anotar al llegar al paso (cómo estaba la barra antes)
//   espera:    cuánto dura el "¡Muy bien!" de ese paso, si no es el de siempre
const PASOS_RECORRIDO = [
  {
    buscar: () => null,
    titulo: "¡Hola! Vamos a practicar",
    texto: "Te enseño a usar la app haciendo cada cosa tú mismo. Tranquilo: es práctica. " +
           "Al terminar, tus barras quedan como estaban y el XP de la práctica no cuenta.",
    boton: "Empezar",
  },
  {
    buscar: () => tarjeta(practica.clic) && tarjeta(practica.clic).querySelector(".barra"),
    titulo: "Como la aguja de la gasolina",
    texto: "Cada barra es algo que te hace feliz. Se vacía sola con el tiempo: no es un regaño, " +
           "solo te recuerda volver a eso. Amarilla o roja: ya casi te toca otra vez.",
    boton: "Siguiente",
  },
  {
    buscar: () => tarjeta(practica.clic),
    titulo: "Llénala con un toque",
    texto: () => "¿Ya lo hiciste? Toca el botón «" + practica.clic.boton + "» y mira cómo sube la barra.",
    alEmpezar: paso => { paso.antes = largoHistorial(practica.clic); },
    hacer: paso => largoHistorial(practica.clic) > paso.antes,
    bien: "La barra se llenó y ganaste XP (arriba a la izquierda). Cada vez que lo hagas, tocas ese botón.",
  },
  {
    buscar: () => tarjeta(practica.arrastre),
    titulo: "Llénala a tu medida",
    texto: () => "Pon el dedo sobre la barra de " + practica.arrastre.nombre + " (o a su lado), " +
                 "déjalo quieto un momento y, sin soltar, súbelo hasta donde quieras. " +
                 "En el computador: haz clic y sube el mouse sin soltar.",
    alEmpezar: paso => { paso.antes = largoHistorial(practica.arrastre); },
    hacer: paso => largoHistorial(practica.arrastre) > paso.antes,
    bien: "Así la llenas solo hasta donde hiciste: si fue poquito, la subes poquito. " +
          "Las de Desarrollo se llenan igual y además cuentan en cuántos días las llenaste.",
    espera: 3000,
  },
  {
    buscar: () => tarjeta(practica.conteo),
    titulo: "Metas por conteo",
    texto: () => practica.conteo.nombre + " se cuenta de a uno. Toca «" + practica.conteo.boton + "».",
    alEmpezar: paso => { paso.antes = leerConteo(practica.conteo.id); },
    hacer: paso => leerConteo(practica.conteo.id) > paso.antes,
    bien: "Sumaste uno. Esta barra no se vacía con el tiempo: vuelve a cero sola cada día.",
  },
  {
    buscar: () => tarjeta(practica.conteo),
    titulo: "¿Te equivocaste?",
    texto: "No pasa nada, se puede deshacer. Toca los tres puntitos ⋮ de la esquina de esta tarjeta.",
    hacer: () => !document.getElementById("opciones-" + practica.conteo.id).hidden,
    bien: "Ahí están las opciones de la barra.",
    espera: 1200,
  },
  {
    buscar: () => tarjeta(practica.conteo),
    titulo: "Ahora toca «Deshacer»",
    texto: "Así se borra lo último que hiciste. (Si el menú se cerró, ábrelo otra vez con los tres puntitos ⋮.)",
    alEmpezar: paso => { paso.antes = leerConteo(practica.conteo.id); },
    // Comparo con el número más alto que haya visto: si suma de más antes de deshacer, igual cuenta
    hacer: paso => {
      const ahora = leerConteo(practica.conteo.id);
      paso.antes = Math.max(paso.antes, ahora);
      return ahora < paso.antes;
    },
    bien: "Se deshizo. En ese mismo menú, «Ajustes» cambia cuánto tarda en vaciarse, la meta " +
          "y si sale en tu informe; y «Mover a…» la lleva a otro grupo.",
    espera: 3500,
  },
  {
    buscar: () => document.getElementById("tarjeta-agregar"),
    titulo: "Agrega las tuyas",
    texto: "Con el + creas barras nuevas: de un toque, de arrastrar o por conteo. " +
           "También hay ejemplos listos para agregar con un toque.",
    boton: "Siguiente",
  },
  {
    buscar: () => tarjeta(practica.clic),
    titulo: "Muévelas a tu gusto",
    texto: "Mantén el dedo sobre el nombre de una tarjeta y llévala a otro puesto. Si la llevas a la papelera de abajo, se borra.",
    boton: "Siguiente",
  },
  {
    buscar: () => document.getElementById("pestanas"),
    titulo: "Grupos",
    texto: "Arriba creas grupos para ordenar tus barras: salud, estudio, lo que quieras. Satisfacción siempre va primero. " +
           "En el celular, desliza el dedo a los lados para pasar de un grupo a otro.",
    boton: "Siguiente",
  },
  {
    buscar: () => document.getElementById("saldo-xp"),
    titulo: "Tu XP",
    texto: "Ganas XP al llenar tus barras. No mide si eres mejor o peor: solo cuenta lo que has hecho. " +
           "Con él compras adornos para tus barras en la «Tienda», en el menú ☰.",
    boton: "Siguiente",
  },
  {
    buscar: () => document.getElementById("boton-menu-principal"),
    titulo: "El menú ☰",
    texto: "Aquí está «Mi informe», con lo que hiciste en la semana y el mes, tu respaldo, " +
           "y «Frases», donde apagas las frases de ánimo o escribes las tuyas. " +
           "Todo funciona sin iniciar sesión, pero tus barras solo quedan en este celular; " +
           "si inicias sesión, se guardan en la nube y las ves en todos tus dispositivos.",
    boton: "Siguiente",
  },
  {
    buscar: () => null,
    titulo: "¡Ya sabes usarla!",
    texto: "Tus barras quedaron como estaban. Si quieres practicar otra vez, está en el menú ☰ › Ver recorrido.",
    boton: "Terminar",
  },
];

// Un texto del paso puede ser fijo o una función (cuando depende de la barra)
const valor = cosa => typeof cosa === "function" ? cosa() : cosa;

let pasoRecorrido = 0;
let revisando = null;    // El reloj que revisa si la persona ya hizo lo que pedía el paso
let felicitando = false; // Mientras se muestra el "¡Muy bien!"

// ===== ABRIR, PINTAR Y CERRAR =====
function abrirRecorrido() {
  guardarCopia();     // Primero la copia (app.js): todo lo que pase desde aquí se devuelve al final
  enPractica = true;  // La nube se queda quieta
  mostrarGrupo(GRUPO_PRINCIPAL.id); // Siempre en Satisfacción
  cerrarMenusDeBarras();
  practica = {
    clic: barraDePractica("clic"),
    arrastre: barraDePractica("arrastre"),
    conteo: barraDePractica(CONTEO),
  };
  // Bajitas, para que al llenarlas se note cómo suben (y se gane XP de práctica)
  ponerNivel(practica.clic.id, 25);
  ponerNivel(practica.arrastre.id, 20);
  document.getElementById("recorrido").hidden = false;
  pasoRecorrido = 0;
  felicitando = false;
  pintarPasoRecorrido();
  // Cada rato reviso si ya hizo lo que pedía el paso, y acomodo el hueco de luz
  // (la tarjeta puede crecer, por ejemplo al abrir su menú ⋮)
  clearInterval(revisando);
  revisando = setInterval(revisarPaso, 250);
}

// Al terminar o saltarlo: devuelvo la copia y vuelvo a abrir la app, ya sin nada de la práctica
function cerrarRecorrido() {
  clearInterval(revisando);
  felicitando = false;
  document.getElementById("recorrido").hidden = true;
  devolverCopia();
  enPractica = false;
  window.scrollTo(0, 0);
  location.reload();
}

// Cierra los menús ⋮ y los ajustes de todas las barras
function cerrarMenusDeBarras() {
  for (const actividad of actividades) {
    for (const parte of ["opciones-", "caja-", "destinos-"]) {
      const elemento = document.getElementById(parte + actividad.id);
      if (elemento) elemento.hidden = true;
    }
  }
}

// Va al paso que sigue; después del último, cierra
function avanzar() {
  felicitando = false;
  pasoRecorrido++;
  if (pasoRecorrido >= PASOS_RECORRIDO.length) return cerrarRecorrido();
  // Los menús que abrió en la práctica se cierran, menos en el paso de Deshacer (lo necesita abierto)
  if (!PASOS_RECORRIDO[pasoRecorrido].hacer) cerrarMenusDeBarras();
  pintarPasoRecorrido();
}

function pintarPasoRecorrido() {
  const paso = PASOS_RECORRIDO[pasoRecorrido];
  if (paso.alEmpezar) paso.alEmpezar(paso);
  const practicando = Boolean(paso.hacer);
  const siguiente = document.getElementById("recorrido-siguiente");
  document.getElementById("recorrido-cuenta").textContent = (pasoRecorrido + 1) + " de " + PASOS_RECORRIDO.length;
  document.getElementById("recorrido-titulo").textContent = valor(paso.titulo);
  document.getElementById("recorrido-texto").textContent = valor(paso.texto);
  // En los pasos de práctica no hay "Siguiente": se sigue haciéndolo (si se traba, puede omitirlo)
  siguiente.textContent = practicando ? "Omitir paso" : paso.boton;
  siguiente.classList.toggle("omitir", practicando);
  siguiente.hidden = false;
  document.getElementById("recorrido-saltar").hidden = pasoRecorrido === PASOS_RECORRIDO.length - 1;
  document.getElementById("recorrido-globo").classList.toggle("practica", practicando);

  const objetivo = paso.buscar();
  if (objetivo) objetivo.scrollIntoView({ block: "center" });
  acomodarFoco(objetivo, practicando);
}

// Revisa (cada 250 ms) si ya hizo lo que pedía el paso; si sí, lo felicita y sigue solo
function revisarPaso() {
  const paso = PASOS_RECORRIDO[pasoRecorrido];
  acomodarFoco(paso.buscar(), Boolean(paso.hacer) && !felicitando);
  if (!paso.hacer || felicitando || !paso.hacer(paso)) return;
  felicitando = true;
  const titulo = document.getElementById("recorrido-titulo");
  titulo.innerHTML = icono("listo");
  titulo.append("¡Muy bien!");
  document.getElementById("recorrido-texto").textContent = valor(paso.bien);
  document.getElementById("recorrido-siguiente").hidden = true;
  if (navigator.vibrate) navigator.vibrate(40);
  const yaEn = pasoRecorrido;
  setTimeout(function () {
    if (felicitando && pasoRecorrido === yaEn) avanzar();
  }, paso.espera || ESPERA_FELICITAR);
}

// Pone el hueco de luz sobre la parte que toca y el globito arriba o abajo de ella.
// Alrededor del hueco van cuatro "tapas" invisibles que no dejan tocar lo de atrás;
// el hueco solo se puede tocar en los pasos de práctica (si no, lo cubre una quinta tapa).
function acomodarFoco(objetivo, sePuedeTocar) {
  const foco = document.getElementById("recorrido-foco");
  const globo = document.getElementById("recorrido-globo");
  const margen = 6;
  const ancho = window.innerWidth;
  const alto = window.innerHeight;

  let caja = { top: alto / 2, left: ancho / 2, width: 0, height: 0 };
  if (objetivo) {
    const r = objetivo.getBoundingClientRect();
    caja = { top: r.top - margen, left: r.left - margen, width: r.width + margen * 2, height: r.height + margen * 2 };
  }
  foco.style.cssText = "top:" + caja.top + "px; left:" + caja.left + "px; width:" + caja.width + "px; height:" + caja.height + "px;";

  // Las tapas: arriba, abajo, izquierda y derecha del hueco, y la del medio
  const abajo = caja.top + caja.height;
  const derecha = caja.left + caja.width;
  ponerTapa("tapa-arriba", 0, 0, ancho, Math.max(0, caja.top));
  ponerTapa("tapa-abajo", 0, abajo, ancho, Math.max(0, alto - abajo));
  ponerTapa("tapa-izquierda", 0, caja.top, Math.max(0, caja.left), caja.height);
  ponerTapa("tapa-derecha", derecha, caja.top, Math.max(0, ancho - derecha), caja.height);
  ponerTapa("tapa-medio", caja.left, caja.top, caja.width, caja.height);
  document.getElementById("tapa-medio").hidden = sePuedeTocar;

  // El globito: sin parte que iluminar, en el centro; si no, debajo si cabe, o encima
  const altoGlobo = globo.offsetHeight;
  let arriba;
  if (!objetivo) {
    arriba = (alto - altoGlobo) / 2;
  } else {
    const debajo = abajo + 12;
    arriba = debajo + altoGlobo <= alto - 8 ? debajo : caja.top - 12 - altoGlobo;
  }
  globo.style.top = Math.max(8, Math.min(arriba, alto - altoGlobo - 8)) + "px";
}

function ponerTapa(id, izquierda, arriba, ancho, alto) {
  document.getElementById(id).style.cssText =
    "left:" + izquierda + "px; top:" + arriba + "px; width:" + ancho + "px; height:" + alto + "px;";
}

// Los botones del globito
document.getElementById("recorrido-siguiente").onclick = avanzar;
document.getElementById("recorrido-saltar").onclick = cerrarRecorrido;

// Si el celular gira o cambia de tamaño, el foco se vuelve a acomodar
window.addEventListener("resize", function () {
  if (!document.getElementById("recorrido").hidden) {
    const paso = PASOS_RECORRIDO[pasoRecorrido];
    acomodarFoco(paso.buscar(), Boolean(paso.hacer) && !felicitando);
  }
});

// Botón del menú ☰ para verlo cuando uno quiera
document.getElementById("ver-recorrido").onclick = function () {
  document.getElementById("menu-principal").hidden = true;
  abrirRecorrido();
};

// ===== OFRECERLO LA PRIMERA VEZ =====
// Solo a quien abre la app por primera vez (todavía no tiene barras guardadas),
// y una sola vez: diga que sí o que no, no se vuelve a preguntar.
// Si viene llegando del enlace del correo, no lo interrumpo: eso lo maneja nube.js.
const vieneDelCorreo = location.hash.includes("access_token") || location.hash.includes("error_description");
if (esPrimeraVez && !vieneDelCorreo && localStorage.getItem("recorrido-ofrecido") === null) {
  localStorage.setItem("recorrido-ofrecido", "si");
  document.getElementById("oferta-recorrido").hidden = false;
}
document.getElementById("oferta-si").onclick = function () {
  document.getElementById("oferta-recorrido").hidden = true;
  abrirRecorrido();
};
document.getElementById("oferta-no").onclick = function () {
  document.getElementById("oferta-recorrido").hidden = true;
};
