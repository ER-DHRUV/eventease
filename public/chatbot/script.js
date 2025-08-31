const chatWindow = document.getElementById('chat');
const form = document.getElementById('chat-form');
const input = document.getElementById('input');

function appendMessage(text, cls='msg-bot') {
  const div = document.createElement('div');
  div.className = `message ${cls}`;
  div.textContent = text;
  chatWindow.appendChild(div);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

async function sendToServer(userText) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({message: userText})
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || 'Server error');
  }
  const data = await res.json();
  return data.reply;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  appendMessage(text, 'msg-user');
  input.value = '';

  // loading placeholder
  const loadingEl = document.createElement('div');
  loadingEl.className = 'message msg-bot';
  loadingEl.textContent = '...';
  chatWindow.appendChild(loadingEl);
  chatWindow.scrollTop = chatWindow.scrollHeight;

  try {
    const reply = await sendToServer(text);
    loadingEl.remove();
    appendMessage(reply, 'msg-bot');
  } catch (err) {
    loadingEl.remove();
    appendMessage('Error: ' + err.message, 'msg-bot');
  }
});
