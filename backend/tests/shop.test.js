import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import express from 'express';

import primeMembershipRoutes from '../routes/primeMembershipRoutes.js';
import {
  createPrimeMembership,
  updateMyPrimeMembership,
  updatePrimeMembership,
} from '../controllers/primeMembershipController.js';
import PrimeMembership from '../models/primeMembershipModel.js';
import { errorHandler } from '../middleware/errorMiddleware.js';

describe('Prime Membership Feature - Automated Test Suite', () => {
  let server;
  let baseUrl;

  // Store original Mongoose model methods so we can stub them cleanly without a DB
  const origFindOne = PrimeMembership.findOne;
  const origCreate = PrimeMembership.create;
  const origFindById = PrimeMembership.findById;

  before(async () => {
    const app = express();
    app.use(express.json());

    // Mount the real Prime Membership routes (includes real protect/admin middleware)
    app.use('/api/prime', primeMembershipRoutes);

    // Mount lightweight test wrappers that inject a mock authenticated req.user
    // so the real controller logic executes end-to-end without a live MongoDB server
    const mockAuthUser = (req, _res, next) => {
      req.user = { _id: '507f1f77bcf86cd799439011', name: 'Test User', isAdmin: false };
      next();
    };
    const mockAdminUser = (req, _res, next) => {
      req.user = { _id: '507f1f77bcf86cd799439099', name: 'Admin User', isAdmin: true };
      next();
    };

    app.post('/test/prime', mockAuthUser, createPrimeMembership);
    app.put('/test/prime/me', mockAuthUser, updateMyPrimeMembership);
    app.put('/test/prime/:id', mockAdminUser, updatePrimeMembership);

    app.use(errorHandler);

    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  beforeEach(() => {
    PrimeMembership.findOne = origFindOne;
    PrimeMembership.create = origCreate;
    PrimeMembership.findById = origFindById;
  });

  after(() => {
    PrimeMembership.findOne = origFindOne;
    PrimeMembership.create = origCreate;
    PrimeMembership.findById = origFindById;
    if (server) server.close();
  });

  // TEST 1: Customer creates a new Prime membership request
  test('1. createPrimeMembership - creates a pending request and returns 201', async () => {
    PrimeMembership.findOne = async () => null;
    PrimeMembership.create = async (payload) => ({
      _id: 'prime123',
      ...payload,
      status: 'pending',
    });

    const res = await fetch(`${baseUrl}/test/prime`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestMessage: 'Please approve my Prime account' }),
    });

    const data = await res.json();
    assert.strictEqual(res.status, 201);
    assert.strictEqual(data.status, 'pending');
    assert.strictEqual(data.requestMessage, 'Please approve my Prime account');
  });

  // TEST 2: Duplicate Prime membership request is rejected with 400
  test('2. createPrimeMembership - rejects duplicate membership request with 400', async () => {
    PrimeMembership.findOne = async () => ({
      _id: 'prime123',
      user: '507f1f77bcf86cd799439011',
      status: 'pending',
    });

    const res = await fetch(`${baseUrl}/test/prime`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestMessage: 'Duplicate request' }),
    });

    const data = await res.json();
    assert.strictEqual(res.status, 400);
    assert.match(data.message, /already have a Prime membership record/i);
  });

  // TEST 3: Customer cannot edit a membership that is no longer pending
  test('3. updateMyPrimeMembership - rejects updating an active (non-pending) membership with 400', async () => {
    PrimeMembership.findOne = async () => ({
      _id: 'prime123',
      user: '507f1f77bcf86cd799439011',
      status: 'active',
      requestMessage: 'Original message',
    });

    const res = await fetch(`${baseUrl}/test/prime/me`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestMessage: 'Trying to edit active membership' }),
    });

    const data = await res.json();
    assert.strictEqual(res.status, 400);
    assert.match(data.message, /Only pending requests can be updated/i);
  });

  // TEST 4: Real route protection blocks unauthenticated requests to /api/prime/me
  test('4. GET /api/prime/me - blocks unauthenticated user with 401', async () => {
    const res = await fetch(`${baseUrl}/api/prime/me`);
    assert.strictEqual(res.status, 401);
  });
});
