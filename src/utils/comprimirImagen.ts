// utils/comprimirImagen.ts
export function comprimirImagen(
  archivo: File,
  maxLado = 600,     // ancho/alto máximo en px
  calidad = 0.7,     // 0 a 1
): Promise<string> {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onerror = reject;
    lector.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        // Mantener proporción
        const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);

        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // WebP pesa mucho menos que JPG/PNG
        resolve(canvas.toDataURL("image/webp", calidad));
      };
      img.src = lector.result as string;
    };
    lector.readAsDataURL(archivo);
  });
}