/* ============================================================
   Mock del navegador: en vez de usar el localStorage real,
   espiamos Storage.prototype para controlar qué devuelve y
   comprobar qué se escribió.
   ============================================================ */
import { almacenamiento, CLAVES } from './almacenamiento';

describe('almacenamiento (con localStorage simulado)', () => {
  it('leer convierte el JSON guardado en objeto', () => {
    const espia = spyOn(Storage.prototype, 'getItem').and.returnValue('{"a":1}');
    expect(almacenamiento.leer('clave')).toEqual({ a: 1 });
    expect(espia).toHaveBeenCalledWith('clave');
  });

  it('leer devuelve el valor por defecto si la clave no existe', () => {
    spyOn(Storage.prototype, 'getItem').and.returnValue(null);
    expect(almacenamiento.leer('nada', [])).toEqual([]);
  });

  it('leer no se cae si el contenido está corrupto', () => {
    spyOn(Storage.prototype, 'getItem').and.returnValue('{esto no es json');
    expect(almacenamiento.leer('roto', 'respaldo')).toBe('respaldo');
  });

  it('guardar serializa a JSON', () => {
    const espia = spyOn(Storage.prototype, 'setItem');
    almacenamiento.guardar('carro', [{ codigo: 'X' }]);
    expect(espia).toHaveBeenCalledOnceWith('carro', '[{"codigo":"X"}]');
  });

  it('eliminar borra la clave', () => {
    const espia = spyOn(Storage.prototype, 'removeItem');
    almacenamiento.eliminar('sesion');
    expect(espia).toHaveBeenCalledWith('sesion');
  });

  it('en el navegador ya no se guardan productos, usuarios ni órdenes (viven en la BD)', () => {
    expect(Object.keys(CLAVES).sort()).toEqual(['carrito', 'cupon', 'sesion', 'tokens']);
  });
});
