
# Expandable question-count picker on each أسئلة سوريا menu card.
import os
import re

JS = r"""
var lmMCPending=null;
var lmMCGovCount=14;

function lmMCEndPending(){lmMCPending=null;}

function lmMCSetupActive(id){
 return !!lmMCPending && lmMCPending.id===id && !lmMCPending.failed;
}

function LmMCSetup({id,setup,error}){
 const [failed,setFailed]=l.useState(false);
 const pending=l.useRef(lmMCSetupActive(id)?lmMCPending:null);
 const p=pending.current;
 const latest=l.useRef(setup);
 latest.current=setup;

 l.useEffect(()=>{
   if(!p)return;
   let timer=null;
   if(error && p.fired){
     setFailed(true);
     if(lmMCPending===p)lmMCPending=null;
     return;
   }
   if(!p.fired && Number(setup.props.count)===p.count){
     p.fired=true;
     try{
       const result=latest.current.props.onStart();
       if(result && typeof result.catch==='function'){
         result.catch(()=>{setFailed(true);if(lmMCPending===p)lmMCPending=null;});
       }
     }catch(e){
       setFailed(true);
       if(lmMCPending===p)lmMCPending=null;
       throw e;
     }
   }
   return ()=>{if(timer)clearTimeout(timer);};
 },[setup.props.count,error]);

 l.useEffect(()=>{
   if(!p)return;
   const timer=setTimeout(()=>{
     setFailed(true);
     if(lmMCPending===p)lmMCPending=null;
   },15000);
   return ()=>clearTimeout(timer);
 },[]);

 if(p && !failed && !error){
   return q.jsx("main",{className:"home gov-home gov-menu lmmc-loading",role:"status",
     children:q.jsx("p",{className:"gov-lead",children:"جارٍ تجهيز الجولة…"})});
 }
 return setup;
}

function LmMCPanel({game,open,selected,onSelect,onStart,busy}){
 const ref=l.useRef(null);
 l.useEffect(()=>{
   if(!open || !ref.current)return;
   const timer=setTimeout(()=>{
     const el=ref.current;
     if(!el)return;
     const r=el.getBoundingClientRect();
     const cell=el.closest(".lmmc-cell");
     const top=cell?cell.getBoundingClientRect().top:r.top;
     const bottom=window.innerHeight-12;
     if(r.bottom>bottom){
       const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
       window.scrollBy({top:Math.min(r.bottom-bottom,Math.max(0,top-12)),behavior:reduce?"auto":"smooth"});
     }
   },220);
   return ()=>clearTimeout(timer);
 },[open]);
 return q.jsx("div",{
   ref:ref,id:"lmmc-panel-"+game.id,
   className:"lmmc-panel is-open",
   "data-game":game.id,
   role:"region","aria-label":game.title+" · عدد الأسئلة",
   children:q.jsxs("div",{className:"lmmc-panel-inner",children:[
     q.jsx("div",{className:"lmmc-counts",role:"group","aria-label":"عدد الأسئلة",
       children:game.options.map(n=>q.jsx("button",{
         type:"button",className:selected===n?"active":"",
         "aria-pressed":selected===n,"data-count":n,
         disabled:busy,
         onClick:()=>onSelect(n),children:String(n)
       },n))}),
     q.jsx("button",{type:"button",className:"lmmc-start",
       disabled:busy,onClick:()=>onStart(),children:busy?"جارٍ تجهيز الجولة…":"ابدأ"})
   ]})
 });
}

function LmMenuCount({children,setCount,resetCategory}){
 const [open,setOpen]=l.useState(-1);
 const gridRef=l.useRef(null);
 const [selected,setSelected]=l.useState({});
 const [busy,setBusy]=l.useState(false);
 const busyRef=l.useRef(false);
 const alive=l.useRef(true);

 const games=l.useMemo(()=>{
   const defs=[
     {id:"photos",title:"صور معالم وشخصيات",max:70,choices:Sd},
     {id:"syria",title:"تحدي كل سوريا",max:3500,choices:Sd},
     {id:"tap",title:"اضغط المكان الصح على الخريطة",max:101,choices:ng},
     {id:"food",title:"الأكلات واللهجات",max:25,choices:ng},
     {id:"order",title:"رتّب جغرافياً",max:22,choices:[5,10,15,20]},
     {id:"near",title:"أيهما أقرب؟",max:27,choices:ng},
     {id:"places",title:"مدن وبلدات وقرى",max:10790,choices:i_},
     {id:"govquiz",title:"محافظات الخريطة",max:oa.length,choices:[5,10,oa.length]}
   ];
   return defs.map(g=>({...g,options:g.choices.filter(n=>n>=5&&n<=Math.min(30,g.max))}));
 },[]);

 l.useEffect(()=>{
   alive.current=true;
   lmMCPending=null;
   lmMCGovCount=14;
   return ()=>{alive.current=false;};
 },[]);

 // Keep paired card headers equally tall without stretching the neighboring card.
 l.useLayoutEffect(()=>{
   const grid=gridRef.current;
   if(!grid)return;
   let active=true;
   let lastWidth=-1;
   const sync=()=>{
     if(!active)return;
     const tops=Array.from(grid.querySelectorAll(".lmmc-top"));
     tops.forEach(t=>{t.style.minHeight="";});
     for(let i=0;i<tops.length;i+=2){
       const pair=tops.slice(i,i+2);
       const h=Math.max(...pair.map(t=>t.offsetHeight));
       pair.forEach(t=>{t.style.minHeight=h+"px";});
     }
   };
   sync();
   const resize=()=>{
     const width=grid.clientWidth;
     if(width!==lastWidth){lastWidth=width;sync();}
   };
   lastWidth=grid.clientWidth;
   const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null;
   if(observer)observer.observe(grid);
   window.addEventListener("resize",sync);
   if(document.fonts){
     document.fonts.ready.then(sync);
     document.fonts.addEventListener("loadingdone",sync);
   }
   return ()=>{
     active=false;
     if(observer)observer.disconnect();
     window.removeEventListener("resize",sync);
     if(document.fonts)document.fonts.removeEventListener("loadingdone",sync);
   };
 },[]);

 // Close the visual panel immediately in state when the active arrow toggles.
 const cards=Array.isArray(children)?children:[children];
 if(cards.length!==games.length)throw new Error("Unexpected Syria menu cards");

 function toggle(i){
   if(busyRef.current)return;
   setOpen(prev=>prev===i?-1:i);
 }

 function normalOpen(card,event){
   lmMCPending=null;
   lmMCGovCount=14;
   card.props.onClick(event);
 }

 function start(i,card,event){
   if(busyRef.current)return;
   const game=games[i];
   const count=selected[game.id]??10;
   if(!game.options.includes(count))return;
   busyRef.current=true;
   setBusy(true);
   lmMCPending=null;
   lmMCGovCount=14;
   if(game.id==="govquiz"){
     lmMCGovCount=count;
   }else{
     lmMCPending={id:game.id,count:count,fired:false,failed:false};
     setCount(count);
     if(game.id==="syria")resetCategory();
   }
   card.props.onClick(event);
   const began=Date.now();
   const monitor=setInterval(()=>{
     if(!alive.current){clearInterval(monitor);return;}
     if(document.querySelector(".gov-home .gov-error") || Date.now()-began>12000){
       clearInterval(monitor);
       busyRef.current=false;
       setBusy(false);
       lmMCGovCount=14;
       lmMCPending=null;
     }
   },150);
 }

 const out=cards.map((card,i)=>{
   const game=games[i];
   const isOpen=open===i;
   const original=q.jsx(card.type,{...card.props,onClick:event=>normalOpen(card,event)});
   const toggleButton=q.jsx("button",{
     type:"button",className:"lmmc-toggle"+(isOpen?" is-open":""),
     "aria-label":"اختيار عدد الأسئلة · "+game.title,
     "aria-expanded":isOpen,
     "aria-controls":isOpen?"lmmc-panel-"+game.id:undefined,
     "data-game":game.id,
     onClick:event=>{event.stopPropagation();toggle(i);},
     onKeyDown:event=>event.stopPropagation(),
     children:q.jsx("span",{"aria-hidden":"true",children:"▾"})
   });
   return q.jsxs("div",{className:"lmmc-cell"+(isOpen?" is-open":""),"data-game":game.id,children:[
     q.jsxs("div",{className:"lmmc-top",children:[original,toggleButton]}),
     isOpen?q.jsx(LmMCPanel,{
       game:game,open:true,
       selected:selected[game.id]??10,
       onSelect:n=>setSelected(prev=>({...prev,[game.id]:n})),
       onStart:()=>start(i,card,undefined),
       busy:busy
     }):null
   ]},"card-"+game.id);
 });
 return q.jsx("div",{ref:gridRef,className:"gov-home-grid lmmc-grid",children:out});
}
"""

CSS = r"""
/* ===== lm: expandable menu question counts ===== */
#root .home.gov-home .gov-home-grid.lmmc-grid{
 align-items:start;
}
#root .home.gov-home .gov-home-grid.lmmc-grid > .lmmc-cell{
 position:relative;display:flex;flex-direction:column;align-self:start;
 box-sizing:border-box;width:100%;min-width:0;margin:0;padding:0;
 background:#fbf9f4;border:1px solid #d5ccb8;border-radius:15px;
 box-shadow:0 8px 18px rgba(38,15,20,.06);overflow:hidden;
 transition:border-color .18s ease;
}
#root .home.gov-home .gov-home-grid.lmmc-grid > .lmmc-cell.is-open{
 border-color:#b9a779;
}
#root .home.gov-home .lmmc-grid .lmmc-top{
 display:flex;flex-direction:column;box-sizing:content-box;width:100%;min-width:0;flex:none;
}
#root .home.gov-home .gov-home-grid.lmmc-grid > .lmmc-cell > .lmmc-top > .gov-home-card{
 box-sizing:border-box;display:grid;width:100%;height:auto;min-height:0;flex:1 0 auto;
 margin:0;padding:3px 6px;border:0;border-radius:0;grid-template-columns:minmax(0,1fr);
 background:transparent;box-shadow:none;animation:none;transform:none;
}
#root .home.gov-home .lmmc-grid .lmmc-top > .lmmc-toggle{
 position:relative;display:grid;place-items:center;box-sizing:border-box;
 width:100%;height:20px;min-width:0;min-height:20px;flex:0 0 20px;
 padding:0;margin:0;border:0;border-top:1px solid #b9a779;border-radius:0;
 background:transparent;box-shadow:none;color:#260f14;
 font-family:"Najwa Arabic",sans-serif;font-weight:400;font-size:.95rem;line-height:1;
 cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;
 transition:background-color .18s ease,color .18s ease;
}
#root .home.gov-home .lmmc-grid .lmmc-top > .lmmc-toggle.is-open{
 background:#f3ecdc;color:#260f14;
}
#root .home.gov-home .lmmc-grid .lmmc-toggle > span{
 display:inline-block;margin:0;padding:0;color:inherit;
 font-family:"Najwa Arabic",sans-serif;font-weight:400;font-size:.95rem;line-height:1;
 transform:none;transition:transform .2s ease;
}
#root .home.gov-home .lmmc-grid .lmmc-toggle.is-open > span{transform:rotate(180deg)}
#root .home.gov-home .lmmc-grid .lmmc-cell > .lmmc-panel{
 display:block;box-sizing:border-box;width:100%;min-width:0;margin:0;padding:0;
 border-top:1px solid #b9a779;background:#fbf9f4;
 animation:lmmc-reveal .18s ease-out both;
}
#root .lmmc-panel .lmmc-panel-inner{
 box-sizing:border-box;padding:8px 7px;background:#fbf9f4;
 color:#260f14;text-align:center;direction:rtl;
}
#root .home.gov-home .lmmc-panel .lmmc-counts{
 display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;direction:rtl;margin:0;padding:0;
}
#root .home.gov-home .lmmc-panel .lmmc-counts > button{
 box-sizing:border-box;display:flex;align-items:center;justify-content:center;
 width:100%;min-width:0;min-height:30px;height:30px;margin:0;padding:0;
 color:#260f14;background:#fbf9f4;border:1px solid #b9a779;border-radius:999px;
 box-shadow:none;font-size:14px;line-height:1;cursor:pointer;touch-action:manipulation;
 -webkit-tap-highlight-color:transparent;
}
#root .home.gov-home .lmmc-panel .lmmc-counts > button.active{
 color:#fbf9f4;background:#4a151e;border-color:#4a151e;
}
#root .home.gov-home .lmmc-panel .lmmc-start{
 box-sizing:border-box;display:flex;align-items:center;justify-content:center;
 width:100%;min-height:32px;height:32px;margin:7px 0 0;padding:0 8px;
 color:#fbf9f4;background:#4a151e;border:1px solid #4a151e;border-radius:999px;
 box-shadow:none;font-size:14px;line-height:1.4;cursor:pointer;touch-action:manipulation;
 -webkit-tap-highlight-color:transparent;
}
#root .lmmc-panel button:disabled{opacity:.65;cursor:default}
#root .lmmc-grid button:focus-visible{outline:2px solid #988561;outline-offset:-3px}
#root .lmmc-grid,#root .lmmc-grid *,#root .lmmc-loading{
 font-family:"Najwa Arabic",sans-serif!important;font-weight:400!important;font-synthesis:none;
}
@keyframes lmmc-reveal{from{opacity:0}to{opacity:1}}
@media(max-width:350px){
 #root .home.gov-home .lmmc-panel .lmmc-counts{gap:3px}
 #root .lmmc-panel .lmmc-panel-inner{padding:6px 5px}
}
@media(prefers-reduced-motion:reduce){
 #root .lmmc-grid .lmmc-cell,#root .lmmc-grid .lmmc-panel,#root .lmmc-grid .lmmc-toggle,
 #root .lmmc-grid .lmmc-toggle > span{transition:none!important;animation:none!important}
}
html.theme-dark #root .home.gov-home .gov-home-grid.lmmc-grid > .lmmc-cell{
 background:var(--dm-card,#f5f1e6);border-color:var(--dm-border,#c9b382);
}
html.theme-dark #root .home.gov-home .lmmc-grid .lmmc-cell > .lmmc-panel,
html.theme-dark #root .lmmc-panel .lmmc-panel-inner{background:var(--dm-card,#edebe0)}
#root .home.gov-home .gov-home-grid.lmmc-grid > .lmmc-cell > .lmmc-top > .gov-home-card > span:not(.gov-home-icon){
 width:100%;min-width:0;white-space:normal;overflow-wrap:break-word;text-wrap:balance;
}
/* ===== end expandable menu question counts ===== */
"""


def apply_menu_count(dst):
    with open(dst, encoding="utf8") as f:
        s = f.read()
    if "function LmMenuCount(" in s:
        return
    B = chr(96)

    def q(x):
        return x.replace("'", B)

    def replace(old, new):
        nonlocal s
        old, new = q(old), q(new)
        if s.count(old) != 1:
            raise SystemExit("step_menu_count: anchor count %d: %s" % (s.count(old), old[:120]))
        s = s.replace(old, new, 1)

    def call_end(text, start):
        # Find the closing parenthesis of a call, skipping strings and comments.
        i = text.index("(", start)
        depth = 0
        while i < len(text):
            ch = text[i]
            if ch in ("'", '"', B):
                quote = ch
                i += 1
                while i < len(text):
                    if text[i] == "\\":
                        i += 2
                        continue
                    if text[i] == quote:
                        break
                    i += 1
            elif text.startswith("//", i):
                i = text.index("\n", i)
            elif text.startswith("/*", i):
                i = text.index("*/", i) + 1
            elif ch in "([{":
                depth += 1
            elif ch in ")]}":
                depth -= 1
                if depth == 0:
                    return i + 1
            i += 1
        raise SystemExit("step_menu_count: unbalanced call")

    start = s.index(q("q.jsxs('div',{className:'gov-home-grid',children:["))
    end = call_end(s, start)
    original = s[start:end]
    prefix = q("q.jsxs('div',{className:'gov-home-grid',children:[")
    assert original.startswith(prefix) and original.endswith("]})")
    cards = original[len(prefix):-3]
    wrapped = ("q.jsx(LmMenuCount,{setCount:e=>R(e),resetCategory:()=>ue(" + B + "all" + B +
               "),children:[" + cards + "]})")
    s = s[:start] + wrapped + s[end:]

    def wrap_setup(anchor, ident):
        nonlocal s
        a = q(anchor)
        if s.count(a) != 1:
            raise SystemExit("step_menu_count: setup anchor count %d: %s" % (s.count(a), anchor[:120]))
        i = s.index(a)
        j = call_end(s, i)
        inner = s[i:j]
        s = s[:i] + "q.jsx(LmMCSetup,{id:" + ident + ",error:S,setup:" + inner + "})" + s[j:]

    wrap_setup("q.jsx(Cd,{title:'صور معالم وشخصيات'", B + "photos" + B)
    wrap_setup("q.jsx(Cd,{title:g==='time'?'تحدي الوقت':g==='mistakes'?'مراجعة الأخطاء':'تحدي كل سوريا'",
               "g===" + B + "syria" + B + "?" + B + "syria" + B + ":null")
    wrap_setup("q.jsx(f_,{scope:F,govId:re,count:L,placeCounts:ae,onScope:I,onGov:ie,onCount:e=>R(e),onStart:()=>void at(F,re),onBack:()=>{ef('back'),_('hub')}}",
               B + "places" + B)
    wrap_setup("q.jsx(LmOrderSetup,{count:L,max:22,", B + "order" + B)
    wrap_setup("q.jsx(ig,{title:se==='tap'?", "se")

    # The governorate map normally starts all 14 governorates immediately.
    start = s.index("function m_({map:e,confirmExit:t,")
    old = "let c=l.useMemo(()=>wa([...oa]),[])"
    i = s.index(old, start)
    assert i - start < 200
    new = "let c=l.useMemo(()=>wa([...oa]).slice(0,lmMCGovCount),[])"
    s = s[:i] + new + s[i + len(old):]

    anchor = "function c_({onExit:e,onPlayingChange:t,"
    assert s.count(anchor) == 1
    s = s.replace(anchor, JS + "\n" + anchor, 1)

    with open(dst, "w", encoding="utf8") as f:
        f.write(s)

    assets = os.path.dirname(os.path.abspath(dst))
    css_path = os.path.join(assets, "lm-overrides.css")
    with open(css_path, encoding="utf8") as f:
        css = f.read()

    begin = "/* ===== lm: expandable menu question counts ===== */"
    end_marker = "/* ===== end expandable menu question counts ===== */"
    if begin in css:
        css = css[:css.index(begin)].rstrip() + css[css.index(end_marker) + len(end_marker):]

    # Preserve the existing compact card styles inside the new accessible wrappers.
    copies = []
    for name in ("index-DRcEB6p1.css", "lm-overrides.css"):
        path = os.path.join(assets, name)
        content = css if name == "lm-overrides.css" else open(path, encoding="utf8").read()
        clean = re.sub(r"/\*.*?\*/", "", content, flags=re.S)
        for m in re.finditer(r"([^{}]*\.gov-home-grid\s*>\s*\.gov-home-card[^{}]*)\{([^{}]*)\}", clean):
            selector = m.group(1).strip()
            selector = re.sub(r"(\.gov-home-grid\s*>\s*)(\.gov-home-card)",
                              r"\1.lmmc-cell > .lmmc-top > \2", selector)
            copies.append(selector + "{" + m.group(2) + "}")

    # Remove copies left by an earlier rebuild so repeated builds stay identical.
    for previous in copies:
        older = previous.split("{", 1)[0].replace(".lmmc-cell > .lmmc-top > ", ".lmmc-cell > ")
        older += "{" + previous.split("{", 1)[1]
        css = css.replace(older + "\n", "")
    legacy = "\n" + "\n".join(copies) + "\n"
    if copies and legacy in css:
        css = css.replace(legacy, "")
    else:
        for previous in dict.fromkeys(copies):
            css = css.replace(previous + "\n", "")

    css += "\n" + "\n".join(copies) + "\n" + CSS
    with open(css_path, "w", encoding="utf8") as f:
        f.write(css)
