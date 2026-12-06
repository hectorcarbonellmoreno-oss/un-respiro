const { DEFAULT_MESSAGES, DEFAULT_SIGNATURE, formatDate, getDailyMessage, parseMessages } = window.UnRespiroDaily;
const STORAGE_KEY = 'un-respiro-settings-v1';
const SETTINGS_DEFAULTS = { name: '', signature: DEFAULT_SIGNATURE, messages: [...DEFAULT_MESSAGES] };
const byId = (id) => document.getElementById(id);
const today = new Date();
const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

function readSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      name: typeof saved.name === 'string' ? saved.name.slice(0, 32) : SETTINGS_DEFAULTS.name,
      signature: typeof saved.signature === 'string' ? saved.signature.slice(0, 48) : SETTINGS_DEFAULTS.signature,
      messages: Array.isArray(saved.messages) && saved.messages.length
        ? saved.messages.map((message) => String(message).slice(0, 180)).filter((message) => message.trim())
        : [...SETTINGS_DEFAULTS.messages]
    };
  } catch {
    return { ...SETTINGS_DEFAULTS, messages: [...DEFAULT_MESSAGES] };
  }
}

let settings = readSettings();

function render() {
  byId('today-date').textContent = formatDate(today);
  byId('daily-message').textContent = getDailyMessage(settings.messages, today);
  byId('signature').textContent = settings.signature || DEFAULT_SIGNATURE;
  byId('person-name').textContent = settings.name;
  byId('name-mark').hidden = !settings.name;
  document.title = settings.name ? `Un respiro para ${settings.name}` : 'Un respiro — un detalle para cada día';

  const savedDay = localStorage.getItem('un-respiro-presence-v1') === todayKey;
  byId('presence-button').setAttribute('aria-pressed', String(savedDay));
  byId('presence-label').textContent = savedDay ? 'Este momento ya es tuyo' : 'Me guardo este momento';
}

function openSettings() {
  byId('name-input').value = settings.name;
  byId('signature-input').value = settings.signature;
  byId('messages-input').value = settings.messages.join('\n');
  byId('form-feedback').textContent = '';
  byId('settings-dialog').showModal();
}

byId('open-settings').addEventListener('click', openSettings);
byId('settings-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const messages = parseMessages(byId('messages-input').value).map((message) => message.slice(0, 180)).slice(0, 30);
  settings = {
    name: byId('name-input').value.trim().slice(0, 32),
    signature: byId('signature-input').value.trim().slice(0, 48) || DEFAULT_SIGNATURE,
    messages: messages.length ? messages : [...DEFAULT_MESSAGES]
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    byId('form-feedback').textContent = 'No se pudieron guardar los cambios en este navegador.';
    return;
  }
  render();
  byId('settings-dialog').close('save');
});

byId('reset-settings').addEventListener('click', () => {
  settings = { ...SETTINGS_DEFAULTS, messages: [...DEFAULT_MESSAGES] };
  byId('name-input').value = '';
  byId('signature-input').value = DEFAULT_SIGNATURE;
  byId('messages-input').value = DEFAULT_MESSAGES.join('\n');
  byId('form-feedback').textContent = 'Notas iniciales restauradas. Pulsa «Guardar cambios» para aplicarlas.';
});

byId('presence-button').addEventListener('click', () => {
  const pressed = byId('presence-button').getAttribute('aria-pressed') === 'true';
  if (pressed) localStorage.removeItem('un-respiro-presence-v1');
  else localStorage.setItem('un-respiro-presence-v1', todayKey);
  render();
});

byId('about-button').addEventListener('click', () => byId('about-dialog').showModal());
byId('install-button').addEventListener('click', () => byId('install-dialog').showModal());
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

render();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('service-worker.js').catch(() => {});
}
