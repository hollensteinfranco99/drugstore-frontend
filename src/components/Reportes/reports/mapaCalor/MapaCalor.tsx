import React, { useEffect, useState } from "react";
import Icon from "../../../../common/Icon";
import { API_URL } from "../../../../config";
import { formatearPeso } from "../../../../utils/formatear";

// =====================================================================
// TIPOS
// =====================================================================

// Cada fila que manda el backend: cuánto se vendió un día de la semana
// en una hora. dia: 1 = lunes ... 7 = domingo. hora: 0 a 23.
type FilaReporte = { dia: number; hora: number; ventas: number; monto: number };

// Qué se muestra en el gráfico: cantidad de ventas o plata vendida
type QueMostrar = "ventas" | "monto";

// =====================================================================
// CONSTANTES Y FUNCIONES FUERA DEL COMPONENTE (no usan estado)
// =====================================================================

const DIAS_CORTOS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const DIAS_LARGOS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];
const SEMANAS_OPCIONES = ["4", "8", "12"];
const MAX_HORAS = 12;
const HORAS_DEL_DIA = Array.from({ length: 24 }, (_, i) => i); // 0 a 23
const ALTO_MAXIMO_BARRA = 180; // px que mide la barra más alta

const claseSelect =
  "bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-sm text-gray-700 cursor-pointer min-w-0";

const clasePildora = (activa: boolean) =>
  `px-3 py-1.5 text-sm rounded-lg border transition ${
    activa
      ? "bg-blue-100 text-blue-700 border-blue-300"
      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
  }`;

// 8 -> "08:00"
const textoHora = (hora: number) => `${String(hora).padStart(2, "0")}:00`;

// "2026-11-30" -> "30/11/2026"
const formatearFecha = (fecha: string) => {
  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
};

// 58000 -> "58k", 1200000 -> "1.2M" (para el texto arriba de las barras)
const formatearCorto = (valor: number) => {
  if (valor < 1000) return String(Math.round(valor));

  if (valor < 1_000_000) {
    const k = Math.round(valor / 100) / 10;
    if (k < 1000) return `${k}k`;
  }

  return `${Math.round(valor / 100_000) / 10}M`;
};

// Texto para tarjetas y tooltips: "14 ventas" o "$58.000"
const textoValor = (valor: number, queMostrar: QueMostrar) => {
  if (queMostrar === "ventas") return `${valor} ventas`;
  return `$${formatearPeso(valor)}`;
};

// =====================================================================
// COMPONENTE
// =====================================================================
const MapaCalor = () => {
  // 1. ESTADOS

  // Lo que elige el usuario (con sus valores por defecto)
  const [semanas, setSemanas] = useState("4");
  const [horaDesde, setHoraDesde] = useState(8);
  const [horaHasta, setHoraHasta] = useState(20); // 8 a 20 = 12 barras (la 20 no se incluye)
  const [diaElegido, setDiaElegido] = useState<number | "todos">("todos");
  const [queMostrar, setQueMostrar] = useState<QueMostrar>("ventas");

  // Lo que llega del backend
  const [filas, setFilas] = useState<FilaReporte[]>([]);
  const [fechaDesde, setFechaDesde] = useState(""); // ej: "2026-11-02"
  const [fechaHasta, setFechaHasta] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  // 2. PEDIR LOS DATOS AL BACKEND
  // Se ejecuta al abrir la pantalla y cada vez que cambia "semanas".
  // Las horas, el día y Ventas/Monto NO piden nada: se calculan abajo.
  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      setError("");

      try {
        const respuesta = await fetch(
          `${API_URL}/reportes-mapa-calor?semanas=${semanas}`,
        );
        const data = await respuesta.json();

        if (!respuesta.ok) {
          setError(data.mensaje || "Error al cargar el reporte");
          return;
        }

        setFilas(data.datos);
        setFechaDesde(data.desde);
        setFechaHasta(data.hasta);
      } catch {
        setError("No se pudo conectar con el servidor");
      } finally {
        setCargando(false);
      }
    };

    cargar();
  }, [semanas]);

  // 3. FUNCIONES

  // Si cambia "desde" y el "hasta" queda fuera de lo permitido, se corrige
  const cambiarHoraDesde = (valor: number) => {
    setHoraDesde(valor);
    if (horaHasta <= valor || horaHasta > valor + MAX_HORAS) {
      setHoraHasta(Math.min(valor + MAX_HORAS, 24));
    }
  };

  // 4. CÁLCULOS (se rehacen solos cada vez que cambia algo)

  // 4.1 Horas: las opciones del select "hasta" y las barras que se dibujan
  const opcionesHasta: number[] = [];
  for (let h = horaDesde + 1; h <= Math.min(horaDesde + MAX_HORAS, 24); h++) {
    opcionesHasta.push(h);
  }

  const horas: number[] = []; // ej: [8, 9, ..., 19]
  for (let h = horaDesde; h < horaHasta; h++) horas.push(h);

  // Lo que se está mirando de una fila: sus ventas o su monto
  const valorDe = (fila: FilaReporte) =>
    queMostrar === "ventas" ? fila.ventas : fila.monto;

  // 4.2 Un número por cada hora = una barra por cada hora.
  // Recorre todas las filas y suma las que son de esa hora
  // (y del día elegido, si no eligió "Todos").
  const valorPorHora = horas.map((hora) => {
    let suma = 0;

    for (const fila of filas) {
      const esDeEstaHora = fila.hora === hora;
      const esDelDiaElegido = diaElegido === "todos" || fila.dia === diaElegido;

      if (esDeEstaHora && esDelDiaElegido) {
        suma = suma + valorDe(fila);
      }
    }

    return suma;
  });

  // 4.3 Total y hora pico (la barra más alta)
  const total = valorPorHora.reduce((a, b) => a + b, 0);
  const valorMaximo = Math.max(...valorPorHora, 0);
  const indicePico = valorPorHora.indexOf(valorMaximo);
  const hayVentas = total > 0;

  // 4.4 Día más fuerte. Siempre compara los 7 días (no depende del botón).
  // totalPorDia[0] = lunes, [1] = martes ... [6] = domingo
  const totalPorDia = [0, 0, 0, 0, 0, 0, 0];

  for (const fila of filas) {
    const estaEnElHorario = fila.hora >= horaDesde && fila.hora < horaHasta;

    if (estaEnElHorario) {
      // fila.dia va de 1 a 7, pero la lista empieza en 0: por eso el "- 1"
      totalPorDia[fila.dia - 1] = totalPorDia[fila.dia - 1] + valorDe(fila);
    }
  }

  const totalDiaFuerte = Math.max(...totalPorDia);
  const indiceDiaFuerte = totalPorDia.indexOf(totalDiaFuerte);

  // "08:00 a 09:00" para la barra número i
  const textoFranja = (i: number) =>
    `${textoHora(horas[i])} a ${textoHora(horas[i] + 1)}`;

  // 4.5 Textos de la hoja
  let nombreDia = "Todos los días";
  if (diaElegido !== "todos") nombreDia = DIAS_LARGOS[diaElegido - 1];

  const tituloGrafico =
    queMostrar === "ventas"
      ? `Ventas por hora · ${nombreDia}`
      : `Monto vendido por hora · ${nombreDia}`;

  // 4.6 Mensaje que reemplaza al gráfico (vacío = se muestra el gráfico)
  let mensaje = "";
  if (error) mensaje = error;
  else if (cargando && filas.length === 0) mensaje = "Cargando reporte...";
  else if (!hayVentas) mensaje = "No hubo ventas en este período y horario.";

  // 5. PANTALLA
  return (
    <div className="bg-gray-200 p-6 min-h-screen">
      {/* CSS de impresión: oculta todo menos la hoja y la fuerza a A4 */}
      <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body * { visibility: hidden; }
          #hoja-reporte, #hoja-reporte * { visibility: visible; }
          #hoja-reporte {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: none !important;
            min-height: 0 !important;
            box-shadow: none !important;
            padding: 15mm 15mm 0 !important;
          }
          .no-imprimir { display: none !important; }
          .resumen-cards { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
          .bloque-grafico { break-inside: avoid; }
        }
      `}</style>

      {/* CONTROLES (no salen en el PDF) */}
      <div className="no-imprimir mx-auto max-w-[210mm] mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={semanas}
            onChange={(e) => setSemanas(e.target.value)}
            className={`${claseSelect} grow sm:grow-0`}
          >
            {SEMANAS_OPCIONES.map((s) => (
              <option key={s} value={s}>
                Últimas {s} semanas
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-sm text-gray-500">Horas</span>
            <select
              value={horaDesde}
              onChange={(e) => cambiarHoraDesde(Number(e.target.value))}
              className={`${claseSelect} flex-1 sm:flex-none sm:w-28`}
            >
              {HORAS_DEL_DIA.map((h) => (
                <option key={h} value={h}>
                  {textoHora(h)}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-500">a</span>
            <select
              value={horaHasta}
              onChange={(e) => setHoraHasta(Number(e.target.value))}
              className={`${claseSelect} flex-1 sm:flex-none sm:w-28`}
            >
              {opcionesHasta.map((h) => (
                <option key={h} value={h}>
                  {textoHora(h)}
                </option>
              ))}
            </select>
          </div>

          <button
            disabled={filas.length === 0 || cargando}
            type="button"
            onClick={() => window.print()}
            className="disabled:bg-gray-300 disabled:cursor-not-allowed px-4 py-1.5 rounded-lg bg-red-700 text-white text-sm whitespace-nowrap flex gap-1 justify-center w-full sm:w-auto sm:ml-auto"
          >
            <Icon name="download"></Icon>
            <span>Generar PDF</span>
          </button>
        </div>

        <span className="block mt-1 text-xs text-gray-500">
          Máximo {MAX_HORAS} horas
        </span>

        {/* Botones de día + Ventas / Monto */}
        <div className="mt-3 pt-3 border-t border-gray-300 flex flex-wrap justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setDiaElegido("todos")}
              className={clasePildora(diaElegido === "todos")}
            >
              Todos
            </button>
            {DIAS_CORTOS.map((nombre, i) => (
              <button
                key={nombre}
                type="button"
                onClick={() => setDiaElegido(i + 1)}
                className={clasePildora(diaElegido === i + 1)}
              >
                {nombre}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setQueMostrar("ventas")}
              className={clasePildora(queMostrar === "ventas")}
            >
              Ventas
            </button>
            <button
              type="button"
              onClick={() => setQueMostrar("monto")}
              className={clasePildora(queMostrar === "monto")}
            >
              Monto
            </button>
          </div>
        </div>
      </div>

      {/* LA HOJA (lo único que sale en el PDF) */}
      <section
        id="hoja-reporte"
        className="bg-white mx-auto shadow-md w-full max-w-[210mm] min-h-[297mm] p-4 sm:p-[15mm]"
      >
        {/* Encabezado */}
        <article className="flex justify-between items-end pb-3 border-b-2 border-black">
          <div>
            <img
            src="/images/aleman-market-logo.svg"
            alt="Aleman Market"
            className="h-9 mb-3 w-auto"
          />
            <h1 className="text-2xl font-bold">Ventas por hora</h1>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Período</p>
            <p className="text-sm font-medium">
              {fechaDesde
                ? `${formatearFecha(fechaDesde)} - ${formatearFecha(fechaHasta)}`
                : "-"}
            </p>
          </div>
        </article>

        {/* 3 tarjetas */}
        <article className="resumen-cards grid grid-cols-2 md:grid-cols-3 gap-3 mt-5">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500">
              {queMostrar === "ventas" ? "Ventas analizadas" : "Monto vendido"}
            </p>
            <p className="text-lg font-medium mt-1">
              {!hayVentas
                ? "-"
                : queMostrar === "ventas"
                  ? total
                  : textoValor(total, queMostrar)}
            </p>
            <p className="text-xs text-gray-500">{nombreDia}</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500">Hora pico</p>
            <p className="text-lg font-medium mt-1">
              {hayVentas ? textoFranja(indicePico) : "-"}
            </p>
            <p className="text-xs text-gray-500">
              {hayVentas ? textoValor(valorMaximo, queMostrar) : "Sin datos"}
            </p>
          </div>

          <div className="bg-blue-100 col-span-2 md:col-span-1 rounded-lg p-3">
            <p className="text-xs font-semibold text-blue-600">Día más fuerte</p>
            <p className="text-lg text-blue-700 font-medium mt-1">
              {totalDiaFuerte > 0 ? DIAS_LARGOS[indiceDiaFuerte] : "-"}
            </p>
            <p className="text-xs font-semibold text-blue-600">
              {totalDiaFuerte > 0
                ? textoValor(totalDiaFuerte, queMostrar)
                : "Sin datos"}
            </p>
          </div>
        </article>

        {/* Gráfico de barras */}
        <section className="bloque-grafico mt-6">
          <h2 className="text-sm font-bold mb-1">{tituloGrafico}</h2>
          <p className="text-xs text-gray-500">
            Cada barra suma lo vendido en esa hora durante todo el período. La
            barra azul es la hora más fuerte.
          </p>

          {mensaje ? (
            <div
              className={`border border-dashed border-gray-300 rounded-lg p-8 text-center text-sm my-4 ${
                error ? "text-red-600" : "text-gray-500"
              }`}
            >
              {mensaje}
            </div>
          ) : (
            <div className={`mt-4 ${cargando ? "opacity-50" : ""}`}>
              {/* Las barras */}
              <div className="flex items-end gap-1.5 h-[220px] border-b border-gray-300">
                {valorPorHora.map((valor, i) => {
                  const esPico = i === indicePico;
                  // Altura proporcional a la barra más alta (mínimo 2px si hay ventas)
                  const alto =
                    valor > 0
                      ? Math.max(
                          Math.round((valor / valorMaximo) * ALTO_MAXIMO_BARRA),
                          2,
                        )
                      : 0;

                  return (
                    <div
                      key={horas[i]}
                      title={`${textoFranja(i)}: ${textoValor(valor, queMostrar)}`}
                      className="flex-1 min-w-0 h-full flex flex-col items-center justify-end"
                    >
                      {/* Número arriba de la barra */}
                      <span
                        className={`text-[11px] mb-0.5 h-4 ${
                          esPico ? "text-gray-900 font-medium" : "text-gray-500"
                        }`}
                      >
                        {valor > 0
                          ? queMostrar === "ventas"
                            ? valor
                            : `$${formatearCorto(valor)}`
                          : ""}
                      </span>
                      <div
                        style={{ height: `${alto}px` }}
                        className={`w-full max-w-[40px] rounded-t ${
                          esPico ? "bg-blue-600" : "bg-gray-300"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Las horas debajo (08:00, 09:00...) */}
              <div className="flex gap-1.5 mt-1.5">
                {horas.map((h) => (
                  <div
                    key={h}
                    className="flex-1 min-w-0 text-[10px] text-gray-500 text-center"
                  >
                    <span className="sm:hidden">
                      {String(h).padStart(2, "0")}
                    </span>
                    <span className="hidden sm:inline">{textoHora(h)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </section>
    </div>
  );
};

export default MapaCalor;