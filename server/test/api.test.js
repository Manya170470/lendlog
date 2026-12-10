import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../src/app.js';
import { Item } from '../src/models/Item.js';

let db;
before(async () => {
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
  await Item.init(); // build the unique index before testing it
});
after(async () => {
  await mongoose.disconnect();
  await db?.stop();
});

const api = () => request(app);
const dueDate = '2099-01-01';

test('validates input and rejects duplicate tags', async () => {
  await api().post('/api/items').send({}).expect(400);
  await api().post('/api/items').send({ name: 'Dell laptop', tag: 'lt-1' }).expect(201);
  await api().post('/api/items').send({ name: 'Other', tag: 'LT-1' }).expect(409);
  await api().post('/api/items/bad-id/return').expect(400);
});

test('rejects asset tags containing spaces', async () => {
  const { body } = await api()
    .post('/api/items')
    .send({ name: 'Laptop', tag: 'LT- 017' })
    .expect(400);

  assert.equal(body.error, 'Asset tag must not contain spaces');
});

test('checkout, return and delete workflow', async () => {
  const { body } = await api().post('/api/items').send({ name: 'Charger', tag: 'CH-1' });
  const url = `/api/items/${body._id}`;

  await api().post(`${url}/checkout`).send({ borrower: 'Asha', dueDate: '2000-01-01' }).expect(400);
  await api().post(`${url}/checkout`).send({ dueDate }).expect(400);
  await api().post(`${url}/checkout`).send({ borrower: 'Asha', dueDate }).expect(200);
  await api().post(`${url}/checkout`).send({ borrower: 'Ravi', dueDate }).expect(409);
  await api().delete(url).expect(409);

  const returned = await api().post(`${url}/return`).expect(200);
  assert.equal(returned.body.currentLoan, null);
  assert.equal(returned.body.history.length, 1);
  await api().delete(url).expect(204);
});

test('searches items by name, tag and borrower', async () => {
  const { body: item } = await api()
    .post('/api/items')
    .send({ name: 'Search Camera', tag: 'SRC-1' })
    .expect(201);

  await api()
    .post(`/api/items/${item._id}/checkout`)
    .send({ borrower: 'Taylor Search', dueDate })
    .expect(200);

  for (const q of ['camera', 'SRC-1', 'taylor']) {
    const { body } = await api().get('/api/items').query({ q }).expect(200);
    assert.equal(body.some((found) => found._id === item._id), true);
  }
});

test('filters overdue items', async () => {
  const overdue = await Item.create({
    name: 'Overdue item',
    tag: 'OVER-1',
    currentLoan: { borrower: 'Jordan', dueDate: new Date('2000-01-01') },
  });
  const future = await Item.create({
    name: 'Future item',
    tag: 'FUT-1',
    currentLoan: { borrower: 'Morgan', dueDate: new Date(dueDate) },
  });

  const { body } = await api().get('/api/items').query({ status: 'overdue' }).expect(200);
  assert.equal(body.some((item) => item._id === overdue.id), true);
  assert.equal(body.some((item) => item._id === future.id), false);
});
