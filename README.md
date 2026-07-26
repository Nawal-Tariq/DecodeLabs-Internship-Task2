# Task Tracker API

**DecodeLabs Full Stack Internship — Project 2: Backend API Development**
**By Nawal Tariq**

A RESTful backend API for managing tasks, built with Node.js and Express. No database yet — this project focuses purely on API design, request handling, and validation, as specified in the brief.

## Stack

- Node.js + Express
- In-memory data store (array-based, resets on server restart)
- Zero external dependencies beyond Express

## Getting started

```bash
npm install
npm start
```

Server runs at `http://localhost:3000`.

For auto-restart on file changes during development:
```bash
npm run dev
```

Run the automated test suite:
```bash
npm test
```

## API Reference

All responses are JSON. All request bodies must be JSON with `Content-Type: application/json`.

### Health check

```
GET /api/health
```
Returns server status. Useful for confirming the API is running.

**Example**
```bash
curl http://localhost:3000/api/health
```
```json
{ "status": "ok", "uptime": 42.1 }
```

---

### List tasks

```
GET /api/tasks
GET /api/tasks?completed=true
```

**Example**
```bash
curl http://localhost:3000/api/tasks
```
```json
{
  "count": 2,
  "tasks": [
    { "id": 1, "title": "Set up project repository", "completed": true, "priority": "medium", "createdAt": "2026-01-10T00:00:00.000Z" }
  ]
}
```

| Status | Meaning |
|--------|---------|
| 200 | Tasks returned (list may be empty) |

---

### Get a single task

```
GET /api/tasks/:id
```

**Example**
```bash
curl http://localhost:3000/api/tasks/1
```

| Status | Meaning |
|--------|---------|
| 200 | Task found and returned |
| 400 | `:id` is not a positive integer |
| 404 | No task with that id exists |

---

### Create a task

```
POST /api/tasks
```

**Body**
```json
{ "title": "Write unit tests", "priority": "high" }
```
- `title` — required, non-empty string, max 140 characters
- `priority` — optional, one of `low` / `medium` / `high` (defaults to `medium`)

**Example**
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Write unit tests", "priority": "high"}'
```

| Status | Meaning |
|--------|---------|
| 201 | Task created — response includes the new task and a `Location` header |
| 400 | Validation failed (missing/invalid `title` or `priority`) — response includes a `details` array explaining exactly what's wrong |

---

### Update a task

```
PUT /api/tasks/:id
```

**Body** (all fields optional, but at least one required)
```json
{ "completed": true }
```

**Example**
```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

| Status | Meaning |
|--------|---------|
| 200 | Task updated, returns the full updated task |
| 400 | Empty body or invalid field types |
| 404 | No task with that id exists |

---

### Delete a task

```
DELETE /api/tasks/:id
```

**Example**
```bash
curl -X DELETE http://localhost:3000/api/tasks/1
```

| Status | Meaning |
|--------|---------|
| 204 | Deleted successfully, no response body |
| 400 | `:id` is not a positive integer |
| 404 | No task with that id exists |

---

## Design decisions (why it's built this way)

- **Nouns, not verbs, in URLs** — `/api/tasks`, never `/api/getTasks`. The HTTP method (`GET`/`POST`/`PUT`/`DELETE`) carries the action.
- **Validation happens before the controller ever runs.** Middleware checks both *syntax* (is `title` a string?) and *semantics* (is `priority` one of the allowed values?) — the API never trusts client input.
- **Status codes are specific, not just 200/500 for everything** — `201` for creation, `204` for deletion, `400` for bad input, `404` for missing resources, so a client never has to guess what happened.
- **Errors return structured JSON** (`{ "error": ..., "details": [...] }`), not stack traces or HTML.
- **Malformed JSON bodies are caught explicitly** and turned into a clean `400` rather than crashing the server.
- **In-memory storage is intentional** for this stage — the controller layer talks only to `data/tasks.js`, so swapping in a real database in a later project won't require touching route or validation logic.

## Project structure

```
project2/
├── server.js              # entry point — starts the HTTP server
├── app.js                 # Express app: middleware, routes, error handling
├── routes/
│   └── tasks.js            # URL → controller mapping
├── controllers/
│   └── tasksController.js  # request/response logic
├── middleware/
│   ├── validateTask.js     # input validation (the "gatekeeper")
│   └── errorHandler.js     # 404 + 500 handling
├── data/
│   └── tasks.js             # in-memory data store
└── test/
    └── tasks.test.js        # automated tests (node --test)
```
