const http = require("http");

const users = {};
const posts = [];

http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");

  if (req.method === "GET" && req.url === "/") {
    res.end(JSON.stringify({ ok: true, message: "Backend running" }));
    return;
  }

  let body = "";
  req.on("data", chunk => body += chunk);
  req.on("end", () => {
    try { body = JSON.parse(body || "{}"); } catch { body = {}; }

    if (req.method === "POST" && req.url === "/profile") {
      if (!body.userId || !body.username) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "missing fields" }));
        return;
      }
      users[body.userId] = body;
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.method === "POST" && req.url === "/post") {
      if (!users[body.userId] || !body.text) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "invalid" }));
        return;
      }
      posts.unshift({
        id: Date.now(),
        author: body.userId,
        text: body.text
      });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.method === "GET" && req.url === "/feed") {
      res.end(JSON.stringify(posts));
      return;
    }

    res.statusCode = 404;
    res.end(JSON.stringify({ error: "not found" }));
  });
}).listen(process.env.PORT || 3000);
