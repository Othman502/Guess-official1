import sys
src = sys.argv[1]; dst = sys.argv[2]
s = open(src, encoding='utf8').read()
B = chr(96)
def Q(x): return x.replace("'", B)
def rep(old, new, count=1):
    global s
    c = s.count(old)
    if c != count:
        raise SystemExit('anchor count %d != %d: %s' % (c, count, old[:80]))
    s = s.replace(old, new)

i = s.find('function sg({place:e,revealed:t})')
j = s.find('var cg=', i)
assert i > 0 and j > i
new_sg = Q(r'''var lmImgP=null;function lmImgLoad(){return lmImgP||=fetch('/data/place-images.json').then(e=>e.json()).catch(()=>null),lmImgP}
function lmPick(m,p,k){if(!m)return null;let t=String(k||''),n=t.startsWith('ploc:c:')||t.startsWith('ploc:d:'),r=t.startsWith('ploc:a:')||t.startsWith('ploc:b:')||t.startsWith('ploc:d:'),i=n?r?3:2:r?1:0,a=p.govId+':'+Number(p.lat).toFixed(4)+':'+Number(p.lon).toFixed(4)+':'+p.nameAr,o=m.places[a];if(o&&m.urls[o[i]])return m.urls[o[i]];let s=m.govFallback&&m.govFallback[p.govId];return s?(n?s.landmark||s.neutral:s.neutral)||null:null}
function sg({place:e,revealed:t,qkey:n}){let[r,i]=l.useState(null),[a,o]=l.useState(0);l.useEffect(()=>{let e=!1;return lmImgLoad().then(t=>{e||i(t)}),()=>{e=!0}},[]);let s=lmPick(r,e,n),c=r&&r.govFallback&&r.govFallback[e.govId],u=c&&c.neutral||null,d=a===0?s:a===1?u:null;return q.jsxs('section',{className:'lm-place-card '+(t?'is-revealed':''),children:[q.jsxs('div',{className:'lm-place-meta',children:[q.jsx('span',{className:'lm-place-badge',children:e.kind}),q.jsx('span',{className:'lm-place-mode',children:'مدن وبلدات وقرى'})]}),q.jsx('figure',{className:'lm-place-figure',children:d?q.jsx('img',{src:d,alt:'',decoding:'async',onError:()=>o(e=>e+1)}):q.jsx('div',{className:'lm-place-ph','aria-hidden':'true'})}),t&&q.jsxs('div',{className:'lm-place-reveal',children:[q.jsx('strong',{children:e.nameAr}),q.jsx('span',{children:K[e.govId]}),e.neighbors&&e.neighbors.length>0&&q.jsxs('span',{children:['الجوار: ',e.neighbors.join('، ')]})]})]})}''')
s = s[:i] + new_sg + s[j:]

header = Q(r'''function LmHead({index:e,total:t,score:n,soundOn:r,onToggleSound:i,onBack:a,timeLeft:o,timeBudget:s,clock:u,urgent:d,bonus:f,help:p}){let m=Math.max(0,Math.min(1,o/Math.max(s,.001))),h=u??String(Math.max(0,Math.ceil(o)));return q.jsxs('header',{className:'lm-head',dir:'rtl',children:[q.jsx('div',{className:'lm-head-bg','aria-hidden':'true'}),q.jsxs('div',{className:'lm-head-side',children:[q.jsx('button',{type:'button',className:'lm-head-back',onClick:a,'aria-label':'رجوع',children:q.jsx('span',{'aria-hidden':'true',children:'→'})}),q.jsxs('span',{className:'lm-head-count',children:['سؤال ',q.jsx('bdi',{dir:'ltr',children:e+1}),' من ',q.jsx('bdi',{dir:'ltr',children:t})]})]}),q.jsxs('div',{className:'lm-head-side lm-head-end',children:[q.jsxs('span',{className:'lm-head-score',dir:'ltr','aria-label':'النتيجة '+n,children:[q.jsx('svg',{width:'22',height:'22',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:'1.8',strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':'true',children:q.jsx('path',{d:'m5 12 4.5 4.5L19 7'})}),q.jsx('bdi',{dir:'ltr',children:n})]}),q.jsx('i',{className:'lm-head-sep','aria-hidden':'true'}),q.jsx('button',{type:'button',className:'lm-head-sound',onClick:i,'aria-pressed':r,'aria-label':r?'كتم المؤثرات الصوتية':'تشغيل المؤثرات الصوتية',children:r?q.jsxs('svg',{width:'24',height:'24',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:'1.8',strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':'true',children:[q.jsx('path',{d:'M11 5 6 9H3v6h3l5 4z'}),q.jsx('path',{d:'M15.5 8.5a5 5 0 0 1 0 7'}),q.jsx('path',{d:'M18.5 5.5a9 9 0 0 1 0 13'})]}):q.jsxs('svg',{width:'24',height:'24',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:'1.8',strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':'true',children:[q.jsx('path',{d:'M11 5 6 9H3v6h3l5 4z'}),q.jsx('path',{d:'m16 9 5 6'}),q.jsx('path',{d:'m21 9-5 6'})]})}),p]}),q.jsx('div',{className:'lm-head-time',children:q.jsxs('div',{className:'lm-time-row',role:'timer','aria-label':'الوقت المتبقي '+h,children:[q.jsx('div',{className:'lm-time-track',children:q.jsx('div',{className:'lm-time-fill '+(d?'is-urgent':''),style:{width:m*100+'%'}})}),q.jsxs('div',{className:'lm-time-num',children:[q.jsxs('svg',{width:'17',height:'17',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:'1.8',strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':'true',children:[q.jsx('circle',{cx:'12',cy:'12',r:'9'}),q.jsx('path',{d:'M12 7v5l3 2'})]}),q.jsx('span',{dir:'ltr',children:h}),f&&q.jsx('span',{className:'lm-time-bonus',children:f})]})]})})]})}''')
rep('function sg({place:e', header + 'function sg({place:e')

rep('return q.jsxs(' + B + 'main' + B + ',{className:' + B + 'gov-play screen-enter' + B + ',children:[q.jsx(Cc,{progressLabel:' + B + '${V.index+1}/${V.items.length}' + B + ',',
    'return q.jsxs(' + B + 'main' + B + ',{className:' + B + 'gov-play screen-enter${e.place?' + B + ' lm-places' + B + ':``}' + B + ',children:[e.place?q.jsx(LmHead,{index:V.index,total:V.items.length,score:V.score,soundOn:u,onToggleSound:d,onBack:function(){c&&(V||g===' + B + 'map' + B + ')?fe(!0):r()},timeLeft:V.timeLeft,timeBudget:V.timeBudget,clock:V.timed?V.timeLeft.toFixed(1):String(Math.ceil(V.timeLeft)),urgent:n,bonus:V.hintBonusPulse?' + B + '+4 ث' + B + ':V.secondPulse?' + B + '+1s' + B + ':void 0,help:q.jsx(X,{id:s_(g)})}):q.jsx(Cc,{progressLabel:' + B + '${V.index+1}/${V.items.length}' + B + ',')
rep('e.place&&q.jsx(sg,{place:e.place,revealed:V.picked!=null})', 'e.place&&q.jsx(sg,{place:e.place,revealed:V.picked!=null,qkey:e.key})')

rep('children:[q.jsx(' + B + 'span' + B + ',{children:t}),i===' + B + 'correct' + B + '&&q.jsx(' + B + 'b' + B + ',{children:`✓`}),i===' + B + 'wrong' + B + '&&q.jsx(' + B + 'b' + B + ',{children:`✕`})]',
    'children:[e.place&&q.jsx(' + B + 'span' + B + ',{className:' + B + 'lm-num' + B + ',children:q.jsx(' + B + 'bdi' + B + ',{dir:' + B + 'ltr' + B + ',children:String(n+1)})}),q.jsx(' + B + 'span' + B + ',{children:t}),i===' + B + 'correct' + B + '&&q.jsx(' + B + 'b' + B + ',{children:`✓`}),i===' + B + 'wrong' + B + '&&q.jsx(' + B + 'b' + B + ',{children:`✕`})]')

rep('let r=n||t.length>20?ye(10):ye(t.length);U(null),H({title:e',
    'let r=t.some(e=>e&&e.place)?Math.max(1,Math.floor(t.length/10)):n||t.length>20?ye(10):ye(t.length);U(null),H({title:e')

rep('مستوى صوت العود', 'مستوى الصوت', 2)
rep('children:' + B + 'صوت العود' + B, 'children:' + B + 'الصوت' + B)
rep(B + 'كتم صوت العود' + B + ':' + B + 'تشغيل صوت العود' + B, B + 'كتم الصوت' + B + ':' + B + 'تشغيل الصوت' + B)

rep(B + '500 ${o}px ui-sans-serif, system-ui, sans-serif' + B, B + '400 ${o}px "Najwa Arabic", sans-serif' + B)
rep(B + '500 ${u}px ui-sans-serif, system-ui, sans-serif' + B, B + '400 ${u}px "Najwa Arabic", sans-serif' + B, 2)

ov = (r'''var lmWikiP=null;function lmWikiLoad(){return lmWikiP||=fetch('/data/wiki-overrides.json').then(e=>e.json()).catch(()=>({})),lmWikiP}
var lmGovIds={'دمشق':'damascus','ريف دمشق':'rif-dimashq','حلب':'aleppo','حمص':'homs','حماة':'hama','اللاذقية':'latakia','طرطوس':'tartus','إدلب':'idlib','درعا':'daraa','السويداء':'suwayda','القنيطرة':'quneitra','دير الزور':'deir-ez-zor','الرقة':'raqqa','الحسكة':'hasakah'};
''')
wh = Q(r'''async function wh(e,t,n,r){let lmO=await lmWikiLoad(),lmG=e.get('govId')||lmGovIds[r]||'',lmK=lmG+'|'+n+'|'+Number(e.get('lat'))+'|'+Number(e.get('lon'));if(lmO&&Object.hasOwn(lmO,lmK)){let lmT=lmO[lmK],lmE={found:!1,titleAr:null,titleEn:null,wikiUrl:null,summaryAr:null,etymologyAr:null,historyAr:null,highlights:[],detailsAr:null,people:[],lmOverride:!0,updatedAt:new Date().toISOString()};if(lmT==null)return lmE;try{let lmP=await cm(lmT,!0);return lmP?{...lh(lmP),lmOverride:!0,updatedAt:new Date().toISOString()}:lmE}catch{return lmE}}''')
rep('async function wh(e,t,n,r){', ov + wh)
rep('e.qid&&a.set(' + B + 'qid' + B + ',e.qid),i&&a.set(' + B + 'wikiTitleAr' + B + ',i);', 'e.qid&&a.set(' + B + 'qid' + B + ',e.qid),i&&a.set(' + B + 'wikiTitleAr' + B + ',i);e.govId&&a.set(' + B + 'govId' + B + ',e.govId);')


# Six map/atlas challenges inside the «أسئلة سوريا» screen.
lm_cards = [
 ('tap','اضغط المكان الصح على الخريطة','PIN THE PLACE','مدينة أو نهر أو معبر أو قلعة أو جبل',['101 تحدٍ','على الخريطة'],'M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'),
 ('food','الأكلات واللهجات','FOOD & DIALECTS','أي محافظة تشتهر بهذه الأكلة أو الكلمة؟',['30 سؤال','مطبخ وتراث'],'M4 11h16a8 8 0 0 1-16 0zM8 20h8M9 7.5c-1-1.3 1-2.2 0-3.5M14 7.5c-1-1.3 1-2.2 0-3.5'),
 ('order','رتّب جغرافياً','GEOGRAPHIC ORDER','رتّب المدن أو المعابر من الشمال أو من الشرق',['22 تحدٍ','شمال وجنوب وشرق'],'M5 5h14M5 5l-2 2M5 5l2 2M19 19H5M19 19l-2-2M10 10h9M5 14h9'),
 ('near','أيهما أقرب؟','WHICH IS NEARER?','اختر المكان الأقرب جغرافياً',['27 سؤال','مسافات واتجاهات'],'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z'),
 ('places','مدن وبلدات وقرى','CITIES & VILLAGES','كل المحافظات أو داخل محافظة واحدة',['14 محافظة','المدن والقرى'],'M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6M12 4V2'),
 ('govquiz','محافظات الخريطة','MAP GOVERNORATES','اضغط المحافظة المطلوبة خلال الجولة',['14 محافظة','تحدي الخريطة'],'M4.2 6.4 9.1 4.4l5.8 2.1 4.9-2v13.1l-4.9 2-5.8-2.1-4.9 2zM9.1 4.4v13.1M4.5 12l4.6-1 5.8 2 5-1.5'),
]
lm_js = []
for key, title, en, desc, pills, path in lm_cards:
    if key == 'places':
        # Move the places card already present below the grid into the same grid, avoiding a duplicate.
        sub = 'كل المحافظات أو داخل محافظة'
        play = Q(r"I('all'),ef('forward'),lmFromSyria.current=!0,_('places')")
    else:
        sub = desc
        play = Q(r"lmOpenSyria('%s')" % key)
    card = "q.jsxs('button',{type:'button',className:'gov-home-card',@data-syria-atlas@:'%s',onClick:()=>{@PLAY@},children:[q.jsx('span',{className:'gov-home-icon',@aria-hidden@:'true',children:q.jsx('svg',{viewBox:'0 0 24 24',@aria-hidden@:'true',children:q.jsx('path',{d:'%s',fill:'none',stroke:'currentColor',strokeWidth:'1.7',strokeLinecap:'round',strokeLinejoin:'round'})})}),q.jsx('strong',{children:'%s'}),q.jsx('span',{children:'%s'})]},'syria-atlas-%s')" % (key, path, title, sub, key)
    lm_js.append(Q(card.replace('@', chr(34)).replace(chr(34)+'PLAY'+chr(34), play)))

lm_grid = Q(r"q.jsxs('div',{className:'gov-home-grid',children:")
assert s.count(lm_grid) == 1
lm_grid_start = s.index(lm_grid)
lm_places_start = s.index(Q(r"]}),q.jsxs('button',{type:'button',className:'gov-home-card',onClick:()=>{I('all'),ef('forward'),_('places')}"), lm_grid_start)
lm_atlas_anchor = Q(r"q.jsx('button',{type:'button',className:'gov-mistakes-pill',onClick:()=>void Ce(!0),children:'تحديات الخريطة والأطلس'")
lm_places_end = s.index(lm_atlas_anchor, lm_places_start)
s = s[:lm_places_start] + ',' + ','.join(lm_js) + Q(r"]}),") + s[lm_places_end:]

rep("pe=l.useRef(null),me=l.useRef(null),he=l.useRef(null),ge=l.useRef(null),_e=l.useRef(0)",
    "pe=l.useRef(null),me=l.useRef(null),he=l.useRef(null),ge=l.useRef(null),_e=l.useRef(0),lmFromSyria=l.useRef(!1),lmMapFailed=l.useRef(!1)")
rep('async function Ce(e=!1){', Q(r'''async function lmOpenSyria(id){await Ce();if(lmMapFailed.current)return;lmFromSyria.current=!0;ce(id);id==='govquiz'?P('govquiz'):P('setup');window.scrollTo(0,0)}function lmBackSyria(){lmFromSyria.current=!1;fe(!1),H(null),U(null),P(null),ef('back'),_('hub');window.scrollTo(0,0)}async function Ce(e=!1){lmFromSyria.current=!1,lmMapFailed.current=!0;'''))
rep(Q(r"try{let t=O??await ya();k(t),P(e?'menu':null)"), Q(r"try{let t=O??await ya();k(t),lmMapFailed.current=!1,P(e?'menu':null)"))
rep(Q(r"onBack:()=>P('menu')"), Q(r"onBack:lmFromSyria.current?lmBackSyria:()=>P('menu')"), 2)


# Remove the duplicate atlas-sheet button from أسئلة سوريا only; keep the map screen button.
rep(lm_atlas_anchor + "})", "null")

# The removed button previously enabled compact layout rules on this screen.
# Tie the same rules to the existing options grid so all card styles stay unchanged.
import os as _lm_os
_lm_base_css = _lm_os.path.join(_lm_os.path.dirname(_lm_os.path.abspath(dst)), 'index-DRcEB6p1.css')
with open(_lm_os.path.join(_lm_os.path.dirname(_lm_os.path.abspath(src)), 'index-DRcEB6p1.css'), encoding='utf8') as _lm_f:
    _lm_c = _lm_f.read()
_lm_old_selector = ':has(.gov-mistakes-pill)'
_lm_new_selector = ':has(.gov-mistakes-pill,.gov-home-grid)'
assert _lm_c.count(_lm_old_selector) + _lm_c.count(_lm_new_selector) == 9
with open(_lm_base_css, 'w', encoding='utf8') as _lm_f:
    _lm_f.write(_lm_c.replace(_lm_old_selector, _lm_new_selector))

# Active challenges opened from أسئلة سوريا also return there when the player exits.
for lm_start in [
    Q(r"q.jsx(m_,{map:O,confirmExit:c,soundOn:u,onToggleSound:d,exitPromptNonce:s,"),
    Q(r"q.jsx(og,{map:O,progress:w,count:L,onCorrect:h,"),
    Q(r"q.jsx(ag,{count:L,onCorrect:h,"),
]:
    lm_exit = Q(r"onExit:()=>P(null),")
    rep(lm_start + lm_exit, lm_start + Q(r"onExit:lmFromSyria.current?lmBackSyria:()=>P(null),"))

# Keep the confirmation dialog, and route confirmed exits from these challenges back to أسئلة سوريا.
rep(Q(r"function xe(){fe(!1),ef('back'),i()}"), Q(r"function xe(){if(lmFromSyria.current){lmBackSyria();return}fe(!1),ef('back'),i()}"))
rep("if(de)return q.jsx(h_,{title:de.title,score:de.score,total:de.total,answers:de.answers,onBack:r})",
    Q(r"if(de)return q.jsx(h_,{title:de.title,score:de.score,total:de.total,answers:de.answers,onBack:lmFromSyria.current?()=>{lmFromSyria.current=!1,H(null),U(null),P(null),_('hub'),window.scrollTo(0,0)}:r})"))

# Preserve post-processing applied to the previously published build.
import re
s = re.sub(B + r'((?:aria|data)-[a-z-]+)' + B + ':', lambda m: '"' + m.group(1) + '":', s)
api_old = 'fetch(' + B + '/api/place-info?'
s = s.replace(api_old, 'Promise.resolve(new Response(' + B + '{}' + B + ',{status:404})) || ' + api_old)
rep('يضبط صوت العود من الكتم حتى المستوى العالي.', 'يضبط مستوى الصوت من الكتم حتى المستوى العالي.')

open(dst, 'w', encoding='utf8').write(s)
# Slightly smaller cards across the whole أسئلة سوريا options grid.
import os
lm_css_path = os.path.join(os.path.dirname(os.path.abspath(dst)), 'lm-overrides.css')
lm_css_start = '/* ===== lm: compact Syria questions cards ===== */'
lm_css_end = '/* ===== end compact Syria questions cards ===== */'
lm_css = lm_css_start + r'''
.home.gov-home .gov-home-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}
.home.gov-home .gov-home-grid > .gov-home-card{box-sizing:border-box;min-height:82px;padding:4px 5px;gap:2px;border-radius:15px;overflow:visible}
.home.gov-home .gov-home-grid > .gov-home-card > .gov-home-icon{width:36px;height:36px;border-radius:10px}
.home.gov-home .gov-home-grid > .gov-home-card > .gov-home-icon svg{width:20px;height:20px}
.home.gov-home .gov-home-grid > .gov-home-card > strong{font-family:"Najwa Arabic",sans-serif;font-weight:400;font-size:13px;line-height:17px;max-width:100%;margin:0;white-space:normal;overflow-wrap:normal}
.home.gov-home .gov-home-grid > .gov-home-card > span:not(.gov-home-icon){font-family:"Najwa Arabic",sans-serif;font-weight:400;font-size:11.5px;line-height:14.5px;max-width:100%;margin:0;white-space:normal;overflow-wrap:normal}
''' + lm_css_end + '\n'
lm_existing_css = open(lm_css_path, encoding='utf8').read()
if lm_css_start in lm_existing_css:
    lm_a = lm_existing_css.index(lm_css_start)
    lm_b = lm_existing_css.index(lm_css_end, lm_a) + len(lm_css_end)
    lm_existing_css = lm_existing_css[:lm_a] + lm_existing_css[lm_b:]
with open(lm_css_path, 'w', encoding='utf8') as lm_f:
    lm_f.write(lm_existing_css.rstrip() + '\n\n' + lm_css)

print('patched ok', len(s))
