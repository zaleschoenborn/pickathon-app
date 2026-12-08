"""Dec 7: wire Copy Review's newest Farm words (Zale 15:22: 'I don't wanna have to rehash it').
  copy_in/day_here_lines_dec07_draft2.csv      -> xp_words map.hoodWords[k].day   (design_neighborhoods-190)
  copy_in/wall_labels_dec07_draft2.csv         -> build_cards[k].wl[year] = [build_name, label]  (-190; Zale approved the voice)
  copy_in/farm_guides_prelineup_dec06_draft5.csv -> farm head/line/closing, guide lines (Art, Drinks, Family, Camping), Art design lines per place, Family at Coyote
Source: Dropbox _catalogs/work/copy_review/ (staged Dec 7 15:30)."""
import csv, json, os
D = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(D, 'copy_in')
rd = lambda f: list(csv.DictReader(open(os.path.join(C, f), encoding='utf-8-sig')))
W = json.load(open(os.path.join(D, 'xp_words.json'), encoding='utf-8')); M = W['map']
B = json.load(open(os.path.join(D, 'build_cards.json'), encoding='utf-8'))
PK = {'courtyard': 'courtyard', 'cherry hill': 'cherryhill', 'paddock': 'paddock', 'market': 'market', 'farmhouse': 'farmhouse', 'grove': 'grove', 'galaxy barn': 'galaxy', 'orchard': 'orchard', 'quail trail': 'quailtrail', 'lush camp': 'lushcamp', 'wild camp': 'wildcamp', 'willow camp': 'willowcamp', 'south camp': 'southcamp', 'the refuge': 'refuge', 'refuge': 'refuge', 'lucky': 'lucky', 'windmill': 'windmill', 'coyote': 'coyote', 'woods': 'woods',
      'cherry-hill': 'cherryhill', 'galaxy-courtyard': 'courtyard', 'lucky-barn': 'lucky', 'curation': 'curation'}
n = {'day': 0, 'wl': 0, 'xp': 0}
for r in rd('day_here_lines_dec07_draft2.csv'):
    k = PK[r['place'].strip().lower()]; M.setdefault('hoodWords', {}).setdefault(k, {})['day'] = r['line'].strip(); n['day'] += 1
for r in rd('wall_labels_dec07_draft2.csv'):
    k = PK.get(r['place_key'], r['place_key']); B.setdefault(k, {}).setdefault('wl', {})[r['year']] = [r['build_name'].strip(), r['label_line'].strip()]; n['wl'] += 1
G = {'Art': 'Architecture'}
for r in rd('farm_guides_prelineup_dec06_draft5.csv'):
    g, key, pk, t = r['guide'], r['key'], r['place_or_kind'], r['text'].strip()
    if g == 'Farm': M[{'farmHead': 'farmHead', 'farmLine': 'farmLine', 'closing': 'themeClosing'}[key]] = t
    elif key == 'guide_line': W['XPD'][G.get(g, g)] = t
    elif g == 'Art' and key == 'design':
        k = PK[pk.split(' · ')[-1].strip().lower()]; W['XPB'].setdefault('Architecture', {})[k] = t
    elif g == 'Family' and key == 'what_happens': W['XPB'].setdefault('Family', {})['coyote'] = t
    elif g == 'Family' and key == 'also_here': M.setdefault('alsoHere', {})['coyote'] = t
    elif g == 'Drinks' and key == 'kinds_line': M['drinksKinds'] = t
    elif g == 'Drinks' and key == 'bar': M.setdefault('barLine', {})[PK[pk.lower()]] = t
    else: continue
    n['xp'] += 1
json.dump(W, open(os.path.join(D, 'xp_words.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(B, open(os.path.join(D, 'build_cards.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(n)
