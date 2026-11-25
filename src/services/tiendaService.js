/* ============================================================
   tiendaService.js — Servicios que consumen la API REST
   Cada servicio es un objeto para que las pruebas puedan
   reemplazar un método con spyOn(servicio, 'metodo').
   Todos los métodos son asíncronos: devuelven una promesa.
   ============================================================ */
import { api, tokens } from './api';
import { almacenamiento, CLAVES } from './almacenamiento';

const codificar = encodeURIComponent;

/* ---------------- Productos ---------------- */
export const productosService = {
  listar(categoria) {
    return api.get(categoria ? `/productos?categoria=${codificar(categoria)}` : '/productos', { publica: true });
  },
  async buscar(codigo) {
    try {
      return await api.get(`/productos/${codificar(codigo)}`, { publica: true });
    } catch (error) {
      if (error.estado === 404) return null;
      throw error;
    }
  },
  async destacados(cantidad = 4) {
    const lista = await this.listar();
    return lista.filter((p) => p.stock > 0).slice(0, cantidad);
  },
  crear(producto) {
    return api.post('/productos', producto);
  },
  actualizar(codigo, producto) {
    return api.put(`/productos/${codificar(codigo)}`, producto);
  },
  eliminar(codigo) {
    return api.eliminar(`/productos/${codificar(codigo)}`);
  }
};

/* ---------------- Usuarios ---------------- */
export const usuariosService = {
  listar() {
    return api.get('/usuarios');
  },
  async buscar(run) {
    try {
      return await api.get(`/usuarios/${codificar(run)}`);
    } catch (error) {
      if (error.estado === 404) return null;
      throw error;
    }
  },
  async existeCorreo(correo, runIgnorado) {
    const extra = runIgnorado ? `&ignorarRun=${codificar(runIgnorado)}` : '';
    const { existe } = await api.get(`/usuarios/existe-correo?correo=${codificar(correo)}${extra}`, { publica: true });
    return existe;
  },
  /** Registro público: el backend siempre lo crea como Cliente. */
  registrar(usuario) {
    return api.post('/auth/registro', usuario, { publica: true });
  },
  crear(usuario) {
    return api.post('/usuarios', usuario);
  },
  actualizar(run, usuario) {
    return api.put(`/usuarios/${codificar(run)}`, usuario);
  },
  eliminar(run) {
    return api.eliminar(`/usuarios/${codificar(run)}`);
  }
};

/* ---------------- Órdenes ---------------- */
export const ordenesService = {
  listar(estado) {
    return api.get(estado && estado !== 'Todas' ? `/ordenes?estado=${codificar(estado)}` : '/ordenes');
  },
  mias() {
    return api.get('/ordenes/mias');
  },
  async buscar(numero) {
    try {
      return await api.get(`/ordenes/${codificar(numero)}`);
    } catch (error) {
      if (error.estado === 404 || error.estado === 403) return null;
      throw error;
    }
  },
  /** El backend valida stock, aplica el cupón y calcula el total. */
  crear(datos) {
    return api.post('/ordenes', datos);
  },
  cambiarEstado(numero, estado) {
    return api.patch(`/ordenes/${codificar(numero)}/estado`, { estado });
  }
};

/* ---------------- Cupones ---------------- */
export const cuponesService = {
  /** Devuelve { ok, clave, descuento, mensaje } igual que la validación local de la entrega 2. */
  async validar(codigo) {
    const clave = String(codigo || '').trim().toUpperCase();
    if (!clave) return { ok: false, mensaje: 'Escribe un cupón.' };
    try {
      const cupon = await api.get(`/cupones/${codificar(clave)}`, { publica: true });
      return { ok: true, clave: cupon.codigo, descuento: cupon.descuento, mensaje: `Cupón ${cupon.codigo} aplicado: ${cupon.detalle}.` };
    } catch (error) {
      if (error.estado === 404) return { ok: false, mensaje: error.message };
      throw error;
    }
  }
};

/* ---------------- Sesión (JWT) ---------------- */
export const sesionService = {
  async iniciar(correo, password) {
    try {
      const datos = await api.post('/auth/login', { correo: String(correo).trim(), password }, { publica: true });
      tokens.guardar(datos);
      almacenamiento.guardar(CLAVES.sesion, datos.usuario);
      return { ok: true, sesion: datos.usuario };
    } catch (error) {
      return { ok: false, mensaje: error.message };
    }
  },
  /** Usuario guardado en el navegador: permite pintar la app al instante tras un F5. */
  actual() {
    return tokens.leer()?.token ? almacenamiento.leer(CLAVES.sesion, null) : null;
  },
  /** Confirma con el backend que el token sigue siendo válido (y trae datos frescos). */
  async verificar() {
    if (!tokens.leer()?.token) return null;
    try {
      const usuario = await api.get('/auth/me');
      almacenamiento.guardar(CLAVES.sesion, usuario);
      return usuario;
    } catch (error) {
      if (error.estado === 401) {
        tokens.borrar();
        return null;
      }
      // Sin conexión: se mantiene la sesión guardada
      return almacenamiento.leer(CLAVES.sesion, null);
    }
  },
  cerrar() {
    tokens.borrar();
  }
};

/* ---------------- Administración ---------------- */
export const adminService = {
  reiniciarDatos() {
    return api.post('/admin/reiniciar');
  }
};

/** Ruta de inicio según el rol del usuario. */
export function inicioSegunRol(tipo) {
  return tipo === 'Cliente' ? '/' : '/admin';
}
