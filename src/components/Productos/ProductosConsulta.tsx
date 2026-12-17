import GrillaProductos, { type ProductosData } from "./GrillaProductos";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../config";
import Icon from "../../common/Icon";
import toast from "react-hot-toast";
import { formatearPeso } from "../../utils/formatear";
import { confirmar } from "../../utils/confirmar";


type ProductoApi = ProductosData & { categoriaId: number };
type Categoria = { id: number; descripcion: string };
type Resumen = {
  total: number;
  stockBajo: number;
  valorInventario: number;
};

// Solo el Encargado (administrador) puede anular productos
const leerEsAdmin = () => {
  const sesion = JSON.parse(localStorage.getItem("sesion") || "null");
  return sesion?.cargo === "Encargado";
};

async function obtenerProductos(
  pagina: number,
  limite: number,
  busqueda: string,
  categoria: string,
  estado: string,
  visibilidad: string,
) {
  // Arma la URL: /productos?pagina=1&limite=10&busqueda=...
  const params = new URLSearchParams({
    pagina: String(pagina),
    limite: String(limite),
    busqueda,
    categoria,
    estado,
    visibilidad,
  });
  const respuesta = await fetch(`${API_URL}/productos?${params}`);
  if (!respuesta.ok) throw new Error("Error al obtener los productos");

  // El backend responde { datos: [...], total: 25 }
  return respuesta.json();
}



const ProductosConsulta = () => {
  const esAdmin = leerEsAdmin();

  // Cuadros de resumen (vienen del backend)
  const [resumen, setResumen] = useState<Resumen>({
    total: 0,
    stockBajo: 0,
    valorInventario: 0,
  });

  // Categorías para el select
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  // Búsqueda y filtros
  const [textoBusqueda, setTextoBusqueda] = useState(""); // lo que escribe
  const [busqueda, setBusqueda] = useState(""); // lo que se busca de verdad
  const [categoria, setCategoria] = useState("todo");
  const [estado, setEstado] = useState("todo"); // estado del stock
  const [visibilidad, setVisibilidad] = useState("activos"); // activos / inactivos / todos

  // Paginación
  const [pagina, setPagina] = useState(1);
  const [limite, setLimite] = useState(10);
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState<{
    datos: ProductoApi[];
    total: number;
  }>({ datos: [], total: 0 });
  const [recarga, setRecarga] = useState(0);

  // Categorías: se piden una sola vez al abrir la pantalla
  useEffect(() => {
    const cargarCategorias = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/categoria-opciones`);
        if (!respuesta.ok) throw new Error();
        setCategorias(await respuesta.json());
      } catch {
        console.error("No se pudieron cargar las categorías");
      }
    };
    cargarCategorias();
  }, []);

  // Cuadros de resumen
  useEffect(() => {
    const cargarResumen = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/productos-resumen`);
        if (!respuesta.ok) throw new Error();
        setResumen(await respuesta.json());
      } catch {
        console.error("No se pudo cargar el resumen");
      }
    };
    cargarResumen();
  }, [recarga]);

  // Grilla: pide la porción que corresponde
  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      try {
        const respuesta = await obtenerProductos(
          pagina,
          limite,
          busqueda,
          categoria,
          estado,
          visibilidad,
        );
        setResultado(respuesta);
      } catch {
        console.error("No se pudieron cargar los productos");
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [pagina, limite, busqueda, categoria, estado, visibilidad, recarga]);

  const cambiarLimite = (nuevoLimite: number) => {
    setLimite(nuevoLimite);
    setPagina(1);
  };

  // Marca o desmarca un producto como favorito (estrella de la grilla)

const cambiarFavorito = async (producto: ProductosData) => {
  try {
    const respuesta = await fetch(
      `${API_URL}/productos/${producto.id}/favorito`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorito: !producto.favorito }),
      },
    );

    if (!respuesta.ok) {
      const { mensaje } = await respuesta.json();
      toast.error(mensaje || "No se pudo cambiar el favorito.");
      return;
    }

    // Vuelve a pedir la grilla para que la estrella se actualice
    setRecarga((r) => r + 1);
  } catch {
    toast.error("No se pudo conectar con el servidor.");
  }
};

// Anula (da de baja) un producto: queda inactivo y no se puede reactivar

const manejarAnular = async (producto: ProductosData) => {
const confirmado = await confirmar({
  titulo: `¿Seguro que querés anular "${producto.nombre}"?`,
  descripcion: 'Va a quedar inactivo. Después podés reactivarlo.',
  textoConfirmar: 'Anular',
});
if (!confirmado) return;
  try {
    const respuesta = await fetch(`${API_URL}/productos/${producto.id}`, {
      method: "DELETE",
    });

    if (!respuesta.ok) {
      const data = await respuesta.json();
      toast.error(data.mensaje || "No se pudo anular el producto.");
      return;
    }

    toast.success("Producto anulado");

    // Vuelve a pedir la grilla y los cuadros de resumen
    setRecarga((r) => r + 1);
  } catch {
    toast.error("No se pudo conectar con el servidor.");
  }
};
// Reactiva un producto anulado: vuelve con el stock que tenía
const manejarReactivar = async (producto: ProductosData) => {
const confirmado = await confirmar({
  titulo: `¿Seguro que querés reactivar "${producto.nombre}"?`,
  descripcion: 'Va a volver a estar activo con el stock que tenía.',
  textoConfirmar: 'Reactivar',
});
if (!confirmado) return;
  try {
    const respuesta = await fetch(
      `${API_URL}/productos/${producto.id}/reactivar`,
      { method: "PATCH" },
    );

    if (!respuesta.ok) {
      const data = await respuesta.json();
      toast.error(data.mensaje || "No se pudo reactivar el producto.");
      return;
    }

    toast.success("Producto reactivado");

    // Vuelve a pedir la grilla y los cuadros de resumen
    setRecarga((r) => r + 1);
  } catch {
    toast.error("No se pudo conectar con el servidor.");
  }
};
  const buscar = () => {
    setBusqueda(textoBusqueda);
    setPagina(1);
  };

  // La grilla muestra el nombre de la categoría, así que lo buscamos
  // en la lista de categorías usando el categoriaId del producto.
  const datosParaGrilla = resultado.datos.map((prod) => {
    const cat = categorias.find((c) => c.id === prod.categoriaId);
    return { ...prod, categoria: cat ? cat.descripcion : "" };
  });

  return (
    <div>
      <section className="p-4">
        <article className="flex justify-between p-4 border-b border-gray-400">
          <h1 className="text-lg text-gray-800 font-bold">Productos</h1>
          <Link
            to="/nuevoproducto"
            className="bg-black rounded-md border text-white text-sm px-2 py-1 flex-nowrap flex items-center gap-1"
          >
            <Icon name="producto2" className="w-4 h-4" />
            Agregar
          </Link>
        </article>

        <article className="grid grid-cols-2 md:grid-cols-3 gap-2 my-4">
          <div className="bg-white border border-gray-400 rounded-lg p-4 flex flex-col items-start min-h-30">
            <h2 className="text-xs text-gray-500 font-medium">
              Total de productos
            </h2>
            <p className="font-medium text-2xl mt-1">{resumen.total}</p>
          </div>
          <div className="bg-white border border-gray-400 rounded-lg p-4 flex flex-col items-start min-h-30">
            <h2 className="text-xs text-gray-500 font-medium">Stock bajo</h2>
            <p className="text-red-700 font-medium text-2xl mt-1">
              {resumen.stockBajo}{" "}
              {resumen.stockBajo === 1 ? "producto" : "productos"}
            </p>
          </div>
          <div className="col-span-2 md:col-span-1 bg-white border border-gray-400 rounded-lg p-4 flex flex-col items-start min-h-30">
            <h2 className="text-xs text-gray-500 font-medium">
              Valor del inventario
            </h2>
            <p className="font-medium text-2xl mt-1">
              {formatearPeso(resumen.valorInventario)}
            </p>
          </div>
        </article>

        <section aria-label="main">
          <article aria-label="buscador" className="flex flex-col gap-2">
            <div className="relative">
              <Icon
                name="buscar"
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                placeholder="Buscar por nombre de producto o codigo"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-400 bg-white text-sm"
                value={textoBusqueda}
                onChange={(e) => setTextoBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscar()}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                name="categoria"
                id="categoria"
                value={categoria}
                onChange={(e) => {
                  setCategoria(e.target.value);
                  setPagina(1);
                }}
                className="border border-gray-400 rounded-lg px-3 py-1.5 text-sm text-gray-700 bg-white cursor-pointer"
              >
                <option value="todo">Todas las categorias</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.descripcion}
                  </option>
                ))}
              </select>

              <select
  name="visibilidad"
  id="visibilidad"
  value={visibilidad}
  onChange={(e) => {
    const nueva = e.target.value;
    setVisibilidad(nueva);
    // El estado de stock no aplica a productos anulados
    if (nueva === "inactivos") setEstado("todo");
    setPagina(1);
  }}
  className="border border-gray-400 rounded-lg px-3 py-1.5 text-sm text-gray-700 bg-white cursor-pointer"
>
  <option value="activos">Solo activos</option>
  <option value="inactivos">Solo inactivos</option>
</select>

              <select
                name="estado"
                id="estado"
                value={estado}
                disabled={visibilidad === "inactivos"}
                onChange={(e) => {
                  setEstado(e.target.value);
                  setPagina(1);
                }}
                className="border border-gray-400 rounded-lg px-3 py-1.5 text-sm text-gray-700 bg-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="todo">Todos los estados de stock</option>
                <option value="pocostock">Poco stock</option>
                <option value="sinstock">Sin stock</option>
                <option value="constock">Con stock</option>
              </select>
            </div>
          </article>

          <article
            className="my-3 rounded-lg border border-gray-400"
            aria-label="grilla"
          >
            <GrillaProductos
              datos={datosParaGrilla}
              total={resultado.total}
              cargando={cargando}
              pagina={pagina}
              limite={limite}
              puedeAnular={esAdmin}
              onCambiarPagina={setPagina}
              onCambiarLimite={cambiarLimite}
              onCambiarFavorito={cambiarFavorito}
              onAnular={manejarAnular}
              onReactivar={manejarReactivar}
            />
          </article>
        </section>
      </section>
    </div>
  );
};

export default ProductosConsulta;