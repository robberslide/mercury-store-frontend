/* Pruebas de las reglas del carro (funciones puras). */
import { agregarItem, calcularResumen, cambiarCantidad, contarUnidades, cuponValido, eliminarItem, sanearCarrito } from './carrito';
import { PRODUCTO_PRUEBA } from '../test/utilidades';

describe('reglas del carro', () => {
  let carro;

  beforeEach(() => {
    carro = agregarItem([], PRODUCTO_PRUEBA, 1).carrito;
  });

  describe('agregarItem', () => {
    it('agrega un producto nuevo con sus datos y cantidad', () => {
      expect(carro.length).toBe(1);
      expect(carro[0]).toEqual(jasmine.objectContaining({ codigo: 'TST-001', cantidad: 1, precio: 5000 }));
    });

    it('suma la cantidad si el producto ya estaba', () => {
      const resultado = agregarItem(carro, PRODUCTO_PRUEBA, 1);
      expect(resultado.carrito[0].cantidad).toBe(2);
      expect(resultado.mensaje).toContain('se agregó');
    });

    it('no deja pasar del stock y lo avisa', () => {
      const resultado = agregarItem(carro, PRODUCTO_PRUEBA, 10);
      expect(resultado.carrito[0].cantidad).toBe(3);
      expect(resultado.mensaje).toContain('stock disponible');
    });

    it('no modifica el carro original (inmutabilidad)', () => {
      const copia = JSON.parse(JSON.stringify(carro));
      agregarItem(carro, PRODUCTO_PRUEBA, 1);
      expect(carro).toEqual(copia);
    });

    it('rechaza productos sin stock o inexistentes', () => {
      expect(agregarItem([], { ...PRODUCTO_PRUEBA, stock: 0 }).ok).toBeFalse();
      expect(agregarItem([], null).ok).toBeFalse();
    });
  });

  describe('cambiarCantidad', () => {
    it('sube y baja dentro de los límites', () => {
      const dos = cambiarCantidad(carro, 'TST-001', 1);
      expect(dos[0].cantidad).toBe(2);
      expect(cambiarCantidad(dos, 'TST-001', -1)[0].cantidad).toBe(1);
    });

    it('elimina el producto al bajar de 1', () => {
      expect(cambiarCantidad(carro, 'TST-001', -1)).toEqual([]);
    });

    it('no supera el stock', () => {
      const tres = agregarItem([], PRODUCTO_PRUEBA, 3).carrito;
      expect(cambiarCantidad(tres, 'TST-001', 1)).toBe(tres);
    });

    it('ignora códigos que no están en el carro', () => {
      expect(cambiarCantidad(carro, 'NO-EXISTE', 1)).toBe(carro);
    });
  });

  it('eliminarItem y contarUnidades', () => {
    const otro = { ...PRODUCTO_PRUEBA, codigo: 'TST-002', stock: 5 };
    const lleno = agregarItem(carro, otro, 2).carrito;
    expect(contarUnidades(lleno)).toBe(3);
    expect(eliminarItem(lleno, 'TST-001').map((i) => i.codigo)).toEqual(['TST-002']);
  });

  describe('cupones', () => {
    it('cuponValido acepta solo { clave, descuento } con un porcentaje entre 1 y 100', () => {
      expect(cuponValido({ clave: 'MERCURY10', descuento: 10 })).toEqual({ clave: 'MERCURY10', descuento: 10 });
      expect(cuponValido('MERCURY10')).toBeNull(); // formato de la entrega 2
      expect(cuponValido({ clave: 'X', descuento: 500 })).toBeNull();
      expect(cuponValido(null)).toBeNull();
    });

    it('calcula subtotal, descuento redondeado y total', () => {
      const lleno = agregarItem([], { ...PRODUCTO_PRUEBA, precio: 8990 }, 3).carrito; // 26.970
      const resumen = calcularResumen(lleno, { clave: 'MERCURY10', descuento: 10 });
      expect(resumen.subtotal).toBe(26970);
      expect(resumen.descuento).toBe(2697);
      expect(resumen.total).toBe(24273);
    });

    it('ignora un cupón con formato inválido', () => {
      const resumen = calcularResumen(carro, { clave: 'INVENTADO' });
      expect(resumen.cupon).toBeNull();
      expect(resumen.total).toBe(5000);
    });
  });

  describe('sanearCarrito (carro editado desde las DevTools)', () => {
    const catalogo = [PRODUCTO_PRUEBA, { ...PRODUCTO_PRUEBA, codigo: 'AGOTADO', stock: 0 }];

    it('no toca un carro correcto', () => {
      expect(sanearCarrito(carro, catalogo)).toEqual({ carrito: carro, cambios: false });
    });

    it('limita una cantidad inflada al stock real', () => {
      const r = sanearCarrito([{ ...carro[0], cantidad: 10000 }], catalogo);
      expect(r.carrito[0].cantidad).toBe(3);
      expect(r.cambios).toBeTrue();
    });

    it('repone el precio y el stock del catálogo', () => {
      const r = sanearCarrito([{ ...carro[0], precio: 1, stock: 99999 }], catalogo);
      expect(r.carrito[0].precio).toBe(5000);
      expect(r.carrito[0].stock).toBe(3);
    });

    it('corrige cantidades negativas, decimales o que no son número', () => {
      expect(sanearCarrito([{ ...carro[0], cantidad: -5 }], catalogo).carrito[0].cantidad).toBe(1);
      expect(sanearCarrito([{ ...carro[0], cantidad: 2.7 }], catalogo).carrito[0].cantidad).toBe(2);
      expect(sanearCarrito([{ ...carro[0], cantidad: 'mucho' }], catalogo).carrito[0].cantidad).toBe(1);
    });

    it('quita productos inexistentes, agotados, repetidos o basura', () => {
      const r = sanearCarrito([carro[0], { codigo: 'FALSO', cantidad: 1 }, { codigo: 'AGOTADO', cantidad: 1 }, carro[0], null], catalogo);
      expect(r.carrito.map((i) => i.codigo)).toEqual(['TST-001']);
      expect(r.cambios).toBeTrue();
    });

    it('si el carro guardado no es una lista, lo deja vacío', () => {
      expect(sanearCarrito({ hackeado: true }, catalogo)).toEqual({ carrito: [], cambios: true });
      expect(sanearCarrito(null, catalogo)).toEqual({ carrito: [], cambios: false });
    });
  });
});
