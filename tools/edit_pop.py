p='build/step_population.py'
s=open(p,encoding='utf8').read()
old_start=s.index('def choose(entries):')
old_end=s.index('def apply_population(site):')
s=s[:old_start]+'''def choose(entries):
    # Population = the largest recorded value for the QID (deprecated statements ignored).
    es = [e for e in entries if e.get("rank") != "DeprecatedRank"] or list(entries)
    return max(float(e["pop"]) for e in es)


'''+s[old_end:]
a='''        if q and q in pop and pop[q] < 2000 and (r[2], r[0]) not in KEEP_MAJOR:
            dropped.append(r)
            continue'''
assert a in s
s=s.replace(a,'''        tier = r[3]
        p = pop.get(q) if q else None
        # Estimate rule: anything known under 4000 goes (except tier 1), and villages with no
        # recorded population are assumed small. Tier 1, tier 2 with unknown pop and tier 4 stay.
        if (tier != 1 and p is not None and p < 4000) or (tier == 3 and p is None):
            dropped.append(r)
            continue''')
b='''    old = "length<11e3"
    n = s.count(old)
    if n:
        s = s.replace(old, "length<9e3")
        open(js_path, "w", encoding="utf8").write(s)'''
assert b in s
s=s.replace(b,'''    import re as _re
    head, sep, tail = s.partition("function vd()")
    head, n = _re.subn(r"length<(?:11e3|9e3)", "length<100", head)
    s = head + sep + tail
    open(js_path, "w", encoding="utf8").write(s)''')
c='''    menu_old = "max:10790"
    s = open(js_path, encoding="utf8").read()
    if menu_old in s and playable_after != 10790:
        s = s.replace(menu_old, "max:%d" % playable_after)
        open(js_path, "w", encoding="utf8").write(s)'''
assert c in s
s=s.replace(c,'''    s = open(js_path, encoding="utf8").read()
    s, k = _re.subn(r'(\\{id:"places",title:"مدن وبلدات وقرى",max:)\\d+', lambda m: m.group(1) + str(playable_after), s)
    open(js_path, "w", encoding="utf8").write(s)
    print("population: menu max replaced", k)''')
s=s.replace("# Drop villages/towns whose Wikidata population (P1082) is known and < 2000.","# Drop places under 4000 people by estimate: known pop < 4000 unless tier 1, and tier-3 villages with unknown pop.")
open(p,'w',encoding='utf8').write(s)
print("edited")
