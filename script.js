const CATEGORIAS_301 = [
  "Dardo uno",
  "Dardo dos",
  "Dardo tres",
  "Dardo cuatro",
  "Dardo cinco"
];

const CATEGORIAS_ATRAPAR = [
  "Respuesta uno",
  "Respuesta dos",
  "Respuesta tres",
  "Respuesta cuatro",
  "Respuesta cinco",
  "Respuesta seis",
  "Respuesta siete"
];

const TEMAS_BASE_ATRAPAR = [
  "Geografía",
  "Deportes",
  "Cultura",
  "Literatura",
  "Física",
  "Química",
  "Historia",
  "Ciencia",
  "Arte",
  "Música",
  "Cine y TV"
];

const PUNTOS_INICIALES_301 = 301;
const RUTA_FONDO_CROMO = "./fondo-cromo.png";
const RUTA_DORSO_CROMO = "./dorso-cromo.jpg";
const RUTA_BOLA_DESTELLO = "./bola.png";
const GIF_JUGADOR_1 = "./ale.gif";
const GIF_JUGADOR_2 = "./belen.gif";

const IMAGENES_DESTELLO = [
  "./gato.png",
  "./gengar.png",
  "./pato.png"
];

const URL_GOOGLE_SHEET = "https://script.google.com/macros/s/AKfycbyUp-8yWNQGgIZBsRVtJlIeGF9lkaFSn1p3buI5EyOM8-Run_gHiv6xaM4yddOuSgEbZg/exec";

const apartados = {
  inicio: {
    titulo: "✦ Reglas ✦",
    descripcion: ""
  },
  juego1: {
    titulo: "301",
    descripcion: ""
  },
  juego2: {
    titulo: "Atrapa la respuesta",
    descripcion: ""
  }
};

let menuCerrado = false;

function alternarMenuLateral(forzarEstado = null) {
  menuCerrado = typeof forzarEstado === "boolean" ? forzarEstado : !menuCerrado;
  const contenedor = document.getElementById("contenedor-principal");
  if (contenedor) {
    contenedor.classList.toggle("menu-cerrado", menuCerrado);
  }
}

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
  if (!valor) return obtenerFechaHoy();

  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    return formatearFechaISO(valor);
  }

  const texto = String(valor).trim();
  if (!texto) return obtenerFechaHoy();

  const matchISO = texto.match(/(\d{4})-(\d{2})-(\d{2})/);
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

  const mesesIngles = {
    Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
    Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
  };
  const matchDateStr = texto.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\s+(\d{4})\b/);
  if (matchDateStr) {
    const mes = mesesIngles[matchDateStr[1]];
    const dia = matchDateStr[2].padStart(2, "0");
    const anio = matchDateStr[3];
    return `${anio}-${mes}-${dia}`;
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

function normalizarNombreTema(temaRaw) {
  const limpio = String(temaRaw || "").trim();
  if (!limpio) return "";
  return limpio.charAt(0).toUpperCase() + limpio.slice(1).toLowerCase();
}

function crearEstadoJuego(registroLista, categoriasLista, juegoObjetivo = null) {
  const categoriasBase = () =>
    Object.fromEntries(categoriasLista.map((cat) => [cat, 0]));

  const estado = {
    j1: {
      nombre: "Ale",
      gif: GIF_JUGADOR_1,
      categorias: categoriasBase(),
      porcentaje: null
    },
    j2: {
      nombre: "Belén",
      gif: GIF_JUGADOR_2,
      categorias: categoriasBase(),
      porcentaje: null
    },
    registro: []
  };

  for (const item of registroLista || []) {
    if (juegoObjetivo && item.juego && item.juego !== juegoObjetivo) {
      continue;
    }

    const fecha = normalizarFechaISO(item.fecha);
    const nombreTexto = String(item.jugadorNombre || "").trim();
    const jugadorKey =
      item.jugadorKey === "j2" || nombreTexto.toLowerCase().includes("bel")
        ? "j2"
        : "j1";

    const porcentajeRaw =
      item.porcentaje !== undefined && item.porcentaje !== null && item.porcentaje !== ""
        ? Number(item.porcentaje)
        : null;
    const porcentaje =
      porcentajeRaw !== null && !Number.isNaN(porcentajeRaw)
        ? porcentajeRaw
        : null;

    if (porcentaje !== null) {
      estado[jugadorKey].porcentaje = porcentaje;
    }

    const tieneRespuestasArray = Array.isArray(item.respuestas) && item.respuestas.some(
      (r) => r !== null && r !== undefined && r !== ""
    );

    const tieneDardosArray = Array.isArray(item.dardos) && item.dardos.some(
      (d) => d !== null && d !== undefined && d !== ""
    );

    if ((juegoObjetivo === "atrapa" || item.juego === "atrapa") && tieneRespuestasArray) {
      const respNormalizadas = CATEGORIAS_ATRAPAR.map((_, idx) =>
        Number(item.respuestas[idx] || 0)
      );

      const totalFila =
        item.totalDia !== undefined && item.totalDia !== null && item.totalDia !== ""
          ? Number(item.totalDia)
          : respNormalizadas.reduce((acc, r) => acc + r, 0);

      CATEGORIAS_ATRAPAR.forEach((cat, idx) => {
        estado[jugadorKey].categorias[cat] =
          Number(estado[jugadorKey].categorias[cat] || 0) + respNormalizadas[idx];
      });

      estado.registro.push({
        fecha,
        jugadorKey,
        jugadorNombre: estado[jugadorKey].nombre,
        categoria: "7 respuestas",
        puntos: Number(totalFila || 0),
        respuestas: respNormalizadas,
        porcentaje,
        juego: "atrapa"
      });
    } else if ((juegoObjetivo === "301" || item.juego === "301") && tieneDardosArray) {
      let sumaRonda = 0;
      CATEGORIAS_301.forEach((cat, idx) => {
        const valDardo = Number(item.dardos[idx] || 0);
        sumaRonda += valDardo;
        estado[jugadorKey].categorias[cat] =
          Number(estado[jugadorKey].categorias[cat] || 0) + valDardo;
      });

      const puntosRonda =
        item.puntos !== undefined && item.puntos !== null && item.puntos !== ""
          ? Number(item.puntos)
          : sumaRonda;

      estado.registro.push({
        fecha,
        jugadorKey,
        jugadorNombre: estado[jugadorKey].nombre,
        categoria: "5 dardos",
        puntos: Number(puntosRonda || 0),
        porcentaje: null,
        juego: "301"
      });
    } else {
      const categoria = categoriasLista.includes(item.categoria)
        ? item.categoria
        : categoriasLista[0];
      const puntos = Number(item.puntos || 0);

      estado[jugadorKey].categorias[categoria] =
        Number(estado[jugadorKey].categorias[categoria] || 0) + puntos;

      estado.registro.push({
        fecha,
        jugadorKey,
        jugadorNombre: estado[jugadorKey].nombre,
        categoria,
        puntos,
        porcentaje,
        juego: item.juego || juegoObjetivo || "301"
      });
    }
  }

  return estado;
}

let estado301 = crearEstadoJuego([], CATEGORIAS_301, "301");
let estadoAtrapa = crearEstadoJuego([], CATEGORIAS_ATRAPAR, "atrapa");
let tematicasAtrapaPorFecha = {};
let fechaEditorTemasAtrapa = obtenerFechaHoy();
let asignacionDragTemas = ["", "", "", "", "", "", ""];
let categoriasDisponiblesDrag = [...TEMAS_BASE_ATRAPAR];
let preguntaArrastradaIdx = null;
let cargandoSheet = false;
let mostrarAnimacionGanador301 = false;
let timerAnimacionGanador301 = null;
let mostrarAnimacionGanadorAtrapa = false;
let timerAnimacionGanadorAtrapa = null;

function sincronizarCategoriasDisponibles() {
  const conjunto = new Set(TEMAS_BASE_ATRAPAR.map((t) => normalizarNombreTema(t)));
  for (const arr of Object.values(tematicasAtrapaPorFecha)) {
    if (Array.isArray(arr)) {
      arr.forEach((t) => {
        const norm = normalizarNombreTema(t);
        if (norm) conjunto.add(norm);
      });
    }
  }
  asignacionDragTemas.forEach((t) => {
    const norm = normalizarNombreTema(t);
    if (norm) conjunto.add(norm);
  });
  categoriasDisponiblesDrag = Array.from(conjunto);
}

function cargarAsignacionDragParaFecha(fechaISO) {
  const f = normalizarFechaISO(fechaISO);
  fechaEditorTemasAtrapa = f;
  const guardados = tematicasAtrapaPorFecha[f] || [];
  asignacionDragTemas = Array.from({ length: 7 }, (_, i) =>
    normalizarNombreTema(guardados[i] || "")
  );
  sincronizarCategoriasDisponibles();
}

function obtenerApartadoActivoClave() {
  const titulo = (document.getElementById("titulo-apartado")?.textContent || "").trim();
  if (titulo === "301") return "juego1";
  if (titulo === "Atrapa la respuesta") return "juego2";
  return "inicio";
}

function refrescarVistaActivaSiAplica() {
  const zonaDinamica = document.getElementById("zona-dinamica");
  if (!zonaDinamica) return;
  const clave = obtenerApartadoActivoClave();
  if (clave === "juego1") {
    renderizarVista301(zonaDinamica);
  } else if (clave === "juego2") {
    renderizarVistaAtrapa(zonaDinamica);
  }
}

async function cargarDesdeGoogleSheet() {
  if (!URL_GOOGLE_SHEET) return;
  cargandoSheet = true;
  try {
    const resp = await fetch(URL_GOOGLE_SHEET, { cache: "no-store" });
    const data = await resp.json();
    if (Array.isArray(data.registro)) {
      const hayFilasAtrapa = data.registro.some((r) => r.juego === "atrapa");
      estado301 = crearEstadoJuego(data.registro, CATEGORIAS_301, "301");
      if (hayFilasAtrapa) {
        estadoAtrapa = crearEstadoJuego(data.registro, CATEGORIAS_ATRAPAR, "atrapa");
      }
    }
    if (data.tematicasAtrapa && typeof data.tematicasAtrapa === "object" && !Array.isArray(data.tematicasAtrapa)) {
      const limpio = {};
      for (const [fKey, arr] of Object.entries(data.tematicasAtrapa)) {
        const fIso = normalizarFechaISO(fKey);
        limpio[fIso] = Array.isArray(arr) ? arr.map((t) => normalizarNombreTema(t)) : [];
      }
      tematicasAtrapaPorFecha = limpio;
      cargarAsignacionDragParaFecha(fechaEditorTemasAtrapa);
    }
    refrescarVistaActivaSiAplica();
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

function simularTiradas301(restantesIniciales, valoresDardos) {
  let restantes = Number(restantesIniciales ?? PUNTOS_INICIALES_301);
  let sumaEfectiva = 0;

  const pasos = CATEGORIAS_301.map((cat, idx) => {
    const raw = valoresDardos[idx];
    const introducido = raw === "" || raw === null || raw === undefined || Number.isNaN(Number(raw))
      ? 0
      : Number(raw);
    const antes = restantes;
    const nula = introducido > restantes;
    const efectivo = nula ? 0 : introducido;

    restantes = Math.max(0, restantes - efectivo);
    sumaEfectiva += efectivo;

    return {
      categoria: cat,
      introducido,
      efectivo,
      nula,
      restantesAntes: antes,
      restantesDespues: restantes
    };
  });

  return {
    pasos,
    sumaEfectiva,
    restantesFinales: restantes
  };
}

function calcularRecorrido301(jugadorKey) {
  const valores = CATEGORIAS_301.map((cat) =>
    Number(estado301[jugadorKey].categorias[cat] || 0)
  );
  const simulacion = simularTiradas301(PUNTOS_INICIALES_301, valores);
  const porCategoria = Object.fromEntries(
    simulacion.pasos.map((p) => [
      p.categoria,
      {
        anotado: p.efectivo,
        nula: p.nula,
        restantesAntes: p.restantesAntes,
        restantesDespues: p.restantesDespues
      }
    ])
  );

  return {
    restantesFinales: simulacion.restantesFinales,
    porCategoria
  };
}

function puntosRestantesJugador(jugador) {
  const key = jugador === estado301.j2 ? "j2" : "j1";
  return calcularRecorrido301(key).restantesFinales;
}

function obtenerPuntosPorDiaDeEstado(estadoJuego) {
  const porDia = {};

  for (const item of estadoJuego.registro) {
    const fecha = normalizarFechaISO(item.fecha);
    if (!porDia[fecha]) {
      porDia[fecha] = { j1: 0, j2: 0 };
    }
    const key = item.jugadorKey === "j2" ? "j2" : "j1";
    porDia[fecha][key] += Number(item.puntos || 0);
  }

  return porDia;
}

function calcularRachasJugadorDeEstado(estadoJuego, jugadorKey) {
  const porDia = obtenerPuntosPorDiaDeEstado(estadoJuego);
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

function totalDiasGanadosJugadorDeEstado(estadoJuego, jugadorKey) {
  const porDia = obtenerPuntosPorDiaDeEstado(estadoJuego);
  let diasGanados = 0;

  for (const fecha of Object.keys(porDia)) {
    const p1 = porDia[fecha].j1;
    const p2 = porDia[fecha].j2;
    if (jugadorKey === "j1" && p1 > p2) diasGanados += 1;
    if (jugadorKey === "j2" && p2 > p1) diasGanados += 1;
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

function obtenerGanadorActualAtrapa() {
  const tot1 = sumaPuntosHechos(estadoAtrapa.j1);
  const tot2 = sumaPuntosHechos(estadoAtrapa.j2);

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
    if (zonaDinamica && obtenerApartadoActivoClave() === "juego1") {
      renderizarVista301(zonaDinamica);
    }
  }, 2650);
}

function activarAnimacionEntradaAtrapa() {
  mostrarAnimacionGanadorAtrapa = true;
  if (timerAnimacionGanadorAtrapa) {
    clearTimeout(timerAnimacionGanadorAtrapa);
  }
  timerAnimacionGanadorAtrapa = setTimeout(() => {
    mostrarAnimacionGanadorAtrapa = false;
    const zonaDinamica = document.getElementById("zona-dinamica");
    if (zonaDinamica && obtenerApartadoActivoClave() === "juego2") {
      renderizarVistaAtrapa(zonaDinamica);
    }
  }, 2650);
}

function formatoPuntos(num) {
  const valor = Number(num || 0);
  return `${valor} ${valor === 1 ? "punto" : "puntos"}`;
}

function renderizarInicio(contenedor) {
  contenedor.innerHTML = `
    <div style="margin-top: 20px; text-align: left; display: grid; gap: 18px;">
      <div class="bocadillo-fondo-suave" style="
        border: 2px solid rgba(184, 148, 206, 0.54);
        border-radius: 22px;
        padding: 18px 22px;
        box-shadow: 0 8px 20px rgba(136, 106, 162, 0.14);
      ">
        <h3 style="margin: 0 0 12px 0; font-size: 1.12rem; color: #572f6b;">
          🎯 301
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

      <div class="bocadillo-fondo-suave" style="
        border: 2px solid rgba(184, 148, 206, 0.54);
        border-radius: 22px;
        padding: 18px 22px;
        box-shadow: 0 8px 20px rgba(136, 106, 162, 0.14);
      ">
        <h3 style="margin: 0 0 12px 0; font-size: 1.12rem; color: #572f6b;">
          🕸️ Atrapa la respuesta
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

function cambiarApartado(clave, botonPulsado) {
  const datos = apartados[clave] || apartados.inicio;
  const tituloEl = document.getElementById("titulo-apartado");
  const textoEl = document.getElementById("texto-apartado");
  const tarjeta = document.getElementById("tarjeta-contenido");
  const zonaDinamica = document.getElementById("zona-dinamica");

  if (tituloEl) tituloEl.textContent = datos.titulo;
  if (textoEl) textoEl.textContent = datos.descripcion;

  if (!tarjeta || !zonaDinamica) return;

  mostrarAnimacionGanador301 = false;
  mostrarAnimacionGanadorAtrapa = false;
  if (timerAnimacionGanador301) clearTimeout(timerAnimacionGanador301);
  if (timerAnimacionGanadorAtrapa) clearTimeout(timerAnimacionGanadorAtrapa);

  if (clave === "juego1") {
    tarjeta.style.maxWidth = "880px";
    tarjeta.style.width = "100%";
    activarAnimacionEntrada301();
    renderizarVista301(zonaDinamica);
    cargarDesdeGoogleSheet();
  } else if (clave === "juego2") {
    tarjeta.style.maxWidth = "880px";
    tarjeta.style.width = "100%";
    cargarAsignacionDragParaFecha(fechaEditorTemasAtrapa);
    activarAnimacionEntradaAtrapa();
    renderizarVistaAtrapa(zonaDinamica);
    cargarDesdeGoogleSheet();
  } else {
    tarjeta.style.maxWidth = "760px";
    tarjeta.style.width = "100%";
    renderizarInicio(zonaDinamica);
  }

  document.querySelectorAll(".item-menu").forEach((boton) => {
    boton.classList.remove("activo");
  });
  if (botonPulsado) {
    botonPulsado.classList.add("activo");
  }
}

function cromoVerticalHTML(jugador, diasGanados, iconoDorso, colorBorde, haloPastel, esGanador = false, animarEntrada = false) {
  const totalAcumulado = sumaPuntosHechos(jugador);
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
              ${escapeHtml(iconoDorso)} ${escapeHtml(jugador.nombre)}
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

function recalcularResumen301Formulario() {
  const jugadorEl = document.getElementById("sel-jugador-301");
  const resumenTxt = document.getElementById("txt-restantes-301");
  if (!jugadorEl || !resumenTxt) return;

  const jugadorKey = jugadorEl.value === "j2" ? "j2" : "j1";
  const restantesBase = puntosRestantesJugador(estado301[jugadorKey]);
  const valores = CATEGORIAS_301.map((_, idx) => {
    const inp = document.getElementById(`inp-dardo-301-${idx}`);
    return inp && inp.value !== "" ? Number(inp.value) : 0;
  });

  const sim = simularTiradas301(restantesBase, valores);
  resumenTxt.textContent = formatoPuntos(sim.restantesFinales);
}

function formulario301HTML() {
  const opcionesJugador = `
    <option value="j1">${escapeHtml(estado301.j1.nombre)}</option>
    <option value="j2">${escapeHtml(estado301.j2.nombre)}</option>
  `;

  const restantesInicialesJ1 = puntosRestantesJugador(estado301.j1);

  const camposDardos = CATEGORIAS_301.map((cat, idx) => `
    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.82rem;font-weight:800;color:#452757;">
      <span>${escapeHtml(cat)}</span>
      <input id="inp-dardo-301-${idx}" type="number" step="any" placeholder="0" oninput="recalcularResumen301Formulario()"
        style="padding:7px 10px;border-radius:12px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;font-weight:700;" />
    </label>
  `).join("");

  return `
    <div style="background:linear-gradient(135deg,rgba(225,214,246,0.9),rgba(220,244,232,0.9));border:2px solid rgba(184,148,206,0.48);border-radius:22px;padding:16px;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#572f6b;">♡ Añadir puntuación de la ronda</h3>
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;">
        <input id="inp-fecha-301" type="date" value="${escapeAttr(obtenerFechaHoy())}"
          style="padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;" />
        <select id="sel-jugador-301" onchange="recalcularResumen301Formulario()" style="padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;">
          ${opcionesJugador}
        </select>
        <div style="padding:8px 13px;border-radius:14px;border:1.5px solid #8ed8b6;background:#f4fcf8;color:#165b45;font-size:0.88rem;font-weight:800;">
          Restantes tras ronda: <span id="txt-restantes-301">${escapeHtml(formatoPuntos(restantesInicialesJ1))}</span>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:9px;margin-bottom:12px;">
        ${camposDardos}
      </div>

      <button type="button" class="btn-destello" onclick="anadirPuntosManual()"
        style="padding:9px 18px;border-radius:14px;border:1.5px solid #b48bd8;background:linear-gradient(135deg,#a8e2c6 0%,#f0b8d6 55%,#cbb7f2 100%);color:#2b163b;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(154,118,178,0.25);">
        ✦ Guardar los 5 dardos
      </button>
    </div>
  `;
}

function recalcularTotalDiaAtrapa() {
  const totalTxt = document.getElementById("txt-total-dia-atrapa");
  if (!totalTxt) return;
  let suma = 0;
  for (let i = 0; i < CATEGORIAS_ATRAPAR.length; i++) {
    const inp = document.getElementById(`inp-resp-${i}`);
    const val = inp && inp.value !== "" ? Number(inp.value) : 0;
    if (!Number.isNaN(val)) {
      suma += val;
    }
  }
  totalTxt.textContent = formatoPuntos(suma);
}

function formularioAtrapaHTML() {
  const opcionesJugador = `
    <option value="j1">${escapeHtml(estadoAtrapa.j1.nombre)}</option>
    <option value="j2">${escapeHtml(estadoAtrapa.j2.nombre)}</option>
  `;

  const camposRespuestas = CATEGORIAS_ATRAPAR.map((cat, idx) => `
    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.82rem;font-weight:800;color:#452757;">
      <span>${escapeHtml(cat)}</span>
      <input id="inp-resp-${idx}" type="number" step="any" placeholder="0" oninput="recalcularTotalDiaAtrapa()"
        style="padding:7px 10px;border-radius:12px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;font-weight:700;" />
    </label>
  `).join("");

  return `
    <div style="background:linear-gradient(135deg,rgba(225,214,246,0.9),rgba(220,244,232,0.9));border:2px solid rgba(184,148,206,0.48);border-radius:22px;padding:16px;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#572f6b;">♡ Añadir puntuación del día</h3>
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;">
        <input id="inp-fecha-atrapa" type="date" value="${escapeAttr(obtenerFechaHoy())}"
          style="padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;" />
        <select id="sel-jugador-atrapa" style="padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;">
          ${opcionesJugador}
        </select>
        <div style="padding:8px 13px;border-radius:14px;border:1.5px solid #8ed8b6;background:#f4fcf8;color:#165b45;font-size:0.88rem;font-weight:800;">
          Total día: <span id="txt-total-dia-atrapa">0 puntos</span>
        </div>
        <label style="display:flex;align-items:center;gap:6px;font-size:0.86rem;font-weight:800;color:#572f6b;">
          <span>% mejor que:</span>
          <input id="inp-porcentaje-atrapa" type="number" min="0" max="100" step="any" placeholder="Ej. 78"
            style="width:95px;padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;font-weight:700;" />
        </label>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:9px;margin-bottom:12px;">
        ${camposRespuestas}
      </div>

      <button type="button" class="btn-destello" onclick="anadirPuntosAtrapaManual()"
        style="padding:9px 18px;border-radius:14px;border:1.5px solid #b48bd8;background:linear-gradient(135deg,#a8e2c6 0%,#f0b8d6 55%,#cbb7f2 100%);color:#2b163b;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(154,118,178,0.25);">
        ✦ Guardar partida del día
      </button>
    </div>
  `;
}

function cambiarFechaDragTemas(nuevaFecha) {
  cargarAsignacionDragParaFecha(nuevaFecha);
  refrescarVistaActivaSiAplica();
}

function iniciarArrastrePregunta(idx) {
  preguntaArrastradaIdx = idx;
}

function permitirSoltarCategoria(evento) {
  evento.preventDefault();
}

function soltarPreguntaEnCategoria(evento, categoriaNombre) {
  evento.preventDefault();
  if (preguntaArrastradaIdx === null || preguntaArrastradaIdx < 0 || preguntaArrastradaIdx > 6) {
    return;
  }
  const catNorm = normalizarNombreTema(categoriaNombre);
  if (!catNorm) return;

  asignacionDragTemas[preguntaArrastradaIdx] = catNorm;
  preguntaArrastradaIdx = null;
  sincronizarCategoriasDisponibles();
  refrescarVistaActivaSiAplica();
}

function quitarAsignacionPregunta(idx) {
  if (idx >= 0 && idx < 7) {
    asignacionDragTemas[idx] = "";
    refrescarVistaActivaSiAplica();
  }
}

function anadirNuevaCategoriaDrag() {
  const inp = document.getElementById("inp-nueva-categoria-drag");
  if (!inp) return;
  const nueva = normalizarNombreTema(inp.value);
  if (!nueva) return;
  if (!categoriasDisponiblesDrag.includes(nueva)) {
    categoriasDisponiblesDrag.push(nueva);
  }
  inp.value = "";
  refrescarVistaActivaSiAplica();
}

async function guardarTematicasDiaAtrapa() {
  const fecha = normalizarFechaISO(fechaEditorTemasAtrapa);
  const temasLimpios = asignacionDragTemas.map((t) => normalizarNombreTema(t));
  if (!temasLimpios.some((t) => t !== "")) return;

  tematicasAtrapaPorFecha[fecha] = [...temasLimpios];
  refrescarVistaActivaSiAplica();

  try {
    await enviarAGoogleSheet({
      tipo: "categorias_atrapa",
      fecha,
      temas: temasLimpios
    });
    await new Promise((resolve) => setTimeout(resolve, 450));
    await cargarDesdeGoogleSheet();
  } catch (err) {
    console.error("Error guardando temáticas en Google Sheets:", err);
  }
}

function panelDragTemasAtrapaHTML() {
  sincronizarCategoriasDisponibles();

  const fichasPreguntas = Array.from({ length: 7 }, (_, idx) => {
    const temaAsignado = asignacionDragTemas[idx];
    const estiloFondo = temaAsignado
      ? "linear-gradient(135deg, rgba(168, 226, 198, 0.85), rgba(203, 183, 242, 0.85))"
      : "rgba(255, 255, 255, 0.86)";

    return `
      <div draggable="true"
        ondragstart="iniciarArrastrePregunta(${idx})"
        style="
          cursor: grab;
          user-select: none;
          padding: 9px 12px;
          border-radius: 14px;
          border: 1.5px solid #b48bd8;
          background: ${estiloFondo};
          color: #3b2454;
          font-weight: 800;
          font-size: 0.88rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          box-shadow: 0 3px 8px rgba(136, 106, 162, 0.12);
        ">
        <span>⠿ Pregunta ${idx + 1}</span>
        ${
          temaAsignado
            ? `<span style="display:inline-flex;align-items:center;gap:5px;background:#ffffff;color:#20634c;padding:2px 8px;border-radius:10px;font-size:0.78rem;">
                ${escapeHtml(temaAsignado)}
                <button type="button" onclick="quitarAsignacionPregunta(${idx})" title="Quitar unión"
                  style="border:none;background:none;color:#94346c;font-weight:900;cursor:pointer;padding:0 2px;font-size:0.85rem;">×</button>
              </span>`
            : `<span style="font-size:0.76rem;color:#7a638f;font-weight:700;">Arrastrar →</span>`
        }
      </div>
    `;
  }).join("");

  const cubosCategorias = categoriasDisponiblesDrag.map((cat) => {
    const preguntasEnEstaCat = [];
    asignacionDragTemas.forEach((t, idx) => {
      if (t === cat) preguntasEnEstaCat.push(idx);
    });

    const badgesPreguntas = preguntasEnEstaCat.length
      ? preguntasEnEstaCat
          .map(
            (idx) => `
              <span style="display:inline-flex;align-items:center;gap:4px;background:#572f6b;color:#ffffff;padding:2px 8px;border-radius:10px;font-size:0.76rem;font-weight:800;">
                P${idx + 1}
                <button type="button" onclick="quitarAsignacionPregunta(${idx})" title="Quitar"
                  style="border:none;background:none;color:#fde68a;font-weight:900;cursor:pointer;padding:0 1px;">×</button>
              </span>
            `
          )
          .join("")
      : `<span style="font-size:0.74rem;color:#7a638f;font-weight:600;">Suelta preguntas aquí</span>`;

    return `
      <div ondragover="permitirSoltarCategoria(event)"
        ondrop="soltarPreguntaEnCategoria(event, '${escapeAttr(cat)}')"
        style="
          min-height: 64px;
          padding: 9px 11px;
          border-radius: 15px;
          border: 2px dashed ${preguntasEnEstaCat.length ? "#20634c" : "#bfa0dc"};
          background: ${preguntasEnEstaCat.length ? "rgba(220, 244, 232, 0.9)" : "rgba(255, 255, 255, 0.72)"};
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 6px;
          transition: background 0.15s ease;
        ">
        <div style="font-weight: 800; font-size: 0.88rem; color: #3b2454;">
          ${escapeHtml(cat)}
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px; align-items: center;">
          ${badgesPreguntas}
        </div>
      </div>
    `;
  }).join("");

  return `
    <div style="background:linear-gradient(135deg,rgba(245,222,242,0.92),rgba(220,244,232,0.92));border:2px solid rgba(184,148,206,0.52);border-radius:22px;padding:16px;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#572f6b;">✦ Unir preguntas con su categoría</h3>

      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px;">
        <input id="inp-fecha-temas-atrapa" type="date" value="${escapeAttr(fechaEditorTemasAtrapa)}"
          onchange="cambiarFechaDragTemas(this.value)"
          style="padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;" />

        <div style="display:flex;gap:6px;align-items:center;">
          <input id="inp-nueva-categoria-drag" type="text" placeholder="Nueva categoría..."
            onkeydown="if(event.key==='Enter'){event.preventDefault();anadirNuevaCategoriaDrag();}"
            style="padding:8px 11px;border-radius:14px;border:1.5px solid #bfa0dc;background:#fcf9fd;color:#3a224f;font-weight:700;font-size:0.86rem;" />
          <button type="button" onclick="anadirNuevaCategoriaDrag()"
            style="padding:8px 12px;border-radius:14px;border:1.5px solid #8ed8b6;background:#f4fcf8;color:#165b45;font-weight:800;cursor:pointer;font-size:0.84rem;">
            + Añadir
          </button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:minmax(210px, 1fr) minmax(260px, 1.6fr);gap:14px;align-items:start;margin-bottom:14px;">
        <div style="display:flex;flex-direction:column;gap:7px;">
          <div style="font-size:0.84rem;font-weight:800;color:#572f6b;margin-bottom:2px;">Preguntas del día</div>
          ${fichasPreguntas}
        </div>

        <div>
          <div style="font-size:0.84rem;font-weight:800;color:#572f6b;margin-bottom:7px;">Categorías (suelta aquí cada pregunta)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;">
            ${cubosCategorias}
          </div>
        </div>
      </div>

      <button type="button" class="btn-destello" onclick="guardarTematicasDiaAtrapa()"
        style="padding:9px 18px;border-radius:14px;border:1.5px solid #b48bd8;background:linear-gradient(135deg,#a8e2c6 0%,#f0b8d6 55%,#cbb7f2 100%);color:#2b163b;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(154,118,178,0.25);">
        ✦ Guardar categorías del día
      </button>
    </div>
  `;
}

function calcularEstadisticasTematicasAtrapa(estadoJuego) {
  const stats = {};

  for (const item of estadoJuego.registro) {
    if (item.juego !== "atrapa" || !Array.isArray(item.respuestas)) continue;
    const fecha = normalizarFechaISO(item.fecha);
    const temasDia = tematicasAtrapaPorFecha[fecha];
    if (!Array.isArray(temasDia)) continue;

    const key = item.jugadorKey === "j2" ? "j2" : "j1";

    for (let i = 0; i < 7; i++) {
      const tema = normalizarNombreTema(temasDia[i]);
      if (!tema) continue;

      if (!stats[tema]) {
        stats[tema] = {
          j1: { puntos: 0, aciertos: 0, fallos: 0 },
          j2: { puntos: 0, aciertos: 0, fallos: 0 }
        };
      }

      const pts = Number(item.respuestas[i] || 0);
      stats[tema][key].puntos += pts;
      if (pts > 0) {
        stats[tema][key].aciertos += 1;
      } else {
        stats[tema][key].fallos += 1;
      }
    }
  }

  return stats;
}

function graficaCategoriasAtrapaHTML(estadoJuego) {
  const stats = calcularEstadisticasTematicasAtrapa(estadoJuego);
  const temas = Object.keys(stats).sort((a, b) => {
    const totalA = stats[a].j1.puntos + stats[a].j2.puntos;
    const totalB = stats[b].j1.puntos + stats[b].j2.puntos;
    return totalB - totalA;
  });

  if (!temas.length) {
    return `
      <div style="background:linear-gradient(135deg,rgba(220,244,232,0.92),rgba(245,222,242,0.92));border:2px solid rgba(184,148,206,0.54);border-radius:22px;padding:16px;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
        <h3 style="margin:0 0 8px 0;font-size:1.05rem;color:#572f6b;">✦ Gráfica por categorías</h3>
        <div style="font-size:0.92rem;color:#56386b;">
          Arrastra las preguntas de un día a sus categorías y guarda para ver la comparativa visual entre ${escapeHtml(estadoJuego.j1.nombre)} y ${escapeHtml(estadoJuego.j2.nombre)}.
        </div>
      </div>
    `;
  }

  const maxPuntosGlobal = Math.max(
    1,
    ...temas.flatMap((t) => [stats[t].j1.puntos, stats[t].j2.puntos])
  );

  const tarjetasTemas = temas.map((tema) => {
    const s1 = stats[tema].j1;
    const s2 = stats[tema].j2;
    const ancho1 = Math.round((s1.puntos / maxPuntosGlobal) * 100);
    const ancho2 = Math.round((s2.puntos / maxPuntosGlobal) * 100);

    let liderTexto = "Empate";
    let liderColor = "#572f6b";
    if (s1.puntos > s2.puntos) {
      liderTexto = `Mejor: ${estadoJuego.j1.nombre}`;
      liderColor = "#20634c";
    } else if (s2.puntos > s1.puntos) {
      liderTexto = `Mejor: ${estadoJuego.j2.nombre}`;
      liderColor = "#94346c";
    }

    return `
      <div style="background:rgba(255,255,255,0.78);border:1.5px solid rgba(184,148,206,0.48);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-weight:800;font-size:0.98rem;color:#3b2454;">${escapeHtml(tema)}</span>
          <span style="font-weight:800;font-size:0.82rem;color:${liderColor};background:rgba(255,255,255,0.9);padding:3px 10px;border-radius:12px;border:1px solid rgba(184,148,206,0.4);">
            ${escapeHtml(liderTexto)}
          </span>
        </div>

        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:800;color:#20634c;">
            <span>${escapeHtml(estadoJuego.j1.nombre)} · ${escapeHtml(formatoPuntos(s1.puntos))}</span>
            <span>${s1.aciertos} aciertos · ${s1.fallos} fallos</span>
          </div>
          <div style="width:100%;height:12px;background:rgba(142,216,182,0.25);border-radius:999px;overflow:hidden;">
            <div style="width:${ancho1}%;height:100%;background:linear-gradient(90deg,#6bc99f,#20634c);border-radius:999px;transition:width 0.35s ease;"></div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:800;color:#94346c;">
            <span>${escapeHtml(estadoJuego.j2.nombre)} · ${escapeHtml(formatoPuntos(s2.puntos))}</span>
            <span>${s2.aciertos} aciertos · ${s2.fallos} fallos</span>
          </div>
          <div style="width:100%;height:12px;background:rgba(236,173,208,0.28);border-radius:999px;overflow:hidden;">
            <div style="width:${ancho2}%;height:100%;background:linear-gradient(90deg,#ea92c2,#94346c);border-radius:999px;transition:width 0.35s ease;"></div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  return `
    <div style="background:linear-gradient(135deg,rgba(220,244,232,0.92),rgba(245,222,242,0.92));border:2px solid rgba(184,148,206,0.54);border-radius:22px;padding:16px;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#572f6b;">✦ Quién es mejor en cada categoría</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;">
        ${tarjetasTemas}
      </div>
    </div>
  `;
}

function recuentoDardosHTML() {
  const rec1 = calcularRecorrido301("j1");
  const rec2 = calcularRecorrido301("j2");

  const filas = CATEGORIAS_301.map((cat) => {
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

function recuentoRespuestasHTML(estadoJuego) {
  const filas = CATEGORIAS_ATRAPAR.map((cat) => {
    const pts1 = Number(estadoJuego.j1.categorias[cat] || 0);
    const pts2 = Number(estadoJuego.j2.categorias[cat] || 0);

    return `
      <tr>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);font-weight:700;color:#452757;">🕸️ ${escapeHtml(cat)}</td>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#20634c;font-weight:800;">
          ${escapeHtml(formatoPuntos(pts1))}
        </td>
        <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);color:#94346c;font-weight:800;">
          ${escapeHtml(formatoPuntos(pts2))}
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
              <th style="padding:10px 14px;">Respuesta</th>
              <th style="padding:10px 14px;">${escapeHtml(estadoJuego.j1.nombre)}</th>
              <th style="padding:10px 14px;">${escapeHtml(estadoJuego.j2.nombre)}</th>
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

function rachaHTML(estadoJuego) {
  const r1 = calcularRachasJugadorDeEstado(estadoJuego, "j1");
  const r2 = calcularRachasJugadorDeEstado(estadoJuego, "j2");

  return `
    <div style="background:linear-gradient(135deg,rgba(245,222,242,0.9),rgba(220,244,232,0.9));border:2px solid rgba(184,148,206,0.48);border-radius:22px;padding:16px;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#572f6b;">✦ Racha de días ganados</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;">
        <div style="background:rgba(255,255,255,0.72);border:1.5px solid rgba(142,216,182,0.75);border-radius:16px;padding:12px 14px;">
          <div style="font-weight:800;color:#20634c;margin-bottom:4px;">✦ ${escapeHtml(estadoJuego.j1.nombre)}</div>
          <div style="font-size:0.92rem;font-weight:700;color:#3b2454;">Racha actual: ${escapeHtml(formatoDias(r1.rachaActual))}</div>
          <div style="font-size:0.86rem;font-weight:700;color:#574269;">Mejor racha: ${escapeHtml(formatoDias(r1.mejorRacha))}</div>
        </div>
        <div style="background:rgba(255,255,255,0.72);border:1.5px solid rgba(236,173,208,0.8);border-radius:16px;padding:12px 14px;">
          <div style="font-weight:800;color:#94346c;margin-bottom:4px;">✦ ${escapeHtml(estadoJuego.j2.nombre)}</div>
          <div style="font-size:0.92rem;font-weight:700;color:#3b2454;">Racha actual: ${escapeHtml(formatoDias(r2.rachaActual))}</div>
          <div style="font-size:0.86rem;font-weight:700;color:#574269;">Mejor racha: ${escapeHtml(formatoDias(r2.mejorRacha))}</div>
        </div>
      </div>
    </div>
  `;
}

function calcularGanadorDia(estadoJuego, ptsJ1, ptsJ2) {
  if (ptsJ1 > ptsJ2) return estadoJuego.j1.nombre;
  if (ptsJ2 > ptsJ1) return estadoJuego.j2.nombre;
  return "Empate";
}

function registroDiasHTML(estadoJuego) {
  const porDia = obtenerPuntosPorDiaDeEstado(estadoJuego);
  const fechasOrdenadas = Object.keys(porDia).sort().reverse();

  const filas = fechasOrdenadas.length
    ? fechasOrdenadas
        .map((fecha) => {
          const p1 = porDia[fecha].j1;
          const p2 = porDia[fecha].j2;
          const ganador = calcularGanadorDia(estadoJuego, p1, p2);
          return `
            <tr>
              <td style="padding:9px 14px;border-bottom:1px solid rgba(182,146,204,0.28);font-weight:700;color:#452757;">${escapeHtml(formatoSoloDia(normalizarFechaISO(fecha)))}</td>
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
    <div style="background:linear-gradient(135deg,rgba(245,222,242,0.9),rgba(220,244,232,0.9));border:2px solid rgba(223,155,192,0.58);border-radius:22px;padding:16px;margin-bottom:18px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#572f6b;">✦ Registro de puntos</h3>
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:0.95rem;">
          <thead>
            <tr style="background:linear-gradient(90deg,rgba(203,183,242,0.72),rgba(240,184,214,0.72),rgba(166,226,198,0.72));color:#402252;text-align:left;">
              <th style="padding:10px 14px;">Día</th>
              <th style="padding:10px 14px;">${escapeHtml(estadoJuego.j1.nombre)}</th>
              <th style="padding:10px 14px;">${escapeHtml(estadoJuego.j2.nombre)}</th>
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

function mejorQueMayoriaAtrapaHTML(estadoJuego) {
  const p1 = estadoJuego.j1.porcentaje;
  const p2 = estadoJuego.j2.porcentaje;

  let resumenTexto = "Aún no se ha registrado ningún porcentaje de jugadores.";
  if (p1 !== null && p2 !== null) {
    if (p1 > p2) {
      resumenTexto = `✦ ${estadoJuego.j1.nombre} es mejor que la mayoría (${p1}% frente al ${p2}% de ${estadoJuego.j2.nombre}).`;
    } else if (p2 > p1) {
      resumenTexto = `✦ ${estadoJuego.j2.nombre} es mejor que la mayoría (${p2}% frente al ${p1}% de ${estadoJuego.j1.nombre}).`;
    } else {
      resumenTexto = `✦ Empate: ambos están mejor que el ${p1}% de jugadores.`;
    }
  } else if (p1 !== null) {
    resumenTexto = `✦ ${estadoJuego.j1.nombre} ha registrado ser mejor que el ${p1}% de jugadores.`;
  } else if (p2 !== null) {
    resumenTexto = `✦ ${estadoJuego.j2.nombre} ha registrado ser mejor que el ${p2}% de jugadores.`;
  }

  return `
    <div style="background:linear-gradient(135deg,rgba(220,244,232,0.92),rgba(225,214,246,0.92));border:2px solid rgba(184,148,206,0.54);border-radius:22px;padding:16px;box-shadow:0 8px 20px rgba(136,106,162,0.14);">
      <h3 style="margin:0 0 12px 0;font-size:1.05rem;color:#572f6b;">✦ Quién es mejor que la mayoría</h3>
      <div style="background:rgba(255,255,255,0.74);border:1.5px solid rgba(184,148,206,0.45);border-radius:16px;padding:13px 15px;font-weight:800;color:#3b2454;font-size:0.96rem;margin-bottom:10px;">
        ${escapeHtml(resumenTexto)}
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;font-size:0.9rem;font-weight:700;color:#463257;">
        <div style="background:rgba(255,255,255,0.62);border-radius:14px;padding:9px 12px;">
          ${escapeHtml(estadoJuego.j1.nombre)}: ${p1 !== null ? `${p1}% mejor que jugadores` : "Sin porcentaje"}
        </div>
        <div style="background:rgba(255,255,255,0.62);border-radius:14px;padding:9px 12px;">
          ${escapeHtml(estadoJuego.j2.nombre)}: ${p2 !== null ? `${p2}% mejor que jugadores` : "Sin porcentaje"}
        </div>
      </div>
    </div>
  `;
}

function renderizarVista301(contenedor) {
  const ganadorActual = obtenerGanadorActual301();
  const mostrarJ1 = mostrarAnimacionGanador301 && ganadorActual === "j1";
  const mostrarJ2 = mostrarAnimacionGanador301 && ganadorActual === "j2";
  const dias1 = totalDiasGanadosJugadorDeEstado(estado301, "j1");
  const dias2 = totalDiasGanadosJugadorDeEstado(estado301, "j2");

  contenedor.innerHTML = `
    <div style="margin-top:18px;text-align:left;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:22px;margin-bottom:22px;padding-top:14px;">
        ${cromoVerticalHTML(estado301.j1, dias1, "🎯", "#8ed8b6", "rgba(142, 216, 182, 0.55)", mostrarJ1, mostrarJ1)}
        ${cromoVerticalHTML(estado301.j2, dias2, "🎯", "#ecadd0", "rgba(236, 173, 208, 0.55)", mostrarJ2, mostrarJ2)}
      </div>

      ${formulario301HTML()}
      ${recuentoDardosHTML()}
      ${rachaHTML(estado301)}
      ${registroDiasHTML(estado301)}
    </div>
  `;
}

function renderizarVistaAtrapa(contenedor) {
  const ganadorActual = obtenerGanadorActualAtrapa();
  const mostrarJ1 = mostrarAnimacionGanadorAtrapa && ganadorActual === "j1";
  const mostrarJ2 = mostrarAnimacionGanadorAtrapa && ganadorActual === "j2";
  const dias1 = totalDiasGanadosJugadorDeEstado(estadoAtrapa, "j1");
  const dias2 = totalDiasGanadosJugadorDeEstado(estadoAtrapa, "j2");

  contenedor.innerHTML = `
    <div style="margin-top:18px;text-align:left;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:22px;margin-bottom:22px;padding-top:14px;">
        ${cromoVerticalHTML(estadoAtrapa.j1, dias1, "🕸️", "#8ed8b6", "rgba(142, 216, 182, 0.55)", mostrarJ1, mostrarJ1)}
        ${cromoVerticalHTML(estadoAtrapa.j2, dias2, "🕸️", "#ecadd0", "rgba(236, 173, 208, 0.55)", mostrarJ2, mostrarJ2)}
      </div>

      ${formularioAtrapaHTML()}
      ${panelDragTemasAtrapaHTML()}
      ${graficaCategoriasAtrapaHTML(estadoAtrapa)}
      ${recuentoRespuestasHTML(estadoAtrapa)}
      ${rachaHTML(estadoAtrapa)}
      ${registroDiasHTML(estadoAtrapa)}
      ${mejorQueMayoriaAtrapaHTML(estadoAtrapa)}
    </div>
  `;
}

async function anadirPuntosManual() {
  const fechaEl = document.getElementById("inp-fecha-301");
  const jugadorEl = document.getElementById("sel-jugador-301");

  if (!jugadorEl) return;

  const fechaElegida = fechaEl && fechaEl.value ? fechaEl.value : obtenerFechaHoy();
  const fecha = normalizarFechaISO(fechaElegida);
  const jugadorKey = jugadorEl.value === "j2" ? "j2" : "j1";

  const dardosRaw = CATEGORIAS_301.map((_, idx) => {
    const inp = document.getElementById(`inp-dardo-301-${idx}`);
    return inp ? inp.value : "";
  });

  const hayAlgunValor = dardosRaw.some((v) => v !== "" && !Number.isNaN(Number(v)));
  if (!hayAlgunValor) return;

  const restantesBase = puntosRestantesJugador(estado301[jugadorKey]);
  const simulacion = simularTiradas301(restantesBase, dardosRaw);

  const dardosEfectivos = simulacion.pasos.map((p) => p.efectivo);
  dardosEfectivos.forEach((pts, idx) => {
    const cat = CATEGORIAS_301[idx];
    estado301[jugadorKey].categorias[cat] =
      Number(estado301[jugadorKey].categorias[cat] || 0) + pts;
  });

  const totalAcumuladoJugador = sumaPuntosHechos(estado301[jugadorKey]);

  const filaUnica = {
    juego: "301",
    fecha,
    jugadorKey,
    jugadorNombre: estado301[jugadorKey].nombre,
    dardos: dardosEfectivos,
    puntos: simulacion.sumaEfectiva,
    totalAcumulado: totalAcumuladoJugador,
    puntosRestantes: simulacion.restantesFinales
  };

  estado301.registro.push(filaUnica);
  renderizarVista301(document.getElementById("zona-dinamica"));

  try {
    await enviarAGoogleSheet(filaUnica);
    await new Promise((resolve) => setTimeout(resolve, 450));
    await cargarDesdeGoogleSheet();
  } catch (err) {
    console.error("Error sincronizando con Google Sheets:", err);
  }
}

async function anadirPuntosAtrapaManual() {
  const fechaEl = document.getElementById("inp-fecha-atrapa");
  const jugadorEl = document.getElementById("sel-jugador-atrapa");
  const inputPorcentaje = document.getElementById("inp-porcentaje-atrapa");

  if (!jugadorEl) return;

  const fechaElegida = fechaEl && fechaEl.value ? fechaEl.value : obtenerFechaHoy();
  const fecha = normalizarFechaISO(fechaElegida);
  const jugadorKey = jugadorEl.value === "j2" ? "j2" : "j1";
  const respuestas = CATEGORIAS_ATRAPAR.map((_, idx) => {
    const inp = document.getElementById(`inp-resp-${idx}`);
    const val = inp && inp.value !== "" ? Number(inp.value) : 0;
    return Number.isNaN(val) ? 0 : val;
  });

  const totalDia = respuestas.reduce((acc, n) => acc + n, 0);

  const porcentajeValor =
    inputPorcentaje && inputPorcentaje.value !== ""
      ? Number(inputPorcentaje.value)
      : null;
  const porcentajeValido =
    porcentajeValor !== null && !Number.isNaN(porcentajeValor)
      ? porcentajeValor
      : null;

  CATEGORIAS_ATRAPAR.forEach((cat, idx) => {
    estadoAtrapa[jugadorKey].categorias[cat] =
      Number(estadoAtrapa[jugadorKey].categorias[cat] || 0) + respuestas[idx];
  });

  if (porcentajeValido !== null) {
    estadoAtrapa[jugadorKey].porcentaje = porcentajeValido;
  }

  const totalAcumuladoJugador = sumaPuntosHechos(estadoAtrapa[jugadorKey]);

  const filaUnica = {
    juego: "atrapa",
    fecha,
    jugadorKey,
    jugadorNombre: estadoAtrapa[jugadorKey].nombre,
    puntos: totalDia,
    porcentaje: porcentajeValido,
    totalAcumulado: totalAcumuladoJugador,
    respuestas,
    totalDia
  };

  estadoAtrapa.registro.push(filaUnica);

  renderizarVistaAtrapa(document.getElementById("zona-dinamica"));

  try {
    await enviarAGoogleSheet(filaUnica);
    await new Promise((resolve) => setTimeout(resolve, 450));
    await cargarDesdeGoogleSheet();
  } catch (err) {
    console.error("Error sincronizando con Google Sheets:", err);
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
