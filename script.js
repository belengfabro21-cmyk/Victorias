const CATEGORIAS = [
  "Cultura",
  "Arte",
  "Deportes",
  "Geografía",
  "Ciencia",
  "Historia"
];

// Opcional: cuando tengas tu Google Sheets publicado como CSV, pega aquí su enlace
const URL_HOJA_CSV = "";

const apartados = {
  inicio: {
    titulo: "Bienvenido",
    descripcion: "Elige un apartado en el menú de la izquierda para empezar."
  },
  juego1: {
    titulo: "301 — Perfiles y Categorías",
    descripcion: "Consulta la puntuación total de cada jugador, su foto y en qué categorías destaca más."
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

const STORAGE_KEY = "victorias_301_perfiles_v1";

function crearEstadoInicial() {
  const categoriasBase = () =>
    Object.fromEntries(CATEGORIAS.map((cat) => [cat, 0]));

  return {
    j1: {
      nombre: "Jugador 1",
      // Puedes poner aquí la ruta de una imagen en tu repo, ej: "./jugador1.jpg" o una URL
      foto: "https://via.placeholder.com/96/2563eb/ffffff?text=J1",
      categorias: categoriasBase()
    },
    j2: {
      nombre: "Jugador 2",
      // Puedes poner aquí la ruta de una imagen en tu repo, ej: "./jugador2.jpg" o una URL
      foto: "https://via.placeholder.com/96/059669/ffffff?text=J2",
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
        ...parsed.j1,
        categorias: { ...base.j1.categorias, ...(parsed.j1?.categorias || {}) }
      },
      j2: {
        ...base.j2,
        ...parsed.j2,
        categorias: { ...base.j2.categorias, ...(parsed.j2?.categorias || {}) }
      },
      registro: Array.isArray(parsed.registro) ? parsed.registro : []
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
  return Object.values(jugador.categorias).reduce((acc, val) => acc + Number(val || 0), 0);
}

function categoriaMasFuerte(jugador) {
  let mejorCat = CATEGORIAS[0];
  let maxPuntos = -Infinity;
  let todoCero = true;

  for (const cat of CATEGORIAS) {
    const pts = Number(jugador.categorias[cat] || 0);
    if (pts > 0) todoCero = false;
    if (pts > maxPuntos) {
      maxPuntos = pts;
      mejorCat = cat;
    }
  }

  if (todoCero) return "Sin datos aún";
  return `${mejorCat} (${maxPuntos} pts)`;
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
    if (URL_HOJA_CSV) {
      sincronizarDesdeCSV(URL_HOJA_CSV);
    }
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

function tarjetaPerfilHTML(claveJugador, jugador, colorAcento) {
  const total = sumaTotalJugador(jugador);
  const fuerte = categoriaMasFuerte(jugador);

  const filasCategorias = CATEGORIAS.map(
    (cat) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.05);border-radius:6px;font-size:0.9rem;">
        <span>${escapeHtml(cat)}</span>
        <strong>${Number(jugador.categorias[cat] || 0)}</strong>
      </div>
    `
  ).join("");

  return `
    <div style="background:rgba(15,23,42,0.72);border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:16px;">
      <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;">
        <img src="${escapeAttr(jugador.foto)}" alt="${escapeAttr(jugador.nombre)}"
          style="width:76px;height:76px;object-fit:cover;border-radius:50%;border:2px solid ${colorAcento};flex-shrink:0;background:#1e293b;" />
        <div style="flex:1;min-width:0;">
          <input type="text" value="${escapeAttr(jugador.nombre)}"
            onchange="editarPerfil('${claveJugador}', 'nombre', this.value)"
            title="Nombre del jugador"
            style="width:100%;background:transparent;color:#fff;border:none;border-bottom:1px solid rgba(255,255,255,0.25);font-size:1.1rem;font-weight:bold;padding:2px 0;margin-bottom:6px;" />
          <div style="font-size:1.6rem;font-weight:bold;color:${colorAcento};line-height:1.1;">
            ${total} <span style="font-size:0.85rem;font-weight:normal;color:#cbd5e1;">pts totales</span>
          </div>
          <div style="font-size:0.85rem;color:#fbbf24;margin-top:4px;">
            Más fuerte en: <strong>${escapeHtml(fuerte)}</strong>
          </div>
        </div>
      </div>

      <div style="margin-bottom:12px;">
        <label style="display:block;font-size:0.78rem;color:#94a3b8;margin-bottom:4px;">
          Imagen del perfil (ruta en GitHub o enlace URL):
        </label>
        <input type="text" value="${escapeAttr(jugador.foto)}"
          onchange="editarPerfil('${claveJugador}', 'foto', this.value)"
          placeholder="Ej: ./foto-j1.jpg o https://..."
          style="width:100%;padding:6px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#e2e8f0;font-size:0.85rem;" />
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        ${filasCategorias}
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

  const filasRegistro = estado301.registro
    .slice()
    .reverse()
    .map(
      (item) => `
      <tr>
        <td style="padding:7px 10px;border-bottom:1px solid rgba(255,255,255,0.1);">${escapeHtml(item.jugadorNombre)}</td>
        <td style="padding:7px 10px;border-bottom:1px solid rgba(255,255,255,0.1);">${escapeHtml(item.categoria)}</td>
        <td style="padding:7px 10px;border-bottom:1px solid rgba(255,255,255,0.1);">+${item.puntos}</td>
      </tr>
    `
    )
    .join("");

  contenedor.innerHTML = `
    <div style="margin-top:18px;text-align:left;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:16px;margin-bottom:20px;">
        ${tarjetaPerfilHTML("j1", estado301.j1, "#60a5fa")}
        ${tarjetaPerfilHTML("j2", estado301.j2, "#34d399")}
      </div>

      <div style="background:rgba(15,23,42,0.72);border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:14px;margin-bottom:16px;">
        <h3 style="margin:0 0 10px 0;font-size:1rem;">Añadir puntuación manual por categoría</h3>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <select id="sel-jugador" style="padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#fff;">
            ${opcionesJugador}
          </select>
          <select id="sel-categoria" style="padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#fff;">
            ${opcionesCategoria}
          </select>
          <input id="inp-puntos" type="number" step="any" placeholder="Puntos"
            style="width:110px;padding:8px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#fff;" />
          <button onclick="anadirPuntosManual()"
            style="padding:8px 14px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:bold;cursor:pointer;">
            Guardar puntos
          </button>
          <button onclick="reiniciarDatos301()"
            style="padding:8px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:transparent;color:#fca5a5;cursor:pointer;margin-left:auto;">
            Reiniciar todo
          </button>
        </div>
        <p id="mensaje-301" style="margin:8px 0 0 0;min-height:18px;font-size:0.85rem;color:#93c5fd;"></p>
      </div>

      <div style="max-height:190px;overflow-y:auto;background:rgba(15,23,42,0.72);border:1px solid rgba(255,255,255,0.16);border-radius:12px;">
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
          <thead>
            <tr style="background:rgba(255,255,255,0.08);text-align:left;">
              <th style="padding:8px 10px;">Jugador</th>
              <th style="padding:8px 10px;">Categoría</th>
              <th style="padding:8px 10px;">Puntos</th>
            </tr>
          </thead>
          <tbody>
            ${
              filasRegistro ||
              `<tr><td colspan="3" style="padding:12px;text-align:center;color:#94a3b8;">Todavía no hay anotaciones registradas.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function editarPerfil(claveJugador, campo, valor) {
  const limpio = String(valor).trim();
  if (!limpio) return;
  estado301[claveJugador][campo] = limpio;
  guardarEstado();
  renderizarVista301(document.getElementById("zona-dinamica"));
}

function anadirPuntosManual() {
  const jugadorKey = document.getElementById("sel-jugador").value;
  const categoria = document.getElementById("sel-categoria").value;
  const puntos = Number(document.getElementById("inp-puntos").value);
  const msg = document.getElementById("mensaje-301");

  if (Number.isNaN(puntos) || document.getElementById("inp-puntos").value === "") {
    msg.textContent = "Escribe una cantidad de puntos válida.";
    return;
  }

  estado301[jugadorKey].categorias[categoria] =
    Number(estado301[jugadorKey].categorias[categoria] || 0) + puntos;

  estado301.registro.push({
    jugadorKey,
    jugadorNombre: estado301[jugadorKey].nombre,
    categoria,
    puntos
  });

  guardarEstado();
  renderizarVista301(document.getElementById("zona-dinamica"));
  document.getElementById("mensaje-301").textContent =
    `Sumados ${puntos} pts en ${categoria} a ${estado301[jugadorKey].nombre}.`;
}

function reiniciarDatos301() {
  estado301 = crearEstadoInicial();
  guardarEstado();
  renderizarVista301(document.getElementById("zona-dinamica"));
}

// Lee un CSV publicado desde Google Sheets con columnas: jugador,categoria,puntos
// Ejemplo de fila en jugador: "1" o "j1" para Jugador 1, "2" o "j2" para Jugador 2
async function sincronizarDesdeCSV(url) {
  try {
    const resp = await fetch(url);
    if (!resp.ok) return;
    const texto = await resp.text();
    const lineas = texto.trim().split(/\r?\n/).slice(1);
    const frescas = crearEstadoInicial();

    for (const linea of lineas) {
      if (!linea.trim()) continue;
      const [rawJugador, rawCat, rawPts] = linea.split(",").map((s) => s.trim());
      const pts = Number(rawPts);
      const cat = CATEGORIAS.find((c) => c.toLowerCase() === (rawCat || "").toLowerCase());
      const jKey =
        rawJugador === "1" || rawJugador?.toLowerCase() === "j1"
          ? "j1"
          : rawJugador === "2" || rawJugador?.toLowerCase() === "j2"
          ? "j2"
          : null;

      if (jKey && cat && !Number.isNaN(pts)) {
        frescas[jKey].categorias[cat] += pts;
        frescas.registro.push({
          jugadorKey: jKey,
          jugadorNombre: frescas[jKey].nombre,
          categoria: cat,
          puntos: pts
        });
      }
    }

    frescas.j1.foto = estado301.j1.foto;
    frescas.j2.foto = estado301.j2.foto;
    frescas.j1.nombre = estado301.j1.nombre;
    frescas.j2.nombre = estado301.j2.nombre;
    estado301 = frescas;
    guardarEstado();
    renderizarVista301(document.getElementById("zona-dinamica"));
  } catch {
    // Si falla la red o el CSV, mantiene los datos locales
  }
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
