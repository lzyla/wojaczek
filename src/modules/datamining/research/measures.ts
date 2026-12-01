export type Counts = Record<string, number>;
export interface Profile {
  id: string; title: string; tokens: number; lines: number;
  forms: Counts; lemmas: Counts; pos: Counts; structure: number[];
}
export interface ResearchIndex {
  version: string; sha256: string; model: string; modelVersion: string;
  spacy: string; morfeusz: string; espeak: string; poems: Profile[];
}
export interface Token {
  form: string; lemma: string; pos: string; morph: string; dep: string;
  head: number; index: number; word: boolean; unknown: boolean;
}
export interface Line {
  raw: number; text: string; tokens: Token[]; ending: string; syllables: number;
  wordEnd: string | null; phones: string[]; tags: string[]; crossings: [number, number][];
}
export type SearchTerm = { unit: 'form' | 'lemma'; term: string };
export type Space = 'forms' | 'pos' | 'structure';
export const ordered = (counts: Counts) => Object.entries(counts).sort(([a, x], [b, y]) =>
  y - x || a.localeCompare(b, 'pl'));
export function repetitions(lines: Line[], unit: 'form' | 'lemma', size: number) {
  const found = new Map<string, number[]>();
  lines.forEach((line, i) => {
    const words = line.tokens.filter(token => token.word).map(token => token[unit].toLowerCase());
    for (let j = 0; j + size <= words.length; j++) {
      const phrase = words.slice(j, j + size).join(' ');
      if (!found.has(phrase)) found.set(phrase, []);
      found.get(phrase)!.push(i);
    }
  });
  return [...found].filter(([, hits]) => hits.length > 1)
    .sort(([a, x], [b, y]) => y.length - x.length || a.localeCompare(b, 'pl'));
}

export function rhymes(lines: Line[]) {
  const matches = [];
  let eligible = 0;
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < Math.min(lines.length, i + 5); j++) {
      const a = lines[i], b = lines[j];
      if (!a.phones.length || !b.phones.length || a.wordEnd === b.wordEnd) continue;
      eligible++;
      let shared = 0;
      while (shared < Math.min(a.phones.length, b.phones.length)
        && a.phones.at(-1 - shared) === b.phones.at(-1 - shared)) shared++;
      const similarity = shared / Math.max(a.phones.length, b.phones.length);
      const suffix = b.phones.slice(b.phones.length - shared);
      if (shared < 2 || similarity < 2/3 || !suffix.some(p => /[aeiouɘɨɛɔɑ]/u.test(p))) continue;
      let grammar: number | null = null;
      if (a.tags.length && b.tags.length) {
        grammar = a.tags.some(tag => b.tags.includes(tag))
          ? (a.tags.length === 1 && b.tags.length === 1 ? 100 : 50) : 0;
      }
      matches.push({ i, j, suffix: suffix.join(' '), similarity, grammar });
    }
  }
  return { matches, eligible };
}

export function aggregate(poems: Profile[], id: string, title: string): Profile {
  const total: Profile = { id, title, tokens: 0, lines: 0, forms: {}, lemmas: {}, pos: {}, structure: Array(6).fill(0) };
  for (const p of poems) {
    total.tokens += p.tokens;
    total.lines += p.lines;
    for (const key of ['forms', 'lemmas', 'pos'] as const) {
      for (const [k, n] of Object.entries(p[key])) total[key][k] = (total[key][k] || 0) + n;
    }
    p.structure.forEach((x, i) => { total.structure[i] += x / poems.length; });
  }
  return total;
}

// All vectors in a comparison use the same vocabulary, means and standard deviations.
export function vectorSpace(profiles: Profile[], space: Space, mfw: number, structureNames: string[]) {
  const features = space === 'structure' ? structureNames : ordered(aggregate(profiles, '', '')[space])
    .slice(0, space === 'forms' ? mfw : undefined).map(([key]) => key);
  const vectors = profiles.map(p => features.map((f, j) =>
    space === 'structure' ? p.structure[j] : (p[space][f] || 0) / Math.max(1, p.tokens)));
  for (let j = 0; j < features.length; j++) {
    const avg = vectors.reduce((s, v) => s + v[j], 0) / vectors.length;
    const sd = Math.sqrt(vectors.reduce((s, v) => s + (v[j] - avg) ** 2, 0) / vectors.length);
    vectors.forEach(v => { v[j] = sd > 1e-12 ? (v[j] - avg) / sd : 0; });
  }
  const norms = vectors.map(v => Math.hypot(...v));
  function distance(i: number, j: number) {
    if (i === j) return 0;
    const a = vectors[i], b = vectors[j];
    if (space === 'forms') {
      if (!norms[i] || !norms[j]) return NaN;
      const cosine = a.reduce((s, n, k) => s + n * b[k], 0) / (norms[i] * norms[j]);
      return 1 - Math.min(1, Math.max(-1, cosine));
    }
    return Math.sqrt(a.reduce((s, n, k) => s + (n - b[k]) ** 2, 0) / a.length);
  }
  return { distance, vectors, features };
}

// Keep missing positions fixed by passing only edges between actual neighbours.
export function orderTest(matrix: Float32Array, n: number, edges: number[], draws = 10000) {
  if (n < 3 || !edges.length || matrix.some(x => !Number.isFinite(x))) return null;
  let seed = 20261201;
  const order = Array.from({length:n}, (_,i)=>i);
  const average = () => edges.reduce((s,i)=>s+matrix[order[i]*n+order[i+1]],0)/edges.length;
  const observed = average();
  let asClose = 0, sum = 0;
  const nullValues = new Float64Array(draws);
  for (let k=0; k<draws; k++) {
    for (let i=n-1; i>0; i--) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      const j = Math.floor(seed / 4294967296 * (i+1));
      [order[i],order[j]] = [order[j],order[i]];
    }
    const value = average();
    nullValues[k] = value;
    sum += value;
    if (value <= observed + 1e-12) asClose++;
  }
  const min = nullValues.reduce((m,v)=>Math.min(m,v),observed);
  const max = nullValues.reduce((m,v)=>Math.max(m,v),observed);
  const bins: number[] = Array(24).fill(0);
  for (const v of nullValues) bins[Math.min(23,Math.floor(24*(v-min)/(max-min||1)))]++;
  return { observed, min, max, bins, expected:sum/draws, p:(asClose+1)/(draws+1), pairs:edges.length };
}
