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
  onda.style.left = `${x}px`;
  onda.style.top = `${y}px`;
  document.body.appendChild(onda);
  setTimeout(() => onda.remove(), 560);

  const cantidad = 6;
  for (let i = 0; i < cantidad; i++) {
    const angulo = (Math.PI * 2 * i) / cantidad + (Math.random() * 0.4 - 0.2);
    const distancia = 30 + Math.random() * 28;
    const dx = `${Math.cos(angulo) * distancia}px`;
    const dy = `${Math.sin(angulo) * distancia}px`;

    const spark = document.createElement("img");
    spark.src = IMAGENES_DESTELLO[i % IMAGENES_DESTELLO.length];
    spark.alt = "";
    spark.className = "destello-particula";
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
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
  return `${anio}-${mes}-${dia}`;
}

function obtenerFechaHoy() {
  return formatearFechaISO(new Date());
}

function normalizarFechaISO(valor) {
  const texto = String(valor || "").trim();
  if (!texto) return obtenerFechaHoy();

  const matchISO = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchISO) {
    return `${matchISO[1]}-${matchISO[2]}-${matchISO[3]}`;
  }

  const matchBarra = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (matchBarra) {
    const dia = matchBarra[1].padStart(2, "0");
    const mes = matchBarra[2].padStart(2, "0");
    const anio = matchBarra[3];
    return `${anio}-${mes}-${dia}`;
  }

  const fechaParseada = new Date(texto);
  if (!Number.isNaN(fechaParseada.getTime())) {
    return formatearFechaISO(fechaParseada);
  }

  return texto;
}

function formatoSoloDia(fechaValor) {
  const iso = normalizarFechaISO(fechaValor);
  const matchISO = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (matchISO) {
    return `${matchISO[3]}/${matchISO[2]}/${matchISO[1]}`;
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
  return `${valor} ${valor === 1 ? "día" : "días"}`;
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
  return `${valor} ${valor === 1 ? "punto" : "puntos"}`;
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
  const datos = apartados[clave] || apartados.inicio;
  const tituloEl = document.getElementById("titulo-apartado");
  const textoEl = document.getElementById("texto-apartado");
  const tarjeta = document.getElementById("tarjeta-contenido");
  const zonaDinamica = document.getElementById("zona-dinamica");

  if (tituloEl) tituloEl.textContent = datos.titulo;
  if (textoEl) textoEl.textContent = datos.descripcion;

  if (!tarjeta || !zonaDinamica) return;

  if (clave === "juego1") {
    tarjeta.style.maxWidth = "880px";
    tarjeta.style.width = "100%";
    activarAnimacionEntrada301();
    renderizarVista301(zonaDinamica);
    cargarDesdeGoogleSheet();
  } else if (clave === "inicio") {
    mostrarAnimacionGanador301 = false;
    if (timerAnimacionGanador301) {
      clearTimeout(timerAnimacionGanador301);
    }
    tarjeta.style.maxWidth = "760px";
    tarjeta.style.width = "100%";
    renderizarInicio(zonaDinamica);
  } else {
    mostrarAnimacionGanador301 = false;
    if (timerAnimacionGanador301) {
      clearTimeout(timerAnimacionGanador301);
    }
    tarjeta.style.maxWidth = "540px";
    tarjeta.style.width = "auto";
    renderizarJuegoSecundario(clave, zonaDinamica);
  }

  document.querySelectorAll(".item-menu").forEach((boton) => {
    boton.classList.remove("activo");
  });
  if (botonPulsado) {
    botonPulsado.classList.add("activo");
  }
}

function cromoVerticalHTML(jugador, colorBorde, haloPastel, esGanador = false, animarEntrada = false) {
  const totalAcumulado = sumaPuntosHechos(jugador);
  const diasGanados = totalDiasGanadosJugador(jugador);
  const textoMarcador = `Total: ${formatoPuntos(totalAcumulado)}`;
  const claseEntrada = animarEntrada ? " animacion-entrada-ganador" : "";

  const decoracionGanador = esGanador
    ? `
      <div class="corona-sola-301" aria-hidden="true">👑</div>
      <img src="${escapeAttr(RUTA_BOLA_DESTELLO)}" alt="" class="bola-destello-cromo bola-pos-1" />
      <img src="${escapeAttr(RUTA_BOLA_DESTELLO)}" alt="" class="bola-destello-cromo bola-pos-2" />
      <img src="${escapeAttr(RUTA_BOLA_DESTELLO)}" alt="" class="bola-destello-cromo bola-pos-3" />
      <img src="${escapeAttr(RUTA_BOLA_DESTELLO)}" alt="" class="bola-destello-cromo bola-pos-4" />
      <img src="${escapeAttr(RUTA_BOLA_DESTELLO)}" alt="" class="bola-destello-cromo bola-pos-5" />
      <img src="${escapeAttr(RUTA_BOLA_DESTELLO)}" alt="" class="bola-destello-cromo bola-pos-6" />
      <img src="${escapeAttr(RUTA_BOLA_DESTELLO)}" alt="" class="bola-destello-cromo bola-pos-7" />
      <img src="${escapeAttr(RUTA_BOLA_DESTELLO)}" alt="" class="bola-destello-cromo bola-pos-8" />
    `
    : "";

  return `
    <div data-cromo="vertical" class="cromo-escena${claseEntrada}" onclick="this.classList.remove('animacion-entrada-ganador'); this.classList.toggle('volteada')" title="Haz clic para girar el cromo">
      ${decoracionGanador}
      <div class="cromo-3d">
        <div class="cromo-cara" style="
          background-image: url('${escapeAttr(RUTA_FONDO_CROMO)}');
          background-size: 100% 100%;
          background-position: center;
          border: 4px solid ${colorBorde};
          outline: 2px solid ${haloPastel};
          box-shadow: 0 14px 28px rgba(136, 106, 162, 0.22), 0 0 16px ${haloPastel};
        ">
          <div class="reflejo-luz-3d" aria-hidden="true"></div>
          <div style="
            position: absolute;
            top: 15.5%;
            left: 13.6%;
            width: 72.8%;
            height: 37.1%;
            overflow: hidden;
            border-radius: 4px;
            z-index: 1;
          ">
            <img src="${escapeAttr(jugador.gif)}" alt="${escapeAttr(jugador.nombre)}"
              style="
                width: 100%;
                height: 100%;
                object-fit: cover;
                object-position: center;
                display: block;
              " />
          </div>

          <div style="
            position: absolute;
            top: 55.2%;
            left: 14.5%;
            width: 71%;
            height: 23.5%;
            z-index: 2;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            padding: 4px 8px;
            pointer-events: none;
          ">
            <div style="
              font-size: 1.25rem;
              font-weight: 800;
              color: #3b2454;
              line-height: 1.2;
              margin-bottom: 4px;
            ">
              ✦ ${escapeHtml(jugador.nombre)} ✦
            </div>
            <div style="
              font-size: 1.05rem;
              font-weight: 800;
              color: #165b45;
              line-height: 1.2;
            ">
              ${escapeHtml(textoMarcador)}
            </div>
          </div>
        </div>

        <div class="cromo-cara cromo-cara-trasera" style="
          background-image: url('${escapeAttr(RUTA_DORSO_CROMO)}');
          background-size: 100% 100%;
          background-position: center;
          border: 4px solid ${colorBorde};
          outline: 2px solid ${haloPastel};
          box-shadow: 0 14px 28px rgba(136, 106, 162, 0.22), 0 0 16px ${haloPastel};
        ">
          <div class="reflejo-luz-3d" aria-hidden="true"></div>
          <div style="
            background: rgba(24, 14, 42, 0.78);
            padding: 16px 14px;
            border-radius: 16px;
            border: 1.5px solid ${colorBorde};
            width: 100%;
          ">
            <div style="font-size: 1.2rem; font-weight: 800; margin-bottom: 10px;">
              🎯 ${escapeHtml(jugador.nombre)}
            </div>
            <div style="font-size: 0.95rem; font-weight: 700; margin-bottom: 6px; color: #f6c6e1;">
              Acumulado: ${escapeHtml(formatoPuntos(totalAcumulado))}
            </div>
            <div style="font-size: 0.95rem; font-weight: 800; color: #fde68a;">
              Días ganador: ${escapeHtml(formatoDias(diasGanados))}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function formularioPuntuacionHTML() {
  const opcionesJugador = `
    <option value="j1">${escapeHtml(estado301.j1.nombre)}</option>
    <option value="j2">${escapeHtml(estado301.j2.nombre)}</option>
  `;

  const opcionesCategoria = CATEGORIAS.map(
    (cat) => `<option value="${escapeAttr(cat)}">${escapeHtml(cat)}</option>`
  ).join("");

  return `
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
        <button type="button" class="btn-destello" onclick="anadirPuntosManual()"
          style="padding:9px 18px;border-radius:14px;border:1.5px solid #b48bd8;background:linear-gradient(135deg,#a8e2c6 0%,#f0b8d6 55%,#cbb7f2 100%);color:#2b163b;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(154,118,178,0.25);">
          ✦ Guardar puntos
        </button>
      </div>
      <p id="mensaje-301" style="margin:10px 0 0 0;min-height:18px;font-size:0.88rem;font-weight:700;color:#236650;"></p>
    </div>
  `;
}

function recuentoDardosHTML() {
  const rec1 = calcularRecorrido301("j1");
  const rec2 = calcularRecorrido301("j2");

  const filas = CATEGORIAS.map((cat) => {
    const info1 = rec1.porCategoria[cat];
    const info2 = rec2.porCategoria[cat];

    return `
      <tr>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);font-weight:700;color:#452757;">🎯 ${escapeHtml(cat)}</td>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#20634c;font-weight:800;">
          ${escapeHtml(formatoPuntos(info1.anotado))} <span style="font-weight:700;color:#463257;">· Le quedan ${escapeHtml(formatoPuntos(info1.restantesDespues))}</span>
        </td>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#94346c;font-weight:800;">
          ${escapeHtml(formatoPuntos(info2.anotado))} <span style="font-weight:700;color:#463257;">· Le quedan ${escapeHtml(formatoPuntos(info2.restantesDespues))}</span>
        </td>
      </tr>
    `;
  }).join("");

  return `
    <div style="background:linear-gradient(135deg,rgba(220,244,232,0.9),rgba(245,222,242,0.9));border:2px solid rgba(184,148,206,0.48);border-radius:22px;overflow:hidden;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <div style="overflow-x:auto;">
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
    </div>
  `;
}

function rachaHTML() {
  const r1 = calcularRachasJugador("j1");
  const r2 = calcularRachasJugador("j2");

  return `
    <div style="background:linear-gradient(135deg,rgba(245,222,242,0.9),rgba(220,244,232,0.9));border:2px solid rgba(184,148,206,0.48);border-radius:22px;padding:16px;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#572f6b;">✦ Racha de días ganados</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;">
        <div style="background:rgba(255,255,255,0.72);border:1.5px solid rgba(142,216,182,0.75);border-radius:16px;padding:12px 14px;">
          <div style="font-weight:800;color:#20634c;margin-bottom:4px;">✦ ${escapeHtml(estado301.j1.nombre)}</div>
          <div style="font-size:0.92rem;font-weight:700;color:#3b2454;">Racha actual: ${escapeHtml(formatoDias(r1.rachaActual))}</div>
          <div style="font-size:0.86rem;font-weight:700;color:#574269;">Mejor racha: ${escapeHtml(formatoDias(r1.mejorRacha))}</div>
        </div>
        <div style="background:rgba(255,255,255,0.72);border:1.5px solid rgba(236,173,208,0.8);border-radius:16px;padding:12px 14px;">
          <div style="font-weight:800;color:#94346c;margin-bottom:4px;">✦ ${escapeHtml(estado301.j2.nombre)}</div>
          <div style="font-size:0.92rem;font-weight:700;color:#3b2454;">Racha actual: ${escapeHtml(formatoDias(r2.rachaActual))}</div>
          <div style="font-size:0.86rem;font-weight:700;color:#574269;">Mejor racha: ${escapeHtml(formatoDias(r2.mejorRacha))}</div>
        </div>
      </div>
    </div>
  `;
}

function calcularGanadorDia(ptsJ1, ptsJ2) {
  if (ptsJ1 > ptsJ2) return estado301.j1.nombre;
  if (ptsJ2 > ptsJ1) return estado301.j2.nombre;
  return "Empate";
}

function registroDiasHTML() {
  const porDia = obtenerPuntosPorDia();
  const fechasOrdenadas = Object.keys(porDia).sort().reverse();

  const filas = fechasOrdenadas.length
    ? fechasOrdenadas
        .map((fecha) => {
          const p1 = porDia[fecha].j1;
          const p2 = porDia[fecha].j2;
          const ganador = calcularGanadorDia(p1, p2);
          return `
            <tr>
              <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);font-weight:700;color:#452757;">${escapeHtml(formatoSoloDia(fecha))}</td>
              <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#20634c;font-weight:800;">${escapeHtml(formatoPuntos(p1))}</td>
              <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#94346c;font-weight:800;">${escapeHtml(formatoPuntos(p2))}</td>
              <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#572f6b;font-weight:800;">${escapeHtml(ganador)}</td>
            </tr>
          `;
        })
        .join("")
    : `
      <tr>
        <td colspan="4" style="padding:14px;text-align:center;color:#56386b;">${cargandoSheet ? "Cargando puntos..." : "Aún no hay puntos anotados por día."}</td>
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
              <th style="padding:10px 14px;">Ganador</th>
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
  const ganadorActual = obtenerGanadorActual301();
  const mostrarJ1 = mostrarAnimacionGanador301 && ganadorActual === "j1";
  const mostrarJ2 = mostrarAnimacionGanador301 && ganadorActual === "j2";

  contenedor.innerHTML = `
    <div style="margin-top:18px;text-align:left;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:22px;margin-bottom:22px;padding-top:14px;">
        ${cromoVerticalHTML(estado301.j1, "#8ed8b6", "rgba(142, 216, 182, 0.55)", mostrarJ1, mostrarJ1)}
        ${cromoVerticalHTML(estado301.j2, "#ecadd0", "rgba(236, 173, 208, 0.55)", mostrarJ2, mostrarJ2)}
      </div>

      ${formularioPuntuacionHTML()}
      ${recuentoDardosHTML()}
      ${rachaHTML()}
      ${registroDiasHTML()}
    </div>
  `;
}

async function anadirPuntosManual() {
  const fechaEl = document.getElementById("inp-fecha");
  const jugadorEl = document.getElementById("sel-jugador");
  const categoriaEl = document.getElementById("sel-categoria");
  const inputPuntos = document.getElementById("inp-puntos");
  const msg = document.getElementById("mensaje-301");

  if (!jugadorEl || !categoriaEl || !inputPuntos) return;

  const fecha = normalizarFechaISO((fechaEl && fechaEl.value) || obtenerFechaHoy());
  const jugadorKey = jugadorEl.value;
  const categoria = categoriaEl.value;
  const puntosIntroducidos = Number(inputPuntos.value);

  if (inputPuntos.value === "" || Number.isNaN(puntosIntroducidos)) {
    if (msg) msg.textContent = "Escribe una cantidad de puntos válida.";
    return;
  }

  const restantesActuales = puntosRestantesJugador(estado301[jugadorKey]);
  const tiradaNula = puntosIntroducidos > restantesActuales;
  const puntosEfectivos = tiradaNula ? 0 : puntosIntroducidos;
  const totalAcumuladoJugador = sumaPuntosHechos(estado301[jugadorKey]) + puntosEfectivos;
  const puntosRestantesDespues = Math.max(0, restantesActuales - puntosEfectivos);

  const nuevoItem = {
    fecha,
    jugadorKey,
    jugadorNombre: estado301[jugadorKey].nombre,
    categoria,
    puntos: puntosEfectivos,
    totalAcumulado: totalAcumuladoJugador,
    puntosRestantes: puntosRestantesDespues
  };

  estado301[jugadorKey].categorias[categoria] =
    Number(estado301[jugadorKey].categorias[categoria] || 0) + puntosEfectivos;
  estado301.registro.push(nuevoItem);

  renderizarVista301(document.getElementById("zona-dinamica"));
  const nuevoMsg = document.getElementById("mensaje-301");
  if (nuevoMsg) {
    nuevoMsg.textContent = tiradaNula
      ? `✦ Tirada nula para ${estado301[jugadorKey].nombre}: ${puntosIntroducidos} superan los ${restantesActuales} puntos que te quedaban. Sigues con ${restantesActuales} puntos.`
      : `✦ Guardando ${puntosEfectivos} puntos (${formatoSoloDia(fecha)}) en ${categoria} para ${estado301[jugadorKey].nombre}...`;
  }

  try {
    await enviarAGoogleSheet(nuevoItem);
    await cargarDesdeGoogleSheet();
    const msgFinal = document.getElementById("mensaje-301");
    if (msgFinal) {
      msgFinal.textContent = tiradaNula
        ? `✦ Tirada nula para ${estado301[jugadorKey].nombre}: ${puntosIntroducidos} superan los ${restantesActuales} puntos que te quedaban. Sigues con ${restantesActuales} puntos.`
        : `✦ Añadidos ${puntosEfectivos} puntos (${formatoSoloDia(fecha)}) en ${categoria} para ${estado301[jugadorKey].nombre}.`;
    }
  } catch {
    const msgErr = document.getElementById("mensaje-301");
    if (msgErr) {
      msgErr.textContent = "No se pudo sincronizar con Google Sheets en este momento.";
    }
  }
}

function inicializarInicio() {
  const tarjeta = document.getElementById("tarjeta-contenido");
  const zonaDinamica = document.getElementById("zona-dinamica");
  if (tarjeta) {
    tarjeta.style.maxWidth = "760px";
    tarjeta.style.width = "100%";
  }
  if (zonaDinamica) {
    renderizarInicio(zonaDinamica);
  }
}

inicializarInicio();
cargarDesdeGoogleSheet();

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
