/* ============================================================
   Páginas de contenido: Nosotros, Blog, Artículo y 404
   ============================================================ */
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import Breadcrumb from 'react-bootstrap/Breadcrumb';
import { Link, useParams } from 'react-router-dom';
import { ARTICULOS } from '../data/datos';

const REGLAS = [
  'Nunca pedimos la contraseña de tu cuenta para hacer una recarga.',
  'Los productos son digitales: una vez entregado el código no hay reembolso.',
  'Si un código llega fallado, lo reponemos sin costo.',
  'Publicamos cada venta en las historias, para que puedas revisar antes de comprar.'
];

export function Nosotros() {
  return (
    <Container className="py-5">
      <Row className="g-5">
        <Col lg={7}>
          <h1>Nosotros</h1>
          <p className="lead">
            Mercury Store es una tienda chilena de recargas y códigos digitales para videojuegos. Partimos vendiendo monedas de
            Fortnite entre conocidos y hoy llevamos más de 2.300 ventas, con atención directa todos los días de 10:00 a 00:00.
          </p>
          <h2 className="h4 mt-4">Cómo trabajamos</h2>
          <p>
            La tienda la atiende un solo administrador, así que siempre hablas con la misma persona. Compras, envías el
            comprobante y coordinamos la entrega en el momento. La mayoría de los pedidos sale dentro de los 30 minutos
            siguientes al pago.
          </p>
        </Col>
        <Col lg={5}>
          <Card className="panel">
            <Card.Body>
              <h2 className="h5">Nuestras reglas</h2>
              <ul className="mb-0">{REGLAS.map((r) => <li key={r} className="mb-2">{r}</li>)}</ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <section className="mt-5">
        <h2 className="h4">Equipo de desarrollo</h2>
        <p className="text-body-secondary">
          Proyecto de la asignatura Desarrollo Full Stack I (DSY1104) de Duoc UC, construido sobre la tienda real.
        </p>
      </section>
    </Container>
  );
}

export function Blog() {
  return (
    <Container className="py-5">
      <h1 className="mb-4">Guías de la tienda</h1>
      <Row xs={1} md={2} className="g-4">
        {ARTICULOS.map((a) => (
          <Col key={a.id}>
            <Card className="panel h-100">
              <Card.Body className="d-flex flex-column">
                <p className="small text-info mb-2">{a.categoria} · {a.fecha}</p>
                <Card.Title as="h2" className="h4">{a.titulo}</Card.Title>
                <Card.Text className="text-body-secondary flex-grow-1">{a.resumen}</Card.Text>
                <Button as={Link} to={`/blog/${a.id}`} variant="outline-info" className="align-self-start">Leer la guía</Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}

export function Articulo() {
  const { id } = useParams();
  const articulo = ARTICULOS.find((a) => a.id === id);
  if (!articulo) return <NoEncontrado />;

  return (
    <Container className="py-5" style={{ maxWidth: 760 }}>
      <Breadcrumb>
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>Inicio</Breadcrumb.Item>
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/blog' }}>Blog</Breadcrumb.Item>
        <Breadcrumb.Item active>{articulo.categoria}</Breadcrumb.Item>
      </Breadcrumb>
      <article>
        <h1>{articulo.titulo}</h1>
        <p className="text-body-secondary">{articulo.fecha} · {articulo.lectura} de lectura</p>
        <p className="lead">{articulo.intro}</p>
        {articulo.secciones.map((s) => (
          <section key={s.titulo} className="mt-4">
            <h2 className="h4">{s.titulo}</h2>
            <p>{s.texto}</p>
          </section>
        ))}
      </article>
      <Button as={Link} to="/productos" variant="info" className="mt-3">Ir al catálogo</Button>
    </Container>
  );
}

export function NoEncontrado() {
  return (
    <Container className="py-5 text-center">
      <h1 className="display-4">404</h1>
      <p className="lead">Esta página no existe.</p>
      <Button as={Link} to="/" variant="info">Volver al inicio</Button>
    </Container>
  );
}
