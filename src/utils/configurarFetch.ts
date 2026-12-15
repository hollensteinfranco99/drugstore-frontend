import { API_URL } from "../config";

// Guardamos el fetch original para usarlo adentro
const fetchOriginal = window.fetch.bind(window);

export const configurarFetch = () => {
  window.fetch = async (url: RequestInfo | URL, opciones: RequestInit = {}) => {
    const direccion = String(url);

    // Solo tocamos los pedidos a nuestra API, y no el del login
    const esDeLaApi = direccion.startsWith(API_URL);
    const esLogin = direccion.endsWith("/login");
    if (!esDeLaApi || esLogin) {
      return fetchOriginal(url, opciones);
    }

    // Agregamos el token guardado en la sesión
    const sesion = JSON.parse(localStorage.getItem("sesion") || "null");
    const headers = new Headers(opciones.headers);
    if (sesion?.token) {
      headers.set("Authorization", `Bearer ${sesion.token}`);
    }

    const respuesta = await fetchOriginal(url, { ...opciones, headers });

    // Si el token venció o es inválido, se cierra la sesión
    if (respuesta.status === 401) {
      localStorage.removeItem("sesion");
      window.location.reload();
    }

    return respuesta;
  };
};