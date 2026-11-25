/* Pruebas de las reglas de validación (funciones puras). */
import {
  correoValido, cvvValido, esDecimalDesde, esEnteroDesde, formatearNumeroTarjeta, formatearVencimiento,
  luhnValido, marcaTarjeta, runValido, tarjetaValida, telefonoValido, validarCampo, validarFormulario,
  vencimientoValido
} from './validaciones';

describe('validaciones', () => {
  describe('runValido (módulo 11)', () => {
    it('acepta un RUN con dígito verificador correcto', () => {
      expect(runValido('203456786')).toBeTrue();
      expect(runValido('190110222')).toBeTrue();
    });

    it('acepta la K en minúscula o mayúscula', () => {
      // 11111112-K es un RUN válido cuyo verificador es K
      expect(runValido('11111112K')).toBeTrue();
      expect(runValido('11111112k')).toBeTrue();
    });

    it('rechaza el ejemplo del enunciado porque su verificador real es 2', () => {
      expect(runValido('19011022K')).toBeFalse();
    });

    it('rechaza formatos con puntos, guion o largo incorrecto', () => {
      expect(runValido('20.345.678-6')).toBeFalse();
      expect(runValido('12345')).toBeFalse();
      expect(runValido('')).toBeFalse();
    });
  });

  describe('correoValido', () => {
    it('acepta solo los dominios permitidos', () => {
      expect(correoValido('ana@duoc.cl')).toBeTrue();
      expect(correoValido('profe@profesor.duoc.cl')).toBeTrue();
      expect(correoValido('  Cliente@GMAIL.com ')).toBeTrue();
    });

    it('rechaza otros dominios y textos que no son correo', () => {
      expect(correoValido('ana@hotmail.com')).toBeFalse();
      expect(correoValido('sin-arroba.cl')).toBeFalse();
    });
  });

  describe('números', () => {
    it('esEnteroDesde distingue enteros, decimales y negativos', () => {
      expect(esEnteroDesde('10', 0)).toBeTrue();
      expect(esEnteroDesde('-1', 0)).toBeFalse();
      expect(esEnteroDesde('2.5', 0)).toBeFalse();
    });

    it('esDecimalDesde acepta decimales sobre el mínimo', () => {
      expect(esDecimalDesde('0', 0)).toBeTrue();
      expect(esDecimalDesde('19.9', 0)).toBeTrue();
      expect(esDecimalDesde('abc', 0)).toBeFalse();
      expect(esDecimalDesde('', 0)).toBeFalse();
    });

    it('telefonoValido exige 9 dígitos partiendo en 9', () => {
      expect(telefonoValido('9 1234 5678')).toBeTrue();
      expect(telefonoValido('812345678')).toBeFalse();
    });
  });

  describe('validarCampo', () => {
    it('avisa cuando un campo obligatorio está vacío', () => {
      expect(validarCampo('  ', { etiqueta: 'Nombre', requerido: true })).toBe('Nombre es obligatorio.');
    });

    it('deja pasar un campo opcional vacío', () => {
      expect(validarCampo('', { tipo: 'correo' })).toBe('');
    });

    it('revisa largo mínimo y máximo', () => {
      expect(validarCampo('ab', { etiqueta: 'Clave', min: 4 })).toContain('al menos 4');
      expect(validarCampo('abcdef', { etiqueta: 'Código', max: 5 })).toContain('máximo 5');
    });

    it('aplica la regla según el tipo', () => {
      expect(validarCampo('x@hotmail.com', { tipo: 'correo' })).toContain('@duoc.cl');
      expect(validarCampo('19011022K', { tipo: 'run' })).toContain('RUN inválido');
      expect(validarCampo('1.5', { etiqueta: 'Stock', tipo: 'entero' })).toContain('entero');
      expect(validarCampo('-3', { etiqueta: 'Precio', tipo: 'decimal' })).toContain('desde 0');
      expect(validarCampo('123', { tipo: 'telefono' })).toContain('9 dígitos');
      expect(validarCampo('cualquier cosa', {})).toBe('');
    });
  });

  it('validarFormulario devuelve solo los campos con error', () => {
    const errores = validarFormulario(
      { nombre: 'Ana', correo: 'ana@yahoo.com' },
      { nombre: { requerido: true }, correo: { tipo: 'correo' } }
    );
    expect(Object.keys(errores)).toEqual(['correo']);
  });

  describe('tarjetas', () => {
    it('detecta la marca por los primeros dígitos', () => {
      expect(marcaTarjeta('4111').nombre).toBe('Visa');
      expect(marcaTarjeta('5500').nombre).toBe('Mastercard');
      expect(marcaTarjeta('3782').nombre).toBe('American Express');
      expect(marcaTarjeta('1234')).toBeNull();
    });

    it('valida el dígito verificador con Luhn', () => {
      expect(luhnValido('4111 1111 1111 1111')).toBeTrue();
      expect(luhnValido('4111 1111 1111 1112')).toBeFalse();
      expect(luhnValido('123')).toBeFalse();
    });

    it('tarjetaValida combina marca, largo y Luhn', () => {
      expect(tarjetaValida('4111111111111111')).toBeTrue();
      expect(tarjetaValida('378282246310005')).toBeTrue(); // Amex de 15 dígitos
      expect(tarjetaValida('411111111111')).toBeFalse(); // largo incorrecto
    });

    it('agrupa el número mientras se escribe', () => {
      expect(formatearNumeroTarjeta('4111111111111111')).toBe('4111 1111 1111 1111');
      expect(formatearNumeroTarjeta('378282246310005')).toBe('3782 822463 10005');
    });

    it('formatea el vencimiento como MM/AA', () => {
      expect(formatearVencimiento('1')).toBe('1');
      expect(formatearVencimiento('1228')).toBe('12/28');
    });

    it('vencimientoValido usa la fecha recibida para decidir', () => {
      const hoy = new Date(2026, 10, 17); // 17 de noviembre de 2026
      expect(vencimientoValido('11/26', hoy)).toBeTrue();
      expect(vencimientoValido('10/26', hoy)).toBeFalse(); // ya venció
      expect(vencimientoValido('13/27', hoy)).toBeFalse(); // mes inexistente
      expect(vencimientoValido('01/45', hoy)).toBeFalse(); // más de 15 años
      expect(vencimientoValido('1226', hoy)).toBeFalse();
    });

    it('el CVV depende de la marca (Amex usa 4)', () => {
      expect(cvvValido('123', '4111')).toBeTrue();
      expect(cvvValido('123', '3782')).toBeFalse();
      expect(cvvValido('1234', '3782')).toBeTrue();
    });
  });
});
