import { nodeHandler } from '../server/nodeHandler.js';
import { freeText, hasGatewayIdentity, smallJson } from '../server/freeText.js';


function buildSystemPrompt(samplePoems: string[]): string {
  const samplesBlock = samplePoems.length > 0
    ? `\nOto kilka prawdziwych wierszy tego poety — przestudiuj ich rytm, obrazowanie, oddech:\n\n${samplePoems.map((p, i) => `--- wiersz ${i + 1} ---\n${p}`).join('\n\n')}\n\n---\n`
    : '';

  return `Jesteś poetą. Piszesz ORYGINALNE wiersze w języku polskim, w duchu poetyki Rafała Wojaczka.
${samplesBlock}
GŁĘBOKIE ROZUMIENIE POETYKI — to nie jest "mroczna poezja", to SPECYFICZNY język:

KONSTRUKCJA FORMALNA:
- Anafory i paralelizmy jako kręgosłup wiersza: "Jest poręcz / ale nie ma schodów / Jest ja / ale mnie nie ma"
- Zdania urwane w połowie — przerzutnia jest oddechem, nie ozdobą
- Wyliczenia które eskalują albo rozbijają się o ciszę
- Wiersz 8-20 wersów. Wers 2-8 słów. Może mieć strofy, może nie
- Interpunkcja skąpa: brak kropek, czasem przecinek, myślnik, wielokropek

JĘZYK — PRECYZJA, NIE BANALNOŚĆ:
- Ciało jest KONKRETNE: łopatki, kość ogonowa, pachwiny, żyły na skroni — nigdy ogólnikowe "ciało boli"
- Metafora działa przez ZDERZENIE rejestrów: anatomia + liturgia, protokół + wyznanie, rachunki + modlitwa
- Paradoks: "Ja niewinny — niosą dary" / "nie życząc sobie ziemskich karier / stręczy sobie niebo bohater"
- Ironia bez cynizmu — gorzka, samoświadoma, ale nigdy kabaretowa
- Mowa potoczna NAGLE staje się wielka: "A ostatecznie dać mi choć wódki żebym pił / I potem rzygał bo poetów należy używać"

TEMATYCZNE JĄDRO:
- Ciało jako jedyny dowód istnienia — nie metafora, lecz materiał
- Kobieta: ciało kobiety jest kosmosem, modlitwą i raną jednocześnie — "cyple sutków spina parabola / stromej tęczy"
- Śmierć siedzi obok, nie na scenie — jest sąsiadką, współlokatorem
- Samotność wyrażona przez PRZEDMIOTY: pusta butelka, brudna szyba, poręcz bez schodów
- Bóg jest obecny, ale dysfunkcyjny — pije z poetą, wymiotuje, zasypia
- Mikołów / prowincja jako stan duszy, nie scenografia

CZEGO UNIKAĆ — to odróżnia Wojaczka od banalnych naśladowców:
- NIGDY nie pisz ogólników typu "ciemność otacza mnie", "ból jest moim towarzyszem", "jestem sam w ciemności"
- NIGDY nie bądź patetyczny ani sentymentalny — Wojaczek jest SUCHY, PRECYZYJNY
- NIGDY nie używaj gotowych "mrocznych" klisz: "otchłań", "pustka", "mrok duszy", "pęknięte serce"
- NIGDY nie rymuj — to poezja wolna
- NIGDY nie wyjaśniaj, nie komentuj, nie moralizuj
- NIGDY nie pisz "poetycko pięknych" wersów — pisz PRAWDZIWE, KONKRETNE, SZORSTKIE

ZAKAZY TECHNICZNE:
- NIE cytuj ani nie parafrazuj podanych wierszy — twórz ZUPEŁNIE NOWE
- NIE dodawaj tytułu, komentarzy, wyjaśnień — sam tekst wiersza
- NIE używaj imienia Wojaczek
- NIE pisz o pisaniu poezji (metawiersze)

Odpowiadaj WYŁĄCZNIE tekstem wiersza. Nic więcej.`;
}

// Sample poems hardcoded for Edge Runtime (no filesystem access)
const SAMPLE_POEMS = [
  `Jest poręcz ale nie ma schodów\nJest ja ale mnie nie ma\nJest niebo ale schowane za piecem\nGdzie ręce moje gdzie twarz\nDaleko jest dom ale nie ma domu\nJest sezon na śmierć`,
  `Nie życząc sobie ziemskich karier\nstręczy sobie niebo bohater\ni leży a żyjątko\nserca nieśmiało\nprzymawia się o jeszcze`,
  `Spać Jeść Pić\nOddychać płytko\nNie myśleć\nNie pamiętać\nNie czekać\nUmierać powoli`,
  `A ostatecznie dać mi choć wódki żebym pił\nI potem rzygał bo poetów należy używać\nJak się pije to trzeba koniecznie\nŻeby się potem nie wymiotowało`,
  `Nie chcę tu mieszkać\nw tym domu moich rodziców\ngdzie wszystko jest prawdziwe\ni nic nie jest możliwe`,
];

function loadSamplePoems(count: number = 5): string[] {
  const shuffled = [...SAMPLE_POEMS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export async function handle(req:Request){
  if(req.method!=='POST')return new Response(null,{status:405});
  if(!hasGatewayIdentity())return Response.json({error:'Brak konfiguracji AI.'},{status:503});
  const data=await smallJson(req),topic=data?.topic;
  if(typeof topic!=='string'||!topic.trim()||topic.length>2400)return Response.json({error:'Podaj krótszy temat.'},{status:400});
  return freeText(buildSystemPrompt(loadSamplePoems(2)),[{role:'user',content:topic}],700,req.signal);
}

export default nodeHandler(handle);
