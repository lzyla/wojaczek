import type { Counts } from './measures';

export type Representation = 'forms' | 'lemmas';
export interface CountDoc { tokens: number; forms: Counts; lemmas: Counts }
export const count = (doc: CountDoc, unit: Representation, word: string) => Object.hasOwn(doc[unit], word) ? doc[unit][word] : 0;

function totals(docs: CountDoc[], unit: Representation) {
  const sums = new Map<string, number>(), frequencies = new Map<string, number>();
  let tokens = 0;
  for (const doc of docs) {
    tokens += doc.tokens;
    for (const [word,n] of Object.entries(doc[unit])) {
      sums.set(word, (sums.get(word) ?? 0) + n);
      frequencies.set(word,(frequencies.get(word) ?? 0)+1);
    }
  }
  return { sums, frequencies, tokens };
}

export function deviance(a: number, n: number, b: number, m: number) {
  const ratio = (a+b)/(n+m);
  const observed = [a,n-a,b,m-b], expected = [n*ratio,n*(1-ratio),m*ratio,m*(1-ratio)];
  return Math.max(0,2*observed.reduce((s,v,i)=>s+(v ? v*Math.log(v/expected[i]) : 0),0));
}

// Complementary error function for the chi-square(1) upper tail.
function chiSquareTail(g: number) {
  if (!g) return 1;
  const x = Math.sqrt(g/2), t = 1/(1+.5*x);
  const coefficients = [.17087277,-.82215223,1.48851587,-1.13520398,.27886807,-.18628806,.09678418,.37409196,1.00002368];
  return Math.min(1,t*Math.exp(-x*x-1.26551223+t*coefficients.reduce((v,c)=>v*t+c,0)));
}

export function keyness(target: CountDoc[], reference: CountDoc[], unit: Representation, documents: boolean) {
  const w = totals(target,unit), r = totals(reference,unit);
  const n = documents ? target.length : w.tokens, m = documents ? reference.length : r.tokens;
  const coverage = new Map<string,number>();
  for (const doc of target) {
    for (const [word,hits] of Object.entries(doc[unit])) {
      coverage.set(word,(coverage.get(word) ?? 0)+Math.min(hits/w.sums.get(word)!,doc.tokens/w.tokens));
    }
  }
  const rows = [...new Set([...w.sums.keys(),...r.sums.keys()])].map(word => {
    const targetCount=w.sums.get(word) ?? 0, referenceCount=r.sums.get(word) ?? 0;
    const df=w.frequencies.get(word) ?? 0, refDf=r.frequencies.get(word) ?? 0;
    const a=documents ? df : targetCount, b=documents ? refDf : referenceCount;
    const g=deviance(a,n,b,m), p=chiSquareTail(g);
    const effect=Math.log2(((a+.5)/(n+1))/((b+.5)/(m+1)));
    return {word,targetCount,referenceCount,targetPm:targetCount*1e6/w.tokens,refPm:referenceCount*1e6/r.tokens,
      df,refDf,dp:df ? Math.max(0,1-coverage.get(word)!) : null,g,p,q:1,effect};
  }).sort((a,b)=>a.p-b.p || b.g-a.g || a.word.localeCompare(b.word,'pl'));
  let q=1;
  for (let i=rows.length-1;i>=0;i--) {
    q=Math.min(q,rows[i].p*rows.length/(i+1));
    rows[i].q=q;
  }
  return rows;
}

export function dispersion(docs: CountDoc[], unit: Representation, term: string, draws=1000) {
  const matches=docs.map(d=>count(d,unit,term));
  function estimate(indices: number[]) {
    let n=0,hits=0,df=0;
    for (const i of indices) { n+=docs[i].tokens; hits+=matches[i]; if(matches[i]) df++; }
    const dp=hits ? .5*indices.reduce((s,i)=>s+Math.abs(matches[i]/hits-docs[i].tokens/n),0) : null;
    return {df:df/indices.length,dp};
  }
  const indices=docs.map((_,i)=>i);
  const observed=estimate(indices), dp:number[]=[], prevalence:number[]=[];
  let seed=20261201;
  for(let b=0;b<draws;b++) {
    for(let i=0;i<indices.length;i++) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      indices[i]=Math.floor(seed/4294967296*docs.length);
    }
    const draw=estimate(indices);
    prevalence.push(draw.df);
    if(draw.dp!==null) dp.push(draw.dp);
  }
  const ci=(values:number[])=>{
    values.sort((a,b)=>a-b);
    return values.length ? [.025,.975].map(p=>values[Math.floor((values.length-1)*p)]) : null;
  };
  return {...observed,dfCI:ci(prevalence),dpCI:ci(dp),usable:dp.length};
}
