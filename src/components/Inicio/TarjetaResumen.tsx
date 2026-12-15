import React, { useEffect, useState } from "react";
import { API_URL } from "../../config";
import { Link } from "react-router-dom";

type Resumen = {
  ventasHoy: number;
  variacion: number | null; // null = la semana pasada no hubo ventas
  stockBajoCantidad: number;
  stockBajoNombres: string[];
  valorInventario: number;
};

const formatearPesos = (valor: number) => `$${valor.toLocaleString("es-AR")}`;

// Arma el texto "Coca-Cola, Alfajor Jorgito y 4 más"
const textoStockBajo = (nombres: string[], cantidad: number) => {
  const restantes = cantidad - nombres.length;
  const lista = nombres.join(", ");
  return restantes > 0 ? `${lista} y ${restantes} más` : lista;
};

const TarjetasResumen = () => {
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/dashboard/resumen`)
      .then((res) => {
        if (!res.ok) throw new Error(`El servidor respondió ${res.status}`);
        return res.json();
      })
      .then((json) => setResumen(json))
      .catch((err) => {
        console.error("Error en TarjetasResumen:", err);
        setError(true);
      });
  }, []);

  if (error)
    return (
      <p className="text-xs text-red-600 mb-4">No se pudo cargar el resumen</p>
    );
  if (!resumen)
    return <p className="text-xs text-gray-400 mb-4">Cargando...</p>;

  const {
    ventasHoy,
    variacion,
    stockBajoCantidad,
    stockBajoNombres,
    valorInventario,
  } = resumen;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
      {/* 1. Ventas de hoy */}
      <article className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col items-start min-h-30">
        <h2 className="text-xs text-gray-500 font-medium">Ventas de hoy</h2>
        <p className="font-medium text-2xl mt-1">{formatearPesos(ventasHoy)}</p>
        {variacion !== null && (
          <p
            className={`font-medium text-xs mt-auto ${
              variacion >= 0 ? "text-green-700" : "text-red-600"
            }`}
          >
            {variacion >= 0 ? "+" : ""}
            {variacion}% vs semana pasada
          </p>
        )}
      </article>

      {/* 2. Stock bajo */}
      <article className="rounded-lg p-4 flex flex-col items-start tarjeta-alerta  min-h-30">
        <h2 className=" font-medium subtitulo text-xs">Stock bajo</h2>
        <p className="font-medium titulo mt-1 text-2xl ">
          {stockBajoCantidad}{" "}
          {stockBajoCantidad === 1 ? "producto" : "productos"}
        </p>
        <div className="mt-auto">
          {stockBajoCantidad > 0 && (
            <>
              <p className="text-xs subtitulo">
                {textoStockBajo(stockBajoNombres, stockBajoCantidad)}
              </p>
              <Link
                to="/productos"
                className="inline-block text-xs titulo font-medium mt-2 underline"
              >
                Ver todos →
              </Link>
            </>
          )}
        </div>
      </article>

      {/* 3. Valor del inventario */}
      <article className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col items-start min-h-30">
        <h2 className="text-xs text-gray-500 font-medium">
          Valor del inventario
        </h2>
        <p className="font-medium text-2xl mt-1">
          {formatearPesos(valorInventario)}
        </p>
        <p className="text-xs text-gray-500 mt-auto">A precio de costo</p>
      </article>
    </section>
  );
};

export default TarjetasResumen;
