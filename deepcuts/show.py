import sys,random
from build_data import *
cats,errs=run()
for cid,ps in cats:
    if len(sys.argv)>1 and cid not in sys.argv[1].split(','):continue
    for p in ps:
        if len(sys.argv)>2 and not re.search(sys.argv[2],p.q):continue
        print(f'\n## {cid}: {p.q}  [{" ".join(str(len(t)) for t in p.t)} +{len(p.x)}]')
        print('  C:',', '.join(e[0] for e in p.t[0][:10]));
        random.seed(3);h=[e[0] for _,e in p.x];print('  X:',', '.join(random.sample(h,min(12,len(h)))))
for e in errs:print('!!',e)
