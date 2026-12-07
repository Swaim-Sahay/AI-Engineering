import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  PRODUCTS,
  calculateBundleCost,
  checkProductStock,
  filterCatalogueProducts,
  parseRamGB,
  searchProductByName,
} from '../src/data/catalogueData.js';
import { createShoppingTools } from '../src/tools/shoppingTools.js';
import { validateShoppingRequest } from '../src/validators/shoppingValidator.js';
import { createShoppingService } from '../src/services/shoppingService.js';
import { createApp } from '../src/app.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

test('catalogue business rules handle inclusive maxPrice, RAM parsing, accessories, and stock', () => {
  assert.equal(parseRamGB('16GB'), 16);
  assert.equal(parseRamGB(undefined), null);

  const macbook = searchProductByName(PRODUCTS, 'MacBook Air');
  assert.equal(macbook.found, true);
  assert.equal(macbook.matches[0].price, 90000);

  const under60k = filterCatalogueProducts(PRODUCTS, { category: 'laptop', maxPrice: 60000 });
  assert.equal(under60k.count, 3);

  const under60k16gb = filterCatalogueProducts(PRODUCTS, {
    category: 'laptop',
    maxPrice: 60000,
    minRamGB: 16,
  });
  assert.equal(under60k16gb.count, 2);
  const vivobook = under60k16gb.matches.find((p) => p.name === 'ASUS Vivobook');
  const inspiron = under60k16gb.matches.find((p) => p.name === 'Dell Inspiron');
  assert.equal(vivobook.inStock, true);
  assert.equal(inspiron.inStock, false);

  // Accessories have no RAM field so minRamGB filters them out safely.
  const accWithRam = filterCatalogueProducts(PRODUCTS, { category: 'accessories', minRamGB: 8 });
  assert.equal(accWithRam.count, 0);

  const stock = checkProductStock(PRODUCTS, 'Dell Inspiron');
  assert.equal(stock.found, true);
  assert.equal(stock.items[0].inStock, false);

  const bundle = calculateBundleCost(
    PRODUCTS,
    [
      { productName: 'ASUS Vivobook', quantity: 1 },
      { productName: 'Logitech Mouse', quantity: 1 },
      { productName: 'Mechanical Keyboard', quantity: 1 },
    ],
    60000
  );
  assert.equal(bundle.valid, true);
  assert.equal(bundle.totalCost, 60000);
  assert.equal(bundle.withinBudget, true);
});

test('custom shopping tools validate Zod schemas and log invocations', async () => {
  const logs = [];
  const tools = createShoppingTools({
    products: PRODUCTS,
    logger: { log: (m) => logs.push(m) },
  });
  const [searchTool, filterTool, stockTool, bundleTool] = tools;

  assert.equal(JSON.parse(await searchTool.invoke({ productName: 'MacBook Air' })).found, true);
  assert.equal(
    JSON.parse(await filterTool.invoke({ category: 'laptop', maxPrice: 60000, minRamGB: 16 })).count,
    2
  );
  assert.equal(JSON.parse(await stockTool.invoke({ productName: 'Dell Inspiron' })).items[0].inStock, false);
  assert.equal(
    JSON.parse(
      await bundleTool.invoke({
        items: [{ productName: 'Lenovo IdeaPad', quantity: 1 }, { productName: 'Logitech Mouse', quantity: 1 }],
        budget: 50000,
      })
    ).totalCost,
    46500
  );
  assert.equal(logs.length, 4);

  await assert.rejects(() => filterTool.invoke({ category: 'laptop', maxPrice: -100 }));
  await assert.rejects(() => bundleTool.invoke({ items: [] }));
});

test('POST /shopping/chat validates input before agent call and returns 200/400/502', async () => {
  assert.equal(validateShoppingRequest({ prompt: '  ' }).valid, false);

  let calls = 0;
  const app = createApp({
    async answerShoppingPrompt() {
      calls += 1;
      return 'The ASUS Vivobook costs INR 55,000, has 16GB RAM, and is in stock.';
    },
  });

  const { server, baseUrl } = await startTestServer(app);
  try {
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    assert.ok((await htmlRes.text()).includes('AI Shopping Advisor'));

    const ok = await fetch(`${baseUrl}/shopping/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Recommend an available 16GB laptop within INR 60,000' }),
    });
    assert.equal(ok.status, 200);
    assert.deepEqual(Object.keys(await ok.json()), ['response']);
    assert.equal(calls, 1);

    const bad = await fetch(`${baseUrl}/shopping/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: '' }),
    });
    assert.equal(bad.status, 400);
    assert.equal(calls, 1);
  } finally {
    server.close();
  }

  const failingService = createShoppingService({
    agentOverride: {
      async invoke() {
        throw new Error('upstream failure');
      },
    },
  });
  const failing = await startTestServer(createApp({ answerShoppingPrompt: failingService }));
  try {
    const res = await fetch(`${failing.baseUrl}/shopping/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Price of MacBook Air?' }),
    });
    assert.equal(res.status, 502);
  } finally {
    failing.server.close();
  }
});
