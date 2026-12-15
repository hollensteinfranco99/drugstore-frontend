import React, { Fragment, useEffect, useState } from "react";
import Icon from "../../common/Icon";
import { API_URL } from "../../config";
import "../../css/colores.css";
import { formatearPeso } from "../../utils/formatear.ts";
import { calcularTotal, calcularVuelto } from "../../utils/calcular.ts";
import { mensajeSinStock } from "../../utils/validarStock.ts";
import type { ItemVenta } from "../../utils/types.ts";
import ModalCobro from "./ModalCobro.tsx";
import VentaActual from "./VentaActual.tsx";
import ListaAccesos from "./ListaAccesos.tsx";
import BuscadorProductos from "./BuscadorProductos.tsx";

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

  const total = calcularTotal(detalleVenta);
  const vuelto = calcularVuelto(Number(montoRecibido), total);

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
      setErrorStock(mensajeSinStock(prod.nombre, prod.stock));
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
        setErrorStock(mensajeSinStock(item.nombre, item.stock));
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

  // true si lo recibido cubre el total. Se usa para habilitar el botón.
  const alcanzaElMonto = () => {
    if (medioPago === "transferencia") return true;
    return Number(montoRecibido) >= total;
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
      <section className="flex flex-col grow">
        <BuscadorProductos
          texto={texto}
          sugerencias={sugerencias}
          onCambiarTexto={setTexto}
          onAgregar={agregarProducto}
        />
        <ListaAccesos accesos={listadoAccesos} onAgregar={agregarProducto} />
      </section>

        <VentaActual
          items={detalleVenta}
          total={total}
          errorStock={errorStock}
          mensaje={mensaje}
          onCambiarCantidad={cambiarCantidad}
          onEliminar={eliminarItem}
          onCobrar={abrirCobro}
        />
      </div>

      {mostrarCobro && (
        <ModalCobro
          total={total}
          medioPago={medioPago}
          montoRecibido={montoRecibido}
          vuelto={vuelto}
          puedeCobrar={alcanzaElMonto() && !guardando}
          onCambiarMedioPago={setMedioPago}
          onCambiarMonto={setMontoRecibido}
          onConfirmar={confirmarVenta}
          onCancelar={cerrarCobro}
        />
      )}
    </Fragment>
  );
};

export default Vender;
