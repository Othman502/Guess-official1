# QA fixes: menu card title/subtitle overlap, bidi range "5–30", duplicate back on places setup.
import os


def apply_qa_css(site):
    js_path = os.path.join(site, "assets", "index-BtUBDNnZ.js")
    s = open(js_path, encoding="utf8").read()
    B = chr(96)

    old = "q.jsx(" + B + "span" + B + ",{children:" + B + "5–30 سؤالاً منوعاً" + B + "})"
    new = ("q.jsxs(" + B + "span" + B + ",{children:[q.jsx(" + B + "bdi" + B + ",{dir:" + B + "ltr" + B + ",children:" + B + "5–30" + B + "})," + B + " سؤالاً منوعاً" + B + "]})")
    if s.count(old) != 1:
        raise SystemExit("qa: range anchor %d" % s.count(old))
    s = s.replace(old, new)

    old = ("function f_({scope:e,govId:t,count:n,placeCounts:r,onScope:i,onGov:a,onCount:o,onStart:s,onBack:c}){let l=e===" + B + "all" + B + "?r?.all:r?.byGov[t];return q.jsxs(" + B + "div" + B + ",{className:" + B + "home gov-home gov-menu screen-enter" + B + ",children:[q.jsx(" + B + "div" + B + ",{className:" + B + "gov-hub-bar" + B + ",children:q.jsx(" + B + "button" + B + ",{type:" + B + "button" + B + ",className:" + B + "ghost-btn" + B + ",onClick:c,children:q.jsxs(q.Fragment,{children:[q.jsx(LmChev,{dir:" + B + "right" + B + "})," + B + " رجوع" + B + "]})})}),q.jsxs(" + B + "section" + B)
    new = ("function f_({scope:e,govId:t,count:n,placeCounts:r,onScope:i,onGov:a,onCount:o,onStart:s,onBack:c}){let l=e===" + B + "all" + B + "?r?.all:r?.byGov[t];return q.jsxs(" + B + "div" + B + ",{className:" + B + "home gov-home gov-menu screen-enter" + B + ",children:[q.jsxs(" + B + "section" + B)
    if s.count(old) != 1:
        raise SystemExit("qa: places back anchor %d" % s.count(old))
    s = s.replace(old, new)
    open(js_path, "w", encoding="utf8").write(s)

    css_path = os.path.join(site, "assets", "lm-overrides.css")
    css = open(css_path, encoding="utf8").read()
    css += """
/* ===== qa: menu card text spacing ===== */
#root .home.gov-home .gov-home-grid.lmmc-grid > .lmmc-cell > .lmmc-top > .gov-home-card > strong{line-height:22px!important}
#root .home.gov-home .gov-home-grid.lmmc-grid > .lmmc-cell > .lmmc-top > .gov-home-card > span:not(.gov-home-icon){line-height:18px!important}
#root .home.gov-home .gov-home-grid.lmmc-grid > .lmmc-cell > .lmmc-top > .gov-home-card{row-gap:3px!important}
/* ===== end qa ===== */
"""
    open(css_path, "w", encoding="utf8").write(css)
    print("qa css fixes applied")
