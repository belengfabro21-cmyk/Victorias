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

const STORAGE_KEY = "victorias_301_cromo_vertical_pastel_estampado_v3";

function lanzarDestello(x, y) {
  const simbolos = ["✦", "✧", "⋆", "♡", "✿", "❀"];
  const colores = ["#ec4899", "#a855f7", "#10b981", "#f472b6", "#c084fc"];

  const onda = document.createElement("span");
  onda.className = "destello-onda";
  onda.style.left = `${x}px`;
  onda.style.top = `${y}px`;
  document.body.appendChild(onda);
  setTimeout(() => onda.remove(), 560);

  for (let i = 0; i < 7; i++) {
    const angulo = (Math.PI * 2 * i) / 7 + (Math.random() * 0.4 - 0.2);
    const distancia = 28 + Math.random() * 28;
    const dx = `${Math.cos(angulo) * distancia}px`;
    const dy = `${Math.sin(angulo) * distancia}px`;

    const spark = document.createElement("span");
    spark.className = "destello-particula";
    spark.textContent = simbolos[i % simbolos.length];
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    spark.style.color = colores[i % colores.length];
    spark.style.setProperty("--dx", dx);
    spark.style.setProperty("--dy", dy);
    document.body.appendChild(spark);

    setTimeout(() => spark.remove(), 800);
  }
}

document.addEventListener("click", (evento) => {
  const objetivo = evento.target.closest("button, .item-menu");
  if (objetivo) {
    const x = evento.clientX || objetivo.getBoundingClientRect().left + 20;
    const y = evento.clientY || objetivo.getBoundingClientRect().top + 14;
    lanzarDestello(x, y);
  }
});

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
      border-radius: 20px;
      background: ${estilo.fondo};
      border: 2px solid ${estilo.borde};
      color: ${estilo.acento};
      font-weight: 700;
      box-shadow: 0 8px 20px rgba(142, 112, 168, 0.14);
    ">
      ✿ Espacio preparado en tonos menta, rosa y morado pastel ✦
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
      position: relative;
      width: 100%;
      max-width: 245px;
      aspect-ratio: 2 / 3;
      margin: 0 auto;
      background-image: url('${escapeAttr(RUTA_FONDO_CROMO)}');
      background-size: 100% 100%;
      background-position: center;
      border: 4px solid ${colorBorde};
      outline: 2px solid ${haloPastel};
      border-radius: 24px;
      padding: 14px 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      box-shadow: 0 14px 28px rgba(136, 106, 162, 0.22), 0 0 16px ${haloPastel};
    ">
      <img src="${escapeAttr(jugador.gif)}" alt="${escapeAttr(jugador.nombre)}"
        style="
          position: absolute;
          top: 23.5%;
          left: 50%;
          transform: translateX(-50%);
          width: 73%;
          height: 33.5%;
          object-fit: contain;
          display: block;
          filter: drop-shadow(0 4px 8px rgba(68, 42, 88, 0.2));
        " />

      <div style="
        position: relative;
        z-index: 2;
        text-align: center;
        background: rgba(252, 246, 252, 0.92);
        padding: 6px 14px;
        border-radius: 16px;
        border: 1.5px solid ${colorBorde};
        box-shadow: 0 4px 12px rgba(120, 92, 146, 0.16);
      ">
        <div style="font-size:1.15rem;font-weight:800;color:#4e2b63;line-height:1.15;">
          ✦ ${escapeHtml(jugador.nombre)} ✦
        </div>
        <div style="font-size:0.98rem;font-weight:800;color:#21644e;margin-top:2px;line-height:1.15;">
          ${escapeHtml(textoPuntos)}
        </div>
      </div>
    </div>
  `;
}

function recuentoDardosHTML() {
  const filas = CATEGORIAS.map((cat) => {
    const p1 = Number(estado301.j1.categorias[cat] || 0);
    const p2 = Number(estado301.j2.categorias[cat] || 0);
    return `
      <tr>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);font-weight:700;color:#452757;">♡ ${escapeHtml(cat)}</td>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#20634c;font-weight:800;">${p1}</td>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#94346c;font-weight:800;">${p2}</td>
      </tr>
    `;
  }).join("");

  return `
    <div style="background:linear-gradient(135deg,rgba(220,244,232,0.9),rgba(245,222,242,0.9));border:2px solid rgba(184,148,206,0.48);border-radius:22px;overflow:hidden;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <table style="width:100%;border-collapse:collapse;font-size:0.95rem;">
        <thead>
          <tr style="background:linear-gradient(90deg,rgba(166,226,198,0.68),rgba(240,184,214,0.7),rgba(203,183,242,0.7));color:#402252;text-align:left;">
            <th style="padding:10px 14px;">Dardo</th>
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
          <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);font-weight:700;color:#452757;">✿ ${escapeHtml(etiquetaDia(fecha))}</td>
          <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#20634c;font-weight:800;">${porDia[fecha].j1} ${porDia[fecha].j1 === 1 ? "punto" : "puntos"}</td>
          <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#94346c;font-weight:800;">${porDia[fecha].j2} ${porDia[fecha].j2 === 1 ? "punto" : "puntos"}</td>
        </tr>
      `
        )
        .join("")
    : `
      <tr>
        <td colspan="3" style="padding:14px;text-align:center;color:#56386b;">Aún no hay puntos anotados por día.</td>
      </tr>
    `;

  return `
    <div style="background:linear-gradient(135deg,rgba(245,222,242,0.9),rgba(220,244,232,0.9));border:2px solid rgba(223,155,192,0.58);border-radius:22px;padding:16px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#572f6b;">✦ Registro de puntos</h3>
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:0.95rem;">
          <thead>
            <tr style="background:linear-gradient(90deg,rgba(203,183,242,0.72),rgba(240,184,214,0.72),rgba(166,226,198,0.72));color:#402252;text-align:left;">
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
        ${cromoVerticalHTML(estado301.j1, "#8ed8b6", "rgba(142, 216, 182, 0.55)")}
        ${cromoVerticalHTML(estado301.j2, "#ecadd0", "rgba(236, 173, 208, 0.55)")}
      </div>

      <div style="background:linear-gradient(135deg,rgba(225,214,246,0.9),rgba(220,244,232,0.9));border:2px solid rgba(184,148,206,0.48);border-radius:22px;padding:16px;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
        <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#572f6b;">♡ Añadir puntuación</h3>
        <div style="display:flex;flex-wrap:wrap;gap:9px;align-items:center;">
          <input id="inp-fecha" type="date" value="${escapeAttr(obtenerFechaHoy())}"
            style="padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;" />
          <select id="sel-jugador" style="padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;">
            ${opcionesJugador}
          </select>
          <select id="sel-categoria" style="padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;">
            ${opcionesCategoria}
          </select>
          <input id="inp-puntos" type="number" step="any" placeholder="Puntos"
            style="width:110px;padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;" />
          <button class="btn-destello" onclick="anadirPuntosManual()"
            style="padding:9px 18px;border-radius:14px;border:1.5px solid #b48bd8;background:linear-gradient(135deg,#a8e2c6 0%,#f0b8d6 55%,#cbb7f2 100%);color:#2b163b;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(154,118,178,0.25);">
            ✦ Guardar puntos
          </button>
        </div>
        <p id="mensaje-301" style="margin:10px 0 0 0;min-height:18px;font-size:0.88rem;font-weight:700;color:#236650;"></p>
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
    `✦ Añadidos ${puntos} puntos (${etiquetaDia(fecha)}) en ${categoria} para ${estado301[jugadorKey].nombre}.`;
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
