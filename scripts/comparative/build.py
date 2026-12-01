"""Compute the versioned comparative edition from the reader's verified annotations."""
import difflib
import json
import re
from collections import Counter
from random import Random
from itertools import chain, combinations
from pathlib import Path
from statistics import mean

import numpy as np
from metrics import diversity
from language import counts, pool, score

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT/'public/research/v1'
OUT = ROOT/'public/research/v2'
LIT = ROOT/'src/modules/literature'
SEED = 20261201
index = json.loads((SRC/'index.json').read_text())
profiles = index['poems']
ids = [p['id'] for p in profiles]
volumes = json.loads((LIT/'volumeContents.json').read_text())
editions = json.loads((LIT/'editions.json').read_text())
volumes.append(dict(title='Nie te czasy. Utwory nieznane (2016)', items=sorted(
    [e for e in editions if e['source']=='ntc'], key=lambda e:e['page'])))
groups = {v['title']:[i['id'] for i in v['items'] if i['id'] in ids] for v in volumes}
annotations = {i:json.loads((SRC/'poems'/f'{i}.json').read_text()) for i in ids}
forms = {i:[[t['form'].lower() for t in line['tokens'] if t['word']] for line in doc] for i,doc in annotations.items()}
flat = {i:list(chain.from_iterable(doc)) for i,doc in forms.items()}
lemmas = {i:[t['lemma'].lower() for line in doc for t in line['tokens'] if t['word']] for i,doc in annotations.items()}
version = index['sha256']


def dump(name, results, unit, parameters, reference, validation):
    payload = dict(analysis_id=name.split('/')[0], analysis_version='1.0.0', corpus_version=version,
                   unit=unit, parameters=parameters, dependencies={'annotations': index['version'], 'numpy':np.__version__},
                   methodology_reference=reference, validation=validation, results=results)
    path = OUT/(name+'.json')
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':'),allow_nan=False))


def lexical():
    result = {}
    for unit, docs in [('forms',flat),('lemmas',lemmas)]:
        poems = {i:[diversity(w[:max(1,len(w)*part//4)]) for part in (1,2,3,4)] for i,w in docs.items()}
        aggregates = {}
        rng = np.random.default_rng(SEED)
        for group, members in {'*':ids,**groups}.items():
            tokens = list(chain.from_iterable(docs[i] for i in members))
            micro = [diversity(tokens[:max(1,len(tokens)*part//4)]) for part in (1,2,3,4)]
            macro, intervals, eligible = [], [], []
            for j in range(6):
                vals = [poems[i][-1][j] for i in members if poems[i][-1][j] is not None]
                eligible.append(len(vals))
                macro.append(mean(vals) if vals else None)
                intervals.append(np.quantile(rng.choice(vals,(1000,len(vals))).mean(axis=1),[.025,.975]).tolist() if vals else None)
            aggregates[group] = dict(micro=micro,macro=macro,ci=intervals,eligible=eligible)
        result[unit]=dict(poems=poems,groups=aggregates)
    dump('diversity',result,'poem, volume, corpus',dict(window=25, draw=25, mtld_threshold=.72,seed=SEED,bootstrap=1000),
         'McCarthy & Jarvis 2010','Prefix truncation 25/50/75/100%; percentile intervals on eligible poem means')
    return result


def review_sample():
    rng=Random(SEED)
    members=list(groups.values())
    assigned=set(chain.from_iterable(members))
    members.append([i for i in ids if i not in assigned])
    chosen=[]
    for group in members:
        choices=sorted(set(group)-set(chosen))
        chosen.extend(rng.sample(choices,min(3,len(choices))))
    chosen.extend(rng.sample(sorted(set(ids)-set(chosen)),30-len(chosen)))
    result=[]
    for i in chosen:
        result.append(dict(id=i,lines=[dict(raw=l['raw'],text=l['text'],
            tokens=[dict(form=t['form'],automatic_lemma=t['lemma'],automatic_pos=t['pos'],reviewed_lemma=None,reviewed_pos=None)
                    for t in l['tokens']],reviewed_segmentation=None) for l in annotations[i]],metadata_review=None))
    dump('review-sample',result,'poem, line, token',dict(n=30,seed=SEED),'Local validation protocol',
         'Unreviewed sample. Each annotator completes a separate copy before adjudication.')


def predictive():
    grams = {i:set(zip(words,words[1:],words[2:])) for i,words in flat.items()}
    excluded = {i:{i} for i in ids}
    for a,b in combinations(ids,2):
        overlap=len(grams[a]&grams[b])
        if flat[a]==flat[b] or (overlap>=5 and overlap/min(len(grams[a]),len(grams[b])) >= .50):
            excluded[a].add(b)
            excluded[b].add(a)
    models = {i:counts(lines) for i,lines in forms.items()}
    entire = pool(models.values())
    totals = {g:pool(models[i] for i in members) for g,members in groups.items()}
    audit = []
    summary = {k:[] for k in ['*',*groups]}
    for i in ids:
        held = pool(models[j] for j in sorted(excluded[i]))
        whole = score(forms[i], entire, held)
        sums = lambda lines: [sum(w[model] for row in lines for w in row) for model in (0,1)]
        global_sum = sums(whole)
        summary['*'].append((len(flat[i]),global_sum))
        if ids.index(i) % 13 == 0:
            with_self = sums(score(forms[i],entire,(Counter(),Counter())))
            audit.append(dict(id=i,n=len(flat[i]),heldout=global_sum,in_sample=with_self))
        local = {}
        for g,members in groups.items():
            if i in members:
                omit = excluded[i].intersection(members)
                local_score = score(forms[i],totals[g],pool(models[j] for j in sorted(omit)))
                local[g]=dict(training=len(members)-len(omit), lines=local_score)
                summary[g].append((len(flat[i]),sums(local_score)))
        dump('surprisal/'+i, dict(excluded=sorted(excluded[i]),training=len(ids)-len(excluded[i]),globalLines=whole,local=local),
             'token',dict(model=['byte-order1-v1','byte-order3-v1'],tokenizer='UTF-8 lowercase alphabetic words + space v1',
                          context='continuous preceding bytes within poem',alpha=.5,backoff=8),
             '10.18653/v1/2024.ml4al-1.25','Leave out the poem and close trigram matches from both models')
    averages = {}
    for group,rows in summary.items():
        n=sum(row[0] for row in rows)
        averages[group]=dict(tokens=n,poems=len(rows),
            micro=[sum(x[k] for _,x in rows)/n for k in (0,1)],
            macro=[mean(x[k]/size for size,x in rows) for k in (0,1)])
    dump('language-validation',dict(aggregates=averages,comparison=audit),'corpus, volume, poem',
         dict(control='every 13th source ID',unit='bits',order=[1,3]),'10.18653/v1/2024.ml4al-1.25',
         'Compare scoring with the test text present vs held out; cohort token-weighted and poem-weighted means')


def normalise(rows):
    norms=np.linalg.norm(rows,axis=1,keepdims=True)
    return rows/np.maximum(norms,1e-12)


def relational():
    vocab=sorted(set(chain.from_iterable(p['lemmas'] for p in profiles)))
    matrix=np.array([[p['lemmas'].get(w,0) for w in vocab] for p in profiles],dtype=float)
    matrix=np.log1p(matrix)*np.log((len(ids)+1)/(1+(matrix>0).sum(axis=0)))
    def similarities(columns):
        x=normalise(columns)
        values,vectors=np.linalg.eigh(x@x.T)
        latent=normalise(vectors[:,-24:]*np.sqrt(np.maximum(values[-24:],0)))
        direct=latent@latent.T
        # The two texts being compared are removed from the anchor set.
        squares=np.sum(direct**2,axis=1)-1
        denom=np.sqrt(np.maximum(squares[:,None]-direct**2,1e-12)*np.maximum(squares[None,:]-direct**2,1e-12))
        rel=np.clip((direct@direct.T-2*direct)/denom,-1,1)
        np.fill_diagonal(rel,1)
        return direct,rel
    direct,rel=similarities(matrix)
    ranked=np.argsort(-rel,axis=1)
    neighbours=[[j for j in row if j!=i][:10] for i,row in enumerate(ranked)]
    rng=np.random.default_rng(SEED)
    overlaps=np.zeros(len(ids))
    for _ in range(12):
        _, alternative=similarities(matrix[:,rng.integers(0,len(vocab),len(vocab))])
        for i,row in enumerate(np.argsort(-alternative,axis=1)):
            overlaps[i]+=len(set(neighbours[i]) & set(j for j in row[:11] if j!=i))/10 if i in row[:11] else len(set(neighbours[i]) & set(row[:10]))/10
    # Agglomerative average linkage over the second-order distances.
    distances=1-rel.copy()
    np.fill_diagonal(distances,np.inf)
    clusters={i:[i] for i in range(len(ids))}
    while len(clusters)>8:
        a,b=np.unravel_index(distances.argmin(),distances.shape)
        weight=len(clusters[a])/(len(clusters[a])+len(clusters[b]))
        with np.errstate(invalid='ignore'):
            merged=weight*distances[a]+(1-weight)*distances[b]
        distances[a,:]=distances[:,a]=merged
        distances[b,:]=distances[:,b]=np.inf
        distances[a,a]=np.inf
        clusters[a]+=clusters.pop(b)
    labels={i:k+1 for k,members in enumerate(clusters.values()) for i in members}
    dump('profiles',{name:dict(cluster=labels[i],stability=round(overlaps[i]/12,4),pairs=[
        [ids[j],round(float(direct[i,j]),4),round(float(rel[i,j]),4)] for j in neighbours[i]]) for i,name in enumerate(ids)},
        'poem',dict(lsa=24,clusters=8,seed=SEED,bootstrap=12),'10.18653/v1/W19-2511',
        'Mean overlap of ten nearest relational neighbours over vocabulary bootstrap draws')


def axes():
    features=['words/line','words SD','syllables/line','syllables SD','punctuation','crossing','NOUN','VERB','ADJ','PRON','ADV','negation']
    x=np.array([p['structure']+[p['pos'].get(k,0)/p['tokens'] for k in features[6:11]]+[p['lemmas'].get('nie',0)/p['tokens']] for p in profiles])
    def fit(sample):
        z=(sample-sample.mean(0))/sample.std(0)
        _,singular,vt=np.linalg.svd(z,full_matrices=False)
        return vt[:2],singular[:2]**2/(singular**2).sum(),z@vt[:2].T
    axes,variance,scores=fit(x)
    rng=np.random.default_rng(SEED)
    draws=[]
    for _ in range(200):
        component,_,_=fit(x[rng.choice(len(x),round(.85*len(x)),replace=False)])
        draws.append(component*np.sign((component*axes).sum(1))[:,None])
    bounds=np.quantile(draws,[.025,.975],axis=0)
    length=[p['tokens'] for p in profiles]
    dump('pca',dict(features=features,loadings=axes.tolist(),intervals=bounds.tolist(),variance=variance.tolist(),
        length=[np.corrcoef(length,s)[0,1] for s in scores.T],scores=dict(zip(ids,scores.tolist()))),
        'poem',dict(axes=2,resamples=200,seed=SEED),'10.12697/smp.2025.12.2.02',
        'Standardised PCA; 85% poem subsamples; sign-aligned coefficients and correlation with token count')


def chronology():
    dates={v:int(m[1]) for v in groups if (m:=re.search(r'\((\d{4})\)',v))}
    profile_by_id={p['id']:p for p in profiles}
    measures={'words/line':lambda p:p['structure'][0],'punctuation':lambda p:p['structure'][4],
              'negation':lambda p:p['lemmas'].get('nie',0)/p['tokens']}
    result=[]
    rng=np.random.default_rng(SEED)
    for name,metric in measures.items():
        points=[]
        time,values=[],[]
        for volume,year in dates.items():
            sample=[metric(profile_by_id[i]) for i in groups[volume]]
            time.extend([year]*len(sample))
            values+=sample
            ci=np.quantile(rng.choice(sample,(1000,len(sample))).mean(axis=1),[.025,.975])
            points.append(dict(volume=volume,year=year,n=len(sample),mean=mean(sample),ci=ci.tolist()))
        centered=np.asarray(time)-np.mean(time)
        y=np.array(values)
        slope=float(centered@y/(centered@centered))
        null=[abs(centered@rng.permutation(y)/(centered@centered)) for _ in range(9999)]
        p=(1+sum(v>=abs(slope)-1e-14 for v in null))/10000
        result.append(dict(name=name,slope=slope,p=p,points=points))
    q=1
    for rank,row in reversed(list(enumerate(sorted(result,key=lambda r:r['p']),1))):
        q=min(q,row['p']*len(result)/rank)
        row['q']=q
    dump('chronology',result,'publication year',dict(permutations=9999,bootstrap=1000,seed=SEED),
         '10.18653/v1/W19-4727','Two-sided permutation test, BH over three slopes, poem bootstrap within volumes')


def collations():
    # Hand-selected parallel transcriptions with matching title and substantial textual overlap.
    pairs=['krzyz','prosba','ulica','katalog','zapis-z-podziemia','moj-slownik','piec-zdan-o-wlosach','musi-byc-ktos']
    result=[]
    for a in pairs:
        b=a+'-2'
        def tokens(doc):
            return [(t.group(),n+1) for n,l in enumerate(doc) for t in re.finditer(r'\w+|[^\w\s]',l['text'])]
        left,right=tokens(annotations[a]),tokens(annotations[b])
        seq=lambda items:[x for x,_ in items]
        changes=[]
        for op,i,j,k,l in difflib.SequenceMatcher(None,seq(left),seq(right),autojunk=False).get_opcodes():
            if op=='equal':
                for (word,la),(_,lb) in zip(left[i:j],right[k:l]):
                    if la!=lb and (not changes or changes[-1].get('aLine')!=la or changes[-1].get('bLine')!=lb):
                        changes.append(dict(type='line',a=word,b=word,aLine=la,bLine=lb))
                continue
            x,y=seq(left[i:j]),seq(right[k:l])
            kind=op
            if all(not re.search(r'\w',w) for w in x+y): kind='punct'
            elif [s.casefold() for s in x]==[s.casefold() for s in y]: kind='case'
            changes.append(dict(type=kind,a=' '.join(x),b=' '.join(y),
                                aLine=left[min(i,len(left)-1)][1],bLine=right[min(k,len(right)-1)][1]))
        for rem in [c for c in changes if c['type']=='delete']:
            inserted=[c for c in changes if c['type']=='insert' and c['b']==rem['a']]
            if len(inserted)==1 and seq(left).count(rem['a'])==seq(right).count(rem['a'])==1:
                rem['type']='move'
                rem.update(b=inserted[0]['b'],bLine=inserted[0]['bLine'])
                changes.remove(inserted[0])
        result.append(dict(work_id=a,witnesses=[a,b],changes=changes))
    dump('collation',result,'work × witness',dict(tokenizer='word or punctuation; case preserved'),
         '10.6092/issn.2532-8816/12627','Selected transcript pairs; editorial verification of print and manuscript witnesses pending')


if __name__=='__main__':
    lexical()
    predictive()
    relational()
    axes()
    chronology()
    collations()
    review_sample()
