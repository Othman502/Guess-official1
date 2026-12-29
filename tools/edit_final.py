p='build/step_final.py'
s=open(p,encoding='utf8').read()
anchor='    print("final fixes applied;'
add='''    js_path = os.path.join(site, "assets", "index-BtUBDNnZ.js")
    js = open(js_path, encoding="utf8").read()
    old = "e.hubView===`governorates`&&e.gov.phase===`play`)}"
    new = "e.hubView===`governorates`&&e.gov.phase===`play`&&e.gov.mode!==`map`)}"
    if new not in js:
        if js.count(old) != 1:
            raise SystemExit("final: ii anchor %d" % js.count(old))
        js = js.replace(old, new)
        open(js_path, "w", encoding="utf8").write(js)
'''
if 'ii anchor' not in s:
    s=s.replace(anchor, add+anchor,1)
open(p,'w',encoding='utf8').write(s)
print('ok')
