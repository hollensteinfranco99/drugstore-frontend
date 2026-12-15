import React, { useEffect, useState } from "react";
import { API_URL } from "../../config";
import "../../css/colores.css";

type Pagos = { efectivo: number; transferencia: number };

const formatearPesos = (valor: number) => `$${valor.toLocaleString("es-AR")}`;

const FormaPago = () => {
  const [pagos, setPagos] = useState<Pagos>({ efectivo: 0, transferencia: 0 });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/dashboard/forma-pago`)
      .then((res) => {
        if (!res.ok) throw new Error(`El servidor respondió ${res.status}`);
        return res.json();
      })
      .then((json) => setPagos(json))
      .catch((err) => {
        console.error("Error en FormaPago:", err);
        setError(true);
      })
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <p className="text-xs text-gray-400">Cargando...</p>;
  if (error) return <p className="text-xs text-red-600">No se pudo cargar el gráfico</p>;

  const total = pagos.efectivo + pagos.transferencia;

  // Si hoy no hubo ventas, evitamos dividir por 0.
  const porcentajeEfectivo = total > 0 ? Math.round((pagos.efectivo / total) * 100) : 0;
  const porcentajeTransferencia = total > 0 ? 100 - porcentajeEfectivo : 0;

  // Una fila de la lista de abajo: cuadradito de color, nombre, monto y porcentaje.
  const filas = [
    { nombre: "Efectivo", monto: pagos.efectivo, porcentaje: porcentajeEfectivo, color: "color-top-bar" },
    { nombre: "Transferencia", monto: pagos.transferencia, porcentaje: porcentajeTransferencia, color: "color-menu-lateral" },
  ];

  return (
    <>
      <h2 className="text-xs text-gray-500 font-medium mb-3">Forma de pago (hoy)</h2>

      {total === 0 ? (
        <p className="text-xs text-gray-400">Todavía no hay ventas hoy</p>
      ) : (
        <>
          {/* Barra partida: cada color ocupa su porcentaje del ancho */}
          <div className="flex h-3 rounded-full overflow-hidden gap-0.5 mb-4">
            {filas.map((f) => (
              <div key={f.nombre} className={f.color} style={{ width: `${f.porcentaje}%` }} />
            ))}
          </div>

          <ul className="space-y-2">
            {filas.map((f) => (
              <li key={f.nombre} className="flex items-center gap-2 text-xs text-gray-600">
                <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${f.color}`} />
                <span className="flex-1 truncate">{f.nombre}</span>
                <span className="font-medium text-gray-900">{formatearPesos(f.monto)}</span>
                <span className="w-9 text-right">{f.porcentaje}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
};

export default FormaPago;