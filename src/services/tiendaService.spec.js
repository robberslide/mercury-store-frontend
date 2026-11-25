/* ============================================================
   Pruebas de integración frontend ↔ API (con fetch simulado)
   Se espía window.fetch para comprobar que cada servicio llama
   al endpoint correcto, con el método, el cuerpo y el token JWT
   esperados, y que interpreta bien las respuestas del backend
   (200, 201, 204, 401, 404, 409 y errores de red).
   ============================================================ */
import { API_URL, ErrorApi, EVENTO_SESION_EXPIRADA, tokens } from './api';
import { almacenamiento, CLAVES } from './almacenamiento';
import {
  cuponesService, inicioSegunRol, ordenesService, productosService, sesionService, usuariosService
} from './tiendaService';

/** Respuesta HTTP falsa con el cuerpo en JSON. */
function respuesta(estado, cuerpo) {
  return Promise.resolve(new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
    status: estado, headers: { 'Content-Type': 'application/json' }
  }));
}

function ultimaLlamada(espia) {
  const [url, opciones] = espia.calls.mostRecent().args;
  return { url, metodo: opciones.method, headers: opciones.headers, cuerpo: opciones.body && JSON.parse(opciones.body) };
}

const USUARIO = { run: '210987657', nombre: 'Camila', apellidos: 'Reyes Pino', correo: 'cliente@gmail.com', tipo: 'Cliente' };

describe('Servicios de la API', () => {
  let fetchEspia;
  beforeEach(() => { fetchEspia = spyOn(window, 'fetch'); });

  describe('productosService', () => {
    it('listar hace GET /productos sin token (es público)', async () => {
      tokens.guardar({ token: 'abc', refreshToken: 'def' });
      fetchEspia.and.returnValue(respuesta(200, [{ codigo: 'REC-001' }]));
      const lista = await productosService.listar();
      const llamada = ultimaLlamada(fetchEspia);
      expect(llamada.url).toBe(`${API_URL}/productos`);
      expect(llamada.metodo).toBe('GET');
      expect(llamada.headers.Authorization).toBeUndefined();
      expect(lista).toEqual([{ codigo: 'REC-001' }]);
    });

    it('listar por categoría codifica el parámetro', async () => {
      fetchEspia.and.returnValue(respuesta(200, []));
      await productosService.listar('Gift cards');
      expect(ultimaLlamada(fetchEspia).url).toBe(`${API_URL}/productos?categoria=Gift%20cards`);
    });

    it('buscar devuelve null cuando la API responde 404', async () => {
      fetchEspia.and.returnValue(respuesta(404, { mensaje: 'No existe el producto X.' }));
      expect(await productosService.buscar('X')).toBeNull();
    });

    it('destacados filtra los que no tienen stock', async () => {
      fetchEspia.and.returnValue(respuesta(200, [{ codigo: 'A', stock: 0 }, { codigo: 'B', stock: 2 }]));
      expect((await productosService.destacados(4)).map((p) => p.codigo)).toEqual(['B']);
    });

    it('crear manda POST con el token y el producto en JSON', async () => {
      tokens.guardar({ token: 'token-admin', refreshToken: 'r' });
      fetchEspia.and.returnValue(respuesta(201, { codigo: 'REC-010' }));
      await productosService.crear({ codigo: 'REC-010', precio: 100 });
      const llamada = ultimaLlamada(fetchEspia);
      expect(llamada.metodo).toBe('POST');
      expect(llamada.headers.Authorization).toBe('Bearer token-admin');
      expect(llamada.headers['Content-Type']).toBe('application/json');
      expect(llamada.cuerpo).toEqual({ codigo: 'REC-010', precio: 100 });
    });

    it('actualizar usa PUT y eliminar usa DELETE (204 sin cuerpo)', async () => {
      tokens.guardar({ token: 't', refreshToken: 'r' });
      fetchEspia.and.returnValues(respuesta(200, { codigo: 'REC-001' }), Promise.resolve(new Response(null, { status: 204 })));
      await productosService.actualizar('REC-001', { nombre: 'X' });
      expect(ultimaLlamada(fetchEspia)).toEqual(jasmine.objectContaining({ url: `${API_URL}/productos/REC-001`, metodo: 'PUT' }));
      expect(await productosService.eliminar('REC-001')).toBeNull();
      expect(ultimaLlamada(fetchEspia).metodo).toBe('DELETE');
    });

    it('un 403 se convierte en ErrorApi con el mensaje del backend', async () => {
      tokens.guardar({ token: 't', refreshToken: 'r' });
      fetchEspia.and.returnValue(respuesta(403, { mensaje: 'No tienes permiso para realizar esta acción.' }));
      await expectAsync(productosService.eliminar('REC-001')).toBeRejectedWith(
        jasmine.objectContaining({ estado: 403, message: 'No tienes permiso para realizar esta acción.' }));
    });

    it('sin conexión con el backend lanza un error claro', async () => {
      fetchEspia.and.returnValue(Promise.reject(new TypeError('Failed to fetch')));
      await expectAsync(productosService.listar()).toBeRejectedWith(jasmine.any(ErrorApi));
      await expectAsync(productosService.listar()).toBeRejectedWithError(ErrorApi, /No pudimos conectar/);
    });
  });

  describe('sesionService (JWT)', () => {
    it('iniciar guarda los tokens y el usuario', async () => {
      fetchEspia.and.returnValue(respuesta(200, { token: 'acceso', refreshToken: 'renovar', expiraEn: 1800, usuario: USUARIO }));
      const resultado = await sesionService.iniciar(' cliente@gmail.com ', 'cliente123');

      expect(ultimaLlamada(fetchEspia).cuerpo).toEqual({ correo: 'cliente@gmail.com', password: 'cliente123' });
      expect(resultado).toEqual({ ok: true, sesion: USUARIO });
      expect(tokens.leer()).toEqual({ token: 'acceso', refreshToken: 'renovar' });
      expect(sesionService.actual()).toEqual(USUARIO);
    });

    it('iniciar con credenciales malas devuelve el mensaje del backend', async () => {
      fetchEspia.and.returnValue(respuesta(401, { mensaje: 'El correo o la contraseña no coinciden con ninguna cuenta.' }));
      const resultado = await sesionService.iniciar('x@x.cl', 'mala');
      expect(resultado.ok).toBeFalse();
      expect(resultado.mensaje).toContain('no coinciden');
      expect(tokens.leer()).toBeNull();
    });

    it('actual no devuelve sesión si no hay token (aunque quede un usuario guardado)', () => {
      almacenamiento.guardar(CLAVES.sesion, USUARIO);
      expect(sesionService.actual()).toBeNull();
    });

    it('verificar consulta /auth/me con el token (persistencia al recargar)', async () => {
      tokens.guardar({ token: 'acceso', refreshToken: 'r' });
      fetchEspia.and.returnValue(respuesta(200, USUARIO));
      expect(await sesionService.verificar()).toEqual(USUARIO);
      expect(ultimaLlamada(fetchEspia).url).toBe(`${API_URL}/auth/me`);
      expect(ultimaLlamada(fetchEspia).headers.Authorization).toBe('Bearer acceso');
    });

    it('cerrar borra tokens y usuario', () => {
      tokens.guardar({ token: 'a', refreshToken: 'b' });
      almacenamiento.guardar(CLAVES.sesion, USUARIO);
      sesionService.cerrar();
      expect(tokens.leer()).toBeNull();
      expect(almacenamiento.leer(CLAVES.sesion)).toBeNull();
    });

    it('inicioSegunRol manda al panel al personal', () => {
      expect(inicioSegunRol('Cliente')).toBe('/');
      expect(inicioSegunRol('Vendedor')).toBe('/admin');
    });
  });

  describe('renovación automática del token', () => {
    it('si el token venció (401), renueva con el refresh y repite la petición', async () => {
      tokens.guardar({ token: 'vencido', refreshToken: 'renovar' });
      fetchEspia.and.returnValues(
        respuesta(401, { mensaje: 'Tu sesión expiró' }),
        respuesta(200, { token: 'nuevo', refreshToken: 'renovar2', usuario: USUARIO }),
        respuesta(200, [{ numero: 'OC-1006' }])
      );

      const ordenes = await ordenesService.mias();

      expect(ordenes).toEqual([{ numero: 'OC-1006' }]);
      const urls = fetchEspia.calls.allArgs().map(([url]) => url);
      expect(urls).toEqual([`${API_URL}/ordenes/mias`, `${API_URL}/auth/refresh`, `${API_URL}/ordenes/mias`]);
      expect(fetchEspia.calls.argsFor(2)[1].headers.Authorization).toBe('Bearer nuevo');
      expect(tokens.leer()).toEqual({ token: 'nuevo', refreshToken: 'renovar2' });
    });

    it('si tampoco se puede renovar, borra la sesión y avisa con el evento "sesion-expirada"', async () => {
      tokens.guardar({ token: 'vencido', refreshToken: 'vencido-tambien' });
      fetchEspia.and.returnValues(respuesta(401, { mensaje: 'expiró' }), respuesta(401, { mensaje: 'expiró' }));
      const oyente = jasmine.createSpy('oyente');
      window.addEventListener(EVENTO_SESION_EXPIRADA, oyente);

      await expectAsync(ordenesService.mias()).toBeRejectedWith(jasmine.objectContaining({ estado: 401 }));

      window.removeEventListener(EVENTO_SESION_EXPIRADA, oyente);
      expect(oyente).toHaveBeenCalledTimes(1);
      expect(tokens.leer()).toBeNull();
    });
  });

  describe('usuariosService', () => {
    it('registrar usa el endpoint público de registro', async () => {
      fetchEspia.and.returnValue(respuesta(201, USUARIO));
      await usuariosService.registrar({ run: '210987657' });
      expect(ultimaLlamada(fetchEspia)).toEqual(jasmine.objectContaining({ url: `${API_URL}/auth/registro`, metodo: 'POST' }));
    });

    it('existeCorreo arma la consulta con el RUN a ignorar', async () => {
      fetchEspia.and.returnValue(respuesta(200, { existe: true }));
      expect(await usuariosService.existeCorreo('a@b.cl', '123')).toBeTrue();
      expect(ultimaLlamada(fetchEspia).url).toBe(`${API_URL}/usuarios/existe-correo?correo=a%40b.cl&ignorarRun=123`);
    });

    it('un 409 trae el mensaje del backend (correo o RUN repetido)', async () => {
      tokens.guardar({ token: 't', refreshToken: 'r' });
      fetchEspia.and.returnValue(respuesta(409, { mensaje: 'Ya existe una cuenta con ese RUN.' }));
      await expectAsync(usuariosService.crear({})).toBeRejectedWithError(ErrorApi, 'Ya existe una cuenta con ese RUN.');
    });

    it('los errores de validación (400) incluyen el detalle por campo', async () => {
      fetchEspia.and.returnValue(respuesta(400, { mensaje: 'RUN inválido.', errores: { run: 'RUN inválido.' } }));
      await expectAsync(usuariosService.registrar({})).toBeRejectedWith(jasmine.objectContaining({ errores: { run: 'RUN inválido.' } }));
    });
  });

  describe('ordenesService y cuponesService', () => {
    it('crear orden manda solo códigos y cantidades', async () => {
      tokens.guardar({ token: 't', refreshToken: 'r' });
      fetchEspia.and.returnValue(respuesta(201, { numero: 'OC-1006', total: 9000 }));
      const orden = await ordenesService.crear({ items: [{ codigo: 'REC-001', cantidad: 1 }], cupon: 'MERCURY10' });
      expect(orden.numero).toBe('OC-1006');
      expect(ultimaLlamada(fetchEspia).cuerpo.items).toEqual([{ codigo: 'REC-001', cantidad: 1 }]);
    });

    it('listar filtra por estado y cambiarEstado usa PATCH', async () => {
      tokens.guardar({ token: 't', refreshToken: 'r' });
      fetchEspia.and.returnValues(respuesta(200, []), respuesta(200, { estado: 'Entregado' }));
      await ordenesService.listar('Pendiente');
      expect(ultimaLlamada(fetchEspia).url).toBe(`${API_URL}/ordenes?estado=Pendiente`);
      await ordenesService.cambiarEstado('OC-1002', 'Entregado');
      expect(ultimaLlamada(fetchEspia)).toEqual(jasmine.objectContaining({
        url: `${API_URL}/ordenes/OC-1002/estado`, metodo: 'PATCH', cuerpo: { estado: 'Entregado' }
      }));
    });

    it('buscar una orden ajena (403) o inexistente (404) devuelve null', async () => {
      tokens.guardar({ token: 't', refreshToken: 'r' });
      fetchEspia.and.returnValues(respuesta(403, { mensaje: 'x' }), respuesta(404, { mensaje: 'x' }));
      expect(await ordenesService.buscar('OC-1001')).toBeNull();
      expect(await ordenesService.buscar('OC-9999')).toBeNull();
    });

    it('validar cupón: válido trae el porcentaje; inexistente, el mensaje', async () => {
      fetchEspia.and.returnValues(
        respuesta(200, { codigo: 'GAMER20', descuento: 20, detalle: '20% en recargas' }),
        respuesta(404, { mensaje: 'Ese cupón no existe o ya venció.' })
      );
      expect(await cuponesService.validar(' gamer20 ')).toEqual(jasmine.objectContaining({ ok: true, clave: 'GAMER20', descuento: 20 }));
      expect(ultimaLlamada(fetchEspia).url).toBe(`${API_URL}/cupones/GAMER20`);
      expect(await cuponesService.validar('FALSO')).toEqual({ ok: false, mensaje: 'Ese cupón no existe o ya venció.' });
      expect(await cuponesService.validar('  ')).toEqual(jasmine.objectContaining({ ok: false }));
    });
  });
});
