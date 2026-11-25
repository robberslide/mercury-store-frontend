import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import { Link } from 'react-router-dom';
import TarjetaProducto from '../components/TarjetaProducto';
import Aviso from '../components/Aviso';
import { useAgregarAlCarrito } from '../hooks/useAgregarAlCarrito';
import { productosService } from '../services/tiendaService';
import { useCargar } from '../hooks/useCargar';
import Cargando, { ErrorCarga } from '../components/Cargando';

const CREDENCIALES = [
  { valor: '+2.300', texto: 'ventas realizadas' },
  { valor: '10:00', texto: 'a 00:00, todos los días' },
  { valor: '100%', texto: 'tienda chilena' }
];

const PASOS = [
  'Eliges tu recarga y pagas con tarjeta, Mach o transferencia.',
  'Nos escribes por WhatsApp con el comprobante y tu usuario o ID de jugador.',
  'Recibes el código o el depósito dentro de los 30 minutos siguientes, en horario de atención.',
  'Nunca te pedimos la contraseña de tu cuenta. Si alguien lo hace, no es Mercury Store.'
];

export default function Inicio({ servicio = productosService }) {
  const { datos, cargando, error, recargar } = useCargar(() => servicio.destacados(4), [servicio]);
  const destacados = datos || [];
  const { agregarConAviso, aviso, cerrarAviso } = useAgregarAlCarrito();

  return (
    <>
      <section className="portada py-5">
        <Container>
          <Row className="align-items-center g-5">
            <Col lg={6}>
              <h1 className="display-5 mb-3">Recargas y códigos, entregados el mismo día</h1>
              <p className="lead text-body-secondary">
                Monedas de juego, gift cards y activaciones para PC. Compras, nos escribes por WhatsApp y recibes tu código
                dentro de los 30 minutos siguientes al pago.
              </p>
              <Row as="ul" className="list-unstyled g-3 my-4">
                {CREDENCIALES.map((c) => (
                  <Col as="li" xs={4} key={c.valor}>
                    <strong className="d-block fs-3 text-info">{c.valor}</strong>
                    <span className="small text-body-secondary">{c.texto}</span>
                  </Col>
                ))}
              </Row>
              <Button as={Link} to="/productos" variant="info" size="lg">Ver catálogo</Button>
            </Col>
            <Col lg={6}>
              <img src="/img/hero.svg" alt="Gift cards y monedas de juego de Mercury Store" className="img-fluid" />
            </Col>
          </Row>
        </Container>
      </section>

      <section className="py-5">
        <Container>
          <div className="d-flex justify-content-between align-items-baseline mb-4">
            <h2 className="mb-0">Lo más pedido</h2>
            <Link to="/productos">Ver todo el catálogo</Link>
          </div>
          {cargando && <Cargando texto="Cargando productos…" />}
          {error && <ErrorCarga error={error} onReintentar={recargar} />}
          <Row xs={1} sm={2} lg={4} className="g-4">
            {destacados.map((p) => (
              <Col key={p.codigo}>
                <TarjetaProducto producto={p} onAgregar={agregarConAviso} compacta />
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section className="py-5">
        <Container>
          <h2 className="mb-4">Cómo funciona</h2>
          <Row xs={1} md={2} lg={4} className="g-4">
            {PASOS.map((paso, i) => (
              <Col key={paso}>
                <div className="panel p-4 h-100">
                  <span className="paso">{i + 1}</span>
                  <p className="mb-0 mt-3">{paso}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <Aviso mensaje={aviso?.texto} variante={aviso?.variante} onCerrar={cerrarAviso} />
    </>
  );
}
