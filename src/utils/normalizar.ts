// Saca tildes y pasa a minúscula: "José" coincide con "jose"
export const normalizar = (texto: string) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");