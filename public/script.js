const socket = io();

const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const messages = document.getElementById("messages");
const onlineUsers = document.getElementById("online-users");
const onlineCount = document.getElementById("online-count");

let username = "";

while (!username) {
  username = prompt("Masukkan nama Anda:");
  username = (username || "").trim();
}

socket.emit("join", username);

// Mengirim pesan
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const message = input.value.trim();

  if (message) {
    socket.emit("chat-message", message);
    input.value = "";
  }
});

// Menampilkan pesan
socket.on("chat-message", (data) => {
  const div = document.createElement("div");

  div.className = "message";

  if (data.username === username) {
    div.classList.add("mine");
  }

  const name = document.createElement("strong");
  name.textContent = data.username;

  const content = document.createElement("div");
  content.style.whiteSpace = "pre-wrap";
  content.textContent = data.message;

  const time = document.createElement("small");
  time.textContent = data.time;

  div.append(name, content, time);
  messages.appendChild(div);

  messages.scrollTop = messages.scrollHeight;
});

// Notifikasi sistem
socket.on("system-message", (data) => {
  const div = document.createElement("div");
  div.className = "system";
  div.textContent = data.text + " (" + data.time + ")";

  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
});

// Daftar pengguna online
socket.on("online-users", (users) => {
  onlineUsers.innerHTML = "";

  users.forEach((user) => {
    const li = document.createElement("li");
    li.textContent = user;
    onlineUsers.appendChild(li);
  });

  onlineCount.textContent = users.length + " anggota online";
});

// Ketika dikeluarkan
socket.on("kicked", (message) => {
  alert(message);
  form.querySelector("button").disabled = true;
  input.disabled = true;
});

// Jika koneksi terputus
socket.on("disconnect", () => {
  onlineCount.textContent = "Terputus dari server";
});
