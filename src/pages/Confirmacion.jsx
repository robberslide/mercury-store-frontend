import Container from 'react-bootstrap/Container';
import Card from 'react-bootstrap/Card';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import { Link, useParams } from 'react-router-dom';
import { ordenesService } from '../services/tiendaService';
import { useCargar } from '../hooks/useCargar';
import Cargando, { ErrorCarga } from '../components/Cargando';
import { formatearFecha, formatearPrecio } from '../utils/formato';

export default function Confirmacion({ servicio = ordenesService }) {
  const { numero } = useParams();
  const { datos: orden, cargando, error, recargar } = useCargar(() => servicio.buscar(numero), [numero, servicio]);

  if (cargando) return <Container className="py-5"><Cargando texto="Cargando pedido…" /></Container>;
  if (error) return <Container className="py-5"><ErrorCarga error={error} onReintentar={recargar} /></Container>;

  if (!orden) {
    return (
      <Container className="py-5 text-center">
        <h1>No encontramos ese pedido</h1>
        <Button as={Link} to="/" variant="info">Volver al inicio</Button>
      </Container>
    );
  }

  return (
    <Container className="py-5" style={{ maxWidth: 720 }}>
      <Card className="panel">
        <Card.Body className="p-4">
          <p className="text-success fw-semibold mb-1">Pago recibido</p>
          <h1 className="h3">Pedido {orden.numero}</h1>
          <p className="text-body-secondary">
            {formatearFecha(orden.fecha)} · {orden.metodo} · Estado: <strong>{orden.estado}</strong>
          </p>

          <Table responsive size="sm" className="my-4">
            <thead><tr><th>Producto</th><th className="text-center">Cant.</th><th className="text-end">Subtotal</th></tr></thead>
            <tbody>
              {orden.items.map((i) => (
                <tr key={i.codigo || i.nombre}>
                  <td>{i.nombre}</td>
                  <td className="text-center">{i.cantidad}</td>
                  <td className="text-end">{formatearPrecio(i.precio * i.cantidad)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              {orden.descuento > 0 && (
                <tr><td colSpan={2}>Cupón {orden.cupon}</td><td className="text-end">− {formatearPrecio(orden.descuento)}</td></tr>
              )}
              <tr className="fw-bold"><td colSpan={2}>Total</td><td className="text-end">{formatearPrecio(orden.total)}</td></tr>
            </tfoot>
          </Table>

          <p>
            Escríbenos por WhatsApp con el número <strong>{orden.numero}</strong> y tu ID de jugador
            {orden.usuarioJuego && <> (<strong>{orden.usuarioJuego}</strong>)</>}. Te entregamos el código dentro de los 30 minutos
            siguientes, en horario de atención.
          </p>
          <Button as={Link} to="/productos" variant="info">Seguir comprando</Button>
        </Card.Body>
      </Card>
    </Container>
  );
}
