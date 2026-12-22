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
used={i for d in D['trip']['days'] for i in d['sites']};assert used==set(S),used^set(S)
for d in D['trip']['days']:
    for i in d['sites']:assert d['d'] in S[i]['days'],i
for s in S.values():
    if s.get('plan'):
        a={x[3] for x in s['see'] if len(x)>3};b={int(x) for x in re.findall(r'data-n="(\d)"',D['diagrams'][s['plan']])};assert a==b,(s['id'],a,b)
IM=D['images']
for k,i in IM.items():
    assert os.path.exists('../img/'+i['f']) and i['page'].startswith('https://commons.wikimedia.org/') and i['lic'] and i['by'],k
    if ':' in k and k.split(':')[0] in S and k[-1].isdigit():assert int(k.split(':')[1])<len(S[k.split(':')[0]]['see']),k
for s in S:assert s+':h' in IM,s
assert set(D['more'])==set(S)
for g in D['trip']['gods']:assert 'g:'+g[0] in IM
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.5,has_touch=True,is_mobile=True);g=c.new_page();err=[];g.on('pageerror',lambda e:err.append(str(e)))
    g.goto(B);g.wait_for_selector('.st-ok',state='attached',timeout=60000)
    assert '第 1 天' in g.inner_text('.daynum')
    routes=['#/day/%d'%i for i in range(1,16)]+['#/site/'+i for i in S]+['#/sites','#/map','#/gods','#/gods/kings','#/gods/walls','#/tools','#/credits']+['#/gods/'+c[0] for c in D['chapters']]
    for r in routes:
        g.evaluate('h=>location.hash=h',r);g.wait_for_timeout(40);o=g.evaluate('document.documentElement.scrollWidth');assert o<=390,(r,o)
        assert 'undefined' not in g.inner_text('main'),r
    g.evaluate("location.hash='#/day/8'");g.wait_for_timeout(80);g.fill('[data-f="d8.wake"]','05:30');g.fill('[data-f="d8.note"]','房號 101 <b>&')
    g.evaluate("location.hash='#/site/giza'");g.wait_for_timeout(80);g.check('[data-chk="giza:1"]');g.click('[data-seen]')
    c.set_offline(True);srv.shutdown();srv.server_close();g.close();g=c.new_page();g.on('pageerror',lambda e:err.append(str(e)))
    g.goto(B+'#/day/8');assert g.input_value('[data-f="d8.wake"]')=='05:30' and g.input_value('[data-f="d8.note"]')=='房號 101 <b>&'
    g.goto(B+'index.html#/site/giza');g.wait_for_timeout(100);assert g.is_checked('[data-chk="giza:1"]')
    g.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')");g.wait_for_timeout(1500);assert g.evaluate("[...document.images].every(i=>i.naturalWidth>0)"),'offline img'
    g.click('.hero [data-img]');assert g.locator('dialog.lb').count()==1 and 'Commons' in g.inner_text('dialog.lb');g.click('[data-close]');g.wait_for_timeout(150);assert g.locator('dialog.lb').count()==0
    g.evaluate("location.hash='#/sites'");g.wait_for_timeout(80);g.fill('#q','索貝克');assert g.locator('#hits li').count()>=1;g.fill('#q','zzz');assert '找不到' in g.inner_text('#hits');g.fill('#q','')
    g.evaluate("location.hash='#/map'");g.wait_for_timeout(80);g.click('[data-city="3"] circle');assert '卡納克' in g.inner_text('#city')
    g.evaluate("location.hash='#/tools'");g.wait_for_timeout(80);g.click('[data-export]');assert '房號 101' in g.input_value('#ex textarea')
    if len(sys.argv)>1:
        for n,h in [('day','#/day/8'),('site','#/site/giza'),('map','#/map'),('gods','#/gods'),('kings','#/gods/kings'),('hist','#/gods/history'),('sites','#/sites'),('tools','#/tools')]:
            g.evaluate('h=>location.hash=h',h);g.wait_for_timeout(500);g.screenshot(path=f'/tmp/s_{n}.png')
        g.set_viewport_size({'width':440,'height':900})
        g.set_content('<style>'+re.search(r'<style>(.*?)</style>',allsrc,re.S)[1]+'body{padding:0}main{max-width:none;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;align-items:start}</style><main>'+''.join(f'<figure class="dg" style="margin:0">{v}</figure>' for v in D['diagrams'].values())+'</main>');g.set_viewport_size({'width':1560,'height':1250});g.screenshot(path='/tmp/s_plans.png')
    # 日期與無法儲存
    for iso,exp in [('2026-12-30T10:00:00','第 8 天'),('2027-02-01T10:00:00','第 15 天')]:
        x=b.new_context();h=x.new_page();h.clock.install(time=iso);h.route('**/*',lambda r:r.fulfill(body=allsrc,content_type='text/html'));h.goto('http://x.test/');assert exp in h.inner_text('.daynum'),iso
    x=b.new_context();h=x.new_page();h.on('pageerror',lambda e:err.append(str(e)));h.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('no')}})");h.route('**/*',lambda r:r.fulfill(body=allsrc,content_type='text/html'));h.goto('http://x.test/');assert '不允許儲存' in h.inner_text('main')
    assert not err,err
print('ALL PASS')
