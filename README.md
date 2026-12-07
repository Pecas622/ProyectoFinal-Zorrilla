# 🧉 Matera — E-commerce en React

Proyecto final del curso de React de Coderhouse. Es una Single Page Application de una tienda de productos para el mate (yerbas, mates, bombillas y termos) con catálogo, detalle de producto, carrito y checkout. Los productos y las órdenes de compra se guardan en **Firebase Firestore**.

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

## Modelo de datos

**products**

```json
{
  "title": "Mate de Calabaza Curado",
  "description": "...",
  "price": 15500,
  "stock": 8,
  "category": "mates"
}
```

**orders**

```json
{
  "buyer": { "name": "...", "phone": "...", "email": "..." },
  "items": [{ "id": "mate-calabaza", "title": "...", "price": 15500, "quantity": 1 }],
  "total": 15500,
  "date": "<serverTimestamp>"
}
```

## Deploy

El proyecto incluye `vercel.json` y `public/_redirects` para que las rutas funcionen al recargar en Vercel o Netlify. Hay que cargar las mismas variables de entorno en el panel del servicio.
