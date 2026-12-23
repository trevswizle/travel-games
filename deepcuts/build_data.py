#!/usr/bin/env python3
"""Compile deepcuts/*.txt into ../deepcuts.js (the answer data the game loads).
 @id             category
 ? prompt        a new prompt            > prompt start   add answers to a prompt in base.json
 ! inc           answers may be part of a longer title    ! word <js test>  any dictionary word that passes counts
 = a,b/alias | c | d | e     answers by rarity (common | uncommon | rare | deep cut)
 + a,b/alias     more accepted answers (rarity worked out from how common the phrase is)
 & python expr   dataset answers to accept     $ python expr   dataset answers that set the rarity themselves
"""
import os,sys
if __name__=='__main__' and os.environ.get('PYTHONHASHSEED')!='0':os.execvpe(sys.executable,[sys.executable]+sys.argv,dict(os.environ,PYTHONHASHSEED='0')) # same output every run
import sys,os,re,json,glob
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from src import *
STATES=dict(zip('AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(),'Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming'.split(',')))
def states():return []
XAL={'United States':['usa','us','america','united states of america'],'United Kingdom':['uk','great britain','britain'],'DR Congo':['democratic republic of the congo','drc','congo'],'Republic of the Congo':['congo republic','congo-brazzaville'],'Ivory Coast':["cote d'ivoire"],'Czechia':['czech republic'],'Myanmar':['burma'],'Eswatini':['swaziland'],'North Macedonia':['macedonia'],'Türkiye':['turkey'],'Turkey':['turkiye'],'Timor-Leste':['east timor'],'Cape Verde':['cabo verde'],'Vatican City':['vatican','holy see'],'United Arab Emirates':['uae'],'Netherlands':['holland','the netherlands'],'Bosnia and Herzegovina':['bosnia'],'South Korea':['korea'],'Palestine':['palestinian territories'],'Micronesia':['federated states of micronesia'],'Trinidad and Tobago':['trinidad','tobago'],'Antigua and Barbuda':['antigua','barbuda'],'Sao Tome and Principe':['sao tome'],'Saint Kitts and Nevis':['st kitts and nevis','st kitts'],'Saint Vincent and the Grenadines':['st vincent and the grenadines','st vincent'],'Saint Lucia':['st lucia'],'Papua New Guinea':['png'],'Central African Republic':['car'],'New Zealand':['nz'],'Saudi Arabia':['ksa']}
# rough fame order for ranking countries
FAME=["United States,Canada,Mexico,France,Germany,Italy,Spain,United Kingdom,China,Japan,India,Russia,Australia,Brazil,Egypt",
"Ireland,Greece,Argentina,South Africa,South Korea,Switzerland,Sweden,Norway,Netherlands,Poland,Portugal,Turkey,Türkiye,Israel,Iran,Iraq,Saudi Arabia,Thailand,Vietnam,Philippines,North Korea,New Zealand,Jamaica,Cuba,Peru,Chile,Colombia,Kenya,Nigeria,Ukraine,Afghanistan,Pakistan,Indonesia,Morocco,Iceland,Austria,Belgium,Denmark,Finland",
"Costa Rica,Panama,Venezuela,Guatemala,Honduras,Haiti,Dominican Republic,Bahamas,Puerto Rico,Bolivia,Ecuador,Uruguay,Paraguay,Hungary,Romania,Croatia,Czechia,Serbia,Bulgaria,Syria,Lebanon,Jordan,Kuwait,Qatar,United Arab Emirates,Yemen,Singapore,Malaysia,Taiwan,Mongolia,Nepal,Bangladesh,Sri Lanka,Cambodia,Laos,Myanmar,Ethiopia,Somalia,Sudan,Libya,Algeria,Tunisia,Ghana,Uganda,Zimbabwe,Madagascar,Rwanda,DR Congo,Tanzania,Fiji,Greenland,Georgia,Kazakhstan,Vatican City,Monaco,El Salvador,Nicaragua,Belize"]
FR={n:3-i for i,l in enumerate(FAME) for n in l.split(',')}
TERR=set()
def ctry(f,territories=True):
    o=[]
    for c in countries():
        if not f(c):continue
        n=strip(c['name']['common']);ok=c.get('unMember') or n in('Palestine','Vatican City','Kosovo','Taiwan')
        if not ok:TERR.add(n)
        pop=FR.get(n,0)*10+min(zf(n.split(' ')[0] if ' ' in n else n),4)+(0 if ok else -99)-.8*n.count(' ')
        al=XAL.get(n,[])+([strip(c['name']['official'])] if len(c['name']['official'])<40 else [])
        o.append((n,al,pop))
    return sorted(o,key=lambda t:-t[2])
CAPX={'South Africa':['pretoria','cape town','bloemfontein'],'Bolivia':['sucre','la paz'],'Sri Lanka':['sri jayawardenepura kotte','colombo'],'Israel':['jerusalem'],'Kazakhstan':['astana','nur-sultan'],'Burundi':['gitega','bujumbura'],'Netherlands':['amsterdam','the hague'],'Ivory Coast':['yamoussoukro','abidjan'],'Tanzania':['dodoma','dar es salaam'],'Benin':['porto-novo','cotonou'],'Malaysia':['kuala lumpur','putrajaya'],'Montenegro':['podgorica'],'Ukraine':['kyiv'],'Myanmar':['naypyidaw','yangon'],'United States':['washington dc'],'Mongolia':['ulaanbaatar'],'Eswatini':['mbabane','lobamba'],'Georgia':['tbilisi'],'Nigeria':['abuja'],'Turkmenistan':['ashgabat'],'Moldova':['chisinau'],'Switzerland':['bern'],'Palestine':['ramallah'],'Indonesia':['jakarta','nusantara']}
CAPF=["London,Paris,Rome,Tokyo,washington dc,Moscow,Berlin,Madrid,Mexico City,Beijing","Cairo,Athens,Dublin,Ottawa,Seoul,New Delhi,Havana,Vienna,Amsterdam,Lisbon,Stockholm,Copenhagen,Oslo,jerusalem,Baghdad,Kabul,Bangkok,Buenos Aires,Lima,Canberra,Brussels,Prague,Budapest,Helsinki,Warsaw,Kyiv,Singapore,Tehran","Santiago,Bogota,Caracas,Quito,Brasilia,San Jose,San Juan,Kingston,Nassau,Port-au-Prince,Santo Domingo,Panama City,Guatemala City,Reykjavik,Edinburgh,Bern,Bucharest,Belgrade,Sofia,Zagreb,Ankara,Damascus,Beirut,Amman,Riyadh,Doha,Abu Dhabi,Kuwait City,Islamabad,Hanoi,Manila,Jakarta,kuala lumpur,Taipei,Pyongyang,Kathmandu,Wellington,Suva,Nairobi,cape town,pretoria,Tripoli,Algiers,Tunis,Rabat,Addis Ababa,Mogadishu,Khartoum,Kigali,Kampala,Accra,Harare,Vatican City,Monaco,la paz"]
CF={n.lower():3-i for i,l in enumerate(CAPF) for n in l.split(',')}
CAPAL={'kyiv':['kiev'],'washington dc':['washington','washington d.c.'],'ulaanbaatar':['ulan bator'],'n\'djamena':['ndjamena'],'mexico city':['cdmx'],'guatemala city':['guatemala'],'panama city':['panama'],'kuwait city':['kuwait'],'vatican city':['vatican'],'saint john\'s':['st johns'],'st. george\'s':['saint georges','st georges'],'port louis':[],'bern':['berne'],'the hague':['hague'],'new delhi':['delhi'],'naypyidaw':['nay pyi taw'],'nur-sultan':[],'bucharest':[],'reykjavik':[]}
def capitals(f):
    o=[]
    for c in countries():
        if not f(c):continue
        for n in CAPX.get(strip(c['name']['common']),c.get('capital') or []):
            n=strip(n);ok=c.get('unMember') or strip(c['name']['common']) in('Palestine','Vatican City','Kosovo','Taiwan')
            if not ok:TERR.add(n)
            o.append((n,CAPAL.get(n.lower(),[]),CF.get(n.lower(),0)*10+min(zf(n),4)-.8*n.count(' ')+(0 if ok else -99)))
    return sorted(o,key=lambda t:-t[2])
def G(n,*a):return globals()[n](*a)
# ---- answer keys: must match dcForms() in j_deep.js closely enough to merge duplicates ----
def base(s):
    s=strip(s).lower().replace('&',' and ');s=re.sub(r"['’`.]",'',s);s=re.sub('[^a-z0-9]+',' ',s).strip()
    return [w for w in s.split(' ') if w and w not in('the','a','an')]
def key(s):
    w=base(s)
    def sg(x):
        if len(x)>4 and x.endswith('ies'):return x[:-3]+'y'
        if len(x)>4 and re.search('(ches|shes|xes|sses|oes)$',x):return x[:-2]
        return x[:-1] if len(x)>3 and re.search('[^s]s$',x) else x
    return ''.join(map(sg,w))
def split(line):
    line=line.replace('\\,','\x01').replace('\\/','\x02')
    return [[a.strip().replace('\x01',',').replace('\x02','/') for a in x.split('/') if a.strip()] for x in line.split(',') if x.strip()]
SLUR=re.compile(open(HERE+'/blocked.txt').read().strip().replace('\n','|') if os.path.exists(HERE+'/blocked.txt') else r'(?!)',re.I)
class P:
    def __init__(s,q,cat):s.q=q;s.cat=cat;s.inc=0;s.word='';s.t=[[],[],[],[]];s.x=[];s.k={};s.last=0
    def letter(s,names):
        m=re.search(r'that starts with ([A-Z](?:(?:, | or |, or )[A-Z])*)(?: |$)',s.q)
        if not m or s.word:return names
        L=re.findall('[A-Z]',m.group(1).lower().upper());return [n for n in names if base(n) and base(n)[0][0].upper() in L]
    def add(s,names,tier,hidden=False):
        names=[n for n in s.letter([n for n in names if n.strip()]) if not SLUR.search(re.sub('squawk|fagioli','',n))]
        if hidden:names=[n for n in names if len(key(n))>2]
        if not names:return
        ks=[key(n.lstrip('=')) for n in names];hit=next((s.k[k] for k in ks if k in s.k),None)
        if hit is not None: # already there: just learn the extra spellings
            for n,k in zip(names,ks):
                if k and k not in s.k:hit.append(n);s.k[k]=hit
            return
        e=list(dict.fromkeys(names))
        for k in ks:
            if k:s.k.setdefault(k,e)
        (s.x if hidden else s.t[tier]).append(e) if not hidden else s.x.append((tier,e))
    def rank(s,rows):
        terr=[r for r in rows if r[0] in TERR];rows=[r for r in rows if r[0] not in TERR]
        for nm,al,p in terr:s.add([nm]+list(al),1,hidden=True)   # territories aren't quite countries: accepted, small points
        n=len(rows);a=max(3,min(9,round(n*.12)));b=a+max(4,min(22 if n<900 else 30,round(n*.22)));c=b+max(5,min(45 if n<900 else 100,round(n*.3)))
        if n<16:a,b,c=max(1,round(n*.25)),max(2,round(n*.5)),max(3,round(n*.75))
        for i,(nm,al,p) in enumerate(rows):
            t=0 if i<a else 1 if i<b else 2 if i<c else 3
            s.add([nm]+list(al),t,hidden=(i>=c+80))   # very obscure ones count but aren't shown off in the reveal
def load():
    B=json.load(open(HERE+'/base.json'));cats=[]
    for c in B:
        ps=[]
        for p in c['ps']:
            o=P(p['q'],c['id']);o.inc=p.get('inc',0);o.word='w=>w.length===5&&('+p['word']+')(w)' if p.get('word') else ''
            for i,t in enumerate(p.get('t',[])):
                for e in t:o.add(e,i)
            ps.append(o)
        cats.append((c['id'],ps))
    return cats
NAMES={} # id -> every plain name per category, for master()
def master(letter):
    out={}
    for n in NAMES['animals']:
        b=base(n)
        if b and b[0][0]==letter and ' and ' not in n.lower():out[key(n)]=(n,[],zf(n))
    return sorted(out.values(),key=lambda t:-t[2])
def run(only=None):
    cats=load();ix={c:ps for c,ps in cats};errs=[]
    for f in sorted(glob.glob(HERE+'/*.txt')):
        if os.path.basename(f) in('blocked.txt','added.txt'):continue
        cid=None;cur=None;late=[]
        for ln,line in enumerate(open(f),1):
            line=line.rstrip('\n')
            if not line.strip() or line.startswith('#'):continue
            c,rest=line[0],line[1:].strip()
            where=f'{os.path.basename(f)}:{ln}'
            try:
                if c=='@':cid=rest;ix.setdefault(cid,[]);cats=cats if any(k==cid for k,_ in cats) else cats+[(cid,ix[cid])]
                elif c=='?':
                    cur=P(rest,cid)
                    if any(p.q==rest for p in ix[cid]):errs.append(f'{where} duplicate prompt {rest}')
                    ix[cid].append(cur)
                elif c=='>':
                    m=[p for p in ix[cid] if p.q.replace('’',"'").startswith(rest.replace('’',"'"))]
                    if not m:errs.append(f'{where} no prompt: {rest}');cur=P('x',cid)
                    else:cur=m[0]
                elif c=='!':
                    if rest=='inc':cur.inc=1
                    elif rest.startswith('word '):cur.word=rest[5:]
                    elif rest=='last':cur.last=1
                elif c=='=':
                    for i,t in enumerate(rest.split('|')[:4]):
                        for e in split(t):cur.add(e,i)
                    if rest.count('|')>3:errs.append(f'{where} too many tiers')
                elif c=='+':
                    for e in split(rest):
                        z=zf(e[0]);cur.add(e,1 if z>=4.6 else 2 if z>=3.6 else 3)
                elif c=='%':cur.refs=getattr(cur,'refs',[])+[tuple(y.strip() for y in rest.split('|'))]
                elif c in '&$':
                    if 'master(' in rest:late.append((cur,rest));continue
                    plus=rest.startswith('+');rest=rest[1:].strip() if plus else rest
                    rows=eval(rest)
                    if c=='$':cur.rank(rows)
                    else:
                        for nm,al,p in rows:cur.add([nm]+list(al),1 if p>=5 else 2 if p>=3.9 else 3,hidden=True)
                else:errs.append(f'{where} ? {line[:60]}')
            except Exception as ex:errs.append(f'{where} {type(ex).__name__} {ex}: {line[:80]}')
        if cid=='animals':
            s=set()
            for p in ix['animals']:
                if re.search('group of|sound|home|dog name|baby animal word',p.q):continue
                for t in p.t:
                    for e in t:s.update(e)
                for _,e in p.x:s.update(e)
            s={n for n in s if n not in('lutefisk',)}|{n for n,a,_ in wnl('animal.n.01',no=['person.n.01'])}|{x for n,a,_ in wnl('animal.n.01',no=['person.n.01']) for x in a}
            NAMES['animals']=s
            for cur,rest in late:
                for nm,al,p in eval(rest[0:]):cur.add([nm],1 if p>=5 else 2 if p>=3.9 else 3,hidden=True)
    return cats,errs
TR=str.maketrans({'ø':'o','Ø':'O','ł':'l','Ł':'L','ß':'ss','æ':'ae','Æ':'Ae','œ':'oe','Œ':'Oe','đ':'d','Đ':'D','ð':'d','Ð':'D','þ':'th','Þ':'Th','ı':'i','ə':'e','⁄':'/'})
def nice(s):return s.translate(TR).replace("'",'’').replace('~','-').replace('^','').strip()
def finish(p):
    if not p.t[3] and not p.t[2] and len(p.t[1])>30:
        a=p.t[1];n=len(a);p.t[1],p.t[2],p.t[3]=a[:n//3],a[n//3:2*n//3],a[2*n//3:]
    if not p.t[3] and len(p.t[2])>40: # a long 'rare' list with nothing deeper: the back half is the deep half
        n=round(len(p.t[2])*.55);p.t[3]=p.t[2][n:];p.t[2]=p.t[2][:n]
    if p.last: # people: the surname alone counts, for the most famous person who has it
        for t in p.t:
            for e in t:
                w=re.sub(r' (jr\.?|sr\.?|iii|ii|iv)$','',e[0],flags=re.I).split(' ')
                if len(w)<2:continue
                for i in range(1,len(w)):
                    if i==len(w)-1 or w[i].lower() in('de','da','del','di','dos','van','von','der','la','le','st.','mc'):
                        s=' '.join(w[i:]);k=key(s)
                        if k and k not in p.k and len(k)>1:p.k[k]=e;e.append(s)
                        break
IX={}
def out(cats):
    IX.update(cats)
    for _,ps in cats:
        for p in ps:finish(p)
    o=[]
    for cid,ps in cats:
        L=[]
        for p in ps:
            d={'q':nice(p.q)}
            if p.inc:d['inc']=1
            if getattr(p,'refs',None):
                d['r']=[]
                for r in p.refs:
                    i=[k for k,x in enumerate(IX[r[0]]) if x.q.replace('’',"'")==r[1].replace('’',"'")]
                    if i:d['r'].append([r[0],i[0]]+list(r[2:]))
                    else:print('!! link to missing prompt',r)
            if p.word:d['w']='\x02'+p.word+'\x03'
            else:
                d['t']=['~'.join('^'.join(map(nice,e)) for e in t) for t in p.t]
                if p.x:d['x']=['~'.join('^'.join(map(nice,e)) for i,e in p.x if i==t) for t in(1,2,3)]
            L.append(d)
        o.append([cid,L])
    return o
RUDE=re.compile('sex|shit|shat|scrot|anus|anal(?!y|o|g)|peni[sl]|vagin|vulv|clit|orgas|porn|erotic|nipple|boob|tits?$|titty|fart|crap|piss|turd|damn|whore|slut|bitch|bastard|horny|genital|rectal|rectum|semen|sperm|ejac|condom|prostit|incest|molest|rapist|rape[sd]?$|masturb|testic|foreskin|pube|pubic|douch|enema|hooker|brothel|strip(per|tease)|suicid|murder|genocid|naz|lynch|racis|^ass|arse(s|d)?$|bugger|bollock|wank|screwed|knockers|thong|thot|spastic|midget|terroris|jew|islam|muslim|christian(?!m)|nude|naked|heroin|cocaine|terrorist|gestapo|slave|pedoph|bondage|hooters|laten|hell$|dildo|abort|kinky|knob|dyke|fag|homo(?!g|n|p|l)|lesb|gay|trans(ves|sex)|cum$|hump')
OKSLUR=re.compile('^(squawk|squawfish|squawroot|niggl|snigg|mishit|shitake|shittim|fagioli)')
MILD=set('bareback bastinado busty butt bunghole domination escort eunuch fingering grope hardcore hooker skeet scat scissoring shrimping snatch snowballing spunk suck sucks smut swinger topless tosser undressing playboy panty panties nude nudity poof figging pegging rimming throating tushy intercourse swastika voyeur cock cocks ass bastard bollocks boob boobs strappado autoerotic sadism sex sexual sexuality sexually sexy tit tits rape genitals nipple nipples penis vagina rectum anal anus pubes piss pissing slut'.split())
def words():
    """deepcuts-words.js: every playable word, packed. Each word = one symbol (shared letters with the word before x 4 + rarity) + the new letters."""
    ab='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&()*+,-./:;<=>?@[]^_{|}~';assert len(ab)==64
    W={w.strip().lower() for w in open(D+'enable1.txt')}
    src=open(next(x for x in(HERE+'/../src/g_mods.js',HERE+'/../g_mods.js') if os.path.exists(x))).read()
    W|=set(re.findall('[a-z]{5}',re.search(r'const VALID=.*',src).group(0)))|set(re.findall('[a-z]{5}',re.search(r'const WORDS=.*',src).group(0)))
    W={w for w in W if re.fullmatch('[a-z]{2,18}',w) and (not SLUR.search(w) or OKSLUR.search(w)) and (w not in BAD or w in MILD)}
    from wordfreq import zipf_frequency as z
    o=[];prev='';cnt=[0]*4
    for w in sorted(W):
        f=z(w,'en');t=0 if f>=4.2 else 1 if f>=3.2 else 2 if f>=1.9 else 3
        if RUDE.search(w) or w in MILD:t=3 # still counts, never shown
        cnt[t]+=1
        n=0
        while n<min(len(w),len(prev),15) and w[n]==prev[n]:n+=1
        o.append(ab[n*4+t]+w[n:]);prev=w
    js='self.DC_WORDS="'+''.join(o)+'";\n';open(HERE+'/../deepcuts-words.js','w').write(js);print('words',len(W),cnt,len(js)//1024,'KB')
if __name__=='__main__':
    cats,errs=run();data=out(cats)
    def one(p):return re.sub(r'"\\u0002(.*?)\\u0003"',lambda m:json.loads('"'+m.group(1)+'"'),json.dumps(p,ensure_ascii=False,separators=(',',':')))
    raw='[\n'+',\n'.join('["'+cid+'",[\n'+',\n'.join(map(one,ps))+'\n]]' for cid,ps in data)+'\n]'
    js='/* Deep Cuts answers. Built from the lists in deepcuts/ - see deepcuts/DEEP_CUTS.md before editing by hand. */\nself.DC_DATA='+raw+';\n'
    open(HERE+'/../deepcuts.js','w').write(js)
    import add;add.main(quiet=True)
    words()
    tot=0
    for cid,ps in cats:
        n=sum(sum(map(len,p.t))+len(p.x) for p in ps);tot+=n
        thin=[p.q for p in ps if not p.word and sum(map(len,p.t))<20]
        print(f'{cid:9}{len(ps):4} prompts {n:7} answers','  thin: '+' | '.join(thin) if thin else '')
    print('total prompts',sum(len(p) for _,p in cats),'answers',tot,'size',len(js.encode())//1024,'KB')
    for e in errs:print('!!',e)
