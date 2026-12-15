// =====================================================================
// PERÍODOS DEL REPORTE
// Para agregar uno nuevo: sumá una línea acá y una <option> en el select.
// La clave tiene que coincidir con el value de la <option>.
// =====================================================================

const DIAS_POR_PERIODO: Record<string, number> = {
  "30dias": 30,
  "90dias": 90,
};

// "30dias" -> { desde, hasta }
// desde = inicio del día de hace 30 días. hasta = final del día de hoy.
// Se ajustan las horas para no perder las ventas de los días de los extremos.
export const calcularRango = (periodo: string) => {
  const dias = DIAS_POR_PERIODO[periodo] ?? 30;

  const hasta = new Date();
  hasta.setHours(23, 59, 59, 999);

  const desde = new Date();
  // dias - 1 porque hoy ya cuenta como un día: así son 30 días en total
  desde.setDate(desde.getDate() - (dias - 1));
  desde.setHours(0, 0, 0, 0);

  return { desde, hasta };
};

// Fecha -> "19/10/2026"
export const formatearFecha = (fecha: Date) => {
  return fecha.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

// "30dias" -> "20/09/2026 al 19/10/2026"
export const textoPeriodo = (periodo: string) => {
  const { desde, hasta } = calcularRango(periodo);
  return `${formatearFecha(desde)} al ${formatearFecha(hasta)}`;
};

// ¿La fecha de una venta (texto ISO) cae dentro del rango?
// Es la que se usa para filtrar las ventas del mapa de calor.
export const estaEnRango = (fechaIso: string, desde: Date, hasta: Date) => {
  const fecha = new Date(fechaIso);
  return fecha >= desde && fecha <= hasta;
};
export const estaEnRangoHora = (hora: number, desde: number, hasta: number) => {
  return hora >= desde && hora <= hasta;
};