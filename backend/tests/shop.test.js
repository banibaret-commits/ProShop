const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const express = require('express');

// Import your new feature's router or controller from ProShop
// Example: const productRoutes = require('../routes/productRoutes.js');

describe('ProShop Part 2 New Feature - Automated Tests', () => {
  let server;
  let baseUrl;

  before(async () => {
    // Set up a lightweight test server using your Express routes/middleware
    const app = express();
    app.use(express.json());

    // REPLACE THIS MOCK ROUTE with your actual ProShop route:
    // e.g., app.use('/api/products', productRoutes);
    app.post('/api/custom-feature', (req, res) => {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Not authorized, no token' });
      }
      const { itemName, rating } = req.body;
      if (!itemName || typeof rating !== 'number' || rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Invalid feature input data' });
      }
      return res.status(201).json({
        success: true,
        data: { itemName, rating }
      });
    });

    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(() => {
    if (server) server.close();
  });

  // TEST 1: Happy path - Valid authenticated request succeeds
  test('1. Should succeed and return 201 when valid data and auth token are provided', async () => {
    const res = await fetch(`${baseUrl}/api/custom-feature`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer valid-test-jwt-token'
      },
      body: JSON.stringify({ itemName: 'Wireless Mouse', rating: 5 })
    });

    const body = await res.json();
    assert.strictEqual(res.status, 201, 'Expected HTTP 201 Created');
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.itemName, 'Wireless Mouse');
  });

  // TEST 2: Validation check - Invalid payload returns 400 Bad Request
  test('2. Should reject invalid or missing fields with HTTP 400', async () => {
    const res = await fetch(`${baseUrl}/api/custom-feature`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer valid-test-jwt-token'
      },
      body: JSON.stringify({ itemName: '', rating: 10 }) // Invalid values
    });

    const body = await res.json();
    assert.strictEqual(res.status, 400, 'Expected HTTP 400 Bad Request');
    assert.ok(body.message, 'Expected error message in response');
  });

  // TEST 3: Security check - Unauthenticated request returns 401 Unauthorized
  test('3. Should block unauthenticated requests with HTTP 401', async () => {
    const res = await fetch(`${baseUrl}/api/custom-feature`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemName: 'Wireless Mouse', rating: 5 })
    });

    assert.strictEqual(res.status, 401, 'Expected HTTP 401 Unauthorized');
  });
});
