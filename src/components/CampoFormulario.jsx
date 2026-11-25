/* ============================================================
   CampoFormulario — Etiqueta + control + ayuda + error
   Componente de presentación: todo lo recibe por props.
   Si se pasa "maximo", muestra un contador de caracteres.
   ============================================================ */
import Form from 'react-bootstrap/Form';

export default function CampoFormulario({
  id,
  etiqueta,
  error,
  ayuda,
  requerido = false,
  maximo,
  children,
  ...propsControl
}) {
  const largo = String(propsControl.value ?? '').length;
  const excedido = maximo !== undefined && largo > maximo;

  return (
    <Form.Group className="mb-3" controlId={id}>
      <Form.Label>
        {etiqueta} {requerido && <span className="text-info" aria-hidden="true">*</span>}
      </Form.Label>

      {children || (
        <Form.Control name={id} isInvalid={Boolean(error)} aria-describedby={`${id}-ayuda`} {...propsControl} />
      )}

      <div className="d-flex justify-content-between gap-2">
        {error
          ? <Form.Text className="text-danger" role="alert">{error}</Form.Text>
          : <Form.Text id={`${id}-ayuda`} muted>{ayuda}</Form.Text>}
        {maximo !== undefined && (
          <Form.Text className={excedido ? 'text-danger fw-semibold' : 'text-body-secondary'} data-testid={`contador-${id}`}>
            {largo} / {maximo}
          </Form.Text>
        )}
      </div>
    </Form.Group>
  );
}
