# Email Automation Tool

A browser-based tool that lets you upload an HTML email file,
edit the source, preview it live, and confirm before sending.

---

## Project structure

```
email-automation/
├── index.html          ← Main app (open this in a browser)
├── style.css           ← All styles
├── app.js              ← All frontend logic
├── sample-email.html   ← Sample HTML email to test with
└── backend/
    └── send_email.py   ← Python/Flask SMTP backend (optional)
```

---

## Quick start (frontend only)

Just open `index.html` in any modern browser — no build step needed.

1. Click **Upload HTML file** and pick an `.html` file (or use `sample-email.html`).
2. Enter the **recipient email** and **subject line**.
3. Edit the HTML source directly in the left panel.
4. Click **Update preview** to refresh the right panel.
5. When ready, click **Confirm & send email**.

> In the current version the "send" action logs the payload to the console
> and shows a confirmation toast. Wire up the backend to actually send.

---

## Enabling real email sending

### 1. Install backend dependencies

```bash
pip install flask flask-cors
```

### 2. Set environment variables

```bash
export SMTP_HOST=smtp.gmail.com
export SMTP_PORT=587
export SMTP_USER=you@gmail.com
export SMTP_PASS=your_app_password   # Gmail: use an App Password
export SENDER_NAME="My App"
```

> **Gmail users**: enable 2-Step Verification, then create an
> [App Password](https://myaccount.google.com/apppasswords).

### 3. Run the backend

```bash
python backend/send_email.py
```

The server starts at `http://localhost:5000`.

### 4. Uncomment the fetch() call in app.js

Open `app.js` and find the `dispatchEmail()` function.
Comment out the simulated block and uncomment the `fetch()` block below it.

---

## SMTP providers

| Provider   | SMTP_HOST                  | SMTP_PORT |
|------------|----------------------------|-----------|
| Gmail      | smtp.gmail.com             | 587       |
| Outlook    | smtp.office365.com         | 587       |
| SendGrid   | smtp.sendgrid.net          | 587       |
| Mailgun    | smtp.mailgun.org           | 587       |
| Amazon SES | email-smtp.us-east-1.amazonaws.com | 587 |

---

## Browser support

Chrome, Firefox, Safari, Edge (any modern version).
The iframe preview uses `sandbox="allow-same-origin"` for safety.

---

## License

MIT — use freely, modify as needed.
