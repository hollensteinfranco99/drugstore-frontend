import React, { Fragment, useEffect, useState } from "react";
import Icon from "../../common/Icon";
import "../../css/colores.css";
import { API_URL } from "../../config";
// =====================================================================
// TIPOS
// =====================================================================

// Un renglón de la venta: es el producto completo + la cantidad.
// El [clave: string]: any permite que traiga el resto de las propiedades
// del producto (stock, categoría, etc.) sin tener que escribirlas todas.
type ItemVenta = {
  id: number;
  nombre: string;
  codigo: string;
  precioVenta: number;
  cantidad: number;
  stock: number;
  [clave: string]: any;
};


// Convierte un número a moneda. Ej: 5000 -> "$ 5.000"
const formatearPrecio = (valor: number) => {
  return valor.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
};

// =====================================================================
// COMPONENTE
// =====================================================================

const Vender = () => {
  // ---------------------------------------------------------------
  // 1. ESTADOS
  // ---------------------------------------------------------------
  const [medioPago, setMedioPago] = useState("efectivo");
  const [errorStock, setErrorStock] = useState("");
  // La venta que se está armando
  const [detalleVenta, setDetalleVenta] = useState<ItemVenta[]>([]);

  // Buscador
  const [texto, setTexto] = useState("");
  const [sugerencias, setSugerencias] = useState<any[]>([]);

  // Productos que se muestran como widgets
  const [listadoAccesos, setListadoAccesos] = useState<any[]>([]);

  // Modal de cobro
  const [mostrarCobro, setMostrarCobro] = useState(false);
  // Es string (y no number) porque lo que escribe el usuario en un input
  // siempre llega como texto. Se convierte con Number() al calcular.
  const [montoRecibido, setMontoRecibido] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargarAccesos = async () => {
  try {
    const respuesta = await fetch(`${API_URL}/favoritos`);
    if (!respuesta.ok) throw new Error();
    setListadoAccesos(await respuesta.json());
  } catch {
    setListadoAccesos([]);
  }
};
  // ---------------------------------------------------------------
  // 3. BUSCAR Y AGREGAR PRODUCTOS
  // ---------------------------------------------------------------

  // Llena la lista de sugerencias con los productos que coinciden
  const buscarProducto = async (textoIngresado: string) => {
  const txt = textoIngresado.trim();

  if (txt === "") {
    setSugerencias([]);
    return;
  }

  try {
    const respuesta = await fetch(
      `${API_URL}/productos?busqueda=${encodeURIComponent(txt)}&limite=5`,
    );
    if (!respuesta.ok) return;

    const resultado = await respuesta.json();
    setSugerencias(resultado.datos);
  } catch {
    setSugerencias([]);
  }
};

  // ---------------------------------------------------------------
  // 2. EFECTOS
  // ---------------------------------------------------------------

  // Se ejecuta una sola vez, al abrir la pantalla (por el [] del final)
  useEffect(() => {
    cargarAccesos();
  }, []);

  // Búsqueda con "debounce": espera 300 ms desde la última tecla antes
  // de buscar, así no se busca en cada letra que se escribe.
  // Si el usuario sigue escribiendo, el return cancela el timer anterior.
  useEffect(() => {
    const temporizador = setTimeout(() => {
      buscarProducto(texto);
    }, 300);

    return () => clearTimeout(temporizador);
  }, [texto]);



  // Agrega un producto a la venta. Lo usan el buscador y los widgets.
  const agregarProducto = (prod: any) => {
  if (!prod) return;

  // Cuántos hay en la venta de este producto
  const itemEnVenta = detalleVenta.find((x) => x.codigo === prod.codigo);
  const cantidadActual = itemEnVenta ? itemEnVenta.cantidad : 0;

  // Si al sumar uno más se pasa del stock, se corta acá
  if (cantidadActual + 1 > prod.stock) {
    setErrorStock(
      `No hay stock suficiente de ${prod.nombre}. Disponible: ${prod.stock}.`,
    );
    return;
  }

  setErrorStock("");

  // Si venía del buscador, se limpia el texto y la lista de sugerencias
  if (texto.trim()) {
    setTexto("");
    setSugerencias([]);
  }

  const seRepite = detalleVenta.some((x) => x.codigo === prod.codigo);

  if (seRepite) {
    setDetalleVenta(
      detalleVenta.map((x) =>
        x.codigo === prod.codigo ? { ...x, cantidad: x.cantidad + 1 } : x,
      ),
    );
    return;
  }

  setDetalleVenta([
  ...detalleVenta,
  { ...prod, precioVenta: Number(prod.precioVenta), cantidad: 1 },
]);
};

  // ---------------------------------------------------------------
  // 4. FUNCIONES DE LA VENTA
  // ---------------------------------------------------------------

  const cambiarCantidad = (operacion: string, item: ItemVenta) => {
  if (operacion === "suma") {
    if (item.cantidad + 1 > item.stock) {
      setErrorStock(
        `No hay stock suficiente de ${item.nombre}. Disponible: ${item.stock}.`,
      );
      return;
    }

    setErrorStock("");
    setDetalleVenta(
      detalleVenta.map((d) =>
        d.codigo === item.codigo ? { ...d, cantidad: d.cantidad + 1 } : d,
      ),
    );
  } else if (operacion === "resta") {
    setErrorStock("");
    setDetalleVenta(
      detalleVenta.map((d) =>
        d.codigo === item.codigo
          ? { ...d, cantidad: Math.max(1, d.cantidad - 1) }
          : d,
      ),
    );
  }
};

  const eliminarItem = (item: ItemVenta) => {
    // Se queda con todos los renglones menos el que se quiere quitar
    setDetalleVenta(detalleVenta.filter((x) => x.codigo !== item.codigo));
  };

  // Suma el subtotal (precio x cantidad) de cada renglón.
  // No necesita useState: se recalcula solo en cada render.
  const calcularTotal = () => {
    let total = 0;

    for (const item of detalleVenta) {
      const subtotal = item.precioVenta * item.cantidad;
      total = total + subtotal;
    }

    return total;
  };

  // ---------------------------------------------------------------
  // 5. FUNCIONES DEL COBRO
  // ---------------------------------------------------------------

  const abrirCobro = () => {
    if (detalleVenta.length === 0) return;

    setMontoRecibido("");
    setMedioPago("efectivo");
    setMensaje("");
    setMostrarCobro(true);
  };

  const cerrarCobro = () => {
    setMostrarCobro(false);
  };

  // Vuelto = lo que pagó - el total. Si todavía no alcanza, muestra 0
  // (para no mostrar un vuelto negativo).
  const calcularVuelto = () => {
    const vuelto = Number(montoRecibido) - calcularTotal();

    if (vuelto < 0) return 0;
    return vuelto;
  };

  // true si lo recibido cubre el total. Se usa para habilitar el botón.
  const alcanzaElMonto = () => {
    if (medioPago === "transferencia") return true;
    return Number(montoRecibido) >= calcularTotal();
  };

  const confirmarVenta = async () => {
  if (!alcanzaElMonto()) return;
  if (guardando) return; // evita doble clic o doble Enter

  setGuardando(true);
  try {
    // Solo se manda qué producto y cuántas unidades.
    // En el front el id se llama "id"; el backend espera "productoId".
    const items = detalleVenta.map((item) => ({
      productoId: item.id,
      cantidad: item.cantidad,
    }));

    const respuesta = await fetch(`${API_URL}/ventas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ formaPago: medioPago, items }),
    });
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      setMostrarCobro(false);
      setErrorStock(datos.mensaje);
      return;
    }

    setDetalleVenta([]);
    cargarAccesos();
    setMostrarCobro(false);
    setErrorStock("");
    setMensaje(`Venta #${datos.id} registrada correctamente.`);
  } catch {
    setMostrarCobro(false);
    setErrorStock("No se pudo conectar con el servidor.");
  } finally {
    setGuardando(false);
  }
};

  // ---------------------------------------------------------------
  // 6. JSX
  // ---------------------------------------------------------------

  return (
    <Fragment>
      <div className="flex flex-col lg:flex-row h-full gap-4 p-4">
        {/* IZQUIERDA: buscador + accesos rápidos */}
        <section className="flex flex-col grow">
          <article aria-label="buscador">
            <div lang="input" className="relative">
              <Icon
                name="buscar"
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                placeholder="Buscar producto por nombre o codigo"
                className="w-full h-full pl-9 pr-3 py-2 rounded-lg border border-gray-400 bg-white text-sm"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
              />
            </div>

            {sugerencias.length > 0 && (
              <article className="relative" aria-label="sugerencias">
                <ul className="absolute top-full left-0 right-0 z-10 mt-1 bg-white border bg-white border-gray-400 rounded-lg shadow-md max-h-48 overflow-y-auto">
                  {sugerencias.map((prod) => (
                    <li key={prod.id}>
                      <button
                        type="button"
                        onClick={() => agregarProducto(prod)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-white flex justify-between"
                      >
                        <span>{prod.nombre}</span>
                        <span className="text-gray-500">{prod.codigo}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </article>
            )}
          </article>
<article>

</article>
          <article className="mt-4" aria-label="accesos-rapidos">
            <p className="text-xs text-gray-500 font-medium mb-4">
              Accesos rapidos
            </p>
            <article className="grid grid-cols-2 lg:grid-cols-3 gap-2 ">
              {listadoAccesos.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => agregarProducto(prod)}
                  className="border border-gray-400 p-3 rounded-lg cursor-pointer hover:bg-gray-100 hover:border-gray-400 bg-white active:scale-95 transition-all"
                >
                  <p className="font-medium text-xs text-gray-500">
                    Cod. {prod.codigo}
                  </p>
                  <p className="font-medium">{prod.nombre}</p>
                  <p className="text-xs text-gray-500 font-medium">
                    {formatearPrecio(prod.precioVenta)}
                  </p>
                </div>
              ))}
            </article>
          </article>
        </section>

        {/* DERECHA: venta actual (ancho fijo, no crece) */}
        <section className="flex flex-col lg:w-80 bg-white border-gray-200 border rounded-lg p-4">
          <div
            aria-label="listado-venta"
            className="grow overflow-y-auto h-[calc(100vh-20rem)]"
          >
            <p className="font-semibold mb-2">Venta actual</p>

            {detalleVenta.map((item) => (
              <article
                key={item.id}
                className="pt-2"
                aria-label="subproducto"
              >
                <div className="text-sm flex justify-between">
                  <span>{item.nombre}</span>
                  <span>
                    {formatearPrecio(item.precioVenta * item.cantidad)}
                  </span>
                </div>
                <div className="flex gap-2 items-center border-b pb-2 bg-white border-gray-400">
                  <button
                    onClick={() => cambiarCantidad("resta", item)}
                    className="rounded-md bg-white border-gray-400 border p-1 hover:bg-gray-100 hover:border-gray-400 active:scale-95 transition-all"
                  >
                    <Icon className="w-4 h-4" name="menos"></Icon>
                  </button>
                  <span>{item.cantidad}</span>
                  <button
                    onClick={() => cambiarCantidad("suma", item)}
                    className="rounded-md bg-white border-gray-400 border p-1 hover:bg-gray-100 hover:border-gray-400 active:scale-95 transition-all"
                  >
                    <Icon className="w-4 h-4" name="suma"></Icon>
                  </button>
                  <span className="text-xs text-gray-700 font-semibold">
                    {formatearPrecio(item.precioVenta)}
                  </span>
                  <button
                    onClick={() => eliminarItem(item)}
                    className="ml-auto rojo-texto hover:bg-gray-100 hover:border-gray-400 active:scale-95 transition-all border p-1 rounded-md"
                  >
                    <Icon className="w-4 h-4" name="eliminar"></Icon>
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-2" aria-label="total-boton">
            <div className="flex border-t pt-5 border-gray-400 justify-between font-bold">
              <span>Total</span>
              <span>{formatearPrecio(calcularTotal())}</span>
            </div>
            {errorStock && (
              <p className="text-xs text-red-600 mt-2">{errorStock}</p>
            )}

            {mensaje && <p className="text-xs text-green-700">{mensaje}</p>}
            <button
              type="button"
              onClick={abrirCobro}
              disabled={detalleVenta.length === 0}
              className="w-full bg-green-600 text-white rounded-lg py-2 mt-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Cobrar
            </button>
          </div>
        </section>
      </div>

      {/* MODAL DE COBRO: solo se dibuja si mostrarCobro es true */}
      {mostrarCobro && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold mb-4">Cobrar venta</h2>

            <div className="flex justify-between font-semibold mb-4">
              <span>Total a cobrar</span>
              <span>{formatearPrecio(calcularTotal())}</span>
            </div>
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => setMedioPago("efectivo")}
                className={
                  medioPago === "efectivo"
                    ? "flex-1 p-2 rounded-md bg-black text-white text-sm"
                    : "flex-1 p-2 rounded-md border bg-white border-gray-400 text-sm"
                }
              >
                Efectivo
              </button>
              <button
                type="button"
                onClick={() => setMedioPago("transferencia")}
                className={
                  medioPago === "transferencia"
                    ? "flex-1 p-2 rounded-md bg-black text-white text-sm"
                    : "flex-1 p-2 rounded-md border bg-white border-gray-400 text-sm"
                }
              >
                Transferencia
              </button>
            </div>
            {medioPago === "efectivo" && (
              <div>
                <label className="text-sm text-gray-600">Monto recibido</label>
                <input
                  type="number"
                  autoFocus
                  value={montoRecibido}
                  onChange={(e) => setMontoRecibido(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") confirmarVenta();
                  }}
                  className="w-full mt-1 px-3 py-2 rounded-lg border bg-white border-gray-400 text-sm"
                />

                <div className="flex justify-between mt-4 text-sm">
                  <span>Vuelto a entregar</span>
                  <span className="font-bold text-lg">
                    {formatearPrecio(calcularVuelto())}
                  </span>
                </div>
              </div>
            )}

            <div className="flex gap-2 justify-end mt-6">
              <button
                type="button"
                onClick={cerrarCobro}
                className="p-2 rounded-md border bg-white border-gray-400"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarVenta}
                disabled={!alcanzaElMonto() || guardando}
                className="p-2 rounded-md bg-green-600 text-white disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Cobrar
              </button>
            </div>
          </div>
        </div>
      )}
    </Fragment>
  );
};

export default Vender;
