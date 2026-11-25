import Container from 'react-bootstrap/Container';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import CampoFormulario from '../components/CampoFormulario';
import { useFormulario } from '../hooks/useFormulario';
import { useSesion } from '../context/SesionContext';
import { inicioSegunRol } from '../services/tiendaService';

const ESQUEMA = {
  correo: { etiqueta: 'Correo', requerido: true, max: 100, tipo: 'correo' },
  password: { etiqueta: 'Contraseña', requerido: true, min: 4, max: 10 }
};

export default function Login() {
  const { iniciar } = useSesion();
  const navegar = useNavigate();
  const { state } = useLocation();
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { valores, errores, cambiar, salir, validarTodo } = useFormulario({ correo: '', password: '' }, ESQUEMA);

  const enviar = async (evento) => {
    evento.preventDefault();
    setErrorGeneral('');
    if (!validarTodo()) return;

    setEnviando(true);
    const resultado = await iniciar(valores.correo, valores.password);
    setEnviando(false);
    if (!resultado.ok) {
      setErrorGeneral(resultado.mensaje);
      return;
    }
    navegar(state?.desde || inicioSegunRol(resultado.sesion.tipo), { replace: true });
  };

  return (
    <Container className="py-5" style={{ maxWidth: 480 }}>
      <Card className="panel">
        <Card.Body className="p-4">
          <h1 className="h3 mb-3">Ingresar</h1>
          {state?.motivo === 'sesion' && <Alert variant="warning">Inicia sesión para ver esa página.</Alert>}
          {state?.motivo === 'expirada' && <Alert variant="warning">Tu sesión expiró. Vuelve a ingresar.</Alert>}
          {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

          <Form noValidate onSubmit={enviar} aria-label="Inicio de sesión">
            <CampoFormulario id="correo" name="correo" etiqueta="Correo" requerido type="email" autoComplete="email"
              value={valores.correo} onChange={cambiar} onBlur={salir} error={errores.correo} />
            <CampoFormulario id="password" name="password" etiqueta="Contraseña" requerido type="password" autoComplete="current-password"
              value={valores.password} onChange={cambiar} onBlur={salir} error={errores.password} />
            <Button type="submit" variant="info" className="w-100" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</Button>
          </Form>

          <p className="small text-body-secondary mt-3 mb-0">
            ¿No tienes cuenta? <Link to="/registro">Créala aquí</Link>.
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}
