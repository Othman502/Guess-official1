# GB-52 fixes: question scroll/clipping, menu arrow paint, hints, food photos,
# progress code labels, reset dialog export + rank option, bold chevron arrows, map city questions.
import json
import os
import re

BEGIN = "/* ===== lm: fix52 ===== */"
END = "/* ===== end fix52 ===== */"


def _rep(s, old, new, label, count=1):
    c = s.count(old)
    if c != count:
        raise SystemExit("step_fix52 anchor %s count %d != %d: %s" % (label, c, count, old[:120]))
    return s.replace(old, new)


# ---------------------------------------------------------------- hints
FOOD_HINTS = {
    "المحمرة": "طبق من الفليفلة الحمراء ودبس الفليفلة والجوز مع زيت الزيتون.",
    "حلاوة الجبن": "حلوى من الجبن والسميد، تُلف وتُزيَّن بالفستق وتُسقى بالقطر.",
    "الشاكرية": "طبق من اللحم المطبوخ في اللبن الرائب مع الثوم.",
    "المكمورة": "طبق مخبوز من البصل وزيت الزيتون داخل عجينة.",
    "الصيادية": "طبق من السمك مع الأرز المتبّل بالبصل المحمّر.",
    "المكدوس": "باذنجان صغير محشو بالجوز والفليفلة والثوم، محفوظ في زيت الزيتون.",
    "البرازق": "أقراص حلوى مقرمشة مغطاة بحبوب السمسم والفستق.",
    "المامونية": "حلوى من السميد والسمن والسكر، وتُقدَّم مع الجبن أو القشطة.",
    "الهيطلية": "حلوى بيضاء من النشا والحليب، تُسقى بالقطر وتُزيَّن بالفستق.",
    "السفرجلية": "طبق يُطبخ فيه السفرجل مع اللحم.",
    "الكبة بالصينية": "كبة مخبوزة في صينية ومقطعة بشكل معيّنات.",
    "الزيتون وزيت الزيتون": "محصول شجري يُكبس ويُعصر لاستخراج الزيت.",
    "السمك المشوي": "سمك يُشوى على الفحم ويُقدَّم مع صلصة الطحينة.",
    "المفتول": "حبيبات من البرغل والطحين تُطهى على البخار وتُقدَّم مع مرق.",
    "المعمول": "حلوى العيد: عجينة محشوة بالتمر أو الجوز أو الفستق.",
    "المأكولات البحرية": "أطباق من ثمار البحر مثل السمك والقريدس.",
    "شلونك": "كلمة ترحيب بمعنى: كيف حالك؟",
    "شو": "كلمة استفهام بمعنى: ماذا؟",
    "هلأ": "كلمة بمعنى: الآن.",
    "منيح": "كلمة بمعنى: جيد.",
    "هسه": "كلمة بمعنى: الآن.",
    "شنو": "كلمة استفهام بمعنى: ماذا؟",
    "الكبة اللبنية": "كرات كبة مطبوخة في اللبن الرائب.",
    "السمبوسك": "معجنات مقلية مثلثة الشكل، محشوة باللحم أو الجبن.",
    "البرغل بحمص": "طبق من البرغل المطبوخ مع حبوب الحمص.",
}


def _hints(s):
    old = "hintText:e===`food`?`الأكلات واللهجات`:`أيهما أقرب؟`"
    table = json.dumps(FOOD_HINTS, ensure_ascii=False)
    new = ("hintText:e===`food`?(" + table + "[r.item]||`فكّر في مكوّنات الطبق أو معنى الكلمة.`):"
           "`قارن المسافة على الخريطة بين المكانين المذكورين في السؤال.`")
    return _rep(s, old, new, "hints")


# ---------------------------------------------------------------- progress code + reset dialog
def _codes(s):
    # Accept old 6-char codes and new syr+digits codes (5-10 chars total).
    s = _rep(s, "function Cf(e){return Z.test(Q(e))}",
             "var lmSyrCode=/^SYR[0-9]{2,7}$/;function Cf(e){let t=Q(e);return Z.test(t)||lmSyrCode.test(t)}",
             "Cf")
    # Server rejected the request or is unavailable: keep a local copy keyed by a short syr code.
    old_ef_tail = "let r=Q(n.code);return Tf(r),r}"
    new_ef = ("async function Ef(e=wf()){try{let t=await fetch(`/api/progress-code`,{method:`POST`,headers:{\"content-type\":`application/json`},"
              "body:JSON.stringify({...e?{code:e}:{},data:(gs(),sf())})});if(!t.ok)throw Error(`save_failed`);let n=await t.json();"
              "if(typeof n.code!=`string`||!Cf(n.code))throw Error(`save_failed`);let r=Q(n.code);return Tf(r),r}"
              "catch(err){return lmLocalSave(e)}}")
    i = s.find("async function Ef(e=wf()){")
    j = s.find(old_ef_tail, i)
    if i < 0 or j < 0 or j - i > 800:
        raise SystemExit("step_fix52: Ef not found")
    s = s[:i] + new_ef + s[j + len(old_ef_tail):]

    old_tp_tail = "i[e]=t}return i}"
    i = s.find("async function tp(e){")
    j = s.find(old_tp_tail, i)
    if i < 0 or j < 0 or j - i > 900:
        raise SystemExit("step_fix52: tp not found")
    new_tp = ("async function tp(e){let t=Q(e);if(!Cf(t))throw Error(`bad_code`);let lmLoc=lmLocalLoad(t);if(lmLoc)return lmLoc;"
              "let n=await fetch(`/api/progress-code/${encodeURIComponent(t)}`);if(n.status===404)throw Error(`not_found`);"
              "if(!n.ok)throw Error(`load_failed`);let r=await n.json();if(!r.data||typeof r.data!=`object`)throw Error(`load_failed`);"
              "let i={};for(let[e,t]of Object.entries(r.data)){if(typeof t!=`string`)throw Error(`load_failed`);i[e]=t}return i}")
    s = s[:i] + new_tp + s[j + len(old_tp_tail):]

    helpers = (
        "var lmLocalKey=`guess-official-syria-progress-local`;"
        "function lmLocalAll(){try{let e=JSON.parse(localStorage.getItem(lmLocalKey)||`{}`);return e&&typeof e==`object`?e:{}}catch{return {}}}"
        "function lmLocalLoad(e){let t=lmLocalAll()[Q(e)];if(!t||typeof t!=`object`)return null;let n={};for(let[e,r]of Object.entries(t)){if(typeof r!=`string`)return null;n[e]=r}return n}"
        "function lmLocalSave(e){let t=Q(e||``);let n=lmLocalAll();if(!lmSyrCode.test(t)){t=``;for(let r=0;r<50&&!t;r++){let i=`SYR`+String(Math.floor(Math.random()*100000)).padStart(5,`0`);if(!n[i])t=i}if(!t)t=`SYR`+String(Date.now()%100000).padStart(5,`0`)}gs();n[t]={...sf()};"
        "try{localStorage.setItem(lmLocalKey,JSON.stringify(n))}catch{}Tf(t);return t}"
    )
    s = _rep(s, "async function Ef(e=wf()){", helpers + "async function Ef(e=wf()){", "helpers")

    # Labels
    s = s.replace("كود التقدّم (6 أحرف)", "كود التقدّم")
    s = s.replace("6 أحرف · بلا تسجيل", "كود قصير · بلا تسجيل")
    s = s.replace("ولّد كوداً من 6 أحرف واحفظه في الملاحظات", "ولّد كوداً قصيراً مثل syr48271 واحفظه في الملاحظات")
    s = s.replace("احفظ كوداً من 6 أحرف ثم أدخله لاحقاً", "احفظ كوداً قصيراً مثل syr48271 ثم أدخله لاحقاً")
    s = s.replace("placeholder:`أدخل كود 6 أحرف أو الصق رمزاً قديماً`", "placeholder:`أدخل كود التقدّم أو الصق رمزاً قديماً`")
    s = s.replace("أدخل كوداً من 6 أحرف أو الصق الرمز القديم كاملاً.", "أدخل كود التقدّم أو الصق الرمز القديم كاملاً.")
    if "6 أحرف" in s:
        raise SystemExit("step_fix52: leftover 6 أحرف")
    return s


def _reset(s):
    start = s.find("function E0({onClose:e,onConfirm:t})")
    if start < 0:
        raise SystemExit("step_fix52: E0 missing")
    end = s.find("function ev({challenge:e", start)
    if end < 0:
        raise SystemExit("step_fix52: E0 end missing")
    comp = r'''function E0({onClose:e,onConfirm:t,onConfirmRank:lmRank}){let[lmCode,lmSetCode]=l.useState(``),[lmLong,lmSetLong]=l.useState(``),[lmBusy,lmSetBusy]=l.useState(!1),[lmCopied,lmSetCopied]=l.useState(``),[lmErr,lmSetErr]=l.useState(``);async function lmExport(){if(lmBusy)return;lmSetBusy(!0),lmSetErr(``);try{let n=await Ef(``);lmSetCode(n);try{lmSetLong(await _f())}catch{}}catch{lmSetErr(`تعذّر تجهيز رمز النسخة الاحتياطية الآن.`)}finally{lmSetBusy(!1)}}function lmCopy(n,k){let done=v=>{lmSetCopied(v?k:`no`);window.setTimeout(()=>lmSetCopied(``),1800)};let timer=window.setTimeout(()=>done(!1),1500);bf(n).then(v=>{window.clearTimeout(timer),done(v)},()=>{window.clearTimeout(timer),done(!1)})}return d.createPortal(q.jsx(`div`,{className:`rules-backdrop`,onClick:e,children:q.jsxs(`div`,{className:`rules-card friend-card lm-reset-card`,role:`dialog`,"aria-modal":`true`,"aria-labelledby":`reset-title`,onClick:e=>e.stopPropagation(),children:[q.jsxs(`div`,{className:`rules-head`,children:[q.jsx(`img`,{className:`rules-eagle`,src:`/Syrian_logo_icon_gold.svg`,alt:``,width:36,height:28}),q.jsxs(`div`,{className:`rules-heading`,children:[q.jsx(`h2`,{id:`reset-title`,children:`تصفير التقدّم`}),q.jsx(`p`,{className:`rules-subtitle`,dir:`ltr`,children:`RESET`})]}),q.jsx(`button`,{type:`button`,className:`rules-close`,onClick:e,"aria-label":`إغلاق`,children:`✕`})]}),q.jsxs(`div`,{className:`friend-body`,children:[q.jsx(`p`,{children:`هذا الخيار لا يعمل تلقائياً. صدّر رمز النسخة الاحتياطية أولاً إن أردت الاسترجاع لاحقاً.`}),q.jsxs(`p`,{children:[q.jsx(`strong`,{children:`يُصفَّر:`}),` النتائج، إحصاءات الأوضاع، الدقة، السلاسل، اكتشاف الموسوعة، سجل تحدّي اليوم، الجولة المحفوظة، وتقدّم أسئلة سوريا.`]}),q.jsxs(`p`,{children:[q.jsx(`strong`,{children:`صفّر التقدّم فقط:`}),` تبقى الرتبة العسكرية، الأوسمة، والإعدادات والمظهر.`]}),q.jsxs(`p`,{children:[q.jsx(`strong`,{children:`صفّر التقدّم مع الرتبة:`}),` يُصفَّر كل ما سبق مع الرتبة العسكرية، وتبقى الأوسمة والإعدادات والمظهر.`]}),lmCode?q.jsxs(`div`,{className:`lm-export-box`,children:[q.jsx(`span`,{className:`lm-export-label`,children:`كود التقدّم`}),q.jsxs(`div`,{className:`progress-code-row`,children:[q.jsx(`output`,{className:`progress-code-value`,dir:`ltr`,children:lmCode.toLowerCase()}),q.jsx(`button`,{type:`button`,className:`ghost-btn`,onClick:()=>lmCopy(lmCode.toLowerCase(),`code`),children:lmCopied===`code`?`تم النسخ ✓`:`نسخ`})]}),lmLong&&q.jsxs(`details`,{className:`lm-export-long`,children:[q.jsx(`summary`,{children:`رمز النسخة الكاملة (يعمل على أي جهاز)`}),q.jsx(`textarea`,{value:lmLong,readOnly:!0,rows:3,dir:`ltr`,"aria-label":`رمز النسخة الكاملة`}),q.jsx(`button`,{type:`button`,className:`ghost-btn`,onClick:()=>lmCopy(lmLong,`long`),children:lmCopied===`long`?`تم النسخ ✓`:`نسخ الرمز الكامل`})]}),lmCopied===`no`&&q.jsx(`p`,{className:`settings-help`,role:`status`,children:`تعذّر النسخ. انسخ الرمز يدوياً.`})]}):q.jsx(`button`,{type:`button`,className:`ghost-btn`,disabled:lmBusy,onClick:()=>void lmExport(),children:lmBusy?`جارٍ التجهيز…`:`صدّر رمز النسخة الاحتياطية أولاً`}),lmErr&&q.jsx(`p`,{className:`settings-help`,role:`status`,children:lmErr}),q.jsx(`button`,{type:`button`,className:`primary-btn`,onClick:t,children:`صفّر التقدّم فقط`}),q.jsx(`button`,{type:`button`,className:`primary-btn lm-reset-rank`,onClick:()=>(lmRank||t)(),children:`صفّر التقدّم مع الرتبة`}),q.jsx(`button`,{type:`button`,className:`results-home-btn`,onClick:e,children:`تراجع`})]})]})}),document.body)}
'''
    comp = comp.replace("'", "`")
    s = s[:start] + comp + s[end:]

    # Caller: add rank reset callback.
    marker = "nl&&q.jsx(E0,{onClose:()=>rl(!1),onConfirm:()=>{"
    i = s.find(marker)
    if i < 0:
        raise SystemExit("step_fix52: E0 caller missing")
    close = "rl(!1)}})]})"
    j = s.find(close, i)
    if j < 0 or j - i > 3000:
        raise SystemExit("step_fix52: E0 caller end missing")
    body = s[i + len(marker):j]  # the confirm body ends before rl(!1)}}
    # body currently ends with ...,rl(!1)  -- check
    if not body.rstrip().endswith(","):
        raise SystemExit("step_fix52: unexpected confirm body end: " + body[-80:])
    rank_extra = (
        ",onConfirmRank:()=>{" + body.strip().rstrip(",") + ";" +
        "try{localStorage.removeItem(`guess-official-syria-xp`);localStorage.removeItem(`guess-official-syria-celebrated-rank`)}catch{};"
        "td(0)}"
    )
    s = s[:j] + "rl(!1)}" + rank_extra + "})]})" + s[j + len(close):]
    return s


# ---------------------------------------------------------------- arrows
ARROW_DIR = {"▾": "down", "▼": "down", "▴": "up", "▲": "up",
             "←": "left", "‹": "left", "→": "right", "›": "right"}


def _skip_string(text, i):
    quote = text[i]
    i += 1
    while i < len(text):
        if text[i] == "\\":
            i += 2
            continue
        if text[i] == quote:
            return i + 1
        i += 1
    raise SystemExit("step_fix52: unterminated string")


def _chev_call(direction):
    return "q.jsx(LmChev,{dir:" + chr(96) + direction + chr(96) + "})"


def _arrows(s):
    if "function LmChev(" in s:
        return s
    B = chr(96)
    out = []
    i = 0
    n = len(s)
    changed = 0
    while i < n:
        ch = s[i]
        if ch in ("'", '"', B):
            j = _skip_string(s, i)
            lit = s[i:j]
            inner = lit[1:-1]
            if any(a in inner for a in ARROW_DIR) and "${" not in inner:
                prev = s[max(0, i-16):i]
                if "replace(" in prev:
                    out.append(lit)
                    i = j
                    continue
                parts = []
                buf = ""
                for c in inner:
                    if c in ARROW_DIR:
                        if buf:
                            parts.append(lit[0] + buf + lit[0])
                            buf = ""
                        parts.append(_chev_call(ARROW_DIR[c]))
                    else:
                        buf += c
                if buf:
                    parts.append(lit[0] + buf + lit[0])
                if len(parts) == 1 and parts[0] == lit:
                    out.append(lit)
                elif len(parts) == 1:
                    out.append(parts[0])
                    changed += 1
                else:
                    out.append("q.jsxs(q.Fragment,{children:[" + ",".join(parts) + "]})")
                    changed += 1
                i = j
                continue
            out.append(lit)
            i = j
            continue
        out.append(ch)
        i += 1
    s = "".join(out)
    s = s.replace("lmGo('span',{'aria-hidden':true},' →')", "lmGo('span',{'aria-hidden':true}," + _chev_call("right") + ")")
    s = s.replace("lmGo('span',{'aria-hidden':true},'→')", "lmGo('span',{'aria-hidden':true}," + _chev_call("right") + ")")
    comp = ("function LmChev({dir:e}){let t=e===`down`?90:e===`left`?180:e===`up`?270:0;"
            "return q.jsx(`svg`,{className:`lm-chev lm-chev-`+e,viewBox:`0 0 24 24`,width:`1em`,height:`1em`,'aria-hidden':`true`,focusable:`false`,"
            "style:t?{transform:`rotate(`+t+`deg)`}:void 0,children:q.jsx(`path`,{fill:`currentColor`,d:`M9.1 3.6 17.5 12 9.1 20.4 5.9 17.2 11.1 12 5.9 6.8Z`})})}\n")
    anchor = "function c_({onExit:e,onPlayingChange:t,"
    s = _rep(s, anchor, comp + anchor, "chev component")
    # Remaining arrow literals (ternaries and nested templates the scanner can miss).
    def _frag(parts):
        if len(parts)==1:
            return parts[0]
        return "q.jsxs(q.Fragment,{children:[" + ",".join(parts) + "]})"
    repls = [
        (B+"عرض النتيجة ←"+B, _frag([B+"عرض النتيجة "+B, _chev_call("left")])),
        (B+"السؤال التالي ←"+B, _frag([B+"السؤال التالي "+B, _chev_call("left")])),
        (B+"→ رجوع"+B, _frag([_chev_call("right"), B+" رجوع"+B])),
        ("children:"+B+"→"+B, "children:"+_chev_call("right")),
    ]
    for a,b in repls:
        s = s.replace(a,b)
    left = {a: s.count(a) for a in ARROW_DIR}
    print("arrow literals replaced:", changed, "remaining", left)
    return s


# ---------------------------------------------------------------- map cities
def _cities():
    data = json.load(open("/workspace/live_mod/site/data/syria-places-v2.json", encoding="utf8"))
    want = {
        "aleppo": ["حلب", "منبج", "الباب", "إعزاز"],
        "homs": ["حمص", "تدمر", "الرستن", "القصير"],
        "hama": ["حماة", "السلمية", "مصياف"],
        "latakia": ["اللاذقية", "جبلة", "القرداحة"],
        "tartus": ["طرطوس", "بانياس", "صافيتا"],
        "idlib": ["إدلب", "معرة النعمان", "جسر الشغور", "أريحا"],
        "raqqa": ["الرقة", "الطبقة", "تل أبيض"],
        "deir-ez-zor": ["دير الزور", "الميادين", "أبو كمال"],
        "hasakah": ["الحسكة", "القامشلي", "رأس العين", "المالكية"],
        "daraa": ["درعا", "إزرع", "الصنمين", "بصرى الشام"],
        "suwayda": ["السويداء", "شهبا", "صلخد"],
        "quneitra": ["القنيطرة", "خان أرنبة"],
        "rif-dimashq": ["دوما", "داريا", "التل", "الزبداني"],
        "damascus": ["دمشق"],
    }
    # names in dataset may differ slightly; match by name and governorate, prefer lower tier.
    rows = data["places"]
    out = []
    missing = []
    for gov, names in want.items():
        for name in names:
            cands = [r for r in rows if r[2] == gov and r[0] == name]
            if not cands and name == "إزرع":
                cands = [r for r in rows if r[2] == gov and r[0] == "ازرع"]
            if not cands and name == "أريحا":
                cands = [r for r in rows if r[2] == gov and r[0] in ("أريحا", "اريحا")]
            if not cands:
                missing.append((gov, name))
                continue
            cands.sort(key=lambda r: r[3])
            r = cands[0]
            out.append({"name": "إعزاز" if r[0] == "إعزاز" else r[0], "gov": gov, "x": r[4], "y": r[5], "lat": r[6], "lon": r[7]})
    if missing:
        print("missing cities", missing)
    return out


def _map(s):
    cities = _cities()
    print("cities", len(cities), [c["name"] for c in cities])
    start = s.find("function m_({map:e,confirmExit:t,")
    end = s.find("function h_({title:e", start)
    if start < 0 or end < 0:
        raise SystemExit("step_fix52: m_ missing")
    B = chr(96)
    city_json = json.dumps(cities, ensure_ascii=False)
    comp = r'''var lmMapCities=__CITIES__;
var lmMapProj={scale:128.73056299178324,k:0.821149209133704};
function lmMapKm(ax,ay,bx,by){let dlon=(ax-bx)/(lmMapProj.k*lmMapProj.scale),dlat=(ay-by)/lmMapProj.scale;return Math.hypot(dlon*111.32*Math.cos(33.5*Math.PI/180),dlat*110.57)}
function lmMapPoint(svg,ev){try{let p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;let m=svg.getScreenCTM();if(!m)return null;let r=p.matrixTransform(m.inverse());return{x:r.x,y:r.y}}catch{return null}}
function lmMapRound(){let govs=wa(oa.map(id=>({kind:`gov`,id:id})));let cities=wa(lmMapCities.map((c,i)=>({kind:`city`,id:`city-`+i,...c})));let n=Math.max(1,Math.min(govs.length+cities.length,lmMCGovCount||14));let nCity=Math.round(n*cities.length/(govs.length+cities.length));if(n>=2)nCity=Math.max(1,Math.min(n-1,nCity));let nGov=n-nCity;return wa([...govs.slice(0,nGov),...cities.slice(0,nCity)])}
function m_({map:e,confirmExit:t,soundOn:n,onToggleSound:r,exitPromptNonce:i,onExit:a,onDone:o,onCorrect:s}){let c=l.useMemo(()=>lmMapRound(),[]),[u,d]=l.useState(0),[f,p]=l.useState(0),[m,h]=l.useState(0),[g,_]=l.useState(null),[v,y]=l.useState([]),[b,x]=l.useState(10),[S,C]=l.useState(!1),[w,T]=l.useState(!1),[lmTap,lmSetTap]=l.useState(null),E=l.useRef(null),svgRef=l.useRef(null),Q0=c[u],isCity=!!Q0&&Q0.kind===`city`,D=Q0&&Q0.kind===`gov`?Q0.id:null,O=isCity?Q0.name:(D?K[D]:``),promptText=isCity?`اضغط على موقع مدينة ${O} على الخريطة`:`اضغط على محافظة ${O}`;l.useEffect(()=>{i>0&&T(!0)},[i]),l.useEffect(()=>{if(g||S||w||lmTap)return;E.current=null;let e=Date.now(),t=b,n=window.setInterval(()=>{let r=Math.max(0,t-(Date.now()-e)/1e3),i=Math.ceil(r);if(i>=1&&i<=3&&E.current!==i&&(E.current=i,Ti(i===1),aa(i)),r<=0){if(window.clearInterval(n),wi(),ia(),!Q0)return;C(!0),h(0),x(0),y(e=>[...e,{prompt:promptText,chosen:`انتهى الوقت`,correct:O,ok:!1,explanation:isCity?`موقع مدينة ${O} موضّح على الخريطة.`:`المحافظة الصحيحة هي ${O}.`}])}else x(r)},80);return()=>window.clearInterval(n)},[u,g,S,w,D,O,lmTap]);function k(e){if(!D||isCity||g||S)return;let t=e===D;t?(Si(),ra(),s()):(Ci(),ia()),_(e),p(e=>e+ +!!t),h(e=>t?e+1:0),y(n=>[...n,{prompt:promptText,chosen:K[e],correct:O,ok:t,explanation:t?`هذه محافظة ${O}.`:`المحافظة الصحيحة هي ${O}.`}])}function lmCityClick(ev){if(!isCity||lmTap||S||w)return;let svg=svgRef.current;if(!svg)return;let pt=lmMapPoint(svg,ev);if(!pt)return;let km=lmMapKm(pt.x,pt.y,Q0.x,Q0.y);let rect=svg.getBoundingClientRect();let tol=rect.width<340?36:28;let ok=km<=tol;ok?(Si(),ra(),s()):(Ci(),ia());lmSetTap({x:pt.x,y:pt.y,km:km,ok:ok});p(e=>e+ +!!ok);h(e=>ok?e+1:0);y(n=>[...n,{prompt:promptText,chosen:`نقطة على الخريطة`,correct:O,ok:ok,explanation:`المسافة عن ${O}: ${km<10?km.toFixed(1):Math.round(km)} كم.`}])}let A=!!g||S||!!lmTap,j=(u+ +!!A)/c.length*100,M=b<=3&&!A;let photoKey=isCity?(K[Q0.gov]||O):O;return q.jsxs(`main`,{className:`gov-play gov-map-play screen-enter lm-places lm-unify-map`,children:[q.jsx(LmHead,{index:u,total:c.length,score:f,soundOn:n,onToggleSound:r,onBack:function(){t?T(!0):a()},help:q.jsx(X,{id:`govMap`}),timeLeft:b,timeBudget:10,clock:String(Math.ceil(b)),urgent:M}),q.jsxs(`div`,{className:`question-enter`,children:[!isCity&&q.jsx(LmQPhoto,{entry:lmQData&&lmQData.govmap?lmQData.govmap[photoKey]:null,resolve:function(){return lmQData&&lmQData.govmap?lmQData.govmap[photoKey]:null;},upcoming:[]}),q.jsx(`p`,{className:`gov-prompt gov-prompt-banner`,children:promptText}),!A&&q.jsx(`div`,{className:`quiz-actions is-solo`,children:q.jsx(`button`,{type:`button`,className:`skip-btn`,onClick:function(){if(!Q0||g||S||lmTap)return;na();let e=[...v,{prompt:promptText,chosen:`تم التخطّي`,correct:O,ok:!1,explanation:isCity?`موقع مدينة ${O} موضّح على الخريطة.`:`المحافظة الصحيحة هي ${O}.`}];y(e),h(0),u+1>=c.length?o(f,e):(d(e=>e+1),_(null),C(!1),lmSetTap(null),x(10))},children:`تخطّي`})}),q.jsxs(`svg`,{ref:svgRef,className:`gov-map`+(isCity?` lm-city-map`:``),viewBox:e.viewBox,role:`img`,"aria-label":`خريطة محافظات سوريا`,onClick:isCity?lmCityClick:void 0,children:[e.governorates.map(t=>{let n=!isCity&&A?t.id===D?`is-correct`:t.id===g?`is-wrong`:``:``;return q.jsx(`path`,{d:t.d,fillRule:e.fillRule,className:n,"data-gov":t.id,"aria-label":t.nameAr,onClick:isCity?void 0:()=>k(t.id),children:q.jsx(`title`,{children:t.nameAr})},t.id)}),e.governorates.filter(e=>e.hitArea).map(e=>q.jsx(`circle`,{className:`gov-hit`,cx:e.hitArea?.cx,cy:e.hitArea?.cy,r:e.hitArea?.r,"data-gov":e.id,"aria-label":e.nameAr,onClick:isCity?void 0:()=>k(e.id),children:q.jsx(`title`,{children:e.nameAr})},`${e.id}-hit`)),isCity&&(lmTap||S)&&q.jsxs(`g`,{className:`lm-city-marks`,children:[lmTap&&q.jsx(`line`,{x1:lmTap.x,y1:lmTap.y,x2:Q0.x,y2:Q0.y,className:`lm-city-line`}),lmTap&&q.jsx(`circle`,{cx:lmTap.x,cy:lmTap.y,r:7,className:`lm-city-tap `+(lmTap.ok?`is-ok`:`is-bad`)}),q.jsx(`circle`,{cx:Q0.x,cy:Q0.y,r:8,className:`lm-city-true`})]})]}),A&&q.jsxs(`div`,{className:`gov-feedback`,children:[q.jsx(`p`,{children:isCity?(lmTap?`${lmTap.ok?`صحيح`:`غير صحيح`} · ${O} · المسافة ${lmTap.km<10?lmTap.km.toFixed(1):Math.round(lmTap.km)} كم`:`انتهى الوقت · ${O}`):(g===D?`صحيح · ${O}`:`غير صحيح · الإجابة ${O}`)}),q.jsx(`button`,{type:`button`,className:`primary-btn`,onClick:function(){(g||S||lmTap)&&(u+1>=c.length?o(f,v):(d(e=>e+1),_(null),C(!1),lmSetTap(null),x(10)))},children:u+1>=c.length?`عرض النتيجة`:`السؤال التالي`})]})]},u),w&&q.jsx(g_,{onStay:()=>T(!1),onLeave:()=>{T(!1),a()}})]})}
'''
    comp = comp.replace("'", B).replace("__CITIES__", city_json)
    s = s[:start] + comp + s[end:]

    old = '{id:"govquiz",title:"محافظات الخريطة",max:oa.length,choices:[5,10,oa.length]}'
    new = '{id:"govquiz",title:"محافظات الخريطة",max:oa.length+lmMapCities.length,choices:[5,10,15,20,25,30]}'
    s = _rep(s, old, new, "govquiz menu max")
    # Direct card tap resets count to 14; keep that. If chosen count exceeds pool, round slices.
    return s


CSS = r'''
/* ===== lm: fix52 ===== */
/* Let question content keep its natural height so the question area can scroll. */
#root .gov-play > .question-enter,
#root .gov-map-play > .question-enter {
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  min-height: 0;
}
#root .gov-play > .question-enter > *,
#root .gov-map-play > .question-enter > * {
  flex-shrink: 0 !important;
}
#root .gov-question-card {
  overflow: visible !important;
  flex-shrink: 0 !important;
}
#root .gov-play .gov-feedback {
  flex-shrink: 0 !important;
  overflow: visible !important;
  min-height: auto;
}
#root .gov-play .gov-hint-text {
  flex-shrink: 0;
}
/* Ordering game: keep fit-to-page before answering; allow scroll once the result is shown. */
#root main.lmgo.lmgo-play.lmgo-play.is-revealed {
  height: auto;
  min-height: 100dvh;
  max-height: none;
  overflow: visible;
}

/* Menu arrow: avoid WebKit paint drop of card contents when the panel opens. */
#root .home.gov-home .gov-home-grid.lmmc-grid > .lmmc-cell {
  overflow: visible;
}
#root .home.gov-home .lmmc-grid .lmmc-cell > .lmmc-panel {
  animation: none;
}
#root .home.gov-home .lmmc-grid .lmmc-top > .gov-home-card {
  transform: translateZ(0);
}

.lm-chev {
  display: inline-block;
  width: 0.95em;
  height: 0.95em;
  vertical-align: -0.12em;
  flex: none;
  overflow: visible;
}
.lm-head-back .lm-chev,
.lmgo-back .lm-chev,
.play-back .lm-chev {
  width: 1.05em;
  height: 1.05em;
}
.lmmc-toggle .lm-chev {
  width: 14px;
  height: 14px;
  transition: transform .2s ease;
}
.lmmc-toggle.is-open .lm-chev {
  transform: rotate(270deg) !important;
}
.lmmc-toggle .lm-chev.lm-chev-down { transform: rotate(90deg); }

.lm-export-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border: 1px solid #b9a779;
  border-radius: 14px;
  background: #fbf9f4;
  text-align: center;
}
.lm-export-label { color: #4a151e; font-size: 14px; }
.lm-export-long summary { cursor: pointer; color: #4a151e; }
.lm-export-long textarea {
  width: 100%;
  box-sizing: border-box;
  margin: 6px 0;
  font-size: 12px;
}
.lm-reset-rank { background: #260f14 !important; border-color: #260f14 !important; }

.lm-city-line { stroke: #4a151e; stroke-width: 2; stroke-dasharray: 6 4; }
.lm-city-true { fill: #b9a779; stroke: #260f14; stroke-width: 2; }
.lm-city-tap.is-ok { fill: #b9a779; stroke: #260f14; stroke-width: 2; }
.lm-city-tap.is-bad { fill: #4a151e; stroke: #fbf9f4; stroke-width: 2; }
.lm-city-map { cursor: crosshair; }
/* ===== end fix52 ===== */
'''


def _photos():
    path = "/workspace/live_mod/unify_debug/question-photos.json"
    data = json.load(open(path, encoding="utf8"))
    repl = {
        "السمبوسك": ("https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Sambousek.JPG/960px-Sambousek.JPG", "specific"),
        "الكبة بالصينية": ("https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Kibbeh_Bil_Sanieh.jpg/960px-Kibbeh_Bil_Sanieh.jpg", "specific"),
        "الكبة اللبنية": ("https://upload.wikimedia.org/wikipedia/commons/4/42/%D9%83%D8%A8%D8%A9_%D8%A8%D8%A7%D9%84%D9%84%D8%A8%D9%86.jpg", "specific"),
    }
    changed = []
    for key, val in data["food"].items():
        item = val.get("item")
        if item in repl:
            url, kind = repl[item]
            if val.get("url") != url:
                val["url"] = url
                val["kind"] = kind
                changed.append(item)
    with open(path, "w", encoding="utf8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("food photos updated", changed)


def apply_fix52(dst):
    _photos()
    # question photos are copied by the previous step from unify_debug; refresh the site copy.
    site = os.path.dirname(os.path.dirname(os.path.abspath(dst)))
    src_photos = "/workspace/live_mod/unify_debug/question-photos.json"
    import shutil
    shutil.copyfile(src_photos, os.path.join(site, "data", "question-photos.json"))

    s = open(dst, encoding="utf8").read()
    if "function LmChev(" in s:
        return
    s = _hints(s)
    s = _codes(s)
    s = _reset(s)
    s = _map(s)
    s = _arrows(s)
    with open(dst, "w", encoding="utf8") as f:
        f.write(s)

    css_path = os.path.join(os.path.dirname(os.path.abspath(dst)), "lm-overrides.css")
    css = open(css_path, encoding="utf8").read()
    if BEGIN in css:
        css = css[:css.index(BEGIN)].rstrip() + css[css.index(END) + len(END):]
    css = css.rstrip() + "\n" + CSS
    with open(css_path, "w", encoding="utf8") as f:
        f.write(css)
