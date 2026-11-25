/* ============================================================
   Pruebas de componentes de presentación.
   Se verifica: qué muestran según sus props, cómo cambia su
   estado interno y que avisen al padre (callbacks) usando spies
   de Jasmine (jasmine.createSpy).
   ============================================================ */
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TarjetaProducto from './TarjetaProducto';
import SelectorCantidad from './SelectorCantidad';
import ImagenProducto from './ImagenProducto';
import CampoFormulario from './CampoFormulario';
import ResumenPedido from './ResumenPedido';
import FormularioCupon from './FormularioCupon';
import ItemCarrito from './ItemCarrito';
import ConfirmarEliminar from './ConfirmarEliminar';
import PiePagina from './PiePagina';
import { FUTURO, PRODUCTO_PRUEBA } from '../test/utilidades';

const conRouter = (ui) => render(<MemoryRouter future={FUTURO}>{ui}</MemoryRouter>);

describe('TarjetaProducto', () => {
  it('muestra nombre, categoría, precio y descripción desde sus props', () => {
    conRouter(<TarjetaProducto producto={PRODUCTO_PRUEBA} />);
    expect(screen.getByText('Recarga de prueba')).toBeTruthy();
    expect(screen.getByText('Recargas')).toBeTruthy();
    expect(screen.getByText('$5.000')).toBeTruthy();
    expect(screen.getByText(/solo para las pruebas/)).toBeTruthy();
  });

  it('en modo compacto oculta la descripción', () => {
    conRouter(<TarjetaProducto producto={PRODUCTO_PRUEBA} compacta />);
    expect(screen.queryByText(/solo para las pruebas/)).toBeNull();
  });

  it('llama a onAgregar con el producto al apretar Agregar', () => {
    const onAgregar = jasmine.createSpy('onAgregar');
    conRouter(<TarjetaProducto producto={PRODUCTO_PRUEBA} onAgregar={onAgregar} />);
    fireEvent.click(screen.getByRole('button', { name: /agregar recarga de prueba/i }));
    expect(onAgregar).toHaveBeenCalledOnceWith(PRODUCTO_PRUEBA);
  });

  it('deshabilita el botón y muestra Agotado si no hay stock', () => {
    conRouter(<TarjetaProducto producto={{ ...PRODUCTO_PRUEBA, stock: 0 }} />);
    const boton = screen.getByRole('button', { name: /agregar/i });
    expect(boton.disabled).toBeTrue();
    expect(boton.textContent).toBe('Agotado');
    expect(screen.getByText('Sin stock')).toBeTruthy();
  });

  it('muestra "Gratis" cuando el precio es 0 y avisa stock crítico', () => {
    conRouter(<TarjetaProducto producto={{ ...PRODUCTO_PRUEBA, precio: 0, stock: 1 }} />);
    expect(screen.getByText('Gratis')).toBeTruthy();
    expect(screen.getByText('Quedan 1')).toBeTruthy();
  });

  it('enlaza a la ficha del producto', () => {
    conRouter(<TarjetaProducto producto={PRODUCTO_PRUEBA} />);
    // la imagen y el título enlazan a la misma ficha
    const enlaces = screen.getAllByRole('link', { name: 'Recarga de prueba' });
    expect(enlaces.length).toBe(2);
    enlaces.forEach((a) => expect(a.getAttribute('href')).toBe('/productos/TST-001'));
  });
});

describe('SelectorCantidad', () => {
  it('muestra el valor recibido y avisa +1 / -1', () => {
    const onCambiar = jasmine.createSpy('onCambiar');
    render(<SelectorCantidad valor={2} max={5} onCambiar={onCambiar} />);
    expect(screen.getByTestId('valor-cantidad').textContent).toBe('2');

    fireEvent.click(screen.getByLabelText('Sumar uno'));
    fireEvent.click(screen.getByLabelText('Restar uno'));
    expect(onCambiar.calls.allArgs()).toEqual([[1], [-1]]);
  });

  it('bloquea restar en el mínimo y sumar en el máximo', () => {
    render(<SelectorCantidad valor={1} max={1} onCambiar={() => {}} />);
    expect(screen.getByLabelText('Restar uno').disabled).toBeTrue();
    expect(screen.getByLabelText('Sumar uno').disabled).toBeTrue();
  });

  it('con permitirQuitar deja bajar de 1 (para sacar del carro)', () => {
    render(<SelectorCantidad valor={1} permitirQuitar onCambiar={() => {}} />);
    expect(screen.getByLabelText('Restar uno').disabled).toBeFalse();
  });
});

describe('ImagenProducto', () => {
  it('usa la foto real mientras carga bien', () => {
    render(<ImagenProducto foto="/foto.jpg" respaldo="/dibujo.svg" alt="Foto" />);
    expect(screen.getByAltText('Foto').getAttribute('src')).toBe('/foto.jpg');
  });

  it('cambia su estado a la ilustración cuando la foto falla', () => {
    render(<ImagenProducto foto="/no-existe.jpg" respaldo="/dibujo.svg" alt="Foto" />);
    const img = screen.getByAltText('Foto');
    fireEvent.error(img);
    expect(img.getAttribute('src')).toBe('/dibujo.svg');
    expect(img.dataset.respaldo).toBe('si');
  });

  it('vuelve a intentar con la foto nueva si cambian las props', () => {
    const { rerender } = render(<ImagenProducto foto="/a.jpg" respaldo="/a.svg" alt="Foto" />);
    fireEvent.error(screen.getByAltText('Foto'));
    rerender(<ImagenProducto foto="/b.jpg" respaldo="/b.svg" alt="Foto" />);
    expect(screen.getByAltText('Foto').getAttribute('src')).toBe('/b.jpg');
  });
});

describe('CampoFormulario', () => {
  it('muestra la ayuda cuando no hay error y el error cuando lo hay', () => {
    const { rerender } = render(<CampoFormulario id="nombre" etiqueta="Nombre" ayuda="Tu nombre" value="" onChange={() => {}} />);
    expect(screen.getByText('Tu nombre')).toBeTruthy();

    rerender(<CampoFormulario id="nombre" etiqueta="Nombre" ayuda="Tu nombre" error="Falta" value="" onChange={() => {}} />);
    expect(screen.getByRole('alert').textContent).toBe('Falta');
    expect(screen.getByLabelText(/Nombre/).classList).toContain('is-invalid');
  });

  it('el contador de caracteres se marca al exceder el máximo', () => {
    render(<CampoFormulario id="mensaje" etiqueta="Mensaje" maximo={5} value="123456" onChange={() => {}} />);
    const contador = screen.getByTestId('contador-mensaje');
    expect(contador.textContent).toBe('6 / 5');
    expect(contador.classList).toContain('text-danger');
  });

  it('marca los obligatorios con asterisco', () => {
    render(<CampoFormulario id="x" etiqueta="Correo" requerido value="" onChange={() => {}} />);
    expect(screen.getByText('*')).toBeTruthy();
  });
});

describe('ResumenPedido', () => {
  const resumen = { subtotal: 20000, cupon: 'MERCURY10', porcentaje: 10, descuento: 2000, total: 18000 };

  it('muestra subtotal, descuento y total formateados', () => {
    render(<ResumenPedido resumen={resumen} />);
    expect(screen.getByTestId('subtotal').textContent).toBe('$20.000');
    expect(screen.getByTestId('descuento').textContent).toContain('$2.000');
    expect(screen.getByTestId('total').textContent).toBe('$18.000');
  });

  it('no muestra la línea de cupón si no hay cupón, y lista los items si se pasan', () => {
    render(<ResumenPedido resumen={{ ...resumen, cupon: null }} items={[{ codigo: 'A', nombre: 'Item A', cantidad: 2, precio: 100 }]} />);
    expect(screen.queryByTestId('descuento')).toBeNull();
    expect(screen.getByText('2 × Item A')).toBeTruthy();
  });

  it('renderiza los children al final (botones)', () => {
    render(<ResumenPedido resumen={resumen}><button type="button">Pagar</button></ResumenPedido>);
    expect(screen.getByRole('button', { name: 'Pagar' })).toBeTruthy();
  });
});

describe('FormularioCupon', () => {
  it('usa el validador inyectado (mock de la API) y aplica el cupón si es válido', async () => {
    const validar = jasmine.createSpy('validar').and.resolveTo({ ok: true, clave: 'PRUEBA', descuento: 15, mensaje: 'Aplicado' });
    const onAplicar = jasmine.createSpy('onAplicar');
    render(<FormularioCupon validar={validar} onAplicar={onAplicar} onQuitar={() => {}} />);

    fireEvent.change(screen.getByLabelText('¿Tienes un cupón?'), { target: { value: 'prueba' } });
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect((await screen.findByRole('status')).textContent).toBe('Aplicado');
    expect(validar).toHaveBeenCalledWith('prueba');
    expect(onAplicar).toHaveBeenCalledWith({ clave: 'PRUEBA', descuento: 15 });
  });

  it('muestra el error y no aplica si la API dice que el cupón no existe', async () => {
    const validar = jasmine.createSpy('validar').and.resolveTo({ ok: false, mensaje: 'Ese cupón no existe o ya venció.' });
    const onAplicar = jasmine.createSpy('onAplicar');
    render(<FormularioCupon validar={validar} onAplicar={onAplicar} onQuitar={() => {}} />);
    fireEvent.change(screen.getByLabelText('¿Tienes un cupón?'), { target: { value: 'FALSO' } });
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect((await screen.findByRole('status')).textContent).toContain('no existe');
    expect(onAplicar).not.toHaveBeenCalled();
  });

  it('si la API no responde muestra el error de conexión', async () => {
    const validar = jasmine.createSpy('validar').and.rejectWith(new Error('No pudimos conectar con el servidor.'));
    render(<FormularioCupon validar={validar} onAplicar={() => {}} onQuitar={() => {}} />);
    fireEvent.change(screen.getByLabelText('¿Tienes un cupón?'), { target: { value: 'X' } });
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect((await screen.findByRole('status')).textContent).toContain('No pudimos conectar');
  });

  it('el botón Aplicar está deshabilitado mientras no se escriba nada', () => {
    render(<FormularioCupon onAplicar={() => {}} onQuitar={() => {}} />);
    expect(screen.getByRole('button', { name: 'Aplicar' }).disabled).toBeTrue();
  });

  it('con cupón activo muestra la opción de quitarlo', () => {
    const onQuitar = jasmine.createSpy('onQuitar');
    render(<FormularioCupon cuponActivo={{ clave: 'GAMER20', descuento: 20 }} onAplicar={() => {}} onQuitar={onQuitar} />);
    expect(screen.getByText('GAMER20')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Quitar cupón' }));
    expect(onQuitar).toHaveBeenCalled();
  });
});

describe('ItemCarrito', () => {
  const item = { codigo: 'TST-001', nombre: 'Recarga de prueba', precio: 5000, cantidad: 2, stock: 3, imagen: '/img/producto-1.svg', respaldo: '/img/producto-1.svg' };

  it('calcula el subtotal de la línea', () => {
    render(<ul><ItemCarrito item={item} onCambiar={() => {}} onEliminar={() => {}} /></ul>);
    expect(screen.getByText('$10.000')).toBeTruthy();
  });

  it('avisa el cambio de cantidad y la eliminación con el código', () => {
    const onCambiar = jasmine.createSpy('onCambiar');
    const onEliminar = jasmine.createSpy('onEliminar');
    render(<ul><ItemCarrito item={item} onCambiar={onCambiar} onEliminar={onEliminar} /></ul>);

    fireEvent.click(screen.getByLabelText('Sumar uno'));
    fireEvent.click(screen.getByRole('button', { name: 'Quitar' }));

    expect(onCambiar).toHaveBeenCalledWith('TST-001', 1);
    expect(onEliminar).toHaveBeenCalledWith('TST-001');
  });
});

describe('ConfirmarEliminar', () => {
  it('se muestra solo cuando hay un elemento y confirma o cancela', () => {
    const onConfirmar = jasmine.createSpy('onConfirmar');
    const onCancelar = jasmine.createSpy('onCancelar');
    render(<ConfirmarEliminar elemento="Producto X" onConfirmar={onConfirmar} onCancelar={onCancelar} />);

    expect(screen.getByText('Producto X')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onConfirmar).toHaveBeenCalledTimes(1);
    expect(onCancelar).toHaveBeenCalled();
  });

  it('no renderiza nada si elemento es null', () => {
    render(<ConfirmarEliminar elemento={null} onConfirmar={() => {}} onCancelar={() => {}} />);
    expect(screen.queryByText('Confirmar eliminación')).toBeNull();
  });
});

it('PiePagina muestra el año recibido por props', () => {
  conRouter(<PiePagina anio={2030} />);
  expect(screen.getByText(/© 2030 Mercury Store/)).toBeTruthy();
});
