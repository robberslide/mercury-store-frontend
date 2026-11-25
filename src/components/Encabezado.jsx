/* ============================================================
   Encabezado — Barra de navegación responsiva
   Navbar de Bootstrap: en pantallas chicas se colapsa en un
   menú hamburguesa (expand="lg"). Lee el carro y la sesión de
   los contextos para mostrar el contador y el usuario.
   ============================================================ */
import { useState } from 'react';
import Navbar from 'react-bootstrap/Navbar';
import Nav from 'react-bootstrap/Nav';
import Container from 'react-bootstrap/Container';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCarrito } from '../context/CarritoContext';
import { useSesion } from '../context/SesionContext';

const ENLACES = [
  { ruta: '/', texto: 'Inicio', fin: true },
  { ruta: '/productos', texto: 'Productos' },
  { ruta: '/nosotros', texto: 'Nosotros' },
  { ruta: '/blog', texto: 'Blog' },
  { ruta: '/contacto', texto: 'Contacto' }
];

export default function Encabezado() {
  const { unidades } = useCarrito();
  const { sesion, cerrar, esPersonal } = useSesion();
  const [abierto, setAbierto] = useState(false);
  const navegar = useNavigate();

  const salir = () => {
    cerrar();
    setAbierto(false);
    navegar('/');
  };

  return (
    <Navbar expand="lg" sticky="top" className="barra-principal" expanded={abierto} onToggle={setAbierto}>
      <Container>
        <Navbar.Brand as={Link} to="/" onClick={() => setAbierto(false)} className="d-flex align-items-center gap-2">
          <img src="/img/logo.svg" alt="" width="36" height="36" />
          <span className="marca">Mercury Store</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="menu-principal" aria-label="Abrir menú" />

        <Navbar.Collapse id="menu-principal">
          <Nav className="me-auto">
            {ENLACES.map((e) => (
              <Nav.Link key={e.ruta} as={NavLink} to={e.ruta} end={e.fin} onClick={() => setAbierto(false)}>
                {e.texto}
              </Nav.Link>
            ))}
            {esPersonal && (
              <Nav.Link as={NavLink} to="/admin" onClick={() => setAbierto(false)}>Panel</Nav.Link>
            )}
            {sesion && !esPersonal && (
              <Nav.Link as={NavLink} to="/mis-pedidos" onClick={() => setAbierto(false)}>Mis pedidos</Nav.Link>
            )}
          </Nav>

          <Nav className="align-items-lg-center gap-lg-2">
            {sesion ? (
              <>
                <Navbar.Text className="small" data-testid="usuario-conectado">
                  Hola, <strong>{sesion.nombre}</strong> <span className="text-body-secondary">({sesion.tipo})</span>
                </Navbar.Text>
                <Button variant="outline-light" size="sm" onClick={salir} className="my-2 my-lg-0">Cerrar sesión</Button>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login" onClick={() => setAbierto(false)}>Ingresar</Nav.Link>
                <Nav.Link as={NavLink} to="/registro" onClick={() => setAbierto(false)}>Crear cuenta</Nav.Link>
              </>
            )}
            <Nav.Link as={NavLink} to="/carrito" onClick={() => setAbierto(false)} aria-label={`Carro con ${unidades} productos`}>
              Carro <Badge bg="info" text="dark" pill data-testid="contador-carrito">{unidades}</Badge>
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
