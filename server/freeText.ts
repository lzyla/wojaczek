import { getVercelOidcToken } from '@vercel/oidc';

const gateway = 'https://ai-gateway.vercel.sh/v1';
const model = 'nvidia/nemotron-3.5-lightning-free';
let freeUntil = 0;
type Message = { role: 'assistant' | 'user'; content: string };
const unavailable = (stage: string) =>
  Response.json(
    { error: 'Bezpłatny model jest teraz niedostępny. Spróbuj ponownie później.' },
    { status: 503, headers: { 'X-AI-Status': stage } },
  );

export function hasGatewayIdentity() {
  return Boolean(
    process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || process.env.VERCEL === '1',
  );
}

async function isFree() {
  if (Date.now() < freeUntil) return true;
  const response = await fetch(gateway + '/models', { signal: AbortSignal.timeout(6000) });
  if (!response.ok) return false;
  const catalog = await response.json();
  const price = catalog.data?.find((entry: { id: string }) => entry.id === model)?.pricing;
  const zero = (v: unknown) => v === 0 || (typeof v === 'string' && /^0(?:\.0+)?$/.test(v));
  if (!zero(price?.input) || !zero(price?.output)) return false;
  freeUntil = Date.now() + 60_000;
  return true;
}

export async function freeText(system: string, messages: Message[], maxTokens: number, signal: AbortSignal) {
  let stage = 'catalog';
  try {
    if (!hasGatewayIdentity() || !(await isFree())) return unavailable(stage);
    stage = 'identity';
    const token = process.env.AI_GATEWAY_API_KEY || (await getVercelOidcToken());
    stage = 'request';
    const result = await fetch(gateway + '/chat/completions', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.any([signal, AbortSignal.timeout(48000)]),
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({
        model,
        stream: true,
        max_tokens: maxTokens,
        reasoning_effort: 'none',
        messages: [{ role: 'system', content: system }, ...messages],
      }),
    });
    if (!result.ok) {
      console.warn('AI Gateway status', result.status);
      return result.status === 429
        ? Response.json({ error: 'Model osiągnął limit zapytań. Spróbuj ponownie później.' }, { status: 429 })
        : unavailable('gateway-' + result.status);
    }
    return new Response(result.body, {
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    const code = error instanceof Error ? error.name : 'Error';
    console.warn('AI Gateway failure', stage, code);
    return unavailable(stage + '-' + code.replace(/[^a-zA-Z]/g, ''));
  }
}

export async function smallJson(req: Request): Promise<Record<string, unknown> | null> {
  const reader = req.body?.getReader();
  if (!reader) return null;
  let length = 0,
    text = '';
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 24576) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(text + decoder.decode());
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}
