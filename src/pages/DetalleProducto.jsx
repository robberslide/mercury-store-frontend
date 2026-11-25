/* ============================================================
   DetalleProducto — Ficha de un producto (/productos/:codigo)
   Estado: la vista elegida de la galería y la cantidad.
   ============================================================ */
import { useState } from 'react';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import Breadcrumb from 'react-bootstrap/Breadcrumb';
import { Link, useParams } from 'react-router-dom';
import ImagenProducto from '../components/ImagenProducto';
import SelectorCantidad from '../components/SelectorCantidad';
import TarjetaProducto from '../components/TarjetaProducto';
import Aviso from '../components/Aviso';
import { useAgregarAlCarrito } from '../hooks/useAgregarAlCarrito';
import { productosService } from '../services/tiendaService';
import { useCargar } from '../hooks/useCargar';
import Cargando, { ErrorCarga } from '../components/Cargando';
import { estadoStock, formatearPrecio, vistasProducto } from '../utils/formato';

export default function DetalleProducto({ servicio = productosService }) {
  const { codigo } = useParams();
  // La "key" reinicia la galería y la cantidad al pasar a otro producto.
  return <FichaProducto key={codigo} codigo={codigo} servicio={servicio} />;
}

function FichaProducto({ codigo, servicio }) {
  const { datos, cargando, error, recargar } = useCargar(async () => {
    const producto = await servicio.buscar(codigo);
    const relacionados = producto ? await servicio.listar(producto.categoria) : [];
    return { producto, relacionados: relacionados.filter((p) => p.codigo !== codigo).slice(0, 4) };
  }, [codigo, servicio]);
  const [vistaActiva, setVistaActiva] = useState(0);
  const [cantidad, setCantidad] = useState(1);
  const { agregarConAviso, aviso, cerrarAviso } = useAgregarAlCarrito();

  if (cargando) return <Container className="py-5"><Cargando texto="Cargando producto…" /></Container>;
  if (error) return <Container className="py-5"><ErrorCarga error={error} onReintentar={recargar} /></Container>;
  const { producto, relacionados } = datos;

  if (!producto) {
    return (
      <Container className="py-5 text-center">
        <h1>Producto no encontrado</h1>
        <p className="text-body-secondary">El código {codigo} no existe o ya no está a la venta.</p>
        <Button as={Link} to="/productos" variant="info">Volver al catálogo</Button>
      </Container>
    );
  }

  const vistas = vistasProducto(producto);
  const stock = estadoStock(producto);

  return (
    <Container className="py-5">
      <Breadcrumb>
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>Inicio</Breadcrumb.Item>
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/productos' }}>Productos</Breadcrumb.Item>
        <Breadcrumb.Item active>{producto.nombre}</Breadcrumb.Item>
      </Breadcrumb>

      <Row className="g-5">
        <Col md={6}>
          <div className="panel p-2 ratio ratio-4x3 overflow-hidden">
            <ImagenProducto foto={vistas[vistaActiva].foto} respaldo={vistas[vistaActiva].dibujo}
              alt={producto.nombre} className="object-fit-contain rounded" />
          </div>
          {vistas.length > 1 && (
            <div className="d-flex gap-2 mt-3" role="tablist" aria-label="Vistas del producto">
              {vistas.map((v, i) => (
                <button key={v.dibujo + i} type="button" role="tab" aria-selected={i === vistaActiva}
                  aria-label={`Vista ${i + 1}`} onClick={() => setVistaActiva(i)}
                  className={`miniatura ${i === vistaActiva ? 'activa' : ''}`}>
                  <ImagenProducto foto={v.foto} respaldo={v.dibujo} alt="" />
                </button>
              ))}
            </div>
          )}
        </Col>

        <Col md={6}>
          <Badge bg="dark" className="border border-secondary-subtle fw-normal mb-2">{producto.categoria}</Badge>
          <h1 className="h2">{producto.nombre}</h1>
          <p className="precio fs-2 my-3">{formatearPrecio(producto.precio)}</p>
          <p>{producto.descripcion}</p>
          <p className="small">
            Código <code>{producto.codigo}</code> ·{' '}
            <Badge bg={stock.variante} text={stock.variante === 'warning' ? 'dark' : undefined}>{stock.texto}</Badge>
          </p>

          {producto.stock > 0 ? (
            <div className="d-flex flex-wrap gap-3 align-items-center mt-4">
              <SelectorCantidad valor={cantidad} max={producto.stock}
                onCambiar={(delta) => setCantidad((c) => Math.min(Math.max(1, c + delta), producto.stock))} />
              <Button variant="info" size="lg" onClick={() => agregarConAviso(producto, cantidad)}>
                Agregar al carro
              </Button>
            </div>
          ) : (
            <p className="text-warning">Sin stock por ahora. Escríbenos para avisarte cuando llegue.</p>
          )}
        </Col>
      </Row>

      {relacionados.length > 0 && (
        <section className="mt-5">
          <h2 className="h4 mb-4">También en {producto.categoria}</h2>
          <Row xs={1} sm={2} lg={4} className="g-4">
            {relacionados.map((p) => (
              <Col key={p.codigo}><TarjetaProducto producto={p} onAgregar={agregarConAviso} compacta /></Col>
            ))}
          </Row>
        </section>
      )}

      <Aviso mensaje={aviso?.texto} variante={aviso?.variante} onCerrar={cerrarAviso} />
    </Container>
  );
}
