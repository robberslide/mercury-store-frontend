/* ============================================================
   carrito.js — Reglas del carro de compras (funciones puras)
   1. Si el producto ya está en el carro, se suma la cantidad.
   2. La cantidad nunca supera el stock de códigos disponibles.
   3. Al bajar de 1 unidad el producto sale del carro.
   4. Los cupones descuentan un porcentaje del subtotal. El cupón
      se valida en la API y aquí llega como { clave, descuento }.
      Este cálculo es solo para mostrar: el total que se cobra lo
      vuelve a calcular el backend con los precios de la BD.
   Ninguna función modifica el carro recibido: siempre devuelven
   uno nuevo, que es lo que React necesita para re-renderizar.
   ============================================================ */
import { vistasProducto } from './formato';

export function agregarItem(carrito, producto, cantidad = 1) {
  if (!producto) return { carrito, ok: false, mensaje: 'El producto ya no está disponible.' };
  if (producto.stock === 0) return { carrito, ok: false, mensaje: 'Sin stock por ahora.' };

  const pedido = Math.max(1, Number(cantidad) || 1);
  const existente = carrito.find((i) => i.codigo === producto.codigo);

  if (existente) {
    const total = existente.cantidad + pedido;
    const tope = Math.min(total, producto.stock);
    const nuevo = carrito.map((i) => (i.codigo === producto.codigo ? { ...i, cantidad: tope, stock: producto.stock } : i));
    const mensaje = total > producto.stock
      ? `Llegaste al stock disponible: ${producto.stock} unidades.`
      : `${producto.nombre} se agregó al carro.`;
    return { carrito: nuevo, ok: true, mensaje };
  }

  const vista = vistasProducto(producto)[0];
  const item = {
    codigo: producto.codigo,
    nombre: producto.nombre,
    precio: producto.precio,
    imagen: vista.foto,
    respaldo: vista.dibujo,
    stock: producto.stock,
    cantidad: Math.min(pedido, producto.stock)
  };
  return { carrito: [...carrito, item], ok: true, mensaje: `${producto.nombre} se agregó al carro.` };
}

export function cambiarCantidad(carrito, codigo, delta) {
  const item = carrito.find((i) => i.codigo === codigo);
  if (!item) return carrito;
  const nueva = item.cantidad + delta;
  if (nueva < 1) return eliminarItem(carrito, codigo);
  if (item.stock !== undefined && nueva > item.stock) return carrito;
  return carrito.map((i) => (i.codigo === codigo ? { ...i, cantidad: nueva } : i));
}

export function eliminarItem(carrito, codigo) {
  return carrito.filter((i) => i.codigo !== codigo);
}

/**
 * Revisa el carro contra el catálogo. El carro vive en localStorage y
 * cualquiera puede editarlo desde las DevTools, así que nunca se confía
 * en su cantidad, precio ni stock:
 * - quita productos que no existen, sin stock o repetidos;
 * - toma nombre, precio y stock del catálogo;
 * - deja la cantidad como entero entre 1 y el stock disponible.
 * Devuelve el carro limpio y si hubo que corregir algo.
 */
export function sanearCarrito(items, catalogo = []) {
  if (!Array.isArray(items)) return { carrito: [], cambios: items != null };

  let cambios = false;
  const vistos = new Set();
  const carrito = [];

  items.forEach((item) => {
    const producto = item && catalogo.find((p) => p.codigo === item.codigo);
    if (!producto || producto.stock <= 0 || vistos.has(producto.codigo)) {
      cambios = true;
      return;
    }
    vistos.add(producto.codigo);

    const pedida = Math.floor(Number(item.cantidad));
    const cantidad = Math.min(Number.isFinite(pedida) && pedida >= 1 ? pedida : 1, producto.stock);

    if (cantidad !== item.cantidad || item.precio !== producto.precio || item.stock !== producto.stock || item.nombre !== producto.nombre) {
      cambios = true;
    }
    carrito.push({ ...item, nombre: producto.nombre, precio: producto.precio, stock: producto.stock, cantidad });
  });

  return { carrito, cambios };
}

export function contarUnidades(carrito) {
  return carrito.reduce((suma, i) => suma + i.cantidad, 0);
}

/** Normaliza el cupón guardado: debe ser { clave, descuento } con un porcentaje válido. */
export function cuponValido(cupon) {
  if (!cupon || typeof cupon !== 'object') return null;
  const descuento = Number(cupon.descuento);
  if (!cupon.clave || !Number.isFinite(descuento) || descuento <= 0 || descuento > 100) return null;
  return { clave: String(cupon.clave), descuento };
}

export function calcularResumen(carrito, cupon) {
  const subtotal = carrito.reduce((suma, i) => suma + i.precio * i.cantidad, 0);
  const valido = cuponValido(cupon);
  const porcentaje = valido ? valido.descuento : 0;
  const descuento = Math.round((subtotal * porcentaje) / 100);
  return { subtotal, cupon: valido ? valido.clave : null, porcentaje, descuento, total: subtotal - descuento };
}
