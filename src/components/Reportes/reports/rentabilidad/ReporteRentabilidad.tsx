import React, { useEffect, useState } from "react";
import GraficoRentabilidad from "./GraficoRentabilidad";
import Icon from "../../../../common/Icon";
import { API_URL } from "../../../../config";

// =====================================================================
// TIPOS
// =====================================================================

// Cada producto del top 5, tal como lo manda el backend
type ProductoRentable = {
  productoId: number;
  nombre: string;
  unidades: number;
  vendido: number; // lo que se cobró
  costo: number; // lo que costó la mercadería
  ganancia: number; // vendido - costo
};

// Cada categoría de la lista (viene de /categoria-opciones)
type Categoria = { id: number; descripcion: string };

// =====================================================================
// CONSTANTES
// =====================================================================

// Anchos de las columnas de la tabla (proporciones). Se usa el mismo valor
// en el encabezado y en cada fila para que queden alineadas.
const COLUMNAS = "grid-cols-[3fr_1fr_1.5fr_1.5fr_2fr_1fr]";

// Las opciones del select de período. "valor" es lo que se le manda al backend.
const PERIODOS = [
  { valor: "mes", texto: "Este mes" },
  { valor: "mes-anterior", texto: "Mes anterior" },
  { valor: "anio", texto: "Este año" },
];

const claseSelect =
  "bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-sm text-gray-700 cursor-pointer min-w-0";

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

// 32.5 -> "32,5%"
const formatearPorcentaje = (valor: number) => {
  return valor.toLocaleString("es-AR", { maximumFractionDigits: 1 }) + "%";
};

// "2026-12-01" -> "01/12/2026"
const formatearFecha = (fecha: string) => {
  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
};

// Margen = qué porcentaje de lo vendido fue ganancia.
// Ej: vendido 1000 y ganancia 300 -> 30
const calcularMargen = (vendido: number, ganancia: number) => {
  if (vendido <= 0) return 0;
  return (ganancia / vendido) * 100;
};

// =====================================================================
// COMPONENTE
// =====================================================================

const ReporteRentabilidad = () => {
  // 1. ESTADOS

  // Lo que elige el usuario (con sus valores por defecto)
  const [periodo, setPeriodo] = useState("mes");
  const [categoria, setCategoria] = useState("todas"); // "todas" o el id de la categoría

  // La lista de categorías para el select
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  // Lo que llega del backend
  const [productos, setProductos] = useState<ProductoRentable[]>([]);
  const [totalVendido, setTotalVendido] = useState(0);
  const [totalCosto, setTotalCosto] = useState(0);
  const [fechaDesde, setFechaDesde] = useState(""); // ej: "2026-12-01"
  const [fechaHasta, setFechaHasta] = useState("");

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // 2. PEDIR LAS CATEGORÍAS (una sola vez, al abrir la pantalla)
  useEffect(() => {
    const cargarCategorias = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/categoria-opciones`);
        const data = await respuesta.json();

        if (respuesta.ok) setCategorias(data);
      } catch {
        // Si falla, el select queda solo con "Todas las categorías"
      }
    };

    cargarCategorias();
  }, []);

  // 3. PEDIR EL REPORTE AL BACKEND
  // Se ejecuta al abrir la pantalla Y cada vez que cambia alguno de los
  // dos filtros (por eso están entre corchetes al final).
  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      setError("");

      try {
        // Arma la dirección: ...?periodo=mes&categoria=todas
        const filtros = new URLSearchParams({ periodo, categoria });
        const respuesta = await fetch(
          `${API_URL}/reportes-rentabilidad?${filtros}`,
        );
        const data = await respuesta.json();

        if (!respuesta.ok) {
          setError(data.mensaje || "Error al cargar el reporte");
          return;
        }

        setProductos(data.productos);
        setTotalVendido(data.totalVendido);
        setTotalCosto(data.totalCosto);
        setFechaDesde(data.desde);
        setFechaHasta(data.hasta);
      } catch {
        setError("No se pudo conectar con el servidor");
      } finally {
        setCargando(false);
      }
    };

    cargar();
  }, [periodo, categoria]);

  // 4. CÁLCULOS (con lo que mandó el backend)
  const totalGanancia = totalVendido - totalCosto;
  const margenTotal = calcularMargen(totalVendido, totalGanancia);

  // El nombre de la categoría elegida, para mostrarlo en la hoja
  let nombreCategoria = "Todas";
  const categoriaElegida = categorias.find((c) => String(c.id) === categoria);
  if (categoriaElegida) nombreCategoria = categoriaElegida.descripcion;

  // Mensaje que reemplaza a la tabla (vacío = se muestra la tabla)
  let mensaje = "";
  if (error) mensaje = error;
  else if (cargando) mensaje = "Cargando reporte...";
  else if (productos.length === 0) mensaje = "No hay ventas en este período.";

  // 5. PANTALLA
  return (
    <div className="bg-gray-200 p-6 min-h-screen">
      {/* CSS de impresión: oculta todo menos la hoja y la fuerza a A4 */}
      <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body * { visibility: hidden; }
          #hoja-reporte, #hoja-reporte * { visibility: visible; }
          #hoja-reporte {
            position: absolute;
            left: 0;
            top: 0;
            width: 210mm !important;
            max-width: none !important;
            min-height: 0 !important;
            box-shadow: none !important;
          }
          .no-imprimir { display: none !important; }
        }
      `}</style>

      {/* CONTROLES (no salen en el PDF) */}
      <div className="no-imprimir mx-auto max-w-[210mm] mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            className={`${claseSelect} grow sm:grow-0`}
          >
            {PERIODOS.map((p) => (
              <option key={p.valor} value={p.valor}>
                {p.texto}
              </option>
            ))}
          </select>

          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className={`${claseSelect} grow sm:grow-0`}
          >
            <option value="todas">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.descripcion}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={cargando || productos.length === 0}
            onClick={() => window.print()}
            className="disabled:bg-gray-300 disabled:cursor-not-allowed px-4 py-1.5 rounded-lg bg-red-700 text-white text-sm whitespace-nowrap flex gap-1 justify-center w-full sm:w-auto sm:ml-auto"
          >
            <Icon name="download"></Icon>
            Generar PDF
          </button>
        </div>
      </div>

      {/* LA HOJA (lo único que sale en el PDF) */}
      <div
        id="hoja-reporte"
        className="bg-white mx-auto shadow-md w-full max-w-[210mm] min-h-[297mm] p-4 sm:p-[15mm] print:p-[15mm]"
      >
        {/* Encabezado */}
        <div className="flex justify-between items-end pb-3 border-b-2 border-black">
          <div>
            <img
              src="/images/aleman-market-logo.svg"
              alt="Aleman Market"
              className="h-9 mb-3 w-auto"
            />
            <h1 className="text-xl sm:text-2xl print:text-2xl font-bold">
              Rentabilidad de ventas
            </h1>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Período</p>
            <p className="text-sm font-medium">
              {fechaDesde
                ? `${formatearFecha(fechaDesde)} - ${formatearFecha(fechaHasta)}`
                : "-"}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Categoría: {nombreCategoria}
            </p>
          </div>
        </div>

        {/* Tres métricas: en celular 2 + 1 ancha; en hoja A4 las 3 en fila */}
        <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-2 sm:gap-3 print:gap-3 mt-5">
          <div className="bg-gray-50 rounded-lg p-3 sm:p-4 print:p-4 min-w-0">
            <p className="text-xs text-gray-500">Total vendido</p>
            <p className="text-base sm:text-xl print:text-xl font-medium mt-1 break-words">
              {formatearPrecio(totalVendido)}
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-3 sm:p-4 print:p-4 min-w-0">
            <p className="text-xs text-gray-500">Costo de mercadería</p>
            <p className="text-base sm:text-xl print:text-xl font-medium mt-1 break-words">
              {formatearPrecio(totalCosto)}
            </p>
          </div>

          <div className="bg-green-100 col-span-2 sm:col-span-1 print:col-span-1 rounded-lg p-3 sm:p-4 print:p-4 min-w-0">
            <p className="text-xs text-green-700">Ganancia</p>
            <p className="text-base sm:text-xl print:text-xl font-medium mt-1 text-green-700 break-words">
              {formatearPrecio(totalGanancia)}
            </p>
            <p className="text-xs text-green-700 mt-0.5">
              Margen {formatearPorcentaje(margenTotal)}
            </p>
          </div>
        </div>

        {/* Tabla top 5 */}
        <h2 className="text-sm font-bold mt-6">
          Top 5 productos más rentables
        </h2>
        <p className="text-xs text-gray-500 mb-2">
          Ordenados por ganancia: los que más dinero dejaron en el período.
          Margen = qué porcentaje de lo vendido fue ganancia.
        </p>

        {/* En celular se desliza de costado; al imprimir se ve completa */}
        <div className="overflow-x-auto print:overflow-visible">
          <div className="min-w-[520px] print:min-w-0">
            {/* Encabezado de la tabla */}
            <div
              className={`grid ${COLUMNAS} gap-2 text-xs text-gray-500 pb-2 border-b border-gray-300`}
            >
              <span>Producto</span>
              <span className="text-right">Unid.</span>
              <span className="text-right">Vendido</span>
              <span className="text-right">Costo</span>
              <span className="text-right">Ganancia</span>
              <span className="text-right">Margen</span>
            </div>

            {/* Filas */}
            {productos.map((p) => (
              <div
                key={p.productoId}
                className={`grid ${COLUMNAS} gap-2 items-center text-xs py-2 border-b border-gray-200`}
              >
                <span className="min-w-0 break-words">{p.nombre}</span>
                <span className="text-right">{p.unidades}</span>
                <span className="text-right">{formatearPrecio(p.vendido)}</span>
                <span className="text-right">{formatearPrecio(p.costo)}</span>

                <div className="flex justify-end">
                  <div className="bg-green-100 w-full text-green-700 font-medium rounded px-1.5 py-0.5 text-right">
                    {formatearPrecio(p.ganancia)}
                  </div>
                </div>

                <span className="text-right">
                  {formatearPorcentaje(calcularMargen(p.vendido, p.ganancia))}
                </span>
              </div>
            ))}
          </div>
        </div>

        {mensaje && (
          <p
            className={`text-sm text-center py-6 ${
              error ? "text-red-600" : "text-gray-500"
            }`}
          >
            {mensaje}
          </p>
        )}

        <GraficoRentabilidad productos={productos} />

        {/* Pie */}
        <div className="flex justify-between mt-8 pt-2 border-t border-gray-200 text-[11px] text-gray-400">
          <span>Las ventas anuladas no se incluyen</span>
          <span>Generado el {new Date().toLocaleDateString("es-AR")}</span>
        </div>
      </div>
    </div>
  );
};

export default ReporteRentabilidad;