const test = require('node:test');
const assert = require('node:assert');
const app = require('../app');

let server;
let baseUrl;

test.before(() => {
  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://localhost:${port}`;
});

test.after(() => server.close());

test('GET /api/health returns ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.status, 'ok');
});

test('GET /api/tasks returns seeded tasks', async () => {
  const res = await fetch(`${baseUrl}/api/tasks`);
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.ok(body.count >= 2);
});

test('POST /api/tasks with valid body creates a task -> 201', async () => {
  const res = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Write tests', priority: 'high' }),
  });
  const body = await res.json();
  assert.strictEqual(res.status, 201);
  assert.strictEqual(body.title, 'Write tests');
  assert.strictEqual(body.completed, false);
});

test('POST /api/tasks with missing title -> 400', async () => {
  const res = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ priority: 'low' }),
  });
  const body = await res.json();
  assert.strictEqual(res.status, 400);
  assert.ok(body.details.some(d => d.includes('title')));
});

test('POST /api/tasks with invalid priority -> 400', async () => {
  const res = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Bad priority', priority: 'urgent' }),
  });
  assert.strictEqual(res.status, 400);
});

test('GET /api/tasks/:id for non-existent id -> 404', async () => {
  const res = await fetch(`${baseUrl}/api/tasks/9999`);
  assert.strictEqual(res.status, 404);
});

test('GET /api/tasks/:id with non-numeric id -> 400', async () => {
  const res = await fetch(`${baseUrl}/api/tasks/abc`);
  assert.strictEqual(res.status, 400);
});

test('PUT /api/tasks/:id updates completed status', async () => {
  const res = await fetch(`${baseUrl}/api/tasks/1`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed: true }),
  });
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.completed, true);
});

test('DELETE /api/tasks/:id removes a task -> 204', async () => {
  const createRes = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Temp task' }),
  });
  const created = await createRes.json();

  const delRes = await fetch(`${baseUrl}/api/tasks/${created.id}`, { method: 'DELETE' });
  assert.strictEqual(delRes.status, 204);

  const getRes = await fetch(`${baseUrl}/api/tasks/${created.id}`);
  assert.strictEqual(getRes.status, 404);
});

test('Unknown route -> 404 JSON', async () => {
  const res = await fetch(`${baseUrl}/api/nonexistent`);
  const body = await res.json();
  assert.strictEqual(res.status, 404);
  assert.ok(body.error.includes('not found'));
});
