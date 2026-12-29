# محافظات الخريطة: city dots, mode choice (setup screen + menu chips), helper "حذف ٤ محافظات".
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def apply_mapcity(site):
    js_path = os.path.join(site, "assets", "index-BtUBDNnZ.js")
    s = open(js_path, encoding="utf8").read()
    B = chr(96)
    comp = open(os.path.join(HERE, "mapcity_part1.js"), encoding="utf8").read() + open(os.path.join(HERE, "mapcity_part2.js"), encoding="utf8").read()
    import re as _re
    comp = _re.sub(r"'([^'\\]*)'(\s*:)", lambda m: '"' + m.group(1) + '"' + m.group(2), comp)
    comp = comp.replace("'", B)

    start = s.find("function lmMapRound()")
    end = s.find("function h_({title:e", start)
    if start < 0 or end < 0:
        raise SystemExit("mapcity: anchors missing")
    s = s[:start] + comp + s[end:]

    old = "q.jsx(m_,{map:O,confirmExit:c,soundOn:u,onToggleSound:d,exitPromptNonce:s,"
    if s.count(old) != 1:
        raise SystemExit("mapcity: m_ call %d" % s.count(old))
    s = s.replace(old, "q.jsx(m_,{map:O,confirmExit:c,soundOn:u,onToggleSound:d,exitPromptNonce:s,count:L,onCount:e=>R(e),")

    # Card tap opens the setup screen; the count-chip "ابدأ" starts straight away with the stored mode.
    old = " function normalOpen(card,event){\n   lmMCPending=null;\n   lmMCGovCount=14;\n"
    if s.count(old) != 1:
        raise SystemExit("mapcity: normalOpen %d" % s.count(old))
    s = s.replace(old, " function normalOpen(card,event){\n   lmMCPending=null;\n   lmMCGovCount=10;\n   lmGovQuizSetup=true;\n")

    old = "   if(game.id===\"govquiz\"){\n     lmMCGovCount=count;\n   }"
    if s.count(old) != 1:
        raise SystemExit("mapcity: chip start %d" % s.count(old))
    s = s.replace(old, "   if(game.id===\"govquiz\"){\n     lmMCGovCount=count;\n     lmGovQuizSetup=false;\n   }")

    old = "{id:\"govquiz\",title:\"محافظات الخريطة\",max:oa.length+lmMapCities.length,choices:[5,10,15,20,25,30]}"
    new = "{id:\"govquiz\",title:\"محافظات الخريطة\",max:lmGovModeGet()===\"gov\"?oa.length:oa.length+lmMapCities.length,choices:lmGovModeGet()===\"gov\"?[5,10,oa.length]:[5,10,15,20,25,30]}"
    if s.count(old) != 1:
        raise SystemExit("mapcity: menu def %d" % s.count(old))
    s = s.replace(old, new)
    # games list is memoised with [] deps; make it follow the stored mode on each menu render.
    anchor = "return defs.map(g=>({...g,options:g.choices.filter(n=>n>=5&&n<=Math.min(30,g.max))}));\n },[]);"
    if s.count(anchor) != 1:
        raise SystemExit("mapcity: memo anchor %d" % s.count(anchor))
    s = s.replace(anchor, "return defs.map(g=>({...g,options:g.choices.filter(n=>n>=5&&n<=Math.min(30,g.max))}));\n },[lmGovModeGet()]);")

    open(js_path, "w", encoding="utf8").write(s)

    css_path = os.path.join(site, "assets", "lm-overrides.css")
    css = open(css_path, encoding="utf8").read()
    css += """
/* ===== mapcity ===== */
.gov-map path.lm-gov-removed{fill:#edebe0!important;opacity:.38;cursor:default;pointer-events:none}
.lm-city-dot circle{transition:none}
.lm-city-mark{font-family:"Najwa Arabic",sans-serif;font-weight:400;fill:#260f14}
.lm-city-mark.is-bad{fill:#fbf9f4}
.gov-play.lm-unify-map .quiz-actions.lm-govquiz-helpers{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;margin:0}
.gov-play.lm-unify-map .quiz-actions.lm-govquiz-helpers .skip-btn{grid-column:auto}
.gov-play.lm-unify-map .quiz-actions.lm-govquiz-helpers button{position:relative;height:48px;min-height:48px;border-radius:14px;background:#fbf9f4;border:1px solid #e0d6bd;box-shadow:0 2px 6px rgba(38,15,20,.08);color:#260f14;font-size:15px;padding:0 6px;display:flex;align-items:center;justify-content:center;font-family:"Najwa Arabic",sans-serif;font-weight:400}
.gov-play.lm-unify-map .quiz-actions.lm-govquiz-helpers .hint-badge{position:absolute;top:-7px;left:6px;background:#4a151e;color:#fbf9f4;font-size:11px;min-width:18px;width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1.5px solid #fbf9f4;padding:0}
.gov-play.lm-unify-map .quiz-actions.lm-govquiz-helpers button:disabled{opacity:.5}
.lm-govquiz-setup .lm-govquiz-mode{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.lm-hero-mapgame{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;margin:8px 0 0;border-radius:14px;background:#fbf9f4;border:1px solid #b9a779;color:#260f14;font-family:"Najwa Arabic",sans-serif;font-weight:400;font-size:16px}
/* ===== end mapcity ===== */
"""
    open(css_path, "w", encoding="utf8").write(css)
    print("mapcity applied")
