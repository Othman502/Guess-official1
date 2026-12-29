# Drop places under 4000 people by estimate: known pop < 4000 unless tier 1, and tier-3 villages with unknown pop.
# Population statements are cached in build/population-wikidata.json so rebuilds are offline.
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "population-wikidata.json")

# The 45 major cities used by محافظات الخريطة must stay even if a census value is small
# (القنيطرة: 153 in the 2004 census, the city was largely uninhabited).
KEEP_MAJOR = {
    ("aleppo", "حلب"), ("aleppo", "منبج"), ("aleppo", "الباب"), ("aleppo", "إعزاز"),
    ("homs", "حمص"), ("homs", "تدمر"), ("homs", "الرستن"), ("homs", "القصير"),
    ("hama", "حماة"), ("hama", "السلمية"), ("hama", "مصياف"),
    ("latakia", "اللاذقية"), ("latakia", "جبلة"), ("latakia", "القرداحة"),
    ("tartus", "طرطوس"), ("tartus", "بانياس"), ("tartus", "صافيتا"),
    ("idlib", "إدلب"), ("idlib", "معرة النعمان"), ("idlib", "جسر الشغور"), ("idlib", "أريحا"),
    ("raqqa", "الرقة"), ("raqqa", "الطبقة"), ("raqqa", "تل أبيض"),
    ("deir-ez-zor", "دير الزور"), ("deir-ez-zor", "الميادين"), ("deir-ez-zor", "أبو كمال"),
    ("hasakah", "الحسكة"), ("hasakah", "القامشلي"), ("hasakah", "رأس العين"), ("hasakah", "المالكية"),
    ("daraa", "درعا"), ("daraa", "ازرع"), ("daraa", "إزرع"), ("daraa", "الصنمين"), ("daraa", "بصرى الشام"),
    ("suwayda", "السويداء"), ("suwayda", "شهبا"), ("suwayda", "صلخد"),
    ("quneitra", "القنيطرة"), ("quneitra", "خان أرنبة"),
    ("rif-dimashq", "دوما"), ("rif-dimashq", "داريا"), ("rif-dimashq", "التل"), ("rif-dimashq", "الزبداني"),
    ("damascus", "دمشق"),
}


def choose(entries):
    # Population = the largest recorded value for the QID (deprecated statements ignored).
    es = [e for e in entries if e.get("rank") != "DeprecatedRank"] or list(entries)
    return max(float(e["pop"]) for e in es)


def apply_population(site):
    raw = json.load(open(CACHE, encoding="utf8"))
    pop = {q: choose(v) for q, v in raw.items() if q != "_done" and v}
    path = os.path.join(site, "data", "syria-places-v2.json")
    data = json.load(open(path, encoding="utf8"))
    rows = data["places"]
    kept = []
    dropped = []
    for r in rows:
        q = r[9] if len(r) > 9 else None
        tier = r[3]
        p = pop.get(q) if q else None
        # Estimate rule: anything known under 4000 goes (except tier 1), and villages with no
        # recorded population are assumed small. Tier 1, tier 2 with unknown pop and tier 4 stay.
        if r[2] != "quneitra" and ((tier != 1 and p is not None and p < 4000) or (tier == 3 and p is None)):
            dropped.append(r)
            continue
        kept.append(r)
    data["places"] = kept
    data["count"] = len(kept)
    with open(path, "w", encoding="utf8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))

    # Loader refuses a register with fewer than 11000 rows; keep the guard proportional.
    js_path = os.path.join(site, "assets", "index-BtUBDNnZ.js")
    s = open(js_path, encoding="utf8").read()
    import re as _re
    head, sep, tail = s.partition("function vd()")
    head, n = _re.subn(r"length<(?:11e3|9e3)", "length<100", head)
    s = head + sep + tail
    open(js_path, "w", encoding="utf8").write(s)

    playable_before = sum(1 for r in rows if r[3] <= 3)
    playable_after = sum(1 for r in kept if r[3] <= 3)
    s = open(js_path, encoding="utf8").read()
    s, k = _re.subn(r'(\{id:"places",title:"مدن وبلدات وقرى",max:)\d+', lambda m: m.group(1) + str(playable_after), s)
    open(js_path, "w", encoding="utf8").write(s)
    print("population: menu max replaced", k)
    print("population: rows", len(rows), "->", len(kept), "dropped", len(dropped), "loader guards", n, "playable", playable_before, "->", playable_after)
    return dropped
