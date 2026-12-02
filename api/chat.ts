import { nodeHandler } from '../server/nodeHandler.js';
import { freeText, hasGatewayIdentity, smallJson } from '../server/freeText.js';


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

export async function handle(req:Request){
  if(req.method!=='POST')return new Response(null,{status:405});
  if(!hasGatewayIdentity())return Response.json({error:'Brak konfiguracji AI.'},{status:503});
  const data=await smallJson(req),messages=data?.messages;
  if(!Array.isArray(messages)||!messages.length||messages.length>40||messages.at(-1)?.role!=='user'||
    !messages.every(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string'&&m.content.trim()&&m.content.length<=3500)){
    return Response.json({error:'Nieprawidłowa lub zbyt długa wiadomość.'},{status:400});
  }
  return freeText(CHAT_SYSTEM_PROMPT+' Odpowiadaj w języku pytania. W sprawach biografii korzystaj z podanych faktów. Podaj źródło: https://culture.pl/pl/tworca/rafal-wojaczek. Jeśli brak danych, przyznaj to.',messages.slice(-8),450,req.signal);
}

export default nodeHandler(handle);
