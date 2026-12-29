# Final fixes: photo strip initial scroll, badge toast overlap, هجين giveaway questions, near options fit.
import json
import os

SCRIPT = """<script id="lm-badge-toast-fix">
(function(){
  var SEL='.results,.gov-results,.lm-results,[class*="results"]';
  var spaced=null;
  function clearSpace(){ if(spaced){ spaced.style.removeProperty('margin-top'); spaced=null; } }
  function place(){
    var t=document.querySelector('.badge-toast'); if(!t){ clearSpace(); return; }
    var res=document.querySelector('main.results, main[class*="result"], [class*="results-screen"]');
    if(!res || !(res.getBoundingClientRect().height>0)){ clearSpace(); t.style.removeProperty('top'); t.style.removeProperty('bottom'); return; }
    var h=t.offsetHeight||40;
    var bar=document.querySelector('.results-topbar');
    var top=(bar?bar.getBoundingClientRect().bottom:56)+8;
    if(spaced!==res){ clearSpace(); spaced=res; }
    var card=res.querySelector('.results-score-card')||res.firstElementChild;
    card.style.setProperty('margin-top', (h+18)+'px', 'important');
    spaced=card;
    // recompute after padding shifted content
    bar=document.querySelector('.results-topbar');
    top=(bar?bar.getBoundingClientRect().bottom:56)+8;
    t.style.setProperty('top', top+'px', 'important');
    t.style.setProperty('bottom', 'auto', 'important');
  }
  var mo=new MutationObserver(function(){ place(); });
  function start(){ mo.observe(document.body,{childList:true,subtree:true}); place(); }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  setInterval(place, 400);
  window.addEventListener('resize', place);
  window.addEventListener('scroll', place, true);
})();
</script>
"""


def apply_final(site):
    css_path = os.path.join(site, "assets", "lm-overrides.css")
    css = open(css_path, encoding="utf8").read()
    if "===== final fixes =====" not in css:
        css += """
/* ===== final fixes ===== */
/* WebKit snapped the RTL photo strip to its far end on open, cutting the first photo and caption. */
.lm-gov-photos{scroll-snap-type:none!important}
.atlas-sheet .lm-gov-photo-caption{white-space:normal;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;text-overflow:ellipsis;overflow-wrap:anywhere;max-width:100%}
/* Badge toast: bottom by default; the inline script moves it off results content. */
.badge-toast{top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 10px)!important;pointer-events:none;z-index:60;padding:7px 14px!important;min-width:min(70vw,220px)!important;font-size:14px}
.badge-toast:after{display:none}
/* Hide the small chevron on the header theme (moon) button. */
.header-theme-chevron{display:none!important}
/* أيهما أقرب on short phones: shrink the photo so all 4 options fit without scrolling. */
@media (max-height:720px){#root .gov-play.lm-unify:not(.lm-unify-map) .lm-q-photo .lm-place-figure img{max-height:105px!important}}
/* ===== end final fixes ===== */
"""
        open(css_path, "w", encoding="utf8").write(css)

    html_path = os.path.join(site, "index.html")
    html = open(html_path, encoding="utf8").read()
    if "lm-badge-toast-fix" not in html:
        html = html.replace("</body>", SCRIPT + "</body>", 1)
        open(html_path, "w", encoding="utf8").write(html)

    qpath = os.path.join(site, "data", "governorates", "questions", "deir-ez-zor.json")
    qs = json.load(open(qpath, encoding="utf8"))
    fixes = {
        "deir-ez-zor-031": "ما اسم البلدة الواقعة في شرق محافظة دير الزور على نهر الفرات، بين الميادين وأبو كمال؟",
        "deir-ez-zor-218": "ما اسم البلدة الواقعة على نهر الفرات في محافظة دير الزور، شمال مدينة أبو كمال؟",
    }
    n = 0
    for q in qs:
        if q["id"] in fixes:
            q["question"] = fixes[q["id"]]
            n += 1
    assert len(qs) == 250 and n == 2, (len(qs), n)
    with open(qpath, "w", encoding="utf8") as f:
        json.dump(qs, f, ensure_ascii=False, separators=(",", ":"))
    js_path = os.path.join(site, "assets", "index-BtUBDNnZ.js")
    js = open(js_path, encoding="utf8").read()
    old = "e.hubView===`governorates`&&e.gov.phase===`play`)}"
    new = "e.hubView===`governorates`&&e.gov.phase===`play`&&!document.querySelector(`.atlas-map-screen`))}"
    if new not in js:
        if js.count(old) != 1:
            raise SystemExit("final: ii anchor %d" % js.count(old))
        js = js.replace(old, new)
        open(js_path, "w", encoding="utf8").write(js)
    print("final fixes applied; هجين questions reworded", n)

    from step_fit import apply_fit
    apply_fit(site)

    from step_pin4 import apply_pin4
    apply_pin4(site)
