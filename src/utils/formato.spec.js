import { estadoStock, formatearFecha, formatearPrecio, vistasProducto } from './formato';

describe('formato', () => {
  it('formatearPrecio usa separador de miles chileno y muestra Gratis en 0', () => {
    expect(formatearPrecio(104990)).toBe('$104.990');
    expect(formatearPrecio(0)).toBe('Gratis');
  });

  it('formatearFecha pasa de ISO a día-mes-año', () => {
    expect(formatearFecha('2026-08-21')).toBe('21-08-2026');
    expect(formatearFecha('')).toBe('');
  });

  it('vistasProducto empareja foto real con ilustración de respaldo', () => {
    const vistas = vistasProducto({ imagenes: ['a.svg', 'b.svg'], fotos: ['a.jpg'] });
    expect(vistas).toEqual([{ foto: 'a.jpg', dibujo: 'a.svg' }, { foto: 'b.svg', dibujo: 'b.svg' }]);
    expect(vistasProducto({ imagen: 'x.svg' })).toEqual([{ foto: 'x.svg', dibujo: 'x.svg' }]);
  });

  it('estadoStock marca sin stock, crítico y disponible', () => {
    expect(estadoStock({ stock: 0, stockCritico: 2 }).texto).toBe('Sin stock');
    expect(estadoStock({ stock: 2, stockCritico: 2 })).toEqual({ texto: 'Quedan 2', variante: 'warning' });
    expect(estadoStock({ stock: 9, stockCritico: 2 }).variante).toBe('success');
  });
});
