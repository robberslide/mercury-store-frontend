/* ============================================================
   ImagenProducto — Foto real con ilustración de respaldo
   Estado interno: si la foto falla (onError), cambia a la
   ilustración SVG. Así una foto faltante nunca rompe la vista.
   ============================================================ */
import { useEffect, useState } from 'react';

export default function ImagenProducto({ foto, respaldo, alt, className = '', ...resto }) {
  const [fallo, setFallo] = useState(false);

  // Si el componente se reutiliza con otra foto, vuelve a intentar.
  useEffect(() => setFallo(false), [foto]);

  const fuente = fallo || !foto ? respaldo : foto;

  return (
    <img
      src={fuente}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => { if (!fallo && respaldo) setFallo(true); }}
      data-respaldo={fallo ? 'si' : 'no'}
      {...resto}
    />
  );
}
