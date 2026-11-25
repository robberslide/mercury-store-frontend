/* ============================================================
   validaciones.js — Reglas de negocio reutilizables
   Son funciones puras: reciben un valor y devuelven true/false
   o un mensaje de error. No tocan el DOM, así React decide cómo
   mostrar el error y las pruebas unitarias son simples.
   ============================================================ */

export const DOMINIOS_PERMITIDOS = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com'];

export function esVacio(valor) {
  return String(valor ?? '').trim().length === 0;
}

export function correoValido(valor) {
  const texto = String(valor).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) return false;
  return DOMINIOS_PERMITIDOS.some((dominio) => texto.endsWith(dominio));
}

/**
 * RUN chileno con módulo 11. Se escribe sin puntos ni guion (203456786).
 * Cada dígito del cuerpo, de derecha a izquierda, se multiplica por
 * 2, 3, 4, 5, 6, 7 y se repite. 11 - (suma % 11): 11 → 0 y 10 → K.
 */
export function runValido(valor) {
  const run = String(valor).trim().toUpperCase();
  if (!/^[0-9]{6,8}[0-9K]$/.test(run)) return false;

  const cuerpo = run.slice(0, -1);
  const verificador = run.slice(-1);

  let suma = 0;
  let multiplo = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplo;
    multiplo = multiplo === 7 ? 2 : multiplo + 1;
  }

  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
  return verificador === esperado;
}

export function esEnteroDesde(valor, minimo) {
  return /^-?\d+$/.test(String(valor).trim()) && Number(valor) >= minimo;
}

export function esDecimalDesde(valor, minimo) {
  const texto = String(valor).trim();
  return texto !== '' && !isNaN(Number(texto)) && Number(texto) >= minimo;
}

export function soloDigitos(valor) {
  return String(valor).replace(/\D/g, '');
}

/** Teléfono chileno de 9 dígitos que parte en 9. */
export function telefonoValido(valor) {
  return /^9\d{8}$/.test(soloDigitos(valor));
}

/**
 * Validador genérico. Devuelve '' si el valor cumple todas las reglas
 * o el primer mensaje de error que encuentre.
 *
 * reglas = { etiqueta, requerido, min, max, tipo: 'correo'|'run'|'entero'|'decimal'|'telefono', minimoNumero }
 */
export function validarCampo(valor, reglas = {}) {
  const etiqueta = reglas.etiqueta || 'Este campo';
  const texto = String(valor ?? '');

  if (esVacio(texto)) return reglas.requerido ? `${etiqueta} es obligatorio.` : '';

  const largo = texto.trim().length;
  if (reglas.min && largo < reglas.min) return `${etiqueta} necesita al menos ${reglas.min} caracteres.`;
  if (reglas.max && largo > reglas.max) return `${etiqueta} admite máximo ${reglas.max} caracteres. Llevas ${largo}.`;

  const minimo = reglas.minimoNumero || 0;
  switch (reglas.tipo) {
    case 'correo':
      return correoValido(texto) ? '' : 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.';
    case 'run':
      return runValido(texto) ? '' : 'RUN inválido. Escríbelo sin puntos ni guion, por ejemplo 203456786.';
    case 'entero':
      return esEnteroDesde(texto, minimo) ? '' : `${etiqueta} debe ser un número entero desde ${minimo}.`;
    case 'decimal':
      return esDecimalDesde(texto, minimo) ? '' : `${etiqueta} debe ser un número desde ${minimo}.`;
    case 'telefono':
      return telefonoValido(texto) ? '' : 'Escribe un celular de 9 dígitos que empiece con 9.';
    default:
      return '';
  }
}

/**
 * Valida un objeto completo contra un esquema { campo: reglas }.
 * Devuelve { campo: mensaje } solo con los campos que fallan.
 */
export function validarFormulario(valores, esquema) {
  return Object.keys(esquema).reduce((errores, campo) => {
    const mensaje = validarCampo(valores[campo], esquema[campo]);
    if (mensaje) errores[campo] = mensaje;
    return errores;
  }, {});
}

/* ============================================================
   Medios de pago
   ============================================================ */

export const MARCAS_TARJETA = [
  { nombre: 'Visa', patron: /^4/, largos: [16], cvv: 3 },
  { nombre: 'Mastercard', patron: /^(5[1-5]|2[2-7])/, largos: [16], cvv: 3 },
  { nombre: 'American Express', patron: /^3[47]/, largos: [15], cvv: 4 },
  { nombre: 'Diners Club', patron: /^3(0[0-5]|[68])/, largos: [14], cvv: 3 },
  { nombre: 'Redcompra', patron: /^(6|9)/, largos: [16, 19], cvv: 3 }
];

export function marcaTarjeta(numero) {
  const digitos = soloDigitos(numero);
  return MARCAS_TARJETA.find((m) => m.patron.test(digitos)) || null;
}

/** Algoritmo de Luhn para el dígito verificador de la tarjeta. */
export function luhnValido(numero) {
  const digitos = soloDigitos(numero);
  if (digitos.length < 13) return false;
  let suma = 0;
  let duplicar = false;
  for (let i = digitos.length - 1; i >= 0; i--) {
    let d = Number(digitos[i]);
    if (duplicar) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    suma += d;
    duplicar = !duplicar;
  }
  return suma % 10 === 0;
}

export function tarjetaValida(numero) {
  const digitos = soloDigitos(numero);
  const marca = marcaTarjeta(digitos);
  if (!marca || !marca.largos.includes(digitos.length)) return false;
  return luhnValido(digitos);
}

export function formatearNumeroTarjeta(valor) {
  const digitos = soloDigitos(valor).slice(0, 19);
  const marca = marcaTarjeta(digitos);
  if (marca && marca.nombre === 'American Express') {
    return [digitos.slice(0, 4), digitos.slice(4, 10), digitos.slice(10, 15)].filter(Boolean).join(' ');
  }
  return digitos.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatearVencimiento(valor) {
  const digitos = soloDigitos(valor).slice(0, 4);
  return digitos.length <= 2 ? digitos : `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
}

/** MM/AA, no vencida y con tope de 15 años. Recibe "hoy" para poder probarla. */
export function vencimientoValido(valor, hoy = new Date()) {
  const texto = String(valor).trim();
  if (!/^\d{2}\/\d{2}$/.test(texto)) return false;
  const mes = Number(texto.slice(0, 2));
  const anio = 2000 + Number(texto.slice(3, 5));
  if (mes < 1 || mes > 12) return false;
  const ultimoDia = new Date(anio, mes, 0, 23, 59, 59);
  const tope = new Date(hoy.getFullYear() + 15, hoy.getMonth(), 1);
  return ultimoDia >= hoy && ultimoDia <= tope;
}

export function cvvValido(valor, numeroTarjeta) {
  const marca = marcaTarjeta(numeroTarjeta);
  const largo = marca ? marca.cvv : 3;
  return new RegExp(`^\\d{${largo}}$`).test(String(valor).trim());
}
