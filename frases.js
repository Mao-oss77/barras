// ===== FRASES DE ÁNIMO =====
// Frasecitas tranquilas que salen solas, sin pedir nada a cambio. Son opcionales: se apagan en ☰ › Frases.
// - En el celular: un globito delgado entre la cabecera y las pestañas, al abrir la app.
//   Se va solo a los pocos segundos, o al tocarlo.
// - En el PC (pantalla ancha): un globito fijo en el espacio vacío de la izquierda, que cambia de frase cada rato.
// Cada persona puede escribir las suyas ("Mis frases") y, si quiere, ver solo esas.
// Se guardan en este dispositivo (como Personalizar) y van en el respaldo.
//
// Las frases vienen en PAQUETES. Por ahora hay uno, el de siempre. Más adelante, la tienda puede
// sumar paquetes nuevos: basta agregarlos a la lista que devuelve paquetesDeFrases().

const PAQUETE_CALMA = {
  id: "calma",
  nombre: "Calma",
  frases: [
    "No tienes que hacerlo todo hoy.",
    "Lo poquito también cuenta.",
    "Descansar también es avanzar.",
    "Hoy basta con una cosa que te haga bien.",
    "Ve a tu ritmo.",
    "Tus barras no son un examen.",
    "Volver a algo que te gusta siempre vale la pena.",
    "Respira. Ya estás aquí.",
    "Hacerlo a medias es mejor que no hacerlo.",
    "Lo que te hace feliz también es importante.",
    "Un día suave también es un buen día.",
    "No compitas con nadie, ni contigo.",
    "Cada vez que vuelves, cuenta.",
    "Puedes empezar de nuevo cuando quieras.",
    "Tómalo con calma.",
    "Lo estás haciendo mejor de lo que crees.",
    "Un vaso de agua, un paso, una canción: todo suma.",
    "Date permiso de disfrutar.",
    "Hoy también mereces un rato para ti.",
    "No hace falta tenerlo todo lleno.",
  ],
};

// Cuántos segundos se queda el globito del celular
const SEGUNDOS_FRASE_CELULAR = 7;
// Cada cuántos segundos cambia la frase del PC
const SEGUNDOS_FRASE_PC = 45;
// Desde qué ancho de pantalla hay espacio a los lados para el globito fijo
const PANTALLA_ANCHA = "(min-width: 1180px)";
// Lo más largo que puede ser una frase propia
const LARGO_FRASE = 120;

// Los paquetes que tiene esta persona (la tienda sumará aquí los que compre)
function paquetesDeFrases() {
  return [PAQUETE_CALMA];
}

// ===== LO GUARDADO =====
function frasesActivas() {
  return localStorage.getItem("frases-activas") !== "no"; // Prendidas, salvo que las apague
}
function soloMisFrases() {
  return localStorage.getItem("frases-solo-mias") === "si";
}
function leerMisFrases() {
  return JSON.parse(localStorage.getItem("mis-frases") || "[]");
}
function guardarMisFrases(lista) {
  localStorage.setItem("mis-frases", JSON.stringify(lista));
}

// Todas las frases que pueden salir ahora
function frasesParaMostrar() {
  const mias = leerMisFrases();
  if (soloMisFrases() && mias.length > 0) return mias;
  return paquetesDeFrases().flatMap(p => p.frases).concat(mias);
}

// Una frase al azar, sin repetir la última que salió
function otraFrase() {
  const todas = frasesParaMostrar();
  const ultima = localStorage.getItem("frase-ultima");
  const opciones = todas.length > 1 ? todas.filter(f => f !== ultima) : todas;
  const frase = opciones[Math.floor(Math.random() * opciones.length)];
  localStorage.setItem("frase-ultima", frase);
  return frase;
}

// ===== EN PANTALLA =====
const globoFrase = document.getElementById("globo-frase");
const textoFrase = document.getElementById("globo-frase-texto");
let relojFrase = null;

function esPantallaAncha() {
  return window.matchMedia(PANTALLA_ANCHA).matches;
}

// Muestra el globito con una frase nueva (en el celular, se va solo después de unos segundos)
function mostrarFrase() {
  clearTimeout(relojFrase);
  if (!frasesActivas()) return esconderFrase();
  textoFrase.textContent = otraFrase(); // Como texto puro: las frases propias pueden traer cualquier cosa
  globoFrase.classList.toggle("fija", esPantallaAncha());
  globoFrase.hidden = false;
  globoFrase.classList.remove("saliendo");
  void globoFrase.offsetWidth; // Para que la animación de entrada vuelva a empezar
  globoFrase.classList.add("entrando");
  const segundos = esPantallaAncha() ? SEGUNDOS_FRASE_PC : SEGUNDOS_FRASE_CELULAR;
  relojFrase = setTimeout(esPantallaAncha() ? mostrarFrase : esconderFrase, segundos * 1000);
}

// Se desvanece y luego se esconde
function esconderFrase() {
  clearTimeout(relojFrase);
  if (globoFrase.hidden) return;
  globoFrase.classList.add("saliendo");
  relojFrase = setTimeout(function () {
    globoFrase.hidden = true;
    globoFrase.classList.remove("saliendo", "entrando");
  }, 400);
}

// Tocarlo lo cierra (en el PC, pasa a otra frase)
globoFrase.onclick = function () {
  if (esPantallaAncha()) mostrarFrase();
  else esconderFrase();
};

// Si la pantalla cambia de ancho (girar el celular, achicar la ventana), se acomoda
window.matchMedia(PANTALLA_ANCHA).addEventListener("change", function () {
  if (!globoFrase.hidden || esPantallaAncha()) mostrarFrase();
});

// ===== LA VENTANA "FRASES" (desde ☰) =====
const ventanaFrases = document.getElementById("ventana-frases");

function pintarVentanaFrases() {
  document.getElementById("frases-activas").checked = frasesActivas();
  document.getElementById("frases-solo-mias").checked = soloMisFrases();
  document.getElementById("frases-solo-mias").disabled = leerMisFrases().length === 0;
  const total = paquetesDeFrases().reduce((suma, p) => suma + p.frases.length, 0);
  document.getElementById("frases-incluidas").textContent =
    "La app trae " + total + " frases tranquilas. Escribe aquí las tuyas: una que te guste, una que te dijo alguien…";

  const lista = document.getElementById("lista-mis-frases");
  lista.innerHTML = "";
  leerMisFrases().forEach(function (frase, i) {
    const fila = document.createElement("li");
    const texto = document.createElement("span");
    texto.textContent = frase;
    const quitar = document.createElement("button");
    quitar.className = "quitar-frase";
    quitar.setAttribute("aria-label", "Quitar esta frase");
    quitar.innerHTML = icono("cerrar");
    quitar.onclick = function () {
      const mias = leerMisFrases();
      mias.splice(i, 1);
      guardarMisFrases(mias);
      pintarVentanaFrases();
    };
    fila.append(texto, quitar);
    lista.append(fila);
  });
  if (leerMisFrases().length === 0) {
    const vacio = document.createElement("li");
    vacio.className = "sin-frases";
    vacio.textContent = "Todavía no has escrito ninguna.";
    lista.append(vacio);
  }
}

function agregarMiFrase() {
  const campo = document.getElementById("nueva-frase");
  const frase = campo.value.trim().slice(0, LARGO_FRASE);
  if (frase === "") return;
  const mias = leerMisFrases();
  if (!mias.includes(frase)) mias.push(frase);
  guardarMisFrases(mias);
  campo.value = "";
  pintarVentanaFrases();
}

function cerrarVentanaFrases() {
  ventanaFrases.hidden = true;
}

document.getElementById("abrir-frases").onclick = function () {
  document.getElementById("menu-principal").hidden = true;
  pintarVentanaFrases();
  ventanaFrases.hidden = false;
};
document.getElementById("frases-activas").onchange = function () {
  localStorage.setItem("frases-activas", this.checked ? "si" : "no");
  if (this.checked) mostrarFrase();
  else esconderFrase();
};
document.getElementById("frases-solo-mias").onchange = function () {
  localStorage.setItem("frases-solo-mias", this.checked ? "si" : "no");
};
document.getElementById("agregar-frase").onclick = agregarMiFrase;
document.getElementById("nueva-frase").onkeydown = function (evento) {
  if (evento.key === "Enter") agregarMiFrase();
};
document.getElementById("cerrar-frases").onclick = cerrarVentanaFrases;
document.getElementById("listo-frases").onclick = cerrarVentanaFrases;
// Tocar afuera de la cajita también la cierra
ventanaFrases.addEventListener("click", function (evento) {
  if (evento.target === ventanaFrases) cerrarVentanaFrases();
});

// ===== AL ABRIR LA APP =====
// La primera vez no sale (ya está la pregunta del recorrido); después, al abrir, sale una frase
if (!esPrimeraVez) setTimeout(mostrarFrase, 600);
