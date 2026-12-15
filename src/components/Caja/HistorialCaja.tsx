import React, { useState } from "react";
import DataTable, { type TableColumn } from "react-data-table-component";
import Icon from "../../common/Icon";

const HistorialCaja = () => {
  const [vendedor, setVendedor] = useState("");
  const [fecha, setFecha] = useState("");
  const [estado, setEstado] = useState("");

  interface CajaData {
    id: number;
    vendedor: string;
    turno: string;
    total: number;
    estado: string;
  }
  const cajas: CajaData[] = [
    {
      id: 1,
      vendedor: "Esteban",
      turno: "17 ago, 09:02-18:15",
      total: 400.0,
      estado: "Sin diferencia",
    },
    {
      id: 2,
      vendedor: "Gustavo",
      turno: "10 ago, 09:02-18:15",
      total: 300.0,
      estado: "-140,00",
    },
  ];
  const columnas: TableColumn<CajaData>[] = [
    {
      name: "Vendedor",
      selector: (row) => row.vendedor,
      sortable: true,
    },
    {
      name: "Turno",
      selector: (row) => row.turno,
      sortable: true,
    },
    {
      name: "Total",
      selector: (row) => row.total,
      sortable: true,
      right: true,
      format: (row) => `$${row.total.toLocaleString("es-AR")}`,
    },
    {
      name: "Estado",
      selector: (row) => row.estado,
      sortable: true,
      cell: (row) => (
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            row.estado === "Sin diferencia"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {row.estado}
        </span>
      ),
    },
    {
    name: "Acciones",
    cell: (row) => (
      <a
        href={`/ventas-turno`}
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
      <section className="border-b border-gray-300 pb-3">
        <h1 className="text-lg text-gray-800 font-bold">Historial de cajas</h1>
      </section>
      <section className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-5 py-5 justify-center sm:items-center">
        <div>
          <select
            value={vendedor}
            onChange={(e) => setVendedor(e.target.value)}
            className="w-full sm:w-auto text-sm rounded-lg py-2 px-3 border border-gray-300 text-gray-700"
          >
            <option value="">Todos los vendedores</option>
            <option value="esteban">Esteban</option>
            <option value="franco">Franco</option>
          </select>
        </div>
        <div>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="w-full sm:w-auto text-sm rounded-lg py-2 px-3 border border-gray-300 text-gray-700"
          />
        </div>
        <div>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className="w-full sm:w-auto text-sm rounded-lg py-2 px-3 border border-gray-300 text-gray-700"
          >
            <option value="">Todos los estados</option>
            <option value="sin_diferencia">Sin diferencia</option>
            <option value="faltante">Con faltante</option>
            <option value="sobrante">Con sobrante</option>
          </select>
        </div>
        <div>
          <button className="bg-black rounded-lg px-2 py-1 text-white">
            Aplicar
          </button>
        </div>
      </section>
      <section>
        <div className="w-full overflow-x-auto">
          <DataTable
            keyField="id"
            columns={columnas}
            customStyles={estilosPersonalizados}
            data={cajas}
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
      </section>
    </div>
  );
};

export default HistorialCaja;
