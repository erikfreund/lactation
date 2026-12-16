const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');
const phone = document.getElementById('phone');
const email = document.getElementById('email');
const emailError = document.getElementById('email-error');

// Very basic check: something@something.tld, no spaces.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setEmailError(show) {
  emailError.hidden = !show;
  if (show) email.setAttribute('aria-invalid', 'true');
  else email.removeAttribute('aria-invalid');
}

// Validate when leaving the field (empty is left to the required check on submit).
email.addEventListener('blur', () => {
  const v = email.value.trim();
  setEmailError(v !== '' && !EMAIL_RE.test(v));
});

// Clear the message as soon as the address becomes valid.
email.addEventListener('input', () => {
  if (!emailError.hidden && EMAIL_RE.test(email.value.trim())) setEmailError(false);
});

// Format US/Canada numbers as (111) 111-1111 while typing.
function formatPhone(digits) {
  const d = digits.slice(0, 10);
  if (d.length === 0) return '';
  if (d.length < 4) return '(' + d;
  if (d.length < 7) return '(' + d.slice(0, 3) + ') ' + d.slice(3);
  return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
}

phone.addEventListener('input', () => {
  const raw = phone.value;
  const caret = phone.selectionStart;
  const atEnd = caret === raw.length;
  let digits = raw.replace(/\D/g, '');
  let digitsBeforeCaret = raw.slice(0, caret).replace(/\D/g, '').length;

  // Drop a leading country code (autofill or paste such as +1 555 ...).
  if (digits.length > 10 && digits[0] === '1') {
    digits = digits.slice(1);
    digitsBeforeCaret = Math.max(0, digitsBeforeCaret - 1);
  }

  const formatted = formatPhone(digits);
  phone.value = formatted;

  // Keep the caret next to the same digit when editing mid-number.
  if (!atEnd) {
    let seen = 0, pos = 0;
    while (pos < formatted.length && seen < digitsBeforeCaret) {
      if (/\d/.test(formatted[pos])) seen++;
      pos++;
    }
    phone.setSelectionRange(pos, pos);
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!EMAIL_RE.test(email.value.trim())) {
    setEmailError(true);
    email.focus();
    return;
  }
  status.textContent = 'Sending…';
  status.dataset.state = '';

  const data = Object.fromEntries(new FormData(form).entries());

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!res.ok) throw new Error('Request failed');

    status.textContent = "Thanks — we've received your message and will follow up by email shortly.";
    status.dataset.state = 'success';
    form.reset();
  } catch (err) {
    status.textContent = "Something went wrong sending your message. Please email us directly at growthandharmonylactation@gmail.com.";
    status.dataset.state = 'error';
  }
});
