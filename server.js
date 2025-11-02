const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));
app.use(express.json());

const DATA_FILE = path.join(__dirname, "data", "logs.json");
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]");

let settings = {
  rau: { min: 40, max: 70 },
  hoa: { min: 30, max: 60 },
  cafe: { min: 45, max: 65 },
  lua: { min: 50, max: 80 }
};

// API nhận dữ liệu từ cảm biến
app.post("/api/sensor", (req, res) => {
  const { moisture, crop } = req.body;
  const now = new Date().toLocaleTimeString();
  const range = settings[crop || "rau"];

  const state =
    moisture < range.min
      ? "DRY"
      : moisture > range.max
      ? "WET"
      : "OPTIMAL";

  const log = { time: now, moisture, crop, state };
  const logs = JSON.parse(fs.readFileSync(DATA_FILE));
  logs.push(log);
  fs.writeFileSync(DATA_FILE, JSON.stringify(logs.slice(-50), null, 2));

  io.emit("SensorUpdate", { moisture, state });
  res.json({ success: true });
});

// API lịch sử
app.get("/api/history", (req, res) => {
  const logs = JSON.parse(fs.readFileSync(DATA_FILE));
  res.json(logs);
});

// API lưu cài đặt
app.post("/api/settings", (req, res) => {
  const { crop, min, max } = req.body;
  settings[crop] = { min, max };
  res.json({ success: true });
});

io.on("connection", (socket) => {
  console.log("Client connected");
});

server.listen(3000, () => console.log("🚀 SmartFarm running at http://localhost:3000"));
