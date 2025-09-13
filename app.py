from flask import Flask, request, render_template, jsonify
from datetime import datetime
import os

app = Flask(__name__)

LOG_FILE = "typing_logs.txt"

def save_log(session_id: str, content: str, user_name: str = "anonymous"):
    timestamp = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")  # ✅ utcnow
    entry = (
        f"---\nTimestamp: {timestamp}\n"
        f"SessionID: {session_id}\nUser: {user_name}\nContent:\n{content}\n\n"
    )
    with open(LOG_FILE, "a", encoding="utf-8") as f:
        f.write(entry)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/save", methods=["POST"])
def save():
    data = request.json or {}
    consent = data.get("consent", False)
    if not consent:
        return jsonify({"status": "error", "message": "Recording not allowed without consent."}), 400

    session_id = data.get("session_id", "unknown")
    content = data.get("content", "")
    user_name = data.get("user_name", "anonymous")

    # limit size
    if len(content) > 20000:
        content = content[:20000] + "\n...[truncated]"

    save_log(session_id, content, user_name)
    return jsonify({"status": "ok", "message": "Saved."})

if __name__ == "__main__":
    if not os.path.exists(LOG_FILE):
        open(LOG_FILE, "w", encoding="utf-8").close()
    app.run(host="0.0.0.0", port=5000, debug=True)
