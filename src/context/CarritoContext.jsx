/* ============================================================
   CarritoContext — Estado global del carro de compras
   - useReducer concentra todas las transiciones del carro.
   - El carro vive en localStorage (sobrevive a un F5), pero al
     abrir la tienda se revisa contra el catálogo de la API:
     precios y stock siempre salen del backend.
   - Cualquier componente lo lee con el hook useCarrito().
   ============================================================ */
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { almacenamiento, CLAVES } from '../services/almacenamiento';
import { agregarItem, calcularResumen, cambiarCantidad, contarUnidades, cuponValido, eliminarItem, sanearCarrito } from '../utils/carrito';
import { productosService } from '../services/tiendaService';

const CarritoContext = createContext(null);

export function carritoReducer(estado, accion) {
  switch (accion.tipo) {
    case 'agregar':
      return { ...estado, items: agregarItem(estado.items, accion.producto, accion.cantidad).carrito };
    case 'cambiar':
      return { ...estado, items: cambiarCantidad(estado.items, accion.codigo, accion.delta) };
    case 'eliminar':
      return { ...estado, items: eliminarItem(estado.items, accion.codigo) };
    case 'cupon':
      return { ...estado, cupon: cuponValido(accion.cupon) };
    case 'quitarCupon':
      return { ...estado, cupon: null };
    case 'reemplazar':
      return { ...estado, items: accion.items };
    case 'vaciar':
      return { items: [], cupon: null };
    default:
      return estado;
  }
}

function estadoGuardado() {
  const items = almacenamiento.leer(CLAVES.carrito, []);
  return {
    items: Array.isArray(items) ? items : [],
    cupon: cuponValido(almacenamiento.leer(CLAVES.cupon, null))
  };
}

export function CarritoProvider({ children, inicial, servicio = productosService }) {
  const [estado, despachar] = useReducer(carritoReducer, inicial, (dado) => dado || estadoGuardado());

  // Al abrir la tienda, el carro guardado se revisa contra el catálogo de la API
  useEffect(() => {
    if (inicial || estado.items.length === 0) return;
    let activo = true;
    servicio.listar()
      .then((catalogo) => {
        if (activo) despachar({ tipo: 'reemplazar', items: sanearCarrito(estado.items, catalogo).carrito });
      })
      .catch(() => { /* sin conexión: se mantiene el carro guardado */ });
    return () => { activo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    almacenamiento.guardar(CLAVES.carrito, estado.items);
    if (estado.cupon) almacenamiento.guardar(CLAVES.cupon, estado.cupon);
    else almacenamiento.eliminar(CLAVES.cupon);
  }, [estado]);

  const valor = useMemo(() => ({
    items: estado.items,
    cupon: estado.cupon,
    unidades: contarUnidades(estado.items),
    resumen: calcularResumen(estado.items, estado.cupon),
    /** Agrega y devuelve el mensaje para mostrarlo en pantalla. */
    agregar(producto, cantidad = 1) {
      const resultado = agregarItem(estado.items, producto, cantidad);
      if (resultado.ok) despachar({ tipo: 'agregar', producto, cantidad });
      return resultado;
    },
    cambiar: (codigo, delta) => despachar({ tipo: 'cambiar', codigo, delta }),
    eliminar: (codigo) => despachar({ tipo: 'eliminar', codigo }),
    /** Recibe el cupón ya validado por la API: { clave, descuento }. */
    aplicarCupon: (cupon) => despachar({ tipo: 'cupon', cupon }),
    quitarCupon: () => despachar({ tipo: 'quitarCupon' }),
    reemplazar: (items) => despachar({ tipo: 'reemplazar', items }),
    vaciar: () => despachar({ tipo: 'vaciar' })
  }), [estado]);

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}

export function useCarrito() {
  const contexto = useContext(CarritoContext);
  if (!contexto) throw new Error('useCarrito debe usarse dentro de <CarritoProvider>');
  return contexto;
}
