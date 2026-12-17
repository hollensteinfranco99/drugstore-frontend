import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Icon from "../../common/Icon.tsx";
import type { ProductosData } from "./GrillaProductos";
import { API_URL } from "../../config";
import "../../css/general.css";
import "../../css/colores.css";
import toast from "react-hot-toast";
import { formatearPeso } from "../../utils/formatear.ts";
import { confirmar } from "../../utils/confirmar.ts";

// El backend devuelve categoriaId (número), no el nombre.
type ProductoApi = ProductosData & { categoriaId: number };
type Categoria = { id: number; descripcion: string };

// Solo el Encargado (administrador) puede anular productos
const leerEsAdmin = () => {
  const sesion = JSON.parse(localStorage.getItem("sesion") || "null");
  return sesion?.cargo === "Encargado";
};


const VerProductoBM = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const esAdmin = leerEsAdmin();
  const [producto, setProducto] = useState<ProductoApi | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [anulando, setAnulando] = useState(false);

  // Categorías: para mostrar el nombre de la categoría del producto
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

  // Producto: se pide al backend por id
  useEffect(() => {
    const cargarProducto = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/productos/${id}`);
        if (!respuesta.ok) throw new Error();
        setProducto(await respuesta.json());
      } catch {
        // No existe (por si escriben la URL a mano)
        navigate("/productos", { replace: true });
      }
    };
    cargarProducto();
  }, [id]);

// Anula (da de baja) el producto: queda inactivo y se puede reactivar
const anular = async () => {
  if (!producto) return;

  // Anular
const confirmado = await confirmar({
  titulo: `¿Seguro que querés anular "${producto.nombre}"?`,
  descripcion: 'Va a quedar inactivo. Después podés reactivarlo.',
  textoConfirmar: 'Anular',
});
if (!confirmado) return;

  setAnulando(true);
  try {
    const respuesta = await fetch(`${API_URL}/productos/${producto.id}`, {
      method: "DELETE",
    });
    if (!respuesta.ok) {
      const resultado = await respuesta.json();
      toast.error(resultado.mensaje || "No se pudo anular el producto.");
      return;
    }
    toast.success("Producto anulado");
    navigate("/productos");
  } catch {
    toast.error("No se pudo conectar con el servidor.");
  } finally {
    setAnulando(false);
  }
};
// Reactiva el producto: vuelve a estar activo con el stock que tenía
const reactivar = async () => {
  if (!producto) return;

// Reactivar
const confirmado = await confirmar({
  titulo: `¿Seguro que querés reactivar "${producto.nombre}"?`,
  descripcion: 'Va a volver a estar activo con el stock que tenía.',
  textoConfirmar: 'Reactivar',
});
if (!confirmado) return;

  setAnulando(true);
  try {
    const respuesta = await fetch(
      `${API_URL}/productos/${producto.id}/reactivar`,
      { method: "PATCH" },
    );
    if (!respuesta.ok) {
      const resultado = await respuesta.json();
      toast.error(resultado.mensaje || "No se pudo reactivar el producto.");
      return;
    }
    toast.success("Producto reactivado");
    // Se queda en la ficha: ahora aparecen Editar, Ingresar stock y Anular
    setProducto({ ...producto, eliminado: false });
  } catch {
    toast.error("No se pudo conectar con el servidor.");
  } finally {
    setAnulando(false);
  }
};




  // Mientras carga (o redirige)
  if (!producto) return null;

  // Postgres manda los NUMERIC como texto, por eso Number()
  const precioCosto = Number(producto.precioCosto ?? 0);
  const precioVenta = Number(producto.precioVenta ?? 0);

  const nombreCategoria =
    categorias.find((c) => c.id === producto.categoriaId)?.descripcion ?? "";

  const inactivo = !!producto.eliminado;

  // Un producto inactivo no muestra el aviso de stock bajo
  const stockBajo = !inactivo && producto.stock <= producto.stockMinimo;

  return (
    <div>
      <section className="mx-auto w-full max-w-3xl">
        <article className="px-4 flex justify-between">
          <div>
            <span className="text-xs text-gray-600 font-semibold">
              Ficha de producto
            </span>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold">{producto.nombre}</h1>
              {inactivo && (
                <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-gray-200 text-gray-600">
                  Inactivo
                </span>
              )}
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => navigate("/productos")}
              className="rounded-md border border-gray-400 text-gray-800 hover:bg-gray-50 transition-all text-sm px-2 py-1 flex-nowrap flex items-center gap-1"
            >
              <Icon name="cerrar" /> Cerrar
            </button>
          </div>
        </article>

          {inactivo && (
  <p className="mx-4 mt-3 text-sm text-gray-600 bg-gray-100 border border-gray-300 rounded-lg px-3 py-2">
    Este producto fue anulado. Mientras esté inactivo solo se puede
    consultar: no se puede editar, vender ni ingresarle stock.
    {esAdmin && " Podés reactivarlo para volver a usarlo."}
  </p>
)}

        <section className="grid grid-cols-1 md:grid-cols-4 m-3 pt-3">
          <article className="flex items-center justify-center md:justify-start pb-2">
            <div
              className={`flex w-full max-w-40 h-40 max-h-40 shrink-0 items-center justify-center overflow-hidden rounded-md border border-gray-400 bg-white ${
                inactivo ? "opacity-60" : ""
              }`}
            >
              {producto.imagen ? (
                <img
                  src={producto.imagen}
                  alt={producto.nombre}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Icon className="h-12 w-12 text-gray-400" name="botella" />
              )}
            </div>
          </article>

          <article className="col-span-1 md:col-span-3">
            <div className="border-b border-gray-400 flex justify-between pb-2">
              <span className="text-sm text-gray-600 font-semibold">Categoria</span>
              <span className="text-sm font-semibold">{nombreCategoria}</span>
            </div>
            <div className="border-b border-gray-400 flex justify-between py-2">
              <span className="text-sm text-gray-600 font-semibold">Codigo</span>
              <span className="text-sm font-semibold">{producto.codigo}</span>
            </div>
            <div className="border-b border-gray-400 flex justify-between py-2">
              <span className="text-sm text-gray-600 font-semibold">Precio Costo</span>
              <span className="text-sm font-semibold">
                {formatearPeso(precioCosto)}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-sm text-gray-600 font-semibold">Precio Venta</span>
              <span className="text-sm font-semibold">
                {formatearPeso(precioVenta)}
              </span>
            </div>
          </article>
        </section>

        <article className="flex justify-center gap-2">
          <div className="bg-white border border-gray-400 w-full flex flex-col p-6 rounded-lg">
            <span className="text-sm text-gray-600 font-semibold">Stock actual</span>
            <span className="text-2xl font-bold mt-2">{producto.stock} u.</span>
          </div>
          <div
            className={`w-full flex flex-col p-6 rounded-lg ${
              stockBajo ? "rojo-apagado text-red-900" : "bg-white border border-gray-400"
            }`}
          >
            <span className="text-sm font-semibold">Stock minimo</span>
            <span className="text-2xl font-bold mt-2">{producto.stockMinimo} u.</span>
          </div>
        </article>

        {/* Un producto inactivo es solo de lectura: no hay acciones */}
        {!inactivo && (
          <article>
            <div className="flex gap-2 py-4 border-b border-gray-400">
              <button
                type="button"
                onClick={() => navigate(`/editarProducto/${producto.id}`)}
                className="rounded-lg border border-gray-400 px-2 py-2 gap-1 w-full flex items-center"
              >
                <Icon name="editar" className="h-4 w-4" />
                <span>Editar</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(`/ingreso-stock/${producto.id}`)}
                className="rounded-lg border border-gray-400 px-2 py-2 gap-1 w-full flex items-center"
              >
                <Icon name="suma" className="h-4 w-4" />
                Ingresar stock
              </button>
            </div>

            {esAdmin && (
              <div className="mt-3 flex">
                <button
                  type="button"
                  onClick={anular}
                  disabled={anulando}
                  className="border border-red-700 text-red-700 rounded-lg px-3 py-1 flex items-center gap-1 ml-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Icon name="cerrar" className="h-4 w-4 text-red-700" />
                  {anulando ? "Anulando..." : "Anular producto"}
                </button>
              </div>
            )}
          </article>
        )}
         {/* Un producto inactivo solo se puede reactivar (y solo el Encargado) */}
        {inactivo && esAdmin && (
          <article className="flex py-4">
            <button
              type="button"
              onClick={reactivar}
              disabled={anulando}
              className="border border-green-700 text-green-700 rounded-lg px-3 py-1 flex items-center gap-1 ml-auto disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Icon name="check" className="h-4 w-4 text-green-700" />
              {anulando ? "Reactivando..." : "Reactivar producto"}
            </button>
          </article>
        )}
      </section>
    </div>
  );
};

export default VerProductoBM;