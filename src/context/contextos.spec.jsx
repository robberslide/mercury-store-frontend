/* ============================================================
   Pruebas del estado global: reducer del carro, proveedores y
   barra de navegación que los consume.
   ============================================================ */
import { fireEvent, render, screen } from '@testing-library/react';
import { carritoReducer, CarritoProvider, useCarrito } from './CarritoContext';
import { SesionProvider, useSesion } from './SesionContext';
import { almacenamiento, CLAVES } from '../services/almacenamiento';
import Encabezado from '../components/Encabezado';
import { EVENTO_SESION_EXPIRADA } from '../services/api';
import { crearSesionMock, crearServicioMock, hastaQue, PRODUCTO_PRUEBA, renderConApp, SESION_ADMIN, SESION_CLIENTE } from '../test/utilidades';

describe('carritoReducer', () => {
  const vacio = { items: [], cupon: null };

  it('agrega, cambia y elimina items', () => {
    let estado = carritoReducer(vacio, { tipo: 'agregar', producto: PRODUCTO_PRUEBA, cantidad: 2 });
    expect(estado.items[0].cantidad).toBe(2);
    estado = carritoReducer(estado, { tipo: 'cambiar', codigo: 'TST-001', delta: 1 });
    expect(estado.items[0].cantidad).toBe(3);
    estado = carritoReducer(estado, { tipo: 'eliminar', codigo: 'TST-001' });
    expect(estado.items).toEqual([]);
  });

  it('aplica, quita cupones y vacía', () => {
    let estado = carritoReducer(vacio, { tipo: 'cupon', cupon: { clave: 'GAMER20', descuento: 20 } });
    expect(estado.cupon).toEqual({ clave: 'GAMER20', descuento: 20 });
    expect(carritoReducer(vacio, { tipo: 'cupon', cupon: 'GAMER20' }).cupon).toBeNull(); // formato inválido
    expect(carritoReducer(estado, { tipo: 'quitarCupon' }).cupon).toBeNull();
    expect(carritoReducer({ items: [1], cupon: 'X' }, { tipo: 'vaciar' })).toEqual(vacio);
  });

  it('ignora acciones desconocidas', () => {
    expect(carritoReducer(vacio, { tipo: 'otra' })).toBe(vacio);
  });
});

/** Componente de prueba que expone el contexto del carro en pantalla. */
function SondaCarrito() {
  const { unidades, resumen, agregar, aplicarCupon, vaciar } = useCarrito();
  return (
    <div>
      <span data-testid="unidades">{unidades}</span>
      <span data-testid="total">{resumen.total}</span>
      <button type="button" onClick={() => agregar(PRODUCTO_PRUEBA, 2)}>agregar</button>
      <button type="button" onClick={() => aplicarCupon({ clave: 'MERCURY10', descuento: 10 })}>cupon</button>
      <button type="button" onClick={vaciar}>vaciar</button>
    </div>
  );
}

describe('CarritoProvider', () => {
  it('actualiza unidades y total, y persiste en almacenamiento (espía)', () => {
    const guardar = spyOn(almacenamiento, 'guardar').and.callThrough();
    render(<CarritoProvider inicial={{ items: [], cupon: null }}><SondaCarrito /></CarritoProvider>);

    fireEvent.click(screen.getByText('agregar'));
    fireEvent.click(screen.getByText('cupon'));

    expect(screen.getByTestId('unidades').textContent).toBe('2');
    expect(screen.getByTestId('total').textContent).toBe('9000'); // 10.000 - 10%
    expect(guardar).toHaveBeenCalledWith(CLAVES.cupon, { clave: 'MERCURY10', descuento: 10 });
    expect(guardar.calls.mostRecent().args[0]).toBe(CLAVES.cupon);

    fireEvent.click(screen.getByText('vaciar'));
    expect(screen.getByTestId('unidades').textContent).toBe('0');
  });

  it('lee el carro guardado al iniciar y lo revisa contra el catálogo de la API', async () => {
    spyOn(almacenamiento, 'leer').and.callFake((clave) => ({
      [CLAVES.carrito]: [{ codigo: 'TST-001', nombre: 'Recarga de prueba', precio: 5000, cantidad: 2 }]
    }[clave] ?? null));
    const servicio = crearServicioMock('productosService', { listar: [PRODUCTO_PRUEBA] });
    render(<CarritoProvider servicio={servicio}><SondaCarrito /></CarritoProvider>);
    expect(screen.getByTestId('unidades').textContent).toBe('2');
    await hastaQue(() => servicio.listar.calls.count(), 1);
  });

  it('si alguien editó el carro guardado (10000 unidades a $1), lo corrige con los datos de la API', async () => {
    spyOn(almacenamiento, 'leer').and.callFake((clave) => ({
      [CLAVES.carrito]: [{ codigo: 'TST-001', nombre: 'Recarga de prueba', precio: 1, cantidad: 10000 }]
    }[clave] ?? null));
    const servicio = crearServicioMock('productosService', { listar: [PRODUCTO_PRUEBA] });
    render(<CarritoProvider servicio={servicio}><SondaCarrito /></CarritoProvider>);
    await hastaQue(() => screen.getByTestId('unidades').textContent, '3'); // stock real
    expect(screen.getByTestId('total').textContent).toBe('15000'); // 3 × $5.000
  });

  it('descarta un cupón guardado con el formato antiguo (solo texto)', () => {
    spyOn(almacenamiento, 'leer').and.callFake((clave) => ({ [CLAVES.cupon]: 'MERCURY10' }[clave] ?? null));
    render(<CarritoProvider><SondaCarrito /></CarritoProvider>);
    expect(screen.getByTestId('total').textContent).toBe('0');
  });

});

function SondaSesion() {
  const { sesion, iniciar, esAdmin } = useSesion();
  return (
    <div>
      <span data-testid="nombre">{sesion ? sesion.nombre : 'nadie'}</span>
      <span data-testid="admin">{String(esAdmin)}</span>
      <button type="button" onClick={() => iniciar('a@duoc.cl', '1234')}>entrar</button>
    </div>
  );
}

describe('SesionProvider con servicio simulado', () => {
  it('tras un F5 parte con la sesión guardada y la confirma con el backend (/auth/me)', async () => {
    const servicio = crearSesionMock(SESION_ADMIN);
    render(<SesionProvider servicio={servicio}><SondaSesion /></SesionProvider>);
    expect(screen.getByTestId('nombre').textContent).toBe('Eliot');
    expect(screen.getByTestId('admin').textContent).toBe('true');
    await hastaQue(() => servicio.verificar.calls.count(), 1);
  });

  it('si el backend ya no reconoce el token al recargar, la sesión se cierra', async () => {
    const servicio = crearSesionMock(SESION_ADMIN);
    servicio.verificar.and.resolveTo(null);
    render(<SesionProvider servicio={servicio}><SondaSesion /></SesionProvider>);
    await hastaQue(() => screen.getByTestId('nombre').textContent, 'nadie');
  });

  it('sin sesión guardada no consulta al backend', () => {
    const servicio = crearSesionMock(null);
    render(<SesionProvider servicio={servicio}><SondaSesion /></SesionProvider>);
    expect(servicio.verificar).not.toHaveBeenCalled();
  });

  it('al iniciar sesión llama al servicio y guarda la sesión en el estado', async () => {
    const servicio = crearSesionMock(null);
    servicio.iniciar.and.resolveTo({ ok: true, sesion: SESION_CLIENTE });
    render(<SesionProvider servicio={servicio}><SondaSesion /></SesionProvider>);

    fireEvent.click(screen.getByText('entrar'));

    await hastaQue(() => screen.getByTestId('nombre').textContent, 'Camila');
    expect(servicio.iniciar).toHaveBeenCalledWith('a@duoc.cl', '1234');
    expect(screen.getByTestId('admin').textContent).toBe('false');
  });

  it('si el servicio rechaza, la sesión sigue vacía', async () => {
    const servicio = crearSesionMock(null);
    servicio.iniciar.and.resolveTo({ ok: false, mensaje: 'no' });
    render(<SesionProvider servicio={servicio}><SondaSesion /></SesionProvider>);
    fireEvent.click(screen.getByText('entrar'));
    await hastaQue(() => servicio.iniciar.calls.count(), 1);
    expect(screen.getByTestId('nombre').textContent).toBe('nadie');
  });

  it('el evento "sesion-expirada" (token vencido sin renovación) cierra la sesión', async () => {
    render(<SesionProvider servicio={crearSesionMock(SESION_CLIENTE)}><SondaSesion /></SesionProvider>);
    await hastaQue(() => screen.getByTestId('nombre').textContent, 'Camila');
    window.dispatchEvent(new CustomEvent(EVENTO_SESION_EXPIRADA));
    await hastaQue(() => screen.getByTestId('nombre').textContent, 'nadie');
  });

});

describe('Encabezado', () => {
  it('muestra el contador del carro y los enlaces de ingreso sin sesión', () => {
    renderConApp(<Encabezado />, { carrito: { items: [{ codigo: 'A', nombre: 'A', precio: 1, cantidad: 3 }], cupon: null } });
    expect(screen.getByTestId('contador-carrito').textContent).toBe('3');
    expect(screen.getByText('Ingresar')).toBeTruthy();
    expect(screen.queryByText('Panel')).toBeNull();
  });

  it('con sesión de administrador saluda, muestra el Panel y permite cerrar sesión', () => {
    const { servicioSesion } = renderConApp(<Encabezado />, { sesion: SESION_ADMIN });
    expect(screen.getByTestId('usuario-conectado').textContent).toContain('Eliot');
    expect(screen.getByText('Panel')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(servicioSesion.cerrar).toHaveBeenCalled();
    expect(screen.getByText('Ingresar')).toBeTruthy();
  });

  it('el cliente no ve el enlace al Panel, pero sí Mis pedidos y su rol', () => {
    renderConApp(<Encabezado />, { sesion: SESION_CLIENTE });
    expect(screen.queryByText('Panel')).toBeNull();
    expect(screen.getByText('Mis pedidos')).toBeTruthy();
    expect(screen.getByTestId('usuario-conectado').textContent).toContain('(Cliente)');
  });
});
