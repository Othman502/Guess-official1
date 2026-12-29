# Interactive map pin questions: choose one of four numbered locations.
import os

JS = r"""
var lmPin4Maps=new WeakMap();
function lmPin4Polys(map){
 if(lmPin4Maps.has(map))return lmPin4Maps.get(map);
 let polys=[];
 for(const g of map.governorates){
  for(const part of String(g.d).split(/[Zz]/)){
   const nums=(part.match(/-?\d*\.?\d+/g)||[]).map(Number);
   const pts=[];for(let i=0;i+1<nums.length;i+=2)pts.push([nums[i],nums[i+1]]);
   if(pts.length>2)polys.push({id:g.id,pts:pts});
  }
 }
 lmPin4Maps.set(map,polys);return polys;
}
function lmPin4Gov(map,x,y){
 for(const g of lmPin4Polys(map)){
  let inside=false;const p=g.pts;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])inside=!inside;
  }
  if(inside)return g.id;
 }
 return null;
}
function lmPin4InsidePoint(map,item){
 const x=Number(item.x),y=Number(item.y);
 if(!Number.isFinite(x)||!Number.isFinite(y))return null;
 const gov=lmPin4Gov(map,x,y);
 if(gov)return{x:x,y:y,gov:gov};
 // Simplified borders can put coastal and border locations a fraction outside.
 for(let r=.1;r<=8;r+=.1){
  for(let a=0;a<64;a++){
   const t=a*Math.PI*2/64,nx=x+r*Math.cos(t),ny=y+r*Math.sin(t);
   const id=lmPin4Gov(map,nx,ny);
   if(id)return{x:nx,y:ny,gov:id};
  }
 }
 return null;
}
function lmPin4Choices(map,item){
 if(item.lmPin4)return item.lmPin4;
 const correct=lmPin4InsidePoint(map,item)||{x:Number(item.x),y:Number(item.y),gov:item.govId};
 correct.ok=true;
 const valid=function(p){
  if(!p||!Number.isFinite(Number(p.x))||!Number.isFinite(Number(p.y)))return null;
  const gov=lmPin4Gov(map,Number(p.x),Number(p.y));
  return gov?{x:Number(p.x),y:Number(p.y),gov:gov,ok:false}:null;
 };
 const primary=[],fallback=[];
 for(const p of lmMapTapCache||[]){
  if(p.target===item.target)continue;
  const v=valid(p);if(v)primary.push(v);
 }
 for(const p of lmMapCities||[]){const v=valid(p);if(v)fallback.push(v);}
 const chosen=[correct];
 for(const minimum of [130,100,80,65]){
  for(const pool of [wa(primary),wa(fallback)]){
   for(const p of pool){
    if(chosen.length>=4)break;
    if(!chosen.every(c=>lmMapKm(c.x,c.y,p.x,p.y)>=minimum))continue;
    if(item.geometry){
     const near=lmPinNearest(p.x,p.y,item);
     if(lmMapKm(near.x,near.y,p.x,p.y)<65)continue;
     if(lmPinDistance(p.x,p.y,item)===0)continue;
    }
    chosen.push(p);
   }
  }
  if(chosen.length>=4)break;
 }
 item.lmPin4=wa(chosen).map((p,i)=>({...p,n:i+1}));
 return item.lmPin4;
}
function LmPin4Dots({choices:choices,tap:tap,answered:answered,removed:removed,onPick:onPick}){
 const ref=l.useRef(null),[scale,setScale]=l.useState(.45);
 l.useLayoutEffect(()=>{
  const svg=ref.current&&ref.current.ownerSVGElement;if(!svg)return;
  let fitting=false;
  const measure=()=>{
   const root=svg.closest('main');
   if(!fitting&&root&&!root.hasAttribute('data-lm-fit')&&!root.querySelector('.gov-feedback')&&window.innerWidth<=900){
    fitting=true;
    const r=svg.getBoundingClientRect();
    const container=svg.closest('.question-enter');
    const cr=container?container.getBoundingClientRect():null;
    const bottom=Math.min(window.innerHeight,cr&&cr.height>100?cr.bottom:window.innerHeight)-8;
    const top=r.top+(container?container.scrollTop:0)+window.scrollY;
    const natural=r.width*680/800;
    const h=Math.round(Math.max(170,Math.min(natural,bottom-top)));
    svg.style.setProperty('--lm-pin4-map',h+'px');
    fitting=false;
   }
   const vb=svg.viewBox.baseVal;
   const m=svg.getScreenCTM&&svg.getScreenCTM();
   const v=m?Math.hypot(m.a,m.b):0;
   if(v>0&&Number.isFinite(v))setScale(prev=>Math.abs(prev-v)>.0001?v:prev);
   else {const rc=svg.getBoundingClientRect();if(rc.width>0)setScale(Math.min(rc.width/(vb.width||800),rc.height/(vb.height||680)));}
  };
  measure();
  let frame=0;const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(measure);}):null;
  if(ro){ro.observe(svg);const previous=svg.parentElement;if(previous){for(const child of previous.children)if(child!==svg)ro.observe(child);}}
  svg.addEventListener('load',measure,true);
  const parent=svg.parentElement;
  if(parent)parent.addEventListener('load',measure,true);
  const timers=[150,400,900,1600].map(t=>setTimeout(measure,t));
  window.addEventListener('resize',measure);
  svg.addEventListener('animationend',measure);
  document.addEventListener('animationend',measure);
  return()=>{if(ro)ro.disconnect();cancelAnimationFrame(frame);timers.forEach(clearTimeout);if(parent)parent.removeEventListener('load',measure,true);svg.removeEventListener('load',measure,true);window.removeEventListener('resize',measure);svg.removeEventListener('animationend',measure);document.removeEventListener('animationend',measure)};
 },[]);
 return q.jsx('g',{ref:ref,className:'lm-pin4-dots',children:choices.map((c,i)=>{
  if(!c.ok&&removed.includes(c.gov)&&!(answered&&tap&&tap.idx===i))return null;
  const right=answered&&c.ok;
  const wrong=answered&&!!tap&&!tap.ok&&tap.idx===i;
  const fill=right?'#b9a779':wrong?'#4a151e':'#fbf9f4';
  const pick=ev=>{ev.stopPropagation();if(!answered)onPick(i)};
  return q.jsxs('g',{
   className:'lm-pin4-dot'+(right?' is-correct':wrong?' is-wrong':''),
   'data-pin4':c.n,role:'button',tabIndex:answered?-1:0,
   'aria-label':'الخيار '+c.n+(right?' صحيح':wrong?' خطأ':''),
   'aria-disabled':answered?'true':'false',
   style:{cursor:answered?'default':'pointer',touchAction:'manipulation'},
   onClick:pick,
   onKeyDown:ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();pick(ev)}}
  ,children:[
   q.jsx('circle',{className:'lm-pin4-hit',cx:c.x,cy:c.y,r:18/scale,fill:'transparent',style:{pointerEvents:answered?'none':'all'}}),
   q.jsx('circle',{className:'lm-pin4-circle',cx:c.x,cy:c.y,r:15/scale,fill:fill,stroke:wrong?'#fbf9f4':'#4a151e',strokeWidth:1.8/scale,style:{pointerEvents:'none'}}),
   q.jsx('text',{x:c.x,y:c.y,dy:'.35em',textAnchor:'middle',direction:'ltr',className:'lm-pin4-label',fill:wrong?'#fbf9f4':'#260f14',style:{fontFamily:'"Najwa Arabic", sans-serif',fontWeight:400,fontSize:(right||wrong?19/scale:17/scale)+'px',pointerEvents:'none'},children:right?'✓':wrong?'✕':String(c.n)})
  ]},'pin4-'+c.n);
 })});
}
"""

CSS = r"""
/* ===== four pin choices ===== */
svg.gov-map.lm-pin4-map{overflow:visible}
svg.gov-map.lm-pin4-map path{cursor:default}
svg.gov-map .lm-pin4-label{font-family:"Najwa Arabic",sans-serif!important;font-weight:400!important;user-select:none;-webkit-user-select:none}
svg.gov-map .lm-pin4-dot:focus{outline:none}
svg.gov-map .lm-pin4-dot:focus-visible .lm-pin4-circle{stroke:#260f14;stroke-width:4}

@media (max-width:900px){
html body #root main.lm-unify-map:not([data-lm-fit]):has(svg.lm-pin4-map) .question-enter{gap:5px!important}
html body #root main.lm-unify-map:not([data-lm-fit]):has(svg.lm-pin4-map) .lm-q-photo{width:100%!important;padding:4px!important;margin:0!important}
html body #root main.lm-unify-map:not([data-lm-fit]):has(svg.lm-pin4-map) .lm-q-photo img{max-height:110px!important;width:auto!important;height:auto!important;object-fit:contain!important}
html body #root main.lm-unify-map:not([data-lm-fit]):has(svg.lm-pin4-map) .gov-prompt-banner{padding:5px 10px!important;font-size:17px!important;line-height:1.3!important;margin:0!important}
html body #root main.lm-unify-map:not([data-lm-fit]):has(svg.lm-pin4-map) .lm-govquiz-helpers button{height:36px!important;min-height:36px!important}
html body #root main.lm-unify-map:not([data-lm-fit]):has(svg.lm-pin4-map) svg.lm-pin4-map{margin:0!important;max-height:var(--lm-pin4-map,340px)!important;height:var(--lm-pin4-map,auto)!important;min-height:0!important}
}
@media (min-width:0px) and (min-height:800px) and (max-width:900px){
html body #root main.lm-unify-map:not([data-lm-fit]):has(svg.lm-pin4-map) .lm-q-photo img{max-height:180px!important}
}
/* ===== end four pin choices ===== */
"""


def apply_pin4(site):
    path = os.path.join(site, "assets", "index-BtUBDNnZ.js")
    s = open(path, encoding="utf8").read()
    if "function LmPin4Dots(" not in s:
        start = s.index("function m_({map:e,")
        end = s.index("function h_({title:e,", start)
        body = s[start:end]
        B = chr(96)

        def rep(old, new):
            nonlocal body
            if body.count(old) != 1:
                raise SystemExit("pin4: anchor count %d: %s" % (body.count(old), old[:120]))
            body = body.replace(old, new, 1)

        def t(v):
            return v.replace("~", B)

        a = body.index("function lmPinClick(ev){")
        b = body.index("function lmNext()", a)
        body = body[:a] + r"""function lmPin4Pick(idx){
 if(!isPin||lmTap||S||w||Q0.lmPin4Answered)return;
 const choices=lmPin4Choices(e,Q0),c=choices[idx];
 if(!c||(!c.ok&&lmRemoved.includes(c.gov)))return;
 Q0.lmPin4Answered=true;
 const correct=choices.find(p=>p.ok),ok=!!c.ok;
 const km=lmMapKm(c.x,c.y,correct.x,correct.y);
 ok?(Si(),ra(),s()):(Ci(),ia());
 lmSetTap({x:c.x,y:c.y,tx:correct.x,ty:correct.y,idx:idx,km:km,ok:ok,pin:true});
 p(v=>v+ +!!ok);h(v=>ok?v+1:0);
 y(n=>[...n,{prompt:promptText,chosen:ok?O:"موقع آخر",correct:O,ok:ok,explanation:Q0.explanation||""}]);
}
""" + body[b:]

        # The existing removal helper eliminates two incorrect dots on pin questions.
        a = body.index("function lmRemoveFour(){")
        pos = body.index("let correctGov=", a)
        body = body[:pos] + r"""if(isPin){
 const choices=lmPin4Choices(e,Q0);
 const correct=choices.find(c=>c.ok);
 const protectedGovs=new Set([Q0.govId,correct.gov]);
 const removeDots=[];
 for(const c of wa(choices.filter(c=>!c.ok&&!protectedGovs.has(c.gov)))){
  if(removeDots.length>=2)break;
  if(!removeDots.includes(c.gov))removeDots.push(c.gov);
 }
 const used=new Set([...protectedGovs,...choices.map(c=>c.gov),...removeDots]);
 const rest=wa(oa.filter(id=>!used.has(id)&&!lmRemoved.includes(id)));
 const pick=[...removeDots,...rest].slice(0,4);
 if(!pick.length)return;
 na();lmSetRemoved(prev=>[...prev,...pick]);lmSetRemoveBlock(lmBlock);return;
}
""" + body[pos:]

        rep(t("className:~gov-map~+(isCity?"), t("className:~gov-map~+(isPin?~ lm-pin4-map~:~~)+(isCity?"))
        rep("onClick:isCity?lmCityClick:(isPin?lmPinClick:void 0)", "onClick:isCity?lmCityClick:void 0")

        a = body.index(t("isPin&&(lmTap||S)&&q.jsxs(~g~, {className:~lm-pin-marks~").replace(", {", ",{"))
        b = body.index("isPin&&Q0.geometry&&(lmTap||S)", a)
        marker = t("~pl~+li))")
        c = body.index(marker, b) + len(marker)
        geometry = body[b:c]
        dots = "isPin&&q.jsx(LmPin4Dots,{choices:lmPin4Choices(e,Q0),tap:lmTap,answered:!!(lmTap||S),removed:lmRemoved,onPick:lmPin4Pick})"
        body = body[:a] + geometry + "," + dots + body[c:]

        s = s[:start] + JS + "\n" + body + s[end:]
        open(path, "w", encoding="utf8").write(s)

    css_path = os.path.join(site, "assets", "lm-overrides.css")
    css = open(css_path, encoding="utf8").read()
    if "/* ===== four pin choices ===== */" not in css:
        open(css_path, "w", encoding="utf8").write(css + CSS)
    print("four pin choices applied")

# Keep the previously published social-preview metadata across rebuilds.
_apply_pin4 = apply_pin4
def apply_pin4(site):
    _apply_pin4(site)
    p = os.path.join(site, "index.html")
    html = open(p, encoding="utf8").read()
    import re
    updated = html
    for prop, value in (("og:image", "https://syr.apps.grok.bot/og.jpg"), ("og:image:width", "1080"), ("og:image:height", "1080")):
        updated, count = re.subn(r'(<meta property="' + re.escape(prop) + r'" content=")[^"]*(")', lambda m: m.group(1) + value + m.group(2), updated)
        if count != 1:
            raise SystemExit("pin4: metadata missing " + prop)
    if updated != html:
        open(p, "w", encoding="utf8").write(updated)
