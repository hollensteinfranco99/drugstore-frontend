import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../common/Icon";
import GrillaUsuarios, { type UsuariosData } from "./GrillaUsuarios";
import { CARGOS } from "../../utils/validarUsuario";
import { API_URL } from "../../config";
import toast from "react-hot-toast";

async function obtenerUsuarios(
  pagina: number,
  limite: number,
  busqueda: string,
  cargo: string,
  estado: string,
) {
  // Arma la parte de la URL que va después del "?"
  // Resultado: pagina=1&limite=10&busqueda=lucia&cargo=todo&estado=todo
  const params = new URLSearchParams({
    pagina: String(pagina),
    limite: String(limite),
    busqueda: busqueda.trim(),
    cargo,
    estado,
  });

  const respuesta = await fetch(`${API_URL}/usuarios?${params}`);

  // Si el backend respondió con error (400, 500, etc.), cortamos acá
  if (!respuesta.ok) throw new Error("Error al obtener los usuarios");

  // El backend ya devuelve { datos, total }, filtrado y paginado.
  // No hay nada más que procesar.
  return respuesta.json();
}

const UsuarioConsulta = () => {
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [cargo, setCargo] = useState("todo");
  // Por defecto solo se ven los habilitados; el select permite ver el resto
  const [estado, setEstado] = useState("habilitado");

  const [pagina, setPagina] = useState(1);
  const [limite, setLimite] = useState(10);
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState<{
    datos: UsuariosData[];
    total: number;
  }>({ datos: [], total: 0 });
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      try {
        const respuesta = await obtenerUsuarios(
          pagina,
          limite,
          busqueda,
          cargo,
          estado,
        );
        setResultado(respuesta);
      } catch (error) {
        // Servidor apagado o error del backend
        console.error(error);
        setResultado({ datos: [], total: 0 });
      } finally {
        // Se ejecuta siempre, haya error o no
        setCargando(false);
      }
    };
    cargar();
  }, [pagina, limite, busqueda, cargo, estado, recarga]);

  const cambiarLimite = (nuevoLimite: number) => {
    setLimite(nuevoLimite);
    setPagina(1);
  };

  // Borrado lógico en "usuarios"
  const eliminar = async (id: number) => {
  try {
    const respuesta = await fetch(`${API_URL}/usuarios/${id}`, {
      method: "DELETE",
    });

    if (!respuesta.ok) {
      const { mensaje } = await respuesta.json();
      toast.error(mensaje || "No se pudo eliminar el usuario.");
      return;
    }

    toast.success("Usuario eliminado");

    // Le suma 1 a "recarga": como está en las dependencias del useEffect,
    // dispara de nuevo la consulta y el usuario eliminado desaparece
    setRecarga((r) => r + 1);
  } catch (error) {
    console.error(error);
    toast.error("No se pudo conectar con el servidor.");
  }
};

  const buscar = () => {
    setBusqueda(textoBusqueda);
    setPagina(1);
  };

  return (
    <div>
      <section className="mx-auto w-full max-w-4xl">
        <article className="px-4 flex justify-between">
          <div>
            <span className="text-xs text-gray-600 font-semibold">
              Administracion
            </span>
            <h1 className="text-lg font-bold">Usuarios</h1>
          </div>
          <div>
            <Link
              to="/usuarioABM"
              className="bg-black rounded-md border text-white text-sm px-2 py-1 flex-nowrap flex items-center gap-1"
            >
              <Icon className="h-4 w-4" name="suma" /> Nuevo usuario
            </Link>
          </div>
        </article>

        <article
  aria-label="buscador"
  className="grid grid-cols-4 md:grid-cols-[1fr_auto_11rem_11rem] gap-1 my-2"
>
  <div className="relative col-span-3 md:col-span-1">
    <Icon
      name="buscar"
      className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
    />
    <input
      type="text"
      placeholder="Buscar por nombre, DNI o email"
      className="bg-white w-full h-full pl-9 pr-3 py-2 rounded-lg border border-gray-400 text-sm"
      value={textoBusqueda}
      onChange={(e) => setTextoBusqueda(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && buscar()}
    />
  </div>
  <div className="col-span-1">
    <button
      type="button"
      onClick={buscar}
      className="bg-black rounded-md border text-white text-sm px-3 py-2"
    >
      Buscar
    </button>
  </div>
  <div className="col-span-2 md:col-span-1">
    <select
      name="cargo"
      id="cargo"
      value={cargo}
      onChange={(e) => {
        setCargo(e.target.value);
        setPagina(1);
      }}
      className="w-full border bg-white border-gray-400 rounded-lg px-3 py-2 text-sm text-gray-700 cursor-pointer"
    >
      <option value="todo">Todos los cargos</option>
      {CARGOS.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  </div>
  <div className="col-span-2 md:col-span-1">
    <select
      name="estado"
      id="estado"
      value={estado}
      onChange={(e) => {
        setEstado(e.target.value);
        setPagina(1);
      }}
      className="w-full border bg-white border-gray-400 rounded-lg px-3 py-2 text-sm text-gray-700 cursor-pointer"
    >
      <option value="habilitado">Habilitado</option>
      <option value="inhabilitado">Inhabilitado</option>
    </select>
  </div>
</article>

        <article className="my-4 rounded-lg border border-gray-400">
          <GrillaUsuarios
            datos={resultado.datos}
            total={resultado.total}
            cargando={cargando}
            pagina={pagina}
            limite={limite}
            onCambiarPagina={setPagina}
            onCambiarLimite={cambiarLimite}
            onEliminar={eliminar}
          />
        </article>
      </section>
    </div>
  );
};

export default UsuarioConsulta;