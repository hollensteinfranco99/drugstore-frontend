import Icon from "../../common/Icon";
import type { Producto } from "../../utils/types";

type Props = {
  texto: string;
  sugerencias: Producto[];
  onCambiarTexto: (texto: string) => void;
  onAgregar: (prod: Producto) => void;
};

const BuscadorProductos = ({
  texto,
  sugerencias,
  onCambiarTexto,
  onAgregar,
}: Props) => {
  return (
    <article aria-label="buscador">
      <div className="relative">
        <Icon
          name="buscar"
          className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
        />
        <input
          type="text"
          placeholder="Buscar producto por nombre o codigo"
          className="w-full h-full pl-9 pr-3 py-2 rounded-lg border border-gray-400 bg-white text-sm"
          value={texto}
          onChange={(e) => onCambiarTexto(e.target.value)}
        />
      </div>

      {sugerencias.length > 0 && (
        <article className="relative" aria-label="sugerencias">
          <ul className="absolute top-full left-0 right-0 z-10 mt-1 bg-white border border-gray-400 rounded-lg shadow-md max-h-48 overflow-y-auto">
            {sugerencias.map((prod) => (
              <li key={prod.id}>
                <button
                  type="button"
                  onClick={() => onAgregar(prod)}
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
  );
};

export default BuscadorProductos;