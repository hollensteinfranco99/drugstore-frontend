import React from "react";
import DataTable, { type TableColumn } from "react-data-table-component";
import Icon from "../../../common/Icon";

const VentasDelTurno = () => {
  interface VentasData {
    id: number;
    hora: string;
    nroVenta: string;
    cantidadProductos: number;
    metodo: string;
    total: number;
  }
  const ventas: VentasData[] = [
    {
      id: 1,
      hora: "09:10",
      nroVenta: "#504",
      cantidadProductos: 12,
      metodo: "Efectivo",
      total: 150000
    },
    {
      id: 3,
      hora: "09:24",
      nroVenta: "#505",
      cantidadProductos: 8,
      metodo: "Transferencia",
      total: 80000
    },
  ];
  const columnas: TableColumn<VentasData>[] = [
    {
      name: "Hora",
      selector: (row) => row.hora,
      sortable: true,
    },
    {
      name: "Nro Venta",
      selector: (row) => row.nroVenta,
      sortable: true,
    },
    {
      name: "Productos",
      selector: (row) => row.cantidadProductos,
      sortable: true,
      right: true,
    },
    {
      name: "Metodo",
      selector: (row) => row.metodo,
      sortable: true,
      cell: (row) => (
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            row.metodo === "Efectivo"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {row.metodo}
        </span>
      ),
    },
    {
      name: "Total",
      selector: (row) => row.total,
      sortable: true,
    },
    {
    name: "Acciones",
    cell: (row) => (
      <a
        href={`/detalle-venta-caja`}
        className="flex items-center gap-1 text-sm border rounded-lg px-2 py-1 hover:bg-gray-50"
      >
        <Icon name="eye" className="w-4 h-4" />
        Ver
      </a>
    ),
    ignoreRowClick: true,
  },
  ];

  const estilosPersonalizados = {
    table: {
      style: {
        backgroundColor: "#f9fafb",
      },
    },
    headRow: {
      style: {
        backgroundColor: "#f9fafb",
        borderBottomWidth: "1px",
        borderBottomColor: "#e5e7eb",
      },
    },
    headCells: {
      style: {
        fontSize: "12px",
        color: "#6b7280",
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
        backgroundColor: "#f3f4f6",
      },
    },
  };
  return (
    <div>
      <section className="m-4">
        <article className="py-5">
          <a href="/historial-caja" className="text-blue-600 text-sm" href="/detalle-caja">
            Volver al cierre de Esteban
          </a>
        </article>
        <article className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-medium">Ventas del turno</h1>
            <span className="text-gray-500 text-sm">
              Esteban - 17 de Agosto - 09:02-18:15
            </span>
          </div>
          <div>
            <span className="text-xs text-gray-500">02 ventas</span>
          </div>
        </article>
        <article>
          <div className="w-full overflow-x-auto mt-5">
            <DataTable
              keyField="id"
              columns={columnas}
              customStyles={estilosPersonalizados}
              data={ventas}
              striped
              pagination
              highlightOnHover
              pointerOnHover
              noDataComponent="No hay ventas registradas"
              noHeader
              responsive
              fixedHeader
              fixedHeaderScrollHeight="13rem"
              paginationComponentOptions={{
                rowsPerPageText: "Filas por pagina", // traducir el texto
                rangeSeparatorText: "de", // "1-10 de 50"
                selectAllRowsItem: false,
              }}
            />
          </div>
        </article>
        <article className="text-lg font-medium flex justify-between mt-3 border-y py-2 border-gray-300">
            <span>Total del turno</span>
            <span>$210.000</span>
        </article>
      </section>
    </div>
  );
};

export default VentasDelTurno;
