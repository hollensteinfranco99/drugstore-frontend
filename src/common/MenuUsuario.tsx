import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

type MenuUsuarioProps = {
  nombre: string;
  rol: string;
  imagenUrl?: string;
  onCerrarSesion: () => void;
};

// "Franco Gomez" -> "FG" | "Franco" -> "F"
const obtenerIniciales = (nombre: string) => {
  const partes = nombre.trim().split(" ").filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0][0].toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
};

const itemClase =
  "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left hover:bg-gray-100 transition-colors";

const MenuUsuario = ({
  nombre,
  rol,
  imagenUrl,
  onCerrarSesion,
}: MenuUsuarioProps) => {
  const [abierto, setAbierto] = useState(false);
  const contenedorRef = useRef<HTMLDivElement>(null);

  // Cierra el menú al hacer clic afuera o al apretar Escape.
  // Solo escucha mientras el menú está abierto.
  useEffect(() => {
    if (!abierto) return;

    const alHacerClic = (e: MouseEvent) => {
      if (
        contenedorRef.current &&
        !contenedorRef.current.contains(e.target as Node)
      ) {
        setAbierto(false);
      }
    };
    const alApretarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAbierto(false);
    };

    document.addEventListener("mousedown", alHacerClic);
    document.addEventListener("keydown", alApretarTecla);

    return () => {
      document.removeEventListener("mousedown", alHacerClic);
      document.removeEventListener("keydown", alApretarTecla);
    };
  }, [abierto]);

  return (
    <div ref={contenedorRef} className="relative">
      {/* Botón que abre el menú */}
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        className="flex items-center gap-2 rounded-lg px-2 py-1.5 usuario-menu transition-colors"
      >
        <span className="w-8 h-8 rounded-full overflow-hidden shrink-0 color-usuario text-xs font-semibold flex items-center justify-center">
          {imagenUrl ? (
            <img
              src={imagenUrl}
              alt={`Foto de perfil de ${nombre}`}
              className="w-full h-full object-cover"
            />
          ) : (
            obtenerIniciales(nombre)
          )}
        </span>

        {/* En celular solo se ve el círculo */}
        <span className="hidden sm:block text-left leading-tight mr-3">
          <span className="block text-sm font-bold">{nombre}</span>
          <span className="block text-xs font-semibold color-carbon">{rol}</span>
        </span>

        <svg
          className={`hidden sm:block w-4 h-4 color-carbon transition-transform ${
            abierto ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* Menú desplegable */}
      {abierto && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-md p-1.5 z-40"
        >
          {/* En celular no se ve el nombre en el botón, así que va acá */}
          <div className="px-3 py-2 sm:hidden border-b border-gray-100 mb-1">
            <p className="text-sm font-medium">{nombre}</p>
            <p className="text-xs text-gray-500">{rol}</p>
          </div>

          <Link
            to="/mi-perfil"
            role="menuitem"
            onClick={() => setAbierto(false)}
            className={itemClase}
          >
            <svg
              className="w-4 h-4 text-gray-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
            Mi perfil
          </Link>

          <div className="h-px bg-gray-100 my-1" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setAbierto(false);
              onCerrarSesion();
            }}
            className={`${itemClase} text-red-600 hover:bg-red-50`}
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="m16 17 5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
};

export default MenuUsuario;