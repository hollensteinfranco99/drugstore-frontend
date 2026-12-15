import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, ResponsiveContainer, YAxis, Tooltip, LabelList } from "recharts";
import { API_URL } from "../../config";
import { formatearPeso } from "../../utils/formatear";

const NOMBRES_DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const GraficoVentas = () => {
  const [datosVentas, setDatosVentas] = useState<{ dia: string; ventas: number }[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/dashboard/ventas-semana`)
      .then((res) => res.json())
      .then((datos) => {
        // El backend manda { fecha: "2026-12-02", ventas: 9000 }
        // Lo convertimos a { dia: "Mié", ventas: 9000 }
        const convertidos = datos.map((d: any, i: number) => ({
          dia:
            i === datos.length - 1
              ? "Hoy"
              : NOMBRES_DIAS[new Date(d.fecha + "T00:00:00").getDay()],
          ventas: d.ventas,
        }));
        setDatosVentas(convertidos);
      })
      .catch(() => 
        setError(true))
      .finally(() => setCargando(false));
  }, []);

  const BarraPersonalizada = (props: any) => {
    const { x, y, width, height, index } = props;
    const esHoy = index === datosVentas.length - 1;
    return (
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={4}
        fill={esHoy ? "#f8b602" : "#917A3C"}
      />
    );
  };

  if (cargando) return <p className="text-xs text-gray-400">Cargando...</p>;
  if (error) return <p className="text-xs text-red-600">No se pudo cargar el gráfico</p>;

  return (
    <>
      <h2 className="text-xs text-gray-500 font-medium mb-2">Ventas últimos 7 días</h2>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={datosVentas} margin={{ top: 20 }}>
          <XAxis
            dataKey="dia"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#9ca3af" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#9ca3af" }}
          />
          <Tooltip
            cursor={{ fill: "#f3f4f6" }}
            formatter={((value: number) => `${formatearPeso(value)}`) as any}
          />
          <Bar
            dataKey="ventas"
            shape={BarraPersonalizada}
            animationDuration={800}
            animationEasing="ease-in-out"
          >
            <LabelList
              dataKey="ventas"
              position="top"
              style={{ fontSize: 11, fill: "#6b7280" }}
              formatter={((value: number) => `$${value}`) as any}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </>
  );
};

export default GraficoVentas;