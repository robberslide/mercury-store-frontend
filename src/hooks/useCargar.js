/* ============================================================
   useCargar — Carga datos asíncronos desde la API
   Devuelve { datos, cargando, error, recargar, setDatos }.
   Si el componente se desmonta antes de que llegue la respuesta,
   se ignora (evita el aviso "update on unmounted component").
   ============================================================ */
import { useCallback, useEffect, useRef, useState } from 'react';

export function useCargar(cargador, dependencias = []) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: null });
  const montado = useRef(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cargar = useCallback(cargador, dependencias);

  const recargar = useCallback(async () => {
    setEstado((e) => ({ ...e, cargando: true, error: null }));
    try {
      const datos = await cargar();
      if (montado.current) setEstado({ datos, cargando: false, error: null });
    } catch (error) {
      if (montado.current) setEstado({ datos: null, cargando: false, error });
    }
  }, [cargar]);

  useEffect(() => {
    montado.current = true;
    recargar();
    return () => { montado.current = false; };
  }, [recargar]);

  const setDatos = useCallback((datos) => {
    setEstado((e) => ({ ...e, datos: typeof datos === 'function' ? datos(e.datos) : datos }));
  }, []);

  return { ...estado, recargar, setDatos };
}
