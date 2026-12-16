# 🧉 Matera — E-commerce en React

Proyecto final del curso de React de Coderhouse. Es una Single Page Application de una tienda de productos para el mate (yerbas, mates, bombillas y termos) con catálogo, detalle de producto, carrito y checkout. Los productos y las órdenes de compra se guardan en **Firebase Firestore**.

**Aplicación publicada:** https://proyectofinal-zorrilla.vercel.app

## Índice

- [Tecnologías](#tecnologías)
- [Funcionalidades](#funcionalidades)
- [Rutas](#rutas)
- [Arquitectura de componentes](#arquitectura-de-componentes)
- [Estado global: CartContext](#estado-global-cartcontext)
- [Firestore](#firestore)
- [Estados condicionales](#estados-condicionales)
- [Validaciones del checkout](#validaciones-del-checkout)
- [Capturas](#capturas)
- [Estructura de carpetas](#estructura-de-carpetas)
- [Instalación](#instalación)
- [Deploy](#deploy)

## Tecnologías

- [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- [React Router 6](https://reactrouter.com/) para la navegación
- Context API para el estado global del carrito
- [Firebase / Firestore](https://firebase.google.com/) como base de datos
- CSS plano (un archivo por componente)

## Funcionalidades

- Listado de productos generado dinámicamente desde Firestore, con filtro por categoría.
- Vista de detalle de cada producto con selector de cantidad (`ItemCount`) que valida mínimo y stock disponible (descontando lo que ya está en el carrito).
- El `ItemCount` se oculta después de agregar al carrito y se muestran los botones "Terminar compra" / "Seguir comprando".
- Carrito con productos, cantidades, subtotales, total, opción de quitar productos y vaciar el carrito.
- `CartWidget` en la barra de navegación con el total de unidades del carrito.
- Checkout con formulario validado (nombre, teléfono, email y confirmación de email).
- Al confirmar la compra se genera un documento en la colección `orders` y se descuenta el stock de cada producto en una transacción. Si algún producto ya no tiene stock suficiente, la orden no se genera y se avisa al usuario.
- Al finalizar se muestra el **id de la orden** generada en Firestore.
- Renderizado condicional para loaders, "producto sin stock", "carrito vacío", producto o página inexistente y errores de carga.
- Navegación sin recargas de página (modelo SPA).

## Rutas

| Ruta | Componente | Descripción |
| --- | --- | --- |
| `/` | `ItemListContainer` | Catálogo completo |
| `/category/:categoryId` | `ItemListContainer` | Productos de una categoría |
| `/item/:itemId` | `ItemDetailContainer` | Detalle de un producto |
| `/cart` | `Cart` | Carrito |
| `/checkout` | `CheckoutForm` | Formulario de compra |
| `*` | `NotFound` | Página 404 |

Las rutas se declaran en `App.jsx`. La navegación usa `Link` y `NavLink`, así que no recarga la página, y `useParams` lee `categoryId` e `itemId`.

## Arquitectura de componentes

```
App
└── BrowserRouter
    └── CartProvider
        ├── NavBar
        │   └── CartWidget
        └── Routes
            ├── ItemListContainer
            │   └── ItemList
            │       └── Item
            ├── ItemDetailContainer
            │   └── ItemDetail
            │       └── ItemCount
            ├── Cart
            │   └── CartItem
            ├── CheckoutForm
            └── NotFound
```

### Contenedores y presentación

Los contenedores piden los datos y manejan carga y error. Los de presentación reciben props y se ocupan de mostrar la interfaz.

| Contenedor | Responsabilidad | Presentación |
| --- | --- | --- |
| `ItemListContainer` | Lee `categoryId`, llama a `getProducts` y maneja `products`, `loading` y `error` | `ItemList` recorre el array y `Item` muestra cada tarjeta |
| `ItemDetailContainer` | Lee `itemId`, llama a `getProductById` y maneja `product`, `loading` y `error` | `ItemDetail` muestra el producto e `ItemCount` elige la cantidad |

`ItemDetail` también usa el contexto para agregar al carrito y guarda en `quantityAdded` la cantidad agregada.

### ItemCount

Recibe `stock`, `initial` y `onAdd`, y guarda la cantidad elegida en el estado `quantity`.

- El mínimo es 1: el botón − se deshabilita al llegar.
- El máximo es el stock disponible, es decir, el stock del producto menos lo que ya está en el carrito. Al llegar se deshabilita + y aparece "Alcanzaste el máximo disponible".
- Al confirmar llama a `onAdd(quantity)`. `ItemDetail` oculta entonces el `ItemCount` y muestra "Terminar compra" y "Seguir comprando".

## Estado global: CartContext

`CartProvider` envuelve la aplicación y guarda el carrito en un `useState`. Los componentes lo consumen con el hook `useCart()`.

| Valor | Qué hace |
| --- | --- |
| `cart` | Array de productos: `{ id, title, price, stock, category, quantity }` |
| `addItem(product, quantity)` | Agrega el producto; si ya estaba, suma la cantidad sin superar el stock |
| `removeItem(id)` | Quita un producto |
| `clearCart()` | Vacía el carrito |
| `isInCart(id)` | Indica si el producto está en el carrito |
| `getQuantity(id)` | Devuelve las unidades de ese producto en el carrito |
| `totalQuantity` | Total de unidades |
| `total` | Importe total |

Los totales no se guardan en otro estado: se calculan a partir de `cart` en cada render.

```js
const totalQuantity = cart.reduce((acc, item) => acc + item.quantity, 0)
const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0)
```

- **CartWidget** muestra `totalQuantity`, que cuenta unidades y no productos distintos. Con el carrito vacío no muestra el número.
- **Cart** muestra "Tu carrito está vacío" si no hay productos. Si hay, lista cada `CartItem` con precio, cantidad y subtotal, junto al resumen con unidades y total.

El carrito vive en memoria, por lo que se vacía al recargar la página.

## Firestore

### Colecciones

**`products`**: el id del documento es el id del producto.

| Campo | Tipo | Ejemplo |
| --- | --- | --- |
| `title` | string | `"Mate de Calabaza Curado"` |
| `description` | string | `"Calabaza natural forrada en cuero..."` |
| `price` | number | `15500` |
| `stock` | number | `8` |
| `category` | string | `"mates"` (`yerbas`, `mates`, `bombillas` o `termos`) |

**`orders`**: se crea un documento por compra, con id generado por Firestore.

| Campo | Tipo | Contenido |
| --- | --- | --- |
| `buyer` | map | `name`, `phone`, `email` |
| `items` | array de maps | `id`, `title`, `price`, `quantity` |
| `total` | number | Importe total |
| `date` | timestamp | `serverTimestamp()` |

### Consultas

| Función | Archivo | Operación |
| --- | --- | --- |
| `getProducts()` | `services/products.js` | `getDocs` con `orderBy('title')` |
| `getProducts(categoryId)` | `services/products.js` | `getDocs` con `where('category', '==', categoryId)` |
| `getProductById(itemId)` | `services/products.js` | `getDoc`; devuelve `null` si no existe |
| `createOrder({ buyer, items, total })` | `services/orders.js` | `runTransaction` |

### Creación de la orden

`createOrder` hace todo en una transacción:

1. Lee el stock actual de cada producto.
2. Si alguno no existe o no alcanza, lanza `OutOfStockError` y no se guarda nada.
3. Si alcanza, descuenta el stock y crea el documento en `orders`.
4. Devuelve el id de la orden, que `CheckoutForm` muestra en pantalla.

### Manejo de errores

| Situación | Qué ve el usuario |
| --- | --- |
| Falla la carga del catálogo | "No pudimos cargar los productos. Intentá de nuevo más tarde." |
| Falla la carga del detalle | "No pudimos cargar el producto. Intentá de nuevo más tarde." |
| Falta stock al confirmar | "No hay stock suficiente de: (productos). Ajustá tu carrito e intentá de nuevo." |
| Otro error al generar la orden | "Ocurrió un error al generar la orden. Intentá de nuevo." |

Si la orden falla, el carrito y los datos del formulario se conservan.

## Estados condicionales

| Estado | Componente | Qué se muestra |
| --- | --- | --- |
| Cargando catálogo | `ItemListContainer` | `Loader`: "Cargando productos..." |
| Cargando detalle | `ItemDetailContainer` | `Loader`: "Cargando producto..." |
| Generando la orden | `CheckoutForm` | `Loader`: "Generando tu orden..." |
| Categoría sin productos | `ItemListContainer` | "No hay productos en esta categoría." |
| Producto inexistente | `ItemDetailContainer` | "El producto que buscás no existe." |
| Sin stock | `Item` / `ItemDetail` | "Sin stock" / "Producto sin stock", sin `ItemCount` |
| Todo el stock ya está en el carrito | `ItemDetail` | Aviso y botón "Ir al carrito" |
| Carrito vacío | `Cart` | "Tu carrito está vacío" |
| Checkout sin productos | `CheckoutForm` | "No hay nada para comprar" |
| Compra confirmada | `CheckoutForm` | Agradecimiento e id de la orden |
| Ruta inexistente | `NotFound` | "Página no encontrada" |

## Validaciones del checkout

Se ejecutan al enviar. Si hay errores no se llama a Firestore y cada mensaje aparece debajo de su campo.

| Campo | Regla | Mensaje |
| --- | --- | --- |
| Nombre y apellido | Al menos 3 caracteres | "Ingresá tu nombre completo" |
| Teléfono | Al menos 8 caracteres: números, espacios, `+` o `-` | "Ingresá un teléfono válido" |
| Email | Formato `usuario@dominio.ext` | "Ingresá un email válido" |
| Confirmación de email | Igual al email | "Los emails no coinciden" |

## Capturas

**Catálogo**

![Catálogo completo](docs/capturas/01-catalogo.jpg)

**Filtro por categoría**

![Categoría Termos](docs/capturas/02-categoria.jpg)

**Detalle con ItemCount**

![Detalle de producto con selector de cantidad](docs/capturas/03-detalle-itemcount.jpg)

**ItemCount oculto después de agregar, con el CartWidget actualizado**

![Detalle después de agregar dos unidades](docs/capturas/04-itemcount-oculto.jpg)

**Producto sin stock**

![Producto sin stock](docs/capturas/05-sin-stock.jpg)

**Carrito**

![Carrito con subtotal y total](docs/capturas/06-carrito.jpg)

**Carrito vacío**

![Carrito vacío](docs/capturas/07-carrito-vacio.jpg)

**Validaciones del checkout**

![Errores de validación en el checkout](docs/capturas/08-checkout-validaciones.jpg)

**Compra confirmada con el id de la orden (compra de prueba)**

![Confirmación con id de orden](docs/capturas/09-orden-confirmada.jpg)

## Estructura de carpetas

```
src/
├── components/
│   ├── NavBar/              CartWidget/
│   ├── ItemListContainer/   ItemList/        Item/
│   ├── ItemDetailContainer/ ItemDetail/      ItemCount/
│   ├── Cart/                CartItem/        CheckoutForm/
│   └── Loader/              NotFound/
├── context/CartContext.jsx  → estado global del carrito
├── services/
│   ├── firebase.js          → inicialización de Firebase
│   ├── products.js          → consultas de productos
│   └── orders.js            → creación de órdenes (transacción con control de stock)
├── data/products.js         → catálogo inicial y categorías
├── utils/                   → helpers de formato
├── App.jsx
└── main.jsx
scripts/seed.js              → carga el catálogo en Firestore
```

## Instalación

```bash
git clone https://github.com/Pecas622/ProyectoFinal-Zorrilla.git
cd ProyectoFinal-Zorrilla
npm install
```

### Configurar Firebase

1. Crear un proyecto en la [consola de Firebase](https://console.firebase.google.com/) y agregar una app web.
2. Crear una base de datos **Cloud Firestore**.
3. Copiar `.env.example` como `.env` y completar con las credenciales de la app web:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

4. Cargar los productos en la colección `products` (requiere Node 20.6 o superior y que las reglas permitan escribir; en modo de prueba ya lo permiten):

```bash
npm run seed
```

5. (Opcional) Publicar las reglas de `firestore.rules` en la pestaña **Reglas** de Firestore.

### Levantar el proyecto

```bash
npm run dev
```

Otros scripts: `npm run build`, `npm run preview` y `npm run lint`.

## Deploy

El proyecto incluye `vercel.json` y `public/_redirects` para que las rutas funcionen al recargar en Vercel o Netlify. Hay que cargar las mismas variables de entorno en el panel del servicio.
