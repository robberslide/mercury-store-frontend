/* ============================================================
   ConfirmarEliminar — Modal de confirmación (Bootstrap Modal)
   Props: elemento (texto o null para ocultar), onConfirmar, onCancelar
   ============================================================ */
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

export default function ConfirmarEliminar({ elemento, onConfirmar, onCancelar }) {
  return (
    <Modal show={Boolean(elemento)} onHide={onCancelar} centered>
      <Modal.Header closeButton>
        <Modal.Title as="h2" className="h5">Confirmar eliminación</Modal.Title>
      </Modal.Header>
      <Modal.Body>¿Seguro que quieres eliminar <strong>{elemento}</strong>? Esta acción no se puede deshacer.</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancelar}>Cancelar</Button>
        <Button variant="danger" onClick={onConfirmar}>Eliminar</Button>
      </Modal.Footer>
    </Modal>
  );
}
