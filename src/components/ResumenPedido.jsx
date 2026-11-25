/* ============================================================
   ResumenPedido — Subtotal, cupón y total
   Props: resumen (de calcularResumen), items (opcional, para
   listar las líneas en el pago) y children (botones al final).
   ============================================================ */
import Card from 'react-bootstrap/Card';
import { formatearPrecio } from '../utils/formato';

export default function ResumenPedido({ resumen, items, titulo = 'Resumen', children }) {
  return (
    <Card className="panel">
      <Card.Body>
        <Card.Title as="h2" className="fs-5">{titulo}</Card.Title>
        <dl className="resumen mb-0">
          {items && items.map((i) => (
            <div key={i.codigo} className="d-flex justify-content-between small">
              <dt className="fw-normal">{i.cantidad} × {i.nombre}</dt>
              <dd className="mb-1">{formatearPrecio(i.precio * i.cantidad)}</dd>
            </div>
          ))}
          <div className="d-flex justify-content-between">
            <dt className="fw-normal">Subtotal</dt>
            <dd className="mb-1" data-testid="subtotal">{formatearPrecio(resumen.subtotal)}</dd>
          </div>
          {resumen.cupon && (
            <div className="d-flex justify-content-between text-success">
              <dt className="fw-normal">Cupón {resumen.cupon} ({resumen.porcentaje}%)</dt>
              <dd className="mb-1" data-testid="descuento">− {formatearPrecio(resumen.descuento)}</dd>
            </div>
          )}
          <div className="d-flex justify-content-between">
            <dt className="fw-normal">Entrega</dt>
            <dd className="mb-1">Inmediata, por WhatsApp</dd>
          </div>
          <div className="d-flex justify-content-between border-top pt-2 mt-2 fs-5">
            <dt>Total</dt>
            <dd className="mb-0 fw-bold text-info" data-testid="total">{formatearPrecio(resumen.total)}</dd>
          </div>
        </dl>
        {children && <div className="mt-3 d-grid gap-2">{children}</div>}
      </Card.Body>
    </Card>
  );
}
