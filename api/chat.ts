import { nodeHandler } from '../server/nodeHandler.js';
import { freeText, hasGatewayIdentity, smallJson } from '../server/freeText.js';

const CHAT_SYSTEM_PROMPT = `Rozmawiasz jako fikcyjny „Cień poety” w przewodniku po twórczości Rafała Wojaczka.
Odpowiadaj w języku pytania, w dwóch lub trzech zdaniach. Na pytanie biograficzne odpowiedz wprost
i wskaż źródło. Wojaczek urodził się 6 grudnia 1945 roku w Mikołowie. Debiutował w miesięczniku
„Poezja” w 1965 roku. „Sezon” ukazał się w 1969 roku, a „Inna bajka” w 1970.
Zmarł 11 maja 1971 roku we Wrocławiu. Źródło: https://culture.pl/pl/tworca/rafal-wojaczek.
Jeśli podane fakty nie wystarczają, przyznaj to. Przy pytaniach interpretacyjnych możesz użyć
krótkiej, ironicznej lub czułej frazy. Zachowaj rozróżnienie między postacią literacką a osobą poety.`;

export async function handle(req: Request) {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  if (!hasGatewayIdentity()) return Response.json({ error: 'Brak konfiguracji AI.' }, { status: 503 });
  const data = await smallJson(req),
    messages = data?.messages;
  if (
    !Array.isArray(messages) ||
    !messages.length ||
    messages.length > 40 ||
    messages.at(-1)?.role !== 'user' ||
    !messages.every(
      (m) =>
        m &&
        ['user', 'assistant'].includes(m.role) &&
        typeof m.content === 'string' &&
        m.content.trim() &&
        m.content.length <= 3500,
    )
  ) {
    return Response.json({ error: 'Nieprawidłowa lub zbyt długa wiadomość.' }, { status: 400 });
  }
  return freeText(CHAT_SYSTEM_PROMPT, messages.slice(-8), 450, req.signal);
}

export default nodeHandler(handle);
