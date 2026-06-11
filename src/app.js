import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ProductManager from './managers/ProductManager.js';
import CartManager from './managers/CartManager.js';
import createProductsRouter from './routes/products.router.js';
import createCartsRouter from './routes/carts.router.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createApp(options = {}) {
  const productsPath = options.productsPath ?? path.join(__dirname, 'data', 'products.json');
  const cartsPath = options.cartsPath ?? path.join(__dirname, 'data', 'carts.json');

  const productManager = new ProductManager(productsPath);
  const cartManager = new CartManager(cartsPath);
  const app = express();

  app.use(express.json());
  app.use('/api/products', createProductsRouter(productManager));
  app.use('/api/carts', createCartsRouter(cartManager, productManager));

  app.get('/', (req, res) => {
    res.json({ message: 'Servidor funcionando' });
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}

export default createApp;
