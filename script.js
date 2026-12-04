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

const STORAGE_KEY = "victorias_301_menta_v1";

function crearEstadoInicial() {
  const categoriasBase = () =>
    Object.fromEntries(CATEGORIAS.map((cat) => [cat, 0]));

  return {
    fondoCromo: "./fondo-cromo.png",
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

    const limpiarRutaLocal = (valor, respaldo) => {
      if (!valor || String(valor).startsWith("http")) return respaldo;
      return String(valor);
    };

    return {
      fondoCromo: limpiarRutaLocal(parsed.fondoCromo, base.fondoCromo),
      j1: {
        ...base.j1,
        nombre: "Ale",
        gif: limpiarRutaLocal(parsed.j1?.gif, base.j1.gif),
        categorias: { ...base.j1.categorias, ...(parsed.j1?.categorias || {}) }
      },
      j2: {
        ...base.j2,
        nombre: "Belén",
        gif: limpiarRutaLocal(parsed.j2?.gif, base.j2.gif),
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
    // Si un archivo local pesa mucho para localStorage, sigue activo en la sesión actual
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

function cromoLimpioHTML(claveJugador, jugador) {
  const total = sumaTotalJugador(jugador);
  const textoPuntos = `${total} ${total === 1 ? "punto" : "puntos"}`;
  const idGifInput = `input-gif-${claveJugador}`;

  return `
    <div style="
      background-image: linear-gradient(rgba(10, 22, 19, 0.52), rgba(10, 22, 19, 0.68)), url('${escapeAttr(estado301.fondoCromo)}');
      background-size: cover;
      background-position: center;
      border: 4px solid #a7f3d0;
      border-radius: 18px;
      padding: 20px;
      min-height: 290px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      box-shadow: 0 12px 26px rgba(0, 0, 0, 0.45);
    ">
      <div style="text-align:center;">
        <div style="font-size:1.35rem;font-weight:800;color:#ecfdf5;">${escapeHtml(jugador.nombre)}</div>
        <div style="font-size:1.1rem;font-weight:700;color:#a7f3d0;margin-top:2px;">${escapeHtml(textoPuntos)}</div>
      </div>

      <img src="${escapeAttr(jugador.gif)}" alt="${escapeAttr(jugador.nombre)}"
        style="max-width:190px;max-height:150px;width:auto;height:auto;display:block;" />

      <div>
        <label for="${idGifInput}" style="display:inline-block;padding:5px 12px;border-radius:999px;background:rgba(167,243,208,0.2);border:1px solid #a7f3d0;color:#ecfdf5;font-size:0.78rem;font-weight:600;cursor:pointer;">
          Cambiar GIF
        </label>
        <input id="${idGifInput}" type="file" accept="image/gif,image/*"
          onchange="cargarImagenArchivo('gif', '${claveJugador}', this)"
          style="display:none;" />
      </div>
    </div>
  `;
}

function cargarImagenArchivo(tipo, claveJugador, inputArchivo) {
  const archivo = inputArchivo.files && inputArchivo.files[0];
  if (!archivo) return;

  const lector = new FileReader();
  lector.onload = function (evento) {
    if (typeof evento.target?.result === "string") {
      if (tipo === "fondo") {
        estado301.fondoCromo = evento.target.result;
      } else if (tipo === "gif" && claveJugador) {
        estado301[claveJugador].gif = evento.target.result;
      }
      guardarEstado();
      renderizarVista301(document.getElementById("zona-dinamica"));
    }
  };
  lector.readAsDataURL(archivo);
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
    <div style="background:rgba(15,23,22,0.82);border:1px solid rgba(167,243,208,0.25);border-radius:12px;overflow:hidden;">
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
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:18px;margin-bottom:12px;">
        ${cromoLimpioHTML("j1", estado301.j1)}
        ${cromoLimpioHTML("j2", estado301.j2)}
      </div>

      <div style="margin-bottom:18px;text-align:right;">
        <label for="input-fondo-cromo" style="display:inline-block;padding:6px 12px;border-radius:8px;border:1px solid rgba(167,243,208,0.45);background:rgba(167,243,208,0.14);color:#a7f3d0;font-size:0.82rem;font-weight:600;cursor:pointer;">
          Elegir imagen de fondo de los cromos
        </label>
        <input id="input-fondo-cromo" type="file" accept="image/*"
          onchange="cargarImagenArchivo('fondo', null, this)"
          style="display:none;" />
      </div>

      <div style="background:rgba(15,23,22,0.82);border:1px solid rgba(167,243,208,0.25);border-radius:12px;padding:14px;margin-bottom:16px;">
        <h3 style="margin:0 0 10px 0;font-size:1rem;color:#a7f3d0;">Añadir puntuación manual</h3>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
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
    </div>
  `;
}

function anadirPuntosManual() {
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
    jugadorKey,
    jugadorNombre: estado301[jugadorKey].nombre,
    categoria,
    puntos
  });

  guardarEstado();
  renderizarVista301(document.getElementById("zona-dinamica"));
  document.getElementById("mensaje-301").textContent =
    `Añadidos ${puntos} puntos en ${categoria} para ${estado301[jugadorKey].nombre}.`;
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
