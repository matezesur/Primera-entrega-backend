import { Router } from 'express';

function createCartsRouter(cartManager, productManager) {
  const router = Router();

  router.post('/', async (req, res) => {
    const cart = await cartManager.createCart();
    res.status(201).json(cart);
  });

  router.get('/:cid', async (req, res) => {
    const cart = await cartManager.getCartById(req.params.cid);

    if (!cart) {
      return res.status(404).json({ error: 'Carrito no encontrado' });
    }

    res.json(cart.products);
  });

  router.post('/:cid/product/:pid', async (req, res) => {
    const product = await productManager.getProductById(req.params.pid);

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const cart = await cartManager.addProductToCart(req.params.cid, req.params.pid);

    if (!cart) {
      return res.status(404).json({ error: 'Carrito no encontrado' });
    }

    res.json(cart);
  });

  return router;
}

export default createCartsRouter;
