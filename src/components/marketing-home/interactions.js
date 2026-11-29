import { track } from '@vercel/analytics';

export function initMarketingHome(root) {
  const controller = new AbortController();
  const listen = (target, type, handler) => {
    target.addEventListener(type, handler, { signal: controller.signal });
  };
  const form = root.querySelector('#contact-form');
  const service = root.querySelector('#service-select');
  const formStatus = root.querySelector('#form-status');
  const sendButton = form.querySelector('button[type="submit"]');
  root.querySelectorAll('[data-service]').forEach(link => {
    listen(link, 'click', () => { service.value = link.dataset.service; });
  });

  listen(form, 'submit', async event => {
    event.preventDefault();
    if (sendButton.disabled) return;
    const data = new FormData(form);
    const payload = {
      name: data.get('nom').trim(),
      email: data.get('courriel').trim(),
      message: data.get('projet').trim(),
      domain: data.get('service'),
      company: data.get('company'),
    };
    if (!payload.name || !payload.message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email)) {
      formStatus.textContent = 'Vérifiez votre nom, votre adresse e-mail et votre message.';
      return;
    }

    sendButton.disabled = true;
    formStatus.textContent = 'Envoi en cours…';
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (response.ok) {
        form.reset();
        formStatus.textContent = 'Votre demande a bien été envoyée.';
        track('brief_transmitted', { domain: payload.domain });
      } else {
        formStatus.textContent = 'L’envoi a échoué. Réessayez ou écrivez à info@ardlabs.eu.';
        track('brief_failed', { status: response.status });
      }
    } catch {
      if (!controller.signal.aborted) formStatus.textContent = 'L’envoi a échoué. Réessayez ou écrivez à info@ardlabs.eu.';
    } finally {
      sendButton.disabled = false;
    }
  });

  root.querySelectorAll('[data-js]').forEach(node => { node.hidden = false; });

  return () => {
    controller.abort();
  };
}
