import React from "react";
import DataTable, { type TableColumn } from "react-data-table-component";

// =====================================================================
// TIPOS
// =====================================================================

// Cada renglón de la venta, tal como lo guarda guardarVenta en Vender
interface ItemDetalle {
  productoId: number;
  nombre: string;
  cantidad: number;
  precioVenta: number;
  subtotal: number;
}

// Lo que recibe de DetalleVenta
type Props = {
  detalle: ItemDetalle[];
};

// =====================================================================
// FUNCIONES AUXILIARES (no usan estado)
// =====================================================================

// 5000 -> "$ 5.000"
const formatearPrecio = (valor: number) => {
  return valor.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
};

// =====================================================================
// COLUMNAS
// Van afuera del componente porque no dependen de props ni de estado.
// selector = el dato real por el que se ordena.
// format   = solo cambia cómo se muestra, no el orden.
// =====================================================================

const columnas: TableColumn<ItemDetalle>[] = [
  {
    name: "Producto",
    selector: (row) => row.nombre,
    sortable: true,
    grow: 2, // esta columna es más ancha que las demás
  },
  {
    name: "Cantidad",
    selector: (row) => row.cantidad,
    sortable: true,
    right: true,
  },
  {
    name: "Precio",
    selector: (row) => row.precioVenta,
    sortable: true,
    right: true,
    format: (row) => formatearPrecio(row.precioVenta),
  },
  {
    name: "Subtotal",
    selector: (row) => row.subtotal,
    sortable: true,
    right: true,
    format: (row) => formatearPrecio(row.subtotal),
  },
];

// =====================================================================
// ESTILOS DE LA TABLA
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

const GrillaDetalleVenta = ({ detalle }: Props) => {
  return (
    <div className="min-w-0 ">
      <div className="overflow-x-auto">
        <DataTable
          keyField="productoId"
          columns={columnas}
          customStyles={estilosPersonalizados}
          data={detalle}
          striped
          pagination
          highlightOnHover
          fixedHeaderScrollHeight="25rem"
          noDataComponent="Esta venta no tiene productos"
          noHeader
          responsive
          paginationComponentOptions={{
            rowsPerPageText: "Filas por pagina",
            rangeSeparatorText: "de",
            selectAllRowsItem: false,
          }}
        />
      </div>
    </div>
  );
};

export default GrillaDetalleVenta;