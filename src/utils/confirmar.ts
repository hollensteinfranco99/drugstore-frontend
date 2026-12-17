import toast from 'react-hot-toast';

interface OpcionesConfirmar {
  titulo: string;
  descripcion?: string;
  textoConfirmar?: string;
}

export const confirmar = ({
  titulo,
  descripcion,
  textoConfirmar = 'Confirmar',
}: OpcionesConfirmar) =>
  new Promise<boolean>((resolve) => {
    const responder = (id: string, respuesta: boolean) => {
      toast.dismiss(id);
      resolve(respuesta);
    };

    toast.custom(
      (t) => (
        <div className="w-96 max-w-full rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
          <p className="font-medium text-gray-900">{titulo}</p>
          {descripcion && (
            <p className="mt-1 text-sm text-gray-500">{descripcion}</p>
          )}
          <div className="mt-4 flex justify-end gap-2">
            <button
              className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-200"
              onClick={() => responder(t.id, false)}
            >
              Cancelar
            </button>
            <button
              className="rounded-lg bg-gray-900 px-3 py-1.5 text-sm text-white hover:bg-gray-700"
              onClick={() => responder(t.id, true)}
            >
              {textoConfirmar}
            </button>
          </div>
        </div>
      ),
      { duration: Infinity },
    );
  });