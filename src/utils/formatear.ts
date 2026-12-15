// utils/formatear.ts

// 5000 -> "$ 5.000"
export const formatearPeso = (valor: number) => {
  return valor.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
};

// 32.5 -> "32,5%"
export const formatearPorcentaje = (valor: number) => {
  return valor.toLocaleString("es-AR", { maximumFractionDigits: 1 }) + "%";
};

// "2026-11-30" -> "30/11/2026"
export const formatearFecha = (fecha: string) => {
  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
};

// "2026-12-09" -> "miércoles 9 de diciembre de 2026"
export const formatearFechaLarga = (fecha: string) => {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return new Date(anio, mes - 1, dia).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

// "2022-03-15T00:00:00.000Z" -> "15/03/2022" (UTC para que no se corra un día)
export const formatearFechaIso = (fechaIso: string) => {
  return new Date(fechaIso).toLocaleDateString("es-AR", { timeZone: "UTC" });
};

// "2026-10-14T15:30:00.000Z" -> "14/10/2026 12:30"
export const formatearFechaHora = (fechaIso: string) => {
  const fecha = new Date(fechaIso);
  const dia = fecha.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const hora = fecha.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${dia} ${hora}`;
};

// "2026-10-14T15:30:00.000Z" -> "14 de octubre, 12:30"
export const formatearFechaHoraLarga = (fechaIso: string) => {
  const fecha = new Date(fechaIso);
  const dia = fecha.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
  });
  const hora = fecha.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${dia}, ${hora}`;
};