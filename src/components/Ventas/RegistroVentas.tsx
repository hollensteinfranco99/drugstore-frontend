import React, { useEffect, useState } from "react";
import Icon from "../../common/Icon";
import GrillaRegistroVentas from "./GrillaRegistroVentas";
import { API_URL } from "../../config";
import toast from "react-hot-toast";

// =====================================================================
// CONSTANTES Y FUNCIONES FUERA DEL COMPONENTE (no usan estado)
// =====================================================================

const MAX_DIAS = 90; // el mismo máximo que valida el backend

// "2026-12-09" (fecha de hoy según la hora local, no UTC)
const hoy = () => {
  const f = new Date();
  const mes = String(f.getMonth() + 1).padStart(2, "0");
  const dia = String(f.getDate()).padStart(2, "0");
  return `${f.getFullYear()}-${mes}-${dia}`;
};

// Es una función (y no una constante) para que "hoy" se calcule cada vez
// que se usa, y no quede fijo si la pantalla queda abierta pasada la medianoche.
// Cómo arranca la pantalla, y a qué vuelve "Limpiar todos los filtros"
const filtrosIniciales = () => ({
  desde: hoy(),
  hasta: hoy(),
  pago: "todos",
  estado: "cobrado",
  busqueda: "",
  pagina: 1,
  limite: 10, // filas por página
});

type Filtros = ReturnType<typeof filtrosIniciales>;

// Los números que muestran las tarjetas de arriba
const RESUMEN_INICIAL = {
  cobradas: 0,
  totalFacturado: 0,
  anuladas: 0,
  totalAnulado: 0,
};

const EtiquetaPeriodo = ({ texto }: { texto: string }) => (
  <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-blue-50 text-blue-700 text-[11px] font-medium px-2 py-0.5">
    <Icon name="calendario" className="w-3 h-3" />
    {texto}
  </span>
);

const formatearPrecio = (valor: number) => {
  return valor.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
};
// "2026-12-09" -> "miércoles 9 de diciembre de 2026"
const formatearFechaLarga = (fecha: string) => {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return new Date(anio, mes - 1, dia).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};


// Versión corta para las tarjetas: "Hoy", "13/12/2026", "01/12 – 14/12"
const describirPeriodoCorto = (desde: string, hasta: string) => {
  const inicio = desde || hasta || hoy();
  const fin = hasta || desde || hoy();

  if (inicio === fin) {
    return inicio === hoy() ? "Hoy" : formatearFecha(inicio);
  }

  // Mismo año: sin año. Si cruza de año: con año completo.
  const mismoAnio = inicio.slice(0, 4) === fin.slice(0, 4);
  const sinAnio = (f: string) => formatearFecha(f).slice(0, 5); // "dd/mm"

  return mismoAnio
    ? `${sinAnio(inicio)} – ${sinAnio(fin)}`
    : `${formatearFecha(inicio)} – ${formatearFecha(fin)}`;
};

// Texto que explica qué período se está viendo.
// Si falta una fecha, el backend usa la otra (igual que validarRango).
const describirPeriodo = (desde: string, hasta: string) => {
  const inicio = desde || hasta || hoy();
  const fin = hasta || desde || hoy();

  if (inicio === fin) {
    const texto = formatearFechaLarga(inicio);
    return inicio === hoy() ? `Hoy, ${texto}` : texto;
  }
  return `Del ${formatearFecha(inicio)} al ${formatearFecha(fin)}`;
};
// "2026-11-30" -> "30/11/2026"
const formatearFecha = (fecha: string) => {
  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
};

// Total dividido cantidad. Si no hay ventas, devuelve 0.
const calcularPromedio = (monto: number, cantidad: number) => {
  if (cantidad === 0) return 0;
  return monto / cantidad;
};

// Devuelve un mensaje si el rango no sirve, o "" si está bien.
// Es el mismo chequeo del backend, para avisar sin hacer la consulta.
const validarRango = (desde: string, hasta: string) => {
  // Si falta una, el backend usa la otra: el rango es de 1 día
  if (!desde || !hasta) return "";

  if (desde > hasta) return "'Desde' no puede ser posterior a 'Hasta'";

  const dias =
    (new Date(hasta).getTime() - new Date(desde).getTime()) / 86400000;
  if (dias > MAX_DIAS) return `El rango máximo es de ${MAX_DIAS} días`;

  return "";
};

const ETIQUETAS_PAGO: Record<string, string> = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
};

const ETIQUETAS_ESTADO: Record<string, string> = {
  cobrado: "Cobradas",
  anulada: "Anuladas",
  todos: "Todas",
};

// Estilo común de los inputs y selects (igual que en Usuarios)
const claseCampo =
  "w-full border border-gray-400 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white";

// =====================================================================
// COMPONENTE
// =====================================================================
const RegistroVentas = () => {
  // 1. ESTADOS

  // FILTROS APLICADOS: los que usa el fetch y las etiquetas.
  // BORRADOR: lo que el usuario está eligiendo y todavía no aplicó.
  // Los dos son del mismo tipo. "Buscar" copia el borrador a los aplicados.
  const [filtros, setFiltros] = useState<Filtros>(filtrosIniciales);
const [borrador, setBorrador] = useState<Filtros>(filtrosIniciales);

  // Datos que vienen del backend
  const [ventas, setVentas] = useState<any[]>([]);
  const [total, setTotal] = useState(0); // ventas filtradas (todas las páginas)
  const [resumen, setResumen] = useState(RESUMEN_INICIAL);

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(""); // mensaje si falló la consulta

  // Sumarle 1 fuerza a volver a pedir los datos (ej: después de anular)
  const [recarga, setRecarga] = useState(0);

  // 2. DATOS CALCULADOS
// Se calcula con los filtros APLICADOS: describe lo que se ve en pantalla
const periodo = describirPeriodo(filtros.desde, filtros.hasta);
const periodoCorto = describirPeriodoCorto(filtros.desde, filtros.hasta);
const inicio = filtros.desde || filtros.hasta || hoy();
const fin = filtros.hasta || filtros.desde || hoy();
const viendoHoy = inicio === hoy() && fin === hoy();

  // Se valida el borrador, para avisar antes de aplicar
  const errorRango = validarRango(borrador.desde, borrador.hasta);

  // Las tarjetas muestran anuladas si se está filtrando por anuladas,
  // y cobradas en cualquier otro caso. Usa los filtros APLICADOS.
  const viendoAnuladas = filtros.estado === "anulada";
  const cantidadTarjeta = viendoAnuladas ? resumen.anuladas : resumen.cobradas;
  const montoTarjeta = viendoAnuladas
    ? resumen.totalAnulado
    : resumen.totalFacturado;

  const tituloCantidad = viendoAnuladas ? "Ventas anuladas" : "Ventas cobradas";
  const tituloMonto = viendoAnuladas ? "Total anulado" : "Total facturado";
  const tituloPromedio = viendoAnuladas
    ? "Ticket promedio anulado"
    : "Ticket promedio";

  // 3. FUNCIONES

  // Cambia un campo del borrador (todavía no consulta nada)
  const cambiarBorrador = (cambios: Partial<Filtros>) => {
    setBorrador((actual) => ({ ...actual, ...cambios }));
  };

  // Cambia los filtros aplicados (y el borrador) y vuelve a la página 1.
  // Lo usan las etiquetas "×" y "Filas por página": se aplican al instante.
  // Ejemplo: aplicar({ pago: "todos" })
  const aplicar = (cambios: Partial<Filtros>) => {
    setFiltros((actual) => ({ ...actual, ...cambios, pagina: 1 }));
    setBorrador((actual) => ({ ...actual, ...cambios }));
  };

  // Cambia solo de página (sin volver a la 1)
  const cambiarPagina = (pagina: number) => {
    setFiltros((actual) => ({ ...actual, pagina }));
  };

  // Botón "Buscar" (o Enter): aplica todo el borrador junto
  const manejarBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    if (errorRango) return;

    setFiltros({
      ...borrador,
      busqueda: borrador.busqueda.trim(),
      pagina: 1,
      limite: filtros.limite, // las filas por página no se tocan con "Buscar"
    });
  };

  const limpiarFiltros = () => {
  const nuevos = filtrosIniciales();
  setFiltros(nuevos);
  setBorrador(nuevos);
};

  const manejarAnular = async (id: number) => {
  const confirmado = window.confirm("¿Seguro que querés anular esta venta?");
  if (!confirmado) return;

  try {
    const respuesta = await fetch(`${API_URL}/ventas/${id}/anular`, {
      method: "PATCH",
    });

    if (!respuesta.ok) {
      const data = await respuesta.json();
      toast.error(data.mensaje || "No se pudo anular la venta");
      return;
    }

    toast.success("Venta anulada");
    setRecarga((r) => r + 1);
  } catch {
    toast.error("No se pudo conectar con el servidor");
  }
};

  // Lista de filtros activos para dibujar las etiquetas.
  // Cada una sabe cómo apagarse a sí misma.
  const filtrosActivos: { clave: string; texto: string; quitar: () => void }[] =
    [];

  if (filtros.estado !== "cobrado") {
    filtrosActivos.push({
      clave: "estado",
      texto: `Estado: ${ETIQUETAS_ESTADO[filtros.estado] ?? filtros.estado}`,
      quitar: () => aplicar({ estado: "cobrado" }),
    });
  }
  if (!viendoHoy) {
  filtrosActivos.push({
    clave: "periodo",
    texto: `Período: ${periodo}`,
    quitar: () => aplicar({ desde: hoy(), hasta: hoy() }),
  });
}
  if (filtros.pago !== "todos") {
    filtrosActivos.push({
      clave: "pago",
      texto: `Pago: ${ETIQUETAS_PAGO[filtros.pago] ?? filtros.pago}`,
      quitar: () => aplicar({ pago: "todos" }),
    });
  }
  if (filtros.busqueda) {
    filtrosActivos.push({
      clave: "busqueda",
      texto: `Búsqueda: ${filtros.busqueda}`,
      quitar: () => aplicar({ busqueda: "" }),
    });
  }

  // 4. EFECTOS

  // Pide las ventas al backend cada vez que cambian los filtros aplicados
  useEffect(() => {
    const controlador = new AbortController();

    const cargar = async () => {
      setCargando(true);
      setError("");

      // Siempre mandamos estos cuatro...
      const params = new URLSearchParams({
        pagina: String(filtros.pagina),
        limite: String(filtros.limite),
        pago: filtros.pago,
        estado: filtros.estado,
      });
      // ...y estos solo si tienen algo
      if (filtros.desde) params.set("desde", filtros.desde);
      if (filtros.hasta) params.set("hasta", filtros.hasta);
      if (filtros.busqueda) params.set("busqueda", filtros.busqueda);

      try {
        const respuesta = await fetch(`${API_URL}/ventas?${params}`, {
          signal: controlador.signal,
        });
        const data = await respuesta.json();

        if (!respuesta.ok) {
          setVentas([]);
          setError(data.mensaje || "No se pudieron cargar las ventas");
          return;
        }

        setVentas(data.datos);
        setTotal(data.total);
        setResumen({
          cobradas: data.cobradas,
          totalFacturado: data.totalFacturado,
          anuladas: data.anuladas,
          totalAnulado: data.totalAnulado,
        });
      } catch (e: any) {
        // Si cancelamos nosotros la consulta, no es un error real
        if (e.name !== "AbortError") {
          setVentas([]);
          setError("No se pudo conectar con el servidor");
        }
      } finally {
        if (!controlador.signal.aborted) setCargando(false);
      }
    };

    cargar();

    // Si los filtros cambian antes de que termine, cancela la consulta vieja
    return () => controlador.abort();
  }, [filtros, recarga]);

  // 5. PANTALLA
  return (
    <div className="max-w-4xl w-full mx-auto px-4 py-6">
      {/* ENCABEZADO: etiqueta chica + título*/}
      <section aria-label="header" className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-600 font-medium">Ventas</p>
          <h1 className="text-xl text-gray-900 font-bold">
            Registro de ventas
          </h1>
        </div>
      </section>

      {/* FILTROS */}
      <section
        aria-label="filtros"
        className="mt-3 pb-4 border-b border-gray-400"
      >
        <form onSubmit={manejarBuscar}>
          {/* Fila 1: buscador + botón Buscar */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Icon
                name="buscar"
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                placeholder="Buscar por n° de venta o vendedor"
                value={borrador.busqueda}
                maxLength={50}
                onChange={(e) => cambiarBorrador({ busqueda: e.target.value })}
                className="bg-white w-full pl-9 pr-3 py-2 rounded-lg border border-gray-400 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={!!errorRango}
              className="bg-black text-white text-sm font-medium rounded-lg px-4 py-2 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              Buscar
            </button>
          </div>

          {/* Fila 2: fechas + tipo de pago + estado */}
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <label className="flex flex-col gap-1 text-xs text-gray-600 font-medium">
              Desde
              <input
                type="date"
                value={borrador.desde}
                max={borrador.hasta || undefined}
                onChange={(e) => cambiarBorrador({ desde: e.target.value })}
                className={claseCampo}
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-gray-600 font-medium">
              Hasta
              <input
                type="date"
                value={borrador.hasta}
                min={borrador.desde || undefined}
                onChange={(e) => cambiarBorrador({ hasta: e.target.value })}
                className={claseCampo}
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-gray-600 font-medium">
              Tipo de pago
              <select
                value={borrador.pago}
                onChange={(e) => cambiarBorrador({ pago: e.target.value })}
                className={`${claseCampo} cursor-pointer`}
              >
                <option value="todos">Todos los pagos</option>
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs text-gray-600 font-medium">
              Estado
              <select
                value={borrador.estado}
                onChange={(e) => cambiarBorrador({ estado: e.target.value })}
                className={`${claseCampo} cursor-pointer`}
              >
                <option value="cobrado">Cobradas</option>
                <option value="anulada">Anuladas</option>
                <option value="todos">Todas</option>
              </select>
            </label>
          </div>
        </form>

        {errorRango && (
          <p className="mt-2 text-sm text-red-600">{errorRango}</p>
        )}
        {!filtros.desde && !filtros.hasta && !errorRango && (
          <p className="mt-2 text-xs text-gray-500">
            Sin fechas elegidas se muestran las ventas de hoy.
          </p>
        )}

        {/* ETIQUETAS DE FILTROS ACTIVOS */}
        {filtrosActivos.length > 0 && (
          <div
            className="mt-3 flex flex-wrap items-center gap-2"
            aria-label="filtros activos"
          >
            {filtrosActivos.map((filtro) => (
              <span
                key={filtro.clave}
                className="inline-flex items-center gap-1 color-menu-lateral text-white text-xs rounded-full pl-3 pr-1.5 py-1"
              >
                {filtro.texto}
                <button
                  type="button"
                  onClick={filtro.quitar}
                  aria-label={`Quitar filtro ${filtro.texto}`}
                  className="w-4 h-4 flex items-center justify-center rounded-full hover:bg-gray-300 leading-none"
                >
                  ×
                </button>
              </span>
            ))}

            <button
              type="button"
              onClick={limpiarFiltros}
              className="text-xs text-gray-600 underline hover:text-black"
            >
              Limpiar todos los filtros
            </button>
          </div>
        )}
      </section>

{/* QUÉ ESTOY VIENDO: período y filtros aplicados */}
<p className="mt-4 text-sm text-gray-700" aria-live="polite">
  Mostrando:{" "}
  <span className="font-semibold text-gray-900">{periodo}</span>
  <span className="text-gray-500">
    {" "}
    · {ETIQUETAS_ESTADO[filtros.estado] ?? filtros.estado}
    {filtros.pago !== "todos" &&
      ` · ${ETIQUETAS_PAGO[filtros.pago] ?? filtros.pago}`}
  </span>
</p>
      {/* TARJETAS */}
      <section
  aria-label="resumen"
  className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4"
>
  <div className="bg-white border border-gray-400 rounded-lg p-4">
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
      <p className="text-xs text-gray-500 font-medium">{tituloCantidad}</p>
      <EtiquetaPeriodo texto={periodoCorto} />
    </div>
    <p className="text-2xl font-medium mt-1">{cantidadTarjeta}</p>
  </div>

  <div className="bg-white border border-gray-400 rounded-lg p-4">
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
      <p className="text-xs text-gray-500 font-medium">{tituloMonto}</p>
      <EtiquetaPeriodo texto={periodoCorto} />
    </div>
    <p className="text-2xl font-medium mt-1">
      {formatearPrecio(montoTarjeta)}
    </p>
  </div>

  <div className="col-span-2 sm:col-span-1 bg-white border border-gray-400 rounded-lg p-4">
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
      <p className="text-xs text-gray-500 font-medium">{tituloPromedio}</p>
      <EtiquetaPeriodo texto={periodoCorto} />
    </div>
    <p className="text-2xl font-medium mt-1">
      {formatearPrecio(calcularPromedio(montoTarjeta, cantidadTarjeta))}
    </p>
  </div>
</section>

      {/* MENSAJE DE ERROR (si falló la consulta) */}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {/* GRILLA */}
      <section aria-label="grilla" className="mt-4 border border-gray-400 rounded-lg">
        <GrillaRegistroVentas
          ventas={ventas}
          total={total}
          pagina={filtros.pagina}
          limite={filtros.limite}
          cargando={cargando}
          onCambiarPagina={cambiarPagina}
          onCambiarLimite={(limite) => aplicar({ limite })}
          onAnular={manejarAnular}
        />
      </section>
    </div>
  );
};

export default RegistroVentas;