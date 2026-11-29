import { track } from '@vercel/analytics';

export function initMarketingHome(root) {
  const controller = new AbortController();
  const listen = (target, type, handler) => {
    target.addEventListener(type, handler, { signal: controller.signal });
  };
  const campaignFrame = root.querySelector('#campaign-frame');
  const formats = root.querySelectorAll('button[data-format]');
  formats.forEach(button => {
    listen(button, 'click', () => {
      campaignFrame.dataset.format = button.dataset.format;
      formats.forEach(format => format.setAttribute('aria-pressed', String(format === button)));
    });
  });

  const film = root.querySelector('#arc-film');
  const filmPlayer = film.querySelector('video');
  listen(root.querySelector('#arc-play'), 'click', () => {
    film.showModal();
    filmPlayer.currentTime = 0;
    filmPlayer.play().catch(() => { /* The native controls allow manual playback. */ });
  });
  listen(film, 'close', () => filmPlayer.pause());

  const filters = root.querySelectorAll('button[data-filter]');
  const requests = root.querySelectorAll('.crm-rows li');
  const incoming = root.querySelector('#arc-incoming');
  const crmStatus = root.querySelector('#crm-status');
  let simulated = false;

  function filterRequests(filter) {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.filter === filter)));
    requests.forEach(row => {
      row.hidden = (row === incoming && !simulated) || (filter !== 'toutes' && filter !== row.dataset.etat);
    });
    const count = [...requests].filter(row => !row.hidden).length;
    crmStatus.textContent = count === 1 ? '1 demande affichée' : `${count} demandes affichées`;
  }

  filters.forEach(button => listen(button, 'click', () => filterRequests(button.dataset.filter)));
  listen(root.querySelector('#arc-request'), 'click', () => {
    simulated = true;
    const finish = root.querySelector('[data-arc-finish]').dataset.arcFinish;
    incoming.querySelector('small').textContent = `Site Arc · Finition ${finish}`;
    filterRequests('nouveau');
    crmStatus.textContent = 'La demande fictive Arc a été ajoutée aux nouvelles demandes.';
  });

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
