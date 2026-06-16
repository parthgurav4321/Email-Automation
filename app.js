/* ============================================================
   Email Automation Tool — app.js
   ============================================================ */

// ── Element references ──────────────────────────────────────

const fileInput     = document.getElementById('fileInput');
const editor        = document.getElementById('htmlEditor');
const uploadZone    = document.getElementById('uploadZone');
const uploadLabel   = document.getElementById('uploadLabel');
const charCount     = document.getElementById('charCount');
const previewFrame  = document.getElementById('previewFrame');
const emptyState    = document.getElementById('emptyState');
const readyBadge    = document.getElementById('readyBadge');
const previewTo     = document.getElementById('previewTo');
const previewSubject = document.getElementById('previewSubject');
const toastArea     = document.getElementById('toastArea');
const toEmailInput  = document.getElementById('toEmail');
const subjectInput  = document.getElementById('subject');

// ── File upload ─────────────────────────────────────────────

fileInput.addEventListener('change', function () {
  const file = this.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    editor.value = e.target.result;
    updateCharCount();
    updatePreview();
    uploadZone.classList.add('loaded');
    uploadLabel.textContent = file.name;
    showToast(`Loaded: ${file.name}`, 'success');
  };
  reader.onerror = () => showToast('Failed to read the file.', 'warn');
  reader.readAsText(file);
});

// ── Char counter ────────────────────────────────────────────

editor.addEventListener('input', updateCharCount);

function updateCharCount() {
  const len = editor.value.length;
  charCount.textContent = len.toLocaleString() + ' chars';
}

// ── Live preview update ─────────────────────────────────────

/**
 * Reads the editor content and current To/Subject fields,
 * updates the iframe preview and the "ready" badge.
 */
function updatePreview() {
  const html    = editor.value.trim();
  const to      = toEmailInput.value.trim();
  const subject = subjectInput.value.trim();

  // Update metadata row
  previewTo.textContent      = to      || '—';
  previewSubject.textContent = subject || '—';

  if (!html) {
    previewFrame.style.display = 'none';
    emptyState.style.display   = 'flex';
    readyBadge.textContent     = 'No content yet';
    readyBadge.className       = 'badge badge-step';
    return;
  }

  // Render HTML in sandboxed iframe
  previewFrame.srcdoc       = html;
  previewFrame.style.display = 'block';
  emptyState.style.display  = 'none';

  // Ready badge
  const isReady = to && subject && html;
  readyBadge.textContent = isReady ? 'Ready to send' : 'Fill all fields';
  readyBadge.className   = 'badge ' + (isReady ? 'badge-ready' : 'badge-step');
}

// Live-update preview when To / Subject changes
toEmailInput.addEventListener('input', updatePreview);
subjectInput.addEventListener('input', updatePreview);

// ── Clear ───────────────────────────────────────────────────

/**
 * Resets all fields and the preview panel.
 */
function clearAll() {
  editor.value         = '';
  toEmailInput.value   = '';
  subjectInput.value   = '';
  fileInput.value      = '';

  uploadZone.classList.remove('loaded');
  uploadLabel.textContent    = 'Click or drag an HTML file here';
  charCount.textContent      = '0 chars';

  previewFrame.style.display = 'none';
  emptyState.style.display   = 'flex';
  previewTo.textContent      = '—';
  previewSubject.textContent = '—';
  readyBadge.textContent     = 'No content yet';
  readyBadge.className       = 'badge badge-step';

  showToast('All fields cleared.', 'success');
}

// ── Confirm & send ──────────────────────────────────────────

/**
 * Validates fields, then packages the email data.
 * In this version the email is not actually sent — the data
 * is logged and an alert is shown. To wire up real sending,
 * replace the body of `dispatchEmail()` with your SMTP /
 * API call (see backend/send_email.py for a Python example).
 */
function confirmSend() {
  const to      = toEmailInput.value.trim();
  const subject = subjectInput.value.trim();
  const html    = editor.value.trim();

  if (!to)      { showToast('Please enter a recipient email address.', 'warn'); return; }
  if (!subject) { showToast('Please enter a subject line.', 'warn'); return; }
  if (!html)    { showToast('Please upload or paste HTML content.', 'warn'); return; }

  if (!isValidEmail(to)) {
    showToast('The recipient email address looks invalid.', 'warn');
    return;
  }

  dispatchEmail({ to, subject, html });
}

/**
 * Handles the final "send" action.
 * Swap this function's body for a real fetch() call when
 * you have a backend endpoint ready.
 *
 * @param {{ to: string, subject: string, html: string }} payload
 */
function dispatchEmail(payload) {
  // ── Simulated send (no backend wired yet) ──────────────
  console.log('📧 Email payload ready:', payload);

  showToast(`Email to ${payload.to} confirmed! (Preview mode — not sent)`, 'success');

  /*
  // ── Example: real fetch to a backend endpoint ──────────
  fetch('/api/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        showToast(`Sent to ${payload.to}!`, 'success');
      } else {
        showToast(`Send failed: ${data.error}`, 'warn');
      }
    })
    .catch(err => showToast('Network error: ' + err.message, 'warn'));
  */
}

// ── Helpers ─────────────────────────────────────────────────

/**
 * Validates an email address using a basic regex.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Shows a temporary toast notification.
 * @param {string} message
 * @param {'success'|'warn'} type
 */
function showToast(message, type = 'success') {
  const icon = type === 'warn' ? 'ti-alert-triangle' : 'ti-circle-check';
  const t    = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.innerHTML = `<i class="ti ${icon}" aria-hidden="true"></i>${message}`;

  toastArea.innerHTML = '';
  toastArea.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}
