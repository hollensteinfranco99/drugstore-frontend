import toast from "react-hot-toast";
import { API_URL } from "../../config";
import { validarPassword } from "../../utils/validarPassword";
import CampoPassword from "./CampoPassword";
import { useState, useEffect, type ReactElement } from "react";

type Perfil = {
  nombre: string;
  email: string;
  dni: string;
  telefono: string;
  domicilio: string;
  cargo: string;
  fechaIngreso: string;
  nivelAcceso: string;
};

// "Franco Hollenstein" -> "FH"
const obtenerIniciales = (nombre: string) => {
  const palabras = nombre.trim().split(" ");
  const primera = palabras[0]?.[0] ?? "";
  const segunda = palabras[1]?.[0] ?? "";
  return (primera + segunda).toUpperCase();
};

// "2022-03-15T00:00:00.000Z" -> "15/03/2022"
// timeZone "UTC" evita que la fecha se corra un día por la hora local
const formatearFecha = (fechaIso: string) =>
  new Date(fechaIso).toLocaleDateString("es-AR", { timeZone: "UTC" });

// Borra el token y vuelve a la raíz: sin token, la app muestra el login
const cerrarSesion = () => {
  localStorage.removeItem("sesion");
  window.location.href = "/";
};

// Un dato de solo lectura: etiqueta arriba y valor abajo
const Dato = ({ etiqueta, valor }: { etiqueta: string; valor: string }) => (
  <div>
    <span className="text-xs text-gray-600 font-medium">{etiqueta}</span>
    <p className="text-sm text-gray-800 font-semibold">{valor}</p>
  </div>
);

const claseInput =
  "w-full rounded-lg border border-gray-400 p-2 text-sm text-gray-800";

  
const MiPerfil = () => {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);

  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [passwordRepetida, setPasswordRepetida] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [guardando, setGuardando] = useState(false);


  useEffect(() => {
  const aviso = sessionStorage.getItem("avisoPendiente");
  if (aviso) {
    toast.success(aviso);
    sessionStorage.removeItem("avisoPendiente");
  }
}, []);
  // Al abrir la pantalla se piden al backend los datos de quien tiene la sesión
  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        
        const respuesta = await fetch(`${API_URL}/perfil`);
        if (!respuesta.ok) throw new Error();
        setPerfil(await respuesta.json());
      } catch {
        setErrorCarga(true);
      } finally {
        setCargando(false);
      }
    };
    cargarPerfil();
  }, []);


const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // 1. Validar
  const nuevos: Record<string, string> = {};
  if (!passwordActual) {
    nuevos.passwordActual = "Ingresá tu contraseña actual.";
  }

  const errorPassword = validarPassword(passwordNueva);
  if (errorPassword) {
    nuevos.passwordNueva = errorPassword;
  } else if (passwordNueva === passwordActual) {
    nuevos.passwordNueva = "Debe ser distinta a la actual.";
  }

  if (passwordRepetida !== passwordNueva) {
    nuevos.passwordRepetida = "Las contraseñas no coinciden.";
  }

  setErrores(nuevos);
  if (Object.keys(nuevos).length > 0) return;

  // 2. Mandar al backend: él comprueba la actual y guarda la nueva
  setGuardando(true);
  try {
    const respuesta = await fetch(`${API_URL}/perfil/password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passwordActual, passwordNueva }),
    });
    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      // Por ejemplo: "La contraseña actual es incorrecta."
      setErrores({ passwordActual: resultado.mensaje });
      return;
    }

    // 3. Listo: se cierra la sesión para ingresar con la nueva.
    // cerrarSesion recarga la página y un toast se perdería, así que
    // el mensaje se guarda y App.tsx lo muestra al volver a cargar.
    sessionStorage.setItem(
      "avisoPendiente",
      "Contraseña actualizada. Ingresá de nuevo con la nueva.",
    );
    cerrarSesion();
  } catch {
    setErrores({ passwordActual: "No se pudo conectar con el servidor." });
  } finally {
    setGuardando(false);
  }
};

  if (cargando) {
    return <p className="text-sm text-gray-500">Cargando perfil...</p>;
  }

  if (errorCarga || !perfil) {
    return <p className="text-sm text-red-600">No se pudo cargar el perfil.</p>;
  }

  return (
    <section className="mx-auto w-full max-w-2xl">
      {/* Título */}
      <article aria-label="titulo">
        <span className="text-sm text-gray-600 font-semibold">Cuenta</span>
        <h1 className="text-lg text-gray-800 font-bold">Mi perfil</h1>
      </article>

      {/* Cabecera: avatar, nombre y rol */}
      <article
        aria-label="cabecera"
        className="flex items-center gap-4 bg-gray-50 border border-gray-400 rounded-lg p-4 my-4"
      >
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-800 font-semibold">
          {obtenerIniciales(perfil.nombre)}
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-800">
            {perfil.nombre}
          </h2>
          <span className="text-xs text-gray-600">{perfil.email}</span>
        </div>
        <span className="rounded-md bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1">
          {perfil.nivelAcceso}
        </span>
      </article>

      {/* Datos personales (solo lectura) */}
      <article
        aria-label="datos personales"
        className="bg-gray-50 border border-gray-400 rounded-lg p-4 my-4"
      >
        <h2 className="text-sm font-bold text-gray-800">Datos personales</h2>
        <div className="grid grid-cols-1 gap-4 mt-3 sm:grid-cols-2">
          <Dato etiqueta="Nombre completo" valor={perfil.nombre} />
          <Dato etiqueta="Usuario (email)" valor={perfil.email} />
          <Dato etiqueta="DNI" valor={perfil.dni} />
          <Dato etiqueta="Teléfono" valor={perfil.telefono} />
          <Dato etiqueta="Domicilio" valor={perfil.domicilio} />
          <Dato etiqueta="Cargo" valor={perfil.cargo} />
          <Dato
            etiqueta="Fecha de ingreso"
            valor={formatearFecha(perfil.fechaIngreso)}
          />
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Estos datos los modifica un administrador desde el panel de usuarios.
        </p>
      </article>

      {/* Cambiar contraseña */}
      <form
        onSubmit={handleSubmit}
        noValidate
        aria-label="cambiar contraseña"
        className="bg-gray-50 border border-gray-400 rounded-lg p-4 my-4"
      >
        <h2 className="text-sm font-bold text-gray-800">Cambiar contraseña</h2>

        <div className="flex flex-col gap-4 mt-3">
  <CampoPassword
    id="passwordActual"
    etiqueta="Contraseña actual"
    valor={passwordActual}
    onChange={setPasswordActual}
    autoComplete="current-password"
    error={errores.passwordActual}
  />
  <CampoPassword
    id="passwordNueva"
    etiqueta="Contraseña nueva"
    valor={passwordNueva}
    onChange={setPasswordNueva}
    autoComplete="new-password"
    error={errores.passwordNueva}
  />
  <CampoPassword
    id="passwordRepetida"
    etiqueta="Repetir contraseña nueva"
    valor={passwordRepetida}
    onChange={setPasswordRepetida}
    autoComplete="new-password"
    error={errores.passwordRepetida}
  />
</div>

        <div className="mt-4 border-t border-gray-400 pt-3 flex justify-end">
          <button
            type="submit"
            disabled={guardando}
            className="bg-black text-white rounded-lg px-3 py-2 text-sm hover:opacity-90 transition-all disabled:opacity-60"
          >
            {guardando ? "Guardando..." : "Guardar contraseña"}
          </button>
        </div>
      </form>
    </section>
  );
};

export default MiPerfil;