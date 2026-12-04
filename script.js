const apartados = {
  inicio: {
    titulo: "Bienvenido",
    descripcion: "Elige un apartado en el menú de la izquierda para empezar."
  },
  301: {
    titulo: "301",
    descripcion: "Aquí irá el contenido o las reglas de tu primer juego."
  },
  pop: {
    titulo: "pop",
    descripcion: "Aquí irá el contenido o las reglas de tu segundo juego."
  },
  atrapalarespuesta: {
    titulo: "atrapa la respuesta",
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
