import DataTable, { type TableColumn } from "react-data-table-component";
import Icon from "../../common/Icon";
import { Link } from "react-router-dom";

export interface ProductosData {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  precioVenta: number;
  stock: number;
  stockMinimo: number;
  imagen: string; // base64 o "" si no tiene
  favorito: boolean;
  eliminado?: boolean;
  precioCosto: number;
}

interface GrillaProps {
  datos: ProductosData[];
  total: number;
  cargando: boolean;
  pagina: number;
  limite: number;
  onCambiarPagina: (pagina: number) => void;
  onCambiarLimite: (limite: number) => void;
  onCambiarFavorito: (producto: ProductosData) => void;
  puedeAnular: boolean; // solo el administrador ve el botón
  onAnular: (producto: ProductosData) => void;
  onReactivar: (producto: ProductosData) => void;
}

// Estado calculado a partir del stock (no se guarda).
// Un producto eliminado es "Inactivo", sin importar su stock.
const calcularEstado = (p: ProductosData) => {
  if (p.eliminado) return "Inactivo";
  if (p.stock <= 0) return "Sin stock";
  if (p.stock <= p.stockMinimo) return "Poco stock";
  return "Con stock";
};

const colorEstado: Record<string, string> = {
  "Con stock": "bg-green-100 text-green-700",
  "Poco stock": "bg-yellow-100 text-yellow-700",
  "Sin stock": "bg-red-100 text-red-700",
  Inactivo: "bg-red-100 text-red-700",
};

// Estrella: llena y amarilla si es favorito, solo el contorno si no
const Estrella = ({ llena }: { llena: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5"
    fill={llena ? "#facc15" : "none"}
    stroke={llena ? "#eab308" : "#9ca3af"}
    strokeWidth="2"
    strokeLinejoin="round"
  >
    <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9L12 2.5z" />
  </svg>
);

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
      minHeight: "56px", // más alto para que entre la imagen
      borderBottomColor: "#e5e7eb",
    },
    stripedStyle: { backgroundColor: "#E0E0DF" },
  },
};

const GrillaProductos = ({
  datos,
  total,
  cargando,
  pagina,
  limite,
  puedeAnular,
  onCambiarPagina,
  onCambiarLimite,
  onCambiarFavorito,
  onAnular,
  onReactivar,
}: GrillaProps) => {
  // Las columnas están dentro del componente para poder usar los callbacks
  const columnas: TableColumn<ProductosData>[] = [
    {
      name: "Fav.",
      width: "70px",
      cell: (row) => (
        <button
          type="button"
          disabled={!!row.eliminado}
          title={
            row.eliminado
              ? "Producto inactivo"
              : row.favorito
                ? "Quitar de favoritos"
                : "Agregar a favoritos"
          }
          onClick={() => onCambiarFavorito(row)}
          className="p-1 rounded-md hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          <Estrella llena={row.favorito} />
        </button>
      ),
      ignoreRowClick: true,
    },
    {
      name: "Imagen",
      width: "80px",
      cell: (row) => (
        <div
          className={`h-10 w-10 rounded-md border border-gray-200 bg-white flex items-center justify-center overflow-hidden ${
            row.eliminado ? "opacity-50" : ""
          }`}
        >
          {row.imagen ? (
            <img
              src={row.imagen}
              alt={row.nombre}
              className="h-full w-full object-cover"
            />
          ) : (
            <Icon name="botella" className="h-6 w-6 text-gray-300" />
          )}
        </div>
      ),
    },
    { name: "Codigo", selector: (row) => row.codigo, sortable: true },
    {
      name: "Descripcion",
      selector: (row) => row.nombre,
      sortable: true,
      grow: 2,
      wrap: true,
    },
    { name: "Categoria", selector: (row) => row.categoria, sortable: true },
    { name: "Stock", selector: (row) => row.stock, sortable: true },
    {
      name: "Estado",
      selector: (row) => calcularEstado(row),
      cell: (row) => {
        const estado = calcularEstado(row);
        return (
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${colorEstado[estado]}`}
          >
            {estado}
          </span>
        );
      },
    },
    {
      name: "Acciones",
      cell: (row) => (
        <div className="flex items-center gap-1">
          <Link
            to={`/verproducto/${row.id}`}
            title="Ver producto"
            className=" flex items-center gap-1 text-sm rounded-md p-2 border border-gray-600"
          >
            <Icon name="eye" className="w-4 h-4" />
          </Link>

          {/* Solo en productos activos y para quien tiene permiso */}
          {puedeAnular && !row.eliminado && (
            <button
              type="button"
              onClick={() => onAnular(row)}
              aria-label={`Anular ${row.nombre}`}
              className="rojo-grilla text-white flex items-center gap-1 text-sm rounded-md p-2"
            >
              <Icon name="cerrar" className="h-4 w-4"></Icon>
            </button>
          )}
          {/* Solo en productos inactivos y para quien tiene permiso */}
          {puedeAnular && row.eliminado && (
            <button
              type="button"
              onClick={() => onReactivar(row)}
              title="Reactivar producto"
              aria-label={`Reactivar ${row.nombre}`}
              className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-1 text-sm rounded-md p-2"
            >
              <Icon name="check2" className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
      ignoreRowClick: true,
      minWidth: "150px",
    },
  ];

  return (
    <div className="min-w-0">
      <div className="bg-gray-50 rounded-lg p-4">
        <h2 className="text-xs text-gray-500 font-medium mb-2">
          Listado de productos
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
            noDataComponent="No hay productos registrados"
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
    </div>
  );
};

export default GrillaProductos;
