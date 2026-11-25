/* ============================================================
   api.js — Cliente HTTP de la API REST (Spring Boot)
   Toda la comunicación con el backend pasa por aquí:
   1. Arma la URL a partir de VITE_API_URL (http://localhost:8080/api
      por defecto).
   2. Agrega el header "Authorization: Bearer <token>" si hay sesión.
   3. Si el backend responde 401 porque el token de acceso venció,
      pide uno nuevo con el token de renovación y repite la petición
      una sola vez. Si tampoco se puede renovar, cierra la sesión y
      avisa a la app con el evento "sesion-expirada".
   4. Convierte los errores en ErrorApi con el mensaje en español
      que manda el backend.
   ============================================================ */
import { almacenamiento, CLAVES } from './almacenamiento';

const entorno = (import.meta && import.meta.env) || {};
export const API_URL = (entorno.VITE_API_URL || 'http://localhost:8080/api').replace(/\/$/, '');

export const EVENTO_SESION_EXPIRADA = 'sesion-expirada';

export class ErrorApi extends Error {
  constructor(estado, mensaje, errores = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    this.errores = errores;
  }
}

/* ---------- Tokens ---------- */
export const tokens = {
  leer() {
    return almacenamiento.leer(CLAVES.tokens, null);
  },
  guardar({ token, refreshToken }) {
    almacenamiento.guardar(CLAVES.tokens, { token, refreshToken });
  },
  borrar() {
    almacenamiento.eliminar(CLAVES.tokens);
    almacenamiento.eliminar(CLAVES.sesion);
  }
};

/* Si varias peticiones vencen a la vez, todas esperan la misma renovación. */
let renovacionEnCurso = null;

async function renovarToken() {
  const guardados = tokens.leer();
  if (!guardados?.refreshToken) return false;

  if (!renovacionEnCurso) {
    renovacionEnCurso = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: guardados.refreshToken })
    })
      .then(async (respuesta) => {
        if (!respuesta.ok) return false;
        const datos = await respuesta.json();
        tokens.guardar(datos);
        almacenamiento.guardar(CLAVES.sesion, datos.usuario);
        return true;
      })
      .catch(() => false)
      .finally(() => { renovacionEnCurso = null; });
  }
  return renovacionEnCurso;
}

function avisarSesionExpirada() {
  tokens.borrar();
  window.dispatchEvent(new CustomEvent(EVENTO_SESION_EXPIRADA));
}

async function leerError(respuesta) {
  try {
    const cuerpo = await respuesta.json();
    return new ErrorApi(respuesta.status, cuerpo.mensaje || 'Ocurrió un error inesperado.', cuerpo.errores || {});
  } catch {
    return new ErrorApi(respuesta.status, `Error ${respuesta.status} del servidor.`);
  }
}

/**
 * Hace una petición a la API y devuelve el JSON de la respuesta (o null si no tiene cuerpo).
 * @param {string} ruta  por ejemplo '/productos' o '/ordenes/OC-1001'
 * @param {object} opciones  { metodo, cuerpo, publica }
 */
export async function pedir(ruta, { metodo = 'GET', cuerpo, publica = false } = {}, reintento = true) {
  const headers = {};
  if (cuerpo !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokens.leer()?.token;
  if (token && !publica) headers.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo)
    });
  } catch {
    throw new ErrorApi(0, 'No pudimos conectar con el servidor. Revisa que el backend esté encendido.');
  }

  if (respuesta.status === 401 && token && !publica) {
    if (reintento && await renovarToken()) return pedir(ruta, { metodo, cuerpo, publica }, false);
    avisarSesionExpirada();
  }
  if (!respuesta.ok) throw await leerError(respuesta);
  if (respuesta.status === 204) return null;

  const texto = await respuesta.text();
  return texto ? JSON.parse(texto) : null;
}

export const api = {
  get: (ruta, opciones) => pedir(ruta, { ...opciones, metodo: 'GET' }),
  post: (ruta, cuerpo, opciones) => pedir(ruta, { ...opciones, metodo: 'POST', cuerpo }),
  put: (ruta, cuerpo) => pedir(ruta, { metodo: 'PUT', cuerpo }),
  patch: (ruta, cuerpo) => pedir(ruta, { metodo: 'PATCH', cuerpo }),
  eliminar: (ruta) => pedir(ruta, { metodo: 'DELETE' })
};
