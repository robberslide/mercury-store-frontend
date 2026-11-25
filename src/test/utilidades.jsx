/* ============================================================
   utilidades.jsx — Ayudas para probar componentes
   renderConApp() monta un componente con router, sesión y carro,
   igual que en la app real, pero con datos controlados:
   - sesion: usuario conectado simulado (o null)
   - carrito: estado inicial del carro
   - ruta / patron: URL inicial y patrón de la ruta (para useParams)
   La sesión usa un servicio falso (mock) creado con Jasmine.
   ============================================================ */
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SesionProvider } from '../context/SesionContext';
import { CarritoProvider } from '../context/CarritoContext';

/** Activa ya el comportamiento de React Router v7 (silencia avisos). */
export const FUTURO = { v7_startTransition: true, v7_relativeSplatPath: true };

export const PRODUCTO_PRUEBA = {
  codigo: 'TST-001',
  nombre: 'Recarga de prueba',
  descripcion: 'Producto creado solo para las pruebas.',
  precio: 5000,
  stock: 3,
  stockCritico: 1,
  categoria: 'Recargas',
  imagen: '/img/producto-1.svg',
  imagenes: ['/img/producto-1.svg'],
  fotos: []
};

export const SESION_ADMIN = { run: '190110222', nombre: 'Eliot', apellidos: 'Ibacache Rojas', correo: 'administrador@duoc.cl', tipo: 'Administrador' };
export const SESION_VENDEDOR = { run: '156789011', nombre: 'Benjamín', apellidos: 'Salas Muñoz', correo: 'vendedor@duoc.cl', tipo: 'Vendedor' };
export const SESION_CLIENTE = { run: '210987657', nombre: 'Camila', apellidos: 'Reyes Pino', correo: 'cliente@gmail.com', tipo: 'Cliente' };

/** Servicio de sesión simulado: cada método es un spy de Jasmine (los async devuelven promesas). */
export function crearSesionMock(sesion = null) {
  const mock = jasmine.createSpyObj('sesionService', ['actual', 'iniciar', 'cerrar', 'verificar']);
  mock.actual.and.returnValue(sesion);
  mock.verificar.and.resolveTo(sesion);
  mock.iniciar.and.resolveTo({ ok: false, mensaje: 'Sin configurar' });
  return mock;
}

/** Servicio simulado cuyos métodos responden con promesas resueltas (como la API). */
export function crearServicioMock(nombre, respuestas) {
  const mock = jasmine.createSpyObj(nombre, Object.keys(respuestas));
  Object.entries(respuestas).forEach(([metodo, valor]) => {
    if (typeof valor === 'function') mock[metodo].and.callFake(async (...args) => valor(...args));
    else mock[metodo].and.resolveTo(valor);
  });
  return mock;
}

export function renderConApp(ui, { sesion = null, servicioSesion, carrito, ruta = '/', patron = '*', extras = [] } = {}) {
  const servicio = servicioSesion || crearSesionMock(sesion);
  const resultado = render(
    <MemoryRouter initialEntries={[ruta]} future={FUTURO}>
      <SesionProvider servicio={servicio}>
        <CarritoProvider inicial={carrito}>
          <Routes>
            <Route path={patron} element={ui} />
            {extras.map(([path, elemento]) => <Route key={path} path={path} element={elemento} />)}
          </Routes>
        </CarritoProvider>
      </SesionProvider>
    </MemoryRouter>
  );
  return { ...resultado, servicioSesion: servicio };
}

/**
 * Espera a que obtener() devuelva el valor esperado (para estados que cambian
 * después de una respuesta asíncrona). Se usa en vez de waitFor(() => expect(...))
 * porque en Jasmine un expect fallido no lanza error y waitFor no reintentaría.
 */
export async function hastaQue(obtener, esperado = true) {
  await waitFor(() => {
    const valor = obtener();
    if (valor !== esperado) throw new Error(`Se esperaba ${JSON.stringify(esperado)} y se obtuvo ${JSON.stringify(valor)}`);
  });
  expect(obtener()).toBe(esperado);
}
