import { formatearPeso } from "../../utils/formatear";
import type { Producto } from "../../utils/types";

type Props = {
  accesos: Producto[];
  onAgregar: (prod: Producto) => void;
};

const ListaAccesos = ({ accesos, onAgregar }: Props) => {
  return (
    <article className="mt-4" aria-label="accesos-rapidos">
      <p className="text-xs text-gray-500 font-medium mb-4">Accesos rapidos</p>
      <article className="grid grid-cols-2 lg:grid-cols-3 gap-2">
        {accesos.map((prod) => (
          <div
            key={prod.id}
            onClick={() => onAgregar(prod)}
            className="border border-gray-400 p-3 rounded-lg cursor-pointer hover:bg-gray-100 bg-white active:scale-95 transition-all"
          >
            <p className="font-medium text-xs text-gray-500">
              Cod. {prod.codigo}
            </p>
            <p className="font-medium">{prod.nombre}</p>
            <p className="text-xs text-gray-500 font-medium">
              {formatearPeso(prod.precioVenta)}
            </p>
          </div>
        ))}
      </article>
    </article>
  );
};

export default ListaAccesos;