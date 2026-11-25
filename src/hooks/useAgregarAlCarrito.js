/* ============================================================
   useAgregarAlCarrito — Agrega y deja listo el aviso
   Lo usan la portada, el catálogo y la ficha del producto.
   ============================================================ */
import { useState } from 'react';
import { useCarrito } from '../context/CarritoContext';

export function useAgregarAlCarrito() {
  const { agregar } = useCarrito();
  const [aviso, setAviso] = useState(null);

  const agregarConAviso = (producto, cantidad = 1) => {
    const resultado = agregar(producto, cantidad);
    setAviso({ texto: resultado.mensaje, variante: resultado.ok ? 'success' : 'warning' });
    return resultado;
  };

  return { agregarConAviso, aviso, cerrarAviso: () => setAviso(null) };
}
