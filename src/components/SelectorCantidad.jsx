/* ============================================================
   SelectorCantidad — Botones − / + con límites
   Componente controlado: el valor vive en el padre y llega por
   props; el selector solo avisa el cambio con onCambiar(delta).
   ============================================================ */
import Button from 'react-bootstrap/Button';
import InputGroup from 'react-bootstrap/InputGroup';

export default function SelectorCantidad({ valor, min = 1, max = Infinity, onCambiar, etiqueta = 'Cantidad', permitirQuitar = false }) {
  const bajarDeshabilitado = !permitirQuitar && valor <= min;
  const subirDeshabilitado = valor >= max;

  return (
    <InputGroup size="sm" className="selector-cantidad" role="group" aria-label={etiqueta}>
      <Button variant="outline-secondary" onClick={() => onCambiar(-1)} disabled={bajarDeshabilitado} aria-label="Restar uno">
        −
      </Button>
      <InputGroup.Text className="justify-content-center" data-testid="valor-cantidad" aria-live="polite">
        {valor}
      </InputGroup.Text>
      <Button variant="outline-secondary" onClick={() => onCambiar(1)} disabled={subirDeshabilitado} aria-label="Sumar uno">
        +
      </Button>
    </InputGroup>
  );
}
