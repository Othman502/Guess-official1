import re,sys
s=open('/workspace/live_mod/site/assets/index-BtUBDNnZ.js',encoding='utf8').read().replace(chr(96),"'")
term=sys.argv[1]
before=int(sys.argv[2]) if len(sys.argv)>2 else 300
after=int(sys.argv[3]) if len(sys.argv)>3 else 600
skip=int(sys.argv[4]) if len(sys.argv)>4 else 0
ms=list(re.finditer(re.escape(term),s))
print('matches',len(ms),[m.start() for m in ms])
total=0
for m in ms[skip:]:
 t=s[max(0,m.start()-before):m.end()+after]
 if total+len(t)>12000: break
 print('---',m.start(),t)
 total+=len(t)
