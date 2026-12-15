import React from "react";
import "../../../css/colores.css";

const DetallesCajas = () => {
  return (
    <div>
      <section className="m-4">
        <article>
          <a href="/historial-caja" className="text-blue-700 text-sm">
            Volver al historial
          </a>
        </article>
        <article className="flex items-center justify-between">
          <div className="flex flex-col py-5">
            <span className="text-lg font-medium">Turno de Esteban</span>
            <span className="text-xs text-gray-500 font-medium">
              17 de Agosto, 09:02 - 18:15
            </span>
          </div>
          <div>
            <span className="estado-caja-topbar text-xs rounded-lg px-2 py-1 font-medium">
              Sin diferencia
            </span>
          </div>
        </article>
        <article>
          <article className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-3 border-b border-gray-300">
            <div className="rounded-lg bg-gray-50 flex flex-col p-4">
              <span className="text-sm mb-1 text-gray-700 font-medium">
                Fondo inicial
              </span>
              <span className="font-medium text-lg">$5.000</span>
            </div>
            <div className="rounded-lg bg-gray-50 flex flex-col p-4">
              <span className="text-sm mb-1 text-gray-700 font-medium">
                Ventas del turno
              </span>
              <span className="font-medium text-lg mb-2">$42.000</span>
            </div>
            <div className="rounded-lg bg-gray-50 flex flex-col p-4 sm:col-span-1 col-span-2">
              <span className="text-sm mb-1 text-gray-700 font-medium">
                Efectivo esperado
              </span>
              <span className="font-medium text-lg mb-2">$30.000</span>
            </div>
          </article>
        </article>
      </section>
      <section>
        <article className="flex flex-col mx-4 text-sm">
            <span className="font-semibold mb-3">Ventas por metodo de pago</span>
            <div className="flex justify-between border-b border-gray-300 py-2 text-gray-500">
                <span>Ventas en efectivo</span>
                <span>$25.000</span>
            </div>
            <div className="flex justify-between text-sm border-b border-gray-300 py-2 text-gray-500">
                <span>Ventas con transferencia</span>
                <span>$10.000</span>
            </div>
            <div className="flex justify-between text-red-600 text-sm py-2">
            <span>Ventas anuladas</span>
            <span>-$8.000</span>
            </div>
            <div className="flex justify-between text-sm py-1 px-2 rounded-lg font-medium estado-caja-topbar">
                <span>Total en efectivo (sistema)</span>
                <span>$30.000</span>
            </div>
        </article>
      </section>
      <section className="m-4">
        <article className="flex justify-between border-b border-gray-300">
            <span className="text-sm font-semibold mb-3">Efectivo contado por denominación</span>
            <a className="text-blue-700 text-sm" href="/ventas-turno">Ver 14 ventas del turno</a>
        </article>
        <article className="py-2">
            <div className="text-sm flex justify-between text-gray-500 border-b border-gray-300 py-2">
                <span>Billetes $20.000 x 10</span>
                <span>$200.000</span>
            </div>
            <div className="text-sm flex justify-between text-gray-500 border-b border-gray-300 py-2">
                <span>Billetes $10.000 x 10</span>
                <span>$100.000</span>
            </div>
            <div className="text-sm flex justify-between text-gray-500 border-b border-gray-300 py-2">
                <span>Billetes $2.000 x 5</span>
                <span>$10.000</span>
            </div>
            <div className="text-sm flex justify-between text-gray-500 border-b border-gray-300 py-2">
                <span>Billetes $1.000 x 10</span>
                <span>$10.000</span>
            </div>
            <div className="text-sm flex justify-between text-gray-500 py-2">
                <span>Monedas / otros</span>
                <span>$0</span>
            </div>
            <div className="estado-caja-topbar rounded-lg px-2 py-1 mt-2 font-medium flex justify-between text-sm">
                <span>Efectivo contado (fisico)</span>
                <span>$330.000</span>
            </div>
            <div className="mt-4">
                <span className="font-semibold text-sm">Nota de cierre</span>
                <p className="text-gray-500 text-sm">Sin observaciones.</p>
            </div>
        </article>
      </section>
    </div>
  );
};

export default DetallesCajas;
