const NOMBRE_HOJA_RECUENTO = "recuento";
const NOMBRE_HOJA_CATEGORIAS = "categorias";

function obtenerHojaRecuento() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(NOMBRE_HOJA_RECUENTO) || ss.getSheets()[0];
}

function obtenerHojaCategorias() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const hojas = ss.getSheets();
  let hojaCat = ss.getSheetByName(NOMBRE_HOJA_CATEGORIAS);

  if (!hojaCat) {
    hojaCat = hojas.find(
      (h) => h.getName().trim().toLowerCase() === NOMBRE_HOJA_CATEGORIAS.toLowerCase()
    );
  }

  if (!hojaCat) {
    hojaCat = ss.insertSheet(NOMBRE_HOJA_CATEGORIAS);
    hojaCat.appendRow([
      "Fecha",
      "Pregunta 1",
      "Pregunta 2",
      "Pregunta 3",
      "Pregunta 4",
      "Pregunta 5",
      "Pregunta 6",
      "Pregunta 7"
    ]);
  }
  return hojaCat;
}

function numOrNull(val) {
  if (val === "" || val === null || val === undefined) return null;
  const n = Number(val);
  return Number.isNaN(n) ? null : n;
}

function formatearFechaCelda(val) {
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const anio = val.getFullYear();
    const mes = String(val.getMonth() + 1).padStart(2, "0");
    const dia = String(val.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
  }
  const texto = String(val || "").trim();
  const matchISO = texto.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (matchISO) {
    return `${matchISO[1]}-${matchISO[2]}-${matchISO[3]}`;
  }
  const matchBarra = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (matchBarra) {
    return `${matchBarra[3]}-${matchBarra[2].padStart(2, "0")}-${matchBarra[1].padStart(2, "0")}`;
  }
  const mesesIngles = {
    Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
    Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
  };
  const matchDateStr = texto.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\s+(\d{4})\b/);
  if (matchDateStr) {
    return `${matchDateStr[3]}-${mesesIngles[matchDateStr[1]]}-${matchDateStr[2].padStart(2, "0")}`;
  }
  return texto;
}

function formatearFechaParaTextoHoja(rawFecha) {
  const iso = formatearFechaCelda(rawFecha);
  const matchISO = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (matchISO) {
    return `'${matchISO[1]}-${matchISO[2]}-${matchISO[3]}`;
  }
  return String(rawFecha || "").trim();
}

function leerCategoriasAtrapa() {
  const hojaCat = obtenerHojaCategorias();
  const values = hojaCat.getDataRange().getValues();
  const tematicasPorDia = {};

  for (let i = 1; i < values.length; i++) {
    const fila = values[i];
    const fecha = formatearFechaCelda(fila[0]);
    if (!fecha) continue;

    const temas = [
      String(fila[1] || "").trim(),
      String(fila[2] || "").trim(),
      String(fila[3] || "").trim(),
      String(fila[4] || "").trim(),
      String(fila[5] || "").trim(),
      String(fila[6] || "").trim(),
      String(fila[7] || "").trim()
    ];

    if (temas.some((t) => t !== "")) {
      tematicasPorDia[fecha] = temas;
    }
  }

  return tematicasPorDia;
}

function doGet(e) {
  const hoja = obtenerHojaRecuento();
  const values = hoja.getDataRange().getValues();
  const registro = [];

  for (let i = 1; i < values.length; i++) {
    const fila = values[i];
    const fecha = fila[0];
    const jugadorNombre = String(fila[1] || "").trim();

    const dardos = [
      numOrNull(fila[2]),
      numOrNull(fila[3]),
      numOrNull(fila[4]),
      numOrNull(fila[5]),
      numOrNull(fila[6])
    ];

    const puntos = fila[7];
    const totalAcumulado = fila[8];
    const puntosRestantes = fila[9];
    const porcentajeCol = fila[10];
    const totalDiaCol = fila[11];

    const respuestas = [
      numOrNull(fila[12]),
      numOrNull(fila[13]),
      numOrNull(fila[14]),
      numOrNull(fila[15]),
      numOrNull(fila[16]),
      numOrNull(fila[17]),
      numOrNull(fila[18])
    ];

    const tieneAlgo =
      fecha ||
      jugadorNombre ||
      dardos.some((d) => d !== null) ||
      puntos !== "" ||
      totalAcumulado !== "" ||
      puntosRestantes !== "" ||
      porcentajeCol !== "" ||
      totalDiaCol !== "" ||
      respuestas.some((r) => r !== null);
    if (!tieneAlgo) continue;

    const fechaFormateada = formatearFechaCelda(fecha);

    const esAtrapa =
      numOrNull(porcentajeCol) !== null ||
      numOrNull(totalDiaCol) !== null ||
      respuestas.some((r) => r !== null);

    const jugadorKey = jugadorNombre.toLowerCase().includes("bel")
      ? "j2"
      : "j1";

    registro.push({
      juego: esAtrapa ? "atrapa" : "301",
      fecha: fechaFormateada,
      jugadorKey,
      jugadorNombre,
      dardos,
      puntos: Number(puntos || 0),
      totalAcumulado: numOrNull(totalAcumulado),
      puntosRestantes: numOrNull(puntosRestantes),
      porcentaje: numOrNull(porcentajeCol),
      totalDia: numOrNull(totalDiaCol),
      respuestas
    });
  }

  const tematicasAtrapa = leerCategoriasAtrapa();

  return ContentService.createTextOutput(
    JSON.stringify({ registro, tematicasAtrapa })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const data = JSON.parse(e.postData.contents || "{}");
  const fechaTexto = formatearFechaParaTextoHoja(data.fecha);

  if (data.tipo === "categorias_atrapa") {
    const hojaCat = obtenerHojaCategorias();
    const temas = Array.isArray(data.temas) ? data.temas : [];
    const fechaBuscada = formatearFechaCelda(data.fecha);
    const values = hojaCat.getDataRange().getValues();

    let filaExistente = -1;
    for (let i = 1; i < values.length; i++) {
      if (formatearFechaCelda(values[i][0]) === fechaBuscada) {
        filaExistente = i + 1;
        break;
      }
    }

    const filaValores = [
      fechaTexto,
      String(temas[0] || "").trim(),
      String(temas[1] || "").trim(),
      String(temas[2] || "").trim(),
      String(temas[3] || "").trim(),
      String(temas[4] || "").trim(),
      String(temas[5] || "").trim(),
      String(temas[6] || "").trim()
    ];

    if (filaExistente > 0) {
      hojaCat.getRange(filaExistente, 1, 1, 8).setValues([filaValores]);
    } else {
      hojaCat.appendRow(filaValores);
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, hoja: hojaCat.getName() })
    ).setMimeType(ContentService.MimeType.JSON);
  }

  const hoja = obtenerHojaRecuento();
  const jugadorNombre = String(data.jugadorNombre || "").trim();
  const dardos = Array.isArray(data.dardos) ? data.dardos : [];
  const puntos = Number(data.puntos || 0);
  const totalAcumulado = numOrNull(data.totalAcumulado) ?? "";
  const puntosRestantes = numOrNull(data.puntosRestantes) ?? "";
  const porcentaje = numOrNull(data.porcentaje) ?? "";
  const totalDia = numOrNull(data.totalDia) ?? "";
  const resp = Array.isArray(data.respuestas) ? data.respuestas : [];

  hoja.appendRow([
    fechaTexto,
    jugadorNombre,
    dardos[0] ?? "",
    dardos[1] ?? "",
    dardos[2] ?? "",
    dardos[3] ?? "",
    dardos[4] ?? "",
    puntos,
    totalAcumulado,
    puntosRestantes,
    porcentaje,
    totalDia,
    resp[0] ?? "",
    resp[1] ?? "",
    resp[2] ?? "",
    resp[3] ?? "",
    resp[4] ?? "",
    resp[5] ?? "",
    resp[6] ?? ""
  ]);

  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
    ContentService.MimeType.JSON
  );
}
