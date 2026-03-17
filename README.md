# Simple CRUD Service

Minimal Node.js HTTP API for managing in-memory items, with an additional budget endpoint.

## Intent and architecture

- Uses Node's built-in `http` module (no external framework).
- Stores items in process memory (`items` array in `server.js`).
- Exposes JSON-only endpoints for CRUD operations on items.
- Includes a fixed budget endpoint for clients that need a budget value.

Because storage is in memory, all item data is lost when the process restarts.

## Local setup

### Prerequisites

- Node.js installed

### Run

```bash
npm start
```

Server listens on:

- `http://localhost:3000` by default
- `http://localhost:$PORT` when `PORT` environment variable is set

## API reference

All responses are JSON with `Content-Type: application/json`.

### `GET /`

Returns a service summary and route list for the core CRUD endpoints.

Example response:

```json
{
  "message": "Simple CRUD service",
  "routes": [
    "GET /items",
    "GET /items/:id",
    "POST /items",
    "PUT /items/:id",
    "DELETE /items/:id"
  ]
}
```

### `GET /items`

Returns all items.

Example response:

```json
[
  { "id": 1, "name": "Milk" },
  { "id": 2, "name": "Bread" }
]
```

### `GET /items/:id`

Returns a single item by numeric ID.

- `404` when item does not exist.

### `POST /items`

Creates a new item.

Request body:

```json
{ "name": "Milk" }
```

Rules:

- `name` must be a non-empty string after trimming.

Responses:

- `201` with created item on success.
- `400` if `name` is missing/empty.
- `400` if body is invalid JSON.

### `PUT /items/:id`

Updates an existing item name.

Request body:

```json
{ "name": "Updated name" }
```

Responses:

- `200` with updated item on success.
- `404` when item does not exist.
- `400` if `name` is missing/empty.
- `400` if body is invalid JSON.

### `DELETE /items/:id`

Deletes an item by ID.

Responses:

- `200` with `{ "message": "Item deleted" }` on success.
- `404` when item does not exist.

### `GET /budget`

Returns the current budget payload.

Example response:

```json
{ "budget": 1000 }
```

## Usage examples

Create an item:

```bash
curl -X POST http://localhost:3000/items \
  -H "Content-Type: application/json" \
  -d '{"name":"Milk"}'
```

Get budget:

```bash
curl http://localhost:3000/budget
```

Update item `1`:

```bash
curl -X PUT http://localhost:3000/items/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Oat Milk"}'
```

Delete item `1`:

```bash
curl -X DELETE http://localhost:3000/items/1
```

## Troubleshooting and pitfalls

- `{"error":"Invalid JSON body"}` means request JSON is malformed.
- `{"error":"Field 'name' is required"}` means `name` is missing or empty.
- `{"error":"Route not found"}` means method/path is unsupported.
- Root route (`GET /`) currently lists CRUD routes only; budget is available at `GET /budget`.
