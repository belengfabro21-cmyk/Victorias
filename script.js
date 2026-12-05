const CATEGORIAS = [
  "Dardo uno",
  "Dardo dos",
  "Dardo tres",
  "Dardo cuatro",
  "Dardo cinco"
];

const PUNTOS_INICIALES_301 = 301;
const RUTA_FONDO_CROMO = "./fondo-cromo.png";
const RUTA_DORSO_CROMO = "./dorso-cromo.jpg";
const RUTA_BOLA_DESTELLO = "./bola.png";
const RUTA_FONDO_GENERAL = "./fondo.png";
const GIF_JUGADOR_1 = "./ale.gif";
const GIF_JUGADOR_2 = "./belen.gif";

const IMAGENES_DESTELLO = [
  "./gato.png",
  "./gengar.png",
  "./pato.png"
];

const URL_GOOGLE_SHEET = "https://script.google.com/macros/s/AKfycbyg0NuelB3fl98alJtsJdgh2RRYuCmxSibjvSazjDpEljYRtmgfwU5J7u6Lgv0nsOuuww/exec";

const apartados = {
  inicio: {
    titulo: "✦ Bienvenida ✦",
    descripcion: "Aquí tienes cómo se juega a cada modo. Elige un apartado en el menú de la izquierda para empezar."
  },
  juego1: {
    titulo: "301",
    descripcion: ""
  },
  juego2: {
    titulo: "Atrapa la respuesta",
    descripcion: "Aquí irá el contenido o las reglas de Atrapa la respuesta en tonos pastel."
  },
  juego3: {
    titulo: "Juego 3",
    descripcion: "Aquí irá el contenido o las reglas de tu tercer juego en tonos pastel."
  }
};

const ESTILOS_JUEGO_EXTRA = {
  juego2: {
    fondo: "linear-gradient(135deg, rgba(206, 238, 222, 0.92), rgba(244, 210, 230, 0.92))",
    borde: "#df9bc0",
    acento: "#523066"
  },
  juego3: {
    fondo: "linear-gradient(135deg, rgba(225, 214, 246, 0.92), rgba(206, 238, 222, 0.92))",
    borde: "#b48bd8",
    acento: "#245746"
  }
};

function lanzarDestello(x, y) {
  const onda = document.createElement("span");
  onda.className = "destello-onda";
  onda.style.left = `${x}px`; onda.style.top = `${y}px`;
  document.body.appendChild(onda);
  setTimeout(() => onda.remove(), 560);

  const cantidad = 6;
  for (let i = 0; i < cantidad; i++) {
    const angulo = (Math.PI * 2 * i) / cantidad + (Math.random() * 0.4 - 0.2);
    const distancia = 30 + Math.random() * 28;
    const dx = `${Math.cos(angulo) * distancia}px`; const dy = `${Math.sin(angulo) * distancia}px`;

    const spark = document.createElement("img");
    spark.src = IMAGENES_DESTELLO[i % IMAGENES_DESTELLO.length];
    spark.alt = "";
    spark.className = "destello-particula";
    spark.style.left = `${x}px`; spark.style.top = `${y}px`;
    spark.style.setProperty("--dx", dx);
    spark.style.setProperty("--dy", dy);
    document.body.appendChild(spark);

    setTimeout(() => spark.remove(), 800);
  }
}

document.addEventListener("click", (evento) => {
  const objetivo = evento.target.closest("button, .item-menu");
  if (objetivo) {
    const rect = objetivo.getBoundingClientRect();
    const x = evento.clientX || rect.left + rect.width / 2;
    const y = evento.clientY || rect.top + rect.height / 2;
    lanzarDestello(x, y);
  }
});

function formatearFechaISO(fechaObj) {
  const anio = fechaObj.getFullYear();
  const mes = String(fechaObj.getMonth() + 1).padStart(2, "0");
  const dia = String(fechaObj.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`; }  function obtenerFechaHoy() { return formatearFechaISO(new Date()); }  function normalizarFechaISO(valor) { const texto = String(valor \vert{}\vert{} "").trim(); if (!texto) return obtenerFechaHoy();  const matchISO = texto.match(/^(\d{4})-(\d{2})-(\d{2})/); if (matchISO) { return `${matchISO[1]}-${matchISO[2]}-${matchISO[3]}`;
  }

  const matchBarra = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (matchBarra) {
    const dia = matchBarra[1].padStart(2, "0");
    const mes = matchBarra[2].padStart(2, "0");
    const anio = matchBarra[3];
    return `${anio}-${mes}-${dia}`; }  const fechaParseada = new Date(texto); if (!Number.isNaN(fechaParseada.getTime())) { return formatearFechaISO(fechaParseada); }  return texto; }  function formatoSoloDia(fechaValor) { const iso = normalizarFechaISO(fechaValor); const matchISO = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/); if (matchISO) { return `${matchISO[3]}/${matchISO[2]}/${matchISO[1]}`;
  }
  return String(fechaValor || "").trim();
}

function crearEstadoDesdeRegistro(registroLista) {
  const categoriasBase = () =>
    Object.fromEntries(CATEGORIAS.map((cat) => [cat, 0]));

  const estado = {
    j1: {
      nombre: "Ale",
      gif: GIF_JUGADOR_1,
      categorias: categoriasBase()
    },
    j2: {
      nombre: "Belén",
      gif: GIF_JUGADOR_2,
      categorias: categoriasBase()
    },
    registro: []
  };

  for (const item of registroLista || []) {
    const fecha = normalizarFechaISO(item.fecha);
    const nombreTexto = String(item.jugadorNombre || "").trim();
    const jugadorKey =
      item.jugadorKey === "j2" || nombreTexto.toLowerCase().includes("bel")
        ? "j2"
        : "j1";
    const categoria = CATEGORIAS.includes(item.categoria)
      ? item.categoria
      : CATEGORIAS[0];
    const puntos = Number(item.puntos || 0);

    estado[jugadorKey].categorias[categoria] =
      Number(estado[jugadorKey].categorias[categoria] || 0) + puntos;

    estado.registro.push({
      fecha,
      jugadorKey,
      jugadorNombre: estado[jugadorKey].nombre,
      categoria,
      puntos
    });
  }

  return estado;
}

let estado301 = crearEstadoDesdeRegistro([]);
let cargandoSheet = false;
let mostrarAnimacionGanador301 = false;
let timerAnimacionGanador301 = null;

async function cargarDesdeGoogleSheet() {
  if (!URL_GOOGLE_SHEET) return;
  cargandoSheet = true;
  try {
    const resp = await fetch(URL_GOOGLE_SHEET, { cache: "no-store" });
    const data = await resp.json();
    if (Array.isArray(data.registro)) {
      estado301 = crearEstadoDesdeRegistro(data.registro);
      const zonaDinamica = document.getElementById("zona-dinamica");
      const btnActivo = document.querySelector(".item-menu.activo");
      if (zonaDinamica && btnActivo && btnActivo.textContent.trim() === "301") {
        renderizarVista301(zonaDinamica);
      }
    }
  } catch (err) {
    console.error("Error cargando desde Google Sheets:", err);
  } finally {
    cargandoSheet = false;
  }
}

async function enviarAGoogleSheet(filaItem) {
  if (!URL_GOOGLE_SHEET) return;
  await fetch(URL_GOOGLE_SHEET, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(filaItem)
  });
}

function sumaPuntosHechos(jugador) {
  return Object.values(jugador.categorias).reduce(
    (acc, val) => acc + Number(val || 0),
    0
  );
}

function calcularRecorrido301(jugadorKey) {
  let restantes = PUNTOS_INICIALES_301;
  const porCategoria = Object.fromEntries(
    CATEGORIAS.map((cat) => [
      cat,
      {
        anotado: 0,
        restantesAntes: PUNTOS_INICIALES_301,
        restantesDespues: PUNTOS_INICIALES_301
      }
    ])
  );

  for (const cat of CATEGORIAS) {
    const ptsCat = Number(estado301[jugadorKey].categorias[cat] || 0);
    const antes = restantes;
    if (ptsCat <= restantes) {
      restantes = restantes - ptsCat;
      porCategoria[cat] = {
        anotado: ptsCat,
        restantesAntes: antes,
        restantesDespues: restantes
      };
    } else {
      porCategoria[cat] = {
        anotado: 0,
        restantesAntes: antes,
        restantesDespues: antes
      };
    }
  }

  return {
    restantesFinales: restantes,
    porCategoria
  };
}

function puntosRestantesJugador(jugador) {
  const key = jugador === estado301.j2 ? "j2" : "j1";
  return calcularRecorrido301(key).restantesFinales;
}

function obtenerPuntosPorDia() {
  const porDia = {};

  for (const item of estado301.registro) {
    const fecha = normalizarFechaISO(item.fecha);
    if (!porDia[fecha]) {
      porDia[fecha] = { j1: 0, j2: 0 };
    }
    if (item.jugadorKey === "j1") {
      porDia[fecha].j1 += Number(item.puntos || 0);
    } else if (item.jugadorKey === "j2") {
      porDia[fecha].j2 += Number(item.puntos || 0);
    }
  }

  return porDia;
}

function calcularRachasJugador(jugadorKey) {
  const porDia = obtenerPuntosPorDia();
  const fechasAsc = Object.keys(porDia).sort();

  let rachaActual = 0;
  let mejorRacha = 0;

  for (const fecha of fechasAsc) {
    const p1 = porDia[fecha].j1;
    const p2 = porDia[fecha].j2;
    const ganoHoy =
      (jugadorKey === "j1" && p1 > p2) ||
      (jugadorKey === "j2" && p2 > p1);

    if (ganoHoy) {
      rachaActual += 1;
      if (rachaActual > mejorRacha) {
        mejorRacha = rachaActual;
      }
    } else {
      rachaActual = 0;
    }
  }

  return { rachaActual, mejorRacha };
}

function totalDiasGanadosJugador(jugador) {
  const key = jugador === estado301.j2 ? "j2" : "j1";
  const porDia = obtenerPuntosPorDia();
  let diasGanados = 0;

  for (const fecha of Object.keys(porDia)) {
    const p1 = porDia[fecha].j1;
    const p2 = porDia[fecha].j2;
    if (key === "j1" && p1 > p2) diasGanados += 1;
    if (key === "j2" && p2 > p1) diasGanados += 1;
  }

  return diasGanados;
}

function formatoDias(num) {
  const valor = Number(num || 0);
  return `${valor}${valor === 1 ? "día" : "días"}`;
}

function obtenerGanadorActual301() {
  const rest1 = puntosRestantesJugador(estado301.j1);
  const rest2 = puntosRestantesJugador(estado301.j2);

  if (rest1 < rest2) return "j1";
  if (rest2 < rest1) return "j2";

  const tot1 = sumaPuntosHechos(estado301.j1);
  const tot2 = sumaPuntosHechos(estado301.j2);

  if (tot1 > tot2) return "j1";
  if (tot2 > tot1) return "j2";

  return null;
}

function activarAnimacionEntrada301() {
  mostrarAnimacionGanador301 = true;
  if (timerAnimacionGanador301) {
    clearTimeout(timerAnimacionGanador301);
  }
  timerAnimacionGanador301 = setTimeout(() => {
    mostrarAnimacionGanador301 = false;
    const zonaDinamica = document.getElementById("zona-dinamica");
    const btnActivo = document.querySelector(".item-menu.activo");
    if (zonaDinamica && btnActivo && btnActivo.textContent.trim() === "301") {
      renderizarVista301(zonaDinamica);
    }
  }, 2450);
}

function formatoPuntos(num) {
  const valor = Number(num || 0);
  return `${valor}${valor === 1 ? "punto" : "puntos"}`;
}

function renderizarInicio(contenedor) {
  contenedor.innerHTML = `
    <div style="margin-top: 20px; text-align: left; display: grid; gap: 18px;">
      <div class="bocadillo-red-cazamariposas" style="
        background-color: rgba(232, 246, 239, 0.94);
        border: 2px solid rgba(184, 148, 206, 0.54);
        border-radius: 22px;
        padding: 18px 22px;
        box-shadow: 0 8px 20px rgba(136, 106, 162, 0.14);
      ">
        <h3 style="margin: 0 0 12px 0; font-size: 1.12rem; color: #572f6b;">
          🎯 301 · Cómo se juega
        </h3>
        <ol style="margin: 0; padding-left: 20px; display: grid; gap: 8px; color: #3b2454; font-size: 0.96rem; line-height: 1.48;">
          <li>
            <strong style="color: #20634c;">Empiezas con 301 puntos y tienes 5 dardos para una sola categoría.</strong>
            Cada dardo es una respuesta.
          </li>
          <li>
            <strong style="color: #94346c;">No respondes con un número, sino con una palabra</strong>
            que lleva un número asociado, y ese valor se resta de tus puntos. Por ejemplo, en «millones de habitantes», responder «España» resta 49.
          </li>
          <li>
            <strong style="color: #572f6b;">Tu objetivo es quedarte lo más cerca posible de 0.</strong>
            ¡Llegar a 0 exacto es la diana perfecta! No es necesario usar los 5 dardos.
          </li>
          <li>
            <strong style="color: #20634c;">Si el valor de tu respuesta es mayor que los puntos que te quedan,</strong>
            ese dardo se pierde.
          </li>
        </ol>
      </div>

      <div class="bocadillo-red-cazamariposas" style="
        background-color: rgba(236, 229, 248, 0.94);
        border: 2px solid rgba(184, 148, 206, 0.54);
        border-radius: 22px;
        padding: 18px 22px;
        box-shadow: 0 8px 20px rgba(136, 106, 162, 0.14);
      ">
        <h3 style="margin: 0 0 12px 0; font-size: 1.12rem; color: #572f6b;">
          ✦ Atrapa la respuesta · Cómo se juega
        </h3>
        <ol style="margin: 0; padding-left: 20px; display: grid; gap: 8px; color: #3b2454; font-size: 0.96rem; line-height: 1.48;">
          <li>
            <strong style="color: #94346c;">Responde a 7 preguntas.</strong>
            Todas las respuestas son números.
          </li>
          <li>
            <strong style="color: #20634c;">Haz tu apuesta</strong>
            en la barra o escríbela.
          </li>
          <li>
            <strong style="color: #572f6b;">Cuanto más cerca de la respuesta, más puntos sumas.</strong>
            Si la clavas, ganas 100.
          </li>
          <li>
            <strong style="color: #94346c;">Consigue la máxima puntuación:</strong>
            hasta 700 puntos en total.
          </li>
        </ol>
      </div>
    </div>
  `;
}

function renderizarJuegoSecundario(clave, contenedor) {
  const estilo = ESTILOS_JUEGO_EXTRA[clave];
  if (!estilo) {
    contenedor.innerHTML = "";
    return;
  }

  contenedor.innerHTML = `
    <div style="
      margin-top: 18px;
      padding: 18px;
