export const calcularEstado = (p: { stock: number; stockMinimo: number }) => {
  if (p.stock <= 0) return "Sin stock";
  if (p.stock <= p.stockMinimo) return "Poco stock";
  return "Con stock";
};