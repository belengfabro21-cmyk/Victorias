const apartados = {
  inicio: {
    titulo: "Bienvenido",
    descripcion: "Elige un apartado en el menú de la izquierda para empezar."
  },
  juego1: {
    titulo: "Juego 1",
    descripcion: "Aquí irá el contenido o las reglas de tu primer juego."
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

function cambiarApartado(clave, botonPulsado) {
  const datos = apartados[clave];
  document.getElementById("titulo-apartado").textContent = datos.titulo;
  document.getElementById("texto-apartado").textContent = datos.descripcion;

  document.querySelectorAll(".item-menu").forEach((boton) => {
    boton.classList.remove("activo");
  });
  botonPulsado.classList.add("activo");
}
