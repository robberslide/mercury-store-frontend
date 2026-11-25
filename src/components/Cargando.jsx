/* Estados de carga y error de las vistas que consumen la API. */
import Spinner from 'react-bootstrap/Spinner';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';

export default function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="d-flex align-items-center gap-2 py-4 text-body-secondary" role="status">
      <Spinner animation="border" size="sm" /> <span>{texto}</span>
    </div>
  );
}

export function ErrorCarga({ error, onReintentar }) {
  return (
    <Alert variant="danger" className="my-3">
      <p className="mb-2">{error?.message || 'No pudimos cargar la información.'}</p>
      {onReintentar && <Button size="sm" variant="outline-light" onClick={onReintentar}>Reintentar</Button>}
    </Alert>
  );
}
