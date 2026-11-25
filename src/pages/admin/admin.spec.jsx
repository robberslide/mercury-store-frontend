/* Pruebas del panel: permisos por rol y CRUD contra servicios simulados (promesas como la API). */
import { fireEvent, screen, within } from '@testing-library/react';
import AdminLayout from './AdminLayout';
import AdminInicio, { Indicador } from './AdminInicio';
import { AdminProductoDetalle, AdminProductoForm, AdminProductos } from './AdminProductos';
import { AdminUsuarioDetalle, AdminUsuarioForm, AdminUsuarios } from './AdminUsuarios';
import { AdminOrdenDetalle, AdminOrdenes } from './AdminOrdenes';
import { ErrorApi } from '../../services/api';
import { ORDENES, PRODUCTOS, USUARIOS } from '../../test/datosPrueba';
import { crearServicioMock, hastaQue, renderConApp, SESION_ADMIN, SESION_VENDEDOR } from '../../test/utilidades';

function productosMock() {
  return crearServicioMock('productosService', {
    listar: PRODUCTOS,
    buscar: (c) => PRODUCTOS.find((p) => p.codigo === c) || null,
    eliminar: null,
    crear: (p) => p,
    actualizar: (c, p) => p
  });
}

function usuariosMock() {
  return crearServicioMock('usuariosService', {
    listar: USUARIOS,
    buscar: (r) => USUARIOS.find((u) => u.run === r) || null,
    eliminar: null,
    crear: (u) => u,
    actualizar: (r, u) => u,
    existeCorreo: false
  });
}

function ordenesMock() {
  return crearServicioMock('ordenesService', {
    listar: (estado) => ORDENES.filter((o) => !estado || estado === 'Todas' || o.estado === estado),
    buscar: (n) => ORDENES.find((o) => o.numero === n) || null,
    cambiarEstado: (n, estado) => ({ ...ORDENES.find((o) => o.numero === n), estado })
  });
}

describe('AdminLayout', () => {
  it('el administrador ve las cuatro secciones', () => {
    renderConApp(<AdminLayout />, { sesion: SESION_ADMIN });
    const menu = within(screen.getByLabelText('Menú del panel'));
    expect(menu.getAllByRole('link').map((a) => a.textContent)).toEqual(['Tablero', 'Productos', 'Órdenes', 'Usuarios']);
  });

  it('el vendedor no ve Usuarios', () => {
    renderConApp(<AdminLayout />, { sesion: SESION_VENDEDOR });
    expect(screen.queryByRole('link', { name: 'Usuarios' })).toBeNull();
  });
});

describe('AdminInicio', () => {
  function servicios() {
    return {
      productosService: productosMock(),
      ordenesService: ordenesMock(),
      usuariosService: usuariosMock(),
      adminService: crearServicioMock('adminService', { reiniciarDatos: null })
    };
  }

  it('Indicador muestra título y valor recibidos', () => {
    renderConApp(<Indicador titulo="Ventas" valor="$1.000" detalle="hoy" variante="success" />);
    expect(screen.getByText('$1.000').classList).toContain('text-success');
  });

  it('el tablero calcula los indicadores con los datos de la API y el admin puede restablecer', async () => {
    const s = servicios();
    renderConApp(<AdminInicio servicios={s} />, { sesion: SESION_ADMIN });
    expect(await screen.findByText('Juego para PC a elección')).toBeTruthy(); // stock 4 ≤ crítico 5
    expect(screen.getByText('$176.920')).toBeTruthy(); // total vendido sin anuladas
    expect(s.usuariosService.listar).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Restablecer datos' }));
    expect(await screen.findByText('Se restablecieron los datos de ejemplo.')).toBeTruthy();
    expect(s.adminService.reiniciarDatos).toHaveBeenCalled();
  });

  it('el vendedor no ve el botón de restablecer ni pide la lista de usuarios (403 en el backend)', async () => {
    const s = servicios();
    renderConApp(<AdminInicio servicios={s} />, { sesion: SESION_VENDEDOR });
    expect(await screen.findByText('Solo visible para Administrador')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Restablecer datos' })).toBeNull();
    expect(s.usuariosService.listar).not.toHaveBeenCalled();
  });
});

describe('AdminProductos', () => {
  it('el vendedor solo puede ver, sin crear, editar ni eliminar', async () => {
    renderConApp(<AdminProductos servicio={productosMock()} />, { sesion: SESION_VENDEDOR });
    expect((await screen.findAllByText('Ver')).length).toBe(11);
    expect(screen.queryByText('Editar')).toBeNull();
    expect(screen.queryByText('Nuevo producto')).toBeNull();
  });

  it('el admin elimina tras confirmar en el modal y la fila desaparece', async () => {
    const servicio = productosMock();
    renderConApp(<AdminProductos servicio={servicio} />, { sesion: SESION_ADMIN });

    fireEvent.click((await screen.findAllByRole('button', { name: 'Eliminar' }))[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' }).pop()); // el del modal
    expect(await screen.findByText('Se eliminó 1.000 monedas Fortnite.')).toBeTruthy();
    expect(servicio.eliminar).toHaveBeenCalledWith('REC-001');
    expect(screen.getAllByText('Ver').length).toBe(10);
  });

  it('si el backend rechaza la eliminación muestra su mensaje', async () => {
    const servicio = productosMock();
    servicio.eliminar.and.rejectWith(new ErrorApi(403, 'No tienes permiso para realizar esta acción.'));
    renderConApp(<AdminProductos servicio={servicio} />, { sesion: SESION_ADMIN });
    fireEvent.click((await screen.findAllByRole('button', { name: 'Eliminar' }))[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' }).pop());
    expect(await screen.findByText('No tienes permiso para realizar esta acción.')).toBeTruthy();
    expect(screen.getAllByText('Ver').length).toBe(11);
  });

  it('filtra la tabla por nombre o código', async () => {
    renderConApp(<AdminProductos servicio={productosMock()} />, { sesion: SESION_ADMIN });
    await screen.findAllByText('Ver');
    fireEvent.change(screen.getByLabelText('Buscar producto'), { target: { value: 'gft' } });
    expect(screen.getAllByText('Ver').length).toBe(2);
  });

  it('la ficha muestra los datos', async () => {
    renderConApp(<AdminProductoDetalle servicio={productosMock()} />, { sesion: SESION_ADMIN, ruta: '/p/MER-002', patron: '/p/:codigo' });
    expect(await screen.findByText('Gratis')).toBeTruthy();
  });

  it('la ficha de un código inexistente avisa', async () => {
    renderConApp(<AdminProductoDetalle servicio={productosMock()} />, { sesion: SESION_ADMIN, ruta: '/p/X', patron: '/p/:codigo' });
    expect(await screen.findByText('No existe el producto X.')).toBeTruthy();
  });
});

describe('AdminProductoForm', () => {
  const rutas = { sesion: SESION_ADMIN, extras: [['/admin/productos', <p>Listado</p>]] };

  it('valida precio y stock antes de llamar a la API', async () => {
    const servicio = productosMock();
    renderConApp(<AdminProductoForm servicio={servicio} />, { ...rutas, ruta: '/nuevo', patron: '/nuevo' });
    fireEvent.change(await screen.findByLabelText(/^Código/), { target: { value: 'rec-099' } });
    fireEvent.change(screen.getByLabelText(/^Precio/), { target: { value: '-5' } });
    fireEvent.change(screen.getByLabelText(/^Stock \*/), { target: { value: '1.5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(servicio.crear).not.toHaveBeenCalled();
    expect(screen.getByText('Precio debe ser un número desde 0.')).toBeTruthy();
    expect(screen.getByText('Stock debe ser un número entero desde 0.')).toBeTruthy();
  });

  it('muestra el error 409 del backend si el código ya existe', async () => {
    const servicio = productosMock();
    servicio.crear.and.rejectWith(new ErrorApi(409, 'Ya existe un producto con el código REC-001.'));
    renderConApp(<AdminProductoForm servicio={servicio} />, { ...rutas, ruta: '/nuevo', patron: '/nuevo' });
    fireEvent.change(await screen.findByLabelText(/^Código/), { target: { value: 'rec-001' } });
    fireEvent.change(screen.getByLabelText(/^Nombre/), { target: { value: 'Repetido' } });
    fireEvent.change(screen.getByLabelText(/^Precio/), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText(/^Stock \*/), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText(/^Categoría/), { target: { value: 'Recargas' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('Ya existe un producto con el código REC-001.')).toBeTruthy();
  });

  it('crea un producto con números convertidos y vuelve al listado', async () => {
    const servicio = productosMock();
    renderConApp(<AdminProductoForm servicio={servicio} />, { ...rutas, ruta: '/nuevo', patron: '/nuevo' });
    fireEvent.change(await screen.findByLabelText(/^Código/), { target: { value: 'rec-010' } });
    fireEvent.change(screen.getByLabelText(/^Nombre/), { target: { value: 'Pase de batalla' } });
    fireEvent.change(screen.getByLabelText(/^Precio/), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText(/^Stock \*/), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText(/^Categoría/), { target: { value: 'Recargas' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Listado')).toBeTruthy();
    expect(servicio.crear).toHaveBeenCalledWith(jasmine.objectContaining({ codigo: 'REC-010', precio: 0, stock: 5, stockCritico: 0 }));
  });

  it('al editar carga los datos desde la API, bloquea el código y usa PUT', async () => {
    const servicio = productosMock();
    renderConApp(<AdminProductoForm servicio={servicio} />, { ...rutas, ruta: '/e/GFT-002', patron: '/e/:codigo' });
    const codigo = await screen.findByLabelText(/^Código/);
    expect(codigo.disabled).toBeTrue();
    expect(screen.getByLabelText(/^Nombre/).value).toBe('Gift card Steam 10 USD');
    fireEvent.change(screen.getByLabelText(/^Precio/), { target: { value: '9990' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('Listado')).toBeTruthy();
    expect(servicio.actualizar).toHaveBeenCalledWith('GFT-002', jasmine.objectContaining({ precio: 9990 }));
  });
});

describe('AdminUsuarios', () => {
  it('lista usuarios y no permite eliminarse a sí mismo', async () => {
    renderConApp(<AdminUsuarios servicio={usuariosMock()} />, { sesion: SESION_ADMIN });
    expect((await screen.findAllByText('Editar')).length).toBe(3);
    expect(screen.getAllByRole('button', { name: 'Eliminar' }).length).toBe(2);
  });

  it('elimina tras confirmar', async () => {
    const servicio = usuariosMock();
    renderConApp(<AdminUsuarios servicio={servicio} />, { sesion: SESION_ADMIN });
    fireEvent.click((await screen.findAllByRole('button', { name: 'Eliminar' }))[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' }).pop());
    expect(await screen.findByText(/Se eliminó a Benjamín/)).toBeTruthy();
    expect(servicio.eliminar).toHaveBeenCalledWith('156789011');
  });

  it('ficha del usuario', async () => {
    renderConApp(<AdminUsuarioDetalle servicio={usuariosMock()} />, { sesion: SESION_ADMIN, ruta: '/u/210987657', patron: '/u/:run' });
    expect(await screen.findByText('Viña del Mar')).toBeTruthy();
    expect(screen.getByText('27-01-2003')).toBeTruthy();
  });

  it('ficha de un usuario inexistente', async () => {
    renderConApp(<AdminUsuarioDetalle servicio={usuariosMock()} />, { sesion: SESION_ADMIN, ruta: '/u/1', patron: '/u/:run' });
    expect(await screen.findByText('No existe el usuario 1.')).toBeTruthy();
  });

  it('editar no pide contraseña y la manda vacía (el backend conserva la anterior)', async () => {
    const servicio = usuariosMock();
    renderConApp(<AdminUsuarioForm servicio={servicio} />,
      { sesion: SESION_ADMIN, ruta: '/u/156789011', patron: '/u/:run', extras: [['/admin/usuarios', <p>Lista usuarios</p>]] });
    fireEvent.change(await screen.findByLabelText(/^Tipo de usuario/), { target: { value: 'Administrador' } });
    expect(screen.queryByLabelText(/^Contraseña/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Lista usuarios')).toBeTruthy();
    expect(servicio.actualizar).toHaveBeenCalledWith('156789011', jasmine.objectContaining({ run: '156789011', tipo: 'Administrador', password: '' }));
    expect(servicio.existeCorreo).toHaveBeenCalledWith('vendedor@duoc.cl', '156789011');
  });

  it('nuevo usuario con RUN repetido muestra el error 409 del backend', async () => {
    const servicio = usuariosMock();
    servicio.crear.and.rejectWith(new ErrorApi(409, 'Ya existe una cuenta con ese RUN.'));
    renderConApp(<AdminUsuarioForm servicio={servicio} />, { sesion: SESION_ADMIN });
    const escribir = (etiqueta, valor) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
    await screen.findByLabelText(/^RUN/);
    escribir(/^RUN/, '190110222');
    escribir(/^Nombre/, 'Otro');
    escribir(/^Apellidos/, 'Admin');
    escribir(/^Correo/, 'otro@duoc.cl');
    escribir(/^Región/, 'Región de Ñuble');
    escribir('Comuna', 'Chillán');
    escribir(/^Dirección/, 'Calle 1');
    escribir(/^Contraseña/, 'clave1');
    escribir(/^Confirmar/, 'clave1');
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('Ya existe una cuenta con ese RUN.')).toBeTruthy();
  });
});

describe('AdminOrdenes', () => {
  it('filtra por estado pidiendo a la API', async () => {
    const servicio = ordenesMock();
    renderConApp(<AdminOrdenes servicio={servicio} />, { sesion: SESION_VENDEDOR });
    await screen.findByRole('link', { name: 'OC-1001' });
    expect(screen.getAllByRole('row').length).toBe(6); // encabezado + 5
    fireEvent.click(screen.getByRole('button', { name: 'Anulado' }));
    await hastaQue(() => screen.getAllByRole('row').length, 2);
    expect(servicio.listar).toHaveBeenCalledWith('Anulado');
  });

  it('detalle de una orden con su total', async () => {
    renderConApp(<AdminOrdenDetalle servicio={ordenesMock()} />, { sesion: SESION_ADMIN, ruta: '/o/OC-1002', patron: '/o/:numero' });
    const filaTotal = (await screen.findByText('Total')).closest('tr');
    expect(filaTotal.textContent).toContain('$13.980');
    expect(screen.getByText('10 millones GTA V Online')).toBeTruthy();
  });

  it('el personal marca una orden pendiente como entregada (PATCH)', async () => {
    const servicio = ordenesMock();
    renderConApp(<AdminOrdenDetalle servicio={servicio} />, { sesion: SESION_VENDEDOR, ruta: '/o/OC-1002', patron: '/o/:numero' });
    fireEvent.click(await screen.findByRole('button', { name: 'Marcar entregada' }));
    expect(await screen.findByText('La orden quedó como Entregado.')).toBeTruthy();
    expect(servicio.cambiarEstado).toHaveBeenCalledWith('OC-1002', 'Entregado');
    expect(screen.queryByRole('button', { name: 'Marcar entregada' })).toBeNull();
  });

  it('una orden entregada no ofrece cambiar el estado', async () => {
    renderConApp(<AdminOrdenDetalle servicio={ordenesMock()} />, { sesion: SESION_ADMIN, ruta: '/o/OC-1001', patron: '/o/:numero' });
    await screen.findByText('Total');
    expect(screen.queryByRole('button', { name: /Anular/ })).toBeNull();
  });

  it('orden inexistente', async () => {
    renderConApp(<AdminOrdenDetalle servicio={ordenesMock()} />, { sesion: SESION_ADMIN, ruta: '/o/X', patron: '/o/:numero' });
    expect(await screen.findByText('No existe la orden X.')).toBeTruthy();
  });
});
