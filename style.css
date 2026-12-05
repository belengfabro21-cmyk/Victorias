* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body {
  font-family: "Trebuchet MS", "Segoe UI", system-ui, -apple-system, sans-serif;
  background-color: #dfeee7;
  background-image: url("./721be0821e88ff5c25c7e2b447aa8a88.jpg"); /* Cambia la extensión si es .png o .webp */
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  color: #352242;
  min-height: 100vh;
  overflow-x: hidden;
}

.contenedor {
  display: flex;
  min-height: 100vh;
}

.menu-lateral {
  width: 230px;
  background: linear-gradient(180deg, #cde8dc 0%, #efd4e3 55%, #dcd0f2 100%);
  padding: 22px 18px;
  border-right: 2px solid rgba(182, 146, 204, 0.45);
  flex-shrink: 0;
  box-shadow: 6px 0 24px rgba(110, 74, 140, 0.14);
}

.menu-lateral h2 {
  font-size: 1.35rem;
  margin-bottom: 18px;
  color: #462561;
  letter-spacing: 0.5px;
}

.menu-lateral nav {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.item-menu {
  position: relative;
  overflow: hidden;
  background: rgba(255, 250, 253, 0.72);
  color: #422754;
  border: 1.5px solid rgba(184, 148, 206, 0.45);
  text-align: left;
  padding: 11px 14px;
  border-radius: 16px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.item-menu:hover {
  background: rgba(247, 206, 228, 0.85);
  border-color: #df9bc0;
  color: #321942;
  transform: translateX(3px);
}

.item-menu.activo {
  background: linear-gradient(135deg, #f3b8d0 0%, #cbb7f2 55%, #aee5cf 100%);
  color: #2b163b;
  font-weight: 800;
  border-color: #b48bd8;
  box-shadow: 0 6px 16px rgba(145, 102, 178, 0.28);
}

.zona-principal {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 28px;
}

.tarjeta-contenido {
  background: rgba(248, 243, 250, 0.92);
  backdrop-filter: blur(6px);
  border: 2px solid rgba(184, 148, 206, 0.5);
  border-radius: 26px;
  padding: 30px;
  max-width: 540px;
  text-align: center;
  box-shadow:
    0 16px 36px rgba(102, 68, 130, 0.18),
    0 0 0 5px rgba(216, 243, 231, 0.45);
}

.tarjeta-contenido h1 {
  margin-bottom: 10px;
  color: #57326b;
  font-size: 2rem;
}

.tarjeta-contenido p {
  color: #463257;
  font-size: 1rem;
  line-height: 1.5;
}

/* Efecto destello al pulsar */
.btn-destello {
  position: relative;
  overflow: hidden;
  transition: transform 0.16s ease, box-shadow 0.2s ease;
}

.btn-destello:active {
  transform: scale(0.96);
}

.destello-particula {
  position: fixed;
  pointer-events: none;
  z-index: 9999;
  width: 28px;
  height: 28px;
  object-fit: contain;
  filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.9)) drop-shadow(0 0 10px rgba(244, 114, 182, 0.65));
  animation: destelloVolar 0.78s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes destelloVolar {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(0.5) rotate(0deg);
  }
  50% {
    opacity: 1;
    transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.25) rotate(25deg);
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--dx) * 1.45), calc(-50% + var(--dy) * 1.45 - 14px)) scale(0.3) rotate(65deg);
  }
}

.destello-onda {
  position: fixed;
  pointer-events: none;
  z-index: 9998;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 2.5px solid #f472b6;
  box-shadow: 0 0 12px #fbcfe8, inset 0 0 8px #a7f3d0;
  animation: ondaDestello 0.55s ease-out forwards;
}

@keyframes ondaDestello {
  0% {
    opacity: 0.95;
    transform: translate(-50%, -50%) scale(0.4);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(2.8);
  }
}

/* Giro 3D del cromo */
.cromo-escena {
  position: relative;
  width: 100%;
  max-width: 260px;
  aspect-ratio: 3 / 4.2;
  margin: 0 auto;
  perspective: 1000px;
  cursor: pointer;
}

.cromo-3d {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.cromo-escena.volteada .cromo-3d {
  transform: rotateY(180deg);
}

.cromo-cara {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 20px;
  overflow: hidden;
}

.cromo-cara-trasera {
  transform: rotateY(180deg);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 18px;
  background-color: #2d1b4e;
  color: #fdf7ff;
}

/* Animación temporal de corona y estrellas al entrar en 301 */
.banner-ganador-301 {
  position: absolute;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  pointer-events: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: linear-gradient(135deg, #fff5b8 0%, #ffd269 55%, #f9a8d4 100%);
  border: 2px solid #eab308;
  color: #3b1c54;
  font-size: 1.05rem;
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 6px 18px rgba(234, 179, 8, 0.45), 0 0 14px rgba(255, 255, 255, 0.9);
  animation: coronaAparicionSalida 3.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.estrella-flotante {
  position: absolute;
  z-index: 20;
  pointer-events: none;
  font-size: 1.15rem;
  color: #facc15;
  text-shadow: 0 0 8px #ffffff, 0 0 14px #f472b6;
  animation: estrellaPopDesvanecer 3.4s ease-out forwards;
}

.estrella-izq {
  top: -12px;
  left: 6%;
  --rot: -20deg;
}

.estrella-der {
  top: -12px;
  right: 6%;
  --rot: 20deg;
}

.estrella-baja-izq {
  top: 24%;
  left: -10px;
  --rot: -15deg;
}

.estrella-baja-der {
  top: 24%;
  right: -10px;
  --rot: 15deg;
}

@keyframes coronaAparicionSalida {
  0% {
    opacity: 0;
    transform: translate(-50%, -14px) scale(0.5);
  }
  15% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1.12);
  }
  25% {
    transform: translate(-50%, -2px) scale(1);
  }
  75% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -10px) scale(0.85);
  }
}

@keyframes estrellaPopDesvanecer {
  0% {
    opacity: 0;
    transform: scale(0.3) rotate(0deg);
  }
  18% {
    opacity: 1;
    transform: scale(1.25) rotate(var(--rot));
  }
  50% {
    opacity: 1;
    transform: scale(0.95) rotate(calc(var(--rot) * -1));
  }
  75% {
    opacity: 1;
    transform: scale(1.15) rotate(var(--rot));
  }
  100% {
    opacity: 0;
    transform: scale(0.4) rotate(45deg);
  }
}

@media (max-width: 720px) {
  .contenedor {
    flex-direction: column;
  }

  .menu-lateral {
    width: 100%;
    border-right: none;
    border-bottom: 2px solid rgba(182, 146, 204, 0.45);
  }

  .menu-lateral nav {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
