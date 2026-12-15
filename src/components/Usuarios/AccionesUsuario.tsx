import { useNavigate } from "react-router-dom";
import Icon from "../../common/Icon";
import type { UsuariosData } from "./GrillaUsuarios";
import "../../css/colores.css";

type Props = {
  row: UsuariosData;
  onEliminar: (id: number) => void;
};

const AccionesUsuario = ({ row, onEliminar }: Props) => {
  const navigate = useNavigate();
  const baseBtn = "flex items-center gap-1 text-sm rounded-md p-2";

  return (
    <div className="flex gap-1">
      <button
        type="button"
        title="Editar (aquí también se inhabilita)"
        onClick={() => navigate(`/usuarioABM/${row.id}`)}
        className={`amarillo-grilla ${baseBtn}`}
      >
        <Icon name="editar" className="w-4 h-4" />
      </button>


    </div>
  );
};

export default AccionesUsuario;


/*       <button
        type="button"
        title="Eliminar usuario"
        onClick={() => {
          if (confirm(`¿Eliminar a ${row.nombre}?`)) onEliminar(row.id);
        }}
        className={`rojo-grilla text-white ${baseBtn}`}
      >
        <Icon name="cerrar" className="w-4 h-4" />
      </button> */