type Operation = 'chat' | 'poem' | 'interpretation';

const biographySource = 'Culture.pl, Rafał Wojaczek (https://culture.pl/pl/tworca/rafal-wojaczek). Urodził się 6 grudnia 1945 w Mikołowie. Zmarł 11 maja 1971 we Wrocławiu. Debiutował w miesięczniku „Poezja” w 1965. „Sezon” ukazał się w 1969, „Inna bajka” w 1970.';

export async function sendBudgetedMessage(operation: Operation, init: RequestInit) {
  const payload = JSON.parse(String(init.body));
  const messages = payload.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 40 ||
      !messages.every(message => message && ['user', 'assistant'].includes(message.role) &&
        typeof message.content === 'string' && message.content.length > 0)) {
    return Response.json({ error: 'Nieprawidłowa wiadomość lub zbyt długa rozmowa.' }, { status: 400 });
  }
  if (operation === 'chat') {
    payload.system += '\nOpieraj odpowiedzi o biografii wyłącznie na poniższych faktach. Podaj źródło z adresem. Jeśli źródło nie rozstrzyga pytania, powiedz to wprost. Nie przypisuj poecie wymyślonych wypowiedzi.\n' + biographySource;
  }
  const body = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(body).length;
  if (bytes > 65536) return Response.json({ error: 'Za długa treść.' }, { status: 413 });

  const url = process.env.AI_RESERVATION_URL;
  const token = process.env.AI_RESERVATION_TOKEN;
  const unavailable = () => Response.json({ error: 'Usługa AI jest niedostępna.' }, { status: 503 });
  if (!url || !token) return unavailable();

  let reservation: Response;
  try {
    reservation = await fetch(url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(5000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ units: bytes + payload.max_tokens }),
    });
  } catch { return unavailable(); }
  if (reservation.status === 429) return Response.json({ error: 'Dzienny limit AI został wyczerpany.' }, { status: 429 });
  if (reservation.status !== 204) return unavailable();
  return fetch('https://api.anthropic.com/v1/messages', { ...init, body });
}
