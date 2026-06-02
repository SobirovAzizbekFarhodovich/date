const http = require("http");
const fs = require("fs");
const path = require("path");

const port = Number(process.env.PORT || 3000);
const botToken = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webm": "video/webm",
  ".mp4": "video/mp4"
};

function send(res, status, body, contentType = "text/plain; charset=utf-8") {
  res.writeHead(status, { "Content-Type": contentType });
  res.end(body);
}

function sendNoContent(res) {
  res.writeHead(204, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end();
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 10000) {
        req.destroy();
        reject(new Error("Body too large"));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

async function sendTelegram(data) {
  if (!botToken || !chatId) {
    throw new Error("TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are required");
  }

  const message = [
    "New date response 💌",
    "",
    `Day: ${data.date || "-"}`,
    `Time: ${data.time || "-"}`,
    `Food: ${data.food || "-"}`
  ].join("\n");

  console.log(message);


  const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: message
    })
  });

  if (!response.ok) {
    throw new Error(`Telegram request failed: ${response.status}`);
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const route = req.url.split("?")[0];

    if (route === "/send-telegram" && req.method === "OPTIONS") {
      sendNoContent(res);
      return;
    }

    if (route === "/send-telegram" && req.method === "POST") {
      const body = await readBody(req);
      const contentType = req.headers["content-type"] || "";
      const data = contentType.includes("application/json")
        ? JSON.parse(body || "{}")
        : Object.fromEntries(new URLSearchParams(body));
      await sendTelegram(data);
      send(res, 200, JSON.stringify({ ok: true }), "application/json; charset=utf-8");
      return;
    }

    if (req.method !== "GET") {
      send(res, 405, "Method not allowed");
      return;
    }

    const urlPath = req.url === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
    const filePath = path.join(__dirname, path.normalize(urlPath));

    if (!filePath.startsWith(__dirname)) {
      send(res, 403, "Forbidden");
      return;
    }

    fs.readFile(filePath, (error, content) => {
      if (error) {
        send(res, 404, "Not found");
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      send(res, 200, content, mimeTypes[ext] || "application/octet-stream");
    });
  } catch (error) {
    send(res, 500, JSON.stringify({ ok: false, error: error.message }), "application/json; charset=utf-8");
  }
});

server.listen(port, () => {
  console.log(`Open http://localhost:${port}`);
});
