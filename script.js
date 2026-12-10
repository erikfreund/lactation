const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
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
