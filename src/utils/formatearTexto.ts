export function formatearTexto(texto: string) {
  return texto
    .trim()
    .toLowerCase()
    .split(/\s+/) // separa por espacios (también corrige espacios dobles)
    .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(" ");
}