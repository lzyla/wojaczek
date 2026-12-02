import { nodeHandler } from '../server/nodeHandler.js';
import { freeText, hasGatewayIdentity, smallJson } from '../server/freeText.js';

const POEM_PROMPT = `Napisz oryginalny polski wiersz wolny inspirowany poetyką Rafała Wojaczka.
Oprzyj obraz na konkretnym przedmiocie lub miejscu z tematu. Poprowadź go przez anaforę,
paralelizm albo przerzutnię. Możesz zderzyć dwa rejestry języka, na przykład opis anatomiczny
z codzienną rozmową. Zachowaj oszczędną interpunkcję. Napisz 8–20 krótkich wersów.
Zwróć sam wiersz. Pomiń tytuł, podpis, cytaty i parafrazy opublikowanych utworów.`;

export async function handle(req: Request) {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  if (!hasGatewayIdentity()) return Response.json({ error: 'Brak konfiguracji AI.' }, { status: 503 });
  const data = await smallJson(req),
    topic = data?.topic;
  if (typeof topic !== 'string' || !topic.trim() || topic.length > 2400)
    return Response.json({ error: 'Podaj krótszy temat.' }, { status: 400 });
  return freeText(POEM_PROMPT, [{ role: 'user', content: topic }], 700, req.signal);
}

export default nodeHandler(handle);
