// Reglas de la contraseña nueva.
// Devuelve el mensaje de error, o "" si está bien.
export const validarPassword = (password: string): string => {
  if (password.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }
  if (password.length > 50) {
    return "La contraseña no puede superar los 50 caracteres.";
  }
  if (!/[A-Z]/.test(password)) {
    return "La contraseña debe incluir al menos una mayúscula.";
  }
  return "";
};