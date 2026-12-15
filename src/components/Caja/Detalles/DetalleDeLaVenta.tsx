import React from 'react';
import GrillaDetalleVenta from '../../GrillaDetalleVenta.tsx/GrillaDetalleVenta';
import DataTable, { type TableColumn } from "react-data-table-component";
import Icon from "../../../common/Icon";
import '../../../css/colores.css';

const DetalleDeLaVenta = () => {


    return (
        <div>
            <section className='m-4'>
                <article className='py-5'>
                <a href='ventas-turno' className='text-blue-600 text-sm'>Volver a ventas del turno</a>
                </article>
                <article className='flex justify-between items-center'>
                    <div>
                    <h1 className='text-lg font-medium'>Ventas #491</h1>
                    <span className='text-xs text-gray-500'>17 de Agosto, 10:05 - Vendedor: Esteban</span>
                    </div>
                    <div>
                        <span className='rounded-lg px-2 py-1 text-xs estado-caja-topbar'>Efectivo</span>
                    </div>
                </article>
            </section>
            <section>
              <GrillaDetalleVenta></GrillaDetalleVenta>
            </section>
        </div>
    );
};

export default DetalleDeLaVenta;