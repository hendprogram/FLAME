// server.js
const express = require("express");
const bodyParser = require("body-parser");
const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static("public")); // biar bisa akses HTML, CSS, JS dari folder public

// ===== PENYIMPANAN DATA FLAME =====
let flameData = { raw: 0, status: 1 };

// ======= POST DATA DARI ESP32 =======
app.post("/flame", (req, res) => {
  flameData = req.body;
  console.log("🔥 Flame Data Diterima:", flameData);
  res.sendStatus(200);
});

// ======= GET DATA UNTUK DASHBOARD =======
app.get("/flame", (req, res) => {
  res.json(flameData);
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`🔥 Server berjalan di http://localhost:${PORT}`);
});
