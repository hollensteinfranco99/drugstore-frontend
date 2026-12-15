import Icon from "../../common/Icon";
import { formatearPeso } from "../../utils/formatear";
import type { ItemVenta } from "../../utils/types";

type Props = {
  items: ItemVenta[];
  total: number;
  errorStock: string;
  mensaje: string;
  onCambiarCantidad: (operacion: string, item: ItemVenta) => void;
  onEliminar: (item: ItemVenta) => void;
  onCobrar: () => void;
};

const VentaActual = ({
  items,
  total,
  errorStock,
  mensaje,
  onCambiarCantidad,
  onEliminar,
  onCobrar,
}: Props) => {
  return (
    <section className="flex flex-col lg:w-80 bg-white border-gray-200 border rounded-lg p-4">
      
      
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
                    {formatearPeso(item.precioVenta * item.cantidad)}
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
                    {formatearPeso(item.precioVenta)}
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
              <span>{formatearPeso(total)}</span>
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
    </section>
  );
};

export default VentaActual;      
      