/* ============================================================
   SesionContext — Usuario conectado y su rol (JWT)
   - Al abrir o recargar la página (F5) toma la sesión guardada
     para pintar al instante y luego la confirma con /api/auth/me.
   - Si el backend dice que el token ya no sirve (y no se pudo
     renovar), api.js lanza el evento "sesion-expirada" y aquí se
     cierra la sesión.
   - Recibe el servicio por props para que las pruebas inyecten
     uno simulado (mock).
   ============================================================ */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { sesionService } from '../services/tiendaService';
import { EVENTO_SESION_EXPIRADA } from '../services/api';

const SesionContext = createContext(null);

export function SesionProvider({ children, servicio = sesionService }) {
  const [sesion, setSesion] = useState(() => servicio.actual());
  const [expirada, setExpirada] = useState(false);

  useEffect(() => {
    let activo = true;
    if (servicio.actual()) {
      servicio.verificar().then((usuario) => {
        if (!activo) return;
        setSesion(usuario);
        if (!usuario) setExpirada(true);
      });
    }
    const alExpirar = () => {
      setSesion(null);
      setExpirada(true);
    };
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => {
      activo = false;
      window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    };
  }, [servicio]);

  const iniciar = useCallback(async (correo, password) => {
    const resultado = await servicio.iniciar(correo, password);
    if (resultado.ok) {
      setSesion(resultado.sesion);
      setExpirada(false);
    }
    return resultado;
  }, [servicio]);

  const cerrar = useCallback(() => {
    servicio.cerrar();
    setSesion(null);
  }, [servicio]);

  const valor = useMemo(() => ({
    sesion,
    iniciar,
    cerrar,
    expirada,
    olvidarExpiracion: () => setExpirada(false),
    esAdmin: sesion?.tipo === 'Administrador',
    esPersonal: sesion?.tipo === 'Administrador' || sesion?.tipo === 'Vendedor'
  }), [sesion, iniciar, cerrar, expirada]);

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

export function useSesion() {
  const contexto = useContext(SesionContext);
  if (!contexto) throw new Error('useSesion debe usarse dentro de <SesionProvider>');
  return contexto;
}
