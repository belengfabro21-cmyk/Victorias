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
    titulo: "Bienvenido",
    descripcion: "Elige un apartado en el menú de la izquierda para empezar."
  },
  juego1: {
    titulo: "301",
    descripcion: ""
  },
  juego2: {
    titulo: "Juego 2",
    descripcion: "Aquí irá el contenido o las reglas de tu segundo juego."
  },
  juego3: {
    titulo: "Juego 3",
    descripcion: "Aquí irá el contenido o las reglas de tu tercer juego."
  }
};

const STORAGE_KEY = "victorias_301_cromo_vertical_v1";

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

function cambiarApartado(clave, botonPulsado) {
  const datos = apartados[clave];
  document.getElementById("titulo-apartado").textContent = datos.titulo;
  document.getElementById("texto-apartado").textContent = datos.descripcion;

  const tarjeta = document.getElementById("tarjeta-contenido");
  const zonaDinamica = document.getElementById("zona-dinamica");

  if (clave === "juego1") {
    tarjeta.style.maxWidth = "860px";
    tarjeta.style.width = "100%";
    renderizarVista301(zonaDinamica);
  } else {
    tarjeta.style.maxWidth = "520px";
    tarjeta.style.width = "auto";
    zonaDinamica.innerHTML = "";
  }

  document.querySelectorAll(".item-menu").forEach((boton) => {
    boton.classList.remove("activo");
  });
  botonPulsado.classList.add("activo");
}

function cromoVerticalHTML(jugador, colorBorde) {
  const total = sumaTotalJugador(jugador);
  const textoPuntos = `${total} ${total === 1 ? "punto" : "puntos"}`;

  return `
    <div data-cromo="vertical" style="
      width: 100%;
      max-width: 240px;
      aspect-ratio: 2 / 3;
      margin: 0 auto;
      background-image: linear-gradient(rgba(8, 20, 17, 0.25), rgba(8, 20, 17, 0.42)), url('${escapeAttr(RUTA_FONDO_CROMO)}');
      background-size: cover;
      background-position: center;
      border: 4px solid ${colorBorde};
      border-radius: 18px;
      padding: 18px 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 14px 28px rgba(0, 0, 0, 0.5);
    ">
      <div style="text-align:center;">
        <div style="font-size:1.4rem;font-weight:800;color:#ecfdf5;text-shadow:0 2px 6px rgba(0,0,0,0.85);">
          ${escapeHtml(jugador.nombre)}
        </div>
        <div style="font-size:1.15rem;font-weight:800;color:#a7f3d0;margin-top:4px;text-shadow:0 2px 6px rgba(0,0,0,0.85);">
          ${escapeHtml(textoPuntos)}
        </div>
      </div>

      <img src="${escapeAttr(jugador.gif)}" alt="${escapeAttr(jugador.nombre)}"
        style="max-width:175px;max-height:200px;width:auto;height:auto;display:block;margin:auto 0;" />
    </div>
  `;
}

function recuentoDardosHTML() {
  const filas = CATEGORIAS.map((cat) => {
    const p1 = Number(estado301.j1.categorias[cat] || 0);
    const p2 = Number(estado301.j2.categorias[cat] || 0);
    return `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid rgba(167,243,208,0.14);font-weight:600;color:#ecfdf5;">${escapeHtml(cat)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid rgba(167,243,208,0.14);color:#a7f3d0;font-weight:700;">${p1}</td>
        <td style="padding:8px 12px;border-bottom:1px solid rgba(167,243,208,0.14);color:#6ee7b7;font-weight:700;">${p2}</td>
      </tr>
    `;
  }).join("");

  return `
    <div style="background:rgba(15,23,22,0.82);border:1px solid rgba(167,243,208,0.25);border-radius:12px;overflow:hidden;margin-bottom:16px;">
      <table style="width:100%;border-collapse:collapse;font-size:0.95rem;">
        <thead>
          <tr style="background:rgba(167,243,208,0.16);color:#a7f3d0;text-align:left;">
            <th style="padding:9px 12px;">Opción / Dardo</th>
            <th style="padding:9px 12px;">${escapeHtml(estado301.j1.nombre)}</th>
            <th style="padding:9px 12px;">${escapeHtml(estado301.j2.nombre)}</th>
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
          <td style="padding:8px 12px;border-bottom:1px solid rgba(167,243,208,0.14);font-weight:600;color:#ecfdf5;">${escapeHtml(etiquetaDia(fecha))}</td>
          <td style="padding:8px 12px;border-bottom:1px solid rgba(167,243,208,0.14);color:#a7f3d0;font-weight:700;">${porDia[fecha].j1} ${porDia[fecha].j1 === 1 ? "punto" : "puntos"}</td>
          <td style="padding:8px 12px;border-bottom:1px solid rgba(167,243,208,0.14);color:#6ee7b7;font-weight:700;">${porDia[fecha].j2} ${porDia[fecha].j2 === 1 ? "punto" : "puntos"}</td>
        </tr>
      `
        )
        .join("")
    : `
      <tr>
        <td colspan="3" style="padding:12px;text-align:center;color:#a7f3d0;">Aún no hay puntos anotados por día.</td>
      </tr>
    `;

  return `
    <div style="background:rgba(15,23,22,0.82);border:1px solid rgba(167,243,208,0.25);border-radius:12px;padding:14px;">
      <h3 style="margin:0 0 6px 0;font-size:1rem;color:#a7f3d0;">Total puntos hoy, ayer y por día</h3>
      <p style="margin:0 0 10px 0;font-size:0.88rem;color:#d1fae5;">
        Registro de los puntos totales de cada jugador en <strong>Hoy</strong>, <strong>Ayer</strong> y cada <strong>Día</strong> anotado.
      </p>
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:0.95rem;">
          <thead>
            <tr style="background:rgba(167,243,208,0.16);color:#a7f3d0;text-align:left;">
              <th style="padding:9px 12px;">Día</th>
              <th style="padding:9px 12px;">${escapeHtml(estado301.j1.nombre)}</th>
              <th style="padding:9px 12px;">${escapeHtml(estado301.j2.nombre)}</th>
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
    <div style="margin-top:16px;text-align:left;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px;margin-bottom:20px;">
        ${cromoVerticalHTML(estado301.j1, "#a7f3d0")}
        ${cromoVerticalHTML(estado301.j2, "#6ee7b7")}
      </div>

      <div style="background:rgba(15,23,22,0.82);border:1px solid rgba(167,243,208,0.25);border-radius:12px;padding:14px;margin-bottom:16px;">
        <h3 style="margin:0 0 10px 0;font-size:1rem;color:#a7f3d0;">Añadir puntuación manual</h3>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <input id="inp-fecha" type="date" value="${escapeAttr(obtenerFechaHoy())}"
            style="padding:8px 10px;border-radius:8px;border:1px solid rgba(167,243,208,0.35);background:#0b1312;color:#ecfdf5;" />
          <select id="sel-jugador" style="padding:8px 10px;border-radius:8px;border:1px solid rgba(167,243,208,0.35);background:#0b1312;color:#ecfdf5;">
            ${opcionesJugador}
          </select>
          <select id="sel-categoria" style="padding:8px 10px;border-radius:8px;border:1px solid rgba(167,243,208,0.35);background:#0b1312;color:#ecfdf5;">
            ${opcionesCategoria}
          </select>
          <input id="inp-puntos" type="number" step="any" placeholder="Puntos"
            style="width:110px;padding:8px 10px;border-radius:8px;border:1px solid rgba(167,243,208,0.35);background:#0b1312;color:#ecfdf5;" />
          <button onclick="anadirPuntosManual()"
            style="padding:8px 14px;border-radius:8px;border:none;background:#a7f3d0;color:#064e3b;font-weight:700;cursor:pointer;">
            Guardar puntos
          </button>
          <button onclick="reiniciarDatos301()"
            style="padding:8px 12px;border-radius:8px;border:1px solid rgba(167,243,208,0.3);background:transparent;color:#d1fae5;cursor:pointer;margin-left:auto;">
            Reiniciar
          </button>
        </div>
        <p id="mensaje-301" style="margin:8px 0 0 0;min-height:18px;font-size:0.85rem;color:#a7f3d0;"></p>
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
