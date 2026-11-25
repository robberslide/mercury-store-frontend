/* ============================================================
   Prueba de integración: la app completa con sus rutas reales,
   sus servicios reales y su cliente HTTP real (api.js).
   Lo único simulado es la red: window.fetch responde como lo
   haría el backend Spring Boot, según la URL y el token.
   ============================================================ */
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { tokens } from './services/api';
import { almacenamiento, CLAVES } from './services/almacenamiento';
import { PRODUCTOS } from './test/datosPrueba';
import { hastaQue, SESION_CLIENTE, SESION_VENDEDOR } from './test/utilidades';

const FUTURO = { v7_startTransition: true, v7_relativeSplatPath: true };

function abrir(ruta) {
  return render(<MemoryRouter initialEntries={[ruta]} future={FUTURO}><App /></MemoryRouter>);
}

function json(estado, cuerpo) {
  return Promise.resolve(new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'Content-Type': 'application/json' } }));
}

/** Backend falso: responde según la ruta, como el Spring Boot real. */
function backendFalso({ usuarioDelToken = null } = {}) {
  return (url, opciones = {}) => {
    const ruta = url.replace(/^.*\/api/, '');
    const autorizado = Boolean(opciones.headers?.Authorization);
    if (ruta === '/productos') return json(200, PRODUCTOS);
    if (ruta === '/auth/me') return autorizado && usuarioDelToken ? json(200, usuarioDelToken) : json(401, { mensaje: 'Tu sesión expiró.' });
    if (ruta === '/auth/refresh') return json(401, { mensaje: 'Tu sesión expiró.' });
    if (ruta === '/ordenes' || ruta.startsWith('/ordenes?')) return json(200, []);
    return json(404, { mensaje: 'No encontrado' });
  };
}

function guardarSesion(usuario) {
  tokens.guardar({ token: 'token-valido', refreshToken: 'refresh-valido' });
  almacenamiento.guardar(CLAVES.sesion, usuario);
}

describe('App (integración con la API simulada)', () => {
  beforeEach(() => spyOn(window, 'scrollTo')); // evitamos mover la página de pruebas

  it('la portada pide los productos a la API y muestra 4 destacados', async () => {
    spyOn(window, 'fetch').and.callFake(backendFalso());
    abrir('/');
    expect(screen.getByRole('heading', { name: /Recargas y códigos/ })).toBeTruthy();
    expect((await screen.findAllByTestId(/^tarjeta-/)).length).toBe(4);
    expect(window.fetch.calls.first().args[0]).toMatch(/\/api\/productos$/);
    expect(screen.getByText(/© \d{4} Mercury Store/)).toBeTruthy();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('agregar desde la portada actualiza el contador del encabezado', async () => {
    spyOn(window, 'fetch').and.callFake(backendFalso());
    abrir('/');
    fireEvent.click((await screen.findAllByRole('button', { name: /^Agregar/ }))[0]);
    expect(screen.getByTestId('contador-carrito').textContent).toBe('1');
  });

  it('la sesión sobrevive a un F5: con token guardado vuelve a entrar sin pedir clave', async () => {
    spyOn(window, 'fetch').and.callFake(backendFalso({ usuarioDelToken: SESION_CLIENTE }));
    guardarSesion(SESION_CLIENTE);
    abrir('/');
    expect(screen.getByTestId('usuario-conectado').textContent).toContain('Camila');
    await hastaQue(() => window.fetch.calls.allArgs().some(([u]) => u.endsWith('/auth/me')));
    expect(screen.getByTestId('usuario-conectado').textContent).toContain('Camila');
  });

  it('si el token guardado ya no es válido, cierra la sesión al recargar', async () => {
    spyOn(window, 'fetch').and.callFake(backendFalso({ usuarioDelToken: null }));
    guardarSesion(SESION_CLIENTE);
    abrir('/');
    await hastaQue(() => screen.queryByTestId('usuario-conectado'), null);
    expect(tokens.leer()).toBeNull();
  });

  it('si el token expira estando en una página protegida, lleva al login con el aviso', async () => {
    spyOn(window, 'fetch').and.callFake(backendFalso({ usuarioDelToken: null }));
    guardarSesion(SESION_CLIENTE);
    abrir('/mis-pedidos');
    expect(await screen.findByText('Tu sesión expiró. Vuelve a ingresar.')).toBeTruthy();
  });

  it('un vendedor que escribe la URL de usuarios vuelve al tablero con aviso', async () => {
    spyOn(window, 'fetch').and.callFake(backendFalso({ usuarioDelToken: SESION_VENDEDOR }));
    guardarSesion(SESION_VENDEDOR);
    abrir('/admin/usuarios');
    expect(await screen.findByRole('heading', { name: 'Tablero' })).toBeTruthy();
    expect(screen.getByText(/no tiene permiso/)).toBeTruthy();
  });

  it('sin sesión el panel y el checkout piden iniciar sesión', () => {
    spyOn(window, 'fetch').and.callFake(backendFalso());
    abrir('/admin');
    expect(screen.getByText('Inicia sesión para ver esa página.')).toBeTruthy();
  });

  it('una ruta desconocida muestra 404', () => {
    spyOn(window, 'fetch').and.callFake(backendFalso());
    abrir('/no-existe');
    expect(screen.getByText('404')).toBeTruthy();
  });
});
