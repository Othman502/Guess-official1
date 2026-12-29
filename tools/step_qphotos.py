
# ===== lm: related photo on every Syria question game except وجوه الدولة and place questions =====
import os as _qp_os, shutil as _qp_shutil

_QP_JS = r'''
var lmQData=null,lmQPromise=null;
function lmQLoad(){
 if(lmQPromise)return lmQPromise;
 lmQPromise=fetch("/data/question-photos.json").then(function(r){return r.json();}).then(function(d){lmQData=d;return d;}).catch(function(){return null;});
 return lmQPromise;
}
function lmQNorm(s){
 s=String(s||"").replace(/[\u064B-\u0652\u0670\u0640]/g,"");
 s=s.replace(/أ/g,"ا").replace(/إ/g,"ا").replace(/آ/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
 return s.replace(/\s+/g," ").trim();
}
function lmQEntry(sec,key){
 var d=lmQData;
 if(!d||!d[sec])return null;
 return d[sec][key]||null;
}
function lmQForItem(item){
 var d=lmQData;
 if(!d||!item)return null;
 var key=String(item.key||"");
 var e=null;
 if(key.indexOf("food-")===0)e=lmQEntry("food",lmQNorm(item.prompt));
 else if(key.indexOf("near-")===0)e=lmQEntry("near",lmQNorm(item.prompt));
 else if(item.questionId&&d.bank[item.questionId])e=d.bank[item.questionId];
 if(!e&&d.neutral&&d.neutral.length)e={url:d.neutral[0],kind:"neutral"};
 return e;
}
function lmQNeutral(){
 return lmQData&&lmQData.neutral&&lmQData.neutral.length?lmQData.neutral[0]:null;
}
function lmQPreload(urls){
 (urls||[]).forEach(function(u){if(u)lmPhoto(u,"low");});
}
function LmQPhoto({entry:entry,upcoming:upcoming,resolve:resolve}){
 if((!entry||!entry.url)&&resolve&&lmQData)entry=resolve();
 var st=l.useReducer(function(x){return x+1;},0);
 var force=st[1];
 l.useEffect(function(){
  var alive=true;
  if(!lmQData)lmQLoad().then(function(){if(alive)force();});
  return function(){alive=false;};
 },[]);
 var url=entry&&entry.url;
 var ups=upcoming;
 l.useEffect(function(){
  if(!url)return;
  var cur=lmPhoto(url,"high");
  var go=function(){lmQPreload(typeof ups==="function"?(lmQData?ups():[]):ups);};
  if(cur&&!cur.done)cur.promise.then(go);else go();
 },[url]);
 if(!lmQData||!url)return q.jsx("div",{className:"lm-q-photo",children:q.jsx("div",{className:"lm-place-figure",children:q.jsx("div",{className:"lm-place-ph","aria-hidden":"true",style:{aspectRatio:lmLastRatio}})})});
 return q.jsx("div",{className:"lm-q-photo","data-kind":entry.kind||"",children:q.jsx("figure",{className:"lm-place-figure",children:q.jsx(LmPlaceImage,{primary:url,neutral:lmQNeutral()},url)})});
}
'''

_QP_CSS = r'''
/* ===== lm: question photos ===== */
.lm-q-photo{width:92%;margin:0 auto -10px;padding:12px 0 10px;box-sizing:border-box;background:#fbf9f4;border:1px solid #b9a779;border-bottom:0;border-radius:18px 18px 0 0;position:relative;z-index:0}
.lm-q-photo .lm-place-figure{width:calc(100% - 24px);margin:0 auto}
.lm-q-photo .lm-place-figure{width:fit-content;max-width:calc(100% - 24px)}
.lm-q-photo .lm-place-figure img{width:auto;max-width:100%;margin:0 auto}
.lm-q-photo + .gov-question-card{background:#fbf9f4;border:1px solid #b9a779;border-top:0;border-radius:0 0 18px 18px;padding:10px 12px 14px;margin-top:0}
.lm-q-photo + .gov-question-card:before{display:none}
.lm-q-photo + .gov-question-card .gov-prompt{font-size:21px;line-height:1.4;text-align:right;color:#260f14;padding:0 3px}
.gov-play.lm-unify-map .lm-q-photo{margin-bottom:8px;border-bottom:1px solid #b9a779;border-radius:18px}
.lmgo-play .lm-q-photo,.atlas-map-screen .lm-q-photo{width:100%;margin:0;border-bottom:1px solid #b9a779;border-radius:18px}
.lmgo-play .lm-q-photo .lm-place-figure img,.atlas-map-screen .lm-q-photo .lm-place-figure img{max-height:24dvh}
/* ===== end question photos ===== */
'''

def _qp_rep(s, old, new, label):
    c = s.count(old)
    if c != 1:
        raise SystemExit('step_qphotos anchor %s count %d: %s' % (label, c, old[:100]))
    return s.replace(old, new)

def apply_qphotos(site_dir, data_src):
    assets = _qp_os.path.join(site_dir, 'assets')
    js_name = [f for f in _qp_os.listdir(assets) if f.startswith('index-') and f.endswith('.js')]
    assert len(js_name) == 1
    js_path = _qp_os.path.join(assets, js_name[0])
    s = open(js_path, encoding='utf8').read()
    B = chr(96)
    if 'function LmQPhoto' not in s:
        anchor = 'var lmImgData=null,lmPhotos=new Map'
        s = _qp_rep(s, anchor, _QP_JS + '\n' + anchor, 'inject')

        old_banner = 'e.image!==' + B+B + '&&!e.place&&q.jsxs(' + B + 'div' + B + ',{className:' + B + 'gov-photo-banner' + B
        new_banner = 'e.image!==' + B+B + '&&!e.place&&g===' + B + 'photos' + B + '&&q.jsxs(' + B + 'div' + B + ',{className:' + B + 'gov-photo-banner' + B
        s = _qp_rep(s, old_banner, new_banner, 'banner faces only')
        old_card = 'q.jsx(' + B + 'div' + B + ',{className:' + B + 'gov-question-card' + B + ',children:q.jsx(' + B + 'p' + B + ',{className:' + B + 'gov-prompt' + B + ',children:e.prompt})})'
        new_card = '!e.place&&g!==' + B + 'photos' + B + '&&q.jsx(LmQPhoto,{entry:lmQForItem(e),resolve:function(){return lmQForItem(e);},upcoming:function(){return (V.items||[]).slice(V.index+1,V.index+3).map(function(x){var y=lmQForItem(x);return y&&y.url;});}}),' + old_card
        s = _qp_rep(s, old_card, new_card, 'gov card')

        old_map = 'q.jsxs(' + B + 'p' + B + ',{className:' + B + 'gov-prompt gov-prompt-banner' + B + ',children:[' + B + 'اضغط على محافظة ' + B + ',O]}),'
        new_map = 'q.jsx(LmQPhoto,{entry:lmQData&&lmQData.govmap?lmQData.govmap[O]:null,resolve:function(){return lmQData&&lmQData.govmap?lmQData.govmap[O]:null;},upcoming:[]}),' + old_map
        s = _qp_rep(s, old_map, new_map, 'govmap')

        old_order = "lmGo('section',{className:'lmgo-prompt'},"
        new_order = "q.jsx(LmQPhoto,{entry:lmQData?(lmQData.order||{})[lmQNorm(item.q)]||{url:lmQNeutral(),kind:'neutral'}:null,resolve:function(){return (lmQData.order||{})[lmQNorm(item.q)]||{url:lmQNeutral(),kind:'neutral'};},upcoming:function(){return (items||[]).slice(index+1,index+3).map(function(x){var y=(lmQData.order||{})[lmQNorm(x.q)];return y&&y.url;});}})," + old_order
        s = _qp_rep(s, old_order, new_order, 'order')

        s = _qp_rep(s, "challengePrompt:n,challengeBar:r,", "challengePrompt:n,challengeBar:r,lmPhotoNode:lmPhotoNode,", 'pin sig')
        old_pin = "n&&q.jsx(" + B + "p" + B + ",{className:" + B + "atlas-prompt" + B + " + (r ? ' lm-unify-pin-prompt' : ''),children:n}),"
        new_pin = "lmPhotoNode||null," + old_pin
        s = _qp_rep(s, old_pin, new_pin, 'pin')
        old_call = "challengePrompt:item.q,"
        new_call = "challengePrompt:item.q,lmPhotoNode:q.jsx(LmQPhoto,{entry:(lmQData&&lmQData.pin&&lmQData.pin[item.target])||(lmQData?{url:lmQNeutral(),kind:'neutral'}:null),resolve:function(){return (lmQData.pin&&lmQData.pin[item.target])||{url:lmQNeutral(),kind:'neutral'};},upcoming:function(){return (questions||[]).slice(index+1,index+3).map(function(x){var y=lmQData&&lmQData.pin&&lmQData.pin[x.target];return y&&y.url;});}}),"
        s = _qp_rep(s, old_call, new_call, 'pin call')
        open(js_path, 'w', encoding='utf8').write(s)

    css_path = _qp_os.path.join(assets, 'lm-overrides.css')
    css = open(css_path, encoding='utf8').read()
    if 'lm: question photos' not in css:
        css += _QP_CSS
        open(css_path, 'w', encoding='utf8').write(css)
    _qp_shutil.copyfile(data_src, _qp_os.path.join(site_dir, 'data', 'question-photos.json'))
    return 'applied'

if __name__ == '__main__':
    import sys
    print(apply_qphotos(sys.argv[1], sys.argv[2]))
