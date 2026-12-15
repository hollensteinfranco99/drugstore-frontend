import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import GrillaDetalleVenta from "../Ventas/GrillaDetalleVenta";
import { API_URL } from "../../config";
import "../../css/colores.css";
import toast from "react-hot-toast";

// =====================================================================
// FUNCIONES FUERA DEL COMPONENTE (no usan estado)
// =====================================================================

const formatearPrecio = (valor: number) => {
  return valor.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
};

// "2026-10-14T15:30:00.000Z" -> "14 de octubre, 12:30"
const formatearFechaHora = (fechaIso: string) => {
  const fecha = new Date(fechaIso);

  const dia = fecha.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
  });
  const hora = fecha.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${dia}, ${hora}`;
};

// "efectivo" -> "Efectivo"
const textoMedioPago = (medioPago: string) => {
  if (medioPago === "transferencia") return "Transferencia";
  return "Efectivo";
};

// =====================================================================
// COMPONENTE
// =====================================================================

const DetalleVenta = () => {
  const { id } = useParams();

  // 1. ESTADOS
  const [venta, setVenta] = useState<any>(null);
  const [detalle, setDetalle] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(""); // mensaje si no se pudo cargar
  const [anulando, setAnulando] = useState(false);

  // Sumarle 1 fuerza a volver a pedir la venta (después de anular)
  const [recarga, setRecarga] = useState(0);

  // 2. EFECTO: pedir la venta al backend
  useEffect(() => {
    const controlador = new AbortController();

    const cargar = async () => {
      setCargando(true);
      setError("");

      try {
        const respuesta = await fetch(`${API_URL}/ventas/${id}`, {
          signal: controlador.signal,
        });
        const data = await respuesta.json();

        if (!respuesta.ok) {
          setVenta(null);
          setError(data.mensaje || "No se pudo cargar la venta");
          return;
        }

        setVenta(data.venta);
        setDetalle(data.detalle);
      } catch (e: any) {
        // Si cancelamos nosotros la consulta, no es un error real
        if (e.name !== "AbortError") {
          setError("No se pudo conectar con el servidor");
        }
      } finally {
        if (!controlador.signal.aborted) setCargando(false);
      }
    };

    cargar();
    return () => controlador.abort();
  }, [id, recarga]);

  // 3. FUNCIONES
const manejarAnular = async () => {
  const confirmado = window.confirm("¿Seguro que querés anular esta venta?");
  if (!confirmado) return;

  setAnulando(true);
  try {
    const respuesta = await fetch(`${API_URL}/ventas/${id}/anular`, {
      method: "PATCH",
    });

    if (!respuesta.ok) {
      const data = await respuesta.json();
      toast.error(data.mensaje || "No se pudo anular la venta");
      return;
    }

    toast.success("Venta anulada");
    setRecarga((r) => r + 1); // vuelve a pedir la venta, ya anulada
  } catch {
    toast.error("No se pudo conectar con el servidor");
  } finally {
    setAnulando(false);
  }
};

  // 4. PANTALLA

  const volver = (
    <Link to="/registro-ventas" className="text-blue-600 text-sm">
      Volver al registro de ventas
    </Link>
  );

  if (cargando && !venta) {
    return (
      <div className="mx-auto w-full max-w-3xl py-5">
        {volver}
        <p className="mt-6 text-sm text-gray-600">Cargando...</p>
      </div>
    );
  }

  if (error || !venta) {
    return (
      <div className="mx-auto w-full max-w-3xl py-5">
        {volver}
        <p className="mt-6 text-sm text-gray-600">
          {error || "No se encontró la venta."}
        </p>
      </div>
    );
  }

  const anulada = venta.estado === "anulada";

  return (
    <div className="mx-auto w-full max-w-3xl">
      <section>
        <article className="py-5">{volver}</article>

        <article className="flex justify-between items-center">
          <div>
            <h1 className="text-lg font-bold">Venta #{venta.id}</h1>
            <span className="text-xs text-gray-500">
              {formatearFechaHora(venta.fecha)} - Vendedor:{" "}
              {venta.vendedor ?? "—"}
            </span>
          </div>
          <div className="flex gap-2">
            <span className="rounded-lg px-2 py-1 text-xs estado-caja-topbar">
              {textoMedioPago(venta.medioPago)}
            </span>
            {anulada && (
              <span className="rounded-lg px-2 py-1 text-xs bg-red-100 text-red-700">
                Anulada
              </span>
            )}
          </div>
        </article>
      </section>

      <section className="my-4">
        <GrillaDetalleVenta detalle={detalle} />
      </section>

      <section className="mt-6 border-t border-gray-300 pt-4">
        <div className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span>{formatearPrecio(venta.total)}</span>
        </div>

        <div className="flex justify-between mt-6 text-sm">
          <div>
            <p className="text-xs text-gray-500">Método de pago</p>
            <p className="font-semibold">{textoMedioPago(venta.medioPago)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Estado</p>
            <p className="font-semibold">{anulada ? "Anulada" : "Cobrado"}</p>
          </div>
        </div>

        {/* El botón solo aparece si la venta todavía se puede anular */}
        {!anulada && (
          <button
            type="button"
            onClick={manejarAnular}
            disabled={anulando}
            className="mt-6 w-full border border-red-700 text-red-700 rounded-lg py-2 text-sm font-medium hover:bg-red-50 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {anulando ? "Anulando..." : "Anular venta"}
          </button>
        )}
      </section>
    </div>
  );
};

export default DetalleVenta;