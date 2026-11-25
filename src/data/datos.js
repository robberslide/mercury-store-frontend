/* ============================================================
   datos.js — Datos fijos del frontend
   Desde la entrega 3 los productos, usuarios, órdenes y cupones
   viven en la base de datos del backend y llegan por la API.
   Aquí solo quedan listas que no cambian: categorías, roles,
   regiones/comunas y los artículos del blog.
   ============================================================ */

export const CATEGORIAS = ["Recargas", "Gift cards", "Juegos PC", "Cuentas", "Merch"];

/* ---------- Tipos de usuario (roles) ---------- */
export const TIPOS_USUARIO = ["Administrador", "Vendedor", "Cliente"];

export const REGIONES = [
  { nombre: "Región de Arica y Parinacota", comunas: ["Arica", "Camarones", "Putre", "General Lagos"] },
  { nombre: "Región de Tarapacá", comunas: ["Iquique", "Alto Hospicio", "Pozo Almonte", "Pica", "Huara"] },
  { nombre: "Región de Antofagasta", comunas: ["Antofagasta", "Mejillones", "Taltal", "Calama", "Tocopilla"] },
  { nombre: "Región de Atacama", comunas: ["Copiapó", "Caldera", "Vallenar", "Chañaral", "Huasco"] },
  { nombre: "Región de Coquimbo", comunas: ["La Serena", "Coquimbo", "Ovalle", "Illapel", "Vicuña"] },
  { nombre: "Región de Valparaíso", comunas: ["Valparaíso", "Viña del Mar", "Quilpué", "Villa Alemana", "San Antonio", "Quillota", "Los Andes"] },
  { nombre: "Región Metropolitana de Santiago", comunas: ["Santiago", "Puente Alto", "Maipú", "La Florida", "Las Condes", "Providencia", "Ñuñoa", "San Bernardo", "Melipilla", "Colina"] },
  { nombre: "Región del Libertador General Bernardo O'Higgins", comunas: ["Rancagua", "Machalí", "San Fernando", "Santa Cruz", "Pichilemu"] },
  { nombre: "Región del Maule", comunas: ["Talca", "Curicó", "Linares", "Longaví", "Cauquenes"] },
  { nombre: "Región de Ñuble", comunas: ["Chillán", "Chillán Viejo", "San Carlos", "Quirihue", "Bulnes"] },
  { nombre: "Región del Biobío", comunas: ["Concepción", "Talcahuano", "Los Ángeles", "Coronel", "Chiguayante"] },
  { nombre: "Región de La Araucanía", comunas: ["Temuco", "Padre Las Casas", "Villarrica", "Angol", "Pucón"] },
  { nombre: "Región de Los Ríos", comunas: ["Valdivia", "La Unión", "Panguipulli", "Río Bueno", "Futrono"] },
  { nombre: "Región de Los Lagos", comunas: ["Puerto Montt", "Osorno", "Castro", "Ancud", "Puerto Varas"] },
  { nombre: "Región de Aysén del General Carlos Ibáñez del Campo", comunas: ["Coyhaique", "Puerto Aysén", "Chile Chico", "Cochrane"] },
  { nombre: "Región de Magallanes y de la Antártica Chilena", comunas: ["Punta Arenas", "Puerto Natales", "Porvenir", "Cabo de Hornos"] }
];


export const ARTICULOS = [
  {
    id: 'canjear-codigo',
    categoria: 'Guías',
    fecha: '12 de agosto',
    lectura: '4 minutos',
    titulo: 'Cómo canjear tu código paso a paso',
    resumen: 'Dónde se ingresa el código en cada plataforma y qué hacer cuando el sistema dice que ya fue usado.',
    intro: 'Un código es una secuencia de letras y números que agrega saldo o contenido a tu cuenta. Se usa una sola vez y queda asociado a la primera cuenta que lo canjea, así que conviene revisar bien dónde lo estás ingresando.',
    secciones: [
      { titulo: 'En consola', texto: 'Entra a la tienda de la consola, busca la opción de canjear códigos dentro del menú de la cuenta e ingresa la secuencia completa, con guiones. Si te equivocas tres veces seguidas, el sistema bloquea el intento por unos minutos: espera antes de reintentar.' },
      { titulo: 'En PC', texto: 'En las plataformas de PC el canje está en el menú de la billetera o en la sección de activación de productos. El saldo aparece al instante y el juego queda en tu biblioteca listo para descargar.' },
      { titulo: 'Si dice que el código ya fue usado', texto: 'Primero revisa que no lo hayas canjeado desde otra cuenta tuya. Si no es el caso, escríbenos con la captura del error y el número de pedido: reponemos el código sin costo dentro de las 24 horas.' },
      { titulo: 'Un consejo', texto: 'No compartas la captura del código con nadie más. Cualquiera que lo vea puede canjearlo antes que tú, y ahí ya no hay forma de recuperarlo.' }
    ]
  },
  {
    id: 'tienda-falsa',
    categoria: 'Seguridad',
    fecha: '29 de julio',
    lectura: '5 minutos',
    titulo: 'Cinco señales de una tienda falsa',
    resumen: 'Cómo reconocer una cuenta que revende humo antes de transferir, y por qué nadie debería pedirte tu contraseña.',
    intro: 'En este rubro la confianza es todo, porque pagas antes de recibir. Estas son las señales que revisamos nosotros mismos antes de comprarle a un proveedor.',
    secciones: [
      { titulo: '1. Te piden la contraseña', texto: 'Ninguna recarga legítima necesita tu contraseña. Con el usuario o el ID de jugador basta. Si te la piden, corta ahí.' },
      { titulo: '2. La cuenta es nueva y sin historial', texto: 'Una tienda real acumula historias de clientes, comentarios y publicaciones a lo largo de meses. Una cuenta creada hace dos semanas con mil seguidores comprados no tiene ese rastro.' },
      { titulo: '3. El precio es demasiado bajo', texto: 'Hay margen para descuentos, pero no para vender a la mitad del valor oficial. Cuando el precio no cierra, el producto suele ser robado o directamente no existe.' },
      { titulo: '4. Apuran la transferencia', texto: 'El apuro es una técnica: mientras menos tiempo tengas para revisar, menos preguntas haces. Una tienda seria te espera.' },
      { titulo: '5. No dan comprobante ni datos', texto: 'Pide siempre el número de pedido y guarda la conversación. Nosotros dejamos registro de cada venta y respondemos con el mismo número si hay un problema.' }
    ]
  }
];
