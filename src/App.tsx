import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PanelTareasAdmin from "./components/Inicio/PanelTareasAdmin.tsx";
import MenuVertical from "./common/MenuVertical.tsx";
import TopBar from "./common/TopBar.tsx";
import { useState, type ReactElement } from "react";
import Vender from "./components/Ventas/Vender.tsx";
import RegistroVentas from "./components/Ventas/RegistroVentas.tsx";
import DetalleVenta from "./components/Ventas/DetalleVenta.tsx";
import Reportes from "./components/Reportes/Reportes.tsx";
import ProductoConsulta from "./components/Productos/ProductosConsulta.tsx";
import NuevoProducto from "./components/Productos/NuevoProducto.tsx";
import VerProductoBM from "./components/Productos/VerProductoBM.tsx";
import IngresoStock from "./components/Productos/IngresoStock.tsx";
import UsuarioConsulta from "./components/Usuarios/UsuarioConsulta.tsx";
import UsuarioABM from "./components/Usuarios/UsuarioABM.tsx";
import ReporteRentabilidad from "./components/Reportes/reports/rentabilidad/ReporteRentabilidad.tsx";
import MapaCalor from "./components/Reportes/reports/mapaCalor/MapaCalor.tsx";
import Login from "./components/Login/Login.tsx";
import MiPerfil from "./components/MiPerfil/MiPerfil.tsx";
import { configurarFetch } from "./utils/configurarFetch";
import toast, { Toaster } from "react-hot-toast";

// Hace que todos los fetch a la API lleven el token solos.
// Va acá afuera para que se ejecute antes de que las pantallas pidan datos.
configurarFetch();

const CLAVE_SESION = "sesion";

// Se ejecuta una sola vez, al abrir o recargar la página.
// Devuelve la sesión guardada, o null si no hay.
const leerSesion = () => {
  const guardada = localStorage.getItem(CLAVE_SESION);
  return guardada ? JSON.parse(guardada) : null;
};

function App() {
  const [abierto, setAbierto] = useState(false);
  const [sesion, setSesion] = useState(leerSesion);

  // true si el usuario logueado es administrador
  const esAdmin = sesion?.cargo === "Encargado";

  // Si es administrador muestra la pantalla; si no, lo manda a Vender
  const soloAdmin = (pantalla: ReactElement) =>
    esAdmin ? pantalla : <Navigate to="/vender" replace />;

  const iniciarSesion = (datos: any) => {
    // datos = { token, id, nombre, email, nivelAcceso }
    localStorage.setItem(CLAVE_SESION, JSON.stringify(datos));
    setSesion(datos);
    toast.success(
      datos?.nombre
        ? `Sesión iniciada. ¡Hola, ${datos.nombre}!`
        : "Sesión iniciada",
    );
  };

  const cerrarSesion = () => {
    localStorage.removeItem(CLAVE_SESION);
    window.location.href = "/";
  };

  // Avisos (toasts). Se define una vez y se usa en el login y en la app.
  const avisos = (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          borderRadius: "12px",
          background: "#2E2B26",
          color: "#fff",
          fontSize: "14px",
        },
        success: {
          iconTheme: { primary: "#F7B500", secondary: "#2E2B26" },
        },
      }}
    />
  );

  // Sin sesión: solo el login. No se dibuja la barra, el menú ni las rutas.
  if (!sesion) {
    return (
      <>
        {avisos}
        <Login onLogin={iniciarSesion} />
      </>
    );
  }

  return (
    <BrowserRouter>
      {avisos}
      <TopBar
        abierto={abierto}
        setAbierto={setAbierto}
        sesion={sesion}
        cerrarSesion={cerrarSesion}
        esAdmin={esAdmin}
      />
      {/* Overlay oscuro — solo aparece cuando el menú está abierto */}
      {abierto && (
        <div
          onClick={() => setAbierto(false)}
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
        />
      )}

      <div className="flex">
        <MenuVertical
          abierto={abierto}
          setAbierto={setAbierto}
          esAdmin={esAdmin}
          cerrarSesion={cerrarSesion}
        />
        <main className="min-w-0 flex-1 px-4 pt-20 bg-gray-100 lg:ml-64">
          <Routes>
            <Route path="/" element={soloAdmin(<PanelTareasAdmin />)} />
            <Route path="/vender" element={<Vender />} />
            <Route path="/registro-ventas" element={<RegistroVentas />} />
            <Route path="/detalle-venta/:id" element={<DetalleVenta />} />

            <Route path="/reportes" element={soloAdmin(<Reportes />)} />
            <Route
              path="/reportes/rentabilidad"
              element={soloAdmin(<ReporteRentabilidad />)}
            />
            <Route
              path="/reportes/mapaCalor"
              element={soloAdmin(<MapaCalor />)}
            />

            <Route path="/productos" element={<ProductoConsulta />} />
            <Route path="/nuevoproducto" element={<NuevoProducto />} />
            <Route path="/editarproducto/:id" element={<NuevoProducto />} />
            <Route path="/verproducto/:id" element={<VerProductoBM />} />
            <Route path="/ingreso-stock/:id" element={<IngresoStock />} />
            <Route path="/ingreso-stock" element={<IngresoStock />} />

            <Route path="/usuarios" element={soloAdmin(<UsuarioConsulta />)} />
            <Route path="/usuarioABM" element={soloAdmin(<UsuarioABM />)} />
            <Route path="/usuarioABM/:id" element={soloAdmin(<UsuarioABM />)} />
            <Route path="/mi-perfil" element={<MiPerfil />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
