#!/usr/bin/env python3
"""Add answers (or whole prompts) to deepcuts.js without the big source datasets.

Write one line per answer in added.txt, then run:  python3 deepcuts/add.py
  category | prompt | answer/alias/alias | common, uncommon, rare or deep
Lines already applied are skipped, so running it again is safe. It then refreshes the version stamp in index.html and
sw.js, so phones pick up the new list."""
import json,re,os,hashlib,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE)
TIERS=['common','uncommon','rare','deep']
norm=lambda s:re.sub('[^a-z0-9]','',s.lower())
def main(quiet=False):
    path=ROOT+'/deepcuts.js';lines=open(path).read().split('\n');cat=None;at={};last={}
    for i,l in enumerate(lines):
        m=re.match(r'\["(\w+)",\[$',l)
        if m:cat=m.group(1);continue
        m=re.match(r'\{"q":("(?:[^"\\]|\\.)*")',l)
        if m:at[(cat,norm(json.loads(m.group(1))))]=i;last[cat]=i
    done=skip=0;bad=[]
    f=HERE+'/added.txt'
    for raw in open(f) if os.path.exists(f) else []:
        raw=raw.strip()
        if not raw or raw[0]=='#':continue
        x=[y.strip() for y in raw.split('|')]
        if len(x)<4 or x[3].lower() not in TIERS:bad.append(raw+'   (needs 4 parts and a rarity)');continue
        c,q,a,t=x[0],x[1],x[2],TIERS.index(x[3].lower());i=at.get((c,norm(q)))
        if i is None:bad.append(raw+'   (no such prompt)');continue
        l=lines[i];comma=l.endswith(',');
        try:p=json.loads(l.rstrip(','))
        except ValueError:bad.append(raw+'   (Word Play prompts use the dictionary: add words to deepcuts-words via build_data.py)');continue
        al=[s.strip().replace("'",'’') for s in a.split('/') if s.strip()]
        # already there: add any new spellings to it instead of listing it twice
        hit=None
        for k,tier in enumerate(p['t']):
            its=tier.split('~')
            for n,it in enumerate(its):
                if norm(al[0]) in [norm(z.lstrip('=')) for z in it.split('^')]:hit=(k,n,its,it);break
            if hit:break
        if hit:
            k,n,its,it=hit;new=[z for z in al if norm(z) not in [norm(y) for y in it.split('^')]]
            if not new:skip+=1;continue
            its[n]='^'.join([it]+new);p['t'][k]='~'.join(its)
            lines[i]=json.dumps(p,ensure_ascii=False,separators=(',',':'))+(',' if comma else '');done+=1;continue
        p['t'][t]='~'.join(filter(None,[p['t'][t],'^'.join(al)]))
        lines[i]=json.dumps(p,ensure_ascii=False,separators=(',',':'))+(',' if comma else '');done+=1
    open(path,'w').write('\n'.join(lines))
    if not quiet:
        v=hashlib.sha1(open(path,'rb').read()+open(ROOT+'/deepcuts-words.js','rb').read()).hexdigest()[:8]
        for n,pat in(('index.html',r"(DC_VER=')[^']*"),('sw.js',r"(\?v=)[\w]+")):
            fp=ROOT+'/'+n
            if os.path.exists(fp):s=open(fp).read();s=re.sub(pat,lambda m:m.group(1)+v,s);open(fp,'w').write(s)
        fp=ROOT+'/sw.js'
        if done and os.path.exists(fp):s=open(fp).read();s=re.sub(r"travel-games-v(\d+)",lambda m:'travel-games-v'+str(int(m.group(1))+1),s);open(fp,'w').write(s)
        print(f'{done} added, {skip} already there, version {v}')
    for b in bad:print('!!',b)
    return not bad
if __name__=='__main__':sys.exit(0 if main() else 1)
