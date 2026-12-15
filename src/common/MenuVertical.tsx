import { NavLink } from "react-router-dom";
import Icon from "./Icon";
import "../css/Menu.css";
import "../css/colores.css";

// Clase que comparten todos los links del menú
const claseLink = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 px-3 py-2 rounded-lg menu-item hover-menu-lateral hover:text-white ${
    isActive ? "menu-item-activo" : ""
  }`;
// Props que recibe desde App:
//   abierto, setAbierto -> menú lateral (en celular)
//   esAdmin             -> true si es Encargado
const MenuVertical = (props: any) => {
  // Al tocar un link se cierra el menú (importa en celular)
  const cerrarMenu = () => props.setAbierto(false);

  return (
<aside
  className={`overflow-y-auto fixed top-0 bottom-0 left-0 w-64 menu-vertical color-menu-lateral p-4 z-40 transition-transform duration-200 ${
    props.abierto ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
  }`}
>
      {/* Listas de opciones navegacion */}
      <nav className="flex flex-col gap-1">
        <div>
          {/* Sección: Inicio */}
          <span className="text-xs menu-seccion font-medium px-3 mb-2">
            Inicio
          </span>
          <ul className="flex flex-col gap-1">
            <li>
              <NavLink to="/" onClick={cerrarMenu} className={claseLink}>
                <Icon name="chart-pie" className="w-4 h-4" />
                Panel de control
              </NavLink>
            </li>
          </ul>
        </div>

        <div>
          {/* Sección: Ventas */}
          <span className="text-xs menu-seccion font-medium px-3 mb-2">
            Ventas
          </span>
          <ul className="flex flex-col gap-1">
            <li>
              <NavLink to="/vender" onClick={cerrarMenu} className={claseLink}>
                <Icon name="carrito" className="w-4 h-4" />
                Vender
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/registro-ventas"
                onClick={cerrarMenu}
                className={claseLink}
              >
                <Icon name="recibo" className="w-4 h-4" />
                Registro de ventas
              </NavLink>
            </li>
          </ul>
        </div>

        <div>
          {/* Sección: Inventario */}
          <span className="text-xs menu-seccion font-medium px-3 mb-2">
            Inventario
          </span>
          <ul className="flex flex-col gap-1">
            {props.esAdmin ? (
            <li>
              <NavLink to="/productos" onClick={cerrarMenu} className={claseLink}>
                <Icon name="producto" className="w-4 h-4" />
                Productos
              </NavLink>
            </li>) : (
            <li>
              <NavLink to="/ingreso-stock" onClick={cerrarMenu} className={claseLink}>
                <Icon name="producto2" className="w-4 h-4" />
                Ingresar stock
              </NavLink>
            </li>
            )}
          </ul>
        </div>

        {/* Sección: Administración (solo el Encargado la ve) */}
        {props.esAdmin && (
          <div>
            <span className="text-xs menu-seccion font-medium px-3 mb-2">
              Administración
            </span>
            <ul className="flex flex-col gap-1">
              <li>
                <NavLink to="/usuarios" onClick={cerrarMenu} className={claseLink}>
                  <Icon name="usuarios" className="w-4 h-4" />
                  Usuarios
                </NavLink>
              </li>
              <li>
                <NavLink to="/reportes" onClick={cerrarMenu} className={claseLink}>
                  <Icon name="reportes" className="w-4 h-4" />
                  Reportes
                </NavLink>
              </li>
            </ul>
          </div>
        )}
      </nav>
    </aside>
  );
};

export default MenuVertical;