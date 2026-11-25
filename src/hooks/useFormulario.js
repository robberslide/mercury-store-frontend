/* ============================================================
   useFormulario — Hook propio para formularios controlados
   Guarda en estado los valores, los errores y qué campos ya
   se tocaron. Valida en vivo con las reglas del esquema.
   ============================================================ */
import { useState } from 'react';
import { validarCampo, validarFormulario } from '../utils/validaciones';

export function useFormulario(valoresIniciales, esquema = {}) {
  const [valores, setValores] = useState(valoresIniciales);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});

  const revisar = (campo, valor) => {
    if (!esquema[campo]) return;
    const mensaje = validarCampo(valor, esquema[campo]);
    setErrores((previos) => {
      const siguientes = { ...previos };
      if (mensaje) siguientes[campo] = mensaje;
      else delete siguientes[campo];
      return siguientes;
    });
  };

  /** onChange para inputs, selects y textareas. */
  const cambiar = (evento) => {
    const { name, value, type, checked } = evento.target;
    const valor = type === 'checkbox' ? checked : value;
    setValores((previos) => ({ ...previos, [name]: valor }));
    if (tocados[name]) revisar(name, valor);
  };

  /** Cambia un valor directamente (útil al formatear la tarjeta). */
  const asignar = (campo, valor) => {
    setValores((previos) => ({ ...previos, [campo]: valor }));
    if (tocados[campo]) revisar(campo, valor);
  };

  const salir = (evento) => {
    const { name, value } = evento.target;
    setTocados((previos) => ({ ...previos, [name]: true }));
    revisar(name, value);
  };

  /**
   * Valida todo el formulario. "extra" son errores que dependen de
   * otras reglas (correo repetido, tarjeta, etc.). Devuelve true si no hay errores.
   */
  const validarTodo = (extra = {}) => {
    const encontrados = { ...validarFormulario(valores, esquema), ...extra };
    setErrores(encontrados);
    setTocados(Object.keys(esquema).reduce((t, c) => ({ ...t, [c]: true }), {}));
    return Object.keys(encontrados).length === 0;
  };

  const reiniciar = () => {
    setValores(valoresIniciales);
    setErrores({});
    setTocados({});
  };

  return { valores, errores, cambiar, asignar, salir, validarTodo, reiniciar, setErrores };
}
