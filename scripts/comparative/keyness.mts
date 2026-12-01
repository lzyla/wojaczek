import { readFileSync, writeFileSync } from 'node:fs';
import { keyness } from '../../src/modules/datamining/research/keyness.ts';

const read = (file:string) => JSON.parse(readFileSync('public/research/'+file+'.json','utf8'));
const target=read('v1/index'), reference=read('v2/reference');
for (const representation of ['forms','lemmas'] as const) {
  for (const docs of [true,false]) {
    const unit=docs ? 'poem' : 'token';
    const result={analysis_id:'keyness',analysis_version:'1.0.0',corpus_version:target.sha256,unit,
      parameters:{representation,reference_version:reference.corpus_version},
      dependencies:reference.dependencies,methodology_reference:'G², log ratio, BH, DP',
      validation:'Full union vocabulary; pooled and document prevalence contrasts',
      results:keyness(target.poems,reference.results,representation,docs)};
    writeFileSync('public/research/v2/keyness-'+representation+'-'+unit+'.json',JSON.stringify(result));
  }
}
