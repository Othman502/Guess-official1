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


# Faster place-question images: supported Wikimedia thumbnails and decoded preloading.
import os as _img_os, json as _img_json
_img_js = r'''
var lmImgData=null,lmPhotos=new Map,lmRatios=new Map,lmLastRatio="3 / 2";
function lmThumb(u){
 if(!u)return u;
 let m=/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2})\/([^/?#]+)$/.exec(u);
 if(!m)return u;
 return "https://upload.wikimedia.org/wikipedia/commons/thumb/"+m[1]+"/"+m[2]+"/960px-"+m[2];
}
var lmPickOriginal=lmPick;
lmPick=function(m,p,k){return lmThumb(lmPickOriginal(m,p,k));};
function lmPhoto(url,priority){
 if(!url)return null;
 let existing=lmPhotos.get(url);
 if(existing){
   if(priority==="high"&&!existing.done)existing.img.fetchPriority="high";
   lmPhotos.delete(url);lmPhotos.set(url,existing);
   return existing;
 }
 let img=new Image(),c={url:url,img:img,ready:false,failed:false,done:false};
 img.decoding="async";
 img.fetchPriority=priority||"auto";
 c.promise=new Promise(resolve=>{
   let fail=()=>{if(c.done)return;c.done=true;c.failed=true;resolve(c);};
   img.onload=()=>{
     let ok=()=>{
       if(c.done)return;
       c.done=true;c.ready=true;
       lmRatios.set(url,img.naturalWidth+" / "+img.naturalHeight);
       resolve(c);
     };
     img.decode().then(ok,()=>{if(img.naturalWidth>0)ok();else fail();});
   };
   img.onerror=fail;
   img.src=url;
 });
 lmPhotos.set(url,c);
 if(lmPhotos.size>16){
   for(let [key,value] of lmPhotos){
     if(lmPhotos.size<=16)break;
     if(value.done&&key!==url)lmPhotos.delete(key);
   }
 }
 return c;
}
function lmPreload(items,start){
 if(!items||!items.length)return;
 lmImgLoad().then(m=>{
   if(!m)return;
   let count=0;
   for(let item of items){
     if(!item||!item.place){count++;continue;}
     let url=lmPick(m,item.place,item.key);
     if(url){
       let old=lmPhotos.get(url);
       if(old&&old.failed&&start)lmPhotos.delete(url);
       lmPhoto(url,start&&count===0?"high":"low");
     }
     count++;
   }
 }).catch(()=>{});
}
function LmPlaceImage({primary:primary,neutral:neutral}){
 let ref=l.useRef(null);
 let [,force]=l.useReducer(x=>x+1,0);
 if(ref.current===null){
   let url=primary,entry=url?lmPhotos.get(url):null;
   ref.current={attempt:0,url:url,entry:entry||null,fade:!(entry&&entry.ready),ratio:lmRatios.get(url)||lmLastRatio};
 }
 let st=ref.current;
 // A preloaded image may finish between rendering and the effect.
 if(st.url&&!st.entry)st.entry=lmPhotos.get(st.url)||null;
 l.useEffect(()=>{
   let alive=true;
   function begin(retry){
     if(!alive||!st.url||st.attempt>1)return;
     if(retry&&lmPhotos.get(st.url)&&lmPhotos.get(st.url).failed)lmPhotos.delete(st.url);
     let entry=(!retry&&st.entry&&!st.entry.failed)?st.entry:lmPhoto(st.url,"high");
     if(!retry&&entry.failed)entry=lmPhoto(st.url,"high");
     st.entry=entry;
     entry.promise.then(result=>{
       if(!alive||st.entry!==result)return;
       if(result.failed){advance();return;}
       force();
     });
   }
   function advance(){
     if(!alive)return;
     let old=st.url;
     st.attempt++;
     st.url=st.attempt===1?neutral:null;
     st.entry=null;
     st.fade=true;
     if(st.url){
       begin(st.url===old);
       if(st.entry&&st.entry.ready)st.fade=false;
     }
     force();
   }
   st.advance=advance;
   begin(false);
   return()=>{alive=false;};
 },[]);
 let ready=!!(st.url&&st.entry&&st.entry.ready&&!st.entry.displayFailed);
 l.useLayoutEffect(()=>{
   if(ready){
     lmLastRatio=st.entry.img.naturalWidth+" / "+st.entry.img.naturalHeight;
     st.ratio=lmLastRatio;
   }else if(!st.initial){
     // Keep the reserved box stable while loading.
   }
   st.initial=true;
 });
 let content;
 if(ready){
   let entry=st.entry;
   content=q.jsx("img",{
     src:entry.url,alt:"",decoding:"sync",fetchPriority:"high",
     className:st.fade?"lm-place-fade":"",
     onError:()=>{
       if(st.entry!==entry)return;
       entry.displayFailed=true;
       if(lmPhotos.get(entry.url)===entry)lmPhotos.delete(entry.url);
       if(st.advance)st.advance();
     }
   },st.attempt+":"+entry.url);
 }else{
   content=q.jsx("div",{className:"lm-place-ph","aria-hidden":"true",style:{aspectRatio:st.ratio}});
 }
 return content;
}
function sg({place:e,revealed:t,qkey:n,upcoming:lmUpcoming}){
 let [r,i]=l.useState(()=>lmImgData);
 l.useEffect(()=>{let alive=true;if(!lmImgData)lmImgLoad().then(m=>{if(alive)i(m)});return()=>{alive=false;};},[]);
 let m=r||lmImgData;
 let primary=lmPick(m,e,n),gov=m&&m.govFallback&&m.govFallback[e.govId],neutral=gov&&gov.neutral?lmThumb(gov.neutral):null;
 let nextRef=l.useRef(lmUpcoming);
 nextRef.current=lmUpcoming;
 l.useEffect(()=>{
   let alive=true;
   lmImgLoad().then(data=>{
     if(!alive||!data)return;
     let current=lmPick(data,e,n);
     let entry=current?lmPhoto(current,"high"):null;
     // Start the following images after the current one has had priority.
     let following=()=>{if(alive)lmPreload(nextRef.current||[],false);};
     if(entry&&!entry.done)entry.promise.then(following);
     else following();
   }).catch(()=>{});
   return()=>{alive=false;};
 },[n,e]);
 return q.jsxs("section",{className:"lm-place-card "+(t?"is-revealed":""),children:[
   q.jsxs("div",{className:"lm-place-meta",children:[
     q.jsx("span",{className:"lm-place-badge",children:e.kind}),
     q.jsx("span",{className:"lm-place-mode",children:"مدن وبلدات وقرى"})
   ]}),
   q.jsx("figure",{className:"lm-place-figure",children:m?
     q.jsx(LmPlaceImage,{primary:primary,neutral:neutral},String(n)):
     q.jsx("div",{className:"lm-place-ph","aria-hidden":"true",style:{aspectRatio:lmLastRatio}})}),
   t&&q.jsxs("div",{className:"lm-place-reveal",children:[
     q.jsx("strong",{children:e.nameAr}),
     q.jsx("span",{children:K[e.govId]}),
     e.neighbors&&e.neighbors.length>0&&q.jsxs("span",{children:["الجوار: ",e.neighbors.join("، ")]})
   ]})
 ]});
}
'''
_img_a = s.index('function sg({place:e,revealed:t,qkey:n})')
_img_b = s.index('var cg=', _img_a)
s = s[:_img_a] + _img_js + s[_img_b:]
rep(Q(r"function lmImgLoad(){return lmImgP||=fetch('/data/place-images.json').then(e=>e.json()).catch(()=>null),lmImgP}"),
    r'''function lmImgLoad(){return lmImgP||=fetch("/data/place-images.json").then(e=>e.json()).then(e=>(lmImgData=e)).catch(()=>null),lmImgP}''')
rep(Q(r"function Ee(e,t,n=!1){ef('forward');"),
    Q(r"function Ee(e,t,n=!1){if(t.some(x=>x&&x.place))lmPreload(t.slice(0,3),true);ef('forward');"))
rep('q.jsx(sg,{place:e.place,revealed:V.picked!=null,qkey:e.key})',
    'q.jsx(sg,{place:e.place,revealed:V.picked!=null,qkey:e.key,upcoming:V.items.slice(V.index+1,V.index+3)})')

_img_site = _img_os.path.dirname(_img_os.path.dirname(_img_os.path.abspath(dst)))
_img_index = _img_os.path.join(_img_site, 'index.html')
with open(_img_index, encoding='utf8') as _f:
    _img_html = _f.read()
_img_link = '<link rel="preconnect" href="https://upload.wikimedia.org" />'
if _img_link not in _img_html:
    assert '<meta charset="UTF-8" />' in _img_html
    _img_html = _img_html.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    ' + _img_link, 1)
    with open(_img_index, 'w', encoding='utf8') as _f:
        _f.write(_img_html)

_img_css_path = _img_os.path.join(_img_site, 'assets', 'lm-overrides.css')
_img_css_start = '/* ===== lm: faster place images ===== */'
_img_css_end = '/* ===== end faster place images ===== */'
with open(_img_css_path, encoding='utf8') as _f:
    _img_css_existing = _f.read()
if _img_css_start in _img_css_existing:
    _a = _img_css_existing.index(_img_css_start)
    _b = _img_css_existing.index(_img_css_end, _a) + len(_img_css_end)
    _img_css_existing = (_img_css_existing[:_a].rstrip() + '\n\n' + _img_css_existing[_b:].lstrip()).strip()
_img_css = _img_css_start + '''
.lm-place-figure .lm-place-ph{background:#edebe0;max-height:34dvh}
.lm-place-figure img.lm-place-fade{animation:lm-place-fade 150ms ease-out both!important}
@keyframes lm-place-fade{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.lm-place-figure img.lm-place-fade{animation:none!important}}
''' + _img_css_end + '\n'
with open(_img_css_path, 'w', encoding='utf8') as _f:
    _f.write(_img_css_existing.rstrip() + '\n\n' + _img_css)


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

# Move governorate photos from «اختر محافظتك» to the big map.
import os as _gv_os
_gv_start_anchor = Q(r"q.jsxs('button',{type:'button',className:'gov-home-card',onClick:()=>{ef('forward'),_('pick')},children:[")
_gv_end_anchor = Q(r"q.jsx('span',{children:'250 سؤالاً لكل محافظة'})]}),")
assert s.count(_gv_start_anchor) == 1
_gv_a = s.index(_gv_start_anchor)
_gv_b = s.index(_gv_end_anchor, _gv_a) + len(_gv_end_anchor)
assert _gv_b - _gv_a < 1500
s = s[:_gv_a] + s[_gv_b:]

_gv_js = r'''function LmGovPhotos({govId:govId}){
 let [photos,setPhotos]=l.useState(()=>pa?[...pa]:null);
 let [opened,setOpened]=l.useState(null);
 let closeRef=l.useRef(null),triggerRef=l.useRef(null);
 l.useEffect(()=>{
   let alive=true;
   o_().then(data=>{if(alive)setPhotos(data||[]);});
   return ()=>{alive=false;};
 },[]);
 l.useEffect(()=>{
   if(!opened)return;
   closeRef.current&&closeRef.current.focus({preventScroll:true});
   function key(e){
     if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();setOpened(null);}
     else if(e.key==="Tab"){e.preventDefault();closeRef.current&&closeRef.current.focus();}
   }
   window.addEventListener("keydown",key,true);
   return ()=>{
     window.removeEventListener("keydown",key,true);
     triggerRef.current&&triggerRef.current.isConnected&&triggerRef.current.focus({preventScroll:true});
   };
 },[opened]);
 let cover=xa(govId+"-1.jpg");
 let list=(photos||[]).filter(p=>p.governorateId===govId);
 list=list.slice().sort((a,b)=>Number(xa(b.imageFile)===cover)-Number(xa(a.imageFile)===cover));
 // The picker cover always comes first. Preserve the other governorate photos
 // used by its questions, except portraits and crowded market scenes.
 list=list.filter(p=>xa(p.imageFile)===cover||(p.photoType!=="person"&&p.id!=="damascus-3"&&p.id!=="aleppo-3"));
 if(!list.length||xa(list[0].imageFile)!==cover){
   list=[{id:govId+"-1",governorateId:govId,imageFile:govId+"-1.jpg",landmarkNameAr:K[govId]},...list];
 }
 return q.jsxs("div",{className:"lm-gov-gallery",children:[
   q.jsx("div",{className:"lm-gov-photos",role:"group","aria-label":"صور "+K[govId],dir:"rtl",children:list.map(p=>
     q.jsxs("button",{type:"button",className:"lm-gov-photo","aria-label":"تكبير صورة "+p.landmarkNameAr,onClick:e=>{triggerRef.current=e.currentTarget;setOpened(p);},children:[
       q.jsx("span",{className:"lm-gov-photo-frame",children:q.jsx("img",{src:xa(p.imageFile),alt:p.landmarkNameAr,width:640,height:400,decoding:"async"})}),
       q.jsx("span",{className:"lm-gov-photo-caption",children:p.landmarkNameAr})
     ]},p.id))}),
   opened&&d.createPortal(q.jsx("div",{className:"lm-gov-lightbox",dir:"rtl",role:"dialog","aria-modal":"true","aria-label":opened.landmarkNameAr,onClick:e=>{if(e.target===e.currentTarget)setOpened(null);},children:
     q.jsxs("figure",{className:"lm-gov-lightbox-card",children:[
       q.jsxs("div",{className:"lm-gov-lightbox-head",children:[
         q.jsx("span",{children:K[govId]}),
         q.jsx("button",{ref:closeRef,type:"button",className:"lm-gov-lightbox-close",onClick:()=>setOpened(null),children:"إغلاق ✕"})
       ]}),
       q.jsx("div",{className:"lm-gov-lightbox-frame",children:q.jsx("img",{src:xa(opened.imageFile),alt:opened.landmarkNameAr})}),
       q.jsxs("figcaption",{children:[
         q.jsx("strong",{children:opened.landmarkNameAr}),
         opened.hintAr&&q.jsx("span",{children:opened.hintAr})
       ]})
     ]})
   }),document.body)
 ]});
}
'''
_gv_map = 'function tg({map:e,progress:t,challengePrompt:n,challengeBar:r,revealTarget:i,onExit:a,onOpenChallenges:o,onStartGovernorate:s,onMapPick:c}){'
rep(_gv_map, _gv_js + _gv_map)
rep(Q(r"q.jsxs('div',{className:'atlas-sheet-actions',children:[q.jsxs('button',{type:'button',className:'atlas-cta',onClick:()=>s(ae),children:['ابدأ أسئلة ',K[ae]]})"),
    Q(r"q.jsx(LmGovPhotos,{govId:ae},ae),q.jsxs('div',{className:'atlas-sheet-actions',children:[q.jsxs('button',{type:'button',className:'atlas-cta',onClick:()=>s(ae),children:['ابدأ أسئلة ',K[ae]]})"))
rep('اختر محافظتك: 250 سؤالاً لكل محافظة. اختر الفئة وعدد الأسئلة من 5 إلى 30.',
    'أسئلة المحافظة: اضغط على المحافظة في خريطة سوريا ثم ابدأ أسئلة المحافظة. لكل محافظة 250 سؤالاً. اختر الفئة وعدد الأسئلة من 5 إلى 30.')

_gv_css_path = _gv_os.path.join(_gv_os.path.dirname(_gv_os.path.abspath(dst)), 'lm-overrides.css')
_gv_css_start = '/* ===== lm: governorate photos on map ===== */'
_gv_css_end = '/* ===== end governorate photos on map ===== */'
_gv_existing = open(_gv_css_path, encoding='utf8').read()
if _gv_css_start in _gv_existing:
    _gv_x = _gv_existing.index(_gv_css_start)
    _gv_y = _gv_existing.index(_gv_css_end, _gv_x) + len(_gv_css_end)
    _gv_existing = _gv_existing[:_gv_x] + _gv_existing[_gv_y:]
_gv_css = _gv_css_start + r'''
.atlas-map-screen .atlas-sheet{max-height:60dvh}
.atlas-map-screen .atlas-sheet>*{flex-shrink:0}
.lm-gov-gallery{width:100%;min-width:0;flex:none}
.lm-gov-photos{display:flex;flex-direction:row;gap:8px;width:100%;overflow-x:auto;overflow-y:hidden;direction:rtl;box-sizing:border-box;padding:1px 1px 5px;scroll-snap-type:x proximity;overscroll-behavior-x:contain;touch-action:pan-x;scrollbar-width:thin;scrollbar-color:#b9a779 #edebe0;-webkit-overflow-scrolling:touch}
.atlas-sheet button.lm-gov-photo{display:flex;flex:0 0 126px;flex-direction:column;align-items:stretch;gap:3px;width:126px;min-width:0;margin:0;padding:0;border:0;border-radius:16px;background:transparent;color:#260f14;cursor:pointer;text-align:center;scroll-snap-align:start;font-family:"Najwa Arabic",sans-serif;font-weight:400}
.atlas-sheet .lm-gov-photo-frame{display:block;width:100%;aspect-ratio:16/10;box-sizing:border-box;margin:0;padding:0;border:3px solid #4a151e;border-radius:16px;overflow:hidden;background:#edebe0;box-shadow:0 2px 6px rgba(38,15,20,.18);line-height:0}
.lm-gov-photo-frame img{display:block;width:100%;height:100%;object-fit:contain;object-position:center}
.atlas-sheet .lm-gov-photo-caption{display:block;margin:0;color:#4a151e;font-family:"Najwa Arabic",sans-serif;font-weight:400;font-size:12px;line-height:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.atlas-sheet button.lm-gov-photo,.lm-gov-lightbox-close{-webkit-tap-highlight-color:transparent}
.home.gov-home .gov-home-grid > .gov-home-card:last-child:nth-child(odd){grid-column:1 / -1}
.lm-gov-lightbox{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;background:rgba(38,15,20,.88)}
.lm-gov-lightbox-card{box-sizing:border-box;width:100%;max-width:720px;max-height:calc(100dvh - 32px);overflow:auto;margin:0;padding:10px;background:#fbf9f4;border:1px solid #b9a779;border-radius:20px;color:#260f14;font-family:"Najwa Arabic",sans-serif;font-weight:400}
.lm-gov-lightbox-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;font-size:18px;color:#260f14}
.lm-gov-lightbox-close{min-height:36px;padding:4px 14px;border:1px solid #4a151e;border-radius:999px;background:#edebe0;color:#260f14;font-family:"Najwa Arabic",sans-serif;font-weight:400;font-size:15px;cursor:pointer}
.lm-gov-lightbox-frame{box-sizing:border-box;border:3px solid #4a151e;border-radius:16px;overflow:hidden;background:#edebe0;line-height:0}
.lm-gov-lightbox-frame img{display:block;width:100%;height:auto;max-height:60dvh;object-fit:contain}
.lm-gov-lightbox-card figcaption{display:flex;flex-direction:column;gap:3px;margin-top:10px;text-align:center;color:#4a151e;font-size:15px;line-height:1.5}
.lm-gov-lightbox-card figcaption strong{color:#260f14;font-weight:400;font-size:18px}
.lm-gov-lightbox *, .lm-gov-gallery *{font-family:"Najwa Arabic",sans-serif;font-weight:400}
.atlas-sheet button.lm-gov-photo:focus-visible,.lm-gov-lightbox-close:focus-visible{outline:2px solid #988561;outline-offset:2px}
''' + _gv_css_end + '\n'
with open(_gv_css_path, 'w', encoding='utf8') as _gv_f:
    _gv_f.write(_gv_existing.rstrip() + '\n\n' + _gv_css)

open(dst, 'w', encoding='utf8').write(s)


# ===== lm: fix pin-the-place map challenge =====
def _lm_fix_pin_challenge():
 global s
 import os as _os, json as _json, math as _math
 _root = _os.path.dirname(_os.path.dirname(_os.path.abspath(dst)))
 _quiz_path = _os.path.join(_root, 'data', 'syria-extra-quizzes.json')
 _layers_path = _os.path.join(_root, 'data', 'syria-layers.json')
 _quiz = _json.load(open(_quiz_path, encoding='utf8'))
 _layers = _json.load(open(_layers_path, encoding='utf8'))
 _pr = _layers['projection']
 _key = 'اضغط المكان الصح على الخريطة'
 _gov = {g['id']: g.get('nameAr') for g in _json.load(open(_os.path.join(_root, 'data', 'governorates', 'syria-map.json'), encoding='utf8'))['governorates']}

 def _proj(lat, lon):
  return [round(lon*_pr['k']*_pr['scale']+_pr['ox'], 2), round(-lat*_pr['scale']+_pr['oy'], 2)]
 def _inv(x, y):
  return round((_pr['oy']-y)/_pr['scale'], 5), round((x-_pr['ox'])/(_pr['k']*_pr['scale']), 5)
 def _near(p, a, b):
  dx, dy = b[0]-a[0], b[1]-a[1]
  z = 0 if dx == dy == 0 else max(0, min(1, ((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)))
  return [a[0]+z*dx, a[1]+z*dy]
 def _inside(p, poly):
  x,y=p; c=False
  for a,b in zip(poly,poly[1:]+poly[:1]):
   if (a[1]>y)!=(b[1]>y) and x < (b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:
    c=not c
  return c

 _rivers = {
  'نهر الفرات': 'يدخل الفرات سوريا قرب جرابلس، ويمرّ ببحيرة الأسد والرقة ودير الزور، ثم يخرج إلى العراق قرب البوكمال.',
  'نهر الخابور': 'ينبع الخابور قرب رأس العين، ويمرّ بالحسكة، ويصبّ في الفرات قرب البصيرة في دير الزور.',
  'نهر العاصي': 'يجري العاصي من الجنوب إلى الشمال، ويمرّ بحمص وحماة وسهل الغاب.',
  'نهر بردى': 'يجري نهر بردى عبر وادي بردى ومدينة دمشق، ثم نحو الغوطة.',
  'نهر اليرموك': 'يجري نهر اليرموك في الجنوب، ويشكّل جزءًا من الحدود بين سوريا والأردن.',
  'نهر دجلة': 'يمرّ نهر دجلة بالطرف الشمالي الشرقي من سوريا، في محافظة الحسكة.',
  'نهر البليخ': 'يجري نهر البليخ جنوبًا من منطقة تل أبيض، ويصبّ في الفرات عند الرقة.',
  'نهر قويق': 'يمرّ نهر قويق بمدينة حلب، ويتجه جنوبًا منها.',
  'النهر الكبير الجنوبي': 'يصبّ النهر الكبير الجنوبي في البحر المتوسط، ويشكّل جزءًا من الحدود بين سوريا ولبنان.',
  'نهر الأعوج': 'يجري نهر الأعوج في ريف دمشق، جنوب مدينة دمشق.',
  'نهر عفرين': 'يمرّ نهر عفرين بمنطقة عفرين في شمال غرب سوريا.',
  'نهر الساجور': 'يجري نهر الساجور شرق حلب، ويصبّ في الفرات.',
  'النهر الكبير الشمالي': 'يجري النهر الكبير الشمالي في محافظة اللاذقية، ويصبّ في البحر المتوسط.'
 }
 _regions = {
  'جبل الشيخ (حرمون)': ([[33.32,35.86],[33.41379,35.85741],[33.52,35.90]], 62),
  'جبل العرب': ([[32.50,36.72],[32.67395,36.74141],[32.85,36.76]], 72),
  'جبال الساحل السوري': ([[36.02,35.98],[35.75,36.10],[35.45,36.15],[35.25,36.28338],[35.00,36.23],[34.80,36.25]], 60),
  'جبل عبد العزيز': ([[36.43,40.05],[36.42857,40.30352],[36.42,40.55]], 62),
  'جبل البشري': ([[35.20,39.05],[35.35449,39.28944],[35.55,39.55]], 65),
  'سهل حوران': ([[32.62,36.20],[32.72,36.24],[32.98,36.30]], 72),
  'سهل الغاب': ([[35.35,36.36],[35.59975,36.32134],[35.85,36.36]], 56),
  'سهل عكار': ([[34.64,35.98],[34.70,36.10],[34.76,36.22]], 62),
  'بادية الشام': ([[33.55,38.20],[34.00,38.60],[34.55,38.95],[35.00,39.35]], 125),
  'الجزيرة السورية': ([[36.70,39.65],[36.60,40.60],[36.65,41.55]], 110),
  'الغوطة': ([[33.49,36.32],[33.527,36.389],[33.56,36.45]], 60)
 }
 _regional = {
  'بادية الشام': 'بادية الشام منطقة واسعة تمتد في وسط سوريا وجنوبها الشرقي، وتتجاوز حدود محافظة واحدة.',
  'الجزيرة السورية': 'الجزيرة السورية منطقة واسعة في شمال شرق سوريا، وتشمل الحسكة وأجزاء من الرقة.',
  'جبال الساحل السوري': 'تمتد جبال الساحل السوري من الشمال إلى الجنوب، بموازاة الساحل في اللاذقية وطرطوس.',
  'جبل الشيخ (حرمون)': 'جبل الشيخ سلسلة جبلية في جنوب غرب سوريا، عند التقاء سوريا بلبنان.'
 }
 _phrases = {
  'مدينة':'مدينة في محافظة',
  'معبر':'معبر حدودي في محافظة',
  'أثر':'موقع أثري في محافظة',
  'ميناء':'ميناء في محافظة',
  'بحيرة':'بحيرة في محافظة',
  'تضاريس':'منطقة طبيعية في محافظة'
 }
 _features = {f['nameAr']: (kind, f) for kind, key in [('river','rivers'),('lake','lakes')] for f in _layers[key]}
 _items = _quiz[_key]
 assert len(_items) == 101

 for _x in _items:
  _name = _x['target']
  if _name in _features:
   _kind, _f = _features[_name]
   if _kind == 'river':
    _lines = _f['points']
    _candidates = [_near([_x['x'],_x['y']], a, b) for line in _lines for a,b in zip(line,line[1:])]
    _p = min(_candidates, key=lambda p:_math.hypot(p[0]-_x['x'],p[1]-_x['y']))
    _x['x'],_x['y'] = round(_p[0],2),round(_p[1],2)
    _x['geometry'] = {'type':'river','id':_f['id'],'lines':_lines}
    _x['radius'] = 55
    _x['q'] = 'اضغط على أي نقطة من مجرى ' + _name
   else:
    _poly = _f['points']
    _xs=[p[0] for p in _poly];_ys=[p[1] for p in _poly]
    _best=None
    for _i in range(61):
     for _j in range(61):
      _p=[min(_xs)+(max(_xs)-min(_xs))*_i/60,min(_ys)+(max(_ys)-min(_ys))*_j/60]
      if _inside(_p,_poly):
       _edge=min(_math.dist(_p,_near(_p,a,b)) for a,b in zip(_poly,_poly[1:]+_poly[:1]))
       if _best is None or _edge>_best[0]:_best=(_edge,_p)
    assert _best is not None
    _x['x'],_x['y']=[round(v,2) for v in _best[1]]
    _x['geometry']={'type':'lake','id':_f['id'],'lines':[_poly+[_poly[0]]],'polygon':_poly}
    _x['radius']=55
    _x['q']='اضغط على موقع ' + _name + ' على الخريطة'
   _x['lat'],_x['lon']=_inv(_x['x'],_x['y'])
   _x['explanation']=_rivers[_name] if _kind=='river' else _name+' في محافظة '+_gov[_x['govId']]+'.'
  else:
   _x['x'],_x['y']=[round(v,1) for v in _proj(_x['lat'],_x['lon'])]
   _x['radius']=72
   _x['q']='اضغط على موقع '+_name+' على الخريطة'
   _x['explanation']=_regional.get(_name, _name+' '+_phrases[_x['kind']]+' '+_gov[_x['govId']]+'.')
   if _name in _regions:
    _line,_radius=_regions[_name]
    _x['geometry']={'type':'region','lines':[[_proj(*p) for p in _line]]}
    _x['radius']=_radius
  if _x['kind'] in ('معبر','ميناء','بحيرة'):
   _x['explanation']=_name+' في محافظة '+_gov[_x['govId']]+'.'
  elif _x['kind']=='تضاريس' and _name not in _regional:
   _x['explanation']='يقع '+_name+' في محافظة '+_gov[_x['govId']]+'.'
   if _name=='الغوطة':_x['explanation']='تقع الغوطة في محافظة ريف دمشق، حول مدينة دمشق.'
  _x['answer']={'govId':_x['govId'],'x':_x['x'],'y':_x['y']}

 with open(_quiz_path,'w',encoding='utf8') as _out:
  _json.dump(_quiz,_out,ensure_ascii=False,indent=1)
  _out.write('\n')


 _PIN_JS="\nfunction lmPinDistance(px,py,item){\n const geometry=item.geometry;\n if(!geometry)return Math.hypot(px-item.x,py-item.y);\n if(geometry.type==='lake'){\n   const poly=geometry.polygon;\n   let inside=false;\n   for(let i=0,j=poly.length-1;i<poly.length;j=i++){\n     const a=poly[i],b=poly[j];\n     if((a[1]>py)!==(b[1]>py)&&px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0])inside=!inside;\n   }\n   if(inside)return 0;\n }\n const p=lmPinNearest(px,py,item);\n return Math.hypot(px-p.x,py-p.y);\n}\nfunction lmPinNearest(px,py,item){\n if(!item.geometry)return {x:item.x,y:item.y};\n let best={x:item.x,y:item.y},distance=Infinity;\n for(const line of item.geometry.lines)for(let i=1;i<line.length;i++){\n   const a=line[i-1],b=line[i],dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;\n   const z=len?Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/len)):0;\n   const x=a[0]+z*dx,y=a[1]+z*dy,d=Math.hypot(px-x,py-y);\n   if(d<distance){distance=d;best={x,y};}\n }\n return best;\n}\nfunction lmPinSimilar(a,b){\n return Math.hypot(a.x-b.x,a.y-b.y)<12&&a.kind!=='نهر'&&b.kind!=='نهر';\n}\nfunction lmPinDistinct(selected,all){\n const result=selected.slice();\n for(let i=1;i<result.length;i++){\n   if(!result.slice(0,i).some(a=>lmPinSimilar(a,result[i])))continue;\n   const candidates=all.filter(candidate=>!result.includes(candidate)&&!result.some((a,j)=>j!==i&&lmPinSimilar(a,candidate)));\n   if(candidates.length)result[i]=candidates[Math.floor(Math.random()*candidates.length)];\n }\n return result;\n}\nfunction lmPinDraw(ctx,toScreen,reveal){\n ctx.save();\n const color=reveal.ok?'#007A3D':'#4a151e';\n const target=toScreen(reveal.x,reveal.y);\n const geometry=reveal.geometry;\n if(geometry&&(geometry.type==='river'||geometry.type==='lake')){\n   ctx.save();\n   ctx.beginPath();\n   for(const line of geometry.lines){\n     line.forEach((p,i)=>{const v=toScreen(p[0],p[1]);i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y);});\n     if(geometry.type==='lake')ctx.closePath();\n   }\n   ctx.lineJoin='round';ctx.lineCap='round';\n   ctx.strokeStyle='#fbf9f4';ctx.lineWidth=6;ctx.stroke();\n   ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();\n   if(geometry.type==='lake'){ctx.fillStyle='#4d7591';ctx.fill();}\n   ctx.restore();\n }\n if(reveal.pick){\n   const p=toScreen(reveal.pick.x,reveal.pick.y);\n   if(Math.hypot(p.x-target.x,p.y-target.y)>5){\n     ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(target.x,target.y);\n     ctx.setLineDash([5,4]);ctx.strokeStyle='#4a151e';ctx.lineWidth=1.7;ctx.stroke();ctx.setLineDash([]);\n   }\n   ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);\n   ctx.fillStyle=reveal.ok?'#007A3D':'#9c2f2f';ctx.fill();\n   ctx.strokeStyle='#fbf9f4';ctx.lineWidth=2;ctx.stroke();\n }\n ctx.beginPath();ctx.arc(target.x,target.y,11,0,Math.PI*2);\n ctx.strokeStyle='#fbf9f4';ctx.lineWidth=5;ctx.stroke();\n ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.stroke();\n ctx.beginPath();ctx.arc(target.x,target.y,4,0,Math.PI*2);\n ctx.fillStyle=color;ctx.fill();\n ctx.restore();\n}\nfunction lmPinPositionFeedback(stage,cam,frame,reveal){\n const box=document.querySelector('.lm-pin-feedback');\n if(!box||!reveal||!frame)return;\n const r=stage.getBoundingClientRect();\n const sy=r.top+frame.oy+(reveal.y-cam.y)*frame.scale*cam.k;\n const height=box.getBoundingClientRect().height||80;\n const low=sy>window.innerHeight-10-height-30;\n if(low){\n   box.style.bottom='auto';\n   box.style.top=Math.max(8,r.top+8)+'px';\n }else{\n   box.style.bottom='';\n   box.style.top='';\n }\n}\nfunction og({map:e,progress:t,count:n,onCorrect:r,onDone:i,onExit:a}){\n const [questions,setQuestions]=l.useState(null),\n [index,setIndex]=l.useState(0),\n [score,setScore]=l.useState(0),\n [answers,setAnswers]=l.useState([]),\n [result,setResult]=l.useState(null),\n [loadError,setLoadError]=l.useState(false),\n [retry,setRetry]=l.useState(0);\n const answered=l.useRef(false),finished=l.useRef(false),lastAdvance=l.useRef(0);\n l.useEffect(()=>{\n   let alive=true;\n   setLoadError(false);\n   answered.current=false;finished.current=false;\n   vd().then(data=>{\n     if(!alive)return;\n     const ids=ro('atlas:tap',data.mapTap.map((item,j)=>'tap-'+j),n);\n     const selected=ids.map(id=>data.mapTap[Number(id.slice(4))]).filter(Boolean);\n     setQuestions(lmPinDistinct(selected,data.mapTap));\n     setIndex(0);setScore(0);setAnswers([]);setResult(null);\n   }).catch(()=>{if(alive)setLoadError(true);});\n   return ()=>{alive=false;};\n },[n,retry]);\n l.useLayoutEffect(()=>{\n   if(!result)return;\n   window.dispatchEvent(new Event('lm-pin-feedback'));\n },[result]);\n const item=questions?.[index];\n if(loadError)return q.jsxs('main',{className:'atlas-screen lm-pin-loading',children:[\n   q.jsx('p',{className:'gov-lead',children:'تعذّر تحميل أسئلة الخريطة.'}),\n   q.jsx('button',{type:'button',className:'primary-btn',onClick:()=>setRetry(v=>v+1),children:'إعادة المحاولة'}),\n   q.jsx('button',{type:'button',className:'ghost-btn',onClick:a,children:'رجوع'})\n ]});\n if(!questions||!item)return q.jsx('main',{className:'atlas-screen lm-pin-loading',children:\n   q.jsx('p',{className:'gov-lead',children:'جارٍ تجهيز التحدي…'})\n });\n const last=index+1>=questions.length;\n function next(){\n   if(!result||!answered.current||finished.current)return;\n   const now=Date.now();\n   if(now-lastAdvance.current<300)return;\n   lastAdvance.current=now;\n   if(last){finished.current=true;i(score,answers);return;}\n   answered.current=false;\n   setResult(null);\n   setIndex(v=>v+1);\n }\n return q.jsxs(q.Fragment,{children:[\n   q.jsx(tg,{\n     map:e,progress:t,challengePrompt:item.q,\n     challengeBar:q.jsx(Cc,{progressLabel:(index+1)+'/'+questions.length,progressPct:(index+(result?1:0))/questions.length*100,score:score,onBack:a,timed:false,label:'اضغط المكان الصح على الخريطة'}),\n     onExit:a,onOpenChallenges:()=>{},onStartGovernorate:()=>{},\n     revealTarget:result?result.reveal:null,\n     onMapPick:(gov,px,py)=>{\n       if(answered.current)return;\n       if(!Number.isFinite(px)||!Number.isFinite(py)||px<0||py<0||px>800||py>680)return;\n       answered.current=true;\n       const distance=lmPinDistance(px,py,item);\n       const ok=distance<=(item.radius??72);\n       const km=Math.round(distance*111.195/128.73056299178324);\n       ok?(Si(),ra(),r(),setScore(v=>v+1)):(Ci(),ia());\n       let nearest={x:item.x,y:item.y};\n       if(item.geometry&&(item.geometry.type==='river'||item.geometry.type==='region'))nearest=lmPinNearest(px,py,item);\n       if(item.geometry&&item.geometry.type==='lake'&&distance>0)nearest=lmPinNearest(px,py,item);\n       const reveal={x:nearest.x,y:nearest.y,pin:true,ok,pick:{x:px,y:py},geometry:item.geometry??null};\n       setResult({ok,km,reveal});\n       setAnswers(v=>[...v,{prompt:item.q,chosen:gov?K[gov]:'خارج الخريطة',correct:item.target,ok,explanation:item.explanation??(item.kind+' في '+K[item.govId]+'.')}]);\n     }\n   }),\n   result&&q.jsxs('div',{\n     className:'atlas-tap-feedback lm-pin-feedback'+(result.ok?' is-correct':' is-wrong'),\n     role:'status',\n     children:[\n       q.jsxs('div',{className:'lm-pin-feedback-copy',children:[\n         q.jsx('p',{className:'lm-pin-result',children:result.ok?'صحيح · '+item.target:'المكان الصحيح: '+item.target}),\n         q.jsx('p',{className:'lm-pin-distance',children:result.ok?'إجابتك قريبة من الموقع المطلوب.':'تبعد إجابتك نحو '+result.km+' كم عن الموقع الصحيح.'})\n       ]}),\n       q.jsx('button',{type:'button',className:'primary-btn',onClick:next,children:last?'عرض النتيجة':'السؤال التالي'})\n     ]\n   })\n ]});\n}\n"
 _PIN_CSS='\n.atlas-map-screen > .atlas-prompt{color:#260f14;background:#fbf9f4;border:1px solid #c7b68f;border-radius:12px;padding:7px 10px;font-size:17px;line-height:1.45;text-align:center;overflow-wrap:anywhere;flex:none}\nhtml.theme-dark .atlas-map-screen > .atlas-prompt{color:#fbf9f4;background:#3a2c22;border-color:#8c7650}\n.atlas-screen.lm-pin-loading{color:#260f14;background:#f5efe0;align-items:center;justify-content:center}\n.atlas-tap-feedback.lm-pin-feedback{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;color:#260f14;background:#fbf9f4;border:1px solid #b9a779;box-shadow:0 4px 16px rgba(38,15,20,.18);box-sizing:border-box}\n.atlas-tap-feedback.lm-pin-feedback.is-correct{border-color:#007A3D}\n.lm-pin-feedback-copy{min-width:0;flex:1;text-align:right}\n.lm-pin-feedback p{margin:0;color:#260f14;line-height:1.4}\n.lm-pin-feedback .lm-pin-result{font-size:16px;color:#4a151e}\n.lm-pin-feedback.is-correct .lm-pin-result{color:#007A3D}\n.lm-pin-feedback .lm-pin-distance{font-size:12px;color:#5f4b3b;margin-top:2px}\n.lm-pin-feedback button{flex:none;min-height:42px;padding:6px 14px}\n@media(max-width:360px){.atlas-tap-feedback.lm-pin-feedback{gap:6px;padding:8px}.lm-pin-feedback button{padding:6px 9px}}\n'

 _a=s.index('function og({map:e,progress:t,count:n,onCorrect:r,onDone:i,onExit:a})')
 _end_js='children:c+1>=o.length?@@عرض النتيجة@@:@@السؤال التالي@@})]})]})}var lmImgP='
 _end_js=_end_js.replace('@@',chr(96))
 _end=s.find(_end_js,_a)
 if _end<0:raise SystemExit('pin component end not found')
 s=s[:_a]+_PIN_JS+s[_end+len(_end_js)-len('var lmImgP='):]

 _ta=s.index('function tg({map:e,progress:t,challengePrompt:n,challengeBar:r,revealTarget:i,onExit:a,onOpenChallenges:o,onStartGovernorate:s,onMapPick:c}){')
 _tb=s.index('var ng=[5,10,15,20,25,30]',_ta)
 _map=s[_ta:_tb]

 def _mr(old,new,count=1):
  nonlocal _map
  if _map.count(old)!=count:
   raise SystemExit('pin map anchor count %d != %d: %s'%(_map.count(old),count,old[:100]))
  _map=_map.replace(old,new)

 _mr('if(t.revealTarget){let n=l(t.revealTarget.x,t.revealTarget.y);',
     'if(t.revealTarget&&t.revealTarget.pin){lmPinDraw(e,l,t.revealTarget);}else if(t.revealTarget){let n=l(t.revealTarget.x,t.revealTarget.y);')
 _mr('let l=Date.now();if(l-x.current<280){',
     'let l=Date.now();if(!c&&l-x.current<280){')
 _mr('onPointerUp:Se,onPointerCancel:Se',
     'onPointerUp:Se,onPointerCancel:c?function(ev){b.current.delete(ev.pointerId);b.current.size<2&&(y.current=null);v.current=null;}:Se')
 _mr('function et(e){let t=f.current;',
     "l.useEffect(()=>{if(c){he();f.current={k:1,x:0,y:0};v.current=null;b.current.clear();y.current=null;me();}},[n]);"
     "l.useEffect(()=>{if(!c)return;const redraw=()=>me();window.addEventListener('lm-pin-feedback',redraw);return()=>window.removeEventListener('lm-pin-feedback',redraw);},[]);"
     "function et(e){let t=f.current;")
 _mr('t.dataset.zoom=f.current.k.toFixed(2),v.fading&&',
     "t.dataset.zoom=f.current.k.toFixed(2),c&&lmPinPositionFeedback(t,f.current,s,_.current?.revealTarget),v.fading&&")
 s=s[:_ta]+_map+s[_tb:]

 # Allow retrying after a failed question-data request.
 _vi=s.index('function vd(){return fd?')
 _vj=s.index('function yd(',_vi)
 _vd=s[_vi:_vj]
 _suffix='return fd=t,pd=null,t})}'
 assert _vd.endswith(_suffix),_vd[-100:]
 s=s[:_vi]+_vd[:-len(_suffix)]+'return fd=t,pd=null,t}).catch(err=>{pd=null;throw err})}'+s[_vj:]

 _css_path=_os.path.join(_root,'assets','lm-overrides.css')
 _cs='/* ===== lm: pin-the-place challenge fixes ===== */'
 _ce='/* ===== end pin-the-place challenge fixes ===== */'
 _css=_cs+_PIN_CSS+_ce+'\n'
 _existing=open(_css_path,encoding='utf8').read()
 if _cs in _existing:
  _x1=_existing.index(_cs);_x2=_existing.index(_ce,_x1)+len(_ce)
  _existing=_existing[:_x1]+_existing[_x2:]
 with open(_css_path,'w',encoding='utf8') as _out:_out.write(_existing.rstrip()+'\n\n'+_css)
 _index= _os.path.join(_root,'index.html')
 _html=open(_index,encoding='utf8').read()
 if '/assets/lm-overrides.css' not in _html:
  assert '</head>' in _html
  _html=_html.replace('</head>','  <link rel="stylesheet" href="/assets/lm-overrides.css">\n  </head>',1)
  with open(_index,'w',encoding='utf8') as _out:_out.write(_html)

 with open(dst,'w',encoding='utf8') as _out:_out.write(s)

_lm_fix_pin_challenge()
# ===== end lm: fix pin-the-place map challenge =====


# Names of the countries bordering Syria.
import os as _nb_os
_nb_dir = _nb_os.path.dirname(_nb_os.path.abspath(__file__))
if _nb_dir not in sys.path:
    sys.path.insert(0, _nb_dir)
from step_neighbors import apply_neighbors as _lm_apply_neighbors
s = _lm_apply_neighbors(s)
with open(dst, 'w', encoding='utf8') as _nb_out:
    _nb_out.write(s)


# Food and dialect questions: remove giveaway location wording.
import sys as _food_sys, os as _food_os
_food_dir = _food_os.path.dirname(_food_os.path.abspath(__file__))
if _food_dir not in _food_sys.path:
    _food_sys.path.insert(0, _food_dir)
from step_food import apply_food as _lm_apply_food
s = _lm_apply_food(s, dst)
with open(dst, 'w', encoding='utf8') as _food_out:
    _food_out.write(s)

# BEGIN remove Syria time challenge and mistake review
import os as _remove_os
_remove_dir = _remove_os.path.dirname(_remove_os.path.abspath(__file__))
if _remove_dir not in sys.path:
    sys.path.insert(0, _remove_dir)
from step_remove import apply_remove as _lm_apply_remove
s = _lm_apply_remove(s)
with open(dst, 'w', encoding='utf8') as _remove_out:
    _remove_out.write(s)
# END remove Syria time challenge and mistake review


# Geographic ordering redesign.
import os as _order_os
_order_dir = _order_os.path.dirname(_order_os.path.abspath(__file__))
if _order_dir not in sys.path:
    sys.path.insert(0, _order_dir)
from step_order import apply_order as _lm_apply_order
s = _lm_apply_order(s, dst)
with open(dst, 'w', encoding='utf8') as _order_out:
    _order_out.write(s)


# Unified design + related question photos for Syria question games (except وجوه الدولة).
import os as _qp2_os, sys as _qp2_sys
_qp2_dir = _qp2_os.path.dirname(_qp2_os.path.abspath(__file__))
if _qp2_dir not in _qp2_sys.path:
    _qp2_sys.path.insert(0, _qp2_dir)
from step_unify_photos import apply_unify as _lm_apply_unify_photos
from step_qphotos import apply_qphotos as _lm_apply_qphotos
_lm_apply_unify_photos(_qp2_os.path.dirname(_qp2_os.path.dirname(_qp2_os.path.abspath(dst))))
_lm_apply_qphotos(_qp2_os.path.dirname(_qp2_os.path.dirname(_qp2_os.path.abspath(dst))), '/workspace/live_mod/unify_debug/question-photos.json')

# Expandable question-count picker for the أسئلة سوريا menu.
import os as _mc_os, sys as _mc_sys
_mc_dir = _mc_os.path.dirname(_mc_os.path.abspath(__file__))
if _mc_dir not in _mc_sys.path:
    _mc_sys.path.insert(0, _mc_dir)
from step_menu_count import apply_menu_count as _lm_apply_menu_count
_lm_apply_menu_count(dst)
s = open(dst, encoding='utf8').read()
# END expandable menu question counts


# GB-52: scroll/clipping, menu paint, hints, food photos, progress code, reset dialog, chevron arrows, map cities.
import os as _f52_os, sys as _f52_sys
_f52_dir = _f52_os.path.dirname(_f52_os.path.abspath(__file__))
if _f52_dir not in _f52_sys.path:
    _f52_sys.path.insert(0, _f52_dir)
from step_fix52 import apply_fix52 as _lm_apply_fix52
_lm_apply_fix52(dst)


# GB-52 photo audit: sharper governorate images, replace bad portraits/engravings/satellite, uncropped frames.
import os as _p52_os, sys as _p52_sys
_p52_dir = _p52_os.path.dirname(_p52_os.path.abspath(__file__))
if _p52_dir not in _p52_sys.path:
    _p52_sys.path.insert(0, _p52_dir)
from step_photos52 import apply_photos52 as _lm_apply_photos52
_lm_apply_photos52(_p52_os.path.dirname(_p52_os.path.dirname(_p52_os.path.abspath(dst))))

# QA pass: menu card text overlap, bidi range, duplicate back button on places setup.
import os as _qa_os, sys as _qa_sys
_qa_dir = _qa_os.path.dirname(_qa_os.path.abspath(__file__))
if _qa_dir not in _qa_sys.path:
    _qa_sys.path.insert(0, _qa_dir)
from step_qa_css import apply_qa_css as _lm_apply_qa_css
_lm_apply_qa_css(_qa_os.path.dirname(_qa_os.path.dirname(_qa_os.path.abspath(dst))))

# Population filter: drop places with known Wikidata population < 2000.
from step_population import apply_population as _lm_apply_population
# Disabled 9:04 PM Dec 29: user asked to restore all villages.
# _lm_apply_population(_qa_os.path.dirname(_qa_os.path.dirname(_qa_os.path.abspath(dst))))

# Self-host remote photos as local WebP + governorate strip thumbnails.
from step_selfhost import apply_selfhost as _lm_apply_selfhost
_lm_apply_selfhost(_qa_os.path.dirname(_qa_os.path.dirname(_qa_os.path.abspath(dst))))

# محافظات الخريطة: city dots, mode choice, حذف ٤ محافظات.
from step_mapcity import apply_mapcity as _lm_apply_mapcity
_lm_apply_mapcity(_qa_os.path.dirname(_qa_os.path.dirname(_qa_os.path.abspath(dst))))

from step_near import apply_near as _lm_apply_near
_lm_apply_near(_qa_os.path.dirname(_qa_os.path.dirname(_qa_os.path.abspath(dst))))
from step_merge import apply_merge as _lm_apply_merge
_lm_apply_merge(_qa_os.path.dirname(_qa_os.path.dirname(_qa_os.path.abspath(dst))))

from step_final import apply_final as _lm_apply_final
_lm_apply_final(_qa_os.path.dirname(_qa_os.path.dirname(_qa_os.path.abspath(dst))))
