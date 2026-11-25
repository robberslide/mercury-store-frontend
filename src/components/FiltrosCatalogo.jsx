/* ============================================================
   FiltrosCatalogo — Búsqueda, categoría, orden y stock
   Controlado por el padre: recibe "filtros" y avisa cada
   cambio con onCambiar({ ...filtros, campo: valor }).
   ============================================================ */
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';

export const FILTROS_VACIOS = { texto: '', categoria: '', orden: 'relevancia', soloStock: false };

export default function FiltrosCatalogo({ categorias, filtros, onCambiar, total }) {
  const actualizar = (campo) => (evento) => {
    const valor = evento.target.type === 'checkbox' ? evento.target.checked : evento.target.value;
    onCambiar({ ...filtros, [campo]: valor });
  };

  const hayFiltros = filtros.texto || filtros.categoria || filtros.soloStock || filtros.orden !== 'relevancia';

  return (
    <Form className="panel p-3 mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
      <Row className="g-3 align-items-end">
        <Col xs={12} md={4}>
          <Form.Label htmlFor="filtro-texto">Buscar</Form.Label>
          <Form.Control id="filtro-texto" type="search" placeholder="Fortnite, Steam, gift card…" value={filtros.texto} onChange={actualizar('texto')} />
        </Col>
        <Col xs={6} md={3}>
          <Form.Label htmlFor="filtro-categoria">Categoría</Form.Label>
          <Form.Select id="filtro-categoria" value={filtros.categoria} onChange={actualizar('categoria')}>
            <option value="">Todas</option>
            {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
          </Form.Select>
        </Col>
        <Col xs={6} md={3}>
          <Form.Label htmlFor="filtro-orden">Ordenar por</Form.Label>
          <Form.Select id="filtro-orden" value={filtros.orden} onChange={actualizar('orden')}>
            <option value="relevancia">Relevancia</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
            <option value="nombre">Nombre A–Z</option>
          </Form.Select>
        </Col>
        <Col xs={12} md={2}>
          <Form.Check id="filtro-stock" type="switch" label="Solo con stock" checked={filtros.soloStock} onChange={actualizar('soloStock')} />
        </Col>
      </Row>
      <div className="d-flex justify-content-between align-items-center mt-3 small">
        <span className="text-body-secondary" aria-live="polite">{total} {total === 1 ? 'producto' : 'productos'}</span>
        {hayFiltros && (
          <Button variant="link" size="sm" className="p-0" onClick={() => onCambiar(FILTROS_VACIOS)}>Limpiar filtros</Button>
        )}
      </div>
    </Form>
  );
}

/** Aplica los filtros a la lista. Función pura, probada por separado. */
export function filtrarProductos(productos, filtros) {
  const texto = filtros.texto.trim().toLowerCase();
  const lista = productos.filter((p) =>
    (!texto || p.nombre.toLowerCase().includes(texto) || p.descripcion.toLowerCase().includes(texto)) &&
    (!filtros.categoria || p.categoria === filtros.categoria) &&
    (!filtros.soloStock || p.stock > 0)
  );

  const ordenes = {
    'precio-asc': (a, b) => a.precio - b.precio,
    'precio-desc': (a, b) => b.precio - a.precio,
    nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es')
  };
  return ordenes[filtros.orden] ? [...lista].sort(ordenes[filtros.orden]) : lista;
}
