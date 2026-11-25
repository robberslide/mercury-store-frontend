import { useState } from 'react';
import Container from 'react-bootstrap/Container';
import Card from 'react-bootstrap/Card';
import Alert from 'react-bootstrap/Alert';
import { Link } from 'react-router-dom';
import FormularioUsuario from '../components/FormularioUsuario';
import { usuariosService } from '../services/tiendaService';

/** Registro público: POST /api/auth/registro. El backend lo crea siempre como Cliente. */
export default function Registro({ servicio = usuariosService }) {
  const [creado, setCreado] = useState(null);
  const [error, setError] = useState('');

  const guardar = async (usuario) => {
    setError('');
    try {
      const nuevo = await servicio.registrar({ ...usuario, tipo: 'Cliente' });
      setCreado(nuevo);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: 820 }}>
      <Card className="panel">
        <Card.Body className="p-4">
          <h1 className="h3 mb-1">Crear cuenta</h1>
          <p className="text-body-secondary">Los campos marcados con * son obligatorios.</p>

          {creado ? (
            <Alert variant="success" className="mb-0">
              ¡Listo, {creado.nombre}! Tu cuenta quedó creada. <Link to="/login">Inicia sesión</Link> para comprar.
            </Alert>
          ) : (
            <>
              {error && <Alert variant="danger">{error}</Alert>}
              <FormularioUsuario onGuardar={guardar} existeCorreo={(c) => servicio.existeCorreo(c)} />
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
