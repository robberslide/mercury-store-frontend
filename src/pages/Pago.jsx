/* ============================================================
   Pago — Checkout (requiere sesión iniciada)
   El pago sigue siendo simulado (no hay banco), pero la orden se
   crea en el backend con POST /api/ordenes:
   - el navegador solo manda códigos y cantidades;
   - el backend valida stock, aplica el cupón, calcula el total,
     descuenta el inventario y guarda la orden en la BD.
   Por seguridad nunca se envía el número completo de la tarjeta,
   solo la marca y los últimos 4 dígitos.
   ============================================================ */
import { useMemo, useState } from 'react';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import ToggleButton from 'react-bootstrap/ToggleButton';
import ToggleButtonGroup from 'react-bootstrap/ToggleButtonGroup';
import Alert from 'react-bootstrap/Alert';
import { Link, useNavigate } from 'react-router-dom';
import CampoFormulario from '../components/CampoFormulario';
import ResumenPedido from '../components/ResumenPedido';
import { useCarrito } from '../context/CarritoContext';
import { useSesion } from '../context/SesionContext';
import { useFormulario } from '../hooks/useFormulario';
import { ordenesService, productosService } from '../services/tiendaService';
import { formatearPrecio } from '../utils/formato';
import { sanearCarrito } from '../utils/carrito';
import {
  cvvValido, formatearNumeroTarjeta, formatearVencimiento, marcaTarjeta,
  runValido, soloDigitos, tarjetaValida, vencimientoValido
} from '../utils/validaciones';

const METODOS = ['Tarjeta', 'Mach', 'Transferencia'];

/** Errores propios de cada método de pago. Función pura y exportada para probarla. */
export function erroresDePago(metodo, valores, hoy = new Date()) {
  const errores = {};
  if (metodo === 'Tarjeta') {
    if (!tarjetaValida(valores.numero)) errores.numero = 'Número de tarjeta inválido.';
    if (valores.titular.trim().length < 3) errores.titular = 'Escribe el nombre como aparece en la tarjeta.';
    if (!vencimientoValido(valores.vencimiento, hoy)) errores.vencimiento = 'Fecha inválida o tarjeta vencida (MM/AA).';
    if (!cvvValido(valores.cvv, valores.numero)) errores.cvv = 'Código de seguridad inválido.';
    if (!runValido(valores.rutTitular)) errores.rutTitular = 'RUN del titular inválido.';
  } else if (valores.comprobante.trim().length < 4) {
    errores.comprobante = 'Ingresa el número de comprobante de la transferencia.';
  }
  return errores;
}

export default function Pago({ servicioOrdenes = ordenesService, servicioProductos = productosService }) {
  const { items, resumen, cupon, vaciar, reemplazar } = useCarrito();
  const { sesion } = useSesion();
  const navegar = useNavigate();
  const [metodo, setMetodo] = useState('Tarjeta');
  const [errorGeneral, setErrorGeneral] = useState('');
  const [pagando, setPagando] = useState(false);

  const esquema = useMemo(() => ({
    correo: { etiqueta: 'Correo', requerido: true, tipo: 'correo' },
    usuarioJuego: { etiqueta: 'Usuario o ID de jugador', requerido: true, max: 50 },
    telefono: { etiqueta: 'Teléfono', tipo: 'telefono' }
  }), []);

  const { valores, errores, cambiar, asignar, salir, validarTodo } = useFormulario({
    numero: '', titular: '', vencimiento: '', cvv: '', rutTitular: '', cuotas: '1',
    comprobante: '', correo: sesion?.correo || '', usuarioJuego: '', telefono: ''
  }, esquema);

  if (items.length === 0) {
    return (
      <Container className="py-5 text-center">
        <h1>Tu carro está vacío</h1>
        <p className="text-body-secondary">Agrega productos antes de ir a pagar.</p>
        <Button as={Link} to="/productos" variant="info">Ver catálogo</Button>
      </Container>
    );
  }

  const marca = marcaTarjeta(valores.numero);

  /** Vuelve a pedir el catálogo y ajusta el carro a los precios y stock vigentes. */
  const actualizarCarro = async () => {
    const { carrito: verificado, cambios } = sanearCarrito(items, await servicioProductos.listar());
    if (cambios) reemplazar(verificado);
    return cambios;
  };

  const pagar = async (evento) => {
    evento.preventDefault();
    setErrorGeneral('');
    if (!validarTodo(erroresDePago(metodo, valores))) {
      setErrorGeneral('Revisa los campos marcados en rojo.');
      return;
    }

    setPagando(true);
    try {
      // Última revisión antes de cobrar: precios y stock vigentes de la API
      if (await actualizarCarro()) {
        setErrorGeneral('Actualizamos tu carro con el stock y los precios vigentes. Revisa el total antes de pagar.');
        return;
      }

      const digitos = soloDigitos(valores.numero);
      const orden = await servicioOrdenes.crear({
        items: items.map(({ codigo, cantidad }) => ({ codigo, cantidad })),
        cupon: cupon?.clave || null,
        correo: valores.correo,
        usuarioJuego: valores.usuarioJuego,
        telefono: valores.telefono,
        metodo: metodo === 'Tarjeta' ? `${marca?.nombre || 'Tarjeta'} •••• ${digitos.slice(-4)}` : metodo,
        comprobante: metodo === 'Tarjeta' ? null : valores.comprobante
      });

      vaciar();
      navegar(`/confirmacion/${orden.numero}`);
    } catch (error) {
      // 409 = alguien compró antes y ya no alcanza el stock
      if (error.estado === 409) await actualizarCarro().catch(() => {});
      setErrorGeneral(error.message);
    } finally {
      setPagando(false);
    }
  };

  const campo = (id) => ({ id, name: id, value: valores[id], onChange: cambiar, onBlur: salir, error: errores[id] });

  return (
    <Container className="py-5">
      <h1 className="mb-4">Pagar pedido</h1>
      <Row className="g-4">
        <Col lg={7}>
          <Form noValidate onSubmit={pagar} aria-label="Formulario de pago">
            {errorGeneral && <Alert variant="danger">{errorGeneral}</Alert>}

            <Card className="panel mb-4">
              <Card.Body>
                <Card.Title as="h2" className="fs-5 mb-3">Método de pago</Card.Title>
                <ToggleButtonGroup type="radio" name="metodo" value={metodo} onChange={setMetodo} className="w-100 flex-wrap">
                  {METODOS.map((m) => (
                    <ToggleButton key={m} id={`metodo-${m}`} value={m} variant="outline-info">{m}</ToggleButton>
                  ))}
                </ToggleButtonGroup>

                <div className="mt-4">
                  {metodo === 'Tarjeta' ? (
                    <Row>
                      <Col xs={12}>
                        <CampoFormulario {...campo('numero')} etiqueta="Número de tarjeta" requerido inputMode="numeric"
                          autoComplete="cc-number" placeholder="4111 1111 1111 1111"
                          onChange={(e) => asignar('numero', formatearNumeroTarjeta(e.target.value))}
                          ayuda={marca ? `Tarjeta ${marca.nombre}` : 'Detectamos la marca sola.'} />
                      </Col>
                      <Col xs={12}>
                        <CampoFormulario {...campo('titular')} etiqueta="Nombre del titular" requerido maxLength={60} autoComplete="cc-name" />
                      </Col>
                      <Col xs={6} md={4}>
                        <CampoFormulario {...campo('vencimiento')} etiqueta="Vencimiento" requerido placeholder="MM/AA" inputMode="numeric"
                          onChange={(e) => asignar('vencimiento', formatearVencimiento(e.target.value))} />
                      </Col>
                      <Col xs={6} md={3}>
                        <CampoFormulario {...campo('cvv')} etiqueta="CVV" requerido type="password" inputMode="numeric" maxLength={4} />
                      </Col>
                      <Col xs={7} md={5}>
                        <CampoFormulario {...campo('rutTitular')} etiqueta="RUN del titular" requerido maxLength={9} placeholder="203456786" />
                      </Col>
                      <Col xs={5} md={4}>
                        <CampoFormulario id="cuotas" etiqueta="Cuotas">
                          <Form.Select name="cuotas" value={valores.cuotas} onChange={cambiar}>
                            {['1', '3', '6', '12'].map((c) => <option key={c} value={c}>{c === '1' ? 'Sin cuotas' : `${c} cuotas`}</option>)}
                          </Form.Select>
                        </CampoFormulario>
                      </Col>
                    </Row>
                  ) : (
                    <>
                      <Alert variant="dark" className="small">
                        {metodo === 'Mach'
                          ? 'Paga desde la app Mach al +56 9 1234 5678 y escribe el número de la operación.'
                          : 'Transfiere a Mercury Store, cuenta RUT 20.345.678-6, BancoEstado, y escribe el número de comprobante.'}
                      </Alert>
                      <CampoFormulario {...campo('comprobante')} etiqueta="Número de comprobante" requerido maxLength={30} placeholder="84920175" />
                    </>
                  )}
                </div>
              </Card.Body>
            </Card>

            <Card className="panel mb-4">
              <Card.Body>
                <Card.Title as="h2" className="fs-5 mb-3">Datos de entrega</Card.Title>
                <CampoFormulario {...campo('correo')} etiqueta="Correo" requerido type="email" ayuda="Te mandamos ahí el comprobante." />
                <Row>
                  <Col md={6}>
                    <CampoFormulario {...campo('usuarioJuego')} etiqueta="Usuario o ID de jugador" requerido maxLength={50} placeholder="Tu nick o ID" />
                  </Col>
                  <Col md={6}>
                    <CampoFormulario {...campo('telefono')} etiqueta="WhatsApp" type="tel" placeholder="912345678" ayuda="Opcional." />
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            <Button type="submit" variant="info" size="lg" className="w-100" disabled={pagando}>
              {pagando ? 'Procesando pago…' : `Pagar ${formatearPrecio(resumen.total)}`}
            </Button>
            <p className="small text-body-secondary mt-2 mb-0">
              Pago simulado: una pasarela real (Webpay, Mercado Pago) necesita un backend que firme la transacción.
            </p>
          </Form>
        </Col>
        <Col lg={5}>
          <ResumenPedido resumen={resumen} items={items} titulo="Tu pedido" />
        </Col>
      </Row>
    </Container>
  );
}
