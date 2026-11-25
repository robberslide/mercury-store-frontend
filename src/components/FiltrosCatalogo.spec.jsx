import { fireEvent, render, screen } from '@testing-library/react';
import FiltrosCatalogo, { FILTROS_VACIOS, filtrarProductos } from './FiltrosCatalogo';
import { CATEGORIAS } from '../data/datos';
import { PRODUCTOS as PRODUCTOS_INICIALES } from '../test/datosPrueba';

describe('filtrarProductos (lógica)', () => {
  it('sin filtros devuelve todo en el orden original', () => {
    expect(filtrarProductos(PRODUCTOS_INICIALES, FILTROS_VACIOS).length).toBe(PRODUCTOS_INICIALES.length);
  });

  it('busca por texto en nombre o descripción, sin importar mayúsculas', () => {
    const r = filtrarProductos(PRODUCTOS_INICIALES, { ...FILTROS_VACIOS, texto: 'FORTNITE' });
    expect(r.map((p) => p.codigo)).toEqual(['REC-001', 'REC-002']);
  });

  it('filtra por categoría', () => {
    const r = filtrarProductos(PRODUCTOS_INICIALES, { ...FILTROS_VACIOS, categoria: 'Gift cards' });
    expect(r.every((p) => p.categoria === 'Gift cards')).toBeTrue();
    expect(r.length).toBe(2);
  });

  it('ordena por precio y por nombre', () => {
    const asc = filtrarProductos(PRODUCTOS_INICIALES, { ...FILTROS_VACIOS, orden: 'precio-asc' });
    expect(asc[0].precio).toBe(0);
    const desc = filtrarProductos(PRODUCTOS_INICIALES, { ...FILTROS_VACIOS, orden: 'precio-desc' });
    expect(desc[0].codigo).toBe('GFT-001');
    const nombre = filtrarProductos(PRODUCTOS_INICIALES, { ...FILTROS_VACIOS, orden: 'nombre' });
    expect(nombre[0].nombre).toBe('1.000 monedas Fortnite');
  });

  it('solo con stock excluye los agotados', () => {
    const lista = [{ ...PRODUCTOS_INICIALES[0], stock: 0 }, PRODUCTOS_INICIALES[1]];
    expect(filtrarProductos(lista, { ...FILTROS_VACIOS, soloStock: true }).length).toBe(1);
  });
});

describe('FiltrosCatalogo (componente controlado)', () => {
  let onCambiar;

  beforeEach(() => {
    onCambiar = jasmine.createSpy('onCambiar');
    render(<FiltrosCatalogo categorias={CATEGORIAS} filtros={FILTROS_VACIOS} onCambiar={onCambiar} total={11} />);
  });

  it('muestra una opción por categoría y el total', () => {
    expect(screen.getAllByRole('option', { name: /Recargas|Gift cards|Juegos PC|Cuentas|Merch/ }).length).toBe(5);
    expect(screen.getByText('11 productos')).toBeTruthy();
  });

  it('avisa cada cambio con el objeto de filtros completo', () => {
    fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'steam' } });
    expect(onCambiar).toHaveBeenCalledWith({ ...FILTROS_VACIOS, texto: 'steam' });

    fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'Merch' } });
    expect(onCambiar).toHaveBeenCalledWith({ ...FILTROS_VACIOS, categoria: 'Merch' });

    fireEvent.click(screen.getByLabelText('Solo con stock'));
    expect(onCambiar).toHaveBeenCalledWith({ ...FILTROS_VACIOS, soloStock: true });
  });

  it('no muestra "Limpiar filtros" cuando no hay filtros activos', () => {
    expect(screen.queryByText('Limpiar filtros')).toBeNull();
  });
});

it('FiltrosCatalogo: "Limpiar filtros" vuelve a los filtros vacíos y usa singular con 1 producto', () => {
  const onCambiar = jasmine.createSpy('onCambiar');
  render(<FiltrosCatalogo categorias={CATEGORIAS} filtros={{ ...FILTROS_VACIOS, texto: 'x' }} onCambiar={onCambiar} total={1} />);
  expect(screen.getByText('1 producto')).toBeTruthy();
  fireEvent.click(screen.getByText('Limpiar filtros'));
  expect(onCambiar).toHaveBeenCalledWith(FILTROS_VACIOS);
});
