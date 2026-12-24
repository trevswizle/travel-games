"""Answer sources for Deep Cuts. Each returns [(name, [aliases], popularity)] sorted most to least popular."""
import json,csv,re,os,subprocess,unicodedata,functools,collections
D=os.environ.get('DCDATA','/home/claude/data')+'/'
import nltk;nltk.data.path.insert(0,D+'nltk')
from nltk.corpus import wordnet as wn
from wordfreq import zipf_frequency
def strip(s):return ''.join(c for c in unicodedata.normalize('NFD',s) if unicodedata.category(c)!='Mn')
def zf(s):return zipf_frequency(strip(s).replace('-',' '),'en')
GENUS=set()
for s in wn.synset('genus.n.02').instance_hyponyms() if 0 else []:pass
for l in wn.all_lemma_names('n'):
    if l.startswith('genus_'):GENUS.add(l[6:].lower())
BAD=set()
try:BAD=set(open(D+'badwords.txt').read().split('\n'))-{''}
except Exception:pass
def wnl(*ids,no=(),noself=True,depth=99,inst=True):
    """all kinds of X: every hyponym of the synsets, synonyms as aliases"""
    skip=set()
    for n in no:
        s=wn.synset(n);skip.add(s);skip|=set(s.closure(lambda x:x.hyponyms()))
    seen={};
    for i in ids:
        root=wn.synset(i)
        for s in [root]+list(root.closure(lambda x:x.hyponyms()+(x.instance_hyponyms() if inst else []),depth=depth)):
            if s in skip or (noself and s==root):continue
            names=[]
            for l in s.lemma_names():
                w=l.split('_')
                if len(w)==2 and w[0][0].isupper() and w[1][0].islower() and w[0].lower() in GENUS:continue # Latin species
                if l.startswith('genus_') or (len(w)==3 and w[0].lower() in GENUS and w[0][0].isupper() and w[2][0].islower() and w[1][0].islower() and w[0].lower() not in('american','african')) :continue
                names.append(l.replace('_',' '))
            if not names:continue
            names=sorted(dict.fromkeys(names),key=lambda n:-zf(n))
            if any(n.lower() in BAD for n in names):continue
            seen[names[0].lower()]=(names[0],names[1:],zf(names[0]))
    return sorted(seen.values(),key=lambda t:-t[2])
@functools.lru_cache(None)
def _cities():
    o=subprocess.run(['node','-e',"const c=require('%snpm/node_modules/all-the-cities');console.log(JSON.stringify(c.map(x=>[x.name,x.altName||'',x.country,x.adminCode,x.population,x.featureCode])))"%D],capture_output=True,text=True,check=True).stdout
    return json.loads(o)
def cities(cc,admin=None,minpop=1000,no=()):
    best={}
    for n,alt,c,a,p,f in _cities():
        if c!=cc or (admin and a!=admin) or p<minpop or f in('PPLX',) or n in no:continue
        k=strip(n).lower()
        if k not in best or best[k][2]<p:best[k]=(n,[x for x in [alt] if x and x!=n],p)
    import math
    o=[]
    for n,al,p in best.values(): # fame = size plus how often the name is written about
        for x in al:
            if zf(strip(x))>zf(strip(n))+.4:al=[n]+[y for y in al if y!=x];n=x;break
        o.append((n,al,math.log10(p+1)*(1 if cc!='US' else 2)+.7*min(zf(strip(n)),4.5)-1.3*len(re.split('[ -]',n))))
    return sorted(o,key=lambda t:-t[2])
@functools.lru_cache(None)
def countries():
    return json.load(open(D+'npm/node_modules/world-countries/countries.json')) if os.path.exists(D+'npm/node_modules/world-countries/countries.json') else json.load(open(D+'npm/node_modules/world-countries/dist/countries.json'))
@functools.lru_cache(None)
def _hot():
    H=json.load(open(D+'hot100.json'));S={}
    for wk in H:
        y=int(wk['date'][:4])
        for r in wk['data']:
            k=(r['song'],r['artist']);e=S.get(k)
            if not e:e=S[k]={'song':r['song'],'artist':r['artist'],'peak':100,'weeks':0,'pts':0,'one':0,'years':set(),'first':wk['date'],'oneyears':set()}
            e['peak']=min(e['peak'],r['this_week']);e['weeks']+=1;e['pts']+=101-r['this_week'];e['years'].add(y);e['first']=min(e['first'],wk['date'])
            if r['this_week']==1:e['one']+=1;e['oneyears'].add(y)
    return list(S.values())
def songs(artist=None,title=None,one=False,years=None,fn=None):
    """Hot 100 songs; artist is a regex on the credited artist (features count)"""
    best={}
    for e in _hot():
        if artist and not re.search(artist,e['artist'],re.I):continue
        if title and not re.search(title,e['song'],re.I):continue
        if one and not e['one']:continue
        if years and not any(years[0]<=y<=years[1] for y in (e['oneyears'] if one else e['years'])):continue
        if fn and not fn(e):continue
        n=re.sub(r'\s*\((?:From|with|feat|Featuring).*?\)','',e['song']).strip();k=re.sub('[^a-z0-9]','',strip(n).lower())
        if k not in best or best[k][2]<e['pts']:
            b=re.sub(r'\s*\([^)]*\)\s*',' ',n).strip();al=[b] if b!=n and len(b)>2 else []
            if '/' in n:al+=[x.strip() for x in n.split('/') if len(x.strip())>2]
            best[k]=(n,al,e['pts']+(best[k][2] if k in best else 0))
    return sorted(best.values(),key=lambda t:-t[2])
def artists(one=False,years=None,fn=None):
    c=collections.Counter()
    for e in _hot():
        if one and not e['one']:continue
        if years and not any(years[0]<=y<=years[1] for y in (e['oneyears'] if one else e['years'])):continue
        for a in re.split(r'\s+(?:Featuring|Feat\.?|With|x|X|&|And|Duet With|\+)\s+|,\s+| / ',e['artist']):
            c[a.strip()]+=e['pts']
        c[e['artist'].split(' Featuring ')[0].strip()]+=1
    return [(a,[],n) for a,n in c.most_common() if len(a)>1 and (not fn or fn(a))]
@functools.lru_cache(None)
def _movies():return json.load(open(D+'movies.json'))
def films(actor=None,title=None,years=None,genre=None,fn=None):
    best={}
    for m in _movies():
        if actor and actor not in m['cast']:continue
        if title and not re.search(title,m['title'],re.I):continue
        if years and not years[0]<=m['year']<=years[1]:continue
        if genre and genre not in m['genres']:continue
        if fn and not fn(m):continue
        k=re.sub('[^a-z0-9]','',strip(m['title']).lower());pop=len(m.get('extract') or '')/400+(m['year']-1900)/40+(1.5 if actor and m['cast'][:1]==[actor] else 0)
        if k not in best:
            t=m['title'];al=[]
            if ': ' in t:
                a,b=t.split(': ',1);al=[x for x in(b,a) if len(x)>4]
            best[k]=(t,al,3.0)
    return list(best.values())
def corp(path,key=None):
    j=json.load(open(D+'corpora_git/data/'+path+'.json'));
    if key:j=j[key]
    if isinstance(j,dict):j=next(v for v in j.values() if isinstance(v,list))
    o=[]
    for x in j:
        if isinstance(x,dict):x=x.get('name') or next(iter(x.values()))
        if isinstance(x,str):o.append((x,[],zf(x)))
    return sorted(o,key=lambda t:-t[2])
@functools.lru_cache(None)
def _pk():
    ty={r['id']:r['identifier'] for r in csv.DictReader(open(D+'pk_typenames.csv'))};T=collections.defaultdict(set)
    base={r['id']:r['species_id'] for r in csv.DictReader(open(D+'pk_pokemon.csv'))}
    for r in csv.DictReader(open(D+'pk_types.csv')):
        if int(r['pokemon_id'])<10000:T[r['pokemon_id']].add(ty[r['type_id']])
    N={r['pokemon_species_id']:r['name'] for r in csv.DictReader(open(D+'pk_names.csv')) if r['local_language_id']=='9'}
    S={r['id']:r for r in csv.DictReader(open(D+'pk_species.csv'))}
    return [(int(i),N[i].replace('♀','').replace('♂',''),T[i],int(S[i]['generation_id']),S[i]) for i in N if i in S]
def poke(type=None,gen=None,fn=None):
    o={}
    for i,n,t,g,s in _pk():
        if type and type not in t:continue
        if gen and g!=gen:continue
        if fn and not fn(n,t,g,s):continue
        o[n]=(n,[],10-i/200)
    return sorted(o.values(),key=lambda t:-t[2])
# ---- games ----
def bgg(n=1500,mech=None):
    import csv
    best={}
    for y in('2023-10-01','2024-10-01','2025-06-01'):
        for r in csv.DictReader(open(D+f'bgg_{y}.csv')):
            u=int(r['Users rated'] or 0);k=strip(r['Name']).lower()
            if u>best.get(k,(0,0))[1]:best[k]=(r['Name'],u)
    top=sorted(best.values(),key=lambda t:-t[1])[:n];o=[]
    for nm,u in top:
        al=[nm.split(':')[0].strip()] if ':' in nm and len(nm.split(':')[0])>3 else []
        nm=re.sub(r'\s*\((?:[^)]*)\)$','',nm)
        o.append((nm,al,4.0 if u>20000 else 3))
    return o
def nba():
    from nba_api.stats.static import players
    return sorted([(p['full_name'],[],3.95 if p['is_active'] else 3) for p in players.get_players()],key=lambda t:-t[2])
def mc(kind):
    b=D+'npm/node_modules/minecraft-data/minecraft-data/data/pc/'
    vs=[v for v in os.listdir(b) if os.path.exists(b+v+'/'+kind+'.json') and re.fullmatch(r'[\d.]+',v)]
    v=max(vs,key=lambda s:[int(x) for x in s.split('.')])
    FAME='dirt,grass block,stone,cobblestone,obsidian,diamond ore,tnt,bedrock,sand,glass,crafting table,furnace,chest,oak log,oak planks,gravel,coal ore,iron ore,gold ore,netherrack,glowstone,redstone,diamond block,emerald block,gold block,iron block,torch,ladder,lava,water,oak door,red bed,bookshelf,enchanting table,anvil,beacon,cactus,pumpkin,melon,ice,snow block,clay,bricks,end stone,soul sand,hay block,slime block,sponge,spawner,ender chest,hopper,dispenser,piston,sticky piston,jukebox,note block,white wool,lapis ore,redstone ore,emerald ore,deepslate,andesite,granite,diorite,sandstone,mossy cobblestone,stone bricks,birch log,spruce log,ancient debris,netherite block,shulker box,observer,rail,lever,cobweb,vine,cake,brewing stand,barrel,smoker,blast furnace,loom,lectern,bell,campfire,lantern,honey block,copper block,amethyst block,tuff,calcite,sculk,crying obsidian,blackstone,basalt,magma block,quartz block,prismarine,purpur block,terracotta,white concrete,sea lantern,dripstone block,moss block,podzol,mycelium,dirt path,farmland'.split(',')
    F={n:i for i,n in enumerate(FAME)};o=[]
    AL={'grass block':['grass'],'oak log':['log','wood','oak wood'],'oak planks':['planks','wood planks'],'white wool':['wool'],'red bed':['bed'],'oak door':['door'],'spawner':['mob spawner','monster spawner'],'hay block':['hay bale','hay'],'gold block':['block of gold'],'diamond block':['block of diamond'],'iron block':['block of iron'],'emerald block':['block of emerald'],'crafting table':['workbench'],'bricks':['brick','brick block'],'snow block':['snow'],'slime block':['slime'],'melon':['watermelon'],'redstone':['redstone dust','redstone wire'],'oak leaves':['leaves'],'dirt path':['path','grass path'],'white concrete':['concrete'],'glass':[],'quartz block':['quartz'],'netherite block':['netherite','block of netherite'],'copper block':['copper','block of copper'],'coal block':['block of coal'],'lapis block':['block of lapis','lapis lazuli block'],'redstone block':['block of redstone'],'stone bricks':['stone brick'],'oak stairs':['stairs'],'oak slab':['slab'],'oak fence':['fence'],'white bed':[],'white carpet':['carpet'],'shulker box':[],'skeleton skull':['skull'],'enchanting table':['enchantment table'],'command block':[],'jack o lantern':['jack-o-lantern'],'oak sign':['sign'],'oak sapling':['sapling'],'iron bars':[],'rail':['rails','minecart track'],'comparator':['redstone comparator'],'repeater':['redstone repeater'],'white stained glass':['stained glass'],'oak button':['button'],'stone pressure plate':['pressure plate'],'tube coral':['coral']}
    for r in json.load(open(b+v+'/'+kind+'.json')):
        n=r['displayName'].lower() if 'displayName' in r else r['name'].replace('_',' ')
        n2=r['name'].replace('_',' ')
        if 'air' in(n,n2) or n2.startswith('potted ') or 'wall ' in n2 and 'torch' in n2:continue
        nm=n2 if n2 in F else n
        i=F.get(nm,F.get(n2,400+len(o)));al=[x for x in {n,n2}-{nm}]+AL.get(nm,[])
        o.append((nm,al,-i))
    for x in ('redstone','shulker box'):
        if x not in [q[0] for q in o]:o.append((x,AL.get(x,[]),-F[x]))
    return sorted(o,key=lambda t:-t[2])
LOL="jinx,vi,teemo,yasuo,ahri,garen,lux,ashe,ekko,caitlyn,jayce,viktor,ambessa,warwick,singed,heimerdinger,yone,master yi,miss fortune,annie,darius,lee sin,zed,akali,blitzcrank,thresh,morgana,kayle,ezreal,draven,katarina,amumu,nasus,renekton,riven,irelia,fiora,vayne,jhin,leona,diana,lucian,senna,soraka,sona,nami,janna,lulu,poppy,tristana,rammus,malphite,alistar,braum,volibear,ornn,sett,aphelios,pyke,yuumi,neeko,zoe,evelynn,kai'sa,kha'zix,rengar,shaco,fiddlesticks,twitch,twisted fate,graves,gangplank,tryndamere,sion,swain,syndra,orianna,veigar,vel'koz,xerath,ziggs,zyra,brand,karthus,cassiopeia,anivia,lissandra,sejuani,nidalee,karma,taliyah,talon,qiyana,rek'sai,kindred,kayn,kled,camille,illaoi,gnar,fizz,hecarim,jarvan iv/jarvan,jax,kassadin,kennen,kog'maw,leblanc,malzahar,maokai,mordekaiser,nautilus,nocturne,nunu/nunu & willump,olaf,pantheon,quinn,rakan,xayah,rumble,ryze,shen,shyvana,sivir,skarner,sylas,seraphine,samira,lillia,rell,gwen,viego,akshan,vex,zeri,renata glasc/renata,bel'veth,nilah,k'sante,milio,naafiri,briar,hwei,smolder,aurora,mel,yunara,zaahen,tahm kench,taric,trundle,udyr,urgot,varus,vladimir,wukong,xin zhao,yorick,zac,zilean,azir,bard,aatrox,aurelion sol,cho'gath,corki,dr. mundo/mundo,elise,galio,gragas,ivern,kalista"
def lol():return [(x.split('/')[0],x.split('/')[1:],-i) for i,x in enumerate(LOL.split(','))]
# ---- athletes ----
def mlb():
    import csv
    L=D+'sp/lah/data/';G={};S={}
    for r in csv.DictReader(open(L+'Appearances.csv',encoding='utf-8-sig')):G[r['playerID']]=G.get(r['playerID'],0)+int(r['G_all'] or 0)
    for r in csv.DictReader(open(L+'AllstarFull.csv',encoding='utf-8-sig')):S[r['playerID']]=S.get(r['playerID'],0)+1
    H={r['playerID'] for r in csv.DictReader(open(L+'HallOfFame.csv',encoding='utf-8-sig')) if r['inducted']=='Y'}
    o=[]
    for r in csv.DictReader(open(L+'People.csv',encoding='utf-8-sig',errors='replace')):
        p=r['playerID'];g=G.get(p,0);s=S.get(p,0);y=int((r['finalGame'] or '1900')[:4])
        if p in H or s or g>=700 or (y>=1990 and g>=200) or y>=2023:
            o.append((f"{r['nameFirst']} {r['nameLast']}".strip(),[],4 if p in H or s>=5 else 3))
    return o
def nfl():
    import csv
    o=[]
    for r in csv.DictReader(open(D+'sp/nfl_players.csv')):
        n=lambda k:int(float(r[k])) if r[k] not in('','NA') else 0
        a,b=n('rookie_season'),n('last_season');yrs=max(n('years_of_experience'),b-a);rd=n('draft_round')
        if yrs>=6 or (b>=2025 and (yrs>=2 or 0<rd<4)) or rd==1:o.append((r['display_name'],[],4 if (b>=2025 and rd==1) else 3))
    return o
def footy():
    import csv
    o=[];PAR={'de','da','dos','van','der','di','del','den','von','la','le','el','ten','ter','bin','al'}
    for r in csv.DictReader(open(D+'sp/ea/data/players.csv')):
        if int(r['overall'])<76:continue
        s=re.sub(r'^(?:[^\W\d_]\. ?)+','',r['short_name']);f=r['long_name'].split(' ')[0]
        full=r['short_name'] if s==r['short_name'] and '.' not in s else f'{f} {s}'
        o.append((full,[s] if s!=full and int(r['overall'])>=83 else [],4 if int(r['overall'])>=86 else 3))
    for r in csv.DictReader(open(D+'sp/wc/data/csv/squads_and_players.csv')):
        n=r.get('player_name') or r.get('name') or ''
        if n:o.append((n,[],3))
    return o
def olymp():
    import csv
    M={}
    for r in csv.DictReader(open(D+'sp/olympic.csv')):
        if r['Medal']=='NA':continue
        k=(r['Name'],r['NOC']);M.setdefault(k,[0,0]);M[k][0]+=r['Medal']=='Gold';M[k][1]+=1
    o=[]
    for (n,c),(g,m) in M.items():
        if not(m>=4 or (c=='USA' and g>=1 and m>=2)):continue
        mar=re.findall(r'\(([^)]*)\)',n);nick=re.findall(r'"([^"]*)"',n)
        w=re.sub(r'\s*(\([^)]*\)|"[^"]*"|, .*$)','',n).split()
        if len(w)<2:continue
        al=[f'{w[0]} {x.strip(" -,").split(" ")[-1]}' for x in mar if x.strip(' -,')]+[f'{x.split(",")[0].strip()} {w[-1]}' for x in nick]
        o.append((f'{w[0]} {w[-1]}',al,3))
    return o
def ling():
    o=[]
    for l in open(D+'linguist.yml'):
        m=re.match(r'^"?([^\s"#-][^":]*)"?:\s*$',l)
        if m:o.append((m.group(1),[],3))
    return o
def myth():
    B=D+'corpora_git/data/mythology/';o=[]
    def walk(v):
        if isinstance(v,str):o.append(v)
        elif isinstance(v,list):[walk(x) for x in v]
        elif isinstance(v,dict):[walk(x) for x in v.values()]
    for f in('greek_gods','roman_deities','greek_titans','greek_monsters','monsters','norse_gods'):
        j=json.load(open(B+f+'.json'));walk([v for k,v in j.items() if k not in('description','sources','source')])
    o+=list(json.load(open(B+'egyptian_gods.json'))['egyptian_gods'])
    return [(x,[],3) for x in o]+wnl('mythical_being.n.01')
def cast(g):
    """actors billed in 9+ films since 1970, split by first name (names used by both go in both)"""
    c=collections.Counter();N={k:{x.strip().lower() for x in open(D+'names_x/names/'+f)} for k,f in(('m','male.txt'),('f','female.txt'))}
    for m in _movies():
        if m['year']>=1970:
            for a in m['cast'][:6]:c[a]+=1
    o='f' if g=='m' else 'm'
    ok=lambda a:(lambda w:w in N[g] or w not in N[o])(strip(a).lower().split(' ')[0])
    return [(a,[],3.9 if n>=30 else 3) for a,n in c.most_common() if n>=9 and ' ' in a and ok(a)]
# ---- Barbie films (anacartola/Barbieverse, CC) ----
def barbieverse(kind=None):
    ANI=re.compile('horse|cat|dog|pupp|pig|bird|dragon|rabbit|bunny|wolf|fox|bear|peacock|parrot|panda|elephant|monkey|unicorn|pegasus|dolphin|seahorse|puff|owl|mouse|rat|swan|hedgehog|squirrel|animal|otter|sea ?lion|fish|bat|butterfl|frog|skunk|caterpillar|turtle|pony|reindeer|poodle',re.I)
    o={}
    for r in csv.DictReader(open(D+'pony/Barbieverse/Barbieverse Characters.csv',encoding='utf-8-sig',errors='replace')):
        n=(r.get('Character Name') or '').strip();race=r.get('Race') or '';g=r.get('Gender') or ''
        if not n or '#' in n or re.search(r'\b(guard|girl|boy|man|woman|pixie|sentry|villager|outtake|narrator|troll wife|passing|other)\b.*\d|^(guard|sentry|narrator|horse|king|queen|butler|maid)$',n,re.I):continue
        if kind=='lead' and (r.get('Barbie Cast') or '').strip()!='Barbie':continue
        if kind=='animal' and (not ANI.search(race) or race=='Human'):continue
        if kind=='male' and g!='Male':continue
        if kind=='fairy' and not re.search('fairy|fairies|pixie|mermaid|merman|merfairy|sprite|puffball',race,re.I):continue
        if kind=='royal' and not re.search(r'\b(Princess|Prince|Queen|King|Duchess|Duke|Lady|Lord)\b',n):continue
        parts=[x.strip() for x in n.split('/') if x.strip()];al=[]
        for x in parts:
            b=re.sub(r'^(Princess|Prince|King|Queen|Lord|Lady|Duchess|Dame|Madame|Aunt|Captain|Young|Royal|Fairy|Mr\.|Mrs\.|Dr\.|Miss) ','',x)
            if b!=x and len(b)>2:al.append(b)
        o.setdefault(parts[0].lower(),(parts[0],parts[1:]+al,3))
    return list(o.values())
def careers():
    """every career line in barbie.txt's four job prompts, so 'a job Barbie has had' takes them all"""
    o=[];on=False
    for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'barbie.txt')):
        if l.startswith('?'):on=bool(re.search(r'does for work|entertainment job|everyday job|athlete she has been',l))
        elif on and l.startswith('='):
            for x in re.split(r'[|,]',l[1:]):
                p=[y.strip() for y in x.split('/') if y.strip()]
                if p:o.append((p[0],p[1:],3))
    return o
def ponies(kind=None):
    N=[l.strip() for l in open(D+'pony/pony_names/pony_names.txt') if l.strip()]
    return [(n,[re.sub(r'^(Mr|Mrs|Ms|Dr) ',r'\1. ',n)] if re.match(r'(Mr|Mrs|Ms|Dr) ',n) else [],3) for n in N]
FIMSONGS="friendship is magic theme/my little pony theme song/theme song,laughter song/giggle at the ghostly/giggle at the ghosties,the ticket song,junebug song,hop skip and jump song,cupcake song/cupcakes,evil enchantress/evil enchantress song,winter wrap up,cutie mark crusaders song/cutie mark crusaders go/cutie mark crusader theme song,art of the dress,hush now lullaby/hush now quiet now,you got to share you got to care/you gotta share you gotta care,at the gala,i'm at the grand galloping gala/pony pokey,so many wonders,may the best pet win/find a pet song/find a pet,becoming popular/the pony everypony should know/becoming popular (the pony everypony should know),the heart carol,happy monthiversary,piggy dance,the flim flam brothers/the super speedy cider squeezy 6000/flim flam song,the perfect stallion,smile song/smile smile smile/smile,cranky doodle donkey song/cranky doodle donkey,welcome song,b.b.b.f.f./bbbff/big brother best friend forever,this day aria,love is in bloom,the failure song,the ballad of the crystal empire,the success song,babs seed,raise this barn,morning in ponyville,what my cutie mark is telling me,i've got to find a way,a true true friend,celestia's ballad,behold princess twilight sparkle,life in equestria,hearts strong as horses,bats/stop the bats,generosity,apples to the core,glass of water,pinkie the party planner,the super duper party pony,pinkie's lament,the goof off,cheese confesses,make a wish,music in the treetops,find the music in you,flim flam miracle curative tonic,the rappin' hist'ry of the wonderbolts/rappin history of the wonderbolts,you'll play your part,let the rainbow remind you,in our town,make this castle a home,i'll fly,rules of rarity,sisterhood,we'll make our mark,the vote,the pony i want to be,light of your cutie mark,equestria the land i love,the spectacle,the magic inside,friends are always there for you,out on the town,it's gonna work,hearth's warming eve is here once again,say goodbye to the holiday,the seeds of the past,pinkie's present,luna's future,on your marks,a changeling can change,derby racers,dude ranch song,best friends until the end of time,battle for sugar belle,you're in my head like a catchy song,flawless,blank flanks forever,school of friendship,friendship always wins,your heart is in two places,friendship u,we're friendship bound,a kirin tale,just can't be a dragon here,the place where we belong,better way to be bad,lotta little things,the last laugh,being big is all it takes,the magic of friendship grows,one more day,the true gift of gifting"
NEWSONGS="rainbow roadtrip,the end of the rainbow,living in color,we shine brighter together,wild heart beats,mad twience,monday blues,shake things up,get the show on the road,coinky-dink world,good vibes,rise up,room to grow,five to nine,so much more to me,the other side,we've come so far,invisible,photo booth,all good,i'm on a yacht,run to break free,find the magic,let it rain,cheer you on,true original,work work work,the bunny hip hop,the pony hip hop,all for the love of trash,the sneeze song,rule 4 that,my bananas,party party party,monster party,street heart,sweetest time of the year,every new day,ain't gonna wait,don't lose your groove,opaline,fresh,up,a little bit of you,let's make our mark together,everything is gonna be okay,all you need is your beat,pony love,portrait day,where'd it go,a special tune,with each other,show me your pony moves,it all takes time,mane family,villain,magic in us,i just can't wait for wishentine's day,to grandmare's house we go,joyous wishentine,iconic,hooves together,starshine time,with a little creativity,bestie life,your number one,is this a dream,besties 4eva,i choose you,lost,bestie kinda night,find my way right back,feel the magic,let your magic run wild,starlight,neighbor,rainbooms battle,rainbow,time to be awesome"
def ponysongs(kind=None):
    s=NEWSONGS if kind=='new' else FIMSONGS
    return [(x.split('/')[0],x.split('/')[1:],3) for x in s.split(',')]
def compounds():return [(x['compoundWord'],[],3.95 if zf(x['compoundWord'])>=3 else 3) for x in json.load(open(D+'corpora_git/data/words/compounds.json'))['compounds']]

# ---- Zelda and the wizarding world: names from public fan datasets, all under DCDATA/fan ----
FAN=D+'fan/'
def _fj(p):return json.load(open(FAN+p)) if os.path.exists(FAN+p) else []
def _fan(names):
    o=[];seen=set()
    for n in names:
        n=re.sub(r'\s*[(\[].*?[)\]]','',strip(str(n))).replace('/',' ').strip(' .?')
        if n.count(' ')>6 or not re.search('[A-Za-z]{2}',n) or n.lower() in seen:continue
        seen.add(n.lower());o.append((n,[],zf(n)))
    return o
_TTL=r'^(King|Queen|Prince|Princess|Captain|Master|Chief|Lord|Lady|Sir|Madame|Madam|Mayor|Professor|Great Fairy|Mr|Mrs|Miss|Old Man|Dr) '
def _solo(rows):
    """let one name stand for the whole thing ("Flitwick", "Dorephan"), but only when nobody else on the list shares it"""
    c=collections.Counter(w.lower() for n,_,_ in rows for w in set(re.sub(_TTL,'',n).split(' ')))
    out=[]
    for n,al,p in rows:
        w=re.sub(_TTL,'',n).split(' ');e=[x for x in({w[0],w[-1]} if len(w) in(2,3) else {w[0]}) if len(x)>3 and c[x.lower()]==1 and x!=n and x[0].isupper() and zf(x)<4.6]
        out.append((n,al+sorted(e),p))
    return out
_ZG={}
def _zg():
    if not _ZG:_ZG.update({x['id']:x['name'] for x in _fj('zelda-api/public/data/games.json')})
    return _ZG
def zel(kind,race='',game='',rx='',no=''):
    """Zelda API lists: characters, places, items, monsters, dungeons, bosses, staff"""
    G=_zg();o=[]
    for x in _fj(f'zelda-api/public/data/{kind}.json'):
        a=' | '.join(G.get(str(y).split('/')[-1],'') for y in(x.get('appearances') or x.get('games') or []))
        if race and not re.search(race,str(x.get('race'))) or game and not re.search(game,a):continue
        if rx and not re.search(rx,x['name']) or no and re.search(no,x['name']):continue
        o.append(x['name'])
    return _solo(_fan(o)) if kind in('characters','staff') else _fan(o)
def _pins(x,o):
    if isinstance(x,dict):
        if 'name' in x and 'coords' in x:o.append(x['name'])
        for v in x.values():_pins(v,o)
    elif isinstance(x,list):
        for v in x:_pins(v,o)
def zpin(game,file,layer='',rx='',no=''):
    """Zelda Dungeon interactive maps"""
    o=[]
    for l in _fj(f'maps/public/{game}/markers/{file}.json'):
        if not layer or re.search(layer,l.get('name','')):_pins(l,o)
    return _fan([n for n in o if(not rx or re.search(rx,n)) and not(no and re.search(no,n))])
def ztk(rx,no=''):
    """Tears of the Kingdom names, plus the picture names of the Hyrule Compendium"""
    p=FAN+'totkmap/app/data/i18n/names_en.js';o=re.findall(r'": "([^"]+)"',open(p).read()) if os.path.exists(p) else []
    for v in('TOTK','BOTW'):
        q=FAN+'Hyrule-Compendium-API/images/'+v
        if os.path.isdir(q):o+=[f[:-4].replace('_',' ').replace('+','') for f in sorted(os.listdir(q))]
    return _fan([n for n in o if re.search(rx,n,re.I) and not(no and re.search(no,n,re.I))])
def _hpn(n):
    n=re.sub(r"^User:.*",'',n);n=re.sub(r' (I{1,3}|IV)$','',n);return n if not re.search(r"'s (father|mother|son|daughter|brother|sister|killer|wife|husband|alleged|grand|friend|aunt|uncle|parents|nephew)",n) else ''
def hpc(house='',group='',species='',staff=False):
    """wizarding world characters"""
    o=[]
    for x in _fj('the-harry-potter-database/resources/characters.json'):
        if staff or house and not re.match(house,str(x['house'])) or group and not re.search(group,str(x['associated_groups'])) or species and not re.search(species,str(x['species'])):continue
        o.append(_hpn(x['name']))
    if not group and not species:
        for x in _fj('hp-api/data/characters.json')+_fj('potterhead-api/db/characters.json'):
            if staff and not x.get('hogwartsStaff') or house and not re.match(house,str(x.get('house'))):continue
            o.append(_hpn(x['name']))
    return _solo(_fan([n for n in o if n]))
def hps(kind=''):
    o=[]
    for x in _fj('the-harry-potter-database/resources/spells.json'):
        if kind and not re.search(kind,str(x.get('spell_type'))+' '+x['name']+' '+str(x['other_name']),re.I):continue
        o+=[x['name']]+([x['other_name']] if x['other_name'] else [])
    return _fan(o)
def hpo():return _fan([x['name'] for x in _fj('the-harry-potter-database/resources/potions.json')])
def hpa():return _fan([y for x in _fj('hp-api/data/characters.json') for y in([x.get('actor')] if x.get('actor') else [])+(x.get('alternate_actors') or [])])
def hpp():
    """every place on the fan wiki list of wizarding places, when it's there"""
    p=FAN+'wiki_places.txt';return _fan([l.strip() for l in open(p)]) if os.path.exists(p) else []
