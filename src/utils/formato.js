/* ============================================================
   formato.js — Utilidades de presentación
   ============================================================ */

/** Precio en pesos chilenos. El valor 0 se muestra como "Gratis". */
export function formatearPrecio(valor) {
  if (Number(valor) === 0) return 'Gratis';
  return '$' + Number(valor).toLocaleString('es-CL', { maximumFractionDigits: 0 });
}

/** Fecha ISO (2026-08-21) a formato chileno (21-08-2026). */
export function formatearFecha(iso) {
  if (!iso) return '';
  const [anio, mes, dia] = String(iso).slice(0, 10).split('-');
  return `${dia}-${mes}-${anio}`;
}

/**
 * Vistas de un producto: cada una con la foto real y la ilustración
 * de respaldo que se muestra si la foto no existe.
 */
export function vistasProducto(producto) {
  const dibujos = producto.imagenes && producto.imagenes.length
    ? producto.imagenes
    : [producto.imagen];
  const fotos = producto.fotos || [];
  return dibujos.map((dibujo, i) => ({ foto: fotos[i] || dibujo, dibujo }));
}

/** Estado del stock según el umbral crítico del producto. */
export function estadoStock(producto) {
  if (producto.stock === 0) return { texto: 'Sin stock', variante: 'secondary' };
  if (producto.stock <= producto.stockCritico) return { texto: `Quedan ${producto.stock}`, variante: 'warning' };
  return { texto: 'Disponible', variante: 'success' };
}
