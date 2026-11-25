/* ============================================================
   RutaProtegida — Bloquea vistas según el rol
   Sin sesión → /login. Rol no permitido → la ruta "sinPermiso".
   ============================================================ */
import { Navigate, useLocation } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';

export default function RutaProtegida({ roles, sinPermiso = '/admin', children }) {
  const { sesion, expirada } = useSesion();
  const ubicacion = useLocation();

  if (!sesion) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname, motivo: expirada ? 'expirada' : 'sesion' }} />;
  if (roles && !roles.includes(sesion.tipo)) return <Navigate to={sinPermiso} replace state={{ motivo: 'permiso' }} />;
  return children;
}
