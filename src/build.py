#!/usr/bin/env python3
"""Build index.html and sw.js from the source parts. Run deepcuts/build_data.py first if the answer lists changed."""
import re,subprocess,hashlib,json,os
d=os.path.dirname(os.path.abspath(__file__))+'/';out_dir=d if os.path.exists(d+'deepcuts.js') else os.path.dirname(d[:-1])+'/'
rd=lambda f:open(d+f).read()
out=''.join(rd(f) for f in['a_head.html','b_core.js','g_helpers.js','c_home.js','g_mods.js','d_arcade.js','k_snake.js','i_drop.js','e_dom.js','h_cards.js','j_deep.js','m_table.js','g_feel.js','n_heist.js','o_boom.js','q_hex.js','r_cards.js','r_acts.js','r_adult.js','r_acts2.js','r_street.js','r_more.js','r_look.js','r_body.js','r_home.js','r_city.js','r_life.js','r_attr.js','r_try.js','r_ties.js','s_icons.js','s_data.js','s_core.js','s_old.js','s_events.js','s_do.js','s_jobs.js','s_bars.js','s_play.js','s_easy.js','s_game.js','s_ui.js','t_chess.js','t_art.js','t_play.js','u_pocket.js','u_pocket_lives.js','u_pocket_art.js','u_pocket_folk.js','u_pocket_game.js','u_pocket_play.js','u_pocket_ui.js','u_market.js','f_tail.js']).replace('/*TABLE_CSS*/',rd('table.css')+rd('city.css')+rd('sim.css')+rd('chess.css')+rd('pocket.css'))
v=hashlib.sha1(open(out_dir+'deepcuts.js','rb').read()+open(out_dir+'deepcuts-words.js','rb').read()).hexdigest()[:8]
cnt={};tot=0;c=None
for l in open(out_dir+'deepcuts.js'):
    m=re.match(r'\["(\w+)",\[$',l)
    if m:c=m.group(1);cnt[c]=0
    elif l.startswith('{"q"'):cnt[c]+=1;tot+=l.count('~')+4
tot+=len(re.findall('[^a-z"=;]',open(out_dir+'deepcuts-words.js').read()))
out=out.replace('__DC_COUNTS__',json.dumps(cnt,separators=(',',':')).replace('"','')).replace('__DC_TOTAL__',str(tot//1000*1000)).replace('__DC_VER__',v)
open(out_dir+'index.html','w').write(out);open(out_dir+'sw.js','w').write(rd('sw.src.js').replace('__DC_VER__',v))
js=re.findall(r'<script>(.*?)</script>',out,re.S)[-1];open('/tmp/t.js','w').write(js)
r=subprocess.run(['node','--check','/tmp/t.js'],capture_output=True,text=True);print('SYNTAX_OK' if r.returncode==0 else r.stderr[:800],v,cnt,tot)
