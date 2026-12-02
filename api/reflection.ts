import { nodeHandler } from '../server/nodeHandler.js';
import { freeText, hasGatewayIdentity, smallJson } from '../server/freeText.js';

export async function handle(req: Request) {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  if (!hasGatewayIdentity()) return Response.json({ error: 'Brak konfiguracji AI.' }, { status: 503 });
  const data = await smallJson(req);
  if (
    typeof data?.place !== 'string' ||
    typeof data?.description !== 'string' ||
    data.place.length > 200 ||
    data.description.length > 2200
  )
    return Response.json({ error: 'Nieprawidłowy opis miejsca.' }, { status: 400 });
  return freeText(
    'Write a short literary reflection in ' +
      (data.language === 'en' ? 'English' : 'Polish') +
      '. Use only the supplied stop description. Two to three sentences. Do not invent historical facts or attribute quotes to Wojaczek.',
    [{ role: 'user', content: data.place + '\n' + data.description }],
    350,
    req.signal,
  );
}

export default nodeHandler(handle);
