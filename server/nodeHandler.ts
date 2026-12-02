import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ReadableStream as NodeReadableStream } from 'node:stream/web';

export function nodeHandler(handle: (request: Request) => Promise<Response>) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    const controller = new AbortController();
    res.on('close', () => controller.abort());
    try {
      const input: RequestInit & { duplex?: 'half' } = { method: req.method, signal: controller.signal };
      if (req.method === 'POST') {
        input.body = Readable.toWeb(req) as ReadableStream<Uint8Array>;
        input.duplex = 'half';
      }
      const result = await handle(new Request('http://localhost' + (req.url || '/'), input));
      res.writeHead(result.status, Object.fromEntries(result.headers));
      if (result.body) await pipeline(Readable.fromWeb(result.body as NodeReadableStream<Uint8Array>), res);
      else res.end();
    } catch {
      if (!res.headersSent) res.writeHead(503, { 'Content-Type': 'application/json' });
      if (!res.destroyed) res.end(JSON.stringify({ error: 'Nie udało się dokończyć odpowiedzi.' }));
    }
  };
}
