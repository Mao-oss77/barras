// ===== TIENDA DE ADORNOS =====
// Con el XP que ganas llenando barras puedes comprar adornos para tus barras. Son solo decorativos:
// nada de pago se compra con XP, y nada de lo que hay aquí cambia cómo funcionan las barras.
//
// - Se abre desde ☰ › Tienda.
// - Comprar es un movimiento de XP con motivo "tienda" y un id fijo, "compra-<adorno>".
//   Así no se compra dos veces (aunque se toque rápido o se compre en dos dispositivos):
//   al juntar con la nube, dos movimientos con el mismo id son uno solo.
// - Cada barra lleva como máximo un adorno (actividad.adorno). Se escoge en su menú ⋮ › Adornar.
//
// Este archivo se carga ANTES que app.js, porque app.js dibuja los adornos al crear cada barra.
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

// ===== LO QUE YA ES MÍO =====
// Lo saco de los movimientos de XP, así se sincroniza solo con la nube
function tengoAdorno(id) {
  return leerMovimientos().some(m => m.id === "compra-" + id);
}
function misAdornos() {
  return ADORNOS.filter(a => tengoAdorno(a.id));
}

// ¿Se puede comprar ahora? (los de temporada, solo en su mes)
function enVenta(adorno) {
  return adorno.mes === undefined || adorno.mes === new Date().getMonth();
}

function comprarAdorno(id) {
  const adorno = buscarAdorno(id);
  if (!adorno || tengoAdorno(id) || !enVenta(adorno)) return false;
  if (saldoXP() < precioDe(adorno)) return false;
  nuevoMovimiento(-precioDe(adorno), "tienda", null, "compra-" + id);
  return true;
}

// ===== EL ADORNO EN SU BARRA =====
// Lo llama app.js al crear la barra y cada vez que se cambia
function pintarAdorno(barraId) {
  const actividad = actividades.find(a => a.id === barraId);
  const lugar = document.getElementById("adorno-" + barraId);
  if (!actividad || !lugar) return;
  const adorno = buscarAdorno(actividad.adorno);
  document.getElementById("barra-" + barraId).classList.toggle("brillante", Boolean(adorno && adorno.brillo));
  if (!adorno || adorno.brillo) {
    lugar.hidden = true;
    lugar.innerHTML = "";
    return;
  }
  lugar.innerHTML = dibujoDeAdorno(adorno);
  lugar.hidden = false;
}

function ponerAdorno(barraId, adornoId) {
  const actividad = actividades.find(a => a.id === barraId);
  if (!actividad) return;
  if (adornoId) actividad.adorno = adornoId;
  else delete actividad.adorno;
  guardarActividades();
  pintarAdorno(barraId);
}

// La cajita "Adornar" dentro de la tarjeta (como "Mover a…"): un botón por cada adorno que tengo
function mostrarAdornar(barraId) {
  const caja = document.getElementById("adornar-" + barraId);
  const actividad = actividades.find(a => a.id === barraId);
  caja.innerHTML = "";
  const mios = misAdornos();
  if (mios.length === 0) {
    const nota = document.createElement("small");
    nota.textContent = "Todavía no tienes adornos. Los consigues con tu XP en la tienda.";
    const ir = document.createElement("button");
    ir.innerHTML = icono("tienda") + " Ir a la tienda";
    ir.onclick = function () {
      caja.hidden = true;
      abrirTienda();
    };
    caja.append(nota, ir);
  } else {
    const titulo = document.createElement("small");
    titulo.textContent = "Adornar con:";
    const lista = document.createElement("div");
    lista.className = "lista-adornar";
    for (const adorno of mios) {
      const boton = document.createElement("button");
      boton.className = "opcion-adorno" + (actividad.adorno === adorno.id ? " puesto" : "");
      boton.innerHTML = dibujoDeAdorno(adorno) + "<span></span>";
      boton.querySelector("span").textContent = adorno.nombre;
      boton.onclick = function () {
        caja.hidden = true;
        ponerAdorno(barraId, adorno.id);
      };
      lista.append(boton);
    }
    caja.append(titulo, lista);
    if (actividad.adorno) {
      const quitar = document.createElement("button");
      quitar.className = "boton-cancelar";
      quitar.textContent = "Quitar adorno";
      quitar.onclick = function () {
        caja.hidden = true;
        ponerAdorno(barraId, null);
      };
      caja.append(quitar);
    }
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
let adornoEscogido = null; // El que tocó y está a punto de comprar

function pintarTienda() {
  const saldo = saldoXP();
  document.getElementById("tienda-saldo").textContent = saldo.toLocaleString("es-CO");
  const lista = document.getElementById("lista-tienda");
  lista.innerHTML = "";
  for (const adorno of ADORNOS) {
    const precio = precioDe(adorno);
    const tengo = tengoAdorno(adorno.id);
    const boton = document.createElement("button");
    boton.className = "articulo";
    let detalle;
    if (tengo) {
      boton.classList.add("comprado");
      detalle = "Ya es tuyo";
    } else if (!enVenta(adorno)) {
      boton.classList.add("lejos");
      detalle = "Vuelve en " + NOMBRES_DE_MESES[adorno.mes];
    } else if (saldo < precio) {
      boton.classList.add("lejos");
      detalle = "Te faltan " + (precio - saldo).toLocaleString("es-CO") + " XP";
    } else {
      detalle = precio.toLocaleString("es-CO") + " XP";
    }
    boton.innerHTML = '<span class="muestra' + (adorno.brillo ? " de-brillo" : "") + '">' + dibujoDeAdorno(adorno) +
      '</span><b></b><small class="clase"></small><small class="precio"></small>';
    boton.querySelector("b").textContent = adorno.nombre;
    boton.querySelector(".clase").textContent = CLASES_DE_ADORNO[adorno.clase].nombre;
    boton.querySelector(".precio").innerHTML = (tengo ? icono("listo") + " " : "") + detalle;
    boton.onclick = function () {
      if (tengo) return mostrarAviso("Ya tienes " + adorno.nombre + ". Ponlo en una barra desde sus tres puntitos, en «Adornar».");
      if (!enVenta(adorno)) return mostrarAviso(adorno.nombre + " se puede conseguir en " + NOMBRES_DE_MESES[adorno.mes] + ".");
      if (saldo < precio) return mostrarAviso("Te faltan " + (precio - saldo).toLocaleString("es-CO") + " XP. Llenando tus barras lo juntas.");
      preguntarCompra(adorno);
    };
    lista.append(boton);
  }
  document.getElementById("tienda-confirmar").hidden = true;
}

// "¿Comprar Hojita por 500 XP?" antes de gastar
function preguntarCompra(adorno) {
  adornoEscogido = adorno;
  document.getElementById("tienda-pregunta").textContent =
    "¿Comprar " + adorno.nombre + " por " + precioDe(adorno).toLocaleString("es-CO") + " XP?";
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
  adornoEscogido = null;
}

document.getElementById("abrir-tienda").onclick = abrirTienda;
document.getElementById("cerrar-tienda").onclick = cerrarTienda;
document.getElementById("listo-tienda").onclick = cerrarTienda;
ventanaTienda.addEventListener("click", function (evento) {
  if (evento.target === ventanaTienda) cerrarTienda();
});
document.getElementById("tienda-si").onclick = function () {
  if (!adornoEscogido) return;
  const adorno = adornoEscogido;
  adornoEscogido = null;
  if (comprarAdorno(adorno.id)) {
    mostrarAviso(adorno.nombre + " ya es tuyo. Ponlo en una barra desde sus tres puntitos, en «Adornar».");
  }
  pintarTienda();
};
document.getElementById("tienda-no").onclick = function () {
  adornoEscogido = null;
  document.getElementById("tienda-confirmar").hidden = true;
};
