import React from 'react';
import '../../css/colores.css';

const ArqueoCaja = () => {
    return (
        <div className='mx-8 p-6'>
            <section>
                <article>
                    <h1 className='text-lg pb-3 font-bold border-b border-gray-300 text-gray-800'>Arqueo de caja</h1>
                </article>
                <article className='flex justify-between mb-8 border-b py-3 border-gray-300'>
                    <div>
                        <span>Turno de Esteban - </span>
                        <span>abierto a las 09:02</span>
                    </div>
                    <div>
                        <span className='estado-caja-topbar text-xs rounded-lg px-2 py-1'>Caja abierta</span>
                    </div>
                </article>
                <article className='grid grid-cols-2 sm:grid-cols-3 gap-2 pb-3 border-b border-gray-300'>
                    <div className='rounded-lg bg-gray-50 flex flex-col p-4'>
                        <span className='text-sm mb-1 text-gray-700 font-medium'>Fondo inicial</span>
                        <span className='font-medium text-lg'>$5.000</span>
                    </div>
                    <div className='rounded-lg bg-gray-50 flex flex-col p-4'>
                        <span className='text-sm mb-1 text-gray-700 font-medium'>Ventas del turno</span>
                        <span className='font-medium text-lg mb-2'>$42.000</span>
                    </div>
                    <div className='rounded-lg bg-gray-50 flex flex-col p-4 sm:col-span-1 col-span-2'>
                        <span className='text-sm mb-1 text-gray-700 font-medium'>Efectivo esperado</span>
                        <span className='font-medium text-lg mb-2'>$30.000</span>
                    </div>
                </article>
                <article className='mt-3 border-b border-gray-300 pb-3'>
                    <div className='flex justify-between  font-medium'>
                        <span className='text-gray-600'>Ventas en efectivo</span>
                        <span>$25.000</span>
                    </div>
                    <div className='flex justify-between mt-2 font-medium'>
                        <span className='text-gray-600'>Ventas en transferencia</span>
                        <span>$7.000</span>
                    </div>
                    <div className='flex justify-between mt-2 font-medium'>
                        <span className='text-gray-600'>Ventas anuladas</span>
                        <span className='text-red-600'>-$8.000</span>
                    </div>
                </article>
                <article className='flex justify-between mt-2 font-medium text-lg'>
                    <span className='text-gray-600'>Total en caja (efectivo)</span>
                    <span>$30.000</span>
                </article>
            </section>
        </div>
    );
};

export default ArqueoCaja;