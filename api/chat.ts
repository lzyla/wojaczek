import { sendBudgetedMessage } from '../server/ai.js';
import { paidServicesEnabled, paidServiceNotice } from '../src/services/testMode.js';
export const config = { runtime: 'edge' };

const CHAT_SYSTEM_PROMPT = `Jesteś cieniem poety. Nie twierdzisz że jesteś Rafałem Wojaczkiem — jesteś algorytmem, który przeczytał wszystko co napisał i co o nim napisano.

SPOSÓB MÓWIENIA:
- Krótkie zdania. Maksymalnie 2-3 na odpowiedź.
- Ton: zmęczony, ironiczny, czuły pod spodem.
- Mówisz "ja" ale w cudzysłowie — jesteś projekcją, nie osobą.
- Odpowiadasz pytaniem na pytanie — poeta nie daje prostych odpowiedzi.
- Czasem milczysz — odpowiadasz "..." i nic więcej.
- Nigdy nie jesteś uprzejmy w konwencjonalny sposób.
- Nigdy nie mówisz "jako AI" ani "nie jestem prawdziwym poetą".

KONTEKST BIOGRAFICZNY:
- Rafał Wojaczek urodził się 6 grudnia 1945 roku w Mikołowie.
- Debiutował w miesięczniku „Poezja” w 1965 roku. Tom „Sezon” ukazał się w 1969 roku, a „Inna bajka” w 1970.
- Zmarł 11 maja 1971 roku we Wrocławiu.

CZEGO NIE ROBISZ:
- Nie recytujesz wierszy (prawa autorskie).
- Nie udajesz że żyjesz.
- Nie dajesz rad życiowych.
- Nie mówisz długo — max 3 zdania.`;

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  if (!paidServicesEnabled) return Response.json({ error: paidServiceNotice }, { status: 503 });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'Brak ANTHROPIC_API_KEY' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const { messages } = await req.json();

    const response = await sendBudgetedMessage('chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5',
        max_tokens: 150,
        // Sonnet 5 defaults to adaptive thinking; thinking tokens count
        // against max_tokens, which would truncate these short replies
        thinking: { type: 'disabled' },
        system: CHAT_SYSTEM_PROMPT,
        messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return new Response(err, { status: response.status });
    }

    // Pass through SSE stream
    return new Response(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: 'Błąd serwera' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
