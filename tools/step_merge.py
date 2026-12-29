# Merge tap card away, delete geographic ordering card, hero button, atlas modal, quick access.
import os, re

def apply_merge(site):
    js_path = os.path.join(site, "assets", "index-BtUBDNnZ.js")
    s = open(js_path, encoding="utf8").read()
    B = chr(96)

    def cut_card(src, key):
        marker = B + "syria-atlas-" + key + B + ")"
        end = src.find(marker)
        if end < 0:
            raise SystemExit("merge: card missing " + key)
        start = src.rfind("q.jsxs(" + B + "button" + B, 0, end)
        end2 = end + len(marker)
        if src[end2:end2+1] == ",":
            end2 += 1
        return src[:start] + src[end2:]

    s = cut_card(s, "tap")
    s = cut_card(s, "order")

    m = re.search(r'\{id:"tap",title:"اضغط المكان الصح على الخريطة",max:101,choices:ng\},\s*', s)
    if not m:
        raise SystemExit("merge: tap def missing")
    s = s[:m.start()] + s[m.end():]
    m = re.search(r'\{id:"order",title:"رتّب جغرافياً",max:22,choices:\[5,10,15,20\]\},\s*', s)
    if not m:
        raise SystemExit("merge: order def missing")
    s = s[:m.start()] + s[m.end():]

    oldmax = 'max:lmGovModeGet()==="gov"?oa.length:oa.length+lmMapCities.length,choices:lmGovModeGet()==="gov"?[5,10,oa.length]:[5,10,15,20,25,30]'
    if s.count(oldmax) != 1:
        raise SystemExit("merge: govquiz max %d" % s.count(oldmax))
    s = s.replace(oldmax, 'max:lmGovModeGet()==="gov"?oa.length:oa.length+lmMapCities.length+101,choices:lmGovModeGet()==="gov"?[5,10,oa.length]:[5,10,15,20,25,30]', 1)

    tap_btn = "q.jsxs(" + B + "button" + B + ",{type:" + B + "button" + B + ",onClick:()=>e(" + B + "tap" + B + "),children:[q.jsx(" + B + "strong" + B + ",{children:" + B + "اضغط المكان الصح على الخريطة" + B + "}),q.jsx(" + B + "span" + B + ",{children:" + B + "مدينة أو نهر أو معبر أو قلعة أو جبل" + B + "})]}),"
    if s.count(tap_btn) != 1:
        raise SystemExit("merge: modal tap %d" % s.count(tap_btn))
    s = s.replace(tap_btn, "", 1)
    order_btn = "q.jsxs(" + B + "button" + B + ",{type:" + B + "button" + B + ",onClick:()=>e(" + B + "order" + B + "),children:[q.jsx(" + B + "strong" + B + ",{children:" + B + "رتّب جغرافياً" + B + "}),q.jsx(" + B + "span" + B + ",{children:" + B + "رتّب المدن أو المعابر من الشمال أو من الشرق" + B + "})]}),"
    if s.count(order_btn) != 1:
        raise SystemExit("merge: modal order %d" % s.count(order_btn))
    s = s.replace(order_btn, "", 1)
    gov_btn = "q.jsxs(" + B + "button" + B + ",{type:" + B + "button" + B + ",onClick:()=>e(" + B + "govquiz" + B + "),children:[q.jsx(" + B + "strong" + B + ",{children:" + B + "محافظات الخريطة" + B + "}),q.jsx(" + B + "span" + B + ",{children:" + B + "اضغط المحافظة المطلوبة خلال الجولة" + B + "})]})"
    if s.count(gov_btn) != 1:
        raise SystemExit("merge: modal gov %d" % s.count(gov_btn))
    s = s.replace(gov_btn, "", 1)
    head = "children:" + B + "إغلاق" + B + "})]}),"
    # only atlas modal
    hi = s.find("atlas-challenge-title")
    pos = s.find(head, hi)
    if pos < 0:
        raise SystemExit("merge: modal head")
    merged = "q.jsxs(" + B + "button" + B + ",{type:" + B + "button" + B + ",onClick:()=>e(" + B + "govquiz" + B + "),children:[q.jsx(" + B + "strong" + B + ",{children:" + B + "محافظات الخريطة" + B + "}),q.jsx(" + B + "span" + B + ",{children:" + B + "محافظات ومدن وأماكن على الخريطة" + B + "})]}),"
    s = s[:pos+len(head)] + merged + s[pos+len(head):]

    hero_end = "q.jsx(LmMenuCount,{setCount:e=>R(e),resetCategory:()=>ue(" + B + "all" + B + ")"
    if s.count(hero_end) != 1:
        raise SystemExit("merge: hero %d" % s.count(hero_end))
    hero_btn = "q.jsx(" + B + "button" + B + ",{type:" + B + "button" + B + ",className:" + B + "lm-hero-mapgame" + B + ",onClick:()=>{lmGovQuizSetup=true;lmOpenSyria(" + B + "govquiz" + B + ")},children:" + B + "محافظات الخريطة" + B + "}),"
    s = s.replace(hero_end, hero_btn + hero_end, 1)

    Bq = B
    q1 = "q.jsxs(" + Bq + "button" + Bq + ",{type:" + Bq + "button" + Bq + ",onClick:()=>n(" + Bq + "map" + Bq + "),children:[q.jsx(" + Bq + "span" + Bq + ",{className:" + Bq + "hub-quick-icon" + Bq + "," + '"aria-hidden"' + ":" + Bq + "true" + Bq + ",children:q.jsx(h1,{})}),q.jsx(" + Bq + "strong" + Bq + ",{children:" + Bq + "خريطة سوريا" + Bq + "})]})"
    q2 = "q.jsxs(" + Bq + "button" + Bq + ",{type:" + Bq + "button" + Bq + ",onClick:()=>n(" + Bq + "time" + Bq + "),children:[q.jsx(" + Bq + "span" + Bq + ",{className:" + Bq + "hub-quick-icon" + Bq + "," + '"aria-hidden"' + ":" + Bq + "true" + Bq + ",children:q.jsx(g1,{})}),q.jsx(" + Bq + "strong" + Bq + ",{children:" + Bq + "تحدي 60 ثانية" + Bq + "})]})"
    q3 = "q.jsxs(" + Bq + "button" + Bq + ",{type:" + Bq + "button" + Bq + ",onClick:()=>n(" + Bq + "photos" + Bq + "),children:[q.jsx(" + Bq + "span" + Bq + ",{className:" + Bq + "hub-quick-icon" + Bq + "," + '"aria-hidden"' + ":" + Bq + "true" + Bq + ",children:q.jsx(_1,{})}),q.jsx(" + Bq + "strong" + Bq + ",{children:" + Bq + "صور ومعالم" + Bq + "})]})"
    oldq = q1 + "," + q2 + "," + q3
    if s.count(oldq) != 1:
        raise SystemExit("merge: quick %d" % s.count(oldq))
    faces_btn = "q.jsxs(" + Bq + "button" + Bq + ",{type:" + Bq + "button" + Bq + ",onClick:()=>e(),children:[q.jsx(" + Bq + "span" + Bq + ",{className:" + Bq + "hub-quick-icon" + Bq + "," + '"aria-hidden"' + ":" + Bq + "true" + Bq + ",children:q.jsx(m1,{})}),q.jsx(" + Bq + "strong" + Bq + ",{children:" + Bq + "خمّن صاحب الصورة" + Bq + "})]})"
    map_btn = "q.jsxs(" + Bq + "button" + Bq + ",{type:" + Bq + "button" + Bq + ",onClick:()=>n(" + Bq + "map" + Bq + "),children:[q.jsx(" + Bq + "span" + Bq + ",{className:" + Bq + "hub-quick-icon" + Bq + "," + '"aria-hidden"' + ":" + Bq + "true" + Bq + ",children:q.jsx(h1,{})}),q.jsx(" + Bq + "strong" + Bq + ",{children:" + Bq + "خريطة سوريا التفاعلية" + Bq + "})]})"
    hub_btn = "q.jsxs(" + Bq + "button" + Bq + ",{type:" + Bq + "button" + Bq + ",onClick:()=>t(),children:[q.jsx(" + Bq + "span" + Bq + ",{className:" + Bq + "hub-quick-icon" + Bq + "," + '"aria-hidden"' + ":" + Bq + "true" + Bq + ",children:q.jsx(_1,{})}),q.jsx(" + Bq + "strong" + Bq + ",{children:" + Bq + "المحافظات وأسئلتها" + Bq + "})]})"
    s = s.replace(oldq, faces_btn + "," + map_btn + "," + hub_btn, 1)

    # quick access
    i = s.find("hub-quick-row")
    fn = s.rfind("function ", 0, i)
    print("HUBSIG", s[fn:fn+220].replace("\n", " "))
    print(s[i:i+900])

    open(js_path, "w", encoding="utf8").write(s)
    print("merge applied except quick if not replaced")
