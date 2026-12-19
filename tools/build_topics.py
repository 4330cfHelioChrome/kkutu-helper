#!/usr/bin/env python3
"""Builds topics.json from topics_a/b/c.py. Run from the repo root: python3 tools/build_topics.py"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import topics_a, topics_b, topics_c, topics_d

# words that were typed by mistake / do not belong to the topic
REMOVE = {'동물': {'곰팡이', '강아지풀', '하마새끼', '늑대개', '오랑', '새끼양', '장수하늘소', '곰팡'}}

out = []
for mod in (topics_a, topics_b, topics_c, topics_d):
    for name, (aliases, ko, en) in mod.T.items():
        kos = []
        for w in ko.split():
            if w in REMOVE.get(name, ()) or not re.fullmatch(r'[가-힣]+', w) or w in kos:
                continue
            kos.append(w)
        ens = []
        for w in en.split():
            w = w.lower()
            if re.fullmatch(r'[a-z]{2,}', w) and w not in ens:
                ens.append(w)
        out.append({'name': name, 'aliases': aliases, 'ko': kos, 'en': ens})
json.dump({'version': 1, 'topics': out}, open('topics.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'topics,', sum(len(t['ko']) for t in out), 'ko words,', sum(len(t['en']) for t in out), 'en words')
