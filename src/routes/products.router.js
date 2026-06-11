import { Router } from 'express';

const requiredFields = [
  'title',
  'description',
  'code',
  'price',
  'stock',
  'category'
];

function createProductsRouter(productManager) {
  const router = Router();

  router.get('/', async (req, res) => {
    const products = await productManager.getProducts();
    res.json(products);
  });

  router.get('/:pid', async (req, res) => {
    const product = await productManager.getProductById(req.params.pid);

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(product);
  });

  router.post('/', async (req, res) => {
    const missingFields = requiredFields.filter((field) => req.body[field] === undefined);

    if (missingFields.length > 0) {
      return res.status(400).json({
        error: `Faltan campos obligatorios: ${missingFields.join(', ')}`
      });
    }

    if (req.body.thumbnails !== undefined && !Array.isArray(req.body.thumbnails)) {
      return res.status(400).json({ error: 'thumbnails debe ser un array' });
    }

    const product = await productManager.addProduct(req.body);
    res.status(201).json(product);
  });

  router.put('/:pid', async (req, res) => {
    const product = await productManager.updateProduct(req.params.pid, req.body);

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(product);
  });

  router.delete('/:pid', async (req, res) => {
    const wasDeleted = await productManager.deleteProduct(req.params.pid);

    if (!wasDeleted) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json({ message: 'Producto eliminado correctamente' });
  });

  return router;
}

export default createProductsRouter;
