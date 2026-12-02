import { readFileSync, writeFileSync } from 'node:fs';
import { rhymes, vectorSpace, type Line, type ResearchIndex } from '../../src/modules/datamining/research/measures.ts';

import { treeGeometry } from '../../src/modules/datamining/research/fractalGeometry.ts';

const dir = 'src/modules/datamining/research/';
const read = (file:string) => JSON.parse(readFileSync(file, 'utf8'));
const index:ResearchIndex = read('public/research/v1/index.json');
const poemId = 'pewniki';
const lines:Line[] = read('public/research/v1/poems/'+poemId+'.json');
const pairings = rhymes(lines).matches;
const volumes:{title:string;items:{id:string|null}[]}[] = read('src/modules/literature/volumeContents.json');
const poemVolume = volumes.find(v=>v.items.some(p=>p.id===poemId))!;
const volume = volumes.find(v=>v.title==='Sezon (1969)')!;
const members = volume.items.map(item=>index.poems.findIndex(p=>p.id===item.id)).filter(i=>i>=0);
const model=vectorSpace(index.poems,'forms',50,[]);
const distances=members.flatMap(i=>members.map(j=>model.distance(i,j)));
const maxDistance=Math.max(...distances);
const ranking:{results:{q:number;effect:number}[]} = read('public/research/v2/keyness-lemmas-token.json');
const hits=ranking.results.slice(0,150);
const logQ=(q:number)=>-Math.log10(Math.max(q,1e-300));
const maxQ=Math.max(1,...hits.map(r=>logQ(r.q)));
const maxEffect=Math.max(1,...hits.map(r=>Math.abs(r.effect)));
const archive=read('public/analyses/corpus.json');
const branches=treeGeometry(archive.fractal.poemFractals);
const previews={
  fractal:{count:branches.length, paths:branches.filter((_,i)=>i%3===0).map(b=>[b.path,b.color])},
  rhyme:{poemId,group:poemVolume.title,title:index.poems.find(p=>p.id===poemId)!.title,
    ends:lines.slice(0,4).map(l=>l.wordEnd),arcs:pairings.filter(p=>p.j<4).map(p=>[p.i,p.j])},
  matrix:{group:volume.title,size:members.length,
    pixels:Buffer.from(distances.map(d=>Math.round(255*d/maxDistance))).toString('base64')},
  keywords:{points:hits.map(r=>[Math.round(100*r.effect/maxEffect),Math.round(100*logQ(r.q)/maxQ)])},
};
writeFileSync(dir+'featured-previews.json', JSON.stringify(previews)+'\n');

const stanzaCounts=new Map<number,number>();
for(const {id} of archive.poemIndex){
  const count=read('public/analyses/poems/'+id+'.json').metrics?.strophic?.stanzaCount;
  if(Number.isInteger(count) && count>0)stanzaCounts.set(count,(stanzaCounts.get(count)??0)+1);
}
writeFileSync(dir+'archive-stanzas.json',JSON.stringify([...stanzaCounts].sort(([a],[b])=>a-b))+'\n');
