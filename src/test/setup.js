/* ============================================================
   setup.js — Se carga antes que todas las pruebas
   Deja el localStorage del navegador de pruebas limpio antes y
   después de cada caso, para que ninguna prueba dependa de otra.
   ============================================================ */
beforeEach(() => window.localStorage.clear());
afterEach(() => window.localStorage.clear());
