import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { API_URL } from "../../config";

const COLORES = ["#C49B29", "#333029", "#917A3C", "#F8B602", "#D6D3CB"];
const MAX_CATEGORIAS = 4; // las demás se agrupan en "Resto"
const NOMBRE_OTROS = "Otros";

type Categoria = { nombre: string; total: number };
type Porcion = Categoria & { porcentaje: number; color: string };

const formatearPesos = (valor: number) => `$${valor.toLocaleString("es-AR")}`;

// Toma las 4 categorías que más vendieron, junta el resto en "Otros"
// y le agrega a cada una su porcentaje y su color.
const prepararPorciones = (categorias: Categoria[]): Porcion[] => {
  const esOtros = (c: Categoria) =>
    c.nombre.trim().toLowerCase() === NOMBRE_OTROS.toLowerCase();

  const normales = categorias.filter((c) => !esOtros(c));
  const principales = normales.slice(0, MAX_CATEGORIAS);

  // Lo que quedó fuera del top + la categoría "Otros" real
  const aAgrupar = [...normales.slice(MAX_CATEGORIAS), ...categorias.filter(esOtros)];
  const totalOtros = aAgrupar.reduce((suma, c) => suma + c.total, 0);

  if (totalOtros > 0) {
    principales.push({ nombre: NOMBRE_OTROS, total: totalOtros });
  }

  const totalGeneral = principales.reduce((suma, c) => suma + c.total, 0);

  return principales.map((c, i) => ({
    ...c,
    porcentaje: Math.round((c.total / totalGeneral) * 100),
    color: COLORES[i],
  }));
};

const GraficoCategorias = () => {
  const [porciones, setPorciones] = useState<Porcion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/dashboard/ventas-categorias`)
      .then((res) => {
        if (!res.ok) throw new Error(`El servidor respondió ${res.status}`);
        return res.json();
      })
      .then((json) => setPorciones(prepararPorciones(json)))
      .catch((err) => {
        console.error("Error en GraficoCategorias:", err);
        setError(true);
      })
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <p className="text-xs text-gray-400">Cargando...</p>;
  if (error)
    return <p className="text-xs text-red-600">No se pudo cargar el gráfico</p>;

  return (
    <>
      <h2 className="text-xs text-gray-500 font-medium mb-3">
        Ventas por categoría (7 días)
      </h2>

      {porciones.length === 0 ? (
        <p className="text-xs text-gray-400">
          Sin ventas en los últimos 7 días
        </p>
      ) : (
        // En celular: torta arriba y leyenda abajo. Desde "sm": lado a lado.
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-36 h-36 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={porciones}
                  dataKey="total"
                  nameKey="nombre"
                  outerRadius="100%"
                  stroke="none"
                >
                  {porciones.map((p) => (
                    <Cell key={p.nombre} fill={p.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: any) => formatearPesos(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="w-full space-y-1.5">
            {porciones.map((p) => (
              <li
                key={p.nombre}
                className="flex items-center gap-2 text-xs text-gray-600"
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: p.color }}
                />
                <span className="flex-1 truncate">{p.nombre}</span>
                <span className="font-medium">{p.porcentaje}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};

export default GraficoCategorias;
