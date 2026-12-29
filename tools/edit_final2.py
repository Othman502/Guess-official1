p='build/step_final.py'
s=open(p,encoding='utf8').read()
old="&&e.gov.mode!==`map`)}"
new="&&!document.querySelector(`.atlas-map-screen`)}"
assert old in s, 'missing'
s=s.replace(old,new)
open(p,'w',encoding='utf8').write(s)
print('ok')
