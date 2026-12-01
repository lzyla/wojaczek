"""Word-order-sensitive diversity metrics with explicit short-sample rules."""
from collections import Counter
from math import comb
from statistics import mean


def mtld_direction(words):
    types, length, factors = set(), 0, 0.
    for word in words:
        types.add(word)
        length += 1
        if len(types) / length <= .72:
            factors += 1
            types.clear()
            length = 0
    if length:
        factors += (1 - len(types) / length) / .28
    return len(words) / factors if factors > 0 else None


def diversity(words):
    n = len(words)
    counts = Counter(words)
    mtld = [mtld_direction(words), mtld_direction(words[::-1])] if n >= 50 else []
    hdd = mattr = None
    if n >= 25:
        total = comb(n, 25)
        hdd = sum(types * (1 - comb(n-f, 25) / total) for f, types in Counter(counts.values()).items()) / 25
    if n >= 50:
        window = Counter(words[:25])
        total_types = len(window)
        for previous, following in zip(words, words[25:]):
            window[previous] -= 1
            if not window[previous]:
                del window[previous]
            window[following] += 1
            total_types += len(window)
        mattr = total_types / ((n-24)*25)
    return [n, len(counts), len(counts)/n if n else None,
            mean(mtld) if mtld and None not in mtld else None, hdd, mattr]
