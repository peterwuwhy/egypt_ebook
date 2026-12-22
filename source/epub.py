import json,re,zipfile,html,datetime
D=json.load(open('data.json'));T=D['trip'];S={s['id']:s for s in D['sites']};e=html.escape
V={'--bg':'#ffffff','--card':'#ffffff','--ink':'#14263b','--mut':'#51647a','--stone':'#d3dcdb','--fai':'#0b7480','--soft':'#e9f0f0','--och':'#e8ad33','--red':'#a0341f','--line':'#c9d3d6'}
sv=lambda c:re.sub(r'var\((--\w+)\)',lambda m:V[m[1]],c)
src=open('src/style.css').read()
dg="".join(re.findall(r"\.dg [^{}]+\{[^}]*\}",src))
mc=open('maps/map.css').read();MV=dict(re.findall(r'(--\w+):(#\w+)',mc));mc=re.sub(r'--\w+:#\w+;','',re.sub(r'var\((--\w+)\)',lambda m:MV[m[1]],mc)).replace('background:#ece0c4','background:#ece0c4')
V.update({'--soft':'#ece0c4','--card':'#faf3e0','--ink':'#33230f','--mut':'#7d5c36','--stone':'#d6bd8c','--fai':'#b8321c'})
rt=''.join(re.findall(r'^\.(?:route|city)[ .{][^{}\n]*\{[^}]*\}|(?<=\})\.(?:route|city)[ .{][^{}\n]*\{[^}]*\}',src,re.M))
CSS='body{line-height:1.75}h1{font-size:1.6em;line-height:1.3;margin-bottom:.2em}h2{font-size:1.25em;margin-top:1.6em}h3{margin-bottom:.2em}.w{color:#0b7480;font-weight:bold}.lead{font-size:1.1em;border-left:4px solid #e8ad33;padding-left:.8em}.box{border:1px solid #c9d3d6;padding:.5em 1em;margin:1em 0}.en,.src{color:#667788;font-size:.88em}td{border-top:1px solid #c9d3d6;padding:.4em .6em .4em 0;vertical-align:top}svg{width:100%;height:auto}figure{margin:.8em 0}img{max-width:100%;height:auto}figcaption{font-size:.85em;color:#667788}'+sv(dg)+sv(re.sub(r'--\w+:#\w+;','',rt))+mc
IM=D['images'];MORE=D['more'];used=set()
def pic(k):
    i=IM.get(k)
    if not i:return ''
    used.add(i['f']);return f'<figure><img src="img/{i["f"]}" alt="{html.escape(i["cap"] or "照片")}"/>'+(f'<figcaption>{html.escape(i["cap"])}</figcaption>' if i['cap'] else '')+'</figure>'
ul=lambda a:'<ul>'+''.join(f'<li>{e(x)}</li>' for x in a)+'</ul>'
svg=lambda s:re.sub(r' (tabindex|data-\w+)="[^"]*"','',s).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"').replace(' role="button"',' role="img"')
pages=[]
def pg(i,t,b):pages.append((i,t,b))
wd=lambda d:'一二三四五六日'[datetime.date.fromisoformat(d).weekday()]
pg('cover',D['book']['title'],'<h1>埃及旅遊書</h1><p class="lead">2026/12/23 到 2027/1/6，15 天。</p><p>這是離線備份版，內容和主畫面網頁版相同。長按文字可以畫線和加筆記，目錄可以直接跳到每一天或每個景點。</p>'+f'<figure>{svg(D["routeMap"])}<figcaption>實線是車程，虛線是飛機，藍綠粗線是尼羅河。</figcaption></figure>')
for d in T['days']:
    m=d['date'][5:].replace('-','/').lstrip('0');b=pic(D['book']['dayArt'][d['d']])+f'<h1>第 {d["d"]} 天　{e(d["title"])}</h1><p class="en">{m}（{wd(d["date"])}）</p><p class="lead">{e(d["note"])}</p>'
    if d['sites']:b+='<h2>今天的景點</h2><ul>'+''.join(f'<li><a href="s-{i}.xhtml">{e(S[i]["name"])}</a>：{e(S[i]["line"])}</li>' for i in d['sites'])+'</ul>'
    if d['acts']:b+='<h2>體驗與安全</h2>'+ul(d['acts'])
    b+='<h2>交通</h2>'+ul(d['move'])+f'<h2>餐食與住宿</h2><ul><li>早餐：{e(d["meals"][0])}</li><li>午餐：{e(d["meals"][1])}</li><li>晚餐：{e(d["meals"][2])}</li><li>住宿：{e(d["hotel"])}</li></ul>'
    pg(f'd-{d["d"]:02}',f'第 {d["d"]} 天　{d["title"]}',b)
for s in D['sites']:
    b=f'<h1>{e(s["name"])}</h1><p class="en">{e(s["en"])}，{e(s["city"])}，<a href="d-{s["days"][0]:02}.xhtml">第 {s["days"][0]} 天</a></p><p class="lead">{e(s["line"])}</p>{pic("a:"+s["id"])}{pic(s["id"]+":h")}<table>{"".join(f"<tr><td>{e(a)}</td><td>{e(v)}</td></tr>" for a,v in MORE[s["id"]]["facts"])}</table><h2>30 秒看懂</h2>{ul([a+"："+v for a,v in zip(["這是什麼","為什麼重要","只看一樣"],D["tour"][s["id"]]["quick"])])}<h2>到現場看什麼</h2>'
    mp=D['maps'].get(s['id']);num=set(mp['pins'] if mp else [])|({1,2,3,4} if s.get('plan') else set())
    if mp:b+=f'<figure>{svg(mp["svg"])}<figcaption>{e(mp["note"])}地圖資料 © OpenStreetMap contributors。</figcaption></figure>'
    if s.get('plan'):b+=f'<figure class="dg">{svg(D["diagrams"][s["plan"]])}<figcaption>古夫金字塔內部剖面，依公尺換算比例。</figcaption></figure>'
    for n_,x in enumerate(s['see']):
        k_=s['id']+':'+str(n_);b+=f'<h3>{str(n_+1)+". " if n_+1 in num else ""}{e(x[0])}</h3><p><span class="w">{e(x[1])}</span><br/>{e(x[2])}</p>'+pic(k_)+pic(k_+'b')
    b+='<h2>隱藏看點</h2>'
    for n_,(t_,w_,x_,r_) in enumerate(D['tour'][s['id']]['hidden']):b+=f'<h3>{e(t_)}</h3>{pic("h:"+s["id"]+":"+str(n_))}<p><span class="w">{e(w_)}</span><br/>{e(x_)}</p><p class="src">來源：'+'、'.join(f'<a href="{e(D["sources"][k][1])}">{e(D["sources"][k][0])}</a>' for k in r_)+'</p>'
    b+='<h2>歷史故事</h2>'+''.join(f'<p>{e(p)}</p>' for p in s['story'])+'<h2>再多知道一點</h2>'+''.join(f'<h3>{e(a)}</h3><p>{e(v)}</p>' for a,v in MORE[s['id']]['more'])
    b+=pic('a:'+s['id']+'2')+pic('a:'+s['id']+'3')
    if s.get('myth'):b+=f'<div class="box"><h3>傳說與爭議</h3><p>{e(s["myth"])}</p></div>'
    if s.get('fix'):b+=f'<div class="box"><h3>和行程資料不同的地方</h3><p>{e(s["fix"])}</p></div>'
    b+='<h2>現場提醒</h2>'+ul(s['tips'])
    b+='<p class="src">'+('查證過的來源（'+D['buildDate']+'）：<br/>'+'<br/>'.join(f'<a href="{e(D["sources"][k][1])}">{e(D["sources"][k][0])}</a>' for k in s['src'])+'<br/>其餘內容依埃及學常見說法整理，未逐條查證。' if s['src'] else '這一頁依常見說法整理，沒有逐條查證來源。')+'</p>'
    pg('s-'+s['id'],s['name'],b)
pg('gods','認神',pic('m:gods')+'<h1>認神</h1>'+''.join(f'<h2>{g[1]} {g[2]}</h2>{pic("g:"+g[0])}<p><span class="w">{e(g[3])}</span><br/>{e(g[4])}<br/><a href="s-{g[5]}.xhtml">在{e(S[g[5]]["name"])}找找看</a></p>{pic("g:"+g[0]+"2")}' for g in T['gods']))
pg('kings','重要法老',pic('m:kings')+'<h1>重要法老</h1><p>年代都是西元前，各家推算可能差上數十年。</p>'+''.join(f'<h2>{e(k[1])}</h2>{pic("k:"+str(i))}<p>{e(k[0])}<br/>{e(k[2])}。<a href="s-{k[3]}.xhtml">{e(S[k[3]]["name"])}</a></p>' for i,k in enumerate(T['kings'])))
pg('walls','看懂牆面',pic('m:walls')+'<h1>看懂牆面</h1>'+''.join(f'<h2>{e(a)}</h2>{pic("q:"+str(i))}<p>{e(b)}</p>' for i,(a,b) in enumerate(T['quick']))+'<h2>國王舉棒打敵人</h2>'+pic('q:5')+'<p>表示國王維持秩序，不一定真的發生過那場戰爭。這張是艾德芙的塔門。</p>')
for c in D['chapters']:pg('c-'+c[0],c[1],f'<h1>{e(c[1])}</h1><p class="lead">{e(c[2])}</p>'+''.join(f'<h2>{e(a)}</h2><p>{e(b)}</p>' for a,b in c[3])+'<p class="src">這一章依常見說法整理，沒有逐條查證來源。</p>')
TB=D['table'];sr=lambda a:'<p class="src">來源：'+'、'.join(f'<a href="{e(D["sources"][k][1])}">{e(D["sources"][k][0])}</a>' for k in a)+'</p>'
ar=lambda t:f'<span lang="ar" dir="rtl">{e(t)}</span>'
q=TB['eat'];pg('t-eat','食物圖鑑','<h1>食物圖鑑</h1><h2>吃之前</h2>'+ul(q['warn'])+sr(q['warnSrc'])+f'<h2>{e(q["askT"])}</h2><p>{e(q["askNote"])}</p><ul>'+''.join(f'<li>{e(z)}：{ar(q["ask"]+" "+a)}</li>' for z,a in q['askList'])+'</ul>'+''.join(f'<h2>{e(h)}</h2>'+''.join(f'<h3>{e(f[1])}　{e(f[2])}　{ar(f[3])}</h3>{pic("f:"+f[0])}<p>{e(f[4])}'+(f'<br/><span class="w">常有：{e(f[5])}</span>' if f[5] else '')+'</p>' for f in a) for h,a in q['groups'])+sr(q['src']))
q=TB['ancient'];pg('t-ancient',q['title'],f'<h1>{e(q["title"])}</h1><p>{e(q["note"])}</p>'+''.join(f'<h2>{e(n)}</h2>{pic(i)}<p>{e(a)}</p><p><span class="w">今天</span><br/>{e(b)}</p><p><span class="w">這趟在哪裡看</span><br/>{e(c)}</p>{sr(r)}' for n,i,a,b,c,r in q['items']))
q=TB['cup'];pg('t-cup','茶與咖啡',f'<h1>茶與咖啡</h1><h2>{e(q["howT"])}</h2><ul>'+''.join(f'<li>{e(z)}：{e(x)}　{ar(a)}</li>' for z,x,a in q['sweet'])+f'</ul><p>{e(q["how"])}{e(q["fact"])}</p>'+''.join(f'<h2>{e(n)}　{e(x)}　{ar(a)}</h2>{pic("c:"+k)}<p>{e(t)}</p>' for k,n,x,a,t in q['drinks'] if t)+sr(q['src']))
q=TB['papyrus'];pg('t-papyrus',q['title'],f'<h1>{e(q["title"])}</h1><p>{e(q["intro"])}</p>{pic("y:light")}{pic("y:cut")}<ol>'+''.join(f'<li><b>{e(a)}</b><br/>{e(b)}</li>' for a,b in q['q'])+f'</ol><p>四項大致都是：{e(q["ok"][0])}。第一項不是：{e(q["no"][0])}。其他情況：{e(q["mid"][0])}。</p><p>{e(q["note"])}</p>'+sr(q['src']))
o=T['office']
pg('tools','航班與實用資訊','<h1>航班與實用資訊</h1><h2>航班</h2><table>'+''.join('<tr>'+''.join(f'<td>{e(x)}</td>' for x in f)+'</tr>' for f in T['flights'])+f'</table><h2>緊急聯絡</h2><p>{e(o["name"])}<br/>電話 <a href="tel:{o["tel"]}">{o["telT"]}</a><br/>急難 <a href="tel:{o["sos"]}">{o["sosT"]}</a>（急難重大事件才撥）<br/>{e(o["addr"])}</p>'+''.join(f'<h2>{e(h)}</h2>{ul(a)}' for h,a in T['info'])+'<h2>打包清單</h2>'+''.join(f'<h3>{e(h)}</h3>{ul(a)}' for h,a in T['packing']))
u={i['f']:i for i in IM.values() if i['f'] in used}
pg('credits','圖片來源','<h1>圖片來源</h1><p>景點地圖依 OpenStreetMap contributors 的資料繪製，採 ODbL 授權；路線圖的海岸與河道來自 Natural Earth。照片與古畫來自 Wikimedia Commons 的自由授權作品，已裁切、縮小並重新壓縮。採 CC BY-SA 授權者，縮小後的版本依相同授權提供。</p>'+ul([]).replace('</ul>','').replace('<ul>','<ul class="src">')+''.join(f'<li>{e(i["by"])}，'+(f'<a href="{e(i["lurl"])}">{e(i["lic"])}</a>' if i['lurl'] else e(i['lic']))+f'，<a href="{e(i["page"])}">原始檔</a></li>' for i in u.values())+'</ul>')
X=lambda t,b:f'<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="zh-Hant-TW" xml:lang="zh-Hant-TW"><head><title>{e(t)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body>{b}</body></html>'
li=lambda P:'<ol>'+''.join(f'<li><a href="{i}.xhtml">{e(t)}</a></li>' for i,t,_ in P)+'</ol>'
A=[p for p in pages if p[0][:2]=='d-'];Bz=[p for p in pages if p[0][:2]=='s-']
nav=f'<nav epub:type="toc"><h1>目錄</h1><ol><li><a href="cover.xhtml">開始</a></li><li><a href="d-01.xhtml">每日行程</a>{li(A)}</li><li><a href="s-old-cairo.xhtml">31 個景點</a>{li(Bz)}</li><li><a href="gods.xhtml">圖鑑</a>{li([p for p in pages if p[0] in("gods","kings","walls") or p[0][:2]=="c-"])}</li><li><a href="t-eat.xhtml">吃喝與市集</a>{li([p for p in pages if p[0][:2]=="t-"])}</li><li><a href="tools.xhtml">航班與實用資訊</a></li><li><a href="credits.xhtml">圖片來源</a></li></ol></nav>'
now=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
man=''.join(f'<item id="i{f[:-4]}" href="img/{f}" media-type="image/jpeg"/>' for f in sorted(used))+''.join(f'<item id="{i}" href="{i}.xhtml" media-type="application/xhtml+xml"{" properties=%ssvg%s"%(chr(34),chr(34)) if "<svg" in b else ""}/>' for i,_,b in pages)
opf=f'<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id" xml:lang="zh-Hant-TW"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:uuid:6f1d1c1e-15da-4e27-9c1f-202612230015</dc:identifier><dc:title>{D["book"]["title"]}</dc:title><dc:language>zh-Hant-TW</dc:language><meta property="dcterms:modified">{now}</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="style.css" media-type="text/css"/><item id="img" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>{man}</manifest><spine><itemref idref="cover"/><itemref idref="nav"/>{"".join(f"<itemref idref={chr(34)}{i}{chr(34)}/>" for i,_,_ in pages[1:])}</spine></package>'
from PIL import Image,ImageDraw,ImageFont
im=Image.open('../img/a_giza.jpg').convert('RGB');w=int(im.height*1200/1150);x=int(im.width*.485-w/2);cv=Image.new('RGB',(1200,1800),'#12305c');cv.paste(im.crop((x,0,x+w,im.height)).resize((1200,1150),Image.LANCZOS),(0,0))
b=Image.open('../img/o_lotus.jpg').convert('RGB');b=b.resize((150,round(b.height*150/b.width)),Image.LANCZOS);[cv.paste(b,(q*150,1150)) for q in range(8)]
d=ImageDraw.Draw(cv);d.text((600,1530),D['book']['title'],font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc',170),fill='#fff',anchor='mm');d.text((600,1690),'2026/12/23 到 2027/1/6',font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',56),fill='#edb84a',anchor='mm')
cv.save('/tmp/cover.jpg',quality=88);png=open('/tmp/cover.jpg','rb').read()
with zipfile.ZipFile('../egypt-guide.epub','w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('mimetype','application/epub+zip',zipfile.ZIP_STORED)
    z.writestr('META-INF/container.xml','<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="E/c.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
    z.writestr('E/c.opf',opf);z.writestr('E/nav.xhtml',X('目錄',nav));z.writestr('E/style.css',CSS);z.writestr('E/cover.jpg',png)
    for f in used:z.write('../img/'+f,'E/img/'+f,zipfile.ZIP_STORED)
    for i,t,b in pages:z.writestr(f'E/{i}.xhtml',X(t,b))
print(len(pages),'pages')
