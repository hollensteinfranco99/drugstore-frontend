import { validarPassword } from "./validarPassword";

export const CARGOS = ["Encargado", "Vendedor", "Cadete"];

// El cadete no usa el sistema: no tiene email ni contraseña
export const CARGO_SIN_ACCESO = "Cadete";

const DNI_REGEX = /^\d{7,8}$/; // 7 u 8 números
const TELEFONO_REGEX = /^\d{10}$/; // 10 números
const EMAIL_REGEX = /^\S+@\S+\.\S+$/; // algo@algo.algo

// Devuelve un objeto con un mensaje por cada campo que está mal.
// Si no hay errores, devuelve un objeto vacío.
//
// passwordObligatoria: true al crear, o al editar a alguien que todavía
//                      no tenía contraseña (un cadete que pasa a vendedor).
export const validarUsuario = (form: any, passwordObligatoria: boolean) => {
  const errores: Record<string, string> = {};

  // ---------- Datos personales ----------
  if (!form.nombre.trim()) {
    errores.nombre = "Ingresá el nombre completo.";
  }

  if (!DNI_REGEX.test(form.dni.trim())) {
    errores.dni = "El DNI debe tener 7 u 8 números.";
  }

  if (!TELEFONO_REGEX.test(form.telefono.trim())) {
    errores.telefono = "El teléfono debe tener 10 números.";
  }

  if (!form.domicilio.trim()) {
    errores.domicilio = "Ingresá el domicilio.";
  }

  if (!form.fechaIngreso) {
    errores.fechaIngreso = "Ingresá la fecha de ingreso.";
  }

  if (!form.cargo) {
    errores.cargo = "Seleccioná un cargo.";
  }

  // ---------- Acceso al sistema (el cadete no lo tiene) ----------
  const pideAcceso = form.cargo !== "" && form.cargo !== CARGO_SIN_ACCESO;
  if (!pideAcceso) return errores;

  if (!EMAIL_REGEX.test(form.email.trim())) {
    errores.email = "El email no es válido.";
  } else if (form.email.trim().length > 100) {
    errores.email = "El email no puede superar los 100 caracteres.";
  }

  // Si no es obligatoria y la dejó vacía, se mantiene la actual
  if (passwordObligatoria || form.password) {
  const errorPassword = validarPassword(form.password);
  if (errorPassword) {
    errores.password = errorPassword;
  } else if (form.password !== form.repetirPassword) {
    errores.repetirPassword = "Las contraseñas no coinciden.";
  }
}

  return errores;
};