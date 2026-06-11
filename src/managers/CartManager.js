import { promises as fs } from 'node:fs';

class CartManager {
  constructor(path) {
    this.path = path;
  }

  async createCart() {
    const carts = await this.#readFile();
    const cart = {
      id: this.#getNextId(carts),
      products: []
    };

    carts.push(cart);
    await this.#writeFile(carts);
    return cart;
  }

  async getCartById(id) {
    const carts = await this.#readFile();
    return carts.find((cart) => cart.id === Number(id));
  }

  async addProductToCart(cartId, productId) {
    const carts = await this.#readFile();
    const cartIndex = carts.findIndex((cart) => cart.id === Number(cartId));

    if (cartIndex === -1) {
      return null;
    }

    const productIndex = carts[cartIndex].products.findIndex(
      (item) => item.product === Number(productId)
    );

    if (productIndex === -1) {
      carts[cartIndex].products.push({
        product: Number(productId),
        quantity: 1
      });
    } else {
      carts[cartIndex].products[productIndex].quantity += 1;
    }

    await this.#writeFile(carts);
    return carts[cartIndex];
  }

  async #readFile() {
    try {
      const content = await fs.readFile(this.path, 'utf-8');
      return content.trim() ? JSON.parse(content) : [];
    } catch (error) {
      if (error.code === 'ENOENT') {
        await this.#writeFile([]);
        return [];
      }

      throw error;
    }
  }

  async #writeFile(carts) {
    await fs.writeFile(this.path, JSON.stringify(carts, null, 2));
  }

  #getNextId(carts) {
    if (carts.length === 0) {
      return 1;
    }

    return Math.max(...carts.map((cart) => cart.id)) + 1;
  }
}

export default CartManager;
