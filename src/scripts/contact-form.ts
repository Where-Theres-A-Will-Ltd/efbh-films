/**
 * Contact form submit, replacing Webflow Forms.
 * Shows the same success / error blocks Webflow did.
 */
const ENDPOINT = 'https://api.web3forms.com/submit';

export function initContactForm() {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const block = form.closest('.w-form');
  const done = block?.querySelector<HTMLElement>('.w-form-done');
  const fail = block?.querySelector<HTMLElement>('.w-form-fail');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (fail) fail.style.display = 'none';

    const data = new FormData(form);
    const showDone = () => {
      form.style.display = 'none';
      if (done) done.style.display = 'block';
    };

    // Spam trap filled in: act as if it worked, send nothing.
    if (String(data.get('botcheck') ?? '').length > 0) return showDone();
    data.delete('botcheck');

    const accessKey = form.dataset.accessKey;
    if (!accessKey) {
      console.warn('Contact form: PUBLIC_WEB3FORMS_KEY is not set, so enquiries cannot be sent yet.');
      if (fail) fail.style.display = 'block';
      return;
    }
    data.set('access_key', accessKey);

    if (button) button.disabled = true;
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.message || res.statusText);
      showDone();
    } catch (err) {
      console.error('Contact form failed:', err);
      if (fail) fail.style.display = 'block';
    } finally {
      if (button) button.disabled = false;
    }
  });
}
