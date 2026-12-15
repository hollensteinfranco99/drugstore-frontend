import React, { Fragment } from "react";
import "../../css/PanelTareasAdmin.css";
import Icon from "../../common/Icon";
import GraficoVentas from "./GraficoVentas";
import GraficoCategorias from "./GraficoCategorias";
import GraficoTopProductos from "./GraficoTopProductos";
import FormaPago from "./FormaPago";
import TarjetasResumen from "./TarjetaResumen";
import BuscadorProductos from "./BuscarProductos";
import { Link } from "react-router-dom";
import "../../css/colores.css";

const PanelTareasAdmin = () => {
  return (
    <Fragment>
      <section className="flex gap-3 mb-4">
        <Link
          to="/vender"
          aria-label="Vender"
          className="shrink-0 md:flex-1 text-black border border-gray-300 rounded-lg px-3 py-3 font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-all md:px-4 md:text-base lg:text-lg"
        >
          <Icon name="carrito" className="w-5 h-5 img-color" />
          <span className="hidden md:inline">Vender</span>
        </Link>
        <BuscadorProductos />
      </section>

      <TarjetasResumen />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-4">
        <article className="md:col-span-2 bg-white border border-gray-200 rounded-lg p-4">
          <GraficoVentas />
        </article>

        <article className="bg-white border border-gray-200 rounded-lg p-4">
          <GraficoCategorias />
        </article>

        <article className="md:col-span-2 bg-white border border-gray-200 rounded-lg p-4">
          <GraficoTopProductos />
        </article>

        <article className="bg-white border border-gray-200 rounded-lg p-4">
          <FormaPago />
        </article>
      </section>
    </Fragment>
  );
};

export default PanelTareasAdmin;
