import React from "react";
import Icon from "../../common/Icon";
import "../../css/colores.css";
import { useNavigate } from "react-router-dom";
import { exportarExcel } from "../../utils/ExportarExcelPrductos";
import { calcularEstado } from "../../utils/estadoStock";

const exportarListadoProductos = () => {
  const todos = JSON.parse(localStorage.getItem("productos") || "[]");

  const productos = todos
    .filter((p: any) => p.eliminado !== true)
    .map((p: any) => ({ ...p, estado: calcularEstado(p) }));

  // Los que no tienen "Con stock", los de menos stock primero
  const aReponer = productos
    .filter((p: any) => p.estado !== "Con stock")
    .sort((a: any, b: any) => a.stock - b.stock);

  const columnas = [
    { titulo: "Código", clave: "codigo", ancho: 12 },
    { titulo: "Producto", clave: "nombre", ancho: 28 },
    { titulo: "Categoría", clave: "categoria", ancho: 16 },
    { titulo: "Proveedor", clave: "proveedor", ancho: 20 },
    {
      titulo: "Costo",
      clave: "precioCosto",
      ancho: 12,
      formato: "moneda" as const,
    },
    {
      titulo: "Precio venta",
      clave: "precioVenta",
      ancho: 14,
      formato: "moneda" as const,
    },
    { titulo: "Stock", clave: "stock", ancho: 8, formato: "numero" as const },
    {
      titulo: "Estado",
      clave: "estado",
      ancho: 12,
      formato: "estado" as const,
    },
  ];

  exportarExcel("listado-de-productos.xlsx", [
    {
      nombre: "Todos los productos",
      titulo: "Listado de productos",
      columnas,
      filas: productos,
      enlace: {
        texto: `Ver productos a reponer (${aReponer.length}) →`,
        hoja: "A reponer",
      },
    },
    {
      nombre: "A reponer",
      titulo: "Productos a reponer",
      columnas,
      filas: aReponer,
      enlace: {
        texto: "← Volver al listado completo",
        hoja: "Todos los productos",
      },
    },
  ]);
};
const Reportes = () => {
  const navigate = useNavigate();

  return (
    <div className="mx-8 p-6">
      <section>
        <article className=" border-b border-gray-300 pb-3">
          <h1 className="text-lg text-gray-800 font-bold">Reportes</h1>
          <p className="text-gray-700 text-sm">
            Generá informes en PDF o exportalos a Excel.
          </p>
        </article>
        <article className="py-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
          <section className=" bg-white border-gray-400 border rounded-lg p-4">
            <div className="flex justify-between items-center">
              <div className="text-blue-600">
                <Icon name="chart-pie"></Icon>
              </div>
              <span className="rojo-apagado px-2 py-1 rounded-lg text-xs font-medium">
                PDF
              </span>
            </div>
            <div className="flex flex-col pt-3">
              <div className="flex gap-2 items-center">
                <h2 className="text-sm font-bold">Rentabilidad de ventas</h2>

              </div>
              <p className="text-xs text-gray-600 font-medium">
                Margen bruto y neto, ranking de productos mas rentables
              </p>
              <button
                onClick={() => navigate("/reportes/rentabilidad")}
                className="mt-2 rounded-lg px-2 py-1 text-xs font-medium border border-gray-500 flex gap-1 items-center whitespace-nowrap hover:bg-gray-900 hover:text-white transition hover:border-gray-900 mr-auto"
              >
                <Icon name="download"></Icon>
                Generar PDF
              </button>
            </div>
          </section>


          <section className=" bg-white border-gray-400 border rounded-lg p-4">
            <div className="flex justify-between items-center">
              <Icon name="fuego"></Icon>
              <span className="rojo-apagado px-2 py-1 rounded-lg text-xs font-medium">
                PDF
              </span>
            </div>
            <div className="flex flex-col pt-3">
              <div className="flex gap-2 items-center">
                <h2 className="text-sm font-bold">Mapa de calor horario</h2>

              </div>
              <p className="text-xs text-gray-600 font-medium">
                Horas y dias con mas ventas.
              </p>
              <button
                onClick={() => navigate("/reportes/mapaCalor")}
                className="mt-2 rounded-lg px-2 py-1 text-xs font-medium border border-gray-500 flex gap-1 items-center whitespace-nowrap hover:bg-gray-900 hover:text-white transition hover:border-gray-900 mr-auto"
              >
                <Icon name="download"></Icon>
                Generar PDF
              </button>
            </div>
          </section>
           {/*<section className=" bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <div className="text-blue-700">
                <Icon name="producto"></Icon>
              </div>
              <span className="estado-caja-topbar px-2 py-1 rounded-lg text-xs font-medium">
                EXCEL
              </span>
            </div>
            <div className="flex flex-col pt-3">
              <div className="flex gap-2 items-center">
                <h2 className="text-sm font-bold">Listado de productos</h2>
                <button className="text-cyan-700  transition">
                  <Icon name="information"></Icon>
                </button>
              </div>
              <p className="text-xs text-gray-600 font-medium">
                Catalogo completo con precios, costos y stock actual.
              </p>
              <button
                onClick={exportarListadoProductos}
                className="mt-2 rounded-lg px-2 py-1 text-xs font-medium border border-gray-500 flex gap-1 items-center whitespace-nowrap hover:bg-gray-900 hover:text-white transition hover:border-gray-900 mr-auto"
              >
                <Icon name="download"></Icon>
                Exportar Excel
              </button>
            </div>
          </section>*/}
        </article>
      </section>
    </div>
  );
};

export default Reportes;
