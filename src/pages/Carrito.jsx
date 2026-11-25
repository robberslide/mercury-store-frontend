import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import { Link, useNavigate } from 'react-router-dom';
import ItemCarrito from '../components/ItemCarrito';
import ResumenPedido from '../components/ResumenPedido';
import FormularioCupon from '../components/FormularioCupon';
import { useCarrito } from '../context/CarritoContext';

export default function Carrito() {
  const { items, resumen, cupon, cambiar, eliminar, vaciar, aplicarCupon, quitarCupon } = useCarrito();
  const navegar = useNavigate();

  if (items.length === 0) {
    return (
      <Container className="py-5 text-center">
        <h1>Tu carro está vacío</h1>
        <p className="text-body-secondary">Agrega una recarga o una gift card para empezar.</p>
        <Button as={Link} to="/productos" variant="info">Ver catálogo</Button>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <h1 className="mb-4">Tu carro</h1>
      <Row className="g-4">
        <Col lg={8}>
          <ul className="list-group list-group-flush panel">
            {items.map((item) => (
              <ItemCarrito key={item.codigo} item={item} onCambiar={cambiar} onEliminar={eliminar} />
            ))}
          </ul>
          <div className="d-flex justify-content-between mt-3">
            <Button as={Link} to="/productos" variant="link" className="px-0">← Seguir comprando</Button>
            <Button variant="outline-danger" size="sm" onClick={vaciar}>Vaciar carro</Button>
          </div>
        </Col>
        <Col lg={4}>
          <ResumenPedido resumen={resumen}>
            <FormularioCupon cuponActivo={cupon} onAplicar={aplicarCupon} onQuitar={quitarCupon} />
            <Button variant="info" size="lg" onClick={() => navegar('/pago')}>Ir a pagar</Button>
          </ResumenPedido>
        </Col>
      </Row>
    </Container>
  );
}
