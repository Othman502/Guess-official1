# Self-host remote Wikimedia photos as local optimized WebP, and add small strip thumbnails.
import json
import os
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "selfhost")


def _rewrite(obj, mapping):
    if isinstance(obj, str):
        hit = mapping.get(obj)
        return hit["path"] if hit else obj
    if isinstance(obj, list):
        return [_rewrite(v, mapping) for v in obj]
    if isinstance(obj, dict):
        return {k: _rewrite(v, mapping) for k, v in obj.items()}
    return obj


def apply_selfhost(site):
    manifest = json.load(open(os.path.join(SRC, "manifest.json"), encoding="utf8"))
    for sub in ("q", "p"):
        dst = os.path.join(site, "images", sub)
        os.makedirs(dst, exist_ok=True)
        for f in os.listdir(os.path.join(SRC, sub)):
            shutil.copyfile(os.path.join(SRC, sub, f), os.path.join(dst, f))
    thumbs = os.path.join(site, "images", "governorates", "thumbs")
    os.makedirs(thumbs, exist_ok=True)
    for f in os.listdir(os.path.join(SRC, "gov")):
        shutil.copyfile(os.path.join(SRC, "gov", f), os.path.join(thumbs, f))

    qp = os.path.join(site, "data", "question-photos.json")
    data = json.load(open(qp, encoding="utf8"))
    data = _rewrite(data, manifest["q"])
    json.dump(data, open(qp, "w", encoding="utf8"), ensure_ascii=False, indent=1)

    pp = os.path.join(site, "data", "place-images.json")
    data = json.load(open(pp, encoding="utf8"))
    data = _rewrite(data, manifest["p"])
    json.dump(data, open(pp, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))

    js_path = os.path.join(site, "assets", "index-BtUBDNnZ.js")
    s = open(js_path, encoding="utf8").read()

    old_img = 'q.jsx("img",{src:xa(p.imageFile),alt:p.landmarkNameAr,width:640,height:400,decoding:"async"})'
    new_img = 'q.jsx("img",{src:lmGovThumb(p.imageFile),alt:p.landmarkNameAr,width:480,height:300,decoding:"async",loading:"eager",fetchPriority:"high"})'
    if s.count(old_img) != 1:
        raise SystemExit("selfhost: gallery img anchor %d" % s.count(old_img))
    s = s.replace(old_img, new_img)

    helper = (
        'function lmGovThumb(f){return "/images/governorates/thumbs/"+String(f).replace(/\\.jpg$/,"")+".webp";}'
        'var lmGovThumbsDone=false;function lmPreloadGovThumbs(){if(lmGovThumbsDone)return;lmGovThumbsDone=true;'
        'try{for(var gi=0;gi<oa.length;gi++){for(var k=1;k<=5;k++){var im=new Image();im.decoding="async";im.src=lmGovThumb(oa[gi]+"-"+k+".jpg");}}}catch(e){}}'
    )
    anchor = "function LmGovPhotos({"
    if s.count(anchor) != 1:
        raise SystemExit("selfhost: LmGovPhotos anchor")
    s = s.replace(anchor, helper + anchor)

    # Preload every governorate strip thumbnail as soon as the interactive map mounts.
    tg = "function tg({map:e,"
    if s.count(tg) != 1:
        raise SystemExit("selfhost: tg anchor")
    s = s.replace(tg, tg)
    hook_anchor = "let u=l.useRef(null),d=l.useRef(null),f=l.useRef({k:1,x:0,y:0})"
    if s.count(hook_anchor) != 1:
        raise SystemExit("selfhost: tg hook anchor %d" % s.count(hook_anchor))
    s = s.replace(hook_anchor, "l.useEffect(()=>{lmPreloadGovThumbs();},[]);" + hook_anchor)

    open(js_path, "w", encoding="utf8").write(s)
    left = s.count("upload.wikimedia.org")
    print("selfhost: copied images; remaining wikimedia mentions in js", left)
