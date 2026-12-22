const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

// Menampilkan folder public
app.use(express.static(path.join(__dirname, "public")));

// Menyimpan pengguna online
const users = {};

io.on("connection", (socket) => {
  console.log("Pengguna terhubung:", socket.id);

  // Pengguna bergabung
  socket.on("join", (username) => {
    username = String(username).trim().slice(0, 25);

    if (!username) return;

    users[socket.id] = username;

    io.emit("online-users", Object.values(users));

    io.emit("system-message", {
      text: `${username} bergabung ke grup.`,
      time: new Date().toLocaleTimeString("id-ID"),
    });
  });

  // Menerima pesan
  socket.on("chat-message", (message) => {
    const username = users[socket.id];

    if (!username || typeof message !== "string") return;

    message = message.trim().slice(0, 1000);

    if (!message) return;

    // Command !time
    if (message === "!time") {
      socket.emit("chat-message", {
        username: "SERVER",
        message: new Date().toLocaleString("id-ID"),
        time: new Date().toLocaleTimeString("id-ID"),
      });
      return;
    }

    // Command !dir
    if (message === "!dir") {
      const files = fs.readdirSync(__dirname);

      socket.emit("chat-message", {
        username: "SERVER",
        message: files.join("\n"),
        time: new Date().toLocaleTimeString("id-ID"),
      });
      return;
    }

    // Command !tedang
    if (message === "!tedang" || message === "!tendang") {
      socket.emit("kicked", "Anda telah dikeluarkan dari grup chat.");
      socket.disconnect(true);
      return;
    }

    // Pesan biasa
    io.emit("chat-message", {
      username: username,
      message: message,
      time: new Date().toLocaleTimeString("id-ID"),
    });
  });

  // Pengguna keluar
  socket.on("disconnect", () => {
    const username = users[socket.id];

    if (username) {
      delete users[socket.id];

      io.emit("online-users", Object.values(users));

      io.emit("system-message", {
        text: `${username} baru saja logout.`,
        time: new Date().toLocaleTimeString("id-ID"),
      });

      console.log(username, "logout");
    }
  });
});

// Menjalankan server
server.listen(PORT, () => {
  console.log(`Server chat berjalan di http://localhost:${PORT}`);
});
