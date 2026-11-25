/* ============================================================
   Catalogo — Lista de productos con filtros
   Estado: los filtros. La lista visible se calcula a partir de
   ese estado con useMemo, no se guarda dos veces.
   La categoría también se puede abrir por URL: /productos?categoria=Recargas
   ============================================================ */
import { useMemo, useState } from 'react';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import { useSearchParams } from 'react-router-dom';
import FiltrosCatalogo, { FILTROS_VACIOS, filtrarProductos } from '../components/FiltrosCatalogo';
import TarjetaProducto from '../components/TarjetaProducto';
import Aviso from '../components/Aviso';
import { useAgregarAlCarrito } from '../hooks/useAgregarAlCarrito';
import { productosService } from '../services/tiendaService';
import { useCargar } from '../hooks/useCargar';
import Cargando, { ErrorCarga } from '../components/Cargando';
import { CATEGORIAS } from '../data/datos';

export default function Catalogo({ servicio = productosService }) {
  const [parametros] = useSearchParams();
  const [filtros, setFiltros] = useState({ ...FILTROS_VACIOS, categoria: parametros.get('categoria') || '' });
  const { datos, cargando, error, recargar } = useCargar(() => servicio.listar(), [servicio]);
  const productos = useMemo(() => datos || [], [datos]);
  const visibles = useMemo(() => filtrarProductos(productos, filtros), [productos, filtros]);
  const { agregarConAviso, aviso, cerrarAviso } = useAgregarAlCarrito();

  return (
    <Container className="py-5">
      <h1 className="mb-1">Catálogo</h1>
      <p className="text-body-secondary mb-4">Recargas, gift cards, juegos de PC, cuentas y merch oficial.</p>

      <FiltrosCatalogo categorias={CATEGORIAS} filtros={filtros} onCambiar={setFiltros} total={visibles.length} />

      {cargando ? <Cargando texto="Cargando catálogo…" /> : error ? <ErrorCarga error={error} onReintentar={recargar} /> : visibles.length === 0 ? (
        <div className="panel p-5 text-center">
          <p className="fs-5 mb-1">No encontramos productos con esos filtros.</p>
          <p className="text-body-secondary mb-0">Prueba con otra palabra o limpia los filtros.</p>
        </div>
      ) : (
        <Row xs={1} sm={2} lg={3} xl={4} className="g-4">
          {visibles.map((p) => (
            <Col key={p.codigo}>
              <TarjetaProducto producto={p} onAgregar={agregarConAviso} />
            </Col>
          ))}
        </Row>
      )}

      <Aviso mensaje={aviso?.texto} variante={aviso?.variante} onCerrar={cerrarAviso} />
    </Container>
  );
}
