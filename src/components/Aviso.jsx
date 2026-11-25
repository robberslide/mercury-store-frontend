/* ============================================================
   Aviso — Mensaje flotante (Toast de Bootstrap)
   Props: mensaje (texto o null), variante, onCerrar, duracion
   ============================================================ */
import Toast from 'react-bootstrap/Toast';
import ToastContainer from 'react-bootstrap/ToastContainer';

export default function Aviso({ mensaje, variante = 'success', onCerrar, duracion = 3000 }) {
  return (
    <ToastContainer position="bottom-end" className="p-3 position-fixed" style={{ zIndex: 1080 }}>
      <Toast bg={variante} show={Boolean(mensaje)} onClose={onCerrar} delay={duracion} autohide>
        <Toast.Body className={variante === 'warning' ? 'text-dark' : 'text-white'} role="status">{mensaje}</Toast.Body>
      </Toast>
    </ToastContainer>
  );
}
