import React from "react";
import DataTable, { type TableColumn } from "react-data-table-component";
import Icon from "../../common/Icon";
import { Link } from "react-router-dom";

// =====================================================================
// TIPOS
// =====================================================================

// Así llega cada venta desde el backend (obtenerVentas)
interface VentasData {
  id: number;
  fecha: string; // fecha ISO, ej: "2026-10-14T15:30:00.000Z"
  vendedor: string | null; // null si la venta no tiene usuario (LEFT JOIN)
  total: number;
  medioPago: string; // "efectivo" | "transferencia"
  estado: string; // "cobrado" | "anulada"
}

// Lo que recibe de RegistroVentas
type Props = {
  ventas: VentasData[];
  total: number; // total de ventas filtradas (todas las páginas)
  pagina: number;
  limite: number;
  cargando: boolean;
  onCambiarPagina: (pagina: number) => void;
  onCambiarLimite: (limite: number) => void;
  onAnular: (id: number) => void;
};

// =====================================================================
// FUNCIONES AUXILIARES (no usan estado)
// =====================================================================

// "2026-10-14T15:30:00.000Z" -> "14/10/2026 12:30" (hora local)
// Ahora hay rangos de varios días, así que la fecha también se muestra.
const formatearFechaHora = (fechaIso: string) => {
  const fecha = new Date(fechaIso);
  const dia = fecha.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const hora = fecha.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${dia} ${hora}`; // "30/11/2026 16:58"
};

// "efectivo" -> "Efectivo"
const textoMedioPago = (medioPago: string) => {
  if (medioPago === "transferencia") return "Transferencia";
  return "Efectivo";
};

// =====================================================================
// ESTILOS DE LA TABLA (igual que los tuyos)
// =====================================================================

const estilosPersonalizados = {
  table: {
    style: {
      backgroundColor: "white",
    },
  },
  headRow: {
    style: {
      backgroundColor: "#333029",
      borderBottomWidth: "1px",
      borderBottomColor: "#e5e7eb",
    },
  },
  headCells: {
    style: {
      fontSize: "12px",
      color: "white",
      fontWeight: 500,
    },
  },
  rows: {
    style: {
      backgroundColor: "#f9fafb",
      fontSize: "13px",
      minHeight: "38px",
      "&:not(:last-of-type)": {
        borderBottomColor: "#e5e7eb",
      },
    },
    stripedStyle: {
      backgroundColor: "#E0E0DF",
    },
  },
};

// =====================================================================
// COMPONENTE
// =====================================================================

const GrillaRegistroVentas = ({
  ventas,
  total,
  pagina,
  limite,
  cargando,
  onCambiarPagina,
  onCambiarLimite,
  onAnular,
}: Props) => {
  // Las columnas van DENTRO del componente porque la de "Acciones"
  // usa onAnular, que llega por props.
  const columnas: TableColumn<VentasData>[] = [
    {
      name: "N°",
      selector: (row) => row.id,

      format: (row) => `#${row.id}`,
      minWidth: "50px",
    },
    {
      name: "Fecha",
      selector: (row) => row.fecha, // se ordena por la fecha completa

      format: (row) => formatearFechaHora(row.fecha),
      minWidth: "150px",
    },
    {
      name: "Vendedor",
      selector: (row) => row.vendedor ?? "",

      format: (row) => row.vendedor ?? "—",
    },
    {
      name: "Total",
      selector: (row) => row.total,

      right: true,
      format: (row) => `$${row.total.toLocaleString("es-AR")}`,
    },
    {
      name: "Pago",
      selector: (row) => row.medioPago,

      format: (row) => textoMedioPago(row.medioPago),
      minWidth: "120px",
    },
    {
      name: "Estado",
      selector: (row) => row.estado,

      cell: (row) => {
        // El backend guarda "anulada" (como en tu CHECK)
        const anulada = row.estado === "anulada";

        return (
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              anulada
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {anulada ? "Anulada" : "Cobrado"}
          </span>
        );
      },
    },
    {
      name: "Acciones",
      cell: (row) => {
        const anulada = row.estado === "anulada";

        return (
          <div className="flex gap-1">
            <Link
  to={`/detalle-venta/${row.id}`}
  className="border border-gray-500 flex items-center gap-1 text-sm rounded-md p-2"
>
  <Icon name="eye" className="w-4 h-4" />
</Link>

            {/* El botón Anular solo aparece si la venta no está anulada */}
            {!anulada && (
              <button
                type="button"
                onClick={() => onAnular(row.id)}
                className="rojo-grilla text-white flex items-center gap-1 text-sm rounded-md p-2"
              >
                <Icon name="cerrar"className="w-4 h-4" ></Icon>
              </button>
            )}
          </div>
        );
      },
      ignoreRowClick: true,
      minWidth: "180px", // para que entren los dos botones
    },
  ];

  return (
    <div className="min-w-0">
      <div className="bg-gray-50 rounded-lg p-4 ">
        <h2 className="text-xs text-gray-500 font-medium mb-2">
          Historial ventas realizadas
        </h2>
        <div className=" overflow-x-auto">
          <DataTable
            keyField="id"
            columns={columnas}
            customStyles={estilosPersonalizados}
            data={ventas}
            striped
            highlightOnHover
            pointerOnHover
            noDataComponent="No hay ventas con esos filtros"
            noHeader
            responsive
            fixedHeader
            fixedHeaderScrollHeight="25rem"
            // El spinner de la tabla mientras se espera al backend
            progressPending={cargando}
            // --- PAGINACIÓN DEL LADO DEL SERVIDOR ---
            // La tabla ya no corta los datos: muestra los que le damos
            // y avisa cuando el usuario cambia de página.
            pagination
            paginationServer
            paginationTotalRows={total}
            paginationPerPage={limite}
            paginationDefaultPage={pagina}
            // El backend acepta hasta 50 filas por página
            paginationRowsPerPageOptions={[10, 20, 50]}
            onChangePage={(nuevaPagina) => onCambiarPagina(nuevaPagina)}
            onChangeRowsPerPage={(nuevoLimite) => onCambiarLimite(nuevoLimite)}
            paginationComponentOptions={{
              rowsPerPageText: "Filas por pagina",
              rangeSeparatorText: "de",
              selectAllRowsItem: false,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default GrillaRegistroVentas;
