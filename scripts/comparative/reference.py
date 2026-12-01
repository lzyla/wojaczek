"""Rebuild the documented Polish poetry comparison sample from Wolne Lektury XML."""
import hashlib
import json
import re
import xml.etree.ElementTree as ET
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen

import spacy

ROOT = Path(__file__).resolve().parents[2]
BOOKS = ['milobedzka-pokrewne', 'kornhauser-zjadacze-kartofli-cykl', 'sommer-pamiatki-po-nas']
SKIP = {'pa', 'pe', 'pr', 'pt', 'motyw', 'begin', 'end'}


def prose(node):
    if node.tag in SKIP:
        return ''
    return (node.text or '') + ''.join(prose(c) + (c.tail or '') for c in node)


def retrieve(item):
    url = 'https://wolnelektury.pl/media/book/xml/' + item['slug'] + '.xml'
    with urlopen(url, timeout=40) as stream:
        raw = stream.read()
    root = ET.fromstring(raw)
    pieces = [prose(n) for n in root.iter() if n.tag in ('strofa', 'akap', 'akap_cd')]
    body = '\n'.join(re.sub(r'/\s*\n', '\n', s) for s in pieces).strip()
    if not body:
        with urlopen(item['href'], timeout=40) as stream:
            children = json.load(stream)['children']
        if not children:
            raise ValueError(url)
        return [entry for child in children for entry in retrieve(dict(child, volume=item['volume']))]
    return [(dict(title=item['title'], author=item['author'], volume=item['volume'], url=item['url'],
                xml_sha256=hashlib.sha256(raw).hexdigest()), body)]


def build():
    items = []
    for book in BOOKS:
        with urlopen('https://wolnelektury.pl/api/books/' + book + '/', timeout=40) as stream:
            meta = json.load(stream)
        items.extend(dict(child, volume=meta['title']) for child in meta['children'])
    nlp = spacy.load('pl_core_news_sm')
    with ThreadPoolExecutor(max_workers=4) as pool:
        docs = [doc for group in pool.map(retrieve, items) for doc in group]
    records = []
    for (record, _), doc in zip(docs, nlp.pipe(body for _, body in docs)):
        words = [w for w in doc if w.is_alpha]
        assert words
        records.append(dict(record, tokens=len(words), forms=Counter(w.text.lower() for w in words),
                            lemmas=Counter(w.lemma_.lower() for w in words)))
    digest = hashlib.sha256(''.join(i['xml_sha256'] for i in records).encode()).hexdigest()
    result = dict(analysis_id='reference', analysis_version='1.0.0', corpus_version=digest,
                  unit='poem', parameters={'books': BOOKS}, dependencies={'spacy': spacy.__version__, 'pl_core_news_sm': nlp.meta['version']},
                  methodology_reference='Wolne Lektury XML', validation='Separate poems, stanza and paragraph text only', results=records)
    (ROOT/'public/research/v2/reference.json').write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')))


if __name__ == '__main__':
    build()
