# After answering, keep feedback and the next button visible without manual scrolling.
import os

CSS = r"""
/* ===== answered question fit ===== */
@media (max-width: 900px), (max-height: 900px) {
html body #root [data-lm-fit] .question-enter,
html body #root [data-lm-fit].question-enter { gap:5px!important; }
html body #root [data-lm-fit] .lm-place-meta { display:none!important; }
html body #root [data-lm-fit] .lm-place-card { padding:4px 8px 4px!important; margin:0!important; flex:none!important; height:auto!important; }
html body #root [data-lm-fit] .lm-q-photo,
html body #root [data-lm-fit] .gov-photo-banner { padding:3px 0!important; margin:0 auto!important; height:auto!important; min-height:0!important; flex:none!important; overflow:hidden!important; }
html body #root [data-lm-fit] .lm-place-figure { width:fit-content!important; max-width:100%!important; height:auto!important; min-height:0!important; margin:0 auto!important; padding:0!important; flex:none!important; box-sizing:border-box!important; overflow:hidden!important; }
html body #root [data-lm-fit] :is(.lm-place-figure img,.gov-photo-banner-main,.gov-photo-frame img,.gov-photo-card img,.big-photo,.special-play img:not(.quiz-eagle)) {
 height:100px!important; min-height:0!important; max-height:100px!important; width:auto!important; max-width:100%!important; aspect-ratio:auto!important;
 object-fit:contain!important; object-position:center!important; margin:0 auto!important; display:block!important;
 transition:height .25s ease,max-height .25s ease!important;
}
html body #root [data-lm-fit] .gov-photo-banner { display:block!important; text-align:center!important; }
html body #root [data-lm-fit] .gov-photo-banner-main { display:block!important; }
html body #root [data-lm-fit] .lm-place-figure .lm-place-ph { height:100px!important; max-height:100px!important; min-height:0!important; }
html body #root [data-lm-fit] .lm-place-reveal { margin:3px 0 0!important; padding:0!important; font-size:13px!important; line-height:1.35!important; gap:1px 8px!important; }
html body #root [data-lm-fit] .lm-place-reveal > * { font-size:13px!important; line-height:1.35!important; margin:0!important; }
html body #root [data-lm-fit] .gov-question-card { padding:5px 10px!important; margin:0!important; flex:none!important; height:auto!important; min-height:0!important; border-top-width:1px!important; border-radius:12px!important; }
html body #root [data-lm-fit] .lm-q-photo + .gov-question-card { border-radius:0 0 12px 12px!important; border-top:0!important; }
html body #root [data-lm-fit] .gov-prompt { font-size:16px!important; line-height:1.3!important; margin:0!important; padding:0 3px!important; min-height:0!important; }
html body #root [data-lm-fit] .gov-prompt-banner { padding:5px 10px!important; font-size:16px!important; }
html body #root [data-lm-fit] :is(.gov-choices,.choices) { gap:4px!important; margin:0!important; }
html body #root [data-lm-fit] :is(.gov-choices,.choices) button {
 min-height:38px!important; height:auto!important; padding-top:4px!important; padding-bottom:4px!important;
 font-size:15px!important; line-height:1.25!important; margin:0!important;
}
html body #root [data-lm-fit] .gov-lifelines { display:none!important; }
html body #root [data-lm-fit] :is(.gov-feedback,.feedback,.special-play-feedback) { gap:5px!important; margin:0!important; flex:none!important; }
html body #root [data-lm-fit] .gov-feedback { padding:0!important; }
html body #root [data-lm-fit] .gov-feedback p,
html body #root [data-lm-fit] .gov-reveal-card { padding:4px 9px!important; margin:0!important; font-size:14px!important; line-height:1.35!important; min-height:0!important; gap:2px!important; }
html body #root [data-lm-fit] .gov-reveal-card > p { padding:0!important; }
html body #root [data-lm-fit] .gov-reveal-card :is(strong,span,p) { line-height:1.3!important; }
html body #root [data-lm-fit] .gov-reveal-card strong { font-size:15px!important; }
html body #root [data-lm-fit] [data-lm-next] { min-height:42px!important; height:auto!important; padding-top:7px!important; padding-bottom:7px!important; line-height:1.3!important; margin:0!important; flex:none!important; }

html body #root [data-lm-fit] svg.gov-map { flex:none!important; height:var(--lm-fit-map,250px)!important; min-height:0!important; max-height:none!important; margin:0!important; }

html body #root [data-lm-fit].quiz { gap:5px!important; }
html body #root [data-lm-fit] .quiz-stage { gap:5px!important; margin:0!important; padding:0!important; }
html body #root [data-lm-fit] .quiz-visual { gap:4px!important; min-height:0!important; margin:0!important; }
html body #root [data-lm-fit] .portrait-frame { height:100px!important; max-height:100px!important; min-height:0!important; width:min(134px,100%)!important; max-width:100%!important; aspect-ratio:auto!important; margin:0 auto!important; transition:height .25s ease!important; }
html body #root [data-lm-fit] .portrait-frame img { width:100%!important; height:100%!important; max-height:100px!important; object-fit:contain!important; }
html body #root [data-lm-fit] .portrait-card { margin:0 auto!important; height:auto!important; min-height:0!important; padding:0!important; }
html body #root [data-lm-fit] .role-prompt { padding:3px 6px!important; margin:0!important; }
html body #root [data-lm-fit] .role-prompt h2 { font-size:17px!important; line-height:1.3!important; margin:0 0 4px!important; }
html body #root [data-lm-fit] .role-prompt .eyebrow { display:none!important; }
html body #root [data-lm-fit] .choices .choice { font-size:14px!important; }
html body #root [data-lm-fit] .feedback { position:static!important; padding:5px 8px!important; }
html body #root [data-lm-fit] .feedback-line { font-size:13px!important; line-height:1.3!important; margin:0!important; }


html body #root [data-lm-fit] :is(.lm-q-photo,.gov-photo-banner) {width:100%!important;max-width:100%!important;box-sizing:border-box!important;}
html body #root [data-lm-fit] :is(.lm-q-photo,.gov-photo-banner,.lm-place-card) + .gov-question-card {
 margin-top:-5px!important;border-top:0!important;border-radius:0 0 12px 12px!important;
 margin-inline:0!important;
}
html body #root [data-lm-fit="2"] :is(.lm-q-photo,.gov-photo-banner,.lm-place-card) + .gov-question-card {margin-top:-3px!important;}
html body #root [data-lm-fit].lm-unify-map .lm-q-photo {border-radius:14px!important;border-bottom:1px solid #b9a779!important;}
html body #root .gov-play:not([data-lm-fit]) :is(.lm-place-figure img,.gov-photo-banner-main),
html body #root .quiz:not([data-lm-fit]) .portrait-frame {transition:height .25s ease,max-height .25s ease,width .25s ease;}

/* Extra compaction for small screens and long questions. */
html body #root [data-lm-fit="2"] .question-enter {gap:3px!important;}
html body #root [data-lm-fit="2"] :is(.gov-choices,.choices) {display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important;}
html body #root [data-lm-fit="2"] :is(.gov-choices,.choices) button {min-height:40px!important;padding:4px 6px!important;font-size:13px!important;gap:4px!important;overflow-wrap:anywhere!important;}
html body #root [data-lm-fit="2"] .lm-head {margin-bottom:5px!important;}
html body #root [data-lm-fit="2"] .gov-question-card {padding:3px 9px!important;}
html body #root [data-lm-fit="2"] .gov-prompt {font-size:15px!important;line-height:1.25!important;}
html body #root [data-lm-fit="2"] :is(.lm-place-figure img,.gov-photo-banner-main) {height:90px!important;max-height:90px!important;}
}
@media (prefers-reduced-motion:reduce) {
 html body #root [data-lm-fit] * {transition:none!important;}
}
/* ===== end answered question fit ===== */
"""

JS = r"""
(function(){
 var active=null, timers=[], pending=false, interacted=false;
 var TEXT=/^(السؤال التالي|عرض النتيجة|عرض النتائج|التالي|المحافظ التالي|إنهاء الدور)s*$/;
 function visible(e){ if(!e||!e.isConnected)return false; var r=e.getBoundingClientRect(); var s=getComputedStyle(e); return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'; }
 function find(){
   var bs=document.querySelectorAll('#root button.primary-btn,#root button.next-btn,#root button.gov-next-btn,#root button.lmgo-next');
   for(var i=0;i<bs.length;i++){
     var b=bs[i];
     if(!TEXT.test((b.textContent||'').replace(/[←‹<>←→]/g,'').trim())||!visible(b))continue;
     if(b.closest('.results,.gov-results,[role="dialog"],.badge-toast'))continue;
     var root=b.closest('main, .gov-play, .quiz, .special-play')||b.closest('.question-enter');
     if(!root)continue;
     if(!root.matches('.gov-play,.quiz,.special-play,.lmgo-play')&&!b.closest('.gov-feedback,.feedback,.special-play-feedback,[class*="feedback"]'))continue;
     return {b:b,root:root};
   }
   return null;
 }
 function key(f){
   var c=f.root.querySelector('.lm-head-count,.play-progress,.play-bar-start');
   var p=f.root.querySelector('.gov-prompt,.role-prompt h2,.special-play-prompt');
   var im=f.root.querySelector('.portrait-frame img');
   return [c?c.textContent:'',p?p.textContent:'',im?im.getAttribute('src'):''].join('|');
 }
 function feedback(f){return f.b.closest('.gov-feedback,.feedback,.special-play-feedback,[class*="feedback"]')||f.b;}
 function bounds(f){
   var vv=window.visualViewport;
   var top=vv?vv.offsetTop:0, bottom=top+(vv?vv.height:window.innerHeight);
   bottom=Math.min(bottom,window.innerHeight)-6;
   for(var e=f.b.parentElement;e;e=e.parentElement){
     var s=getComputedStyle(e);
     if(/(auto|scroll|hidden|clip)/.test(s.overflowY)){
       var r=e.getBoundingClientRect();
       if(r.height>100){top=Math.max(top,r.top);bottom=Math.min(bottom,r.bottom);}
     }
   }
   return {top:top,bottom:bottom};
 }
 function overflow(f){
   var b=bounds(f), n=f.b.getBoundingClientRect(), fb=feedback(f).getBoundingClientRect();
   return Math.max(n.bottom,fb.bottom)-b.bottom;
 }
 function topOverflow(f){
   var b=bounds(f);
   return b.top-feedback(f).getBoundingClientRect().top;
 }
 function reduced(){return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
 function fitMap(f){
   var map=f.root.querySelector('svg.gov-map');
   if(!map)return;
   var delta=overflow(f);
   var h=map.getBoundingClientRect().height;
   if(Math.abs(delta)>12 || delta>4){
     f.root.style.setProperty('--lm-fit-map',Math.round(Math.max(170,Math.min(h-delta-2,420)))+'px');
   }
 }
 function scrollFit(f){
   if(interacted||!active)return;
   var b=f.b, moved=false;
   for(var e=b.parentElement;e;e=e.parentElement){
     if(e===document.body||e===document.documentElement)break;
     var s=getComputedStyle(e);
     if(!/(auto|scroll)/.test(s.overflowY)||e.scrollHeight<=e.clientHeight+1)continue;
     var r=e.getBoundingClientRect(), n=b.getBoundingClientRect(), fb=feedback(f).getBoundingClientRect();
     var bottom=Math.min(r.bottom,window.innerHeight)-6, top=Math.max(r.top,0);
     var d=Math.max(n.bottom,fb.bottom)-bottom;
     var up=fb.top-top;
     if(d>1){
       active.scrolled.add(e);
       e.scrollBy({top:Math.ceil(d),behavior:reduced()?'auto':'smooth'});moved=true;
     }else if(up< -1&&e.scrollTop>0){
       active.scrolled.add(e);
       e.scrollBy({top:Math.floor(up),behavior:reduced()?'auto':'smooth'});moved=true;
     }
   }
   var n=b.getBoundingClientRect(),fb=feedback(f).getBoundingClientRect();
   var vh=window.visualViewport?Math.min(innerHeight,window.visualViewport.height+window.visualViewport.offsetTop):innerHeight;
   var d=Math.max(n.bottom,fb.bottom)-(vh-6);
   // If an inner container can scroll, its remaining overflow will be corrected on the next pass.
   if(!moved && (d>1 || fb.top<0)){
     var amount=d>1?Math.ceil(d):Math.floor(fb.top);
     var se=document.scrollingElement||document.documentElement;
     if(se.scrollHeight>se.clientHeight+1){
       active.scrolled.add(window);
       window.scrollBy({top:amount,behavior:reduced()?'auto':'smooth'});
     }
   }
 }
 function resetTop(a){
   if(!a)return;
   a.scrolled.forEach(function(e){
     if(e===window)window.scrollTo(0,0);
     else if(e.isConnected)e.scrollTop=0;
   });
 }
 function clear(){
   timers.forEach(clearTimeout);timers=[];
   if(!active)return;
   var a=active;active=null;
   a.root.removeAttribute('data-lm-fit');
   a.root.style.removeProperty('--lm-fit-map');
   a.b.removeAttribute('data-lm-next');
   resetTop(a);
 }
 function adjust(final){
   var a=active;if(!a)return;
   var f={root:a.root,b:a.b};
   if(!f.b.isConnected)return;
   fitMap(f);
   if(overflow(f)>1||topOverflow(f)>1){
     if(f.root.getAttribute('data-lm-fit')==='1'&&overflow(f)>1){
       f.root.setAttribute('data-lm-fit','2');
       fitMap(f);
     }
   }
   if(final)scrollFit(f);
 }
 function sync(){
   pending=false;
   var f=find();
   if(!f){clear();return;}
   // Desktop screens with plenty of room retain their original layout.
   if(!window.matchMedia('(max-width: 900px), (max-height: 900px)').matches){clear();return;}
   var k=key(f);
   if(active&&active.b===f.b&&active.root===f.root&&active.k===k){
     if(!interacted && Date.now()-active.at<1800)return;
     return;
   }
   clear();
   interacted=false;
   active={root:f.root,b:f.b,k:k,scrolled:new Set(),at:Date.now()};
   f.root.setAttribute('data-lm-fit','1');
   f.b.setAttribute('data-lm-next','');
   adjust(false);
   timers.push(setTimeout(function(){adjust(true);},300));
   timers.push(setTimeout(function(){adjust(true);},750));
   timers.push(setTimeout(function(){adjust(true);},1400));
 }
 function schedule(){
   if(pending)return;
   pending=true;
   requestAnimationFrame(sync);
 }
 function start(){
   new MutationObserver(function(ms){
     for(var i=0;i<ms.length;i++){
       var m=ms[i],t=m.target.nodeType===1?m.target:m.target.parentElement;
       if(t&&t.closest('.lm-head-time,.play-timer,.badge-toast'))continue;
       // Clear immediately when the answered controls disappear, before the next paint.
       if(active&&(!active.b.isConnected||!active.root.isConnected)){sync();continue;}
       schedule();break;
     }
   }).observe(document.body,{childList:true,subtree:true,characterData:true});
   document.addEventListener('touchmove',function(){if(active)interacted=true;},{passive:true});
   document.addEventListener('wheel',function(){if(active)interacted=true;},{passive:true});
   document.addEventListener('load',function(e){if(active&&e.target.tagName==='IMG')adjust(true);},true);
   window.addEventListener('resize',function(){
     if(!active){schedule();return;}
     interacted=false;adjust(true);
   });
   if(window.visualViewport)window.visualViewport.addEventListener('resize',function(){if(active&&!interacted)adjust(true);});
   sync();
 }
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
"""

def apply_fit(site):
    p = os.path.join(site, "assets", "lm-overrides.css")
    css = open(p, encoding="utf8").read()
    if "/* ===== answered question fit ===== */" not in css:
        css += CSS
        open(p, "w", encoding="utf8").write(css)
    p = os.path.join(site, "index.html")
    html = open(p, encoding="utf8").read()
    if 'id="lm-answer-fit"' not in html:
        html = html.replace("</body>", '<script id="lm-answer-fit">' + JS + "</script></body>", 1)
        open(p, "w", encoding="utf8").write(html)
