  import React, { useEffect, useState } from "react";
  import { useNavigate, useParams } from "react-router-dom";
  import Icon from "../../common/Icon";
  import {
    CARGOS,
    CARGO_SIN_ACCESO,
    validarUsuario,
  } from "../../utils/validarUsuario";
  import { formatearTexto } from "../../utils/formatearTexto";
  import { API_URL } from "../../config";
  import "../../css/colores.css";
  import toast from "react-hot-toast";

  const FORM_VACIO = {
    nombre: "",
    dni: "",
    telefono: "",
    domicilio: "",
    fechaIngreso: "",
    cargo: "",
    estado: "habilitado",
    email: "",
    password: "",
    repetirPassword: "",
  };

  // Estilos que se repiten en todos los campos
  const claseEtiqueta = "text-xs text-gray-600 font-semibold";
  const claseInput =
    "bg-white border border-gray-400 rounded-lg px-3 py-1.5 text-sm text-gray-700";
  const claseError = "text-xs text-red-600 mt-1";

  const UsuarioABM = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const esEdicion = id !== undefined;

    const [form, setForm] = useState<any>(FORM_VACIO);
    const [errores, setErrores] = useState<Record<string, string>>({});
    const [cargando, setCargando] = useState<boolean>(esEdicion);

    // ¿Ya tenía email y contraseña antes de editar?
    // Un cadete que pasa a vendedor no: en ese caso la contraseña es obligatoria.
    const [teniaAcceso, setTeniaAcceso] = useState(false);

    // Solo quienes usan el sistema necesitan email y contraseña
    const pideAcceso = form.cargo !== "" && form.cargo !== CARGO_SIN_ACCESO;
    // Un cadete no usa el sistema, así que no puede quedar habilitado
    const cadeteHabilitado =
      form.cargo === CARGO_SIN_ACCESO && form.estado === "habilitado";



      
    const cargarUsuario = async (idUsuario: string) => {
      setCargando(true);

      try {
        const respuesta = await fetch(`${API_URL}/usuarios/${idUsuario}`);

        // No existe, está eliminado o el id es inválido
        if (!respuesta.ok) {
          navigate("/usuarios", { replace: true });
          return;
        }

        const usuario = await respuesta.json();

        // La contraseña nunca se carga en el formulario.
        // Un cadete no tiene email (llega null): lo pasamos a "" para el input.
        setForm({
          ...usuario,
          email: usuario.email ?? "",
          password: "",
          repetirPassword: "",
        });
        setTeniaAcceso(Boolean(usuario.email));
        setCargando(false);
      } catch (error) {
        console.error(error);
        navigate("/usuarios", { replace: true });
      }
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Validar. Contraseña obligatoria si no tenía una guardada
    const nuevos = validarUsuario(form, !teniaAcceso);
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    // 2. Armar lo que se envía (repetirPassword no se envía).
    //    Si es cadete, el servidor ignora email y contraseña.
    const datos = {
      nombre: formatearTexto(form.nombre),
      dni: form.dni.trim(),
      telefono: form.telefono.trim(),
      domicilio: form.domicilio.trim(),
      fechaIngreso: form.fechaIngreso,
      cargo: form.cargo,
      estado: form.estado,
      email: form.email.trim(),
      password: form.password,
    };

    // 3. Alta o edición: cambia el método y la URL
    const url = esEdicion ? `${API_URL}/usuarios/${id}` : `${API_URL}/usuarios`;
    const metodo = esEdicion ? "PUT" : "POST";

    try {
      const respuesta = await fetch(url, {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });

      // DNI o email repetido: el servidor dice en qué campo
      if (respuesta.status === 409) {
        const { campo, mensaje } = await respuesta.json();
        setErrores({ [campo]: mensaje });
        return;
      }

      // El usuario ya no existe (lo eliminaron mientras lo editabas)
      if (respuesta.status === 404) {
        toast.error("El usuario ya no existe.");
        navigate("/usuarios", { replace: true });
        return;
      }

      // Cualquier otro error
      if (!respuesta.ok) {
        const { mensaje } = await respuesta.json();
        toast.error(mensaje || "Ocurrió un error.");
        return;
      }

      // 4. Todo bien
      setErrores({});
      toast.success(esEdicion ? "Usuario actualizado" : "Usuario guardado");
      navigate("/usuarios");
    } catch (error) {
      console.error(error);
      toast.error("No se pudo conectar con el servidor.");
    }
  };

    useEffect(() => {
      // ALTA: formulario vacío, nada que pedir
      if (id === undefined) {
        setForm(FORM_VACIO);
        setCargando(false);
        return;
      }
      cargarUsuario(id);
    }, [id]);



    // Mientras se carga el usuario a editar
    if (cargando) return <p className="text-sm text-gray-600">Cargando...</p>;

    return (
      <div>
        <form onSubmit={handleSubmit} noValidate>
          <section className="mx-auto w-full max-w-3xl">
            {/* ============================== Encabezado =================== */}
            <article className="flex justify-between">
              <div>
                <span className={claseEtiqueta}>Usuarios</span>
                <h1 className="text-lg font-bold">
                  {esEdicion ? "Editar usuario" : "Nuevo usuario"}
                </h1>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => navigate("/usuarios")}
                  className="rounded-md border border-gray-400 text-gray-800 hover:bg-gray-50 transition-all text-sm px-2 py-1 flex-nowrap flex items-center gap-1"
                >
                  <Icon name="cerrar" /> Cerrar
                </button>
              </div>
            </article>

            {/* ============================== Datos personales =================== */}
            <article
              className="pt-8 grid grid-cols-6 gap-2 border-b border-gray-400 pb-6"
              aria-label="datos-personales"
            >
              <div className="pb-4 pt-2 border-t text-gray-300 col-span-6">
                <span className="text-sm font-bold text-black">
                  Datos personales
                </span>
              </div>

              <div className="flex flex-col col-span-6">
                <span className={claseEtiqueta}>Nombre completo</span>
                <input
                  className={claseInput}
                  type="text"
                  placeholder="Lucia Gomez"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                />
                {errores.nombre && <p className={claseError}>{errores.nombre}</p>}
              </div>

              <div className="flex flex-col col-span-6 md:col-span-3">
                <span className={claseEtiqueta}>DNI</span>
                <input
                  className={claseInput}
                  type="text"
                  placeholder="35920999"
                  value={form.dni}
                  onChange={(e) => setForm({ ...form, dni: e.target.value })}
                />
                {errores.dni && <p className={claseError}>{errores.dni}</p>}
              </div>

              <div className="flex flex-col col-span-6 md:col-span-3">
                <span className={claseEtiqueta}>Teléfono</span>
                <input
                  className={claseInput}
                  type="text"
                  placeholder="3815578922"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                />
                {errores.telefono && (
                  <p className={claseError}>{errores.telefono}</p>
                )}
              </div>

              <div className="flex flex-col col-span-6 md:col-span-3">
                <span className={claseEtiqueta}>Domicilio</span>
                <input
                  className={claseInput}
                  type="text"
                  placeholder="Calle y numero, localidad"
                  value={form.domicilio}
                  onChange={(e) =>
                    setForm({ ...form, domicilio: e.target.value })
                  }
                />
                {errores.domicilio && (
                  <p className={claseError}>{errores.domicilio}</p>
                )}
              </div>

              <div className="flex flex-col col-span-6 md:col-span-3">
                <span className={claseEtiqueta}>Fecha de ingreso</span>
                <input
                  className={claseInput}
                  type="date"
                  value={form.fechaIngreso}
                  onChange={(e) =>
                    setForm({ ...form, fechaIngreso: e.target.value })
                  }
                />
                {errores.fechaIngreso && (
                  <p className={claseError}>{errores.fechaIngreso}</p>
                )}
              </div>
            </article>

            {/* ============================== Cargo y estado =================== */}
            <article className="grid grid-cols-6 gap-2 border-b border-gray-400 pb-6">
              <div className="pb-4 pt-2 col-span-6">
                <span className="text-sm font-bold text-black">
                  Cargo y estado
                </span>
              </div>

              <div className="flex flex-col col-span-6 md:col-span-3">
                <span className={claseEtiqueta}>Cargo</span>
                <select
                  className={`${claseInput} cursor-pointer`}
                  value={form.cargo}
                  onChange={(e) => setForm({ ...form, cargo: e.target.value })}
                >
                  <option value="">Seleccionar cargo</option>
                  {CARGOS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {errores.cargo && <p className={claseError}>{errores.cargo}</p>}
              </div>

              <div className="flex flex-col col-span-6 md:col-span-3">
                <span className={claseEtiqueta}>Estado</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, estado: "habilitado" })}
                    className={`flex-1 rounded-md border px-2 py-1 text-sm transition-all ${
                      form.estado === "habilitado"
                        ? "border-green-300 bg-green-100 text-green-700"
                        : "border-gray-400 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Habilitado
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, estado: "inhabilitado" })}
                    className={`flex-1 rounded-md border px-2 py-1 text-sm transition-all ${
                      form.estado === "inhabilitado"
                        ? "border-red-300 bg-red-100 text-red-700"
                        : "border-gray-400 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Inhabilitado
                  </button>
                </div>
              </div>
            </article>

            {/* ============================== Acceso al sistema =================== */}
            {/* Solo aparece si el cargo usa el sistema (no es Cadete) */}
            {pideAcceso && (
              <article className="grid grid-cols-6 gap-2 border-b border-gray-400 pb-6">
                <div className="pb-4 pt-2 col-span-6">
                  <span className="text-sm font-bold text-black">
                    Acceso al sistema
                  </span>
                </div>

                <div className="flex flex-col col-span-6">
                  <span className={claseEtiqueta}>Email</span>
                  <input
                    className={claseInput}
                    type="email"
                    placeholder="example@gmail.com"
                    value={form.email}
                    autoComplete="off"
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  {errores.email && <p className={claseError}>{errores.email}</p>}
                </div>

                <div className="flex flex-col col-span-6 md:col-span-3">
                  <span className={claseEtiqueta}>Contraseña</span>
                  <input
                    className={claseInput}
                    type="password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                  />
                  {teniaAcceso && (
                    <p className="text-xs text-gray-500 mt-1">
                      Dejala vacía para mantener la actual.
                    </p>
                  )}
                  {errores.password && (
                    <p className={claseError}>{errores.password}</p>
                  )}
                </div>

                <div className="flex flex-col col-span-6 md:col-span-3">
                  <span className={claseEtiqueta}>Repetir contraseña</span>
                  <input
                    className={claseInput}
                    type="password"
                    value={form.repetirPassword}
                    autoComplete="new-password"
                    onChange={(e) =>
                      setForm({ ...form, repetirPassword: e.target.value })
                    }
                  />
                  {errores.repetirPassword && (
                    <p className={claseError}>{errores.repetirPassword}</p>
                  )}
                </div>
              </article>
            )}

            {/* Aviso para el cadete */}
            {form.cargo === CARGO_SIN_ACCESO && (
              <p className="text-xs text-gray-500 mt-3">
                El cadete no usa el sistema, por eso no necesita email ni
                contraseña.
              </p>
            )}

            {cadeteHabilitado && (
              <p className="text-xs text-red-600 mt-1">
                Un cadete no puede estar habilitado. Cambiá el estado a
                Inhabilitado para poder guardar.
              </p>
            )}

            {/* ============================== Guardar =================== */}
            <article>
              <button
                type="submit"
                disabled={cadeteHabilitado}
                className="flex gap-2 items-center bg-black text-white rounded-lg p-2 mt-2 ml-auto text-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Icon name="check"></Icon>{" "}
                {esEdicion ? "Guardar cambios" : "Guardar usuario"}
              </button>
            </article>
          </section>
        </form>
      </div>
    );
  };

  export default UsuarioABM;
