
const API = "http://127.0.0.1:8081/v1/chat/completions";

const chat = document.getElementById("chat");
const form = document.getElementById("chatForm");
const input = document.getElementById("message");
const welcome = document.getElementById("welcome");
const statusText = document.getElementById("topStatus");
const serverStatus = document.getElementById("serverStatus");

let messages = [];
let busy = false;

function addMessage(text, type) {
  const div = document.createElement("div");
  div.className = "message " + type;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

async function checkServer() {
  try {
    const response = await fetch("http://127.0.0.1:8081/health");
    if (!response.ok) throw new Error("Offline");

    statusText.textContent = "Local server online";
    serverStatus.textContent = "ONLINE";
  } catch {
    statusText.textContent = "Server offline";
    serverStatus.textContent = "OFFLINE";
  }
}

async function sendMessage(text) {
  if (busy || !text.trim()) return;

  busy = true;
  welcome?.remove();

  addMessage(text, "user");
  messages.push({ role: "user", content: text });

  const loading = addMessage("Divan is thinking...", "assistant");

  try {
    const response = await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: [
          {
            role: "system",
            content: "You are Divan, a friendly and helpful local AI assistant."
          },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 1024,
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error("Server returned HTTP " + response.status);
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content;

    if (!answer) throw new Error("No response from model");

    loading.textContent = answer;
    messages.push({ role: "assistant", content: answer });

  } catch (error) {
    loading.textContent = "Connection error: " + error.message;
  }

  busy = false;
  chat.scrollTop = chat.scrollHeight;
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text || busy) return;

  input.value = "";
  sendMessage(text);
});

document.getElementById("newChat").addEventListener("click", () => {
  messages = [];
  chat.innerHTML = "";
  chat.appendChild(welcome.cloneNode(true));
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    input.value = button.textContent;
    input.focus();
  });
});

checkServer();

