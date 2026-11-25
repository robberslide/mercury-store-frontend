/* ============================================================
   FormularioUsuario — Registro de clientes y CRUD del panel
   El mismo componente sirve para las dos pantallas gracias a
   sus props:
   - inicial      datos para editar (si viene, el RUN no se edita)
   - mostrarTipo  muestra el selector de rol (solo en el panel)
   - pedirClave   pide contraseña (registro y usuario nuevo)
   - onGuardar    recibe el usuario ya validado (puede ser async)
   - existeCorreo función async que consulta a la API si el correo ya está usado
   ============================================================ */
import { useMemo, useState } from 'react';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import CampoFormulario from './CampoFormulario';
import { useFormulario } from '../hooks/useFormulario';
import { REGIONES, TIPOS_USUARIO } from '../data/datos';

const VACIO = {
  run: '', nombre: '', apellidos: '', correo: '', fechaNacimiento: '',
  tipo: 'Cliente', region: '', comuna: '', direccion: '', password: '', confirmar: ''
};

export default function FormularioUsuario({
  inicial,
  mostrarTipo = false,
  pedirClave = true,
  textoBoton = 'Crear cuenta',
  onGuardar,
  existeCorreo = async () => false
}) {
  const editando = Boolean(inicial);
  const [guardando, setGuardando] = useState(false);

  const esquema = useMemo(() => ({
    run: { etiqueta: 'RUN', requerido: true, tipo: 'run', max: 9 },
    nombre: { etiqueta: 'Nombre', requerido: true, max: 50 },
    apellidos: { etiqueta: 'Apellidos', requerido: true, max: 100 },
    correo: { etiqueta: 'Correo', requerido: true, max: 100, tipo: 'correo' },
    region: { etiqueta: 'Región', requerido: true },
    comuna: { etiqueta: 'Comuna', requerido: true },
    direccion: { etiqueta: 'Dirección', requerido: true, max: 300 },
    ...(pedirClave ? { password: { etiqueta: 'Contraseña', requerido: true, min: 4, max: 10 } } : {})
  }), [pedirClave]);

  const { valores, errores, cambiar, salir, validarTodo, asignar } =
    useFormulario({ ...VACIO, ...inicial, confirmar: '' }, esquema);

  const comunas = REGIONES.find((r) => r.nombre === valores.region)?.comunas || [];

  const cambiarRegion = (evento) => {
    cambiar(evento);
    asignar('comuna', ''); // al cambiar la región, la comuna se vuelve a elegir
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    const extra = {};
    if (pedirClave && valores.password !== valores.confirmar) extra.confirmar = 'Las contraseñas no coinciden.';
    setGuardando(true);
    try {
      if (valores.correo && await existeCorreo(valores.correo, inicial?.run)) extra.correo = 'Ya hay una cuenta con ese correo.';
    } catch {
      // Si la consulta falla, el backend vuelve a revisar el correo al guardar
    }
    if (!validarTodo(extra)) {
      setGuardando(false);
      return;
    }

    const { confirmar, ...usuario } = valores;
    usuario.run = usuario.run.trim().toUpperCase();
    usuario.fechaNacimiento = usuario.fechaNacimiento || null;
    if (!pedirClave) usuario.password = ''; // al editar, vacía = el backend mantiene la contraseña actual
    try {
      await onGuardar(usuario);
    } finally {
      setGuardando(false);
    }
  };

  const campo = (id) => ({ id, name: id, value: valores[id], onChange: cambiar, onBlur: salir, error: errores[id] });

  return (
    <Form noValidate onSubmit={enviar} aria-label="Formulario de usuario">
      <Row>
        <Col md={6}>
          <CampoFormulario {...campo('run')} etiqueta="RUN" requerido disabled={editando} maxLength={9}
            placeholder="203456786" ayuda="Sin puntos ni guion." />
        </Col>
        <Col md={6}>
          <CampoFormulario {...campo('fechaNacimiento')} etiqueta="Fecha de nacimiento" type="date" ayuda="Opcional." />
        </Col>
        <Col md={6}>
          <CampoFormulario {...campo('nombre')} etiqueta="Nombre" requerido maxLength={50} />
        </Col>
        <Col md={6}>
          <CampoFormulario {...campo('apellidos')} etiqueta="Apellidos" requerido maxLength={100} />
        </Col>
        <Col md={mostrarTipo ? 8 : 12}>
          <CampoFormulario {...campo('correo')} etiqueta="Correo" requerido type="email" maxLength={100}
            ayuda="Solo @duoc.cl, @profesor.duoc.cl o @gmail.com." />
        </Col>
        {mostrarTipo && (
          <Col md={4}>
            <CampoFormulario {...campo('tipo')} etiqueta="Tipo de usuario" requerido>
              <Form.Select name="tipo" value={valores.tipo} onChange={cambiar}>
                {TIPOS_USUARIO.map((t) => <option key={t}>{t}</option>)}
              </Form.Select>
            </CampoFormulario>
          </Col>
        )}
        <Col md={6}>
          <CampoFormulario {...campo('region')} etiqueta="Región" requerido>
            <Form.Select name="region" value={valores.region} onChange={cambiarRegion} onBlur={salir} isInvalid={Boolean(errores.region)}>
              <option value="">Elige una región</option>
              {REGIONES.map((r) => <option key={r.nombre}>{r.nombre}</option>)}
            </Form.Select>
          </CampoFormulario>
        </Col>
        <Col md={6}>
          <CampoFormulario {...campo('comuna')} etiqueta="Comuna" requerido>
            <Form.Select name="comuna" value={valores.comuna} onChange={cambiar} onBlur={salir}
              disabled={!valores.region} isInvalid={Boolean(errores.comuna)} aria-label="Comuna">
              <option value="">{valores.region ? 'Elige una comuna' : 'Primero elige la región'}</option>
              {comunas.map((c) => <option key={c}>{c}</option>)}
            </Form.Select>
          </CampoFormulario>
        </Col>
        <Col xs={12}>
          <CampoFormulario {...campo('direccion')} etiqueta="Dirección" requerido maximo={300} />
        </Col>
        {pedirClave && (
          <>
            <Col md={6}>
              <CampoFormulario {...campo('password')} etiqueta="Contraseña" requerido type="password" ayuda="Entre 4 y 10 caracteres." />
            </Col>
            <Col md={6}>
              <CampoFormulario {...campo('confirmar')} etiqueta="Confirmar contraseña" requerido type="password" />
            </Col>
          </>
        )}
      </Row>
      <Button type="submit" variant="info" className="px-4" disabled={guardando}>{guardando ? 'Guardando…' : textoBoton}</Button>
    </Form>
  );
}
