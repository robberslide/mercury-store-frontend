import { Fragment, useState } from 'react';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import Card from 'react-bootstrap/Card';
import Alert from 'react-bootstrap/Alert';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmarEliminar from '../../components/ConfirmarEliminar';
import FormularioUsuario from '../../components/FormularioUsuario';
import { useSesion } from '../../context/SesionContext';
import { usuariosService } from '../../services/tiendaService';
import { useCargar } from '../../hooks/useCargar';
import Cargando, { ErrorCarga } from '../../components/Cargando';
import { formatearFecha } from '../../utils/formato';

const COLOR_ROL = { Administrador: 'danger', Vendedor: 'primary', Cliente: 'secondary' };

export function AdminUsuarios({ servicio = usuariosService }) {
  const { sesion } = useSesion();
  const { datos, cargando, error, recargar, setDatos } = useCargar(() => servicio.listar(), [servicio]);
  const [porEliminar, setPorEliminar] = useState(null);
  const [aviso, setAviso] = useState(null);

  const eliminar = async () => {
    const usuario = porEliminar;
    setPorEliminar(null);
    try {
      await servicio.eliminar(usuario.run);
      setDatos((lista) => lista.filter((u) => u.run !== usuario.run));
      setAviso({ variante: 'success', texto: `Se eliminó a ${usuario.nombre} ${usuario.apellidos}.` });
    } catch (e) {
      setAviso({ variante: 'danger', texto: e.message });
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Usuarios</h1>
        <Button as={Link} to="/admin/usuarios/nuevo" variant="info">Nuevo usuario</Button>
      </div>
      {aviso && <Alert variant={aviso.variante} dismissible onClose={() => setAviso(null)}>{aviso.texto}</Alert>}
      {cargando && <Cargando texto="Cargando usuarios…" />}
      {error && <ErrorCarga error={error} onReintentar={recargar} />}
      {datos && (
        <Table responsive hover className="align-middle">
          <thead><tr><th>RUN</th><th>Nombre</th><th className="d-none d-md-table-cell">Correo</th><th>Rol</th><th /></tr></thead>
          <tbody>
            {datos.map((u) => (
              <tr key={u.run}>
                <td>{u.run}</td>
                <td>{u.nombre} {u.apellidos}</td>
                <td className="d-none d-md-table-cell">{u.correo}</td>
                <td><Badge bg={COLOR_ROL[u.tipo]}>{u.tipo}</Badge></td>
                <td className="text-end text-nowrap">
                  <Button as={Link} to={`/admin/usuarios/${u.run}`} size="sm" variant="link">Ver</Button>
                  <Button as={Link} to={`/admin/usuarios/${u.run}/editar`} size="sm" variant="link">Editar</Button>
                  {u.run !== sesion.run && (
                    <Button size="sm" variant="link" className="text-danger" onClick={() => setPorEliminar(u)}>Eliminar</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <ConfirmarEliminar elemento={porEliminar && `${porEliminar.nombre} ${porEliminar.apellidos}`}
        onConfirmar={eliminar} onCancelar={() => setPorEliminar(null)} />
    </>
  );
}

export function AdminUsuarioDetalle({ servicio = usuariosService }) {
  const { run } = useParams();
  const { datos: u, cargando, error, recargar } = useCargar(() => servicio.buscar(run), [run, servicio]);
  if (cargando) return <Cargando texto="Cargando usuario…" />;
  if (error) return <ErrorCarga error={error} onReintentar={recargar} />;
  if (!u) return <Alert variant="warning">No existe el usuario {run}.</Alert>;

  const filas = [
    ['RUN', u.run], ['Correo', u.correo], ['Rol', u.tipo],
    ['Nacimiento', u.fechaNacimiento ? formatearFecha(u.fechaNacimiento) : '—'],
    ['Región', u.region], ['Comuna', u.comuna], ['Dirección', u.direccion]
  ];

  return (
    <Card className="panel">
      <Card.Body>
        <h1 className="h3">{u.nombre} {u.apellidos}</h1>
        <dl className="row">
          {filas.map(([k, v]) => (
            <Fragment key={k}><dt className="col-5 col-sm-3">{k}</dt><dd className="col-7 col-sm-9">{v}</dd></Fragment>
          ))}
        </dl>
        <div className="d-flex gap-2">
          <Button as={Link} to="/admin/usuarios" variant="secondary">Volver</Button>
          <Button as={Link} to={`/admin/usuarios/${u.run}/editar`} variant="info">Editar</Button>
        </div>
      </Card.Body>
    </Card>
  );
}

export function AdminUsuarioForm({ servicio = usuariosService }) {
  const { run } = useParams();
  const navegar = useNavigate();
  const [error, setError] = useState('');
  const { datos: existente, cargando, error: errorCarga, recargar } = useCargar(
    () => (run ? servicio.buscar(run) : Promise.resolve(null)), [run, servicio]);

  if (cargando) return <Cargando texto="Cargando usuario…" />;
  if (errorCarga) return <ErrorCarga error={errorCarga} onReintentar={recargar} />;
  if (run && !existente) return <Alert variant="warning">No existe el usuario {run}.</Alert>;

  const guardar = async (usuario) => {
    setError('');
    try {
      if (existente) await servicio.actualizar(existente.run, usuario);
      else await servicio.crear(usuario);
      navegar('/admin/usuarios');
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Card className="panel">
      <Card.Body>
        <h1 className="h3 mb-3">{existente ? 'Editar usuario' : 'Nuevo usuario'}</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        <FormularioUsuario
          inicial={existente ? { ...existente, fechaNacimiento: existente.fechaNacimiento || '' } : undefined}
          mostrarTipo
          pedirClave={!existente}
          textoBoton="Guardar"
          onGuardar={guardar}
          existeCorreo={(c, ignorar) => servicio.existeCorreo(c, ignorar)}
        />
      </Card.Body>
    </Card>
  );
}
