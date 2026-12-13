document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!form.matches('form[data-contact], form[data-preview-only]')) return;
  event.preventDefault();
  if (form.dataset.previewOnly !== undefined) {
    window.alert('This WordPress feature is unavailable in the review build.');
    return;
  }
  if (form.dataset.pending === 'true' || !form.reportValidity()) return;

  const output = form.querySelector('.wpcf7-response-output');
  const announce = (status, message) => {
    form.classList.remove(form.dataset.status || 'init');
    form.classList.add(status);
    form.dataset.status = status;
    output.removeAttribute('aria-hidden');
    output.setAttribute('role', 'status');
    output.textContent = message;
  };
  if (form.dataset.contact === 'preview') {
    announce('failed', 'This is a review build. Your message was not sent.');
    return;
  }

  form.dataset.pending = 'true';
  const spinner = form.querySelector('.wpcf7-spinner');
  if (spinner) spinner.style.visibility = 'visible';
  try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });
    const result = await response.json();
    announce(response.ok ? 'sent' : 'failed', result.message);
    if (response.ok) form.reset();
  } catch {
    announce('failed', 'Your message could not be sent. Please try again or call us.');
  } finally {
    delete form.dataset.pending;
    if (spinner) spinner.style.removeProperty('visibility');
  }
}, true);

