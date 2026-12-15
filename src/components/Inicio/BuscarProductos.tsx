import React, { useState } from "react";
import Icon from "../../common/Icon";
import { API_URL } from "../../config";
import { formatearPeso } from "../../utils/formatear";

type Producto = {
  id: number;
  codigo: string;
  nombre: string;
  precioVenta: number | string;
  stock: number;
  stockMinimo: number;
};

const BuscadorProductos = () => {
  const [sugerencias, setSugerencias] = useState<Producto[]>([]);
  const [abierto, setAbierto] = useState(false);

  const buscar = async (texto: string) => {
    if (texto.trim().length < 2) return setSugerencias([]);

    try {
      const params = new URLSearchParams({
        busqueda: texto.trim(),
        limite: "5",
      });
      const respuesta = await fetch(`${API_URL}/productos?${params}`);
      const { datos } = await respuesta.json();
      setSugerencias(datos);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex-2 relative">
      <Icon
        name="buscar"
        className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
      />
      <input
        type="text"
        placeholder="Buscar producto o código..."
        className="w-full h-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 bg-white text-sm"
        onChange={(e) => buscar(e.target.value)}
        onFocus={() => setAbierto(true)}
        onBlur={() => setAbierto(false)}
      />

      {abierto && sugerencias.length > 0 && (
        <ul className="absolute top-full left-0 right-0 z-10 mt-1 bg-white border border-gray-300 rounded-lg shadow-md">
          {sugerencias.map((p) => (
            <li
              key={p.id}
              className="px-3 py-2 text-sm flex justify-between gap-2 border-b border-gray-100 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="truncate">{p.nombre}</p>
                <p className="text-xs text-gray-400">Cod: {p.codigo}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-medium">
                  ${formatearPeso(Number(p.precioVenta))}
                </p>
                <p
                  className={`text-xs ${p.stock <= p.stockMinimo ? "text-red-600" : "text-gray-500"}`}
                >
                  Stock: {p.stock}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default BuscadorProductos;
