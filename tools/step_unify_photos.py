# ===== lm: unify question design across Syria question games (except وجوه الدولة) =====
import os as _un_os

_UN_CSS = r'''
/* ===== lm: unified question design ===== */
.gov-play.lm-places .gov-question-card .gov-prompt{font-weight:400}
.gov-play.lm-places .question-enter>.gov-question-card:first-child{border-radius:18px;border-color:#b9a779;padding:16px 14px}
.gov-play.lm-places .question-enter>.gov-question-card:first-child:before{display:none}
.gov-play.lm-places .question-enter>.gov-question-card:first-child .gov-prompt{font-size:21px;line-height:1.45;text-align:right}
.gov-play.lm-places .gov-photo-banner{flex:none;width:92%;height:auto;margin:0 auto -10px;padding:12px 0 10px;box-sizing:content-box;background:#fbf9f4;border:1px solid #b9a779;border-bottom:0;border-radius:18px 18px 0 0;overflow:visible;position:relative;z-index:0}
.gov-play.lm-places .gov-photo-banner-ambient,.gov-play.lm-places .gov-photo-banner-pill{display:none!important}
.gov-play.lm-places .gov-photo-banner-main{position:static;display:block;width:calc(100% - 24px);height:auto;max-height:34dvh;margin:0 auto;object-fit:contain;box-sizing:border-box;border:3px solid #4a151e;border-radius:16px;background:#edebe0;box-shadow:0 6px 16px rgba(38,15,20,.28)}
.gov-play.lm-places .gov-photo-banner + .gov-question-card{background:#fbf9f4;border:1px solid #b9a779;border-top:0;border-radius:0 0 18px 18px;padding:10px 12px 14px;margin-top:0}
.gov-play.lm-places .gov-photo-banner + .gov-question-card:before{display:none}
.gov-play.lm-places .gov-photo-banner + .gov-question-card .gov-prompt{font-size:21px;line-height:1.4;text-align:right;color:#260f14;padding:0 3px}
.gov-play.lm-places .gov-choices button b{margin-inline-start:auto}
.gov-play.lm-places .gov-choices{grid-template-columns:minmax(0,1fr)!important}

/* محافظات الخريطة */
.gov-play.lm-unify-map>.play-hairline{display:none!important}
.gov-play.lm-unify-map .gov-prompt-banner{color:#260f14;background:#fbf9f4;border:1px solid #b9a779;border-radius:18px;padding:14px 14px;font-size:21px;line-height:1.4;text-align:center;font-weight:400}
.gov-play.lm-unify-map .quiz-actions.is-solo{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:0}
.gov-play.lm-unify-map .quiz-actions.is-solo .skip-btn{grid-column:2;height:48px;min-height:48px;border-radius:14px;background:#fbf9f4;border:1px solid #e0d6bd;box-shadow:0 2px 6px rgba(38,15,20,.08);color:#260f14;font-size:15px;padding:0 6px}

/* رتّب جغرافياً */
.atlas-screen.lm-unify-order{color:#260f14;background-color:#fff;background-image:url(/syrian-gov-bg-tile.png);background-repeat:repeat;background-size:345px 229px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px calc(env(safe-area-inset-bottom,0px) + 10px);gap:10px}
.atlas-screen.lm-unify-order>.play-hairline{display:none!important}
.atlas-screen.lm-unify-order .lm-head{margin:0 0 2px}
.atlas-screen.lm-unify-order .atlas-prompt{color:#260f14;background:#fbf9f4;border:1px solid #b9a779;border-radius:18px;padding:16px 14px;font-size:21px;line-height:1.45;text-align:right;font-weight:400}
.atlas-screen.lm-unify-order .atlas-order-picked{list-style:none;padding:0;margin:0;gap:8px;counter-reset:lmun}
.atlas-screen.lm-unify-order .atlas-order-picked li{counter-increment:lmun;display:flex;align-items:center;gap:10px;min-height:48px;padding:0 12px;border-radius:12px;background:#edebe0;border:1px solid #b9a779;color:#260f14;font-size:19px}
.atlas-screen.lm-unify-order .atlas-order-picked li:before{content:counter(lmun);flex:0 0 28px;width:28px;height:28px;border-radius:50%;background:#fbf9f4;border:1px solid #d5c9aa;display:flex;align-items:center;justify-content:center;font-size:16px;color:#4a151e}
.atlas-screen.lm-unify-order .atlas-order-pool{gap:10px}
.atlas-screen.lm-unify-order .atlas-order-pool button{width:100%;height:58px;min-height:58px;border-radius:12px;background:#fbf9f4;border:1px solid #b9a779;color:#260f14;font-size:19px;box-shadow:0 1px 0 #e4dece}
.atlas-screen.lm-unify-order .gov-feedback{border:1px solid #b9a779}

/* اضغط المكان الصح */
.atlas-map-screen.lm-unify-pin{padding:calc(env(safe-area-inset-top,0px) + 10px) 12px calc(env(safe-area-inset-bottom,0px) + 8px);gap:8px}
.atlas-map-screen.lm-unify-pin>.play-hairline{display:none!important}
.atlas-map-screen.lm-unify-pin>.lm-head{margin:0}
.atlas-map-screen > .atlas-prompt.lm-unify-pin-prompt{border-radius:14px;border-color:#b9a779;font-size:18px}
/* ===== end unified question design ===== */
'''

def _un_rep(s, old, new, count=1, label=''):
    c = s.count(old)
    if c != count:
        raise SystemExit('step_unify anchor %s count %d != %d: %s' % (label, c, count, old[:90]))
    return s.replace(old, new)

def apply_unify(site_dir):
    assets = _un_os.path.join(site_dir, 'assets')
    js_name = [f for f in _un_os.listdir(assets) if f.startswith('index-') and f.endswith('.js')]
    assert len(js_name) == 1, js_name
    js_path = _un_os.path.join(assets, js_name[0])
    s = open(js_path, encoding='utf8').read()
    if 'lm-unify-order' in s:
        return 'already applied'
    B = chr(96)

    # 1) gov-play question screens: always the approved header + lm-places styling.
    s = _un_rep(s, 'className:' + B + 'gov-play screen-enter${e.place?' + B + ' lm-places' + B + ':' + B+B + '}' + B,
                'className:' + B + 'gov-play screen-enter lm-places${e.place?' + B+B + ':' + B + ' lm-unify' + B + '}' + B, label='govplay class')
    i = s.find('children:[e.place?q.jsx(LmHead,{')
    assert i > 0
    j = s.find('}):q.jsx(Cc,{', i)
    k = s.find(',q.jsxs(' + B + 'div' + B + ',{className:' + B + 'question-enter' + B, j)
    assert j > i and k > j
    s = s[:i] + 'children:[q.jsx(LmHead,{' + s[i + len('children:[e.place?q.jsx(LmHead,{'):j] + '}),' + s[k + 1:]

    # numbered answers in every gov-play mode
    s = _un_rep(s, 'children:[e.place&&q.jsx(' + B + 'span' + B + ',{className:' + B + 'lm-num' + B,
                'children:[q.jsx(' + B + 'span' + B + ',{className:' + B + 'lm-num' + B, label='numbers')

    # hint limit: one per 10 questions (ceil); place rounds keep their existing rule
    s = _un_rep(s, 'let r=t.some(e=>e&&e.place)?Math.max(1,Math.floor(t.length/10)):n||t.length>20?ye(10):ye(t.length);',
                'let r=t.some(e=>e&&e.place)?Math.max(1,Math.floor(t.length/10)):Math.max(1,Math.ceil(t.length/10));', label='hints')

    # 2) محافظات الخريطة
    old_map_head = 'className:' + B + 'gov-play gov-map-play screen-enter' + B + ',children:[q.jsx(Cc,{progressLabel:' + B + '${u+1}/14' + B + ',progressPct:j,score:f,streak:m,soundOn:n,onToggleSound:r,onBack:function(){t?T(!0):a()},help:q.jsx(X,{id:' + B + 'govMap' + B + '}),timeLeft:b,timeBudget:10,urgent:M,label:' + B + 'محافظات الخريطة' + B + '}),'
    new_map_head = 'className:' + B + 'gov-play gov-map-play screen-enter lm-places lm-unify-map' + B + ',children:[q.jsx(LmHead,{index:u,total:c.length,score:f,soundOn:n,onToggleSound:r,onBack:function(){t?T(!0):a()},help:q.jsx(X,{id:' + B + 'govMap' + B + '}),timeLeft:b,timeBudget:10,clock:String(Math.ceil(b)),urgent:M}),'
    s = _un_rep(s, old_map_head, new_map_head, label='map head')

    # 3) رتّب جغرافياً
    if 'function ag({count,onCorrect,onDone,onExit,soundOn,onToggleSound})' not in s:
     s = _un_rep(s, 'function ag({count:e,onCorrect:t,onDone:n,onExit:r}){',
                'function ag({count:e,onCorrect:t,onDone:n,onExit:r,soundOn:lmSnd,onToggleSound:lmTog}){', label='order sig')
    if 'function ag({count,onCorrect,onDone,onExit,soundOn,onToggleSound})' not in s:
     s = _un_rep(s, 'q.jsx(ag,{count:L,onCorrect:h,', 'q.jsx(ag,{count:L,onCorrect:h,soundOn:u,onToggleSound:d,', label='order call')
    if 'function ag({count,onCorrect,onDone,onExit,soundOn,onToggleSound})' not in s:
     s = _un_rep(s, 'className:' + B + 'atlas-screen screen-enter' + B + ',children:[q.jsx(Cc,{progressLabel:' + B + '${o+1}/${i.length}' + B + ',progressPct:(o+ +!!h)/i.length*100,score:d,onBack:r,timed:!1,label:' + B + 'رتّب جغرافياً' + B + '}),',
                'className:' + B + 'atlas-screen screen-enter lm-unify-order' + B + ',children:[q.jsx(LmHead,{index:o,total:i.length,score:d,soundOn:lmSnd,onToggleSound:lmTog,onBack:r,timeLeft:1,timeBudget:1,clock:' + B + '—' + B + ',urgent:!1,help:q.jsx(X,{id:' + B + 'govMap' + B + '})}),', label='order head')

    # 4) اضغط المكان الصح
    s = _un_rep(s, 'function og({map:e,progress:t,count:n,onCorrect:r,onDone:i,onExit:a}){',
                'function og({map:e,progress:t,count:n,onCorrect:r,onDone:i,onExit:a,soundOn:lmSnd,onToggleSound:lmTog}){', label='pin sig')
    s = _un_rep(s, 'q.jsx(og,{map:O,progress:w,count:L,onCorrect:h,', 'q.jsx(og,{map:O,progress:w,count:L,onCorrect:h,soundOn:u,onToggleSound:d,', label='pin call')
    old_pin = "challengeBar:q.jsx(Cc,{progressLabel:(index+1)+'/'+questions.length,progressPct:(index+(result?1:0))/questions.length*100,score:score,onBack:a,timed:false,label:'اضغط المكان الصح على الخريطة'}),"
    new_pin = "challengeBar:q.jsx(LmHead,{index:index,total:questions.length,score:score,soundOn:lmSnd,onToggleSound:lmTog,onBack:a,timeLeft:1,timeBudget:1,clock:'—',urgent:false,help:q.jsx(X,{id:'govMap'})}),"
    if s.count(old_pin) != 1:
        import re as _un_re
        m = list(_un_re.finditer(r'challengeBar:\s*q\.jsx\(Cc,\{', s))
        assert len(m) == 1, 'pin challengeBar anchor %d' % len(m)
        st = m[0].start()
        en = s.find('}),', m[0].end()) + 3
        s = s[:st] + new_pin + s[en:]
    else:
        s = s.replace(old_pin, new_pin)
    s = _un_rep(s, 'className:' + B + 'atlas-screen atlas-map-screen screen-enter' + B + ',',
                'className:' + B + 'atlas-screen atlas-map-screen screen-enter' + B + " + (r ? ' lm-unify-pin' : ''),", label='pin main class')
    s = _un_rep(s, 'n&&q.jsx(' + B + 'p' + B + ',{className:' + B + 'atlas-prompt' + B + ',children:n})',
                'n&&q.jsx(' + B + 'p' + B + ',{className:' + B + 'atlas-prompt' + B + " + (r ? ' lm-unify-pin-prompt' : ''),children:n})", label='pin prompt')

    open(js_path, 'w', encoding='utf8').write(s)

    css_path = _un_os.path.join(assets, 'lm-overrides.css')
    css = open(css_path, encoding='utf8').read()
    if 'lm: unified question design' not in css:
        css += _UN_CSS
        open(css_path, 'w', encoding='utf8').write(css)
    return 'applied'

if __name__ == '__main__':
    import sys
    print(apply_unify(sys.argv[1]))
