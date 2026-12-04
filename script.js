const CATEGORIAS = [
  "Dardo uno",
  "Dardo dos",
  "Dardo tres",
  "Dardo cuatro",
  "Dardo cinco"
];

const RUTA_FONDO_CROMO = "./fondo-cromo.jpg";
const GIF_JUGADOR_1 = "./ale.gif";
const GIF_JUGADOR_2 = "./belen.gif";

const apartados = {
  inicio: {
    titulo: "✦ Bienvenida ✦",
    descripcion: "Elige un apartado en el menú de la izquierda para empezar a jugar y sumar puntos."
  },
  juego1: {
    titulo: "301",
    descripcion: ""
  },
  juego2: {
    titulo: "Juego 2",
    descripcion: "Aquí irá el contenido o las reglas de tu segundo juego en tonos pastel."
  },
  juego3: {
    titulo: "Juego 3",
    descripcion: "Aquí irá el contenido o las reglas de tu tercer juego en tonos pastel."
  }
};

const ESTILOS_JUEGO_EXTRA = {
  juego2: {
    fondo: "linear-gradient(135deg, rgba(217, 246, 232, 0.85), rgba(249, 222, 238, 0.85))",
    borde: "#e5a9cb",
    acento: "#573a6b"
  },
  juego3: {
    fondo: "linear-gradient(135deg, rgba(235, 224, 250, 0.85), rgba(217, 246, 232, 0.85))",
    borde: "#b89ce0",
    acento: "#2b5949"
  }
};

const STORAGE_KEY = "victorias_301_cromo_vertical_pastel_v1";

function formatearFechaISO(fechaObj) {
  const anio = fechaObj.getFullYear();
  const mes = String(fechaObj.getMonth() + 1).padStart(2, "0");
  const dia = String(fechaObj.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function obtenerFechaHoy() {
  return formatearFechaISO(new Date());
}

function obtenerFechaAyer() {
  const ayer = new Date();
  ayer.setDate(ayer.getDate() - 1);
  return formatearFechaISO(ayer);
}

function etiquetaDia(fechaISO) {
  const hoy = obtenerFechaHoy();
  const ayer = obtenerFechaAyer();
  if (fechaISO === hoy) return `Hoy (${fechaISO})`;
  if (fechaISO === ayer) return `Ayer (${fechaISO})`;
  return `Día ${fechaISO}`;
}

function crearEstadoInicial() {
  const categoriasBase = () =>
    Object.fromEntries(CATEGORIAS.map((cat) => [cat, 0]));

  return {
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
}

function cargarEstado() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (!guardado) return crearEstadoInicial();
    const parsed = JSON.parse(guardado);
    const base = crearEstadoInicial();

    return {
      j1: {
        ...base.j1,
        nombre: "Ale",
        gif: GIF_JUGADOR_1,
        categorias: { ...base.j1.categorias, ...(parsed.j1?.categorias || {}) }
      },
      j2: {
        ...base.j2,
        nombre: "Belén",
        gif: GIF_JUGADOR_2,
        categorias: { ...base.j2.categorias, ...(parsed.j2?.categorias || {}) }
      },
      registro: Array.isArray(parsed.registro)
        ? parsed.registro.map((item) => ({
            ...item,
            fecha: item.fecha || obtenerFechaHoy()
          }))
        : []
    };
  } catch {
    return crearEstadoInicial();
  }
}

let estado301 = cargarEstado();

function guardarEstado() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(estado301));
}

function sumaTotalJugador(jugador) {
  return Object.values(jugador.categorias).reduce(
    (acc, val) => acc + Number(val || 0),
    0
  );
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
      border-radius: 18px;
      background: ${estilo.fondo};
      border: 2px solid ${estilo.borde};
      color: ${estilo.acento};
      font-weight: 600;
    ">
      ✿ Espacio preparado en tonos menta, rosa y morado pastel ✿
    </div>
  `;
}

function cambiarApartado(clave, botonPulsado) {
  const datos = apartados[clave];
  document.getElementById("titulo-apartado").textContent = datos.titulo;
  document.getElementById("texto-apartado").textContent = datos.descripcion;

  const tarjeta = document.getElementById("tarjeta-contenido");
  const zonaDinamica = document.getElementById("zona-dinamica");

  if (clave === "juego1") {
    tarjeta.style.maxWidth = "880px";
    tarjeta.style.width = "100%";
    renderizarVista301(zonaDinamica);
  } else {
    tarjeta.style.maxWidth = "540px";
    tarjeta.style.width = "auto";
    renderizarJuegoSecundario(clave, zonaDinamica);
  }

  document.querySelectorAll(".item-menu").forEach((boton) => {
    boton.classList.remove("activo");
  });
  botonPulsado.classList.add("activo");
}

function cromoVerticalHTML(jugador, colorBorde, haloPastel) {
  const total = sumaTotalJugador(jugador);
  const textoPuntos = `${total} ${total === 1 ? "punto" : "puntos"}`;

  return `
    <div data-cromo="vertical" style="
      width: 100%;
      max-width: 245px;
      aspect-ratio: 2 / 3;
      margin: 0 auto;
      background-image: linear-gradient(rgba(232, 248, 240, 0.25), rgba(244, 224, 248, 0.35)), url('${escapeAttr(RUTA_FONDO_CROMO)}');
      background-size: cover;
      background-position: center;
      border: 4px solid ${colorBorde};
      outline: 2px solid ${haloPastel};
      border-radius: 24px;
      padding: 18px 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 14px 28px rgba(145, 122, 173, 0.24), 0 0 18px ${haloPastel};
    ">
      <div style="text-align:center;background:rgba(255, 250, 254, 0.84);padding:8px 14px;border-radius:16px;border:1.5px solid ${colorBorde};box-shadow:0 4px 12px rgba(120,96,148,0.12);">
        <div style="font-size:1.38rem;font-weight:800;color:#4a315e;">
          ✦ ${escapeHtml(jugador.nombre)} ✦
        </div>
        <div style="font-size:1.1rem;font-weight:800;color:#276752;margin-top:2px;">
          ${escapeHtml(textoPuntos)}
        </div>
      </div>

      <img src="${escapeAttr(jugador.gif)}" alt="${escapeAttr(jugador.nombre)}"
        style="max-width:175px;max-height:195px;width:auto;height:auto;display:block;margin:auto 0;filter:drop-shadow(0 6px 10px rgba(74,49,94,0.22));" />
    </div>
  `;
}

function recuentoDardosHTML() {
  const filas = CATEGORIAS.map((cat) => {
    const p1 = Number(estado301.j1.categorias[cat] || 0);
    const p2 = Number(estado301.j2.categorias[cat] || 0);
    return `
      <tr>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(186,162,218,0.28);font-weight:700;color:#3d2b4d;">♡ ${escapeHtml(cat)}</td>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(186,162,218,0.28);color:#23644e;font-weight:800;">${p1}</td>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(186,162,218,0.28);color:#8b3d6b;font-weight:800;">${p2}</td>
      </tr>
    `;
  }).join("");

  return `
    <div style="background:linear-gradient(135deg,rgba(232,250,241,0.88),rgba(248,232,252,0.88));border:2px solid rgba(186,162,218,0.45);border-radius:20px;overflow:hidden;margin-bottom:18px;box-shadow:0 8px 20px rgba(145,122,173,0.14);">
      <table style="width:100%;border-collapse:collapse;font-size:0.95rem;">
        <thead>
          <tr style="background:linear-gradient(90deg,rgba(167,243,208,0.65),rgba(251,207,232,0.65),rgba(221,214,254,0.65));color:#3b264d;text-align:left;">
            <th style="padding:10px 14px;">Opción / Dardo</th>
            <th style="padding:10px 14px;">${escapeHtml(estado301.j1.nombre)}</th>
            <th style="padding:10px 14px;">${escapeHtml(estado301.j2.nombre)}</th>
          </tr>
        </thead>
        <tbody>
          ${filas}
        </tbody>
      </table>
    </div>
  `;
}

function registroDiasHTML() {
  const porDia = {};

  for (const item of estado301.registro) {
    const fecha = item.fecha || obtenerFechaHoy();
    if (!porDia[fecha]) {
      porDia[fecha] = { j1: 0, j2: 0 };
    }
    if (item.jugadorKey === "j1") {
      porDia[fecha].j1 += Number(item.puntos || 0);
    } else if (item.jugadorKey === "j2") {
      porDia[fecha].j2 += Number(item.puntos || 0);
    }
  }

  const fechasOrdenadas = Object.keys(porDia).sort().reverse();

  const filas = fechasOrdenadas.length
    ? fechasOrdenadas
        .map(
          (fecha) => `
        <tr>
          <td style="padding:9px 14px;border-bottom:1px solid rgba(186,162,218,0.28);font-weight:700;color:#3d2b4d;">✿ ${escapeHtml(etiquetaDia(fecha))}</td>
          <td style="padding:9px 14px;border-bottom:1px solid rgba(186,162,218,0.28);color:#23644e;font-weight:800;">${porDia[fecha].j1} ${porDia[fecha].j1 === 1 ? "punto" : "puntos"}</td>
          <td style="padding:9px 14px;border-bottom:1px solid rgba(186,162,218,0.28);color:#8b3d6b;font-weight:800;">${porDia[fecha].j2} ${porDia[fecha].j2 === 1 ? "punto" : "puntos"}</td>
        </tr>
      `
        )
        .join("")
    : `
      <tr>
        <td colspan="3" style="padding:14px;text-align:center;color:#574269;">Aún no hay puntos anotados por día.</td>
      </tr>
    `;

  return `
    <div style="background:linear-gradient(135deg,rgba(248,232,252,0.88),rgba(232,250,241,0.88));border:2px solid rgba(235,169,203,0.55);border-radius:20px;padding:16px;box-shadow:0 8px 20px rgba(145,122,173,0.14);">
      <h3 style="margin:0 0 6px 0;font-size:1.05rem;color:#55356b;">✦ Total puntos hoy, ayer y por día</h3>
      <p style="margin:0 0 12px 0;font-size:0.88rem;color:#463554;">
        Registro de los puntos totales de cada jugador en <strong>Hoy</strong>, <strong>Ayer</strong> y cada <strong>Día</strong> anotado.
      </p>
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:0.95rem;">
          <thead>
            <tr style="background:linear-gradient(90deg,rgba(221,214,254,0.7),rgba(251,207,232,0.7),rgba(167,243,208,0.7));color:#3b264d;text-align:left;">
              <th style="padding:10px 14px;">Día</th>
              <th style="padding:10px 14px;">${escapeHtml(estado301.j1.nombre)}</th>
              <th style="padding:10px 14px;">${escapeHtml(estado301.j2.nombre)}</th>
            </tr>
          </thead>
          <tbody>
            ${filas}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderizarVista301(contenedor) {
  const opcionesJugador = `
    <option value="j1">${escapeHtml(estado301.j1.nombre)}</option>
    <option value="j2">${escapeHtml(estado301.j2.nombre)}</option>
  `;

  const opcionesCategoria = CATEGORIAS.map(
    (cat) => `<option value="${escapeAttr(cat)}">${escapeHtml(cat)}</option>`
  ).join("");

  contenedor.innerHTML = `
    <div style="margin-top:18px;text-align:left;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:22px;margin-bottom:22px;">
        ${cromoVerticalHTML(estado301.j1, "#9be3c2", "rgba(155, 227, 194, 0.55)")}
        ${cromoVerticalHTML(estado301.j2, "#f3b8d8", "rgba(243, 184, 216, 0.55)")}
      </div>

      <div style="background:linear-gradient(135deg,rgba(234,226,251,0.88),rgba(232,250,241,0.88));border:2px solid rgba(186,162,218,0.5);border-radius:20px;padding:16px;margin-bottom:18px;box-shadow:0 8px 20px rgba(145,122,173,0.14);">
        <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#55356b;">♡ Añadir puntuación manual</h3>
        <div style="display:flex;flex-wrap:wrap;gap:9px;align-items:center;">
          <input id="inp-fecha" type="date" value="${escapeAttr(obtenerFechaHoy())}"
            style="padding:8px 11px;border-radius:12px;border:1.5px solid #c3ace0;background:#ffffff;color:#382647;" />
          <select id="sel-jugador" style="padding:8px 11px;border-radius:12px;border:1.5px solid #c3ace0;background:#ffffff;color:#382647;">
            ${opcionesJugador}
          </select>
          <select id="sel-categoria" style="padding:8px 11px;border-radius:12px;border:1.5px solid #c3ace0;background:#ffffff;color:#382647;">
            ${opcionesCategoria}
          </select>
          <input id="inp-puntos" type="number" step="any" placeholder="Puntos"
            style="width:110px;padding:8px 11px;border-radius:12px;border:1.5px solid #c3ace0;background:#ffffff;color:#382647;" />
          <button onclick="anadirPuntosManual()"
            style="padding:9px 16px;border-radius:12px;border:1.5px solid #b494dc;background:linear-gradient(135deg,#b8ebd2 0%,#f7c8e0 55%,#d6c5f7 100%);color:#2a1d36;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(168,141,204,0.25);">
            Guardar puntos
          </button>
          <button onclick="reiniciarDatos301()"
            style="padding:8px 13px;border-radius:12px;border:1.5px solid #e5a9cb;background:rgba(255,255,255,0.75);color:#7d3660;font-weight:700;cursor:pointer;margin-left:auto;">
            Reiniciar
          </button>
        </div>
        <p id="mensaje-301" style="margin:10px 0 0 0;min-height:18px;font-size:0.88rem;font-weight:700;color:#2b6853;"></p>
      </div>

      ${recuentoDardosHTML()}
      ${registroDiasHTML()}
    </div>
  `;
}

function anadirPuntosManual() {
  const fechaInput = document.getElementById("inp-fecha").value;
  const fecha = fechaInput || obtenerFechaHoy();
  const jugadorKey = document.getElementById("sel-jugador").value;
  const categoria = document.getElementById("sel-categoria").value;
  const inputPuntos = document.getElementById("inp-puntos");
  const puntos = Number(inputPuntos.value);
  const msg = document.getElementById("mensaje-301");

  if (inputPuntos.value === "" || Number.isNaN(puntos)) {
    msg.textContent = "Escribe una cantidad de puntos válida.";
    return;
  }

  estado301[jugadorKey].categorias[categoria] =
    Number(estado301[jugadorKey].categorias[categoria] || 0) + puntos;

  estado301.registro.push({
    fecha,
    jugadorKey,
    jugadorNombre: estado301[jugadorKey].nombre,
    categoria,
    puntos
  });

  guardarEstado();
  renderizarVista301(document.getElementById("zona-dinamica"));
  document.getElementById("mensaje-301").textContent =
    `Añadidos ${puntos} puntos (${etiquetaDia(fecha)}) en ${categoria} para ${estado301[jugadorKey].nombre}.`;
}

function reiniciarDatos301() {
  estado301 = crearEstadoInicial();
  guardarEstado();
  renderizarVista301(document.getElementById("zona-dinamica"));
}

function escapeHtml(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(texto) {
  return escapeHtml(texto).replaceAll("'", "&#39;");
}
