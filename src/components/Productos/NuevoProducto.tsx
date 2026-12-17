import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { validarProducto } from "../../utils/validarProducto";
import { comprimirImagen } from "../../utils/comprimirImagen";
import Icon from "../../common/Icon";
import { API_URL } from "../../config";
import toast from "react-hot-toast";

type Categoria = { id: number; descripcion: string };

const FORM_VACIO = {
  nombre: "",
  categoria: "",
  codigo: "",
  precioVenta: "",
  stock: "",
  stockMinimo: "",
  imagen: "",
  precioCosto: "",
};

const NuevoProducto = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const esEdicion = id !== undefined;
  const [form, setForm] = useState<any>(FORM_VACIO);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  // Mientras se envía el formulario, el botón queda bloqueado (evita el doble clic)
  const [guardando, setGuardando] = useState(false);

  // Categorías para el select (una sola vez)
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

  // Producto a editar (solo si hay id en la URL)
  useEffect(() => {
    if (!esEdicion) {
      setForm(FORM_VACIO);
      return;
    }

    const cargarProducto = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/productos/${id}`);
        if (!respuesta.ok) throw new Error();
        const producto = await respuesta.json();

        // El backend manda categoriaId (número) y la imagen puede ser null.
        // El formulario usa "categoria" como texto y la imagen como "".
        setForm({
          ...producto,
          categoria: String(producto.categoriaId),
          imagen: producto.imagen ?? "",
        });
      } catch {
        navigate("/productos", { replace: true });
      }
    };
    cargarProducto();
  }, [id]);

  const handleImagen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      setErrores((er) => ({
        ...er,
        imagen: "El archivo debe ser una imagen.",
      }));
      return;
    }
    if (archivo.size > 10 * 1024 * 1024) {
      setErrores((er) => ({ ...er, imagen: "La imagen supera los 10 MB." }));
      return;
    }

    try {
      const optimizada = await comprimirImagen(archivo);
      setForm((f: any) => ({ ...f, imagen: optimizada }));
      setErrores((er) => ({ ...er, imagen: "" }));
    } catch {
      setErrores((er) => ({ ...er, imagen: "No se pudo procesar la imagen." }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Si ya se está enviando, ignoramos el segundo clic o Enter
    if (guardando) return;

    const nuevos = validarProducto(form);
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    // Los nombres tienen que coincidir con lo que espera el backend
    const datos = {
      nombre: form.nombre.trim(),
      codigo: form.codigo.trim(),
      categoriaId: form.categoria,
      precioCosto: form.precioCosto,
      precioVenta: form.precioVenta,
      stock: form.stock,
      stockMinimo: form.stockMinimo,
      imagen: form.imagen || null,
    };

    // Crear = POST /productos | Editar = PUT /productos/:id
    const url = esEdicion
      ? `${API_URL}/productos/${id}`
      : `${API_URL}/productos`;

    setGuardando(true);
    try {
      const respuesta = await fetch(url, {
        method: esEdicion ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        // 409 = código repetido: lo mostramos debajo del campo código
        if (respuesta.status === 409) {
          setErrores({ codigo: resultado.mensaje });
        } else {
          toast.error(resultado.mensaje || "Ocurrió un error.");
        }
        return;
      }

      toast.success(esEdicion ? "Producto actualizado" : "Producto guardado");
      navigate(esEdicion ? `/verproducto/${id}` : "/productos");
    } catch {
      toast.error("No se pudo conectar con el servidor.");
    } finally {
      // Se ejecuta siempre: si hubo error, puede volver a intentar
      setGuardando(false);
    }
  };

  return (
    <div>
      <form onSubmit={(e) => handleSubmit(e)} noValidate>
        <section className="mx-auto w-full max-w-3xl">
          <article>
            <a
              href="/productos"
              onClick={(e) => {
                e.preventDefault(); // evita la recarga completa
                navigate("/productos");
              }}
              className="text-blue-600 text-sm"
            >
              Volver a productos
            </a>
          </article>
          <article>
            <h1 className="text-lg text-gray-800 font-bold">
              {esEdicion ? "Editar producto" : "Nuevo producto"}
            </h1>
          </article>
          <section>
            <article className="grid grid-cols-2 md:grid-cols-8 gap-2">
              <div className="flex-col flex col-span-2 md:col-span-4">
                <span className="text-xs text-gray-600 font-semibold py-1">
                  Nombre del producto
                </span>
                <input
                  className="border border-gray-400 bg-white rounded-lg px-3 py-1.5 text-sm text-gray-700 "
                  placeholder="Coca-cola 500ml"
                  type="text"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                />
                {errores.nombre && (
                  <p className="text-xs text-red-600 mt-1">{errores.nombre}</p>
                )}
              </div>
              <div className="flex-col flex col-span-2 md:col-span-4">
                <span className="text-xs text-gray-600 font-semibold py-1">
                  Categoria
                </span>
                <select
                  className="border bg-white border-gray-400 rounded-lg px-3 py-1.5 text-sm text-gray-700  cursor-pointer"
                  value={form.categoria}
                  onChange={(e) =>
                    setForm({ ...form, categoria: e.target.value })
                  }
                >
                  <option value="">Seleccioná una categoría</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.descripcion}
                    </option>
                  ))}
                </select>
                {errores.categoria && (
                  <p className="text-xs text-red-600 mt-1">
                    {errores.categoria}
                  </p>
                )}
              </div>
              <div className="flex-col flex col-span-2 md:col-span-8">
                <span className="text-xs text-gray-600 font-semibold py-1">
                  Codigo
                </span>
                <input
                  className="border border-gray-400 bg-white rounded-lg px-3 py-1.5 text-sm text-gray-700 "
                  placeholder="555777990"
                  type="text"
                  value={form.codigo}
                  onChange={(e) => setForm({ ...form, codigo: e.target.value })}
                />
                {errores.codigo && (
                  <p className="text-xs text-red-600 mt-1">{errores.codigo}</p>
                )}
              </div>

              <div className="flex-col flex col-span-1 md:col-span-2">
                <span className="text-xs text-gray-600 font-semibold py-1">
                  Precio costo
                </span>
                <input
                  className="border border-gray-400 bg-white rounded-lg px-3 py-1.5 text-sm text-gray-700 "
                  placeholder="$0"
                  type="number"
                  value={form.precioCosto}
                  onChange={(e) =>
                    setForm({ ...form, precioCosto: e.target.value })
                  }
                />
                {errores.precioCosto && (
                  <p className="text-xs text-red-600 mt-1">
                    {errores.precioCosto}
                  </p>
                )}
              </div>
              <div className="flex-col flex col-span-1 md:col-span-2">
                <span className="text-xs text-gray-600 font-semibold py-1">
                  Precio venta
                </span>
                <input
                  className="border border-gray-400 bg-white rounded-lg px-3 py-1.5 text-sm text-gray-700 "
                  placeholder="$0"
                  type="number"
                  value={form.precioVenta}
                  onChange={(e) =>
                    setForm({ ...form, precioVenta: e.target.value })
                  }
                />
                {errores.precioVenta && (
                  <p className="text-xs text-red-600 mt-1">
                    {errores.precioVenta}
                  </p>
                )}
              </div>
              <div className="flex-col flex col-span-1 md:col-span-2">
                <span className="text-xs text-gray-600 font-semibold py-1">
                  {esEdicion ? "Stock actual" : "Stock inicial"}
                </span>
                <input
                  className="border border-gray-400 bg-white rounded-lg px-3 py-1.5 text-sm text-gray-700 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="0"
                  type="number"
                  value={form.stock}
                  disabled={esEdicion}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
                {errores.stock && (
                  <p className="text-xs text-red-600 mt-1">{errores.stock}</p>
                )}
              </div>
              <div className="flex-col flex col-span-1 md:col-span-2">
                <span className="text-xs text-gray-600 font-semibold py-1">
                  Stock minimo
                </span>
                <input
                  className="border border-gray-400 bg-white rounded-lg px-3 py-1.5 text-sm text-gray-700 "
                  placeholder="0"
                  type="number"
                  value={form.stockMinimo}
                  onChange={(e) =>
                    setForm({ ...form, stockMinimo: e.target.value })
                  }
                />
                {errores.stockMinimo && (
                  <p className="text-xs text-red-600 mt-1">
                    {errores.stockMinimo}
                  </p>
                )}
              </div>
              <div className="flex-col flex col-span-2 md:col-span-8">
                <span className="text-xs text-gray-600 font-semibold py-1">
                  Imagen del producto
                </span>

                <div className="flex items-center gap-3">
                  <div className="h-24 w-24 shrink-0 rounded-lg border border-gray-400 bg-gray-50 flex items-center justify-center overflow-hidden">
                    {form.imagen ? (
                      <img
                        src={form.imagen}
                        alt="Vista previa del producto"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Icon name="botella" className="w-9 h-9"></Icon>
                    )}
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImagen}
                    className="text-sm cursor-pointer text-gray-600 rounded-lg border border-gray-400 file:mr-4 file:py-1.5 file:px-3 file:text-sm file:font-semibold file:bg-gray-900 file:text-white hover:file:bg-gray-700 cursor-pointer"
                  />
                </div>

                {errores.imagen && (
                  <p className="text-xs text-red-600 mt-1">{errores.imagen}</p>
                )}
              </div>
            </article>
            <article className="flex justify-end mt-3">
              <button
                type="submit"
                disabled={guardando}
                className="rounded-lg bg-gray-900 text-sm text-white py-2 px-3 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {guardando ? "Guardando..." : "Guardar producto"}
              </button>
            </article>
          </section>
        </section>
      </form>
    </div>
  );
};

export default NuevoProducto;