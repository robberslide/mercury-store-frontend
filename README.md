# Mercury Store — Frontend (React)

Proyecto de **Desarrollo Full Stack II (DSY1104)**, Duoc UC. **Evaluación Parcial 3: integración del frontend con el backend.**

La tienda de la entrega 2 (React + Bootstrap) ahora consume una **API REST en Spring Boot**: productos, usuarios,
órdenes y cupones viven en la base de datos del backend; el inicio de sesión usa **JWT** y cada vista respeta el
**rol** del usuario.

- Backend: <https://github.com/robberslide/mercury-store-backend>
- La tienda es real: [@mercury.storecl](https://www.instagram.com/mercury.storecl/), recargas y códigos digitales para videojuegos.

## Cómo ejecutarlo

1. Levanta el backend (ver su README): `mvn spring-boot:run` → <http://localhost:8080>
2. En este proyecto:

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # 209 pruebas con Jasmine + Karma y cobertura
npm run build        # versión de producción en dist/
```

La URL de la API se configura con `VITE_API_URL` (ver `.env.example`). Por defecto es `http://localhost:8080/api`.

| Rol | Correo | Contraseña | Qué puede hacer |
|---|---|---|---|
| Administrador | administrador@duoc.cl | admin123 | Todo: CRUD de productos y usuarios, órdenes, restablecer datos |
| Vendedor | vendedor@duoc.cl | vende123 | Ver productos, gestionar órdenes (entregar/anular) |
| Cliente | cliente@gmail.com | cliente123 | Comprar y ver sus pedidos |

Cupones: `MERCURY10`, `GAMER20`, `PRIMERA5`. Tarjeta de prueba: `4111 1111 1111 1111`, vencimiento futuro, CVV `123`, RUN `203456786`.

## Qué cambió respecto a la entrega 2

| Antes (EP2) | Ahora (EP3) |
|---|---|
| Datos en `localStorage` como "backend simulado" | Todo se pide a la API REST con `fetch` |
| Servicios síncronos | Servicios asíncronos (promesas) + estados de carga y error en cada vista |
| Contraseñas guardadas en el navegador | Login contra `/api/auth/login`; contraseñas cifradas con BCrypt en el backend |
| Sesión = objeto en `localStorage` | Sesión = token JWT de acceso + token de renovación |
| El navegador calculaba el total y descontaba stock | El navegador manda códigos y cantidades; el backend valida stock, aplica el cupón y calcula el total |
| Cupones en un objeto del frontend | Cupones validados en `/api/cupones/{codigo}` |
| — | Página **Mis pedidos**, cambio de estado de órdenes, aviso de sesión expirada |

## Integración con la API

```
src/services/
├── api.js              Cliente HTTP: URL base, token Bearer, renovación automática, errores
├── tiendaService.js    productosService, usuariosService, ordenesService, cuponesService, sesionService, adminService
└── almacenamiento.js   localStorage solo para tokens, usuario conectado y carro
src/hooks/useCargar.js  Carga datos asíncronos con { datos, cargando, error, recargar }
```

**Flujo de una petición protegida** (por ejemplo, el Administrador elimina un producto):

1. `AdminProductos` llama a `productosService.eliminar('REC-001')`.
2. `api.js` arma `DELETE http://localhost:8080/api/productos/REC-001` con `Authorization: Bearer <token>`.
3. El backend valida la firma del JWT, busca al usuario en la BD y revisa que su rol sea Administrador.
4. Responde `204`; la tabla quita la fila y muestra un aviso. Si respondiera `403`, se muestra el mensaje del backend.

**Sesión y JWT:**

- Al iniciar sesión se guardan dos tokens: el de **acceso** (30 min) va en cada petición; el de **renovación** (7 días) solo sirve para pedir otro de acceso.
- Si una petición responde `401` porque el token venció, `api.js` llama a `/api/auth/refresh` y repite la petición sin que el usuario se entere. Si varias vencen a la vez, comparten una sola renovación.
- Si tampoco se puede renovar, se borra la sesión, se lanza el evento `sesion-expirada` y la app lleva al login con el aviso "Tu sesión expiró".
- **F5:** al recargar, `SesionContext` pinta al instante con el usuario guardado y lo confirma con `GET /api/auth/me`. Si el token ya no sirve (por ejemplo, el usuario fue eliminado), la sesión se cierra.

**Restricciones por rol en el frontend** (el backend vuelve a revisar todo; esconder un botón no es la única protección):

| Dónde | Regla |
|---|---|
| `RutaProtegida` | `/pago`, `/confirmacion`, `/mis-pedidos` exigen sesión; `/admin` exige Administrador o Vendedor; usuarios y formularios de productos, solo Administrador |
| `Encabezado` | "Panel" solo para el personal; "Mis pedidos" para quien tiene sesión; muestra el rol |
| `AdminLayout` | El Vendedor no ve la sección Usuarios |
| `AdminProductos` | El Vendedor no ve Nuevo, Editar ni Eliminar |
| `AdminInicio` | El Vendedor no ve "Restablecer datos" ni pide la lista de usuarios |
| `AdminOrdenDetalle` | Entregar o anular solo aparece en órdenes pendientes |

## Pruebas

`npm test` corre **209 pruebas** en Chrome sin ventana y exige una cobertura mínima (hoy ~95 % de líneas).

| Archivo | Qué prueba |
|---|---|
| `services/tiendaService.spec.js` | **Integración con la API** con `fetch` simulado: URL, método, cuerpo y token de cada servicio; respuestas 200/201/204/401/403/404/409; renovación automática del token; evento de sesión expirada; error de red |
| `App.spec.jsx` | La app completa contra un backend falso: catálogo desde la API, sesión que sobrevive a F5, token inválido al recargar, roles |
| `context/contextos.spec.jsx` | Carro revisado contra la API, cupón como `{ clave, descuento }`, sesión con `/auth/me` y expiración |
| `pages/paginas.spec.jsx` | Catálogo, ficha, carro, checkout (lo que se manda al backend, 409 de stock, doble clic), login, registro, mis pedidos |
| `pages/admin/admin.spec.jsx` | Permisos por rol y CRUD del panel con errores del backend |
| `utils/*.spec.js`, `components/*.spec.jsx` | Lógica pura y componentes (validaciones, carro, formato, props y estado) |

Las 38 pruebas del backend (base de datos e integración con JUnit + MockMvc) están en el repo del backend.
