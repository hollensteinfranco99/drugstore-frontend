const MAX_DIAS = 90; // el mismo máximo que valida el backend

// Devuelve un mensaje si el rango no sirve, o "" si está bien.
// Es el mismo chequeo del backend, para avisar sin hacer la consulta.
export const validarRango = (desde: string, hasta: string) => {
  // Si falta una, el backend usa la otra: el rango es de 1 día
  if (!desde || !hasta) return "";

  if (desde > hasta) return "'Desde' no puede ser posterior a 'Hasta'";

  const dias =
    (new Date(hasta).getTime() - new Date(desde).getTime()) / 86400000;
  if (dias > MAX_DIAS) return `El rango máximo es de ${MAX_DIAS} días`;

  return "";
};