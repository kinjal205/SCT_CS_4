// static/script.js

let recording = false;
let sessionId = null;
let typedContent = "";

const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const typingArea = document.getElementById('typingArea');
const logBox = document.getElementById('logBox');
const charCount = document.getElementById('charCount');
const sessionSpan = document.getElementById('sessionId');
const userNameInput = document.getElementById('userName');
const consentCheck = document.getElementById('consentCheck');

startBtn.addEventListener('click', () => {
  if (!consentCheck.checked) {
    alert('You must give explicit consent before recording.');
    return;
  }

  recording = true;
  sessionId = Date.now().toString();
  typedContent = "";
  sessionSpan.textContent = sessionId;
  charCount.textContent = "0";

  typingArea.disabled = false;
  typingArea.value = "";
  typingArea.focus();

  startBtn.disabled = true;
  stopBtn.disabled = false;
  logBox.textContent = "Recording started...";
});

typingArea.addEventListener('input', () => {
  if (recording) {
    typedContent = typingArea.value;
    charCount.textContent = typedContent.length;
  }
});

stopBtn.addEventListener('click', async () => {
  recording = false;
  typingArea.disabled = true;

  startBtn.disabled = false;
  stopBtn.disabled = true;

  logBox.textContent = "Saving...";

  const payload = {
    session_id: sessionId,
    user_name: userNameInput.value || "anonymous",
    content: typedContent,
    consent: consentCheck.checked
  };

  try {
    const res = await fetch("/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    logBox.textContent = data.message || "Saved.";
  } catch (err) {
    console.error(err);
    logBox.textContent = "Error saving.";
  }
});
