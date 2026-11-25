/* ============================================================
   AdminLayout — Marco del panel con menú lateral
   El menú se arma según el rol: el Vendedor no ve Usuarios.
   En móvil el menú pasa arriba como pestañas horizontales.
   ============================================================ */
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Nav from 'react-bootstrap/Nav';
import Alert from 'react-bootstrap/Alert';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';

export const MENU_ADMIN = [
  { ruta: '/admin', texto: 'Tablero', fin: true, roles: ['Administrador', 'Vendedor'] },
  { ruta: '/admin/productos', texto: 'Productos', roles: ['Administrador', 'Vendedor'] },
  { ruta: '/admin/ordenes', texto: 'Órdenes', roles: ['Administrador', 'Vendedor'] },
  { ruta: '/admin/usuarios', texto: 'Usuarios', roles: ['Administrador'] }
];

export default function AdminLayout() {
  const { sesion } = useSesion();
  const { state } = useLocation();
  const opciones = MENU_ADMIN.filter((o) => o.roles.includes(sesion.tipo));

  return (
    <Container fluid="lg" className="py-4">
      <Row className="g-4">
        <Col md={3} lg={2}>
          <p className="small text-body-secondary mb-2">
            {sesion.nombre} · <span className="text-info">{sesion.tipo}</span>
          </p>
          <Nav variant="pills" className="flex-row flex-md-column gap-1 menu-admin" aria-label="Menú del panel">
            {opciones.map((o) => (
              <Nav.Link key={o.ruta} as={NavLink} to={o.ruta} end={o.fin}>{o.texto}</Nav.Link>
            ))}
          </Nav>
        </Col>
        <Col md={9} lg={10}>
          {state?.motivo === 'permiso' && (
            <Alert variant="warning">Tu perfil no tiene permiso para abrir esa sección.</Alert>
          )}
          <Outlet />
        </Col>
      </Row>
    </Container>
  );
}
