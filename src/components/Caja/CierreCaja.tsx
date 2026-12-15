import React from "react";

const CierreCaja = () => {
  return (
    <div>
      <section className="mx-5 flex flex-col ">
        <article className="flex flex-col">
          <span className="text-xs text-gray-500 mb-4">PASO 1 DE 1</span>
          <h1 className="text-gray-800">Cerrar caja - arqueo de efectivo</h1>
          <p className="text-xs text-gray-400 font-medium">
            Contá el efectivo fisico que hay en la caja ahora y anotalo por
            denominación
          </p>
        </article>

        <article className="mt-7 mb-2">
          {/* Hacer un ciclo para evitar hacer mucho codigo */}
          <div className="flex flex-col sm:flex-row sm:gap-3 sm:items-center mt-2 border-t border-gray-200 pt-2">
            {/* Este wrapper solo existe para mobile */}
            <div className="flex justify-between sm:contents">
              <span className="whitespace-nowrap text-sm sm:w-35">
                Billetes $20.000
              </span>
              {/* Subtotal duplicado, visible solo en mobile */}
              <span className="whitespace-nowrap text-xs sm:hidden">
                $ 0.00
              </span>
            </div>

            <input
              className="w-full sm:w-lg text-sm rounded-lg py-1 px-2 border border-gray-400 my-2 sm:my-0"
              type="number"
              placeholder="$ 0"
            />

            {/* Subtotal real, oculto en mobile, visible en desktop */}
            <span className="hidden sm:inline whitespace-nowrap text-xs">
              $ 0.00
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:gap-3 sm:items-center mt-2 border-t border-gray-200 pt-2">
            {/* Este wrapper solo existe para mobile */}
            <div className="flex justify-between sm:contents">
              <span className="whitespace-nowrap text-sm sm:w-35">
                Billetes $10.000
              </span>
              {/* Subtotal duplicado, visible solo en mobile */}
              <span className="whitespace-nowrap text-xs sm:hidden">
                $ 0.00
              </span>
            </div>

            <input
              className="w-full sm:w-lg text-sm rounded-lg py-1 px-2 border border-gray-400 my-2 sm:my-0"
              type="number"
              placeholder="$ 0"
            />

            {/* Subtotal real, oculto en mobile, visible en desktop */}
            <span className="hidden sm:inline whitespace-nowrap text-xs">
              $ 0.00
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:gap-3 sm:items-center mt-2 border-t border-gray-200 pt-2">
            {/* Este wrapper solo existe para mobile */}
            <div className="flex justify-between sm:contents">
              <span className="whitespace-nowrap text-sm sm:w-35">
                Billetes $2.000
              </span>
              {/* Subtotal duplicado, visible solo en mobile */}
              <span className="whitespace-nowrap text-xs sm:hidden">
                $ 0.00
              </span>
            </div>

            <input
              className="w-full sm:w-lg text-sm rounded-lg py-1 px-2 border border-gray-400 my-2 sm:my-0"
              type="number"
              placeholder="$ 0"
            />

            {/* Subtotal real, oculto en mobile, visible en desktop */}
            <span className="hidden sm:inline whitespace-nowrap text-xs">
              $ 0.00
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:gap-3 sm:items-center mt-2 border-t border-gray-200 pt-2">
            {/* Este wrapper solo existe para mobile */}
            <div className="flex justify-between sm:contents">
              <span className="whitespace-nowrap text-sm sm:w-35">
                Billetes $1.000
              </span>
              {/* Subtotal duplicado, visible solo en mobile */}
              <span className="whitespace-nowrap text-xs sm:hidden">
                $ 0.00
              </span>
            </div>

            <input
              className="w-full sm:w-lg text-sm rounded-lg py-1 px-2 border border-gray-400 my-2 sm:my-0"
              type="number"
              placeholder="$ 0"
            />

            {/* Subtotal real, oculto en mobile, visible en desktop */}
            <span className="hidden sm:inline whitespace-nowrap text-xs">
              $ 0.00
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:gap-3 sm:items-center mt-2 border-t border-gray-200 pt-2">
            {/* Este wrapper solo existe para mobile */}
            <div className="flex justify-between sm:contents">
              <span className="whitespace-nowrap text-sm sm:w-35">
                Monedas / otros
              </span>
              {/* Subtotal duplicado, visible solo en mobile */}
              <span className="whitespace-nowrap text-xs sm:hidden">
                $ 0.00
              </span>
            </div>

            <input
              className="w-full sm:w-lg text-sm rounded-lg py-1 px-2 border border-gray-400 my-2 sm:my-0"
              type="number"
              placeholder="$ 0"
            />

            {/* Subtotal real, oculto en mobile, visible en desktop */}
            <span className="hidden sm:inline whitespace-nowrap text-xs">
              $ 0.00
            </span>
          </div>

          <div className="flex flex-row sm:gap-3 justify-between sm:items-center mt-2 border-t border-gray-200 pt-2 text-green-700 font-bold">
            <span className="whitespace-nowrap text-sm sm:w-full">
              Efectivo contado
            </span>
            <div className=" w-full text-end sm:text-center">
              <span className="text-sm">$0.00</span>
            </div>
          </div>
        </article>
        <article className="mt-2">
          <div>
            <textarea
              className="w-full text-sm rounded-lg py-5 px-2 border border-gray-400 my-2 sm:my-0" placeholder="Ej: faltante por vuelto mal dado en venta #502"
              name="observaciones"
              id=""
            ></textarea>
          </div>
          <div>
            <button className="rojo text-white rounded-lg py-2 w-full">Confirmar cierre</button>
          </div>
        </article>
      </section>
    </div>
  );
};

export default CierreCaja;
