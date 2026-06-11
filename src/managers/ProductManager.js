import { promises as fs } from 'node:fs';

class ProductManager {
  constructor(path) {
    this.path = path;
  }

  async getProducts() {
    return this.#readFile();
  }

  async getProductById(id) {
    const products = await this.#readFile();
    return products.find((product) => product.id === Number(id));
  }

  async addProduct(productData) {
    const products = await this.#readFile();
    const product = {
      id: this.#getNextId(products),
      title: productData.title,
      description: productData.description,
      code: productData.code,
      price: productData.price,
      status: productData.status ?? true,
      stock: productData.stock,
      category: productData.category,
      thumbnails: productData.thumbnails ?? []
    };

    products.push(product);
    await this.#writeFile(products);
    return product;
  }

  async updateProduct(id, fieldsToUpdate) {
    const products = await this.#readFile();
    const productIndex = products.findIndex((product) => product.id === Number(id));

    if (productIndex === -1) {
      return null;
    }

    const { id: ignoredId, ...allowedFields } = fieldsToUpdate;
    products[productIndex] = {
      ...products[productIndex],
      ...allowedFields,
      id: products[productIndex].id
    };

    await this.#writeFile(products);
    return products[productIndex];
  }

  async deleteProduct(id) {
    const products = await this.#readFile();
    const productIndex = products.findIndex((product) => product.id === Number(id));

    if (productIndex === -1) {
      return false;
    }

    products.splice(productIndex, 1);
    await this.#writeFile(products);
    return true;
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

  async #writeFile(products) {
    await fs.writeFile(this.path, JSON.stringify(products, null, 2));
  }

  #getNextId(products) {
    if (products.length === 0) {
      return 1;
    }

    return Math.max(...products.map((product) => product.id)) + 1;
  }
}

export default ProductManager;
