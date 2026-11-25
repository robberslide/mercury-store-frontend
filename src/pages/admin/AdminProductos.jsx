/* ============================================================
   AdminProductos — Listado, ficha y formulario de productos
   El Vendedor solo ve; editar, crear y eliminar es del Administrador.
   Los datos vienen de /api/productos; el backend vuelve a revisar
   el rol en cada petición, así que ocultar botones no es la única
   protección.
   ============================================================ */
import { useMemo, useState } from 'react';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Alert from 'react-bootstrap/Alert';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CampoFormulario from '../../components/CampoFormulario';
import ConfirmarEliminar from '../../components/ConfirmarEliminar';
import ImagenProducto from '../../components/ImagenProducto';
import { useFormulario } from '../../hooks/useFormulario';
import { useSesion } from '../../context/SesionContext';
import { productosService } from '../../services/tiendaService';
import { useCargar } from '../../hooks/useCargar';
import Cargando, { ErrorCarga } from '../../components/Cargando';
import { CATEGORIAS } from '../../data/datos';
import { estadoStock, formatearPrecio, vistasProducto } from '../../utils/formato';

export function AdminProductos({ servicio = productosService }) {
  const { esAdmin } = useSesion();
  const { datos, cargando, error, recargar, setDatos } = useCargar(() => servicio.listar(), [servicio]);
  const [porEliminar, setPorEliminar] = useState(null);
  const [texto, setTexto] = useState('');
  const [aviso, setAviso] = useState(null);

  const visibles = useMemo(() => {
    const t = texto.trim().toLowerCase();
    return (datos || []).filter((p) => !t || p.nombre.toLowerCase().includes(t) || p.codigo.toLowerCase().includes(t));
  }, [datos, texto]);

  const eliminar = async () => {
    const producto = porEliminar;
    setPorEliminar(null);
    try {
      await servicio.eliminar(producto.codigo);
      setDatos((lista) => lista.filter((p) => p.codigo !== producto.codigo));
      setAviso({ variante: 'success', texto: `Se eliminó ${producto.nombre}.` });
    } catch (e) {
      setAviso({ variante: 'danger', texto: e.message });
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Productos</h1>
        {esAdmin && <Button as={Link} to="/admin/productos/nuevo" variant="info">Nuevo producto</Button>}
      </div>
      {aviso && <Alert variant={aviso.variante} dismissible onClose={() => setAviso(null)}>{aviso.texto}</Alert>}
      <Form.Control type="search" placeholder="Buscar por nombre o código" value={texto}
        onChange={(e) => setTexto(e.target.value)} className="mb-3" aria-label="Buscar producto" />

      {cargando && <Cargando texto="Cargando productos…" />}
      {error && <ErrorCarga error={error} onReintentar={recargar} />}
      {datos && (
        <Table responsive hover className="align-middle">
          <thead>
            <tr><th>Código</th><th>Nombre</th><th className="d-none d-md-table-cell">Categoría</th><th className="text-end">Precio</th><th className="text-end">Stock</th><th /></tr>
          </thead>
          <tbody>
            {visibles.map((p) => {
              const stock = estadoStock(p);
              return (
                <tr key={p.codigo}>
                  <td><code>{p.codigo}</code></td>
                  <td>{p.nombre}</td>
                  <td className="d-none d-md-table-cell">{p.categoria}</td>
                  <td className="text-end">{formatearPrecio(p.precio)}</td>
                  <td className="text-end"><Badge bg={stock.variante} text={stock.variante === 'warning' ? 'dark' : undefined}>{p.stock}</Badge></td>
                  <td className="text-end text-nowrap">
                    <Button as={Link} to={`/admin/productos/${p.codigo}`} size="sm" variant="link">Ver</Button>
                    {esAdmin && (
                      <>
                        <Button as={Link} to={`/admin/productos/${p.codigo}/editar`} size="sm" variant="link">Editar</Button>
                        <Button size="sm" variant="link" className="text-danger" onClick={() => setPorEliminar(p)}>Eliminar</Button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}

      <ConfirmarEliminar elemento={porEliminar?.nombre} onConfirmar={eliminar} onCancelar={() => setPorEliminar(null)} />
    </>
  );
}

export function AdminProductoDetalle({ servicio = productosService }) {
  const { codigo } = useParams();
  const { esAdmin } = useSesion();
  const { datos: p, cargando, error, recargar } = useCargar(() => servicio.buscar(codigo), [codigo, servicio]);
  if (cargando) return <Cargando texto="Cargando producto…" />;
  if (error) return <ErrorCarga error={error} onReintentar={recargar} />;
  if (!p) return <Alert variant="warning">No existe el producto {codigo}.</Alert>;
  const vista = vistasProducto(p)[0];

  return (
    <Card className="panel">
      <Card.Body>
        <Row className="g-4">
          <Col md={4}><ImagenProducto foto={vista.foto} respaldo={vista.dibujo} alt={p.nombre} className="img-fluid rounded" /></Col>
          <Col md={8}>
            <p className="small text-body-secondary mb-1"><code>{p.codigo}</code> · {p.categoria}</p>
            <h1 className="h3">{p.nombre}</h1>
            <p>{p.descripcion}</p>
            <dl className="row mb-4">
              <dt className="col-5 col-sm-3">Precio</dt><dd className="col-7 col-sm-9">{formatearPrecio(p.precio)}</dd>
              <dt className="col-5 col-sm-3">Stock</dt><dd className="col-7 col-sm-9">{p.stock}</dd>
              <dt className="col-5 col-sm-3">Stock crítico</dt><dd className="col-7 col-sm-9">{p.stockCritico}</dd>
            </dl>
            <div className="d-flex gap-2">
              <Button as={Link} to="/admin/productos" variant="secondary">Volver</Button>
              {esAdmin && <Button as={Link} to={`/admin/productos/${p.codigo}/editar`} variant="info">Editar</Button>}
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
}

const ESQUEMA_PRODUCTO = {
  codigo: { etiqueta: 'Código', requerido: true, min: 3, max: 10 },
  nombre: { etiqueta: 'Nombre', requerido: true, max: 100 },
  descripcion: { etiqueta: 'Descripción', max: 500 },
  precio: { etiqueta: 'Precio', requerido: true, tipo: 'decimal', minimoNumero: 0 },
  stock: { etiqueta: 'Stock', requerido: true, tipo: 'entero', minimoNumero: 0 },
  stockCritico: { etiqueta: 'Stock crítico', tipo: 'entero', minimoNumero: 0 },
  categoria: { etiqueta: 'Categoría', requerido: true }
};

export function AdminProductoForm({ servicio = productosService }) {
  const { codigo } = useParams();
  const { datos, cargando, error, recargar } = useCargar(
    () => (codigo ? servicio.buscar(codigo) : Promise.resolve(null)), [codigo, servicio]);

  if (cargando) return <Cargando texto="Cargando producto…" />;
  if (error) return <ErrorCarga error={error} onReintentar={recargar} />;
  if (codigo && !datos) return <Alert variant="warning">No existe el producto {codigo}.</Alert>;
  return <FormularioProducto existente={datos} servicio={servicio} />;
}

function FormularioProducto({ existente, servicio }) {
  const navegar = useNavigate();
  const [errorGeneral, setErrorGeneral] = useState('');
  const [guardando, setGuardando] = useState(false);
  const inicial = existente
    ? { ...existente, precio: String(existente.precio), stock: String(existente.stock), stockCritico: String(existente.stockCritico ?? '') }
    : { codigo: '', nombre: '', descripcion: '', precio: '', stock: '', stockCritico: '', categoria: '' };

  const { valores, errores, cambiar, salir, validarTodo } = useFormulario(inicial, ESQUEMA_PRODUCTO);

  const guardar = async (evento) => {
    evento.preventDefault();
    setErrorGeneral('');
    if (!validarTodo()) return;

    const clave = valores.codigo.trim().toUpperCase();
    const producto = {
      ...valores,
      codigo: clave,
      precio: Math.round(Number(valores.precio)),
      stock: Number(valores.stock),
      stockCritico: valores.stockCritico === '' ? 0 : Number(valores.stockCritico)
    };
    setGuardando(true);
    try {
      if (existente) await servicio.actualizar(existente.codigo, producto);
      else await servicio.crear(producto);
      navegar('/admin/productos');
    } catch (e) {
      setErrorGeneral(e.message);
      setGuardando(false);
    }
  };

  const campo = (id) => ({ id, name: id, value: valores[id], onChange: cambiar, onBlur: salir, error: errores[id] });

  return (
    <Card className="panel">
      <Card.Body>
        <h1 className="h3 mb-3">{existente ? `Editar ${existente.codigo}` : 'Nuevo producto'}</h1>
        {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}
        <Form noValidate onSubmit={guardar} aria-label="Formulario de producto">
          <Row>
            <Col md={4}><CampoFormulario {...campo('codigo')} etiqueta="Código" requerido disabled={Boolean(existente)} placeholder="REC-006" /></Col>
            <Col md={8}><CampoFormulario {...campo('nombre')} etiqueta="Nombre" requerido maxLength={100} /></Col>
            <Col xs={12}><CampoFormulario {...campo('descripcion')} etiqueta="Descripción" as="textarea" rows={3} maximo={500} /></Col>
            <Col sm={6} md={3}><CampoFormulario {...campo('precio')} etiqueta="Precio" requerido inputMode="decimal" ayuda="0 = Gratis" /></Col>
            <Col sm={6} md={3}><CampoFormulario {...campo('stock')} etiqueta="Stock" requerido inputMode="numeric" /></Col>
            <Col sm={6} md={3}><CampoFormulario {...campo('stockCritico')} etiqueta="Stock crítico" inputMode="numeric" /></Col>
            <Col sm={6} md={3}>
              <CampoFormulario id="categoria" etiqueta="Categoría" requerido error={errores.categoria}>
                <Form.Select name="categoria" value={valores.categoria} onChange={cambiar} onBlur={salir} isInvalid={Boolean(errores.categoria)}>
                  <option value="">Elige…</option>
                  {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
                </Form.Select>
              </CampoFormulario>
            </Col>
          </Row>
          <div className="d-flex gap-2">
            <Button as={Link} to="/admin/productos" variant="secondary">Cancelar</Button>
            <Button type="submit" variant="info" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}
