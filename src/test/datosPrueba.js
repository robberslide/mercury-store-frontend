/* ============================================================
   datosPrueba.js — Datos de ejemplo para las pruebas
   Son los mismos que el backend carga en la BD al arrancar.
   Las pruebas los usan como respuesta de los servicios
   simulados (mocks) en lugar de llamar a la API real.
   ============================================================ */

/* ---------- Productos iniciales ----------
   En una tienda de productos digitales el stock son los códigos
   disponibles en inventario, no unidades físicas. */
export const PRODUCTOS = [
  {
    codigo: "REC-001",
    nombre: "1.000 monedas Fortnite",
    descripcion: "Recarga de 1.000 monedas para tu cuenta. Se entrega mediante código canjeable dentro de los 30 minutos siguientes al pago, en horario de atención.",
    precio: 8990,
    stock: 24,
    stockCritico: 6,
    categoria: "Recargas",
    imagen: "/img/producto-1.svg",
    imagenes: ["/img/producto-1.svg", "/img/producto-1b.svg", "/img/producto-1c.svg"],
    fotos: ["/img/productos/rec-001-1.jpg"]
  },
  {
    codigo: "REC-002",
    nombre: "2.800 monedas Fortnite",
    descripcion: "El pack más pedido. Rinde bastante más por peso que el de 1.000 y alcanza para el pase de temporada completo.",
    precio: 22990,
    stock: 12,
    stockCritico: 4,
    categoria: "Recargas",
    imagen: "/img/producto-2.svg",
    imagenes: ["/img/producto-2.svg", "/img/producto-2b.svg", "/img/producto-2c.svg"],
    fotos: ["/img/productos/rec-002-1.jpg"]
  },
  {
    codigo: "REC-003",
    nombre: "10 millones GTA V Online",
    descripcion: "Depósito de 10 millones en tu personaje de GTA V Online. Método seguro: no modificamos la cuenta ni te pedimos la contraseña.",
    precio: 6990,
    stock: 30,
    stockCritico: 8,
    categoria: "Recargas",
    imagen: "/img/producto-3.svg",
    imagenes: ["/img/producto-3.svg", "/img/producto-3b.svg", "/img/producto-3c.svg"],
    fotos: ["/img/productos/rec-003-1.jpg"]
  },
  {
    codigo: "REC-004",
    nombre: "110 diamantes Free Fire",
    descripcion: "Recarga directa con tu ID de jugador. No necesitas entregarnos acceso a la cuenta.",
    precio: 1990,
    stock: 9,
    stockCritico: 3,
    categoria: "Recargas",
    imagen: "/img/producto-4.svg",
    imagenes: ["/img/producto-4.svg", "/img/producto-4b.svg", "/img/producto-4c.svg"],
    fotos: ["/img/productos/rec-004-1.jpg"]
  },
  {
    codigo: "REC-005",
    nombre: "Bits Twitch",
    descripcion: "Recarga de Bits para apoyar a tu streamer favorito en Twitch. Se entrega mediante código canjeable dentro de los 30 minutos siguientes al pago, en horario de atención.",
    precio: 4990,
    stock: 15,
    stockCritico: 5,
    categoria: "Recargas",
    imagen: "/img/producto-1.svg",
    imagenes: ["/img/producto-1.svg", "/img/producto-1b.svg", "/img/producto-1c.svg"],
    fotos: ["/img/productos/rec-005-1.jpg"]
  },
  {
    codigo: "GFT-001",
    nombre: "Gift card PlayStation Store 100 USD",
    descripcion: "Saldo de 100 dólares para la tienda de PlayStation. El código se canjea desde la consola o desde la web de la cuenta.",
    precio: 104990,
    stock: 6,
    stockCritico: 3,
    categoria: "Gift cards",
    imagen: "/img/producto-5.svg",
    imagenes: ["/img/producto-5.svg", "/img/producto-5b.svg", "/img/producto-5c.svg"],
    fotos: ["/img/productos/gft-001-1.jpg"]
  },
  {
    codigo: "GFT-002",
    nombre: "Gift card Steam 10 USD",
    descripcion: "Saldo de 10 dólares para tu billetera de Steam. Sirve para juegos, contenido descargable y objetos del mercado.",
    precio: 11490,
    stock: 15,
    stockCritico: 4,
    categoria: "Gift cards",
    imagen: "/img/producto-6.svg",
    imagenes: ["/img/producto-6.svg", "/img/producto-6b.svg", "/img/producto-6c.svg"],
    fotos: ["/img/productos/gft-002-1.jpg"]
  },
  {
    codigo: "JPC-001",
    nombre: "Juego para PC a elección",
    descripcion: "Eliges un título del catálogo y te enviamos el código canjeable en Steam u Origin. Escríbenos antes de pagar para confirmar disponibilidad.",
    precio: 14990,
    stock: 4,
    stockCritico: 5,
    categoria: "Juegos PC",
    imagen: "/img/producto-7.svg",
    imagenes: ["/img/producto-7.svg", "/img/producto-7b.svg", "/img/producto-7c.svg"],
    fotos: ["/img/productos/jpc-001-1.jpg"]
  },
  {
    codigo: "CTA-001",
    nombre: "Cuenta premium 30 días",
    descripcion: "Acceso premium por 30 días con garantía de reposición dentro del período contratado.",
    precio: 4990,
    stock: 18,
    stockCritico: 5,
    categoria: "Cuentas",
    imagen: "/img/producto-8.svg",
    imagenes: ["/img/producto-8.svg", "/img/producto-8b.svg", "/img/producto-8c.svg"],
    fotos: ["/img/productos/cta-001-1.jpg"]
  },
  {
    codigo: "MER-001",
    nombre: "Camiseta oficial Mercury Store",
    descripcion: "Camiseta de la tienda en tela deportiva con sublimado completo. Tallas S a XXL y tu nickname impreso si lo pides.",
    precio: 29990,
    stock: 8,
    stockCritico: 3,
    categoria: "Merch",
    imagen: "/img/producto-9.svg",
    imagenes: ["/img/producto-9.svg", "/img/producto-9b.svg", "/img/producto-9c.svg"],
    fotos: ["/img/productos/mer-001-1.jpg"]
  },
  {
    codigo: "MER-002",
    nombre: "Pack de fondos de pantalla",
    descripcion: "Diez fondos de pantalla de Mercury Store en 4K, para PC y celular. Descarga inmediata y sin costo.",
    precio: 0,
    stock: 100,
    stockCritico: 20,
    categoria: "Merch",
    imagen: "/img/producto-10.svg",
    imagenes: ["/img/producto-10.svg", "/img/producto-10b.svg", "/img/producto-10c.svg"],
    fotos: []
  }
];

/* ---------- Usuarios iniciales (uno por rol) ---------- */
export const USUARIOS = [
  {
    run: "190110222",
    nombre: "Eliot",
    apellidos: "Ibacache Rojas",
    correo: "administrador@duoc.cl",
    fechaNacimiento: "2000-05-12",
    tipo: "Administrador",
    region: "Región Metropolitana de Santiago",
    comuna: "Puente Alto",
    direccion: "Avenida Concha y Toro 1234"
  },
  {
    run: "156789011",
    nombre: "Benjamín",
    apellidos: "Salas Muñoz",
    correo: "vendedor@duoc.cl",
    fechaNacimiento: "1999-09-03",
    tipo: "Vendedor",
    region: "Región Metropolitana de Santiago",
    comuna: "Santiago",
    direccion: "Calle Nataniel Cox 45"
  },
  {
    run: "210987657",
    nombre: "Camila",
    apellidos: "Reyes Pino",
    correo: "cliente@gmail.com",
    fechaNacimiento: "2003-01-27",
    tipo: "Cliente",
    region: "Región de Valparaíso",
    comuna: "Viña del Mar",
    direccion: "Avenida Libertad 890"
  }
];

/* ---------- Órdenes de ejemplo ---------- */
export const ORDENES = [
  { numero: "OC-1001", fecha: "2026-08-21", cliente: "Camila Reyes", estado: "Entregado", total: 113980,
    items: [{ nombre: "1.000 monedas Fortnite", cantidad: 1, precio: 8990 }, { nombre: "Gift card PlayStation Store 100 USD", cantidad: 1, precio: 104990 }] },
  { numero: "OC-1002", fecha: "2026-08-23", cliente: "Nicolás Fuentes", estado: "Pendiente", total: 13980,
    items: [{ nombre: "10 millones GTA V Online", cantidad: 2, precio: 6990 }] },
  { numero: "OC-1003", fecha: "2026-08-25", cliente: "Javiera Soto", estado: "Entregado", total: 3980,
    items: [{ nombre: "110 diamantes Free Fire", cantidad: 2, precio: 1990 }] },
  { numero: "OC-1004", fecha: "2026-08-28", cliente: "Matías Vergara", estado: "Anulado", total: 11490,
    items: [{ nombre: "Gift card Steam 10 USD", cantidad: 1, precio: 11490 }] },
  { numero: "OC-1005", fecha: "2026-09-01", cliente: "Fernanda Lillo", estado: "Pendiente", total: 44980,
    items: [{ nombre: "Camiseta oficial Mercury Store", cantidad: 1, precio: 29990 }, { nombre: "Juego para PC a elección", cantidad: 1, precio: 14990 }] }
];

