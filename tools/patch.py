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

open(dst, 'w', encoding='utf8').write(s)
print('patched ok', len(s))
