"""Held-out causal byte models. Fixed vocabulary avoids test-vocabulary leakage."""
from collections import Counter
from math import log2

START = b'\x00\x00\x00'


def stream(lines):
    history = START
    for line in lines:
        for word in line:
            events = []
            for byte in word.encode('utf-8') + b' ':
                sequence = history + bytes([byte])
                events.append(sequence)
                history = sequence[1:]
            yield events


def counts(lines):
    events, contexts = Counter(), Counter()
    for word in stream(lines):
        for sequence in word:
            for n in range(1, 5):
                part = sequence[-n:]
                events[part] += 1
                contexts[part[:-1]] += 1
    return events, contexts


def pool(models):
    result = Counter(), Counter()
    for events, contexts in models:
        result[0].update(events)
        result[1].update(contexts)
    return result


def score(lines, trained, heldout):
    """Deduct held-out counts without modifying the shared training tables."""
    cache = {}
    def bits(seq):
        if seq not in cache:
            unigram = seq[-1:]
            p = (trained[0][unigram]-heldout[0][unigram]+.5)/(trained[1][b'']-heldout[1][b'']+128)
            values = []
            for n in (2, 3, 4):
                part = seq[-n:]
                p = (trained[0][part]-heldout[0][part]+8*p)/(trained[1][part[:-1]]-heldout[1][part[:-1]]+8)
                if n != 3:
                    values.append(-log2(p))
            cache[seq] = values
        return cache[seq]
    words = iter(stream(lines))
    return [[[round(sum(v), 4) for v in zip(*(bits(seq) for seq in next(words)))] for _ in line] for line in lines]
