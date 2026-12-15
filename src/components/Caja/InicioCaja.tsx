import React from 'react';
import '../../css/colores.css';

const InicioCaja = () => {
    return (
        <div className='mx-5 p-8 rounded-xl'>
            <section>
                <article className='flex justify-between border-b border-gray-300 pb-2'>
                    <div className=''>
                <h1 className='font-medium text-lg text-gray-800'>Abrir caja</h1>
                <p className='text-sm text-gray-400'>Conta el efectivo que hay en la caja antes de empezar</p>
                    </div>
                    <div>
                    <p className='text-xs font-medium rounded-lg py-1 px-2 rojo-apagado text-white'>Caja cerrada</p>
                    </div>
                </article>
                <article>
                    <div className='mt-5 pt-5 mb-2'>
                    <span className='text-sm font-medium'>Vendedor</span>
                    
                    <input className='w-full px-3 py-2 text-sm sm:py-2.5 sm:text-base border border-gray-300
                    rounded-lg text-gray-900' placeholder='Esteban' disabled type="text" />
                    </div>
                    <div className='mb-2'>
                        <span className='font-medium text-sm'>Monto inicial en efectivo</span>
                        <input className='w-full px-3 py-2 text-sm sm:py-2.5 sm:text-base border border-gray-300 rounded-lg
                        text-gray-900' type="number" placeholder='$ 0' />
                        <p className='text-xs text-gray-400 mt-1'>Es el fondo fijo con el que arrancas, el que vas a devolver a caja al cerrar</p>
                    </div>
                    <div className='mb-2'>
                        <span className='text-sm font-medium'>Observaciones (opcional)</span>
                        <textarea className='w-full px-3 py-2 text-sm sm:py-2.5 sm:text-base border border-gray-300 rounded-lg
                        text-gray-900' name="observaciones" placeholder='Ej: faltan billetes de menor denominacion' id=""></textarea>
                    </div>
                    <div>
                        <button className='bg-black p-2 text-white rounded-lg w-full'>Abrir caja</button>
                    </div>
                </article>
            </section>
        </div>
    );
};

export default InicioCaja;