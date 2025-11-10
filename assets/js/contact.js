// Contact Form Management - Complete Version
// Requires: utils.js (ValidationUtils, NotificationSystem)

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const firstName = document.getElementById('firstName');
  const lastName  = document.getElementById('lastName');
  const email     = document.getElementById('email');
  const subject   = document.getElementById('subject');
  const message   = document.getElementById('message');
  const subscribe = form.querySelector('input[name="subscribe"]');

  // Honeypot (spam trap)
  const honeypot = document.createElement('input');
  honeypot.type = 'text';
  honeypot.name = 'website';
  honeypot.autocomplete = 'off';
  honeypot.tabIndex = -1;
  honeypot.style.display = 'none';
  form.appendChild(honeypot);

  // Character counter
  if (message) {
    const counter = document.createElement('div');
    counter.className = 'char-counter';
    counter.textContent = '0 / 1000 characters';
    message.parentElement.appendChild(counter);
    message.addEventListener('input', () => {
      const len = message.value.length;
      counter.textContent = `${len} / 1000 characters`;
      if (len > 1000) { counter.style.color = 'var(--danger-color)'; message.value = message.value.slice(0, 1000); }
      else if (len > 900) counter.style.color = 'var(--warning-color)';
      else counter.style.color = 'var(--text-muted)';
      // autoresize
      message.style.height = 'auto';
      message.style.height = `${message.scrollHeight}px`;
    });
  }

  // Helpers
  const showError = (input, text) => {
    input.classList.add('input-error');
    const old = input.parentElement.querySelector('.error-message');
    if (old) old.remove();
    const div = document.createElement('div');
    div.className = 'error-message';
    div.textContent = text;
    input.parentElement.appendChild(div);
  };
  const clearError = (input) => {
    input.classList.remove('input-error');
    input.parentElement.querySelector('.error-message')?.remove();
  };

  // Live validation
  form.querySelectorAll('input, select, textarea').forEach(el => {
    el.addEventListener('input', () => clearError(el));
    el.addEventListener('blur',  () => { if (el.value.trim()) clearError(el); });
  });

  // Validate
  const validate = () => {
    let ok = true;
    // First name
    if (!firstName.value.trim()) { showError(firstName, 'First name is required'); ok = false; }
    else if (firstName.value.trim().length < 2) { showError(firstName, 'First name must be at least 2 characters'); ok = false; }
    // Last name
    if (!lastName.value.trim()) { showError(lastName, 'Last name is required'); ok = false; }
    else if (lastName.value.trim().length < 2) { showError(lastName, 'Last name must be at least 2 characters'); ok = false; }
    // Email
    if (!email.value.trim()) { showError(email, 'Email is required'); ok = false; }
    else if (!ValidationUtils.isValidEmail(email.value)) { showError(email, 'Enter a valid email'); ok = false; }
    // Subject
    if (!subject.value) { showError(subject, 'Please select a subject'); ok = false; }
    // Message
    const m = message.value.trim();
    if (!m) { showError(message, 'Message is required'); ok = false; }
    else if (m.length < 20) { showError(message, 'Message must be at least 20 characters'); ok = false; }
    else if (m.length > 1000) { showError(message, 'Message must not exceed 1000 characters'); ok = false; }
    // Honeypot check
    if (honeypot.value) { ok = false; NotificationSystem.error('Submission blocked'); }
    return ok;
  };

  // Success banner
  const showSuccess = () => {
    const success = document.createElement('div');
    success.className = 'form-success-message';
    success.innerHTML = `
      <i class="fas fa-check-circle"></i>
      <div>
        <strong>Thanks for reaching out!</strong>
        <p>We’ve received your message and will reply within 24 hours.</p>
      </div>`;
    form.parentElement.insertBefore(success, form);
    setTimeout(() => success.remove(), 10000);
    success.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Persist submission (local demo)
  const saveSubmission = (payload) => {
    const items = JSON.parse(localStorage.getItem('contactSubmissions') || '[]');
    items.unshift({ ...payload, id: Date.now() });
    if (items.length > 10) items.splice(10);
    localStorage.setItem('contactSubmissions', JSON.stringify(items));
  };

  // Mock API call (replace with real backend)
  const sendToApi = (payload) => new Promise((resolve, reject) => {
    setTimeout(() => (Math.random() > 0.05 ? resolve({ ok: true }) : reject(new Error('Network error'))), 1500);
  });

  // Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    // validate
    if (!validate()) return NotificationSystem.error('Please fix the highlighted errors');
    // button state
    const btn = form.querySelector('button[type="submit"]');
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    const payload = {
      firstName: firstName.value.trim(),
      lastName : lastName.value.trim(),
      email    : email.value.trim(),
      subject  : subject.value,
      message  : message.value.trim(),
      subscribe: !!subscribe?.checked,
      timestamp: new Date().toISOString()
    };

    try {
      await sendToApi(payload);
      saveSubmission(payload);
      form.reset();
      NotificationSystem.success('Message sent successfully');
      showSuccess();
    } catch (err) {
      console.error(err);
      NotificationSystem.error('Failed to send message — please try again or email support@aidebateanalyzer.com');
    } finally {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  });
});

// Optional: Google Maps init (requires Maps JS API key and map container swap)
function initMap() {
  const el = document.querySelector('.map-placeholder');
  if (!el || typeof google === 'undefined') return;
  const pos = { lat: 37.7749, lng: -122.4194 };
  const map = new google.maps.Map(el, { center: pos, zoom: 14 });
  new google.maps.Marker({ position: pos, map, title: 'AI Debate Analyzer' });
}

if (typeof window !== 'undefined') window.initMap = initMap;