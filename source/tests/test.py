import threading,http.server,functools,sys,re,json
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
import os;os.makedirs('/tmp/w',exist_ok=True)
if not os.path.exists('/tmp/w/egypt_ebook'):os.symlink(os.path.abspath('..'),'/tmp/w/egypt_ebook')
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(H,directory='/tmp/w'));threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8765/egypt_ebook/'
D=json.load(open('data.json'));pdf=open('../t.txt').read() if os.path.exists('../t.txt') else ''
allsrc=open('../index.html').read()
S={s['id']:s for s in D['sites']};assert len(S)==31
TO=D['tour'];assert set(TO)==set(S)
for k,v in TO.items():
    assert len(v['quick'])==3 and all(4<len(x)<48 for x in v['quick']) and 1<=len(v['hidden'])<=2,k
    for h in v['hidden']:assert h[3] and all(D['sources'][r][1].startswith('https://') for r in h[3]) and h[0] not in [x[0] for x in S[k]['see']],(k,h[0])
assert all(s['src'] for s in S.values())
used={i for d in D['trip']['days'] for i in d['sites']};assert used==set(S),used^set(S)
for d in D['trip']['days']:
    for i in d['sites']:assert d['d'] in S[i]['days'],i
MP=D['maps'];assert len(MP)==15
for k,m in MP.items():
    P=[(int(n),float(x),float(y)) for n,x,y in re.findall(r'data-n="(\d)" transform="translate\(([-\d.]+) ([-\d.]+)\)',m['svg'])]
    assert sorted(p[0] for p in P)==m['pins'] and all(1<=n<=len(S[k]['see']) and 8<=x<=352 and 8<=y<=m['h']-8 for n,x,y in P),(k,P)
    for a in P:
        for b in P:assert a[0]==b[0] or ((a[1]-b[1])**2+(a[2]-b[2])**2)**.5>=20,(k,a,b)
    assert '公尺' in m['svg'] and '北' in m['svg'] and 'NAME' not in m['svg']
IM=D['images']
TB=D['table'];FO=[f for g_ in TB['eat']['groups'] for f in g_[1]];assert len(FO)==len({f[0] for f in FO})==22 and all('f:'+f[0] in IM for f in FO)
for r in TB['eat']['src']+TB['eat']['warnSrc']+TB['cup']['src']+TB['papyrus']['src']+[k for i in TB['ancient']['items'] for k in i[5]]:assert r in D['sources'],r
for k,(i,cx,cy,w) in D['find'].items():assert f'{k}:{i}' in IM and w*IM[f'{k}:{i}']['w']>=190 and w*.75*IM[f'{k}:{i}']['w']<=IM[f'{k}:{i}']['h'],k
assert sum(os.path.getsize('../img/'+f) for f in os.listdir('../img'))<30e6
for k,i in IM.items():
    assert os.path.exists('../img/'+i['f']) and i['page'].startswith('https://commons.wikimedia.org/') and i['lic'] and i['by'],k
    if ':' in k and k.split(':')[0] in S and k[-1].isdigit():assert int(k.split(':')[1])<len(S[k.split(':')[0]]['see']),k
for s in S:assert s+':h' in IM,s
assert all(IM[k]['f'] for k in D['book']['dayArt'][1:]) and sum('a:'+s in IM for s in S)==20,sum('a:'+s in IM for s in S)
assert set(D['more'])==set(S)
for g in D['trip']['gods']:assert 'g:'+g[0] in IM
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.5,has_touch=True,is_mobile=True);g=c.new_page();err=[];W=lambda g,ms=130:g.wait_for_timeout(ms)
    g.on('pageerror',lambda e:err.append(str(e)));go=lambda h:(g.evaluate('h=>location.hash=h',h),W(g))
    g.goto(B);g.wait_for_selector('.st-ok',state='attached',timeout=60000);assert '第 1 天' in g.inner_text('.dn')
    R=['#/day/%d'%i for i in range(1,16)]+['#/site/'+i for i in S]+['#/sites','#/map','#/gods','#/gods/kings','#/gods/walls','#/tools','#/credits']+['#/gods/album','#/gods/table','#/gods/eat','#/gods/ancient','#/gods/cup','#/gods/papyrus']+['#/gods/'+x[0] for x in D['chapters']]+['#/tools/'+x for x in ['sos','flights','pack','info','offline','backup','credits']]
    TAP="[...document.querySelectorAll('a,button,input,textarea')].filter(e=>e.offsetParent&&!e.closest('.gf,.cr,p,svg')&&e.type!='checkbox').map(e=>[e.className+'|'+e.textContent.slice(0,14),e.getBoundingClientRect()]).filter(([,r])=>r.height&&(r.height<33||r.width<43)).map(x=>x[0])"
    g.emulate_media(reduced_motion='reduce')
    for w in (320,390):
        g.set_viewport_size({'width':w,'height':780})
        for r in R:
            go(r)
            for i in range(g.locator('#sb').count() and 3 or 1):
                if i:g.click(f'[data-seg="{i}"]')
                assert g.evaluate('document.documentElement.scrollWidth')<=w,(w,r,i);assert 'undefined' not in g.inner_text('main'),(r,i)
                assert not g.evaluate(TAP),(r,g.evaluate(TAP))
            if g.locator('#sb').count():g.click('[data-seg="0"]')
            if w==320 and r.startswith('#/site/'):
                g.evaluate("document.documentElement.style.fontSize='23px'");g.click('[data-tour]')
                for i in range(len(S[r[7:]]['see'])):
                    y=g.locator('.tour .ty').bounding_box();assert y['y']+y['height']<=780 and y['x']+y['width']<=320 and y['height']>=44 and g.evaluate("(e=>e.scrollWidth<=e.clientWidth)(document.querySelector('.tb'))"),(r,i,y)
                    if i<len(S[r[7:]]['see'])-1:g.evaluate("document.querySelector('.tour .tp1')");g.evaluate("(i)=>{document.querySelector('dialog.tour').close()}",0);W(g,60);g.evaluate("([id,i])=>openTour(id,null,i)",[r[7:],i+1])
                g.evaluate("document.querySelectorAll('dialog').forEach(d=>d.close());document.documentElement.style.fontSize=''")
    g.set_viewport_size({'width':390,'height':844})
    g.emulate_media(reduced_motion='no-preference')
    # iOS 導覽流程：清單 → 景點 → 返回要回到原位；分頁各自記住位置
    g.goto(B);g.reload();W(g,300);g.click('nav.tabs [data-t=day]');g.click('[data-day="12"]');W(g);g.evaluate('scrollTo(0,870)');W(g)
    g.click('a[href="#/site/dendera"]');W(g,500);assert g.evaluate('scrollY')==0,g.evaluate('scrollY')
    assert g.get_attribute('nav.tabs [data-t=day]','aria-current') and '第 12 天' in g.inner_text('.nb .l')
    g.click('nav.tabs [data-t=gods]');W(g);assert g.inner_text('h1')=='圖鑑';g.click('a[href="#/gods/kings"]');W(g,400)
    g.click('nav.tabs [data-t=day]');W(g);assert g.inner_text('h1')=='丹德拉神殿'
    g.click('[data-back]');W(g,400);assert '第 12 天' in g.inner_text('.dn') and abs(g.evaluate('scrollY')-870)<3,g.evaluate('scrollY')
    g.click('nav.tabs [data-t=gods]');W(g);assert g.inner_text('h1')=='重要法老';g.click('nav.tabs [data-t=gods]');W(g);assert g.inner_text('h1')=='圖鑑'
    g.click('[data-god=horus]');W(g,450);assert '雙冠' in g.inner_text('dialog');g.keyboard.press('Escape');W(g,300);assert g.locator('dialog').count()==0 and g.evaluate("document.activeElement.dataset.god")=='horus'
    g.click('[data-god=sobek]');W(g,450);g.click('dialog a.btn');W(g,400);assert g.inner_text('h1')=='孔翁波雙神殿' and g.locator('dialog').count()==0;g.go_back();W(g,300);assert g.inner_text('h1')=='圖鑑'
    go('#/site/giza');g.click('[data-seg="1"]');W(g);g.click('[data-seg="2"]');W(g);assert '幽閉恐懼' in g.inner_text('#sb');g.click('[data-seg="0"]')
    # 全螢幕地圖：點編號、縮放、雙指、拖曳、勾選同步
    go('#/site/karnak');g.evaluate("document.querySelector('.mw').scrollIntoView({block:'center'})");W(g);g.locator('.mw .pin').nth(3).click();W(g,900);assert '大柱廳' in g.inner_text('.mapd .mi')
    vb=lambda:[float(x) for x in g.get_attribute('.mz>.mp','viewBox').split()];a=vb();g.click('[data-zoom="1.6"]');W(g,500);assert vb()[2]<a[2]*.7
    q=g.locator('.mz').bounding_box();X,Y=q['x']+q['width']/2-70,q['y']+q['height']/2+40;a=vb();cd=c.new_cdp_session(g)
    T=lambda ty,*p:cd.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(p)]})
    T('touchStart',(X,Y));[T('touchMove',(X+k*6,Y+k*6)) for k in range(1,9)];T('touchEnd');W(g);assert vb()[0]<a[0] and vb()[1]<a[1] and g.locator('dialog').count()==1
    a=vb();T('touchStart',(X,Y),(X+120,Y));[T('touchMove',(X+k*4,Y),(X+120-k*4,Y)) for k in range(1,9)];T('touchEnd');W(g);assert vb()[2]>a[2]*1.2 and g.locator('dialog').count()==1
    g.click('[data-pin="6"]');W(g,500);assert '聖湖' in g.inner_text('.mapd .mi');g.check('.mapd [data-chk]');g.click('.mapd [data-close]');W(g,350);assert g.is_checked('#sb [data-chk="karnak:5"]')
    g.click('[data-now="1"]');W(g);assert 'a_karnak' not in g.get_attribute('.hero img','src');g.click('[data-now="0"]');W(g);assert 'a_karnak' in g.get_attribute('.hero img','src')
    go('#/site/esna-lock');assert g.get_attribute('[data-now="1"]','aria-pressed')=='true';g.click('[data-now="0"]');W(g);assert 'a_esna' in g.get_attribute('.hero img','src')
    go('#/site/gem');assert g.locator('[data-now]').count()==0
    # 導覽：全部「今天看不到」不能解開；補一個看到才解開；取消打勾不會再鎖
    go('#/site/bent');assert '隱藏看點' in g.inner_text('.seal') and '多出來的一扇門' not in g.inner_text('main')
    g.click('[data-tour]');W(g,400)
    assert '找一找' in g.inner_text('.tour h2');g.click('[data-t=look]');W(g,100)
    for i in range(3):g.click('[data-t=skip]');W(g,330)
    assert g.locator('.fin').count()==0 and '至少' in g.inner_text('.toast');g.click('[data-t=yes]');W(g,450);assert '多出來的一扇門' in g.inner_text('.fin') and '1／31' in g.inner_text('.fin')
    g.click('.fin a[href="#/gods/album"]');W(g,450);assert g.locator('.alb .got').count()==1 and g.locator('dialog').count()==0
    go('#/site/bent');g.uncheck('[data-chk="bent:0"]');W(g);assert '多出來的一扇門' in g.inner_text('#hid') and '再走一次' in g.inner_text('#go')
    # 中途離開再回來、滑動不打勾、導覽中開地圖後回到同一點
    # 「下一站」：新頁的按鈕必須屬於新景點，不能被剛關掉的導覽蓋掉
    go('#/site/karnak');g.evaluate("openTour('karnak',null,'end')");W(g,300);nx=g.get_attribute('.fin .tf a.ty','href');g.click('.fin .tf a.ty');W(g,500)
    assert nx.endswith('/'+g.get_attribute('#go [data-tour]','data-tour')),(nx,g.get_attribute('#go [data-tour]','data-tour'));g.click('#go [data-tour]');W(g,350);assert g.inner_text('.tour .sh b')==S[nx[7:]]['name'];g.click('.tour .sh [data-close]');W(g,350)
    go('#/site/edfu');g.click('[data-tour]');W(g,400);g.click('[data-t=yes]');W(g,330);assert '找一找' in g.inner_text('.tour h2')
    cd2=c.new_cdp_session(g);q2=g.locator('.tt').bounding_box();Y2=q2['y']+40
    for ty,x in [('touchStart',320),('touchMove',240),('touchMove',120),('touchEnd',0)]:cd2.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[] if ty=='touchEnd' else [{'x':x,'y':Y2}]})
    W(g,330);assert '第 3 點' in g.inner_text('.ts');g.click('.mpb');W(g,600);assert g.locator('dialog.mapd').count()==1;g.click('.mapd [data-close]');W(g,350);assert '第 3 點' in g.inner_text('.ts')
    g.click('.tour [data-close]');W(g,350);assert '1／6' in g.inner_text('#go');g.click('[data-tour]');W(g,400);assert '找一找' in g.inner_text('.tour h2');g.click('.tour [data-close]');W(g,350)
    for i in range(1,6):g.check(f'[data-chk="edfu:{i}"]');W(g,60)
    W(g,450);assert '圖書館' in g.inner_text('.fin');g.click('.tour .sh [data-close]');W(g,350)
    go('#/day/8');g.fill('[data-f="d8.wake"]','05:30');g.fill('[data-f="d8.note"]','房號 101 <b>&')
    go('#/site/giza');g.check('[data-chk="giza:1"]');g.click('.nb [data-fav]');assert g.inner_text('.toast')=='已收藏'
    c.set_offline(True);srv.shutdown();srv.server_close();g.close();g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)))
    g.goto(B+'#/day/8');assert g.input_value('[data-f="d8.wake"]')=='05:30' and g.input_value('[data-f="d8.note"]')=='房號 101 <b>&'
    go('#/site/giza');assert g.is_checked('[data-chk="giza:1"]') and g.get_attribute('.nb [data-fav]','aria-pressed')=='true'
    g.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')");W(g,1500);assert g.evaluate("[...document.images].every(i=>i.naturalWidth>0)"),'offline img'
    g.click('.hero [data-img]');W(g,400);assert 'Commons' in g.inner_text('dialog.photo');g.click('dialog [data-close]');W(g,350);assert g.locator('dialog').count()==0
    go('#/sites');g.fill('#q','索貝克');assert g.locator('#hits li').count()>=1;g.fill('#q','zzz');assert '找不到' in g.inner_text('#hits');g.fill('#q','');g.click('[data-seg="1"]');assert g.locator('#hits li').count()==1;g.click('[data-seg="0"]')
    go('#/map');g.click('[data-city="3"] circle');assert '卡納克' in g.inner_text('#city')
    go('#/tools/pack');g.check('[data-pack="0:0"]');assert '1／' in g.inner_text('#pk')
    go('#/tools/backup');g.click('[data-export]');assert '房號 101' in g.input_value('#ex textarea') and '走完：' in g.input_value('#ex textarea')
    # 找一找：揭曉前不洩漏名稱；找到了算看到，直接看不算
    go('#/site/khan');g.click('#go [data-tour]');W(g,350);assert '找一找' in g.inner_text('.tour h2') and '石拱門' not in g.inner_text('.tour .sb') and g.locator('.fd img').count()==1
    g.click('[data-t=look]');W(g,100);assert '石拱門' in g.inner_text('.tour h2') and g.locator('[data-t=skip]').count()==1 and not g.evaluate("st.chk['khan:0']");g.click('.tour .sh [data-close]');W(g,350)
    go('#/site/philae');g.evaluate("openTour('philae',null,2)");W(g,350);g.click('[data-t=found]');W(g,100);assert g.evaluate("st.chk['philae:2']")==1 and '被鑿掉' in g.inner_text('.tour h2');g.click('.tour .sh [data-close]');W(g,350)
    # 食物收集冊：加入、評分、筆記、刪除要按兩次
    go('#/gods/eat');g.click('[data-food=koshari]');W(g,350);g.click('[data-eat]');g.click('.food [data-pill][data-v="1"]');g.fill('[data-eatn]','辣<b>');g.click('.food .sh [data-close]');W(g,350)
    assert g.locator('.alb.eat .got').count()==1 and '1／22' in g.inner_text('#ec');g.reload();W(g,400);g.click('[data-food=koshari]');W(g,350);assert g.input_value('[data-eatn]')=='辣<b>' and g.get_attribute('.food [data-v="1"]','aria-pressed')=='true'
    g.click('[data-eat]');assert g.evaluate("!!st.eat.koshari");g.click('.food .sh [data-close]');W(g,350)
    # 喝一杯：沒選不能記；可記多筆；刪除要確認；內容會跳脫
    go('#/gods/cup');g.click('[data-addcup]');assert g.locator('.cups li').count()==0
    for d in ['ahwa','other']:g.click(f'[data-pill="cup.k"][data-v={d}]');g.click('[data-pill="cup.s"][data-v="適中"]');g.fill('[data-f="cup.p"]','<i>館');g.click('[data-addcup]')
    assert g.locator('.cups li').count()==2 and '<i>館' in g.inner_text('.cups') and g.input_value('[data-f="cup.p"]')=='';g.click('.del >> nth=0');assert g.locator('.cups li').count()==2;g.click('.del >> nth=0');assert g.locator('.cups li').count()==1
    # 紙莎草：第一項不是就像仿的；全是才像真的；有疑點就不確定
    go('#/gods/papyrus')
    for ans,exp in [('nyyy','像仿的'),('yyyy','像真的'),('yyyu','像真的'),('yyuu','不能確定'),('uyyy','不能確定'),('yyny','不能確定')]:
        for i,v in enumerate(ans):g.click(f'[data-pill="pap:{i}"][data-v={v}]')
        assert exp in g.inner_text('#pr'),ans;g.click('[data-papre]')
    go('#/day/6');g.click('a[href="#/gods/eat"]');W(g,400);assert '第 6 天' in g.inner_text('.nb .l')
    go('#/tools/backup');g.click('[data-export]');x_=g.input_value('#ex textarea');assert '吃到了\n庫莎麗' in x_ and '喝一杯\n' in x_ and '咖啡（適中）' in x_
    # 日期與無法儲存
    for iso,exp in [('2026-12-30T10:00:00','第 8 天'),('2027-02-01T10:00:00','第 15 天')]:
        x=b.new_context();h=x.new_page();h.clock.install(time=iso);h.route('**/*',lambda r:r.fulfill(body=allsrc,content_type='text/html'));h.goto('http://x.test/');assert exp in h.inner_text('.dn'),iso
    x=b.new_context();h=x.new_page();h.on('pageerror',lambda e:err.append(str(e)));h.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('no')}})");h.route('**/*',lambda r:r.fulfill(body=allsrc,content_type='text/html'));h.goto('http://x.test/');assert '不允許儲存' in h.inner_text('main')
    x=b.new_context();h=x.new_page();h.on('pageerror',lambda e:err.append(str(e)));h.add_init_script("localStorage.setItem('egypt-guide-v1',JSON.stringify({seen:{karnak:1},chk:{'esna-lock:0':1,'esna-lock:1':1},skip:'x'}))");h.route('**/*',lambda r:r.fulfill(body=allsrc,content_type='text/html'));h.goto('http://x.test/#/gods/album');assert h.locator('.alb .got').count()==2
    assert not err,err
print('ALL PASS')
