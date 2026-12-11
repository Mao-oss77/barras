// ===== TIENDA (FORMAS DE BARRA Y ADORNOS) =====
// Con el XP que ganas llenando barras puedes comprar formas y adornos para tus barras. Son solo decorativos:
// nada de pago se compra con XP, y nada de lo que hay aquí cambia cómo funcionan las barras.
//
// - Se abre desde ☰ › Tienda.
// - Comprar es un movimiento de XP con motivo "tienda" y un id fijo, "compra-<adorno>".
//   Así no se compra dos veces (aunque se toque rápido o se compre en dos dispositivos):
//   al juntar con la nube, dos movimientos con el mismo id son uno solo.
// - Cada barra lleva como máximo una forma (actividad.forma) y un adorno (actividad.adorno).
//   Se escogen en su menú ⋮ › Personalizar.
//
// Este archivo se carga ANTES que app.js, porque app.js dibuja la forma y el adorno al crear cada barra.
// Más adelante, aquí mismo pueden venderse paquetes de frases (ver frases.js, paquetesDeFrases).

// Los precios de arranque: sencillo 500, de temporada 1.500, medio 2.000, especial 6.000
const CLASES_DE_ADORNO = {
  sencillo:  { nombre: "Sencillo",     precio: 500 },
  temporada: { nombre: "De temporada", precio: 1500 },
  medio:     { nombre: "Medio",        precio: 2000 },
  especial:  { nombre: "Especial",     precio: 6000 },
};

// Cada adorno: su dibujo (en un cuadro de 24x24, como los íconos) y su color.
// "mes" (0 = enero … 11 = diciembre): los de temporada solo se pueden COMPRAR ese mes; si ya lo tienes, es tuyo siempre.
// "brillo": no lleva dibujo, hace que el líquido de la barra brille suavecito.
const ADORNOS = [
  { id: "hojita",   nombre: "Hojita",   clase: "sencillo", color: "#22b14c",
    dibujo: '<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14z"/><path d="M5 19l8-8"/>' },
  { id: "estrella", nombre: "Estrella", clase: "sencillo", color: "#e0a800",
    dibujo: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>' },
  { id: "corazon",  nombre: "Corazón",  clase: "sencillo", color: "#e8537a",
    dibujo: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>' },
  { id: "nube",     nombre: "Nube",     clase: "sencillo", color: "#4aa3df",
    dibujo: '<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 9.2 4.4 4.4 0 0 0 7 18z"/>' },
  { id: "gotita",   nombre: "Gotita",   clase: "sencillo", color: "#2f80ed",
    dibujo: '<path d="M12 3.5s6 6.6 6 10.8a6 6 0 0 1-12 0C6 10.1 12 3.5 12 3.5z"/><path d="M9.3 14.6a2.8 2.8 0 0 0 2.4 2.6"/>' },
  { id: "copo",     nombre: "Copo de nieve", clase: "temporada", mes: 11, color: "#5bb8e8",
    dibujo: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>' },
  { id: "flor",     nombre: "Flor",     clase: "medio", color: "#d65db1",
    dibujo: '<circle cx="12" cy="11.5" r="2.2"/><circle cx="12" cy="6.3" r="3"/><circle cx="16.9" cy="9.9" r="3"/><circle cx="15" cy="15.6" r="3"/><circle cx="9" cy="15.6" r="3"/><circle cx="7.1" cy="9.9" r="3"/>' },
  { id: "luna",     nombre: "Luna",     clase: "medio", color: "#8a6fd6",
    dibujo: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/><path d="M17 4.5v3M15.5 6h3"/>' },
  { id: "arcoiris", nombre: "Arcoíris", clase: "medio", color: "#e8537a",
    dibujo: '<path d="M3.5 17a8.5 8.5 0 0 1 17 0" stroke="#e8537a"/><path d="M6.5 17a5.5 5.5 0 0 1 11 0" stroke="#e0a800"/><path d="M9.5 17a2.5 2.5 0 0 1 5 0" stroke="#2f80ed"/>' },
  { id: "brillo",   nombre: "Relleno brillante", clase: "especial", color: "#e0a800", brillo: true,
    dibujo: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5"/>' },
];

const NOMBRES_DE_MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
  "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function buscarAdorno(id) {
  return ADORNOS.find(a => a.id === id) || null;
}
function precioDe(adorno) {
  return CLASES_DE_ADORNO[adorno.clase].precio;
}

// El dibujo de un adorno, listo para meter con innerHTML
function dibujoDeAdorno(adorno) {
  return '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" style="color:' + adorno.color + '">' + adorno.dibujo + "</svg>";
}

// ===== FORMAS DE BARRA =====
// En vez del vasito de siempre (que es gratis y lo trae toda barra), la barra puede ser una figura:
// el líquido sube desde abajo DENTRO de la figura, y se arrastra y cambia de color igual que siempre.
// Cada figura está dibujada en un cuadro de 120 x 138 (el tamaño de la barra con forma).
const ANCHO_FORMA = 120;
const ALTO_FORMA = 138;
const FORMAS = [
  { id: "corazon",  nombre: "Corazón", clase: "medio",
    camino: "M60 132 C22 104 4 76 4 48 C4 24 20 8 40 8 C50 8 57 14 60 22 C63 14 70 8 80 8 C100 8 116 24 116 48 C116 76 98 104 60 132 Z" },
  { id: "estrella", nombre: "Estrella", clase: "medio",
    camino: "M60 15 L76.5 53.3 L118 57.1 L86.6 84.7 L95.9 125.4 L60 104 L24.1 125.4 L33.4 84.7 L2 57.1 L43.5 53.3 Z" },
  { id: "gota",     nombre: "Gota",     clase: "medio",
    camino: "M60 4 C60 4 108 62 108 88 A48 48 0 0 1 12 88 C12 62 60 4 60 4 Z" },
  { id: "hoja",     nombre: "Hoja",     clase: "medio",
    camino: "M60 4 C100 26 114 80 60 134 C6 80 20 26 60 4 Z" },
  { id: "burbuja",  nombre: "Burbuja",  clase: "medio",
    camino: "M60 11 A58 58 0 1 1 59.9 11 Z" },
];

function buscarForma(id) {
  return FORMAS.find(f => f.id === id) || null;
}

// La forma que tiene puesta una barra (o null si es el vasito de siempre)
function formaDe(barraId) {
  const actividad = actividades.find(a => a.id === barraId);
  return actividad ? buscarForma(actividad.forma) : null;
}

// ===== QUE "MEDIO LLENO" SE VEA MEDIO LLENO =====
// En una figura, cada altura no guarda lo mismo (la punta de abajo del corazón guarda poquito,
// la parte ancha guarda mucho). Para que el 50 % se VEA como la mitad del dibujo, mido cuánto
// espacio hay hasta cada altura y subo el líquido hasta donde quepa ese porcentaje.
const espaciosDeFormas = {};

// Para cada altura (de abajo hacia arriba, un renglón por píxel): qué parte de la figura queda por debajo
function espacioDe(forma) {
  if (espaciosDeFormas[forma.id]) return espaciosDeFormas[forma.id];
  const lienzo = document.createElementNS("http://www.w3.org/1999/xhtml", "canvas");
  const pincel = lienzo.getContext("2d");
  const figura = new Path2D(forma.camino);
  const porRenglon = [];
  let total = 0;
  for (let y = ALTO_FORMA - 0.5; y > 0; y--) {
    let ancho = 0;
    for (let x = 0.5; x < ANCHO_FORMA; x++) if (pincel.isPointInPath(figura, x, y)) ancho++;
    total += ancho;
    porRenglon.push(total);
  }
  const acumulado = porRenglon.map(n => (n / total) * 100); // acumulado[i] = % de la figura hasta el renglón i
  espaciosDeFormas[forma.id] = acumulado;
  return acumulado;
}

// Nivel (0 a 100) → hasta qué altura sube el líquido (0 a 100 de la barra)
function alturaVisible(barraId, nivel) {
  const forma = formaDe(barraId);
  if (!forma || nivel <= 0 || nivel >= 100) return nivel;
  const acumulado = espacioDe(forma);
  const renglon = acumulado.findIndex(p => p >= nivel);
  return ((renglon + 1) / acumulado.length) * 100;
}

// Al revés, para arrastrar: el dedo está a esta altura (0 a 100) → qué nivel es
function nivelDesdeAlturaVisible(barraId, altura) {
  const forma = formaDe(barraId);
  if (!forma || altura <= 0 || altura >= 100) return altura;
  const acumulado = espacioDe(forma);
  const renglon = Math.min(acumulado.length - 1, Math.max(0, Math.round((altura / 100) * acumulado.length) - 1));
  return acumulado[renglon];
}

// El dibujo de la figura como imagen (para recortar la barra con ella)
function imagenDeForma(forma) {
  return 'url("data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + ANCHO_FORMA + " " + ALTO_FORMA +
    '" preserveAspectRatio="none"><path d="' + forma.camino + '"/></svg>') + '")';
}

// Una figurita de muestra, llena hasta la mitad (para la tienda y el menú)
let muestrasDibujadas = 0;
function muestraDeForma(forma) {
  const corte = "corte-forma-" + ++muestrasDibujadas;
  return '<svg class="icono muestra-forma" viewBox="-6 -6 ' + (ANCHO_FORMA + 12) + " " + (ALTO_FORMA + 12) + '" aria-hidden="true">' +
    '<clipPath id="' + corte + '"><path d="' + forma.camino + '"/></clipPath>' +
    '<g clip-path="url(#' + corte + ')"><rect width="' + ANCHO_FORMA + '" height="' + ALTO_FORMA + '" style="fill:var(--vacio)"/>' +
    '<rect y="' + ALTO_FORMA * 0.45 + '" width="' + ANCHO_FORMA + '" height="' + ALTO_FORMA + '" style="fill:var(--acento)"/></g>' +
    '<path d="' + forma.camino + '" style="fill:none;stroke:var(--marco)" stroke-width="9" stroke-linejoin="round"/></svg>';
}

// El vasito de siempre, en chiquito (para escogerlo en el menú)
function muestraDelVasito() {
  return '<svg class="icono muestra-forma" viewBox="0 0 120 138" aria-hidden="true">' +
    '<rect x="32" y="6" width="56" height="126" rx="18" style="fill:var(--vacio)"/>' +
    '<path d="M32 68h56v46a18 18 0 0 1-18 18H50a18 18 0 0 1-18-18z" style="fill:var(--acento)"/>' +
    '<rect x="32" y="6" width="56" height="126" rx="18" style="fill:none;stroke:var(--marco)" stroke-width="9"/></svg>';
}

// ===== LO QUE YA ES MÍO =====
// Adornos y formas son "artículos". Lo comprado sale de los movimientos de XP, así se sincroniza solo:
// un adorno se compra con el id "compra-<adorno>" y una forma con "compra-forma-<forma>".
function esForma(articulo) {
  return FORMAS.includes(articulo);
}
function idDeCompra(articulo) {
  return (esForma(articulo) ? "compra-forma-" : "compra-") + articulo.id;
}
function loTengo(articulo) {
  const id = idDeCompra(articulo);
  return leerMovimientos().some(m => m.id === id);
}
function tengoAdorno(id) {
  const adorno = buscarAdorno(id);
  return Boolean(adorno && loTengo(adorno));
}
function misAdornos() {
  return ADORNOS.filter(loTengo);
}
function misFormas() {
  return FORMAS.filter(loTengo);
}

// ¿Se puede comprar ahora? (los de temporada, solo en su mes)
function enVenta(articulo) {
  return articulo.mes === undefined || articulo.mes === new Date().getMonth();
}

function comprar(articulo) {
  if (!articulo || loTengo(articulo) || !enVenta(articulo)) return false;
  if (saldoXP() < precioDe(articulo)) return false;
  nuevoMovimiento(-precioDe(articulo), "tienda", null, idDeCompra(articulo));
  return true;
}
function comprarAdorno(id) {
  return comprar(buscarAdorno(id));
}
function comprarForma(id) {
  return comprar(buscarForma(id));
}

// ===== LA BARRA CON SU FORMA Y SU ADORNO =====
// Lo llama app.js al crear la barra y cada vez que se cambia
function pintarPersonalizacion(barraId) {
  const actividad = actividades.find(a => a.id === barraId);
  const barra = document.getElementById("barra-" + barraId);
  const lugar = document.getElementById("adorno-" + barraId);
  if (!actividad || !barra || !lugar) return;

  // La forma: la barra se recorta con la figura, y encima va su contorno
  const forma = buscarForma(actividad.forma);
  barra.classList.toggle("con-forma", Boolean(forma));
  document.getElementById("zona-" + barraId).classList.toggle("con-forma", Boolean(forma));
  const viejo = barra.querySelector(".contorno");
  if (viejo) viejo.remove();
  barra.style.webkitMaskImage = forma ? imagenDeForma(forma) : "";
  barra.style.maskImage = forma ? imagenDeForma(forma) : "";
  if (forma) {
    // El trazo va por el borde: la mitad de afuera la recorta la figura, así queda un borde parejo por dentro
    barra.insertAdjacentHTML("beforeend",
      '<svg class="contorno" viewBox="0 0 ' + ANCHO_FORMA + " " + ALTO_FORMA + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + forma.camino + '"/></svg>');
  }

  // El adorno
  const adorno = buscarAdorno(actividad.adorno);
  barra.classList.toggle("brillante", Boolean(adorno && adorno.brillo));
  if (!adorno || adorno.brillo) {
    lugar.hidden = true;
    lugar.innerHTML = "";
  } else {
    lugar.innerHTML = dibujoDeAdorno(adorno);
    lugar.hidden = false;
  }
  if (typeof actualizarBarra === "function" && document.getElementById("relleno-" + barraId)) actualizarBarra(barraId);
}

function ponerAdorno(barraId, adornoId) {
  const actividad = actividades.find(a => a.id === barraId);
  if (!actividad) return;
  if (adornoId) actividad.adorno = adornoId;
  else delete actividad.adorno;
  guardarActividades();
  pintarPersonalizacion(barraId);
}

function ponerForma(barraId, formaId) {
  const actividad = actividades.find(a => a.id === barraId);
  if (!actividad) return;
  if (formaId) actividad.forma = formaId;
  else delete actividad.forma;
  guardarActividades();
  pintarPersonalizacion(barraId);
}

// La cajita "Personalizar" dentro de la tarjeta (como "Mover a…"): la forma y el adorno de esta barra
function mostrarPersonalizar(barraId) {
  const caja = document.getElementById("adornar-" + barraId);
  const actividad = actividades.find(a => a.id === barraId);
  caja.innerHTML = "";

  // Un botoncito de la lista: dibujo + nombre; el que está puesto lleva borde
  function opcion(dibujo, nombre, puesto, alTocar) {
    const boton = document.createElement("button");
    boton.className = "opcion-adorno" + (puesto ? " puesto" : "");
    boton.innerHTML = dibujo + "<span></span>";
    boton.querySelector("span").textContent = nombre;
    boton.onclick = function () {
      caja.hidden = true;
      alTocar();
    };
    return boton;
  }
  function seccion(titulo, botones) {
    const nombre = document.createElement("small");
    nombre.textContent = titulo;
    const lista = document.createElement("div");
    lista.className = "lista-adornar";
    lista.append(...botones);
    caja.append(nombre, lista);
  }

  const formas = misFormas();
  const adornos = misAdornos();
  if (formas.length > 0) {
    seccion("Forma:", [opcion(muestraDelVasito(), "Vasito", !actividad.forma, () => ponerForma(barraId, null))]
      .concat(formas.map(f => opcion(muestraDeForma(f), f.nombre, actividad.forma === f.id, () => ponerForma(barraId, f.id)))));
  }
  if (adornos.length > 0) {
    seccion("Adorno:", [opcion(icono("cerrar"), "Ninguno", !actividad.adorno, () => ponerAdorno(barraId, null))]
      .concat(adornos.map(a => opcion(dibujoDeAdorno(a), a.nombre, actividad.adorno === a.id, () => ponerAdorno(barraId, a.id)))));
  }

  // Si le falta algo, la invito a la tienda (sin insistir)
  if (formas.length === 0 || adornos.length === 0) {
    const nota = document.createElement("small");
    nota.textContent = formas.length === 0 && adornos.length === 0
      ? "Todavía no tienes formas ni adornos. Los consigues con tu XP en la tienda."
      : "Consigue más en la tienda.";
    const ir = document.createElement("button");
    ir.innerHTML = icono("tienda") + " Ir a la tienda";
    ir.onclick = function () {
      caja.hidden = true;
      abrirTienda();
    };
    caja.append(nota, ir);
  }

  const cancelar = document.createElement("button");
  cancelar.className = "boton-cancelar";
  cancelar.textContent = "Cancelar";
  cancelar.onclick = function () {
    caja.hidden = true;
  };
  caja.append(cancelar);
  caja.hidden = false;
}

// ===== LA VENTANA DE LA TIENDA =====
const ventanaTienda = document.getElementById("ventana-tienda");
let articuloEscogido = null; // El que tocó y está a punto de comprar

function pintarTienda() {
  document.getElementById("tienda-saldo").textContent = saldoXP().toLocaleString("es-CO");
  const lista = document.getElementById("lista-tienda");
  lista.innerHTML = "";
  pintarSeccionTienda(lista, "Formas de barra", "La barra entera toma esta figura.", FORMAS);
  pintarSeccionTienda(lista, "Adornos", "Un dibujito en la esquina de la barra.", ADORNOS);
  document.getElementById("tienda-confirmar").hidden = true;
}

function pintarSeccionTienda(lista, titulo, explicacion, articulos) {
  const saldo = saldoXP();
  const encabezado = document.createElement("h3");
  encabezado.textContent = titulo;
  const nota = document.createElement("small");
  nota.textContent = explicacion;
  const rejilla = document.createElement("div");
  rejilla.className = "rejilla-tienda";
  for (const articulo of articulos) {
    const precio = precioDe(articulo);
    const tengo = loTengo(articulo);
    const boton = document.createElement("button");
    boton.className = "articulo";
    let detalle;
    if (tengo) {
      boton.classList.add("comprado");
      detalle = "Ya es tuyo";
    } else if (!enVenta(articulo)) {
      boton.classList.add("lejos");
      detalle = "Vuelve en " + NOMBRES_DE_MESES[articulo.mes];
    } else if (saldo < precio) {
      boton.classList.add("lejos");
      detalle = "Te faltan " + (precio - saldo).toLocaleString("es-CO") + " XP";
    } else {
      detalle = precio.toLocaleString("es-CO") + " XP";
    }
    const dibujo = esForma(articulo) ? muestraDeForma(articulo) : dibujoDeAdorno(articulo);
    boton.innerHTML = '<span class="muestra' + (esForma(articulo) ? " de-forma" : "") + '">' + dibujo +
      '</span><b></b><small class="clase"></small><small class="precio"></small>';
    boton.querySelector("b").textContent = articulo.nombre;
    boton.querySelector(".clase").textContent = CLASES_DE_ADORNO[articulo.clase].nombre;
    boton.querySelector(".precio").innerHTML = (tengo ? icono("listo") + " " : "") + detalle;
    boton.onclick = function () {
      if (tengo) return mostrarAviso("Ya tienes " + articulo.nombre + ". Ponlo en una barra desde sus tres puntitos, en «Personalizar».");
      if (!enVenta(articulo)) return mostrarAviso(articulo.nombre + " se puede conseguir en " + NOMBRES_DE_MESES[articulo.mes] + ".");
      if (saldo < precio) return mostrarAviso("Te faltan " + (precio - saldo).toLocaleString("es-CO") + " XP. Llenando tus barras lo juntas.");
      preguntarCompra(articulo);
    };
    rejilla.append(boton);
  }
  lista.append(encabezado, nota, rejilla);
}

// "¿Comprar Hojita por 500 XP?" antes de gastar
function preguntarCompra(articulo) {
  articuloEscogido = articulo;
  document.getElementById("tienda-pregunta").textContent =
    "¿Comprar " + (esForma(articulo) ? "la forma " : "") + articulo.nombre + " por " + precioDe(articulo).toLocaleString("es-CO") + " XP?";
  document.getElementById("tienda-confirmar").hidden = false;
  document.getElementById("tienda-confirmar").scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function abrirTienda() {
  document.getElementById("menu-principal").hidden = true;
  pintarTienda();
  ventanaTienda.hidden = false;
}
function cerrarTienda() {
  ventanaTienda.hidden = true;
  articuloEscogido = null;
}

document.getElementById("abrir-tienda").onclick = abrirTienda;
document.getElementById("cerrar-tienda").onclick = cerrarTienda;
document.getElementById("listo-tienda").onclick = cerrarTienda;
ventanaTienda.addEventListener("click", function (evento) {
  if (evento.target === ventanaTienda) cerrarTienda();
});
document.getElementById("tienda-si").onclick = function () {
  if (!articuloEscogido) return;
  const articulo = articuloEscogido;
  articuloEscogido = null;
  if (comprar(articulo)) {
    mostrarAviso(articulo.nombre + " ya es tuyo. Ponlo en una barra desde sus tres puntitos, en «Personalizar».");
  }
  pintarTienda();
};
document.getElementById("tienda-no").onclick = function () {
  articuloEscogido = null;
  document.getElementById("tienda-confirmar").hidden = true;
};
