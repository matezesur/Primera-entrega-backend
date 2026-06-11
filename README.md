# Primera entrega Backend

Servidor realizado con Node.js y Express para gestionar productos y carritos de compra. La información se guarda en archivos JSON.

## Instalación

```bash
npm install
```

## Ejecutar el servidor

```bash
npm start
```

El servidor queda disponible en:

```text
http://localhost:8080
```

## Endpoints

### Productos

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/products` | Lista todos los productos |
| GET | `/api/products/:pid` | Busca un producto por id |
| POST | `/api/products` | Agrega un producto |
| PUT | `/api/products/:pid` | Actualiza un producto |
| DELETE | `/api/products/:pid` | Elimina un producto |

Ejemplo para crear un producto:

```json
{
  "title": "Remera básica",
  "description": "Remera de algodón",
  "code": "REM-001",
  "price": 18000,
  "status": true,
  "stock": 20,
  "category": "indumentaria",
  "thumbnails": ["/img/remera.jpg"]
}
```

### Carritos

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/api/carts` | Crea un carrito vacío |
| GET | `/api/carts/:cid` | Lista los productos de un carrito |
| POST | `/api/carts/:cid/product/:pid` | Agrega una unidad de un producto al carrito |

Cuando se agrega más de una vez el mismo producto, aumenta su cantidad.


