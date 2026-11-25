import { useState } from 'react';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import { Link } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';
import Alert from 'react-bootstrap/Alert';
import { adminService, ordenesService, productosService, usuariosService } from '../../services/tiendaService';
import { useCargar } from '../../hooks/useCargar';
import Cargando, { ErrorCarga } from '../../components/Cargando';
import { formatearPrecio } from '../../utils/formato';

/** Tarjeta de indicador. Componente pequeño reutilizable por props. */
export function Indicador({ titulo, valor, detalle, variante = 'info' }) {
  return (
    <Card className="panel h-100">
      <Card.Body>
        <p className="small text-body-secondary mb-1">{titulo}</p>
        <p className={`fs-2 fw-bold mb-0 text-${variante}`}>{valor}</p>
        {detalle && <p className="small mb-0">{detalle}</p>}
      </Card.Body>
    </Card>
  );
}

const SERVICIOS = { productosService, ordenesService, usuariosService, adminService };

export default function AdminInicio({ servicios = SERVICIOS }) {
  const { esAdmin } = useSesion();
  const [aviso, setAviso] = useState(null);

  // Las tres consultas van en paralelo. El listado de usuarios es solo para el Administrador.
  const { datos, cargando, error, recargar } = useCargar(async () => {
    const [productos, ordenes, usuarios] = await Promise.all([
      servicios.productosService.listar(),
      servicios.ordenesService.listar(),
      esAdmin ? servicios.usuariosService.listar() : Promise.resolve(null)
    ]);
    return { productos, ordenes, usuarios };
  }, [esAdmin, servicios]);

  const reiniciar = async () => {
    try {
      await servicios.adminService.reiniciarDatos();
      setAviso({ variante: 'success', texto: 'Se restablecieron los datos de ejemplo.' });
      recargar();
    } catch (e) {
      setAviso({ variante: 'danger', texto: e.message });
    }
  };

  if (cargando) return <Cargando texto="Cargando tablero…" />;
  if (error) return <ErrorCarga error={error} onReintentar={recargar} />;

  const { productos, ordenes, usuarios } = datos;
  const criticos = productos.filter((p) => p.stock <= p.stockCritico);
  const pendientes = ordenes.filter((o) => o.estado === 'Pendiente');
  const vendido = ordenes.filter((o) => o.estado !== 'Anulado').reduce((s, o) => s + o.total, 0);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="h3 mb-0">Tablero</h1>
        {esAdmin && <Button variant="outline-warning" size="sm" onClick={reiniciar}>Restablecer datos</Button>}
      </div>
      {aviso && <Alert variant={aviso.variante} dismissible onClose={() => setAviso(null)}>{aviso.texto}</Alert>}

      <Row xs={1} sm={2} xl={4} className="g-3 mb-4">
        <Col><Indicador titulo="Productos" valor={productos.length} detalle={`${criticos.length} con stock crítico`} /></Col>
        <Col><Indicador titulo="Órdenes pendientes" valor={pendientes.length} variante="warning" /></Col>
        <Col><Indicador titulo="Total vendido" valor={formatearPrecio(vendido)} variante="success" /></Col>
        <Col><Indicador titulo="Usuarios" valor={usuarios ? usuarios.length : '—'} detalle={usuarios ? null : 'Solo visible para Administrador'} /></Col>
      </Row>

      <Card className="panel">
        <Card.Body>
          <h2 className="h5">Stock crítico</h2>
          {criticos.length === 0 ? (
            <p className="text-body-secondary mb-0">Todo el inventario está sobre el mínimo.</p>
          ) : (
            <Table responsive hover size="sm" className="mb-0">
              <thead><tr><th>Código</th><th>Producto</th><th className="text-end">Stock</th><th className="text-end">Mínimo</th></tr></thead>
              <tbody>
                {criticos.map((p) => (
                  <tr key={p.codigo}>
                    <td><Link to={`/admin/productos/${p.codigo}`}>{p.codigo}</Link></td>
                    <td>{p.nombre}</td>
                    <td className="text-end"><Badge bg={p.stock === 0 ? 'danger' : 'warning'} text={p.stock === 0 ? undefined : 'dark'}>{p.stock}</Badge></td>
                    <td className="text-end">{p.stockCritico}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </>
  );
}
