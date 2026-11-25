/* ============================================================
   almacenamiento.js — Única puerta de entrada a localStorage
   Desde la entrega 3 los datos de la tienda viven en la base de
   datos del backend. En el navegador solo quedan:
   - los tokens JWT y el usuario conectado (la sesión sobrevive a F5);
   - el carro de compras y el cupón elegido.
   ============================================================ */

export const almacenamiento = {
  leer(clave, porDefecto = null) {
    try {
      const texto = window.localStorage.getItem(clave);
      return texto === null ? porDefecto : JSON.parse(texto);
    } catch {
      return porDefecto;
    }
  },

  guardar(clave, valor) {
    window.localStorage.setItem(clave, JSON.stringify(valor));
  },

  eliminar(clave) {
    window.localStorage.removeItem(clave);
  }
};

export const CLAVES = {
  carrito: 'mercury_carrito',
  cupon: 'mercury_cupon',
  sesion: 'mercury_sesion',
  tokens: 'mercury_tokens'
};
