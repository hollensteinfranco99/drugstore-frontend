import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  LabelList,
} from "recharts";

type Props = {
  productos: { nombre: string; costo: number; ganancia: number }[];
};

const COLOR_COSTO = "#d1d5db";
const COLOR_GANANCIA = "#4ade80";

const formatearPrecio = (valor: number) =>
  valor.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });

const GraficoRentabilidad = ({ productos }: Props) => {
  if (productos.length === 0) return null;

  // Solo lo que el gráfico necesita
  const datos = productos.map((p) => ({
    nombre: p.nombre,
    costo: p.costo,
    ganancia: p.ganancia,
  }));

  return (
    <article className="bg-gray-50 rounded-lg p-4 mt-5">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xs text-gray-500 font-medium">
          Lo vendido: costo y ganancia
        </h2>

        {/* Leyenda manual: más fácil de controlar al imprimir */}
        <div className="flex gap-3 text-[11px] text-gray-500">
          <span className="flex items-center gap-1">
            <span
              className="inline-block w-2 h-2 rounded-sm"
              style={{
                background: COLOR_COSTO,
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            />
            Costo
          </span>
          <span className="flex items-center gap-1">
            <span
              className="inline-block w-2 h-2 rounded-sm"
              style={{
                background: COLOR_GANANCIA,
                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            />
            Ganancia
          </span>
        </div>
      </div>

      {/* Altura según cantidad de productos */}
      <ResponsiveContainer width="100%" height={datos.length * 36 + 10}>
        <BarChart
          data={datos}
          layout="vertical"
          margin={{ top: 0, right: 80, bottom: 0, left: 0 }}
        >
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="nombre"
            width={110}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#6b7280" }}
          />

          <Bar
            dataKey="costo"
            stackId="venta"
            fill={COLOR_COSTO}
            barSize={18}
            isAnimationActive={false}
          />
          <Bar
            dataKey="ganancia"
            stackId="venta"
            fill={COLOR_GANANCIA}
            barSize={18}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="ganancia"
              position="right"
              style={{ fontSize: 11, fill: "#6b7280" }}
              formatter={((value: number) => formatearPrecio(value)) as any}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </article>
  );
};

export default GraficoRentabilidad;
