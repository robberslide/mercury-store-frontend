import { useState } from 'react';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import CampoFormulario from '../components/CampoFormulario';
import { useFormulario } from '../hooks/useFormulario';

const ESQUEMA = {
  nombre: { etiqueta: 'Nombre', requerido: true, max: 100 },
  correo: { etiqueta: 'Correo', max: 100, tipo: 'correo' },
  mensaje: { etiqueta: 'Mensaje', requerido: true, max: 500 }
};

export default function Contacto({ onEnviar = () => {} }) {
  const [enviado, setEnviado] = useState(false);
  const { valores, errores, cambiar, salir, validarTodo, reiniciar } =
    useFormulario({ nombre: '', correo: '', mensaje: '' }, ESQUEMA);

  const enviar = (evento) => {
    evento.preventDefault();
    if (!validarTodo()) return;
    onEnviar(valores);
    reiniciar();
    setEnviado(true);
  };

  return (
    <Container className="py-5">
      <Row className="g-5">
        <Col lg={5}>
          <h1>Contacto</h1>
          <p className="text-body-secondary">¿Dudas con un pedido o un código? Escríbenos y respondemos en horario de atención.</p>
          <ul className="list-unstyled">
            <li className="mb-2"><strong>Horario:</strong> todos los días, 10:00 a 00:00</li>
            <li className="mb-2"><strong>Instagram:</strong> @mercury.storecl</li>
            <li><strong>Entrega:</strong> dentro de 30 minutos tras el pago</li>
          </ul>
        </Col>
        <Col lg={7}>
          <Card className="panel">
            <Card.Body className="p-4">
              <h2 className="h4">Formulario de contacto</h2>
              <p className="small text-body-secondary">Los campos marcados con * son obligatorios.</p>
              {enviado && (
                <Alert variant="success" dismissible onClose={() => setEnviado(false)}>
                  Recibimos tu mensaje. Te respondemos dentro del horario de atención.
                </Alert>
              )}
              <Form noValidate onSubmit={enviar} aria-label="Formulario de contacto">
                <CampoFormulario id="nombre" name="nombre" etiqueta="Nombre completo" requerido maxLength={100}
                  value={valores.nombre} onChange={cambiar} onBlur={salir} error={errores.nombre} />
                <CampoFormulario id="correo" name="correo" etiqueta="Correo" type="email"
                  ayuda="Opcional, pero si lo dejas podemos responderte."
                  value={valores.correo} onChange={cambiar} onBlur={salir} error={errores.correo} />
                <CampoFormulario id="mensaje" name="mensaje" etiqueta="Mensaje" requerido as="textarea" rows={5} maximo={500}
                  value={valores.mensaje} onChange={cambiar} onBlur={salir} error={errores.mensaje} />
                <Button type="submit" variant="info">Enviar mensaje</Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
