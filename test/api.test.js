import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test, before, after } from 'node:test';
import createApp from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  const tempFolder = await mkdtemp(path.join(tmpdir(), 'coderhouse-api-'));
  const productsPath = path.join(tempFolder, 'products.json');
  const cartsPath = path.join(tempFolder, 'carts.json');

  await writeFile(productsPath, '[]');
  await writeFile(cartsPath, '[]');

  const app = createApp({ productsPath, cartsPath });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => {
  server.close();
});

test('flujo completo de productos y carritos', async () => {
  const newProduct = {
    title: 'Remera básica',
    description: 'Remera de algodón',
    code: 'REM-001',
    price: 18000,
    status: true,
    stock: 20,
    category: 'indumentaria',
    thumbnails: ['/img/remera.jpg']
  };

  let response = await fetch(`${baseUrl}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newProduct)
  });
  assert.equal(response.status, 201);
  const createdProduct = await response.json();
  assert.equal(createdProduct.id, 1);

  response = await fetch(`${baseUrl}/api/products`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).length, 1);

  response = await fetch(`${baseUrl}/api/products/1`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).title, 'Remera básica');

  response = await fetch(`${baseUrl}/api/products/1`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ price: 19500, id: 50 })
  });
  assert.equal(response.status, 200);
  const updatedProduct = await response.json();
  assert.equal(updatedProduct.price, 19500);
  assert.equal(updatedProduct.id, 1);

  response = await fetch(`${baseUrl}/api/carts`, { method: 'POST' });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { id: 1, products: [] });

  response = await fetch(`${baseUrl}/api/carts/1/product/1`, { method: 'POST' });
  assert.equal(response.status, 200);
  let cart = await response.json();
  assert.deepEqual(cart.products, [{ product: 1, quantity: 1 }]);

  response = await fetch(`${baseUrl}/api/carts/1/product/1`, { method: 'POST' });
  assert.equal(response.status, 200);
  cart = await response.json();
  assert.deepEqual(cart.products, [{ product: 1, quantity: 2 }]);

  response = await fetch(`${baseUrl}/api/carts/1`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), [{ product: 1, quantity: 2 }]);

  response = await fetch(`${baseUrl}/api/products/1`, { method: 'DELETE' });
  assert.equal(response.status, 200);

  response = await fetch(`${baseUrl}/api/products/1`);
  assert.equal(response.status, 404);
});
