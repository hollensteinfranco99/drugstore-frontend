import React from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import MenuUsuario from "./MenuUsuario";
import "../css/Menu.css";
import "../css/colores.css";

// Props que recibe desde App:
//   abierto, setAbierto  -> menú lateral
//   sesion               -> usuario logueado (o null)
//   cerrarSesion         -> función para salir
const TopBar = (props: any) => {
  const sesion = props.sesion;
  // Encargado -> panel de control | Vendedor -> pantalla de ventas
const inicio = props.esAdmin ? "/" : "/vender";

  return (
    <header className="topbar h-14 color-top-bar items-center gap-2 px-4 z-50 ">
      <section
        className="flex items-center gap-1"
        aria-label="opciones-izquierda"
      >
        <button
          onClick={() => props.setAbierto(!props.abierto)}
          className="lg:hidden p-2 rounded-lg usuario-menu"
        >
          <Icon
            name={props.abierto ? "cerrar" : "menu"}
            className="w-6 h-6 shrink-0"
          />
        </button>

        {/* Link en vez de <a>: navega sin recargar toda la página */}
          <Link to={inicio} aria-label="Ir al inicio" className="flex gap-1 items-center">
  <img
    src="/images/aleman-market-logo.svg"
    alt="Aleman Market"
    className="h-9 w-auto"
  />
</Link>
      </section>

      <section
        className="ms-auto flex gap-1 items-center"
        aria-label="opciones-derecha"
      >
        <article aria-label="usuario">
          {sesion && (
            <MenuUsuario
              nombre={sesion.nombre ?? ""}
              rol={sesion.cargo ?? ""}
              onCerrarSesion={props.cerrarSesion}
            />
          )}
        </article>
      </section>
    </header>
  );
};

export default TopBar;
