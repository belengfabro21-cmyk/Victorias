* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body {
  font-family: "Trebuchet MS", "Segoe UI", system-ui, -apple-system, sans-serif;
  background-color: #e8dcf8;
  background-image:
    linear-gradient(
      145deg,
      rgba(250, 220, 232, 0.52),
      rgba(232, 220, 248, 0.55),
      rgba(216, 243, 231, 0.52)
    ),
    url("./721be0821e88ff5c25c7e2b447aa8a88.jpg");
  background-size: cover;
  background-position: center;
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
  background: linear-gradient(
    180deg,
    rgba(250, 220, 232, 0.92) 0%,
    rgba(232, 220, 248, 0.92) 55%,
    rgba(216, 243, 231, 0.92) 100%
  );
  backdrop-filter: blur(8px);
  padding: 22px 18px;
  border-right: 2px solid rgba(196, 156, 224, 0.65);
  flex-shrink: 0;
  box-shadow: 6px 0 24px rgba(110, 74, 140, 0.16);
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
  background: rgba(252, 245, 230, 0.82);
  color: #422754;
  border: 1.5px solid rgba(214, 162, 196, 0.7);
  text-align: left;
  padding: 11px 14px;
  border-radius: 16px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.item-menu:hover {
  background: rgba(250, 220, 232, 0.96);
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
  background: linear-gradient(
    145deg,
    rgba(252, 245, 230, 0.92),
    rgba(250, 220, 232, 0.9),
    rgba(232, 220, 248, 0.9)
  );
  backdrop-filter: blur(8px);
  border: 2px solid rgba(196, 156, 224, 0.65);
  border-radius: 26px;
  padding: 30px;
  max-width: 540px;
  text-align: center;
  box-shadow:
    0 16px 36px rgba(102, 68, 130, 0.2),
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
  font-size: 1.15rem;
  font-weight: 800;
  color: #d946ef;
  text-shadow: 0 0 8px #ffffff, 0 0 14px #f9a8d4, 0 0 20px #a7f3d0;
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

@media (max-width: 720px) {
  .contenedor {
    flex-direction: column;
  }

  .menu-lateral {
    width: 100%;
    border-right: none;
    border-bottom: 2px solid rgba(196, 156, 224, 0.65);
  }

  .menu-lateral nav {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
