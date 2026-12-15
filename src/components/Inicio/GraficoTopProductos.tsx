import React, { useEffect, useState } from "react";
import { API_URL } from "../../config";
import "../../css/colores.css"

type Producto = { productoId: number; nombre: string; ganancia: number };

const formatearPesos = (valor: number) => `$${valor.toLocaleString("es-AR")}`;

const GraficoTopProductos = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/dashboard/top-productos`)
      .then((res) => {
        if (!res.ok) throw new Error(`El servidor respondió ${res.status}`);
        return res.json();
      })
      .then((json) => setProductos(json))
      .catch((err) => {
        console.error("Error en GraficoTopProductos:", err);
        setError(true);
      })
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <p className="text-xs text-gray-400">Cargando...</p>;
  if (error) return <p className="text-xs text-red-600">No se pudo cargar el gráfico</p>;

  // El producto que más ganó es el 100% de la barra; los demás se miden contra él.
  const maximo = Math.max(...productos.map((p) => p.ganancia), 1);

  return (
    <>
      <h2 className="text-xs text-gray-500 font-medium mb-3">
        Top 5 productos más rentables (30 días)
      </h2>

      {productos.length === 0 ? (
        <p className="text-xs text-gray-400">Sin ventas en los últimos 30 días</p>
      ) : (
        <ul className="space-y-3">
          {productos.map((p) => (
            <li key={p.productoId}>
              {/* Nombre y monto arriba, barra abajo: se lee bien también en celular */}
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-600 truncate pr-2">{p.nombre}</span>
                <span className="font-medium shrink-0">{formatearPesos(p.ganancia)}</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full">
                <div
                  className="h-2 top-productos rounded-full"
                  style={{ width: `${(p.ganancia / maximo) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

export default GraficoTopProductos;