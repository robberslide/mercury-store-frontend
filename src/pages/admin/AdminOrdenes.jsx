/* ============================================================
   AdminOrdenes — Listado y detalle de órdenes
   Administrador y Vendedor pueden verlas y cambiar su estado
   (PATCH /api/ordenes/{numero}/estado). Al anular una orden
   pendiente, el backend devuelve el stock al inventario.
   ============================================================ */
import { useState } from 'react';
import Table from 'react-bootstrap/Table';
import Badge from 'react-bootstrap/Badge';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import { Link, useParams } from 'react-router-dom';
import { ordenesService } from '../../services/tiendaService';
import { useCargar } from '../../hooks/useCargar';
import Cargando, { ErrorCarga } from '../../components/Cargando';
import { formatearFecha, formatearPrecio } from '../../utils/formato';

export const COLOR_ESTADO = { Pendiente: 'warning', Entregado: 'success', Anulado: 'secondary' };
const ESTADOS = ['Todas', 'Pendiente', 'Entregado', 'Anulado'];

export function InsigniaEstado({ estado }) {
  return <Badge bg={COLOR_ESTADO[estado]} text={estado === 'Pendiente' ? 'dark' : undefined}>{estado}</Badge>;
}

export function AdminOrdenes({ servicio = ordenesService }) {
  const [estado, setEstado] = useState('Todas');
  const { datos, cargando, error, recargar } = useCargar(() => servicio.listar(estado), [estado, servicio]);
  const ordenes = datos || [];

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Órdenes</h1>
        <ButtonGroup size="sm" aria-label="Filtrar por estado">
          {ESTADOS.map((e) => (
            <Button key={e} variant={estado === e ? 'info' : 'outline-info'} onClick={() => setEstado(e)}>{e}</Button>
          ))}
        </ButtonGroup>
      </div>
      {cargando && <Cargando texto="Cargando órdenes…" />}
      {error && <ErrorCarga error={error} onReintentar={recargar} />}
      {datos && (
        <>
          <Table responsive hover className="align-middle">
            <thead><tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Estado</th><th className="text-end">Total</th></tr></thead>
            <tbody>
              {ordenes.map((o) => (
                <tr key={o.numero}>
                  <td><Link to={`/admin/ordenes/${o.numero}`}>{o.numero}</Link></td>
                  <td>{formatearFecha(o.fecha)}</td>
                  <td>{o.cliente}</td>
                  <td><InsigniaEstado estado={o.estado} /></td>
                  <td className="text-end">{formatearPrecio(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          {ordenes.length === 0 && <p className="text-body-secondary">No hay órdenes en este estado.</p>}
        </>
      )}
    </>
  );
}

export function AdminOrdenDetalle({ servicio = ordenesService }) {
  const { numero } = useParams();
  const { datos: o, cargando, error, recargar, setDatos } = useCargar(() => servicio.buscar(numero), [numero, servicio]);
  const [mensaje, setMensaje] = useState(null);
  const [cambiando, setCambiando] = useState(false);

  if (cargando) return <Cargando texto="Cargando orden…" />;
  if (error) return <ErrorCarga error={error} onReintentar={recargar} />;
  if (!o) return <Alert variant="warning">No existe la orden {numero}.</Alert>;

  const cambiarEstado = async (estado) => {
    setCambiando(true);
    setMensaje(null);
    try {
      setDatos(await servicio.cambiarEstado(o.numero, estado));
      setMensaje({ variante: 'success', texto: `La orden quedó como ${estado}.` });
    } catch (e) {
      setMensaje({ variante: 'danger', texto: e.message });
    } finally {
      setCambiando(false);
    }
  };

  return (
    <Card className="panel">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start">
          <h1 className="h3">Orden {o.numero}</h1>
          <InsigniaEstado estado={o.estado} />
        </div>
        <p className="text-body-secondary">
          {formatearFecha(o.fecha)} · {o.cliente}{o.metodo && <> · {o.metodo}</>}
          {o.usuarioJuego && <> · ID de jugador: <strong>{o.usuarioJuego}</strong></>}
        </p>
        {mensaje && <Alert variant={mensaje.variante}>{mensaje.texto}</Alert>}
        <Table responsive size="sm">
          <thead><tr><th>Producto</th><th className="text-center">Cant.</th><th className="text-end">Precio</th><th className="text-end">Subtotal</th></tr></thead>
          <tbody>
            {o.items.map((i) => (
              <tr key={i.codigo || i.nombre}>
                <td>{i.nombre}</td><td className="text-center">{i.cantidad}</td>
                <td className="text-end">{formatearPrecio(i.precio)}</td>
                <td className="text-end">{formatearPrecio(i.precio * i.cantidad)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {o.descuento > 0 && (
              <tr><td colSpan={3}>Cupón {o.cupon}</td><td className="text-end">− {formatearPrecio(o.descuento)}</td></tr>
            )}
            <tr className="fw-bold"><td colSpan={3}>Total</td><td className="text-end">{formatearPrecio(o.total)}</td></tr>
          </tfoot>
        </Table>
        <div className="d-flex flex-wrap gap-2">
          <Button as={Link} to="/admin/ordenes" variant="secondary">Volver</Button>
          {o.estado === 'Pendiente' && (
            <>
              <Button variant="success" disabled={cambiando} onClick={() => cambiarEstado('Entregado')}>Marcar entregada</Button>
              <Button variant="outline-danger" disabled={cambiando} onClick={() => cambiarEstado('Anulado')}>Anular y devolver stock</Button>
            </>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}
