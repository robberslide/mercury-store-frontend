/* ============================================================
   TarjetaProducto — Tarjeta del catálogo
   Props:
   - producto  (objeto, obligatorio)
   - onAgregar (función) recibe el producto al apretar el botón
   - compacta  (boolean) oculta la descripción en la portada
   ============================================================ */
import Card from 'react-bootstrap/Card';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import { Link } from 'react-router-dom';
import ImagenProducto from './ImagenProducto';
import { estadoStock, formatearPrecio, vistasProducto } from '../utils/formato';

export default function TarjetaProducto({ producto, onAgregar, compacta = false }) {
  const vista = vistasProducto(producto)[0];
  const stock = estadoStock(producto);
  const sinStock = producto.stock === 0;

  return (
    <Card className="tarjeta-producto h-100" data-testid={`tarjeta-${producto.codigo}`}>
      <Link to={`/productos/${producto.codigo}`} className="ratio ratio-4x3 d-block overflow-hidden rounded-top">
        <ImagenProducto foto={vista.foto} respaldo={vista.dibujo} alt={producto.nombre} className="object-fit-cover" />
      </Link>

      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <Badge bg="dark" className="border border-secondary-subtle fw-normal">{producto.categoria}</Badge>
          <Badge bg={stock.variante} text={stock.variante === 'warning' ? 'dark' : undefined}>{stock.texto}</Badge>
        </div>

        <Card.Title as="h3" className="fs-6">
          <Link to={`/productos/${producto.codigo}`} className="text-reset text-decoration-none">
            {producto.nombre}
          </Link>
        </Card.Title>

        {!compacta && <Card.Text className="small text-body-secondary flex-grow-1">{producto.descripcion}</Card.Text>}

        <div className="d-flex justify-content-between align-items-center mt-auto pt-2">
          <span className="precio">{formatearPrecio(producto.precio)}</span>
          <Button
            variant="info"
            size="sm"
            disabled={sinStock}
            onClick={() => onAgregar && onAgregar(producto)}
            aria-label={`Agregar ${producto.nombre} al carro`}
          >
            {sinStock ? 'Agotado' : 'Agregar'}
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}
