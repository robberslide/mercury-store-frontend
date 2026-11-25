/* ============================================================
   FormularioCupon — Aplica o quita un cupón de descuento
   Estado propio: lo que se escribe y el mensaje de respuesta.
   La validación llega por props (validar) para poder simularla
   en las pruebas.
   ============================================================ */
import { useState } from 'react';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import InputGroup from 'react-bootstrap/InputGroup';
import { cuponesService } from '../services/tiendaService';

export default function FormularioCupon({ cuponActivo, onAplicar, onQuitar, validar = (c) => cuponesService.validar(c) }) {
  const [codigo, setCodigo] = useState('');
  const [mensaje, setMensaje] = useState(null);
  const [validando, setValidando] = useState(false);

  const enviar = async (evento) => {
    evento.preventDefault();
    setValidando(true);
    try {
      const resultado = await validar(codigo);
      setMensaje({ texto: resultado.mensaje, ok: resultado.ok });
      if (resultado.ok) {
        onAplicar({ clave: resultado.clave, descuento: resultado.descuento });
        setCodigo('');
      }
    } catch (error) {
      setMensaje({ texto: error.message, ok: false });
    } finally {
      setValidando(false);
    }
  };

  if (cuponActivo) {
    return (
      <div className="d-flex justify-content-between align-items-center small">
        <span>Cupón <strong>{cuponActivo.clave}</strong> aplicado ({cuponActivo.descuento}%)</span>
        <Button variant="link" size="sm" className="p-0" onClick={() => { onQuitar(); setMensaje(null); }}>
          Quitar cupón
        </Button>
      </div>
    );
  }

  return (
    <Form onSubmit={enviar} noValidate>
      <Form.Label htmlFor="cupon" className="small">¿Tienes un cupón?</Form.Label>
      <InputGroup size="sm">
        <Form.Control id="cupon" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="MERCURY10" />
        <Button type="submit" variant="outline-info" disabled={!codigo.trim() || validando}>{validando ? 'Validando…' : 'Aplicar'}</Button>
      </InputGroup>
      {mensaje && (
        <Form.Text className={mensaje.ok ? 'text-success' : 'text-danger'} role="status">{mensaje.texto}</Form.Text>
      )}
    </Form>
  );
}
