import React, { useEffect, useState } from "react";
import Icon from "../../common/Icon";
import { formatearTexto } from "../../utils/formatearTexto";
import { API_URL } from "../../config";

const MAXIMO = 10;
const ESPERA_BUSQUEDA = 300; // ms

// Cambialo por la URL que uses en tus otras pantallas

const AccesosRapidos = () => {
  const [nombreBusqueda, setNombreBusqueda] = useState("");
  const [sugerencias, setSugerencias] = useState<any[]>([]);
  const [errores, setErrores] = useState<Record<string, string>>({});
  // Productos elegidos (los que se muestran en los cuadros)
  const [accesos, setAccesos] = useState<any[]>([]);
  const [mensaje, setMensaje] = useState("");

  const lleno = accesos.length >= MAXIMO;

  // Pide al backend los accesos guardados (ya vienen con nombre, código y precio)
  const cargarAccesos = async () => {
    try {
      const respuesta = await fetch(`${API_URL}/favoritos`);
      if (!respuesta.ok) throw new Error();

      const datos = await respuesta.json();
      setAccesos(datos);
    } catch {
      setErrores({ producto: "No se pudieron cargar los productos favoritos." });
    }
  };

  // Manda la lista completa de ids al backend, que reemplaza lo anterior
  const guardar = async () => {
    const ids: number[] = [];

    for (const prod of accesos) {
      ids.push(prod.id);
    }

    try {
      const respuesta = await fetch(`${API_URL}/favoritos`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productoIds: ids }),
      });
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setErrores({ producto: datos.mensaje });
        return;
      }

      setErrores({});
      setMensaje("Productos favoritos guardado correctamente.");
    } catch {
      setErrores({ producto: "No se pudo conectar con el servidor." });
    }
  };

  // Busca productos en el backend y descarta los ya elegidos
  const obtenerCoincidencias = async (textoIngresado: string) => {
    const texto = textoIngresado.trim();
    if (!texto) return [];

    try {
      const respuesta = await fetch(
        `${API_URL}/productos?busqueda=${encodeURIComponent(texto)}&limite=8`,
      );
      if (!respuesta.ok) return [];

      const resultado = await respuesta.json();

      return resultado.datos
        .filter((p: any) => !accesos.some((a) => a.id === p.id))
        .slice(0, 5);
    } catch {
      return [];
    }
  };

  // Carga lo guardado al abrir la pantalla
  useEffect(() => {
    cargarAccesos();
  }, []);

  // Sugerencias mientras escribe (debounce)
  useEffect(() => {
    // Si el efecto se vuelve a ejecutar, descartamos la respuesta vieja
    let cancelado = false;

    const temporizador = setTimeout(async () => {
      const coincidencias = await obtenerCoincidencias(nombreBusqueda);
      if (!cancelado) setSugerencias(coincidencias);
    }, ESPERA_BUSQUEDA);

    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [nombreBusqueda, accesos]);

  // Agregar un producto (por clic o por Enter)
  const seleccionarProducto = (prod: any) => {
    if (accesos.length >= MAXIMO) {
      setErrores({
        producto: `Máximo ${MAXIMO} accesos. Quitá uno para agregar otro.`,
      });
      return;
    }
    if (accesos.some((a) => a.id === prod.id)) return;

    setAccesos((actual) => [...actual, prod]);
    setNombreBusqueda("");
    setSugerencias([]);
    setErrores({});
    setMensaje("");
  };

  // Enter: busca en el momento, sin esperar al debounce
  const confirmarBusqueda = async () => {
    const texto = nombreBusqueda.trim();
    if (!texto) return;

    const coincidencias = await obtenerCoincidencias(texto);

    if (coincidencias.length === 0) {
      setSugerencias([]);
      setErrores({ producto: "No se encontró ningún producto disponible." });
      return;
    }

    // Código exacto (lector de códigos de barras) o una única coincidencia
    const exacto = coincidencias.find((p: any) => p.codigo === texto);
    if (exacto) return seleccionarProducto(exacto);
    if (coincidencias.length === 1)
      return seleccionarProducto(coincidencias[0]);

    // Varias: queda la lista para elegir
    setSugerencias(coincidencias);
  };

  const quitarAcceso = (id: number) => {
    setAccesos((actual) => actual.filter((a) => a.id !== id));
    setMensaje("");
  };

  return (
    <div>
      <section className="mx-auto w-full max-w-2xl flex flex-col">
        <article className="mb-4">
          <span className="text-xs text-gray-600 font-semibold">Ventas</span>
          <h1 className="text-lg font-bold">Accesos rápidos</h1>
          <p className="text-sm text-gray-600 mt-1">
            Seleccione los productos que se mostrarán como accesos rápidos en la
            pantalla de venta. Máximo {MAXIMO}.
          </p>
        </article>

        {/* Buscador */}
        <article>
          <div aria-label="buscador" className="mt-2 relative">
            <Icon
              name="buscar"
              className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              placeholder="Buscar por nombre o código"
              disabled={lleno}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
              value={nombreBusqueda}
              onChange={(e) => {
                setNombreBusqueda(e.target.value);
                setErrores({}); // el error desaparece al seguir escribiendo
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  confirmarBusqueda();
                }
              }}
            />

            {sugerencias.length > 0 && (
              <ul
                aria-label="sugerencias"
                className="absolute top-full left-0 right-0 z-10 mt-1 bg-white border border-gray-300 rounded-lg shadow-md max-h-48 overflow-y-auto"
              >
                {sugerencias.map((prod) => (
                  <li key={prod.id}>
                    <button
                      type="button"
                      onClick={() => seleccionarProducto(prod)}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex justify-between"
                    >
                      <span>{formatearTexto(prod.nombre)}</span>
                      <span className="text-gray-500">{prod.codigo}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {lleno && (
            <p className="text-xs text-yellow-700 mt-1">
              Llegaste al máximo de {MAXIMO} accesos. Quitá uno para agregar
              otro.
            </p>
          )}
          {errores.producto && (
            <p className="text-xs text-red-600 mt-1">{errores.producto}</p>
          )}
        </article>

        {/* Estado vacío */}
        {accesos.length === 0 && (
          <div className="border border-dashed border-gray-300 rounded-lg p-8 text-center text-sm text-gray-500 my-4">
            Buscá un producto por nombre o código para crear un acceso rápido en
            venta.
          </div>
        )}

        {/* Accesos seleccionados */}
        {accesos.length > 0 && (
          <article className="mt-4" aria-label="accesos-seleccionados">
            <p className="text-xs text-gray-500 font-medium mb-2">
              Seleccionados: {accesos.length} de {MAXIMO}
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
              {accesos.map((prod) => (
                <section
                  key={prod.id}
                  className="flex justify-between gap-2 border border-gray-200 p-3 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-xs text-gray-500">
                      Cod. {prod.codigo}
                    </p>
                    <p className="font-medium">{formatearTexto(prod.nombre)}</p>
                    <p className="text-xs text-gray-500 font-medium">
                      {Number(prod.precioVenta ?? 0).toLocaleString("es-AR", {
                        style: "currency",
                        currency: "ARS",
                        maximumFractionDigits: 0,
                      })}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => quitarAcceso(prod.id)}
                      aria-label="Quitar acceso"
                      className="rojo-texto border p-1 rounded-md hover:bg-gray-100"
                    >
                      <Icon className="w-4 h-4" name="eliminar" />
                    </button>
                  </div>
                </section>
              ))}
            </div>
          </article>
        )}

        <section className="pt-8 w-full text-end">
          <button
            type="button"
            onClick={guardar}
            className="p-2 rounded-md bg-black text-white"
          >
            Guardar accesos
          </button>
          {mensaje && (
            <p className="mt-2 text-center text-xs font-medium rounded-md text-white p-2 estado-caja-topbar mb-2">
              {mensaje}
            </p>
          )}
        </section>
      </section>
    </div>
  );
};

export default AccesosRapidos;