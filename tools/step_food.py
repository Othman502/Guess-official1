# Remove food/dialect questions whose wording gives away the governorate.
import json, os, re

KEY = 'الأكلات واللهجات'

# Removing the geographic qualifier leaves a dish shared across Syria
# and the Levant, so these questions are dropped rather than rewritten.
DROP = {
    'الكبة الحلبية': 'حلب',
    'الكباب الحلبي': 'حلب',
    'الفتة الشامية': 'دمشق',
    'المنسف الحوراني': 'درعا',
    'المكدوس الحلبي': 'حلب',
}

GEO = re.compile(
    r'حلب|دمشق|شام[يية]|الشام|حمص|حماة|حم[ووي]ي|ديري|الدير|دير الزور|'
    r'حوران|درعا|درعاوي|لاذق|اللاذقية|إدلب|ادلب|رقاوي|الرقة|'
    r'سويداء|سويداوي|جبل العرب|جزراوي|حسكاوي|الحسكة|الجزيرة|'
    r'طرطوس|القنيطرة|جولان|ساحل|فرات'
)

def apply_food(source, dst):
    root = os.path.dirname(os.path.dirname(os.path.abspath(dst)))
    path = os.path.join(root, 'data', 'syria-extra-quizzes.json')
    with open(path, encoding='utf8') as f:
        raw = f.read()
    data = json.loads(raw)
    before = len(data[KEY])
    kept = []
    for item in data[KEY]:
        name = item.get('item', '')
        if name in DROP:
            if item.get('answer') != DROP[name]:
                raise SystemExit('Unexpected food answer: ' + name)
            continue
        # The word حمص in this dish means chickpeas; its answer is Hama.
        check = item['q'].replace('البرغل بحمص', 'البرغل') if name == 'البرغل بحمص' and item['answer'] == 'حماة' else item['q']
        if GEO.search(check) or GEO.search(item.get('hint', '')) or GEO.search(item.get('hintText', '')):
            raise SystemExit('Food question may reveal a location: ' + item['q'])
        kept.append(item)
    if len(kept) < 10:
        raise SystemExit('Not enough food/dialect questions remain')
    data[KEY] = kept
    if 'counts' in data:
        data['counts']['foodDialect'] = len(kept)
    indent = 1 if raw.startswith('{\n "') else 2
    text = json.dumps(data, ensure_ascii=False, indent=indent)
    if raw.endswith('\n'):
        text += '\n'

    b = chr(96)
    pattern = re.compile(r'(se===)' + re.escape(b + 'food' + b) + r'\?(\d+)')
    matches = list(pattern.finditer(source))
    if len(matches) != 1:
        raise SystemExit('food maximum count anchor: %d' % len(matches))
    m = matches[0]
    source = source[:m.start(2)] + str(len(kept)) + source[m.end(2):]

    with open(path, 'w', encoding='utf8') as f:
        f.write(text)
    print('Food/dialect questions: %d -> %d' % (before, len(kept)))
    return source
