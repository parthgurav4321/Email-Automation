"""
backend/send_email.py
──────────────────────────────────────────────────────────────
Minimal Flask API that receives an email payload from the
frontend and dispatches it via SMTP (e.g. Gmail, Outlook,
SendGrid, Mailgun, or any SMTP-compatible service).

Usage
-----
1. Install dependencies:
       pip install flask flask-cors

2. Set environment variables (never hard-code credentials):
       export SMTP_HOST=smtp.gmail.com
       export SMTP_PORT=587
       export SMTP_USER=you@gmail.com
       export SMTP_PASS=your_app_password   # Gmail → App Password
       export SENDER_NAME="My App"

3. Run the server:
       python send_email.py

4. In app.js, uncomment the fetch() block inside
   dispatchEmail() and point it at http://localhost:5000/api/send-email

──────────────────────────────────────────────────────────────
"""

import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Allow requests from the frontend (adjust origins in production)


# ── Config from environment ─────────────────────────────────

SMTP_HOST   = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT   = int(os.environ.get("SMTP_PORT", 587))
SMTP_USER   = os.environ.get("SMTP_USER", "")
SMTP_PASS   = os.environ.get("SMTP_PASS", "")
SENDER_NAME = os.environ.get("SENDER_NAME", "Email Automation Tool")


# ── Helper ──────────────────────────────────────────────────

def send_email(to: str, subject: str, html_body: str) -> None:
    """
    Sends an HTML email via SMTP with TLS.

    Parameters
    ----------
    to        : Recipient email address.
    subject   : Email subject line.
    html_body : Full HTML content of the email body.
    """
    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"]    = f"{SENDER_NAME} <{SMTP_USER}>"
    msg["To"]      = to

    # Attach the HTML part (plain-text fallback omitted for brevity)
    msg.attach(MIMEText(html_body, "html", "utf-8"))

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
        server.ehlo()
        server.starttls()          # Upgrade to TLS
        server.login(SMTP_USER, SMTP_PASS)
        server.sendmail(SMTP_USER, to, msg.as_string())


# ── Route ───────────────────────────────────────────────────

@app.route("/api/send-email", methods=["POST"])
def handle_send_email():
    """
    POST /api/send-email

    Expects JSON body:
        {
            "to":      "recipient@example.com",
            "subject": "Hello!",
            "html":    "<h1>Hi there</h1>"
        }

    Returns JSON:
        { "success": true }
        { "success": false, "error": "..." }
    """
    data = request.get_json(silent=True)

    if not data:
        return jsonify({"success": False, "error": "No JSON body received."}), 400

    to      = (data.get("to")      or "").strip()
    subject = (data.get("subject") or "").strip()
    html    = (data.get("html")    or "").strip()

    if not to:
        return jsonify({"success": False, "error": "Recipient (to) is required."}), 400
    if not subject:
        return jsonify({"success": False, "error": "Subject is required."}), 400
    if not html:
        return jsonify({"success": False, "error": "HTML body is required."}), 400

    try:
        send_email(to, subject, html)
        return jsonify({"success": True})
    except smtplib.SMTPAuthenticationError:
        return jsonify({"success": False, "error": "SMTP authentication failed. Check SMTP_USER / SMTP_PASS."}), 500
    except Exception as exc:
        return jsonify({"success": False, "error": str(exc)}), 500


# ── Entry point ─────────────────────────────────────────────

if __name__ == "__main__":
    if not SMTP_USER or not SMTP_PASS:
        print("⚠  Warning: SMTP_USER or SMTP_PASS not set. Emails will fail.")
    app.run(debug=True, port=5000)
