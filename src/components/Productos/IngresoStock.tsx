import Icon from "../../common/Icon";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { type ProductosData } from "./GrillaProductos";
import { formatearTexto } from "../../utils/formatearTexto";
import { validarStock } from "../../utils/validarStock";
import { API_URL } from "../../config";
import toast from "react-hot-toast";

// El backend devuelve categoriaId (número), no el nombre.
type ProductoApi = ProductosData & { categoriaId: number };
type Categoria = { id: number; descripcion: string };

const IngresoStock = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [producto, setProducto] = useState<ProductoApi | null>(null);
  const [cantidad, setCantidad] = useState(0);
  const [precioCosto, setPrecioCosto] = useState(0);

  const [nombreBusqueda, setNombreBusqueda] = useState("");
  const [sugerencias, setSugerencias] = useState<ProductoApi[]>([]);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [categorias, setCategorias] = useState<Categoria[]>([]);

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

  // Si entran con un id en la URL, se pide ese producto al backend
  useEffect(() => {
    if (id === undefined) {
      return;
    }

    const cargarProducto = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/productos/${id}`);
        if (!respuesta.ok) throw new Error();
        const encontrado = await respuesta.json();
        setProducto(encontrado);
        // Postgres manda los NUMERIC como texto, por eso Number()
        setPrecioCosto(Number(encontrado.precioCosto ?? 0));
      } catch {
        // no existe o está eliminado
        navigate("/productos", { replace: true });
      }
    };
    cargarProducto();
  }, [id]);

  // Nombre de la categoría a partir del categoriaId
  const nombreCategoria =
    categorias.find((c) => c.id === producto?.categoriaId)?.descripcion ?? "";

  // Valores calculados (no son estado)
  const stockResultante = (producto?.stock ?? 0) + cantidad;
  const costoTotal = cantidad * precioCosto;
  const quedaBajo = producto ? stockResultante <= producto.stockMinimo : false;
  const restar = () => setCantidad((c) => Math.max(0, c - 1)); // el 0 se usa como piso
  const sumar = () => setCantidad((c) => c + 1);

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!producto) return;

  // 1. Validar
  const nuevos = validarStock(cantidad, precioCosto);
  setErrores(nuevos);
  if (Object.keys(nuevos).length > 0) return;

  // 2. Mandar al backend: él suma la cantidad al stock
  try {
    const respuesta = await fetch(
      `${API_URL}/productos/${producto.id}/ingreso`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cantidad, precioCosto }),
      },
    );
    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      setErrores({ cantidad: resultado.mensaje });
      return;
    }

    toast.success("Ingreso de stock registrado");
    navigate(`/verproducto/${producto.id}`);
  } catch {
    setErrores({ cantidad: "No se pudo conectar con el servidor." });
  }
};
  const buscarProducto = async () => {
    const texto = nombreBusqueda.trim();
    if (!texto) {
      setErrores({ producto: "Ingresá un nombre o código." });
      return;
    }

    try {
      // El backend busca por nombre o código y devolvemos solo 5
      const params = new URLSearchParams({
        busqueda: texto,
        limite: "5",
      });
      const respuesta = await fetch(`${API_URL}/productos?${params}`);
      if (!respuesta.ok) throw new Error();
      const { datos } = await respuesta.json();

      if (datos.length === 0) {
        setErrores({ producto: "No se encontraron productos." });
        setSugerencias([]);
        return;
      }
      setErrores({});
      setSugerencias(datos);
    } catch {
      setErrores({ producto: "No se pudo buscar. Intentá de nuevo." });
    }
  };

  const cambiarProducto = () => {
    setProducto(null);
    setCantidad(0);
    setNombreBusqueda("");
  };

  const seleccionarProducto = (prod: ProductoApi) => {
    setProducto(prod);
    setSugerencias([]);
    setErrores((er) => ({ ...er, producto: "" }));
    setPrecioCosto(Number(prod.precioCosto ?? 0));
    setCantidad(0);
  };

  return (
    <div>
      <form onSubmit={(e) => handleSubmit(e)} noValidate>
        <section className="mx-auto w-full max-w-2xl">
          <article
            aria-label="titulo"
            className="flex items-center justify-between"
          >
            <div>
              <span className="text-sm text-gray-600 font-semibold">
                Inventario
              </span>
              <h1 className="text-lg text-gray-800 font-bold">
                Ingreso de stock
              </h1>
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigate(id ? `/verproducto/${id}` : "/productos")}
                className="rounded-md border border-gray-400 text-gray-800 hover:bg-white border border-gray-400 transition-all text-sm px-2 py-1 flex-nowrap flex items-center gap-1"
              >
                <Icon name="cerrar" /> Cerrar
              </button>
            </div>
          </article>
          {id === undefined && (
            <section>
              <article aria-label="buscador" className="flex gap-1 mt-2">
                <div className="flex-2 relative">
                  <Icon
                    name="buscar"
                    className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="text"
                    placeholder="Buscar por nombre o codigo"
                    className="w-full h-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm"
                    value={producto ? producto.nombre : nombreBusqueda}
                    onChange={(e) => {
                      setNombreBusqueda(e.target.value);
                      setSugerencias([]);
                      setErrores({});
                    }}
                    readOnly={Boolean(producto)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        buscarProducto();
                      }
                    }}
                  />
                </div>
                {producto ? (
                  <button
                    type="button"
                    onClick={cambiarProducto}
                    className="rounded-md border bg-black text-white text-sm px-2 py-1 hover:opacity-90 transition-all"
                  >
                    Cambiar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={buscarProducto}
                    className="rounded-md border bg-black text-white hover:opacity-90 transition-all text-sm px-2 py-1"
                  >
                    Buscar
                  </button>
                )}
              </article>
              {sugerencias.length > 0 && (
                <article className="relative" aria-label="sugerencias">
                  <ul className="absolute top-full left-0 right-0 z-10 mt-1 bg-white border border-gray-400 rounded-lg shadow-md max-h-48 overflow-y-auto">
                    {sugerencias.map((prod) => (
                      <li key={prod.id}>
                        <button
                          type="button"
                          onClick={() => seleccionarProducto(prod)}
                          className="w-full text-left px-3 py-2 text-sm hover:bg-white border border-gray-400 flex justify-between"
                        >
                          <span>{prod.nombre}</span>
                          <span className="text-gray-500">{prod.codigo}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </article>
              )}
              {errores.producto && (
                <p className="text-xs text-red-600 mt-1">{errores.producto}</p>
              )}
            </section>
          )}
          {!producto && (
            <div className="border border-dashed border-gray-400 rounded-lg p-8 text-center text-sm text-gray-500 my-4">
              Buscá un producto por nombre o código para registrar su ingreso.
            </div>
          )}
          {producto && (
            <>
              <article
                aria-label="resultado"
                className="bg-white border border-gray-400 border border-gray-400 rounded-lg p-3 my-4"
              >
                <article className="flex items-center justify-start gap-4">
                  {/* Cuadrado de la imagen */}
                  <div className="flex w-full max-w-20 h-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-gray-400 bg-white">
                    {producto.imagen ? (
                      <img
                        src={producto.imagen}
                        alt={producto.nombre}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Icon className="h-8 w-8 text-gray-400" name="botella" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <h2 className="text-lg font-semibold text-gray-800">
                      {formatearTexto(producto.nombre)}
                    </h2>
                    <span className="text-xs text-gray-800 font-medium">
                      {formatearTexto(nombreCategoria)} - Cod.{" "}
                      {producto.codigo}
                    </span>
                  </div>
                </article>
              </article>
              <article aria-label="stock" className="flex justify-center gap-2">
                <div className="bg-white border border-gray-400 w-full  flex flex-col p-6 rounded-lg">
                  <span className="text-sm text-gray-600 font-semibold">
                    Stock actual
                  </span>
                  <span className="text-2xl font-bold mt-2">
                    {producto.stock} u.
                  </span>
                </div>
                <div className="bg-white border border-gray-400 w-full flex flex-col p-6 rounded-lg ">
                  <span className="text-sm  font-semibold">Stock minimo</span>
                  <span className="text-2xl font-bold mt-2">
                    {producto.stockMinimo} u.
                  </span>
                </div>
                <div
                  className={`w-full flex flex-col p-6 rounded-lg ${quedaBajo ? "rojo-apagado" : "estado-caja-topbar"}`}
                >
                  <span className="text-sm  font-semibold">
                    El stock quedará en
                  </span>
                  <span className="text-2xl font-bold mt-2">
                    {stockResultante} u.
                  </span>
                </div>
              </article>
              <article
                className="flex flex-col gap-4 w-full mx-auto mt-4  sm:flex-row sm:flex-wrap sm:items-end"
                aria-label="formulario"
              >
                {/* Cantidad */}
                <div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-700 font-medium">
                      Cantidad a ingresar
                    </span>
                    <div className="flex gap-2 items-center">
                      <button
                        type="button"
                        className="shrink-0 rounded-lg border border-gray-400 p-2 flex items-center justify-center"
                        onClick={restar}
                      >
                        <Icon className="h-4 w-4" name="menos"></Icon>
                      </button>

                      <input
                        className="min-w-0 flex-1 sm:w-24 sm:flex-none text-center rounded-lg border border-gray-400 p-2 text-xs"
                        type="number"
                        placeholder="0"
                        value={cantidad}
                        onChange={(e) =>
                          setCantidad(Math.max(0, Number(e.target.value)))
                        }
                      />

                      <button
                        type="button"
                        className="shrink-0 rounded-lg border border-gray-400 p-2 flex items-center justify-center"
                        onClick={sumar}
                      >
                        <Icon className="h-4 w-4" name="suma"></Icon>
                      </button>
                    </div>
                  </div>
                  {errores.cantidad && (
                    <p className="text-xs text-red-600">{errores.cantidad}</p>
                  )}
                </div>

                {/* Precio */}
                <div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-700 font-medium">
                      Precio de costo por unidad
                    </span>
                    <input
                      className="w-full sm:w-40 text-center rounded-lg border border-gray-400 p-2 text-xs"
                      type="number"
                      placeholder="$0"
                      value={precioCosto}
                      onChange={(e) => setPrecioCosto(Number(e.target.value))}
                    />
                  </div>
                  {errores.precioCosto && (
                    <p className="text-xs text-red-600">
                      {errores.precioCosto}
                    </p>
                  )}
                </div>

                {/* Total: en celular, etiqueta a la izquierda y monto a la derecha */}
                <div className="flex items-center justify-between border-t border-gray-400 pt-4 sm:ml-auto sm:flex-col sm:items-start sm:border-0 sm:pt-0">
                  <span className="text-xs text-gray-700 font-medium">
                    Costo total del ingreso
                  </span>
                  <span className="text-lg font-bold">
                    {costoTotal.toLocaleString("es-AR", {
                      style: "currency",
                      currency: "ARS",
                      maximumFractionDigits: 0,
                    })}
                  </span>
                </div>
              </article>
              <article className="mt-2 border-t border-gray-400">
                <button
                  type="submit"
                  className="flex gap-2 items-center bg-black text-white rounded-lg p-2 mt-2 ml-auto text-sm"
                >
                  <Icon name="check"></Icon> Confirmar ingreso
                </button>
              </article>
            </>
          )}
        </section>
      </form>
    </div>
  );
};

export default IngresoStock;