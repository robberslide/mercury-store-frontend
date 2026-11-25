/* ============================================================
   App — Rutas de la aplicación
   Árbol de componentes:
   App
   ├── SesionProvider  (usuario conectado)
   │   └── CarritoProvider (carro de compras)
   │       ├── Encabezado
   │       ├── <Routes> páginas de la tienda y del panel
   │       └── PiePagina
   ============================================================ */
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { SesionProvider, useSesion } from './context/SesionContext';
import { CarritoProvider } from './context/CarritoContext';
import Encabezado from './components/Encabezado';
import PiePagina from './components/PiePagina';
import RutaProtegida from './components/RutaProtegida';
import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import DetalleProducto from './pages/DetalleProducto';
import Carrito from './pages/Carrito';
import Pago from './pages/Pago';
import Confirmacion from './pages/Confirmacion';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Contacto from './pages/Contacto';
import MisPedidos from './pages/MisPedidos';
import { Articulo, Blog, NoEncontrado, Nosotros } from './pages/Contenido';
import AdminLayout from './pages/admin/AdminLayout';
import AdminInicio from './pages/admin/AdminInicio';
import { AdminProductoDetalle, AdminProductoForm, AdminProductos } from './pages/admin/AdminProductos';
import { AdminUsuarioDetalle, AdminUsuarioForm, AdminUsuarios } from './pages/admin/AdminUsuarios';
import { AdminOrdenDetalle, AdminOrdenes } from './pages/admin/AdminOrdenes';

const PERSONAL = ['Administrador', 'Vendedor'];
const SOLO_ADMIN = ['Administrador'];

/** Vuelve arriba al cambiar de página. */
function SubirAlNavegar() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export function Rutas() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/productos" element={<Catalogo />} />
      <Route path="/productos/:codigo" element={<DetalleProducto />} />
      <Route path="/carrito" element={<Carrito />} />
      {/* Comprar y ver pedidos exige sesión: el backend también lo exige */}
      <Route path="/pago" element={<RutaProtegida><Pago /></RutaProtegida>} />
      <Route path="/confirmacion/:numero" element={<RutaProtegida><Confirmacion /></RutaProtegida>} />
      <Route path="/mis-pedidos" element={<RutaProtegida><MisPedidos /></RutaProtegida>} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/nosotros" element={<Nosotros />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:id" element={<Articulo />} />
      <Route path="/contacto" element={<Contacto />} />

      <Route path="/admin" element={<RutaProtegida roles={PERSONAL} sinPermiso="/"><AdminLayout /></RutaProtegida>}>
        <Route index element={<AdminInicio />} />
        <Route path="productos" element={<AdminProductos />} />
        <Route path="productos/nuevo" element={<RutaProtegida roles={SOLO_ADMIN}><AdminProductoForm /></RutaProtegida>} />
        <Route path="productos/:codigo" element={<AdminProductoDetalle />} />
        <Route path="productos/:codigo/editar" element={<RutaProtegida roles={SOLO_ADMIN}><AdminProductoForm /></RutaProtegida>} />
        <Route path="ordenes" element={<AdminOrdenes />} />
        <Route path="ordenes/:numero" element={<AdminOrdenDetalle />} />
        <Route path="usuarios" element={<RutaProtegida roles={SOLO_ADMIN}><AdminUsuarios /></RutaProtegida>} />
        <Route path="usuarios/nuevo" element={<RutaProtegida roles={SOLO_ADMIN}><AdminUsuarioForm /></RutaProtegida>} />
        <Route path="usuarios/:run" element={<RutaProtegida roles={SOLO_ADMIN}><AdminUsuarioDetalle /></RutaProtegida>} />
        <Route path="usuarios/:run/editar" element={<RutaProtegida roles={SOLO_ADMIN}><AdminUsuarioForm /></RutaProtegida>} />
      </Route>

      <Route path="*" element={<NoEncontrado />} />
    </Routes>
  );
}

/** Si la sesión expira mientras se navega, lleva al login con un aviso. */
function VigilarSesion() {
  const { expirada, olvidarExpiracion } = useSesion();
  const navegar = useNavigate();
  const { pathname, state } = useLocation();
  useEffect(() => {
    if (!expirada) return;
    olvidarExpiracion();
    const desde = pathname === '/login' ? state?.desde : pathname;
    navegar('/login', { replace: pathname === '/login', state: { desde, motivo: 'expirada' } });
  }, [expirada, olvidarExpiracion, navegar, pathname, state]);
  return null;
}

export default function App() {
  return (
    <SesionProvider>
      <CarritoProvider>
        <SubirAlNavegar />
        <VigilarSesion />
        <div className="d-flex flex-column min-vh-100">
          <Encabezado />
          <main className="flex-grow-1"><Rutas /></main>
          <PiePagina />
        </div>
      </CarritoProvider>
    </SesionProvider>
  );
}
