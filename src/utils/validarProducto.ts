export function validarProducto(form: Record<string, any>) {
  const errores: Record<string, string> = {};

  if (!form.nombre.trim()) errores.nombre = "El nombre es obligatorio.";
  if (!form.categoria) errores.categoria = "Seleccioná una categoría.";
  if (!form.codigo.trim()) errores.codigo = "El código es obligatorio.";

  if (form.precioVenta === "" || Number(form.precioVenta) <= 0) {
    errores.precioVenta = "Ingresá un precio mayor a 0.";
  }
  if (form.precioCosto === "" || Number(form.precioCosto) <= 0) {
    errores.precioCosto = "Ingresá un precio mayor a 0.";
  }
  if (form.stock === "" || Number(form.stock) < 0) {
    errores.stock = "Ingresá un stock válido (0 o más).";
  }
  if (form.stockMinimo === "" || Number(form.stockMinimo) < 0) {
    errores.stockMinimo = "Ingresá un stock mínimo válido (0 o más).";
  }
  return errores;
}