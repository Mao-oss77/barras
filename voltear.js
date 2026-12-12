// ===== "¿QUÉ ES ESTO?": VOLTEAR LAS TARJETAS =====
// Un solo botón visible (debajo de las pestañas). Al tocarlo, TODAS las tarjetas se voltean
// como cartas y por detrás explican qué es cada barra. Al tocarlo otra vez, vuelven.
// Mientras están volteadas solo se puede leer: no se llena, no se arrastra, no se mueven tarjetas
// y no se abren menús (así nadie cambia algo sin querer). Deslizar entre grupos sí sigue funcionando.
//
// Por qué un botón y no un gesto: con más gestos (un toque voltea, mantener llena, mantener afuera
// mueve…) mucha gente se confunde. Un botón con texto se entiende solo.

// ===== LOS TEXTOS DE LAS BARRAS INTERNAS (BORRADOR DE MAO: EDITAR AQUÍ) =====
// Se reconocen por el nombre de la barra, sin importar mayúsculas ni tildes.
// "palabras": si el nombre contiene alguna de estas, se muestra esta guía.
const GUIAS = [
  {
    palabras: ["superacion"],
    texto: "Se llena cuando enfrentas un reto que TÚ elegiste, aunque sea pequeño. " +
           "Hacer algo difícil solo por obligación no la llena. Ejemplo: completar tu rutina de ejercicio.",
    preguntas: ["¿Este reto lo elegí yo?", "¿Cómo me sentí después?"],
  },
  {
    palabras: ["autonomia"],
    texto: "Se llena cuando haces algo por tu cuenta y por decisión propia: resolver algo, " +
           "tomar una decisión, valerte por ti mismo.",
    preguntas: ["¿Lo decidí yo?", "¿Me sentí capaz?"],
  },
  {
    palabras: ["conexion emocional", "conexion"],
    texto: "Se llena cuando compartes de verdad cómo te sientes con alguien que te escucha y te hace bien. " +
           "Hablar un rato no es lo mismo que conectar.",
    preguntas: ["¿Realmente llené esto con esa persona?", "¿Cómo me sentí después?", "¿Esta persona me hace bien?"],
  },
  {
    palabras: ["socializacion", "socializar"],
    texto: "Se llena cuando compartes tiempo con otras personas, aunque sea una charla corta.",
    preguntas: ["¿Con quién compartí?", "¿Cómo me sentí?"],
  },
];

// La nota al pie de las barras internas
const NOTA_GUIAS = "Estas barras son una guía, no un diagnóstico. Si te sientes mal seguido, busca acompañamiento psicológico.";

// Quita tildes y mayúsculas: "Conexión Emocional" → "conexion emocional"
function sinTildes(texto) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function guiaDe(actividad) {
  const nombre = sinTildes(actividad.nombre);
  return GUIAS.find(g => g.palabras.some(p => nombre.includes(p))) || null;
}

// "Se vacía en 2 días", "Se vacía en 8 horas", "Vuelve a cero cada día · Meta: 6 vasos"
function textoDuracion(actividad) {
  const duracion = leerDuracion(actividad.id);
  const unidad = localStorage.getItem(actividad.id + "-unidad") || "dias";
  const cantidad = Math.round((duracion / UNIDADES[unidad]) * 10) / 10;
  const palabra = unidad === "horas" ? (cantidad === 1 ? "hora" : "horas") : (cantidad === 1 ? "día" : "días");
  if (actividad.tipo === CONTEO) {
    const cada = cantidad === 1 ? (unidad === "horas" ? "cada hora" : "cada día") : "cada " + cantidad + " " + palabra;
    return "Vuelve a cero " + cada + ". Meta: " + metaDe(actividad.id) + " " + unidadConteoDe(actividad.id) + ".";
  }
  return "Se vacía en " + cantidad + " " + palabra + ".";
}

// Arma lo de atrás de una tarjeta (todo como texto puro: los nombres los escribe la persona)
function pintarReverso(actividad) {
  const tarjeta = document.getElementById("necesidad-" + actividad.id);
  let reverso = tarjeta.querySelector(".reverso");
  if (!reverso) {
    reverso = document.createElement("div");
    reverso.className = "reverso";
    tarjeta.append(reverso);
  }
  reverso.innerHTML = "";
  const agregar = function (etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);
    elemento.textContent = texto;
    if (clase) elemento.className = clase;
    reverso.append(elemento);
    return elemento;
  };
  agregar("h3", actividad.nombre);
  agregar("p", textoDuracion(actividad), "duracion");

  // La rutina de ejercicio: la lista de sus ejercicios (rutina.js)
  if (actividad.tipo === "rutina" && typeof rutinaDe === "function") {
    const rutina = rutinaDe(actividad);
    agregar("p", rutina.vueltas + (rutina.vueltas === 1 ? " vuelta de:" : " vueltas de:"), "subtitulo");
    const lista = document.createElement("ul");
    for (const ejercicio of rutina.ejercicios) {
      const fila = document.createElement("li");
      fila.textContent = ejercicio.nombre + " · " + ejercicio.segundos + " s";
      lista.append(fila);
    }
    reverso.append(lista);
  }

  // Las barras internas: qué la llena, preguntas para pensar y la nota
  const guia = guiaDe(actividad);
  if (guia) {
    agregar("p", guia.texto, "guia");
    const preguntas = document.createElement("ul");
    preguntas.className = "preguntas";
    for (const pregunta of guia.preguntas) {
      const fila = document.createElement("li");
      fila.textContent = pregunta;
      preguntas.append(fila);
    }
    reverso.append(preguntas);
    agregar("p", NOTA_GUIAS, "nota");
  }
}

// ===== VOLTEAR =====
let volteadas = false;
const botonVoltear = document.getElementById("que-es-esto");

function voltearTarjetas() {
  volteadas = !volteadas;
  if (volteadas) {
    // Antes de voltear, cierro menús abiertos y armo los reversos
    for (const actividad of actividades) {
      for (const parte of ["opciones-", "caja-", "destinos-", "adornar-"]) {
        const elemento = document.getElementById(parte + actividad.id);
        if (elemento) elemento.hidden = true;
      }
      pintarReverso(actividad);
    }
  }
  const panel = document.getElementById("panel");
  panel.classList.remove("girando");
  void panel.offsetWidth; // Para que la animación vuelva a empezar
  panel.classList.add("girando");
  // A mitad del giro (cuando la carta está de canto) cambio la cara
  clearTimeout(voltearTarjetas.espera);
  voltearTarjetas.espera = setTimeout(function () {
    document.body.classList.toggle("volteadas", volteadas);
  }, 220);
  setTimeout(() => panel.classList.remove("girando"), 480);
  botonVoltear.classList.toggle("activo", volteadas);
  botonVoltear.setAttribute("aria-pressed", String(volteadas));
  botonVoltear.querySelector(".texto").textContent = volteadas ? "Volver a mis barras" : "¿Qué es esto?";
}

botonVoltear.onclick = voltearTarjetas;
