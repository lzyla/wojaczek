"""Rebuild local evidence and corpus profiles. See docs/EKSPLORACJA.md."""
import hashlib
import json
import os
import re
from collections import Counter, defaultdict
from functools import lru_cache
from importlib.metadata import version
from pathlib import Path
from statistics import mean, pstdev

import espeakng_loader
import morfeusz2
import spacy
from phonemizer.backend import EspeakBackend
from phonemizer.backend.espeak.wrapper import EspeakWrapper
from phonemizer.separator import Separator

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/research/v1"
MONTH = r"(?:I{1,3}|IV|V|VI{0,3}|IX|X|XI{1,2}|stycz\w*|lut\w*|marz\w*|marc\w*|kwie\w*|maj\w*|czerw\w*|lip\w*|sierp\w*|wrze\w*|paźdz\w*|listop\w*|grud\w*)"
DATE = re.compile(rf"^(?:\(?19(?:6\d|7[01])(?:[-–](?:19)?\d{{2}})?\)?(?:[, ].*)?|(?:we Wrocławiu,? )?(?:\d{{1,2}}(?:[–/\-]\d{{1,2}})?\s+)?{MONTH}\s+(?:19)?\d{{2}}\b.*)$", re.I)
STRICT = {"case", "amod", "nmod", "obj", "iobj", "det", "nummod", "fixed", "compound"}

def dump(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n")

def source(path):
    title, _, author, blank, body = path.read_text().split("\n", 4)
    assert author == "Rafał Wojaczek" and not blank
    lines = [(i, s) for i, s in enumerate(body.splitlines(), 1) if s.strip()]
    if lines and (lines[0][1].strip().casefold() == title.casefold() and (lines[0][1].isupper() or title.isdecimal()) or lines[0][1].strip() == "* * *"):
        lines.pop(0)
    if path.stem == "piesn-ostateczna" and lines[-1][1] == "369":
        lines.pop()
    while lines and DATE.fullmatch(lines[-1][1].strip()):
        lines.pop()
    return title, lines

def line_ending(text):
    text = text.rstrip('”»")’] ')
    if text.endswith(("...", "…")):
        return "…"
    return text[-1] if text and text[-1] in ".?!,:;–—-" else "∅"

def syllables(word):
    return len(re.findall(r"[aąeęoóuy]|i(?![aąeęoóuy])", word.lower()))

def main():
    (OUT / "poems").mkdir(parents=True, exist_ok=True)
    nlp = spacy.load("pl_core_news_sm", exclude=["ner"])
    morph = morfeusz2.Morfeusz(expand_tags=True)
    os.environ["ESPEAK_DATA_PATH"] = str(espeakng_loader.get_data_path())
    EspeakWrapper.set_library(str(espeakng_loader.get_library_path()))
    voice = EspeakBackend("pl", with_stress=True)

    @lru_cache(None)
    def tags(word):
        analyses = morph.analyse(word)
        last = max((b for _, b, _ in analyses), default=0)
        return sorted({info[2] for a, b, info in analyses if a == 0 and b == last and info[2] not in {"ign", "interp"}})

    @lru_cache(None)
    def tail(word):
        phonemes = voice.phonemize([word], separator=Separator(phone=" ", word="|"))[0].strip(" |").split()
        stress = next((i for i in reversed(range(len(phonemes))) if "ˈ" in phonemes[i]), None)
        return [] if stress is None else [p.strip("ˈˌ") for p in phonemes[stress:]]

    folder = ROOT / "public/wiersze"
    table = []
    postings = defaultdict(dict)
    digest = hashlib.sha256()
    for path in sorted(folder.glob("*.txt")):
        if path.stem == "prawdziwy-bohater-bawi-sie-sam":
            continue
        title, rows = source(path)
        # One parse across lines, with offsets retained into the unchanged source strings.
        doc = nlp(" ".join(text for _, text in rows))
        lex, lemmas, pos = Counter(), Counter(), Counter()
        lines, records, positions = [], {}, {}
        cur, token_index = 0, 0
        for line_idx, (raw, text) in enumerate(rows):
            tokens = []
            while token_index < len(doc) and doc[token_index].idx < cur + len(text):
                tok = doc[token_index]
                token_index += 1
                if tok.is_space:
                    continue
                word = tok.text.isalpha()
                lemma = tok.lemma_.lower() or tok.lower_
                token = dict(form=tok.text, lemma=lemma, pos=tok.pos_, morph=str(tok.morph),
                             dep=tok.dep_, head=tok.head.i, index=tok.i, word=word,
                             unknown=word and not tags(tok.lower_))
                tokens.append(token)
                records[tok.i], positions[tok.i] = token, line_idx
                if word:
                    lex[tok.lower_] += 1
                    lemmas[lemma] += 1
                    pos[tok.pos_] += 1
            words = [t["form"].lower() for t in tokens if t["word"]]
            end = words[-1] if words else None
            lines.append(dict(raw=raw, text=text, tokens=tokens, ending=line_ending(text),
                              syllables=sum(map(syllables, words)), wordEnd=end,
                              phones=tail(end) if end else [], tags=tags(end) if end else [], crossings=[]))
            cur += len(text) + 1
        for idx, token in records.items():
            head = token["head"]
            if head not in positions or token["dep"].split(":")[0] not in STRICT:
                continue
            lo, hi = sorted((positions[idx], positions[head]))
            if hi == lo + 1:
                lines[lo]["crossings"].append([idx, head])
        for i, line in enumerate(lines):
            words = [tok["lemma"] for tok in line["tokens"] if tok["word"]]
            for a, b in set(zip(words, words[1:])):
                postings[a + " " + b].setdefault(path.stem, []).append(i)
        counts = [sum(t["word"] for t in l["tokens"]) for l in lines]
        syl = [l["syllables"] for l in lines]
        profile = [mean(counts), pstdev(counts), mean(syl), pstdev(syl),
                   sum(l["ending"] != "∅" for l in lines)/len(lines),
                   sum(bool(l["crossings"]) for l in lines[:-1])/max(1, len(lines)-1)]
        digest.update(path.name.encode() + b"\0" + path.read_bytes())
        table.append(dict(id=path.stem, title=title, lines=len(lines), tokens=sum(counts),
                          forms=lex, lemmas=lemmas, pos=pos, structure=profile))
        dump(OUT / "poems" / (path.stem + ".json"), lines)
    dump(OUT / "parallels.json", {key: postings[key] for key in sorted(postings) if len(postings[key]) > 1})
    dump(OUT / "index.json", dict(version="1.0", sha256=digest.hexdigest(), model=nlp.meta["name"],
         modelVersion=nlp.meta["version"], spacy=spacy.__version__, morfeusz=version("morfeusz2"),
         espeak=".".join(map(str, voice.version())), poems=table))

if __name__ == "__main__":
    main()
