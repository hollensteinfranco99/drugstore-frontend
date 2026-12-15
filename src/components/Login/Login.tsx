import React, { useState } from "react";
import { API_URL } from "../../config";
import { validarPassword } from "../../utils/validarPassword";
import CampoPassword from "../MiPerfil/CampoPassword";
import "../../css/colores.css";

type LoginProps = {
  // App.tsx le pasa esta función. Login la llama cuando el login salió bien.
  onLogin: (sesion: any) => void;
};

// Las tres pantallas que se muestran dentro de la misma tarjeta
type Vista = "login" | "pedir" | "restablecer";

const inputClase =
  "w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-gray-400";

const botonClase =
  "w-full color-top-bar text-white rounded-lg py-2 mt-3 text-sm font-medium disabled:bg-gray-300 disabled:cursor-not-allowed";

const linkClase =
  "text-xs text-gray-500 hover:text-gray-800 underline cursor-pointer";

const Login = ({ onLogin }: LoginProps) => {
  const [vista, setVista] = useState<Vista>("login");
  const [verContrasena, setVerContrasena] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(false);

  // Datos de la recuperación
  const [emailRecuperacion, setEmailRecuperacion] = useState("");
  const [codigo, setCodigo] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [passwordRepetida, setPasswordRepetida] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});

  // Cambia de pantalla y limpia los mensajes
  const irA = (nueva: Vista) => {
    setVista(nueva);
    setError("");
    setAviso("");
    setErrores({});
  };

  // ------------------------------------------------------------------ //
  // 1. LOGIN
  // ------------------------------------------------------------------ //
  const manejarLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // evita que el formulario recargue la página

    // Los valores se leen directo del formulario, no de useState.
    // Así funciona aunque Chrome haya autocompletado los campos
    // y todavía no haya avisado a React.
    const formulario = new FormData(e.currentTarget);
    const email = String(formulario.get("email") ?? "").trim();
    const password = String(formulario.get("password") ?? "");

    if (!email || !password) {
      setAviso("");
      setError("Completá email y contraseña.");
      return;
    }

    setCargando(true);
    try {
      const respuesta = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const datos = await respuesta.json();

      // Si salió mal, mostramos el mensaje que mandó el backend
      if (!respuesta.ok) {
        setAviso("");
        setError(datos.mensaje);
        return;
      }

      setError("");
      onLogin(datos); // datos = { token, id, nombre, email, cargo }
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  // ------------------------------------------------------------------ //
  // 2. PEDIR EL CÓDIGO (llega por mail)
  // ------------------------------------------------------------------ //
  const manejarPedirCodigo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formulario = new FormData(e.currentTarget);
    const email = String(formulario.get("email") ?? "").trim();

    if (!email) {
      setError("Ingresá tu email.");
      return;
    }

    setCargando(true);
    try {
      const respuesta = await fetch(`${API_URL}/recuperar/solicitar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.mensaje);
        return;
      }

      // Se pasa a la pantalla siguiente (siempre, exista o no el email)
      setEmailRecuperacion(email);
      setCodigo("");
      setPasswordNueva("");
      setPasswordRepetida("");
      setVista("restablecer");
      setError("");
      setErrores({});
      setAviso("Si el email está registrado, te enviamos un código.");
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  // ------------------------------------------------------------------ //
  // 3. CÓDIGO + CONTRASEÑA NUEVA
  // ------------------------------------------------------------------ //
  const manejarRestablecer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validar
    const nuevos: Record<string, string> = {};
    if (!/^\d{6}$/.test(codigo)) {
      nuevos.codigo = "El código tiene 6 números.";
    }
    const errorPassword = validarPassword(passwordNueva);
    if (errorPassword) {
      nuevos.passwordNueva = errorPassword;
    }
    if (passwordRepetida !== passwordNueva) {
      nuevos.passwordRepetida = "Las contraseñas no coinciden.";
    }
    setErrores(nuevos);
    setError("");
    if (Object.keys(nuevos).length > 0) return;

    // Mandar al backend
    setCargando(true);
    try {
      const respuesta = await fetch(`${API_URL}/recuperar/restablecer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailRecuperacion,
          codigo,
          passwordNueva,
        }),
      });
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setAviso("");
        setError(datos.mensaje);
        return;
      }

      // Listo: vuelve al login con un aviso
      setCodigo("");
      setPasswordNueva("");
      setPasswordRepetida("");
      setVista("login");
      setError("");
      setErrores({});
      setAviso("Contraseña actualizada. Ingresá con la nueva.");
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  // Mensajes de abajo (el min-h evita que la tarjeta salte)
  const mensajes = (
    <div className="mt-2 min-h-[1rem]">
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
      {!error && aviso && (
        <p role="status" className="text-xs text-green-700">
          {aviso}
        </p>
      )}
    </div>
  );

  return (
    <div className="color-menu-lateral min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-md w-full max-w-sm p-6">
        {/* Logo */}
                <div className="flex gap-1 items-center mb-4 pb-5">
          <img
            src="/images/aleman-market-logo.svg"
            alt="Aleman Market"
            className="h-9 w-auto"
          />
        </div>

        {/* ============ PANTALLA 1: LOGIN ============ */}
        {vista === "login" && (
          <>
            <h1 className="text-lg font-medium text-center">Iniciar sesión</h1>
            <p className="text-sm text-gray-500 text-center mt-1 mb-5">
              Ingresá con tu email para continuar.
            </p>

            <form onSubmit={manejarLogin}>
              <label htmlFor="email" className="text-sm text-gray-600">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoFocus
                autoComplete="username"
                className={`${inputClase} mt-1 mb-3`}
              />

              <label htmlFor="contrasena" className="text-sm text-gray-600">
                Contraseña
              </label>
              <div className="relative mt-1">
                <input
                  id="contrasena"
                  name="password"
                  type={verContrasena ? "text" : "password"}
                  autoComplete="current-password"
                  className={`${inputClase} pr-20`}
                />
                <button
                  type="button"
                  onClick={() => setVerContrasena(!verContrasena)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-800 px-2 py-1"
                >
                  {verContrasena ? "Ocultar" : "Mostrar"}
                </button>
              </div>

              {mensajes}

              <button type="submit" disabled={cargando} className={botonClase}>
                {cargando ? "Ingresando..." : "Ingresar"}
              </button>
            </form>

            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => irA("pedir")}
                className={linkClase}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
          </>
        )}

        {/* ============ PANTALLA 2: PEDIR CÓDIGO ============ */}
        {vista === "pedir" && (
          <>
            <h1 className="text-lg font-bold text-center">
              Recuperar contraseña
            </h1>
            <p className="text-sm text-gray-500 text-center mt-1 mb-5">
              Ingresá tu email y te enviamos un código de 6 números.
            </p>

            <form onSubmit={manejarPedirCodigo}>
              <label htmlFor="email-recuperar" className="text-sm text-gray-600">
                Email
              </label>
              <input
                id="email-recuperar"
                name="email"
                type="email"
                autoFocus
                autoComplete="username"
                className={`${inputClase} mt-1`}
              />

              {mensajes}

              <button type="submit" disabled={cargando} className={botonClase}>
                {cargando ? "Enviando..." : "Enviar código"}
              </button>
            </form>

            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => irA("login")}
                className={linkClase}
              >
                Volver a iniciar sesión
              </button>
            </div>
          </>
        )}

        {/* ============ PANTALLA 3: CÓDIGO + CONTRASEÑA NUEVA ============ */}
        {vista === "restablecer" && (
          <>
            <h1 className="text-lg font-bold text-center">Nueva contraseña</h1>
            <p className="text-sm text-gray-500 text-center mt-1 mb-5">
              Ingresá el código que te llegó a {emailRecuperacion}. Si no lo
              ves, revisá la carpeta de spam.
            </p>

            <form onSubmit={manejarRestablecer} noValidate>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="codigo"
                    className="text-xs text-gray-700 font-medium"
                  >
                    Código
                  </label>
                  <input
                    id="codigo"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    autoFocus
                    value={codigo}
                    onChange={(e) =>
                      setCodigo(e.target.value.replace(/\D/g, ""))
                    }
                    className={`${inputClase} tracking-widest`}
                  />
                  {errores.codigo && (
                    <p className="text-xs text-red-600">{errores.codigo}</p>
                  )}
                </div>

                <CampoPassword
                  id="passwordNuevaRecuperar"
                  etiqueta="Contraseña nueva"
                  valor={passwordNueva}
                  onChange={setPasswordNueva}
                  autoComplete="new-password"
                  error={errores.passwordNueva}
                />
                <CampoPassword
                  id="passwordRepetidaRecuperar"
                  etiqueta="Repetir contraseña nueva"
                  valor={passwordRepetida}
                  onChange={setPasswordRepetida}
                  autoComplete="new-password"
                  error={errores.passwordRepetida}
                />
              </div>

              {mensajes}

              <button type="submit" disabled={cargando} className={botonClase}>
                {cargando ? "Guardando..." : "Guardar contraseña"}
              </button>
            </form>

            <div className="flex justify-between mt-4">
              <button
                type="button"
                onClick={() => irA("pedir")}
                className={linkClase}
              >
                Pedir otro código
              </button>
              <button
                type="button"
                onClick={() => irA("login")}
                className={linkClase}
              >
                Volver al login
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Login;