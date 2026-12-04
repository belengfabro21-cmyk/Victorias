const CATEGORIAS = [
  "Dardo uno",
  "Dardo dos",
  "Dardo tres",
  "Dardo cuatro",
  "Dardo cinco"
];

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

const STORAGE_KEY = "victorias_301_pokemon_v1";

function crearEstadoInicial() {
  const categoriasBase = () =>
    Object.fromEntries(CATEGORIAS.map((cat) => [cat, 0]));

  return {
    j1: {
      nombre: "Ale",
      gif: "./ale.gif",
      categorias: categoriasBase()
    },
    j2: {
      nombre: "Belén",
      gif: "./belen.gif",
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

    const limpiarGif = (valor, respaldo) => {
      if (!valor || String(valor).startsWith("http")) return respaldo;
      return String(valor);
    };

    return {
      j1: {
        ...base.j1,
        nombre: "Ale",
        gif: limpiarGif(parsed.j1?.gif, base.j1.gif),
        categorias: { ...base.j1.categorias, ...(parsed.j1?.categorias || {}) }
      },
      j2: {
        ...base.j2,
        nombre: "Belén",
        gif: limpiarGif(parsed.j2?.gif, base.j2.gif),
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
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado301));
  } catch {
    // Si un GIF base64 supera el límite de almacenamiento local, sigue funcionando en memoria
  }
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
    tarjeta.style.maxWidth = "900px";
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

function cromoPokemonHTML(claveJugador, jugador, colorMarco, degradadoCabecera) {
  const total = sumaTotalJugador(jugador);
  const idInputArchivo = `archivo-gif-${claveJugador}`;

  const filasCategorias = CATEGORIAS.map(
    (cat) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:rgba(15,23,42,0.65);border:1px solid rgba(255,255,255,0.12);border-radius:8px;font-size:0.9rem;color:#f8fafc;">
        <span>${escapeHtml(cat)}</span>
        <strong style="color:#fde047;">${Number(jugador.categorias[cat] || 0)}</strong>
      </div>
    `
  ).join("");

  return `
    <div style="background:linear-gradient(155deg,#1e293b 0%,#0f172a 100%);border:6px solid #facc15;box-shadow:0 0 0 3px ${colorMarco},0 14px 28px rgba(0,0,0,0.55);border-radius:18px;padding:14px;position:relative;overflow:hidden;">
      <div style="background:${degradadoCabecera};border:2px solid #fef08a;border-radius:12px;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.4);">
        <span style="font-weight:900;font-size:1.15rem;color:#0f172a;letter-spacing:0.3px;">${escapeHtml(jugador.nombre)}</span>
        <span style="background:#0f172a;color:#fde047;font-weight:800;font-size:0.95rem;padding:3px 10px;border-radius:999px;border:1px solid #facc15;">
          ${total} PTS
        </span>
      </div>

      <div style="background:linear-gradient(135deg,rgba(250,204,21,0.22),rgba(255,255,255,0.06));border:3px solid #e2e8f0;border-radius:12px;padding:6px;margin-bottom:12px;display:flex;justify-content:center;align-items:center;min-height:175px;overflow:hidden;">
        <img src="${escapeAttr(jugador.gif)}" alt="${escapeAttr(jugador.nombre)}"
          style="max-height:165px;width:100%;object-fit:contain;border-radius:8px;display:block;" />
      </div>

      <div style="margin-bottom:12px;text-align:center;">
        <label for="${idInputArchivo}" style="display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(250,204,21,0.16);border:1px solid #facc15;color:#fef08a;font-size:0.8rem;font-weight:700;cursor:pointer;">
          Elegir GIF desde el ordenador
        </label>
        <input id="${idInputArchivo}" type="file" accept="image/gif,image/*"
          onchange="cargarGifDesdeOrdenador('${claveJugador}', this)"
          style="display:none;" />
      </div>

      <div style="display:grid;grid-template-columns:1fr;gap:6px;">
        ${filasCategorias}
      </div>
    </div>
  `;
}

function cargarGifDesdeOrdenador(claveJugador, inputArchivo) {
  const archivo = inputArchivo.files && inputArchivo.files[0];
  if (!archivo) return;

  const lector = new FileReader();
  lector.onload = function (evento) {
    if (typeof evento.target?.result === "string") {
      estado301[claveJugador].gif = evento.target.result;
      guardarEstado();
      renderizarVista301(document.getElementById("zona-dinamica"));
    }
  };
  lector.readAsDataURL(archivo);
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
    <div style="margin-top:16px;text-align:left;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:18px;margin-bottom:20px;">
        ${cromoPokemonHTML(
          "j1",
          estado301.j1,
          "#ef4444",
          "linear-gradient(90deg,#f87171 0%,#facc15 100%)"
        )}
        ${cromoPokemonHTML(
          "j2",
          estado301.j2,
          "#3b82f6",
          "linear-gradient(90deg,#60a5fa 0%,#facc15 100%)"
        )}
      </div>

      <div style="background:rgba(15,23,42,0.78);border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:14px;margin-bottom:16px;">
        <h3 style="margin:0 0 10px 0;font-size:1rem;">Añadir puntuación manual</h3>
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

      <div style="max-height:190px;overflow-y:auto;background:rgba(15,23,42,0.78);border:1px solid rgba(255,255,255,0.16);border-radius:12px;">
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
