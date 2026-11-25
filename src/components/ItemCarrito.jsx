/* ============================================================
   ItemCarrito — Una fila del carro
   Props: item, onCambiar(codigo, delta), onEliminar(codigo)
   ============================================================ */
import Button from 'react-bootstrap/Button';
import ImagenProducto from './ImagenProducto';
import SelectorCantidad from './SelectorCantidad';
import { formatearPrecio } from '../utils/formato';

export default function ItemCarrito({ item, onCambiar, onEliminar }) {
  return (
    <li className="list-group-item bg-transparent py-3" data-testid={`item-${item.codigo}`}>
      <div className="row g-3 align-items-center">
        <div className="col-3 col-sm-2">
          <ImagenProducto foto={item.imagen} respaldo={item.respaldo} alt="" className="img-fluid rounded" />
        </div>
        <div className="col-9 col-sm-4">
          <p className="mb-1 fw-semibold">{item.nombre}</p>
          <p className="mb-0 small text-body-secondary">{formatearPrecio(item.precio)} c/u</p>
        </div>
        <div className="col-6 col-sm-3">
          <SelectorCantidad
            valor={item.cantidad}
            max={item.stock}
            permitirQuitar
            etiqueta={`Cantidad de ${item.nombre}`}
            onCambiar={(delta) => onCambiar(item.codigo, delta)}
          />
        </div>
        <div className="col-6 col-sm-3 text-end">
          <p className="mb-1 fw-semibold">{formatearPrecio(item.precio * item.cantidad)}</p>
          <Button variant="link" size="sm" className="text-danger p-0" onClick={() => onEliminar(item.codigo)}>
            Quitar
          </Button>
        </div>
      </div>
    </li>
  );
}
