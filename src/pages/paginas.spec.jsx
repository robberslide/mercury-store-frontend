/* ============================================================
   Pruebas de páginas: flujos completos con servicios simulados.
   Cada servicio se reemplaza con un mock de Jasmine que responde
   con promesas, igual que la API real. Por eso las pruebas usan
   async/await y findBy… / hastaQue para esperar la respuesta.
   ============================================================ */
import { fireEvent, screen, within } from '@testing-library/react';
import Catalogo from './Catalogo';
import Carrito from './Carrito';
import Pago, { erroresDePago } from './Pago';
import Login from './Login';
import Registro from './Registro';
import Contacto from './Contacto';
import DetalleProducto from './DetalleProducto';
import Confirmacion from './Confirmacion';
import Inicio from './Inicio';
import RutaProtegida from '../components/RutaProtegida';
import { Articulo, Blog, Nosotros } from './Contenido';
import MisPedidos from './MisPedidos';
import { ErrorApi } from '../services/api';
import { PRODUCTOS } from '../test/datosPrueba';
import { crearSesionMock, crearServicioMock, hastaQue, PRODUCTO_PRUEBA, renderConApp, SESION_ADMIN, SESION_CLIENTE, SESION_VENDEDOR } from '../test/utilidades';

function productosMock(lista = PRODUCTOS) {
  return crearServicioMock('productosService', {
    listar: (categoria) => (categoria ? lista.filter((p) => p.categoria === categoria) : lista),
    buscar: (codigo) => lista.find((p) => p.codigo === codigo) || null,
    destacados: (cantidad) => lista.slice(0, cantidad)
  });
}

const ITEM = { codigo: 'TST-001', nombre: 'Recarga de prueba', precio: 5000, cantidad: 2, stock: 3, imagen: '/img/producto-1.svg', respaldo: '/img/producto-1.svg' };

describe('Inicio', () => {
  it('pide 4 destacados a la API y los muestra', async () => {
    const servicio = productosMock();
    renderConApp(<Inicio servicio={servicio} />);
    expect(screen.getByRole('status').textContent).toContain('Cargando');
    expect((await screen.findAllByTestId(/^tarjeta-/)).length).toBe(4);
    expect(servicio.destacados).toHaveBeenCalledWith(4);
  });

  it('si la API falla muestra el error y permite reintentar', async () => {
    const servicio = productosMock();
    servicio.destacados.and.rejectWith(new ErrorApi(0, 'No pudimos conectar con el servidor.'));
    renderConApp(<Inicio servicio={servicio} />);
    expect(await screen.findByText('No pudimos conectar con el servidor.')).toBeTruthy();
    servicio.destacados.and.resolveTo(PRODUCTOS.slice(0, 4));
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect((await screen.findAllByTestId(/^tarjeta-/)).length).toBe(4);
  });
});

describe('Catalogo', () => {
  it('lista los productos de la API y filtra al escribir', async () => {
    renderConApp(<Catalogo servicio={productosMock()} />);
    expect((await screen.findAllByTestId(/^tarjeta-/)).length).toBe(11);

    // "steam" aparece en el nombre de la gift card y en la descripción del juego de PC
    fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'steam' } });
    expect(screen.getAllByTestId(/^tarjeta-/).map((t) => t.dataset.testid)).toEqual(['tarjeta-GFT-002', 'tarjeta-JPC-001']);
  });

  it('toma la categoría desde la URL', async () => {
    renderConApp(<Catalogo servicio={productosMock()} />, { ruta: '/productos?categoria=Merch' });
    expect((await screen.findAllByTestId(/^tarjeta-/)).length).toBe(2);
  });

  it('muestra un mensaje cuando nada coincide', async () => {
    renderConApp(<Catalogo servicio={productosMock()} />);
    await screen.findAllByTestId(/^tarjeta-/);
    fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'zzzz' } });
    expect(screen.getByText(/No encontramos productos/)).toBeTruthy();
  });

  it('al agregar actualiza el carro global y muestra el aviso', async () => {
    renderConApp(<Catalogo servicio={productosMock([PRODUCTO_PRUEBA])} />);
    fireEvent.click(await screen.findByRole('button', { name: /agregar recarga de prueba/i }));
    expect(screen.getByRole('status').textContent).toContain('se agregó');
  });
});

describe('DetalleProducto', () => {
  it('muestra la ficha, cambia de vista y agrega la cantidad elegida', async () => {
    const producto = { ...PRODUCTO_PRUEBA, imagenes: ['/img/producto-1.svg', '/img/producto-2.svg'] };
    const servicio = productosMock([producto]);
    renderConApp(<DetalleProducto servicio={servicio} />, { ruta: '/productos/TST-001', patron: '/productos/:codigo' });

    expect(await screen.findByRole('heading', { name: 'Recarga de prueba' })).toBeTruthy();
    expect(servicio.buscar).toHaveBeenCalledWith('TST-001');
    expect(servicio.listar).toHaveBeenCalledWith('Recargas'); // relacionados de la misma categoría
    fireEvent.click(screen.getByRole('tab', { name: 'Vista 2' }));
    expect(screen.getByRole('tab', { name: 'Vista 2' }).getAttribute('aria-selected')).toBe('true');

    fireEvent.click(screen.getByLabelText('Sumar uno'));
    expect(screen.getByTestId('valor-cantidad').textContent).toBe('2');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carro' }));
    expect(screen.getByRole('status').textContent).toContain('se agregó');
  });

  it('avisa cuando el código no existe', async () => {
    renderConApp(<DetalleProducto servicio={productosMock([])} />, { ruta: '/productos/NADA', patron: '/productos/:codigo' });
    expect(await screen.findByText('Producto no encontrado')).toBeTruthy();
  });

  it('sin stock no ofrece agregar', async () => {
    renderConApp(<DetalleProducto servicio={productosMock([{ ...PRODUCTO_PRUEBA, stock: 0 }])} />,
      { ruta: '/productos/TST-001', patron: '/productos/:codigo' });
    expect(await screen.findByText(/Sin stock por ahora/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Agregar al carro' })).toBeNull();
  });
});

describe('Carrito', () => {
  it('vacío invita a ver el catálogo', () => {
    renderConApp(<Carrito />, { carrito: { items: [], cupon: null } });
    expect(screen.getByText('Tu carro está vacío')).toBeTruthy();
  });

  it('muestra items, aplica el cupón validado por la API y recalcula el total', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response(JSON.stringify({ codigo: 'GAMER20', descuento: 20, detalle: '20% en recargas' }), { status: 200 }));
    renderConApp(<Carrito />, { carrito: { items: [ITEM], cupon: null } });
    expect(screen.getByTestId('total').textContent).toBe('$10.000');

    fireEvent.change(screen.getByLabelText('¿Tienes un cupón?'), { target: { value: 'GAMER20' } });
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
    await hastaQue(() => screen.getByTestId('total').textContent, '$8.000');
    expect(window.fetch.calls.mostRecent().args[0]).toMatch(/\/cupones\/GAMER20$/);
  });

  it('suma unidades y vacía el carro', () => {
    renderConApp(<Carrito />, { carrito: { items: [ITEM], cupon: null } });
    fireEvent.click(screen.getByLabelText('Sumar uno'));
    expect(screen.getByTestId('valor-cantidad').textContent).toBe('3');
    fireEvent.click(screen.getByRole('button', { name: 'Vaciar carro' }));
    expect(screen.getByText('Tu carro está vacío')).toBeTruthy();
  });

  it('Ir a pagar navega al checkout', () => {
    renderConApp(<Carrito />, { carrito: { items: [ITEM], cupon: null }, extras: [['/pago', <p>Pantalla de pago</p>]], patron: '/' });
    fireEvent.click(screen.getByRole('button', { name: 'Ir a pagar' }));
    expect(screen.getByText('Pantalla de pago')).toBeTruthy();
  });
});

describe('Pago', () => {
  const HOY = new Date(2026, 10, 17);
  const TARJETA_OK = { numero: '4111 1111 1111 1111', titular: 'Ana Pérez', vencimiento: '12/28', cvv: '123', rutTitular: '203456786', comprobante: '' };

  describe('erroresDePago (lógica)', () => {
    it('sin errores con una tarjeta válida', () => {
      expect(erroresDePago('Tarjeta', TARJETA_OK, HOY)).toEqual({});
    });

    it('marca cada dato inválido de la tarjeta', () => {
      const errores = erroresDePago('Tarjeta', { numero: '4111 1111 1111 1112', titular: 'A', vencimiento: '01/20', cvv: '1', rutTitular: '19011022K' }, HOY);
      expect(Object.keys(errores).sort()).toEqual(['cvv', 'numero', 'rutTitular', 'titular', 'vencimiento']);
    });

    it('para Mach o transferencia exige comprobante', () => {
      expect(erroresDePago('Mach', { comprobante: '12' }).comprobante).toBeDefined();
      expect(erroresDePago('Transferencia', { comprobante: '84920175' })).toEqual({});
    });
  });

  /** Catálogo simulado: el producto del carro con su precio y stock reales. */
  function catalogoMock(producto = PRODUCTO_PRUEBA) {
    return crearServicioMock('productosService', { listar: [producto] });
  }

  function ordenesMock(respuesta = { numero: 'OC-2000' }) {
    return crearServicioMock('ordenesService', { crear: respuesta });
  }

  function montarPago({ servicioOrdenes = ordenesMock(), servicioProductos = catalogoMock(), sesion = SESION_CLIENTE, cupon = null } = {}) {
    return renderConApp(
      <Pago servicioOrdenes={servicioOrdenes} servicioProductos={servicioProductos} />,
      { sesion, carrito: { items: [ITEM], cupon }, patron: '/pago', ruta: '/pago',
        extras: [['/confirmacion/:numero', <p>Confirmación lista</p>]] }
    );
  }

  function completarMach() {
    fireEvent.click(screen.getByLabelText('Mach'));
    fireEvent.change(screen.getByLabelText(/Número de comprobante/), { target: { value: '84920175' } });
    fireEvent.change(screen.getByLabelText(/Usuario o ID de jugador/), { target: { value: 'NinjaCL' } });
  }

  it('con el carro vacío no muestra el formulario', () => {
    renderConApp(<Pago />, { carrito: { items: [], cupon: null } });
    expect(screen.queryByLabelText('Formulario de pago')).toBeNull();
  });

  it('no crea la orden si hay errores', () => {
    const ordenes = ordenesMock();
    montarPago({ servicioOrdenes: ordenes });
    fireEvent.click(screen.getByRole('button', { name: /^Pagar/ }));
    expect(ordenes.crear).not.toHaveBeenCalled();
    expect(screen.getByText('Revisa los campos marcados en rojo.')).toBeTruthy();
  });

  it('detecta la marca y formatea el número mientras se escribe', () => {
    montarPago();
    const numero = screen.getByLabelText(/Número de tarjeta/);
    fireEvent.change(numero, { target: { value: '5555555555554444' } });
    expect(numero.value).toBe('5555 5555 5555 4444');
    expect(screen.getByText('Tarjeta Mastercard')).toBeTruthy();
  });

  it('con datos válidos manda a la API solo códigos y cantidades, vacía el carro y navega', async () => {
    const ordenes = ordenesMock({ numero: 'OC-2000' });
    montarPago({ servicioOrdenes: ordenes, cupon: { clave: 'MERCURY10', descuento: 10 } });

    completarMach();
    fireEvent.click(screen.getByRole('button', { name: /^Pagar/ }));

    expect(await screen.findByText('Confirmación lista')).toBeTruthy();
    expect(ordenes.crear).toHaveBeenCalledOnceWith({
      items: [{ codigo: 'TST-001', cantidad: 2 }], cupon: 'MERCURY10', correo: 'cliente@gmail.com',
      usuarioJuego: 'NinjaCL', telefono: '', metodo: 'Mach', comprobante: '84920175'
    });
  });

  it('si el precio o el stock cambiaron, no cobra: corrige el carro y avisa', async () => {
    const ordenes = ordenesMock();
    // en el catálogo ahora solo queda 1 unidad y subió el precio
    montarPago({ servicioOrdenes: ordenes, servicioProductos: catalogoMock({ ...PRODUCTO_PRUEBA, stock: 1, precio: 6000 }) });

    completarMach();
    fireEvent.click(screen.getByRole('button', { name: /^Pagar/ }));

    expect(await screen.findByText(/Actualizamos tu carro/)).toBeTruthy();
    expect(ordenes.crear).not.toHaveBeenCalled();
    expect(screen.getByTestId('total').textContent).toBe('$6.000');
  });

  it('si el backend responde 409 (otro cliente compró antes) muestra su mensaje y no navega', async () => {
    const ordenes = ordenesMock();
    ordenes.crear.and.rejectWith(new ErrorApi(409, 'Stock insuficiente para "Recarga de prueba": quedan 1 unidades.'));
    montarPago({ servicioOrdenes: ordenes });

    completarMach();
    fireEvent.click(screen.getByRole('button', { name: /^Pagar/ }));

    expect(await screen.findByText(/Stock insuficiente/)).toBeTruthy();
    expect(screen.queryByText('Confirmación lista')).toBeNull();
  });

  it('mientras se procesa, el botón queda deshabilitado (evita pagar dos veces)', async () => {
    let terminar;
    const ordenes = ordenesMock();
    ordenes.crear.and.returnValue(new Promise((resolver) => { terminar = resolver; }));
    montarPago({ servicioOrdenes: ordenes });
    completarMach();
    fireEvent.click(screen.getByRole('button', { name: /^Pagar/ }));

    const boton = await screen.findByRole('button', { name: 'Procesando pago…' });
    expect(boton.disabled).toBeTrue();
    terminar({ numero: 'OC-2002' });
    expect(await screen.findByText('Confirmación lista')).toBeTruthy();
  });

  it('con tarjeta envía solo marca y últimos 4 dígitos (fecha simulada con jasmine.clock)', async () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(HOY);
    const ordenes = ordenesMock({ numero: 'OC-2001' });
    montarPago({ servicioOrdenes: ordenes });

    const escribir = (etiqueta, valor) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
    escribir(/Número de tarjeta/, '4111111111111111');
    escribir(/Nombre del titular/, 'Ana Pérez');
    escribir(/Vencimiento/, '1228');
    escribir(/CVV/, '123');
    escribir(/RUN del titular/, '203456786');
    escribir(/Usuario o ID de jugador/, 'AnaGamer');
    fireEvent.click(screen.getByRole('button', { name: /^Pagar/ }));
    jasmine.clock().uninstall();

    await hastaQue(() => ordenes.crear.calls.count(), 1);
    const orden = ordenes.crear.calls.mostRecent().args[0];
    expect(orden.metodo).toBe('Visa •••• 1111');
    expect(JSON.stringify(orden)).not.toContain('4111111111111111');
  });
});

describe('Confirmacion', () => {
  it('muestra el pedido que entrega la API', async () => {
    const servicio = jasmine.createSpyObj('ordenesService', ['buscar']);
    servicio.buscar.and.resolveTo({
      numero: 'OC-2000', fecha: '2026-11-17', metodo: 'Mach', estado: 'Pendiente', usuarioJuego: 'NinjaCL',
      items: [{ nombre: 'Item', cantidad: 1, precio: 9000 }], descuento: 900, cupon: 'MERCURY10', total: 8100
    });
    renderConApp(<Confirmacion servicio={servicio} />, { ruta: '/confirmacion/OC-2000', patron: '/confirmacion/:numero' });
    expect(await screen.findByRole('heading', { name: 'Pedido OC-2000' })).toBeTruthy();
    expect(servicio.buscar).toHaveBeenCalledWith('OC-2000');
    expect(screen.getByText('Cupón MERCURY10')).toBeTruthy();
  });

  it('avisa si el pedido no existe o es de otro cliente', async () => {
    const servicio = crearServicioMock('ordenesService', { buscar: null });
    renderConApp(<Confirmacion servicio={servicio} />, { ruta: '/confirmacion/X', patron: '/confirmacion/:numero' });
    expect(await screen.findByText('No encontramos ese pedido')).toBeTruthy();
  });
});

describe('MisPedidos', () => {
  it('lista los pedidos del usuario conectado', async () => {
    const servicio = crearServicioMock('ordenesService', {
      mias: [{ numero: 'OC-1006', fecha: '2026-11-25', estado: 'Pendiente', total: 8990, items: [{ cantidad: 2 }] }]
    });
    renderConApp(<MisPedidos servicio={servicio} />, { sesion: SESION_CLIENTE });
    expect(await screen.findByRole('link', { name: 'OC-1006' })).toBeTruthy();
    expect(screen.getByText('$8.990')).toBeTruthy();
  });

  it('sin pedidos invita a comprar', async () => {
    renderConApp(<MisPedidos servicio={crearServicioMock('ordenesService', { mias: [] })} />, { sesion: SESION_CLIENTE });
    expect(await screen.findByText('Todavía no tienes pedidos.')).toBeTruthy();
  });
});

describe('Login', () => {
  const rutas = { patron: '/login', ruta: '/login', extras: [['/', <p>Tienda</p>], ['/admin', <p>Panel</p>]] };

  it('valida los campos antes de llamar al servicio', () => {
    const { servicioSesion } = renderConApp(<Login />, rutas);
    fireEvent.change(screen.getByLabelText(/Correo/), { target: { value: 'ana@hotmail.com' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/), { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(servicioSesion.iniciar).not.toHaveBeenCalled();
    expect(screen.getAllByRole('alert').length).toBe(2);
  });

  it('muestra el error del backend cuando las credenciales no coinciden', async () => {
    const servicio = crearSesionMock(null);
    servicio.iniciar.and.resolveTo({ ok: false, mensaje: 'Credenciales incorrectas' });
    renderConApp(<Login />, { ...rutas, servicioSesion: servicio });

    fireEvent.change(screen.getByLabelText(/Correo/), { target: { value: 'ana@gmail.com' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/), { target: { value: 'clave1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Credenciales incorrectas')).toBeTruthy();
  });

  it('redirige al panel si entra un vendedor', async () => {
    const servicio = crearSesionMock(null);
    servicio.iniciar.and.resolveTo({ ok: true, sesion: SESION_VENDEDOR });
    renderConApp(<Login />, { ...rutas, servicioSesion: servicio });

    fireEvent.change(screen.getByLabelText(/Correo/), { target: { value: 'vendedor@duoc.cl' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/), { target: { value: 'vende123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Panel')).toBeTruthy();
  });

  it('si la sesión expiró lo explica', () => {
    renderConApp(<Login />, { ...rutas, ruta: { pathname: '/login', state: { motivo: 'expirada' } } });
    expect(screen.getByText('Tu sesión expiró. Vuelve a ingresar.')).toBeTruthy();
  });

  it('valida en vivo al salir del campo', () => {
    renderConApp(<Login />, rutas);
    const correo = screen.getByLabelText(/Correo/);
    fireEvent.blur(correo, { target: { value: '' } });
    expect(screen.getByRole('alert').textContent).toBe('Correo es obligatorio.');
    fireEvent.change(correo, { target: { value: 'ana@gmail.com' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('Registro', () => {
  function servicioUsuarios() {
    return crearServicioMock('usuariosService', {
      registrar: (u) => ({ ...u, tipo: 'Cliente' }),
      existeCorreo: false
    });
  }

  function completar(datos) {
    Object.entries(datos).forEach(([etiqueta, valor]) =>
      fireEvent.change(screen.getByLabelText(new RegExp(`^${etiqueta}`)), { target: { value: valor } }));
  }

  const VALIDOS = {
    RUN: '203456786', Nombre: 'Ana', Apellidos: 'Pérez Soto', Correo: 'ana@gmail.com',
    'Región': 'Región de Valparaíso', 'Dirección': 'Av. Libertad 100', 'Contraseña': 'clave1', 'Confirmar contraseña': 'clave1'
  };

  it('al elegir región carga sus comunas', () => {
    renderConApp(<Registro servicio={servicioUsuarios()} />);
    const comuna = screen.getByLabelText('Comuna');
    expect(comuna.disabled).toBeTrue();
    completar({ 'Región': 'Región de Valparaíso' });
    expect(comuna.disabled).toBeFalse();
    expect(within(comuna).getByRole('option', { name: 'Viña del Mar' })).toBeTruthy();
  });

  it('rechaza un RUN inválido y contraseñas distintas', async () => {
    const servicio = servicioUsuarios();
    renderConApp(<Registro servicio={servicio} />);
    completar({ ...VALIDOS, RUN: '19011022K', 'Confirmar contraseña': 'otra' });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByText('Las contraseñas no coinciden.')).toBeTruthy();
    expect(screen.getByText(/RUN inválido/)).toBeTruthy();
    expect(servicio.registrar).not.toHaveBeenCalled();
  });

  it('consulta a la API si el correo ya está registrado', async () => {
    const servicio = servicioUsuarios();
    servicio.existeCorreo.and.resolveTo(true);
    renderConApp(<Registro servicio={servicio} />);
    completar(VALIDOS);
    fireEvent.change(screen.getByLabelText('Comuna'), { target: { value: 'Viña del Mar' } });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(await screen.findByText('Ya hay una cuenta con ese correo.')).toBeTruthy();
    expect(servicio.existeCorreo).toHaveBeenCalledWith('ana@gmail.com');
    expect(servicio.registrar).not.toHaveBeenCalled();
  });

  it('registra al cliente en la API con datos válidos', async () => {
    const servicio = servicioUsuarios();
    renderConApp(<Registro servicio={servicio} />);
    completar(VALIDOS);
    fireEvent.change(screen.getByLabelText('Comuna'), { target: { value: 'Viña del Mar' } });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByText(/Tu cuenta quedó creada/)).toBeTruthy();
    expect(servicio.registrar).toHaveBeenCalledWith(jasmine.objectContaining({ run: '203456786', tipo: 'Cliente', comuna: 'Viña del Mar', password: 'clave1' }));
  });

  it('muestra el error del backend (por ejemplo, RUN ya registrado)', async () => {
    const servicio = servicioUsuarios();
    servicio.registrar.and.rejectWith(new ErrorApi(409, 'Ya existe una cuenta con ese RUN.'));
    renderConApp(<Registro servicio={servicio} />);
    completar(VALIDOS);
    fireEvent.change(screen.getByLabelText('Comuna'), { target: { value: 'Viña del Mar' } });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(await screen.findByText('Ya existe una cuenta con ese RUN.')).toBeTruthy();
  });
});

describe('Contacto', () => {
  it('no envía si faltan campos obligatorios', () => {
    const onEnviar = jasmine.createSpy('onEnviar');
    renderConApp(<Contacto onEnviar={onEnviar} />);
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect(onEnviar).not.toHaveBeenCalled();
    expect(screen.getByText('Nombre es obligatorio.')).toBeTruthy();
  });

  it('envía, limpia el formulario y muestra la confirmación', () => {
    const onEnviar = jasmine.createSpy('onEnviar');
    renderConApp(<Contacto onEnviar={onEnviar} />);
    fireEvent.change(screen.getByLabelText(/Nombre completo/), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText(/^Mensaje/), { target: { value: 'Hola, consulta por un código.' } });
    expect(screen.getByTestId('contador-mensaje').textContent).toBe('29 / 500');
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(onEnviar).toHaveBeenCalledWith({ nombre: 'Ana', correo: '', mensaje: 'Hola, consulta por un código.' });
    expect(screen.getByText(/Recibimos tu mensaje/)).toBeTruthy();
    expect(screen.getByLabelText(/Nombre completo/).value).toBe('');
  });
});

describe('RutaProtegida', () => {
  const extras = [['/login', <p>Pantalla login</p>], ['/', <p>Inicio tienda</p>]];

  it('sin sesión manda al login', () => {
    renderConApp(<RutaProtegida roles={['Administrador']}><p>Secreto</p></RutaProtegida>, { ruta: '/admin', patron: '/admin', extras });
    expect(screen.getByText('Pantalla login')).toBeTruthy();
  });

  it('con un rol no permitido redirige', () => {
    renderConApp(<RutaProtegida roles={['Administrador']} sinPermiso="/"><p>Secreto</p></RutaProtegida>,
      { sesion: SESION_CLIENTE, ruta: '/admin', patron: '/admin', extras });
    expect(screen.getByText('Inicio tienda')).toBeTruthy();
  });

  it('sin roles indicados basta con tener sesión (checkout, mis pedidos)', () => {
    renderConApp(<RutaProtegida><p>Pagar</p></RutaProtegida>, { sesion: SESION_CLIENTE, ruta: '/pago', patron: '/pago' });
    expect(screen.getByText('Pagar')).toBeTruthy();
  });

  it('con el rol correcto muestra el contenido', () => {
    renderConApp(<RutaProtegida roles={['Administrador']}><p>Secreto</p></RutaProtegida>, { sesion: SESION_ADMIN, ruta: '/admin', patron: '/admin' });
    expect(screen.getByText('Secreto')).toBeTruthy();
  });
});

describe('páginas de contenido', () => {
  it('Blog lista las guías y el artículo muestra sus secciones', () => {
    renderConApp(<Blog />);
    expect(screen.getAllByText('Leer la guía').length).toBe(2);
  });

  it('Artículo existente e inexistente', () => {
    renderConApp(<Articulo />, { ruta: '/blog/tienda-falsa', patron: '/blog/:id' });
    expect(screen.getByRole('heading', { name: 'Cinco señales de una tienda falsa' })).toBeTruthy();
  });

  it('Artículo inexistente muestra 404', () => {
    renderConApp(<Articulo />, { ruta: '/blog/nada', patron: '/blog/:id' });
    expect(screen.getByText('404')).toBeTruthy();
  });

  it('Nosotros muestra las reglas de la tienda', () => {
    renderConApp(<Nosotros />);
    expect(screen.getByText(/Nunca pedimos la contraseña/)).toBeTruthy();
  });
});
