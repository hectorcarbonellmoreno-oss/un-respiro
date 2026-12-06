const DEFAULT_SIGNATURE = 'Un respiro para hoy.';

const DEFAULT_MESSAGES = Object.freeze([
  'No hace falta resolverlo todo hoy. Elige un paso y empieza por ahí.',
  'Respira un momento antes de seguir. Este instante también cuenta.',
  'Una pausa también forma parte del progreso.',
  'No midas el día solo por todo lo que queda por hacer.',
  'Avanzar despacio sigue siendo avanzar.',
  'Haz una cosa cada vez. Lo demás puede esperar un poco.',
  'Descansar no es perder el tiempo.',
  'Puedes volver a empezar tantas veces como lo necesites.',
  'Permítete pedir ayuda cuando te haga falta.',
  'Celebra algo que sí hayas podido hacer hoy.',
  'No necesitas tenerlo todo claro para dar el siguiente paso.',
  'Regálate cinco minutos sin prisa.',
  'Hoy puede bastar con intentarlo.',
  'Trátate con paciencia: estás aprendiendo mientras avanzas.'
]);

function getDailyMessage(messages, date = new Date()) {
  const validMessages = Array.isArray(messages)
    ? messages.map((message) => String(message).trim()).filter(Boolean)
    : [];
  if (validMessages.length === 0) return DEFAULT_MESSAGES[0];

  const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  const index = ((dayNumber % validMessages.length) + validMessages.length) % validMessages.length;
  return validMessages[index];
}

function formatDate(date = new Date(), locale = 'es-ES') {
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}

function parseMessages(text) {
  return String(text ?? '').split(/\r?\n/).map((message) => message.trim()).filter(Boolean);
}

const dailyContent = { DEFAULT_SIGNATURE, DEFAULT_MESSAGES, getDailyMessage, formatDate, parseMessages };
globalThis.UnRespiroDaily = dailyContent;
