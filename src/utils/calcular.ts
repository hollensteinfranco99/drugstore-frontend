// Suma el subtotal (precio x cantidad) de cada renglón de la venta
export const calcularTotal = (
  items: { precioVenta: number; cantidad: number }[],
) => {
  let total = 0;

  for (const item of items) {
    total = total + item.precioVenta * item.cantidad;
  }

  return total;
};

// Vuelto = lo que pagó - el total. Si todavía no alcanza, devuelve 0
export const calcularVuelto = (montoRecibido: number, total: number) => {
  const vuelto = montoRecibido - total;

  if (vuelto < 0) return 0;
  return vuelto;
};

// Margen = qué porcentaje de lo vendido fue ganancia.
// Ej: vendido 1000 y ganancia 300 -> 30
export const calcularMargen = (vendido: number, ganancia: number) => {
  if (vendido <= 0) return 0;
  return (ganancia / vendido) * 100;
};

// Total dividido cantidad. Si no hay ventas, devuelve 0.
export const calcularPromedio = (monto: number, cantidad: number) => {
  if (cantidad === 0) return 0;
  return monto / cantidad;
};
