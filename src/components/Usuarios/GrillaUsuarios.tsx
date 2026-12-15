import DataTable, { type TableColumn } from "react-data-table-component";
import AccionesUsuario from "./AccionesUsuario";

export interface UsuariosData {
  id: number;
  nombre: string;
  dni: string;
  cargo: string;
  estado: string;
  email: string | null; // el cadete no tiene: no usa el sistema
  eliminado?: boolean;
}

interface GrillaProps {
  datos: UsuariosData[];
  total: number;
  cargando: boolean;
  pagina: number;
  limite: number;
  onCambiarPagina: (pagina: number) => void;
  onCambiarLimite: (limite: number) => void;
  onEliminar: (id: number) => void;
}

const estilosPersonalizados = {
  table: { style: { backgroundColor: "white" } },
  headRow: {
    style: {
      backgroundColor: "#333029",
      borderBottomWidth: "1px",
      borderBottomColor: "#e5e7eb",
    },
  },
  headCells: {
    style: { fontSize: "12px", color: "white", fontWeight: 500 },
  },
  rows: {
    style: {
      backgroundColor: "#f9fafb",
      fontSize: "13px",
      minHeight: "38px",
      borderBottomColor: "#e5e7eb",
    },
    stripedStyle: { backgroundColor: "#E0E0DF" },
  },
};

const GrillaUsuarios = ({
  datos,
  total,
  cargando,
  pagina,
  limite,
  onCambiarPagina,
  onCambiarLimite,
  onEliminar,
}: GrillaProps) => {
  const columnas: TableColumn<UsuariosData>[] = [
    { name: "Nombre", selector: (row) => row.nombre, grow: 2, wrap: true },
    { name: "DNI", selector: (row) => row.dni },
    { name: "Cargo", selector: (row) => row.cargo },
    {
      // Con acceso se muestra el email; sin acceso (cadete) se aclara
      name: "Acceso",
      selector: (row) => row.email ?? "",
      cell: (row) =>
        row.email ?? <span className="text-gray-400">Sin acceso</span>,
      grow: 2,
      wrap: true,
    },
    {
      name: "Estado",
      selector: (row) => row.estado,
      cell: (row) => (
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
            row.estado === "habilitado"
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
      cell: (row) => <AccionesUsuario row={row} onEliminar={onEliminar} />,
      ignoreRowClick: true,
    },
  ];

  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <h2 className="text-xs text-gray-500 font-medium mb-2">
        Listado de usuarios
      </h2>
      <div className="overflow-x-auto">
        <DataTable
          keyField="id"
          columns={columnas}
          customStyles={estilosPersonalizados}
          data={datos}
          striped
          highlightOnHover
          pointerOnHover
          noDataComponent="No hay usuarios registrados"
          noHeader
          responsive
          fixedHeader
          fixedHeaderScrollHeight="25rem"
          progressPending={cargando}
          pagination
          paginationServer
          paginationTotalRows={total}
          paginationPerPage={limite}
          paginationDefaultPage={pagina}
          paginationRowsPerPageOptions={[10, 25, 50]}
          onChangePage={onCambiarPagina}
          onChangeRowsPerPage={(nuevoLimite) => onCambiarLimite(nuevoLimite)}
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

export default GrillaUsuarios;