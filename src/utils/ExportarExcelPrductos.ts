import ExcelJS from "exceljs";

type Columna = {
  titulo: string;
  clave: string;
  ancho: number; // ancho MÍNIMO: la columna puede crecer si el contenido lo pide
  formato?: "texto" | "moneda" | "numero" | "estado"; // si no se indica, es texto
};

// Un "botón" que salta a otra hoja del mismo archivo
type Enlace = {
  texto: string; // lo que se lee en el botón
  hoja: string; // nombre EXACTO de la hoja de destino
};

// Todo lo que hace falta para armar UNA hoja
export type HojaExcel = {
  nombre: string; // nombre de la pestaña
  titulo: string; // título que se ve dentro de la hoja
  columnas: Columna[];
  filas: any[];
  enlace?: Enlace;
};

// =====================================================================
// CONSTANTES
// =====================================================================

const FUENTE = "Arial";

// 1 título, 2 subtítulo, 3 enlace, 4 espacio, 5 títulos de columna
const FILA_ENCABEZADO = 5;

// Colores en formato argb: FF (opaco) + color de siempre
const COLOR_OSCURO = "FF111827";
const COLOR_GRIS_TEXTO = "FF6B7280";
const COLOR_FILA_PAR = "FFF3F4F6";
const COLOR_LINEA = "FFE5E7EB";
const COLOR_BLANCO = "FFFFFFFF";
const COLOR_AZUL = "FF1D4ED8";
const COLOR_FONDO_ENLACE = "FFEFF6FF";

// Colores de la columna Estado (mismos que usa la grilla de la app).
// Las claves tienen que coincidir EXACTO con lo que devuelve calcularEstado.
const COLORES_ESTADO: Record<string, { fondo: string; texto: string }> = {
  "Con stock": { fondo: "FFDCFCE7", texto: "FF15803D" },
  "Poco stock": { fondo: "FFFEF9C3", texto: "FFA16207" },
  "Sin stock": { fondo: "FFFEE2E2", texto: "FFB91C1C" },
};

// =====================================================================
// FUNCIONES AUXILIARES
// =====================================================================

// Cuántos caracteres tiene el valor más largo de una columna
const largoMaximo = (filas: any[], clave: string) => {
  let maximo = 0;

  for (const fila of filas) {
    const largo = String(fila[clave] ?? "").length;
    if (largo > maximo) maximo = largo;
  }

  return maximo;
};

// Números a la derecha, estado al centro, texto a la izquierda
const alineacionDe = (formato?: string): "left" | "right" | "center" => {
  if (formato === "moneda" || formato === "numero") return "right";
  if (formato === "estado") return "center";
  return "left";
};

// =====================================================================
// ARMAR UNA HOJA
// =====================================================================

const armarHoja = (libro: ExcelJS.Workbook, datos: HojaExcel) => {
  const { columnas, filas } = datos;
  const hoja = libro.addWorksheet(datos.nombre);

  // Ancho: el mayor entre el mínimo que se pidió, el título (+ lugar para
  // la flecha del filtro) y el contenido más largo.
  hoja.columns = columnas.map((c) => ({
    key: c.clave,
    width: Math.max(
      c.ancho,
      c.titulo.length + 6,
      largoMaximo(filas, c.clave) + 4,
    ),
  }));

  // Filas de arriba (el orden coincide con FILA_ENCABEZADO)
  hoja.addRow([datos.titulo]); // fila 1
  hoja.addRow([
    `Aleman Market - Generado el ${new Date().toLocaleDateString("es-AR")}`,
  ]); // fila 2
  hoja.addRow([]); // fila 3: acá va el enlace
  hoja.addRow([]); // fila 4: espacio
  hoja.addRow(columnas.map((c) => c.titulo)); // fila 5
  hoja.addRows(filas); // fila 6 en adelante

  hoja.mergeCells(1, 1, 1, columnas.length);
  hoja.mergeCells(2, 1, 2, columnas.length);

  // ---------------------------------------------------------------
  // TÍTULO Y SUBTÍTULO
  // ---------------------------------------------------------------
  const celdaTitulo = hoja.getCell("A1");
  celdaTitulo.font = {
    name: FUENTE,
    size: 18,
    bold: true,
    color: { argb: COLOR_OSCURO },
  };
  celdaTitulo.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  hoja.getRow(1).height = 36;

  const celdaSubtitulo = hoja.getCell("A2");
  celdaSubtitulo.font = {
    name: FUENTE,
    size: 11,
    color: { argb: COLOR_GRIS_TEXTO },
  };
  celdaSubtitulo.alignment = {
    vertical: "middle",
    horizontal: "left",
    indent: 1,
  };
  hoja.getRow(2).height = 22;

  // ---------------------------------------------------------------
  // ENLACE A OTRA HOJA (fila 3)
  // ---------------------------------------------------------------
  hoja.getRow(3).height = 24;
  hoja.getRow(4).height = 12; // fila de espacio

  if (datos.enlace) {
    // Se combinan las primeras celdas para que el "botón" sea más grande
    // y más fácil de clickear (solo es clickeable la celda, no el texto
    // que se desborda hacia los costados).
    const ultimaColumna = Math.min(3, columnas.length);
    hoja.mergeCells(3, 1, 3, ultimaColumna);

    const celdaEnlace = hoja.getCell("A3");
    // El # indica "dentro de este archivo". Las comillas simples permiten
    // nombres de hoja con espacios.
    celdaEnlace.value = {
      text: datos.enlace.texto,
      hyperlink: `#'${datos.enlace.hoja}'!A1`,
    };
    celdaEnlace.font = {
      name: FUENTE,
      size: 11,
      bold: true,
      underline: true,
      color: { argb: COLOR_AZUL },
    };
    celdaEnlace.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_FONDO_ENLACE },
    };
    celdaEnlace.alignment = {
      vertical: "middle",
      horizontal: "left",
      indent: 1,
    };
  }

  // ---------------------------------------------------------------
  // ENCABEZADO DE LA TABLA
  // ---------------------------------------------------------------
  const encabezado = hoja.getRow(FILA_ENCABEZADO);
  encabezado.height = 30;

  columnas.forEach((c, i) => {
    const celda = encabezado.getCell(i + 1);
    celda.font = {
      name: FUENTE,
      size: 12,
      bold: true,
      color: { argb: COLOR_BLANCO },
    };
    celda.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_OSCURO },
    };
    celda.alignment = {
      vertical: "middle",
      horizontal: alineacionDe(c.formato),
      indent: 1,
    };
  });

  // ---------------------------------------------------------------
  // CUERPO: formato, alineación, filas alternadas y color de estado
  // ---------------------------------------------------------------
  hoja.eachRow((fila, numero) => {
    // Las filas de arriba (título, enlace, encabezado) no se tocan
    if (numero <= FILA_ENCABEZADO) return;

    fila.height = 24;
    const esPar = (numero - FILA_ENCABEZADO) % 2 === 0;

    columnas.forEach((c, i) => {
      const celda = fila.getCell(i + 1);

      celda.font = { name: FUENTE, size: 11, color: { argb: COLOR_OSCURO } };
      celda.alignment = {
        vertical: "middle",
        horizontal: alineacionDe(c.formato),
        indent: 1,
      };
      celda.border = {
        bottom: { style: "thin", color: { argb: COLOR_LINEA } },
      };

      if (c.formato === "moneda") {
        celda.numFmt = '"$" #,##0';
      }

      if (esPar) {
        celda.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: COLOR_FILA_PAR },
        };
      }

      // Va al final para pisar el gris de las filas alternadas
      if (c.formato === "estado") {
        const colores = COLORES_ESTADO[String(celda.value)];

        if (colores) {
          celda.font = {
            name: FUENTE,
            size: 11,
            bold: true,
            color: { argb: colores.texto },
          };
          celda.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: colores.fondo },
          };
        }
      }
    });
  });

  // Encabezado congelado, sin cuadrícula y con filtros (cada hoja tiene los suyos)
  hoja.views = [
    { state: "frozen", ySplit: FILA_ENCABEZADO, showGridLines: false },
  ];
  hoja.autoFilter = {
    from: `A${FILA_ENCABEZADO}`,
    to: { row: FILA_ENCABEZADO, column: columnas.length },
  };
};

// =====================================================================
// EXPORTAR
// =====================================================================

export const exportarExcel = async (
  nombreArchivo: string,
  hojas: HojaExcel[],
) => {
  const libro = new ExcelJS.Workbook();

  // Una hoja por cada elemento, en el orden en que llegan
  for (const datos of hojas) {
    armarHoja(libro, datos);
  }

  // Convertir a archivo y descargarlo
  const buffer = await libro.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.click();
  URL.revokeObjectURL(url);
};