import json, os
from PIL import Image
from collections import Counter, defaultdict
H='/workspace/handoff_pkg'
g=json.load(open(H+'/governorate_aerial_images.json'))
d=json.load(open(H+'/place_images_v2.json'))
meta={}
for k,v in g['governorates'].items():
    for pool in ['neutral_aerial','landmark_ok']:
        for im in v[pool]:
            meta[im['image_url']]=im
def is_gray(im):
    p=Image.open(im['local_path']).convert('RGB'); p.thumbnail((200,200))
    px=list(p.get_flattened_data())
    return sum(max(q)-min(q) for q in px)/len(px) < 3
excluded={}
for u,im in meta.items():
    txt=' '.join([im['title'], im.get('description') or '', im['view_type'] or '']).lower()
    reasons=[]
    if im['view_type'].startswith('satellite') or any(w in txt for w in ['satellite','landsat','sentinel','iss0','nasa earth','orbital']): reasons.append('satellite')
    if im['view_type'].startswith('historical aerial') or is_gray(im) or any(w in txt for w in ['black and white','black-and-white','grayscale','monochrome']): reasons.append('bw')
    if im['width']/im['height'] < 1.0: reasons.append('portrait')
    if reasons: excluded[u]=reasons
print('excluded pool images:')
for u,r in excluded.items(): print(' ', meta[u]['governorate'], meta[u]['id'], r)

# pools per governorate (Arabic name) and pool
pools=defaultdict(list)
for k,v in g['governorates'].items():
    for pool in ['neutral_aerial','landmark_ok']:
        for im in v[pool]:
            if im['image_url'] not in excluded and im['image_url'] not in pools[(k,pool)]:
                pools[(k,pool)].append(im['image_url'])
for k in g['governorates']:
    print(k, len(pools[(k,'neutral_aerial')]), len(pools[(k,'landmark_ok')]))

urls=[]; uidx={}
def ix(u):
    if u not in uidx:
        uidx[u]=len(urls); urls.append(u)
    return uidx[u]

rot=Counter()
places={}
stats=Counter()
signs_dropped=[]
for p in d['places']:
    gov=p['governorate']
    out=[]
    for vn, sign_ok, pool in [('neutral_aerial',True,'neutral_aerial'),('neutral_aerial_without_sign',False,'neutral_aerial'),('landmark_ok',True,'landmark_ok'),('landmark_ok_without_sign',False,'landmark_ok')]:
        v=p['variants'][vn]
        u=v['image_url']
        if v['kind']=='name_sign':
            if u['image_url'] if isinstance(u,dict) else False: pass
            if v['width']/v['height'] < 1.0:
                signs_dropped.append((p['key'], vn)); u=None
        elif u in excluded:
            u=None
        if u is None:
            cand=pools[(gov,pool)]
            if not cand and pool=='landmark_ok': cand=pools[(gov,'neutral_aerial')]
            if not cand: raise SystemExit('no candidate '+gov)
            # deterministic rotation by place index
            u=cand[p['index'] % len(cand)]
            stats['replaced_'+vn]+=1
        out.append(ix(u))
    places[p['key']]=out
print(stats)
print('portrait signs dropped', signs_dropped)
# thumb urls
def thumb(u):
    return u
out={'urls':urls,'places':places,'order':['neutral','neutral_nosign','landmark','landmark_nosign']}
path='/workspace/live_mod/site/data/place-images.json'
json.dump(out, open(path,'w'), ensure_ascii=False, separators=(',',':'))
print('urls',len(urls),'places',len(places),'bytes',os.path.getsize(path))
json.dump({'excluded':{meta[u]['id']:r for u,r in excluded.items()}}, open('/workspace/live_mod/build/excluded.json','w'), ensure_ascii=False, indent=1)
