# Remove the time challenge and mistake-review entries from أسئلة سوريا.
def apply_remove(s):
    def q(x):
        return x.replace("'", chr(96))

    def replace(old, new):
        nonlocal s
        old, new = q(old), q(new)
        count = s.count(old)
        if count != 1:
            raise SystemExit('step_remove: anchor count %d != 1: %s' % (count, old[:100]))
        s = s.replace(old, new, 1)

    start = q("q.jsxs('button',{type:'button',className:'gov-home-card',onClick:()=>{ue('all'),ef('forward'),_('time')},children:[")
    if s.count(start) != 1:
        raise SystemExit('step_remove: time challenge card not found uniquely')
    a = s.index(start)
    label = s.index('تحدي الوقت (60 ثانية)', a)
    marker = '+1 ثانية لكل إجابة صحيحة'
    m = s.index(marker, label)
    ending = chr(96) + '})]})'
    m += len(marker)
    if not s.startswith(ending, m) or m - a > 2500:
        raise SystemExit('step_remove: unexpected end of time challenge card')
    b = m + len(ending)
    if s[b] != ',':
        raise SystemExit('step_remove: time challenge card is not followed by another card')
    s = s[:a] + s[b + 1:]

    replace(
        "E.length>0&&q.jsxs('button',{type:'button',className:'gov-mistakes-pill',onClick:()=>{ue('all'),ef('forward'),_('mistakes')},children:['مراجعة الأخطاء (',E.length,')']})",
        "null"
    )

    # Keep the Syria-specific rules consistent with the available modes.
    replace(",'تحدي الوقت: ساعة 60 ثانية مع ثانية إضافية لكل إجابة صحيحة.'", "")
    replace(",'مراجعة الأخطاء: راجع الأسئلة التي أخطأت فيها حتى تجيبها صحيحة.'", "")
    replace(",'في تحدي الوقت الساعة 60 ثانية، وتتوقف بين الأسئلة.'", "")
    replace("أسئلة المحافظات، تحدي كل سوريا، وتحدي الوقت.", "أسئلة المحافظات، وتحدي كل سوريا.")
    replace(" الوقت 10 ثوانٍ لكل سؤال، وتحدي الوقت ساعة 60 ثانية مع ثانية إضافية لكل إجابة صحيحة.",
            " الوقت 10 ثوانٍ لكل سؤال.")

    # Saved navigation within أسئلة سوريا must not reopen removed modes.
    # The separate main-home shortcut launches its mode directly and is unchanged.
    replace(
        "let e=a.phase==='menu'?a.mode:ai(a);_(e),e==='gov'&&_a(a.govId)",
        "let e=a.phase==='menu'?a.mode:ai(a);if(e==='mistakes'||e==='time'&&f!=='time')e='hub';_(e),e==='gov'&&_a(a.govId)"
    )
    return s
