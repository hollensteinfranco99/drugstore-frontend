export function validarStock(cantidad: number, precioCosto: number) {
  const errores: Record<string, string> = {};

  if (!Number.isInteger(cantidad) || cantidad <= 0) {
    errores.cantidad = "Ingresá una cantidad entera mayor a 0.";
  }
  if (Number.isNaN(precioCosto) || precioCosto <= 0) {
    errores.precioCosto = "Ingresá un precio mayor a 0.";
  }

  return errores;
}

export const mensajeSinStock = (nombre: string, stock: number) => {
  return `No hay stock suficiente de ${nombre}. Disponible: ${stock}.`;
};