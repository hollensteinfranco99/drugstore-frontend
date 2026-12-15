import { formatearPeso } from "../../utils/formatear";
import { formatearTexto } from "../../utils/formatearTexto";

type Props = {
  total: number;
  medioPago: string;
  montoRecibido: string;
  vuelto: number;
  puedeCobrar: boolean;
  onCambiarMedioPago: (medio: string) => void;
  onCambiarMonto: (monto: string) => void;
  onConfirmar: () => void;
  onCancelar: () => void;
};

const ModalCobro = ({
  total,
  medioPago,
  montoRecibido,
  vuelto,
  puedeCobrar,
  onCambiarMedioPago,
  onCambiarMonto,
  onConfirmar,
  onCancelar,
}: Props) => {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20">
      <div className="bg-white rounded-lg p-6 w-full max-w-sm">
        <h2 className="text-lg font-bold mb-4">Cobrar venta</h2>

        <div className="flex justify-between font-semibold mb-4">
          <span>Total a cobrar</span>
          <span>{formatearPeso(total)}</span>
        </div>

        <div className="flex gap-2 mb-4">
          {["efectivo", "transferencia"].map((medio) => (
            <button
              key={medio}
              type="button"
              onClick={() => onCambiarMedioPago(medio)}
              className={
                medioPago === medio
                  ? "flex-1 p-2 rounded-md bg-black text-white text-sm"
                  : "flex-1 p-2 rounded-md border bg-white border-gray-400 text-sm"
              }
            >
              {formatearTexto(medio)}
            </button>
          ))}
        </div>

        {medioPago === "efectivo" && (
          <div>
            <label className="text-sm text-gray-600">Monto recibido</label>
            <input
              type="number"
              autoFocus
              value={montoRecibido}
              onChange={(e) => onCambiarMonto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onConfirmar();
              }}
              className="w-full mt-1 px-3 py-2 rounded-lg border bg-white border-gray-400 text-sm"
            />

            <div className="flex justify-between mt-4 text-sm">
              <span>Vuelto a entregar</span>
              <span className="font-bold text-lg">{formatearPeso(vuelto)}</span>
            </div>
          </div>
        )}

        <div className="flex gap-2 justify-end mt-6">
          <button
            type="button"
            onClick={onCancelar}
            className="p-2 rounded-md border bg-white border-gray-400"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={!puedeCobrar}
            className="p-2 rounded-md bg-green-600 text-white disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Cobrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalCobro;