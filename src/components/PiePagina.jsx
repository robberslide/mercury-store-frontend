/* ============================================================
   PiePagina — Pie común a toda la tienda
   ============================================================ */
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import { Link } from 'react-router-dom';

export default function PiePagina({ anio = new Date().getFullYear() }) {
  return (
    <footer className="pie mt-5 pt-5 pb-4">
      <Container>
        <Row className="g-4">
          <Col xs={12} md={5}>
            <p className="marca fs-5 mb-2">Mercury Store</p>
            <p className="small text-body-secondary mb-0">
              Recargas, gift cards y códigos digitales para videojuegos. Tienda chilena con más de 2.300 ventas.
            </p>
          </Col>
          <Col xs={6} md={3}>
            <p className="fw-semibold mb-2">Tienda</p>
            <ul className="list-unstyled small">
              <li><Link to="/productos">Catálogo</Link></li>
              <li><Link to="/carrito">Carro</Link></li>
              <li><Link to="/blog">Guías</Link></li>
            </ul>
          </Col>
          <Col xs={6} md={4}>
            <p className="fw-semibold mb-2">Atención</p>
            <ul className="list-unstyled small text-body-secondary">
              <li>Todos los días, 10:00 a 00:00</li>
              <li>Instagram @mercury.storecl</li>
              <li><Link to="/contacto">Escríbenos</Link></li>
            </ul>
          </Col>
        </Row>
        <p className="small text-body-secondary border-top pt-3 mt-3 mb-0">
          © {anio} Mercury Store. Productos digitales sin reembolso una vez entregado el código.
        </p>
      </Container>
    </footer>
  );
}
