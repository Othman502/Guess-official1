# Merge tap-the-place into map game, remove tap card and geographic order, expand nearest options, quick access.
import json, math, os, re

def _hav(a, b):
    R = 6371.0
    la1, lo1 = math.radians(a[0]), math.radians(a[1])
    la2, lo2 = math.radians(b[0]), math.radians(b[1])
    h = math.sin((la2-la1)/2)**2 + math.cos(la1)*math.cos(la2)*math.sin((lo2-lo1)/2)**2
    return 2*R*math.asin(math.sqrt(h))

def apply_near(site):
    path = os.path.join(site, "data", "syria-extra-quizzes.json")
    data = json.load(open(path, encoding="utf8"))
    coords = {}
    for x in data["مدن وبلدات وقرى"] + data["اضغط المكان الصح على الخريطة"]:
        name = x.get("place") or x.get("target")
        if name and "lat" in x:
            coords.setdefault(name, (x["lat"], x["lon"]))
    pool = sorted(coords)
    changed = 0
    for q in data["أيهما أقرب؟"]:
        if len(q["choices"]) == 4:
            changed += 1
            continue
        origin = q["from"]
        base = coords[origin]
        correct = q["answer"]
        d_correct = _hav(base, coords[correct])
        chosen = list(q["choices"])
        cands = []
        for name in pool:
            if name in chosen or name == origin:
                continue
            dist = _hav(base, coords[name])
            if dist > d_correct + 8:
                cands.append((dist, name))
        cands.sort()
        extras = []
        if cands:
            extras.append(cands[len(cands)//3][1])
        if len(cands) > 2:
            far = cands[(2*len(cands))//3][1]
            if far not in extras:
                extras.append(far)
        for _, name in cands:
            if len(extras) >= 2:
                break
            if name not in extras:
                extras.append(name)
        if len(extras) < 2:
            raise SystemExit("near: not enough distractors for " + origin)
        choices = chosen + extras[:2]
        distmap = {name: round(_hav(base, coords[name]), 1) for name in choices}
        rot = changed % 4
        ordered = choices[rot:] + choices[:rot]
        ds = sorted(distmap[n] for n in ordered)
        if ds[0] == ds[1]:
            raise SystemExit("near: tie " + origin)
        closest = min(ordered, key=lambda n: distmap[n])
        if closest != correct:
            raise SystemExit("near: wrong closest %s %s" % (origin, closest))
        q["choices"] = ordered
        q["distancesKm"] = {n: distmap[n] for n in ordered}
        parts = "، ".join(ordered[:-1]) + " أم " + ordered[-1]
        q["q"] = "أيّها أقرب إلى " + origin + ": " + parts + "؟"
        bits = [n + " حوالي " + str(int(round(distmap[n]))) + " كم" for n in ordered]
        q["fact"] = "المسافة من " + origin + " إلى " + "، وإلى ".join(bits) + " (مسافة الدائرة العظمى)."
        changed += 1
    json.dump(data, open(path, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print("near: expanded", changed)
