/* ============================================================
   MisPedidos — Historial del usuario conectado
   GET /api/ordenes/mias: el backend filtra por el usuario del
   token, así que un cliente nunca recibe pedidos ajenos.
   ============================================================ */
import Container from 'react-bootstrap/Container';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import { Link } from 'react-router-dom';
import { ordenesService } from '../services/tiendaService';
import { useCargar } from '../hooks/useCargar';
import Cargando, { ErrorCarga } from '../components/Cargando';
import { InsigniaEstado } from './admin/AdminOrdenes';
import { formatearFecha, formatearPrecio } from '../utils/formato';

export default function MisPedidos({ servicio = ordenesService }) {
  const { datos, cargando, error, recargar } = useCargar(() => servicio.mias(), [servicio]);

  return (
    <Container className="py-5" style={{ maxWidth: 820 }}>
      <h1 className="mb-4">Mis pedidos</h1>
      {cargando && <Cargando texto="Cargando tus pedidos…" />}
      {error && <ErrorCarga error={error} onReintentar={recargar} />}
      {datos && datos.length === 0 && (
        <div className="panel p-5 text-center">
          <p className="fs-5">Todavía no tienes pedidos.</p>
          <Button as={Link} to="/productos" variant="info">Ver catálogo</Button>
        </div>
      )}
      {datos && datos.length > 0 && (
        <Table responsive hover className="align-middle">
          <thead><tr><th>N°</th><th>Fecha</th><th>Productos</th><th>Estado</th><th className="text-end">Total</th></tr></thead>
          <tbody>
            {datos.map((o) => (
              <tr key={o.numero}>
                <td><Link to={`/confirmacion/${o.numero}`}>{o.numero}</Link></td>
                <td>{formatearFecha(o.fecha)}</td>
                <td>{o.items.reduce((s, i) => s + i.cantidad, 0)}</td>
                <td><InsigniaEstado estado={o.estado} /></td>
                <td className="text-end">{formatearPrecio(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}
