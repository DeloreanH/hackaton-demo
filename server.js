const http = require("http");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;
const items = [];
let nextId = 1;

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { "Content-Type": "application/json" });
  response.end(JSON.stringify(payload));
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;
    });

    request.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(new Error("Invalid JSON body"));
      }
    });

    request.on("error", reject);
  });
}

function getItemId(pathname) {
  const match = pathname.match(/^\/items\/(\d+)$/);
  return match ? Number(match[1]) : null;
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const { pathname } = url;
  const { method } = request;

  if (method === "GET" && pathname === "/") {
    sendJson(response, 200, {
      message: "Simple CRUD service",
      routes: [
        "GET /items",
        "GET /items/:id",
        "POST /items",
        "PUT /items/:id",
        "DELETE /items/:id",
        "GET /budget"
      ]
    });
    return;
  }

  if (method === "GET" && pathname === "/items") {
    sendJson(response, 200, items);
    return;
  }

  if (method === "GET" && pathname === "/budget") {
    sendJson(response, 200, { budget: 1000 });
    return;
  }

  if (method === "POST" && pathname === "/items") {
    try {
      const body = await readJsonBody(request);

      if (typeof body.name !== "string" || !body.name.trim()) {
        sendJson(response, 400, { error: "Field 'name' is required" });
        return;
      }

      const item = {
        id: nextId++,
        name: body.name.trim()
      };

      items.push(item);
      sendJson(response, 201, item);
    } catch (error) {
      sendJson(response, 400, { error: error.message });
    }
    return;
  }

  const itemId = getItemId(pathname);
  const item = items.find((entry) => entry.id === itemId);

  if (itemId !== null && method === "GET") {
    if (!item) {
      sendJson(response, 404, { error: "Item not found" });
      return;
    }

    sendJson(response, 200, item);
    return;
  }

  if (itemId !== null && method === "PUT") {
    if (!item) {
      sendJson(response, 404, { error: "Item not found" });
      return;
    }

    try {
      const body = await readJsonBody(request);

      if (typeof body.name !== "string" || !body.name.trim()) {
        sendJson(response, 400, { error: "Field 'name' is required" });
        return;
      }

      item.name = body.name.trim();
      sendJson(response, 200, item);
    } catch (error) {
      sendJson(response, 400, { error: error.message });
    }
    return;
  }

  if (itemId !== null && method === "DELETE") {
    if (!item) {
      sendJson(response, 404, { error: "Item not found" });
      return;
    }

    const itemIndex = items.findIndex((entry) => entry.id === itemId);
    items.splice(itemIndex, 1);
    sendJson(response, 200, { message: "Item deleted" });
    return;
  }

  sendJson(response, 404, { error: "Route not found" });
});

server.listen(PORT, () => {
  console.log(`CRUD service running on http://localhost:${PORT}`);
});
