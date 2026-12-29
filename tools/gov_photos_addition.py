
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

