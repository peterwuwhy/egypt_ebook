const {sites,sources,trip,diagrams,routeMap,buildDate,maps,tour,find,table:TB,book:BK}=G;
const {dayArt,patron,areas,areaOf}=BK,LAST=G.trip.days.length;
const IM=G.images,MORE=G.more,CH=G.chapters;
const {days,cities,packing,info,flights,gods,quick,kings,office}=trip;
const S=Object.fromEntries(sites.map(s=>[s.id,s]));
const $=q=>document.querySelector(q),main=$('main');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 儲存 */
const KEY='egypt-guide-v1';let saveOK=true,st={fav:{},seen:{},chk:{},skip:{},done:{},pack:{},eat:{},cup:{},f:{}};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o=='object')for(const k in st)if(o[k]&&typeof o[k]=='object')st[k]=o[k]}catch(e){}
try{localStorage.setItem(KEY+'-t','1');localStorage.removeItem(KEY+'-t')}catch(e){saveOK=false}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));saveOK=true}catch(e){saveOK=false}};
const flip=(o,k)=>{if(o[k])delete o[k];else o[k]=1;save();return!!o[k]};
/* 看點進度：看到了或今天看不到都算走過，至少一個看到才解開；解開後不再鎖上 */
const cnt=(s,o=st.chk)=>s.see.filter((_,i)=>o[s.id+':'+i]).length;
const walked=s=>s.see.filter((_,i)=>st.chk[s.id+':'+i]||st.skip[s.id+':'+i]).length;
const full=s=>!!st.seen[s.id]||walked(s)==s.see.length&&cnt(s)>0;
const isDone=id=>!!st.done[id];
const settle=(s,when)=>{if(isDone(s.id)||!full(s))return false;st.done[s.id]=when;save();return true};
/* 日期 */
const wd=d=>'日一二三四五六'[new Date(d+'T12:00').getDay()];
const pad=n=>String(n).padStart(2,'0');
const todayStr=()=>{const n=new Date();return`${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())}`};
const curDay=()=>{const t=todayStr();if(t<days[0].date)return 1;if(t>days[LAST-1].date)return LAST;return days.find(d=>d.date==t).d};
sites.forEach(s=>settle(s,'-'));
const md=d=>{const[,m,x]=d.split('-');return`${+m}/${+x}`};
/* 離線狀態：程式與文字由 sw 存，照片在這裡逐張存，可中斷續傳 */
const IC='egimg-v1',files=G.files;let off='wait',done=0;
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const offText=()=>off=='ok'?`<span class="st-ok">文字和 ${files.length} 張圖片都已存好，沒有網路也能開。</span>`:off=='wait'?`正在存到手機，請保持連線並停在這個畫面。<progress max="${files.length}" value="${done}">${done}</progress>`:`<span class="st-no">還沒存好${done?`（圖片 ${done}／${files.length}）`:''}。請連上網路後重新打開，會從中斷的地方繼續。</span>`;
function setOff(v){off=v;document.querySelectorAll('[data-off]').forEach(e=>e.innerHTML=offText());const b=$('[data-setup]');if(b)b.hidden=off=='ok'&&standalone()}
let busy=false;
async function checkOff(){if(busy)return;busy=true;try{const c=await caches.open('egypt-'+G.version),core=await c.match('./index.html'),m=await caches.open(IC);
const url=f=>new URL('img/'+f,location.href.split('#')[0]).href,have=new Set((await m.keys()).map(r=>r.url)),want=new Set(files.map(url));
for(const u of have)if(!want.has(u))await m.delete(u);
const todo=files.filter(f=>!have.has(url(f)));done=files.length-todo.length;if(todo.length)setOff('wait');let bad=0;
const work=async()=>{for(let f;f=todo.shift();){try{const r=await fetch(url(f));if(!r.ok)throw 0;await m.put(url(f),r);done++;if(done%4==0||!todo.length)setOff('wait')}catch(e){bad++;if(bad>8)return}}};
await Promise.all([work(),work(),work(),work()]);setOff(core&&done==files.length?'ok':'no')}catch(e){setOff('no')}busy=false}
if('serviceWorker'in navigator&&location.protocol.startsWith('http')){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(checkOff).catch(checkOff);
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){const d=document.createElement('button');d.className='upd';d.textContent='有新內容，點這裡更新';d.onclick=()=>location.reload();document.body.append(d)}});
addEventListener('online',()=>off!='ok'&&checkOff());navigator.storage?.persist?.().catch(()=>{})}else off='no';
/* 圖片 */
const pic=(k,alt,cls='')=>{const i=IM[k];return i?`<figure class="ph ${cls}"><button data-img="${k}" aria-label="放大圖片：${esc(i.cap||alt)}"><img src="img/${i.f}" width="${i.w}" height="${i.h}" alt="${esc(i.cap||alt)}" loading="lazy" decoding="async"></button>${i.cap?`<figcaption>${i.cap}</figcaption>`:''}</figure>`:''};
const thumb=(k,cls='th')=>IM[k]?`<img class="${cls}" src="img/t${IM[k].f}" width="88" height="88" alt="" loading="lazy" decoding="async">`:'';
const cred=i=>`${esc(i.by)}，${i.lurl?`<a href="${i.lurl}" target="_blank" rel="noopener">${i.lic}</a>`:i.lic}，<a href="${i.page}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
/* 元件 */
const ic=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I={star:'<path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/>',chev:'<path d="M9 5l7 7-7 7"/>',back:'<path d="M15 4l-8 8 8 8"/>',check:'<path d="M5 12.5l4.5 4.5L19 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',phone:'<path d="M5 3h4l2 5-2.5 2a13 13 0 005.500 5.500L16 13l5 2v4q0 2-2 2A16 16 0 013 5q0-2 2-2z"/>',plane:'<path d="M12 2q2 1 2 4v4l8 5v2l-8-2.500V19l2.500 2v1L12 21l-4.500 1v-1l2.500-2v-4.500L2 17v-2l8-5V6q0-3 2-4z"/>',bag:'<path d="M4 8h16l-1 13H5zM8 8V6a4 4 0 018 0v2"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.1"/>',cloud:'<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M4 20h16"/>',share:'<path d="M12 15V3M8 7l4-4 4 4M6 11H4v10h16V11h-2"/>',photo:'<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5"/>',find:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/>'};
const chev=`<span class="cv">${ic(I.chev)}</span>`;
const star=id=>`<button class="ib star" data-fav="${id}" aria-pressed="${!!st.fav[id]}" aria-label="收藏${S[id].name}">${ic(I.star)}</button>`;
const prog=s=>{const n=walked(s);return isDone(s.id)?'已走完':n?`走到 ${n}／${s.see.length}`:''};
const row=s=>`<li><a class="cell" href="#/site/${s.id}">${thumb(s.id+':h')}<span class="tx"><b>${s.name}</b><span>${s.line}</span>${prog(s)?`<em>${prog(s)}</em>`:''}</span>${chev}</a></li>`;
const list=a=>`<ul class="grp">${a.map(row).join('')}</ul>`;
const grp=(h,b,f='')=>`<section>${h?`<h2 class="gh">${h}</h2>`:''}<div class="grp">${b}</div>${f?`<p class="gf">${f}</p>`:''}</section>`;
const kv=(k,v)=>`<div class="cell kv"><span class="k">${k}</span><span class="v">${v}</span></div>`;
const txt=a=>a.map(x=>`<div class="cell">${x}</div>`).join('');
const link=(h,i,t,sub='',c='')=>`<a class="cell ${c}" href="${h}"><span class="li">${ic(I[i])}</span><span class="tx"><b class="pl">${t}</b>${sub?`<span>${sub}</span>`:''}</span>${chev}</a>`;
const tm=(k,l)=>`<label class="cell kv"><span class="k">${l}</span><input type="time" data-f="${k}" value="${esc(st.f[k])}"></label>`;
const fld=(k,l,ph)=>`<label class="cell col"><span class="k">${l}</span><input type="text" data-f="${k}" value="${esc(st.f[k])}" placeholder="${ph}" autocomplete="off"></label>`;
const memo=(k,l,ph='')=>`<textarea class="grp memo" data-f="${k}" aria-label="${l}" placeholder="${ph}">${esc(st.f[k])}</textarea>`;
const noSave=()=>saveOK?'':'<p class="gf st-no">目前的瀏覽模式不允許儲存，填寫的內容關掉就會消失。請改從主畫面圖示開啟。</p>';
const seg=(name,cur,a)=>`<div class="seg" role="tablist" aria-label="${name}" style="--n:${a.length};--i:${cur}">${a.map((x,i)=>`<button role="tab" data-seg="${i}" aria-selected="${i==cur}">${x}</button>`).join('')}</div>`;
const head=(t,sub='',top='')=>`<header class="lg">${top}<h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</header>`;
let tt;const toast=t=>{let e=$('.toast');if(!e){e=document.createElement('div');e.className='toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1600)};
/* 底部面板：可下拉、點外面或按完成關閉 */
function sheet(title,html,opener,cls=''){const d=document.createElement('dialog');d.className='sheet '+cls;d.setAttribute('aria-label',title);d.innerHTML=`<div class="sh"><i></i><b>${title}</b><button data-close>完成</button></div><div class="sb">${html}</div>`;document.body.append(d);
d.addEventListener('close',()=>{d.remove();if(opener?.isConnected)opener.focus({preventScroll:true})});d.addEventListener('click',e=>{if(e.target==d)shut(d)});d.addEventListener('cancel',e=>{e.preventDefault();shut(d)});
let y0=null,dy=0;const sb=d.querySelector('.sb');d.addEventListener('touchstart',e=>{if(e.touches.length>1)return y0=null;y0=(e.target.closest('.sh')||cls!='mapd'&&sb.scrollTop<=0)?e.touches[0].clientY:null;dy=0},{passive:true});
d.addEventListener('touchmove',e=>{if(y0==null)return;if(e.touches.length>1||(visualViewport?.scale||1)>1.05){y0=null;d.style.transform='';return}dy=Math.max(0,e.touches[0].clientY-y0);if(dy>8){d.style.transition='none';d.style.transform=`translateY(${dy}px)`;if(e.cancelable)e.preventDefault()}},{passive:false});
d.addEventListener('touchend',()=>{if(y0==null)return;d.style.transition='';if(dy>110)shut(d);else d.style.transform='';y0=null});d.showModal()}
/* 全螢幕地圖：改 viewBox 縮放，線條保持清晰，編號與文字維持固定大小 */
let MZ=null;
function openMap(id,n,opener){const m=maps[id],s=S[id];sheet(s.name,`<div class="mz">${m.svg}<div class="mr" aria-hidden="true"></div><div class="zb"><button data-zoom="1.6" aria-label="放大">${ic('<path d="M12 5v14M5 12h14"/>')}</button><button data-zoom="0.625" aria-label="縮小">${ic('<path d="M5 12h14"/>')}</button></div></div><div class="mi"></div>`,opener,'mapd');
const d=document.querySelector('dialog.mapd'),z=d.querySelector('.mz'),g=z.querySelector('svg');g.removeAttribute('role');const rul=d.querySelector('.mr');rul.innerHTML=`<svg viewBox="-20 -20 40 50" class="mp" width="44" height="55"><g class="nor">${g.querySelector('.nor').innerHTML}</g></svg><i></i>`;
let W,H,fit,u,cx=m.w/2,cy2=m.h/2;const put=()=>{cx=Math.min(m.w,Math.max(0,cx));cy2=Math.min(m.h,Math.max(0,cy2));if(u>=fit*.999){cx=m.w/2;cy2=m.h/2}g.setAttribute('viewBox',`${cx-W*u/2} ${cy2-H*u/2} ${W*u} ${H*u}`);g.style.setProperty('--k',u*1.22);g.style.setProperty('--t',u*1.12);
const st0=[1,2,5,10,20,25,50,100,200,250,500].filter(v=>v/m.mpu/u<=110).pop()||1,e=rul.querySelector('i');e.style.width=st0/m.mpu/u+'px';e.textContent=st0+' 公尺'};
const size=()=>{const r=z.getBoundingClientRect();if(!r.width)return;const k=u?u/fit:1;W=r.width;H=r.height;fit=Math.max((m.w+8)/W,(m.h+8)/H);u=fit*k;put()};
const zoomAt=(f,x,y)=>{const n=Math.min(fit,Math.max(fit/9,u/f));cx+=(x-W/2)*(u-n);cy2+=(y-H/2)*(u-n);u=n;put()};
let anim;const to=(x,y,n)=>{cancelAnimationFrame(anim);const a=[cx,cy2,u],t0=performance.now(),dur=calm.matches?0:300;const f=t=>{const p=dur?Math.min(1,(t-t0)/dur):1,q=1-(1-p)**3;cx=a[0]+(x-a[0])*q;cy2=a[1]+(y-a[1])*q;u=a[2]+(n-a[2])*q;put();if(p<1&&d.isConnected)anim=requestAnimationFrame(f)};f(performance.now()+(dur?0:1))};
const P=new Map();let mv=0,lt=0;const xy=e=>{const r=z.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
z.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;cancelAnimationFrame(anim);if(!P.size)mv=0;P.set(e.pointerId,xy(e))});
z.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const n=xy(e),dx=n[0]-o[0],dy=n[1]-o[1];mv+=Math.abs(dx)+Math.abs(dy);if(mv<8&&P.size==1)return;if(P.size==1){cx-=dx*u;cy2-=dy*u;put()}else{const q=[...P].find(([i])=>i!=e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1]),b=Math.hypot(n[0]-q[0],n[1]-q[1]);cx-=dx*u/2;cy2-=dy*u/2;zoomAt(b/Math.max(a,1),(n[0]+q[0])/2,(n[1]+q[1])/2)}P.set(e.pointerId,n)});
const up=e=>{if(!P.delete(e.pointerId)||P.size||mv>8||e.type!='pointerup'||e.target.closest('.pin'))return;const t=e.timeStamp;if(t-lt<320){const[x,y]=xy(e);if(u<fit*.4)to(m.w/2,m.h/2,fit);else zoomAt(2.2,x,y);lt=0}else lt=t};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);
z.addEventListener('click',e=>{if(mv>8)e.stopPropagation()},true);z.addEventListener('wheel',e=>{e.preventDefault();const[x,y]=xy(e);zoomAt(e.deltaY<0?1.15:.87,x,y)},{passive:false});
const ro=new ResizeObserver(size);ro.observe(z);d.addEventListener('close',()=>{ro.disconnect();MZ=null;TR?.sync()});
MZ={id,zoom:f=>to(cx,cy2,Math.min(fit,Math.max(fit/9,u/f))),show(n){const p=g.querySelector(`[data-n="${n}"]`).transform.baseVal[0].matrix;g.querySelectorAll('.pin').forEach(e=>e.classList.toggle('on',e.dataset.n==n));to(p.e,p.f,Math.min(u,fit*.62))}};
size();pinInfo(0);if(n)selPin(n)}
function pinInfo(n){const id=MZ.id,s=S[id],m=maps[id],e=$('.mapd .mi'),i=n-1;if(!n){e.innerHTML=`<p class="gf">點地圖上的編號看介紹；雙指縮放，單指移動。</p>${chips(m,0)}`;return}
const[t,w,x]=s.see[i],k=id+':'+i;e.innerHTML=`${chips(m,n)}<div class="mt">${IM[k]?`<button data-img="${k}" aria-label="放大照片"><img class="th" src="img/${IM[k].f}" width="64" height="64" alt=""></button>`:''}<label class="tx"><b>${t}</b><span class="w">${w}</span></label><input type="checkbox" data-chk="${k}" aria-label="看到了：${t}" ${st.chk[k]?'checked':''}></div><p class="d">${x}</p>`;e.scrollTop=0}
const chips=(m,n)=>`<div class="ch" role="group" aria-label="重點編號">${m.pins.map(p=>`<button data-pin="${p}" aria-pressed="${p==n}" aria-label="第 ${p} 點">${p}</button>`).join('')}</div>`;
function selPin(n){MZ.show(n);pinInfo(n)}
/* 導覽模式：一次一點，主要按鈕在拇指區 */
let TR=null;const seenFind={};
function openTour(id,opener,at=-1){const s=S[id],N=s.see.length,key=i=>id+':'+i,went=i=>st.chk[key(i)]||st.skip[key(i)],next=(i=-1)=>{for(let j=1;j<=N;j++){const k=(i+j+N)%N;if(!went(k))return k}return-1};
sheet(s.name,'',opener,'tour');const d=[...document.querySelectorAll('dialog.tour')].pop(),sb=d.querySelector('.sb');d.querySelector('[data-close]').textContent='離開';
let i=at=='end'?-9:at>=0?at:Math.max(0,next()),lock=null;const awake=()=>navigator.wakeLock?.request('screen').then(l=>lock=l).catch(()=>{});awake();const vis=()=>{if(!document.hidden)awake()};document.addEventListener('visibilitychange',vis);
const art=()=>{const k=key(i),m=maps[id];if(IM[k])return pic(k,s.see[i][0],'tp');if(m?.pins.includes(i+1))return`<div class="tp mw" data-map="${id}">${m.svg.replace(`class="pin" data-n="${i+1}"`,`class="pin on" data-n="${i+1}"`)}</div>`;return''};
const FI=find[id],hide=()=>FI&&FI[0]==i&&!seenFind[id]&&!went(i);
const crop=()=>{const[,cx,cy,w]=FI,p=IM[key(i)],h=w*.75*p.w/p.h,x=Math.min(Math.max(cx-w/2,0),1-w),y=Math.min(Math.max(cy-h/2,0),1-h);return`<div class="tp fd" role="img" aria-label="這個看點的照片局部"><img src="img/${p.f}" alt="" style="width:${100/w}%;left:${-100*x/w}%;top:${-100*y/h}%"></div>`};
const draw=(dir='')=>{if(hide()){d.classList.remove('fin');sb.innerHTML=`<div class="tb ${dir}" tabindex="-1"><div class="bars" aria-hidden="true">${s.see.map((_,j)=>`<i class="${j==i?'on':st.chk[key(j)]?'ok':st.skip[key(j)]?'no':''}"></i>`).join('')}</div>${crop()}<div class="tt"><p class="ts" role="status">第 ${i+1} 點，共 ${N} 點</p><h2>找一找，這是哪裡的一角？</h2><p class="tw"><b>站在哪裡</b>${s.see[i][1]}</p><p class="tx2">抬頭、轉身、靠近看，找到同樣的細節再揭曉。</p></div></div><div class="tf"><button class="tp1" data-t="prev" ${i?'':'disabled'} aria-label="上一點">${ic(I.back)}</button><button class="tn" data-t="look">直接看</button><button class="ty" data-t="found">找到了</button></div>`;return swipe()}
const[t,w,x]=s.see[i],k=key(i),m=maps[id],L=MORE[id].more.filter((_,j)=>BK.deep[id]?.[j]==i+1);d.classList.remove('fin');
sb.innerHTML=`<div class="tb ${dir}" tabindex="-1"><div class="bars" aria-hidden="true">${s.see.map((_,j)=>`<i class="${j==i?'on':st.chk[key(j)]?'ok':st.skip[key(j)]?'no':''}"></i>`).join('')}</div>${art()}<div class="tt"><p class="ts" role="status">第 ${i+1} 點，共 ${N} 點${st.chk[k]?'，看到了':st.skip[k]?'，今天看不到':''}</p><h2>${t}</h2><p class="tw"><b>站在哪裡</b>${w}</p><p class="tx2">${x}</p>${L.map(([a,b])=>`<details><summary>再深一點：${a}</summary><p>${b}</p></details>`).join('')}${m?.pins.includes(i+1)?`<button class="btn alt mpb" data-map="${id}" data-at="${i+1}">在地圖上找這一點</button>`:''}</div></div>
<div class="tf"><button class="tp1" data-t="prev" ${i?'':'disabled'} aria-label="上一點">${ic(I.back)}</button><button class="tn" data-t="skip" aria-pressed="${!!st.skip[k]}">今天看不到</button><button class="ty" data-t="yes">${st.chk[k]?(next(i)>=0?'下一點':'看結果'):'看到了'}</button></div>`;
swipe()};
const swipe=()=>{const tb=sb.querySelector('.tb');tb.focus({preventScroll:true});let a=null;tb.addEventListener('touchstart',e=>{a=e.touches.length==1&&!e.target.closest('.bars')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});tb.addEventListener('touchend',e=>{if(!a)return;const u=e.changedTouches[0].clientX-a[0],v=e.changedTouches[0].clientY-a[1];if(Math.abs(u)>64&&Math.abs(u)>Math.abs(v)*1.8){const n=i+(u<0?1:-1);if(n>=0&&n<N){i=n;draw(u<0?'fr':'fl')}}},{passive:true})};
const end=()=>{i=-9;const c=Object.keys(st.done).filter(k=>S[k]).length,dy=days.find(x=>x.d==vSite.day&&x.sites.includes(id))||days.find(x=>x.sites.includes(id)),nx=dy&&S[dy.sites[dy.sites.indexOf(id)+1]];d.classList.add('fin');
sb.innerHTML=`<div class="tb" tabindex="-1"><header class="open"><img src="img/${IM[BK.sealArt].f}" width="900" height="240" alt=""><h2>${s.name}走完了</h2><p>封印打開，這裡有多數人會錯過的 ${tour[id].hidden.length} 個細節。</p></header><ul class="see">${hidCards(s)}</ul><p class="gf">已收進${BK.albumTitle}，目前 ${c}／${sites.length}。</p></div><div class="tf two"><a class="tn" href="#/gods/album">看${BK.albumTitle}</a>${nx?`<a class="ty" href="#/site/${nx.id}">下一站：${nx.name}</a>`:'<button class="ty" data-close>完成</button>'}</div>`;sb.querySelector('.tb').focus({preventScroll:true})};
const advance=()=>{refresh(id);const n=next(i);if(n<0){if(settle(s,todayStr())||isDone(id)){refresh(id);return end()}i=0;draw('fr');return toast('至少要有一個看到了，封印才會打開')}if(n<i)toast(`前面還有 ${N-walked(s)} 點沒走到`);i=n;draw('fr')};
d.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const k=key(i),t=b.dataset.t;if(t=='prev'){i--;return draw('fl')}if(t=='look'||t=='found'){seenFind[id]=1;if(t=='found'){st.chk[k]=1;delete st.skip[k];save();refresh(id);toast('找到了，看整張')}return draw()}if(t=='yes'){st.chk[k]=1;delete st.skip[k]}else{if(st.skip[k]){delete st.skip[k];save();refresh(id);return draw()}st.skip[k]=1;delete st.chk[k]}save();advance()});
d.addEventListener('close',()=>{TR=null;lock?.release().catch(()=>{});document.removeEventListener('visibilitychange',vis);if($('#go'))refresh(id)});
TR={sync(){if(i<0)return;if(settle(s,todayStr())){refresh(id);end()}else draw()}};if(i<0)end();else draw()}
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const shut=d=>{if(!d||d.dataset.out)return;d.dataset.out=1;d.style.transform='';d.classList.add('out');setTimeout(()=>d.close(),calm.matches?0:210)};
const openImg=(k,b)=>{const i=IM[k];sheet('圖片',`<div class="z"><img src="img/${i.f}" alt="${esc(i.cap)}"></div><p class="gf">${i.cap?i.cap+'。':''}${i.note||''}雙指可以放大。出處：${cred(i)}</p>`,b,'photo')};
const godHTML=g=>`${pic('g:'+g[0],g[1])}<p class="m">怎麼認：${g[3]}</p><p>${g[4]}</p>${pic('g:'+g[0]+'2',g[1])}<a class="btn" href="#/site/${g[5]}">到${S[g[5]].name}找找看</a>`;
const openGod=(i,b)=>{const g=gods.find(x=>x[0]==i);sheet(`${g[1]} ${g[2]}`,godHTML(g),b)};
const openKing=(i,b)=>{const[y,n,x,s]=kings[i];sheet(n,`${pic('k:'+i,n)}<p class="m">西元前 ${y}</p><p>${x}。</p><a class="btn" href="#/site/${s}">到${S[s].name}看</a>`,b)};
/* 今天：太陽神的一天 */
const phase=()=>{const h=new Date().getHours(),p=BK.phases;return p.filter(x=>x[0]<=h).pop()||p[p.length-1]};
const road=a=>{const nx=a.findIndex(s=>!isDone(s.id));return a.map((s,i)=>row(s).replace('<li>',`<li class="${isDone(s.id)?'ok':i==nx?'nx':''}">`).replace('<em>',i==nx?'<em>下一站，':'<em>').replace('</span></span>'+chev,i==nx&&!prog(s)?'</span><em>下一站</em></span>'+chev:'</span></span>'+chev)).join('')};
function vDay(n){const d=days[n-1]||days[0],t=todayStr(),[,ph,pt]=phase(),g=gods.find(x=>x[0]==patron[d.d][0]);
return{root:1,title:`第 ${d.d} 天`,html:`<header class="sky"><button class="art" data-img="${dayArt[d.d]}" aria-label="放大古畫：${IM[dayArt[d.d]].cap}"><img src="img/${IM[dayArt[d.d]].f}" width="${IM[dayArt[d.d]].w}" height="${IM[dayArt[d.d]].h}" alt="${IM[dayArt[d.d]].cap}"></button><div class="st"><p class="dn">第 ${d.d} 天，${md(d.date)} 週${wd(d.date)}${d.date==t?'<span class="now">今天</span>':''}</p><h1>${d.title}</h1><p class="ph1">${IM[dayArt[d.d]].cap}，David Roberts 繪</p><button class="phs" data-img="${ph}"><img src="img/${IM[ph].f}" class="${IM[ph].f.endsWith('png')?'sun':''}" width="64" height="44" alt=""><span>${pt}</span></button></div></header>
<div class="dw"><div class="days" role="group" aria-label="選擇日期">${days.map(x=>`<button data-day="${x.d}" class="${x.date==t?'today':''}" ${x.d==d.d?'aria-current="true"':''} aria-label="第 ${x.d} 天，${md(x.date)}"><b>${x.d}</b><small>${md(x.date)}</small></button>`).join('')}</div></div>
<div class="p"><div data-setup ${off=='ok'&&standalone()?'hidden':''}><a class="grp offl" href="#/tools/offline"><span data-off>${offText()}</span>${chev}</a></div>
<p class="lead">${d.note}</p>
${grp('時間',tm(`d${d.d}.wake`,'晨喚')+tm(`d${d.d}.bf`,'早餐')+tm(`d${d.d}.meet`,'集合'),'領隊宣布後點右邊填入。')}${noSave()}
${d.sites.length?`<section><h2 class="gh">今天的路</h2><ul class="grp road">${road(d.sites.map(i=>S[i]))}</ul></section>`:''}
<section><h2 class="gh">今天認識的神</h2><button class="grp cell pat" data-god="${g[0]}">${thumb('g:'+g[0])}<span class="tx"><b>${g[1]}</b><span>${patron[d.d][1]}</span></span>${chev}</button></section>
${d.acts.length?`<section><h2 class="gh">體驗與安全</h2>${d.d==8?pic('act:felucca','風帆船'):''}<div class="grp">${txt(d.acts)}</div></section>`:''}
${grp('交通',txt(d.move))}${grp('餐食與住宿',kv('早餐',d.meals[0])+kv('午餐',d.meals[1])+kv('晚餐',d.meals[2])+kv('住宿',d.hotel)+eatLk())}
<section><h2 class="gh">我的筆記</h2>${memo(`d${d.d}.note`,`第 ${d.d} 天的筆記`,'房號、導遊說的故事、想記住的事')}</section></div>`}}
/* 景點 */
let q='',ar=0;
const hits=()=>{const k=q.trim().toLowerCase();return sites.filter(s=>(ar==0||ar==1&&st.fav[s.id]||ar==2&&!isDone(s.id))&&(!k||JSON.stringify([s.name,s.en,s.city,s.line,s.see,s.story,s.myth,MORE[s.id],tour[s.id].quick]).toLowerCase().includes(k)))};
const hitHTML=()=>{const h=hits();return h.length?areas.map((a,i)=>{const v=h.filter(s=>areaOf[s.city]==i);return v.length?`<section><h2 class="gh">${a}</h2>${list(v)}</section>`:''}).join(''):`<div class="empty"><img src="img/${IM[BK.sealArt].f}" width="900" height="240" alt=""><p>${q?'找不到符合的景點，換個關鍵字試試。':ar==1?'還沒有收藏。打開景點，點右上角的星星就會出現在這裡。':BK.allSeen}</p></div>`};
const vSites=()=>({root:1,title:'景點',html:`${head('景點',BK.sitesSub)}<div class="p"><div class="sf">${ic(I.find)}<input type="search" id="q" value="${esc(q)}" placeholder="景點、法老、神祇" aria-label="搜尋景點、法老、神祇" enterkeyhint="search"></div>${seg('篩選景點',ar,['全部','收藏','還沒看'])}<div id="hits">${hitHTML()}</div></div>`});
const segs={},now={};
const goBtn=s=>{const n=walked(s),m=s.see.length;return`<button class="btn wide gob" data-tour="${s.id}">${isDone(s.id)?'再走一次導覽':n?`繼續導覽 ${n}／${m}`:'開始導覽'}</button>${n&&!isDone(s.id)?`<progress max="${m}" value="${n}" aria-label="進度"></progress>`:''}`};
const srcs=a=>a.map(k=>`<a href="${sources[k][1]}" target="_blank" rel="noopener">${sources[k][0]}</a>`).join('、');
const hidCards=s=>tour[s.id].hidden.map(([t,w,x,r],i)=>`<li class="grp">${pic('h:'+s.id+':'+i,t)}<div class="cell"><span class="tx"><b>${t}</b><span class="w">${w}</span><span class="d">${x}</span><span class="sr">來源：${srcs(r)}</span></span></div></li>`).join('');
const hidHTML=s=>{const n=s.see.length-walked(s),H=tour[s.id].hidden.length;return isDone(s.id)?`<section class="hid"><h2 class="gh">隱藏看點</h2><ul class="see">${hidCards(s)}</ul></section>`:`<section class="grp seal"><img src="img/${IM[BK.sealArt].f}" width="900" height="240" alt=""><b>${H} 個隱藏看點</b><span>${n?`再走 ${n} 個看點，封印就會打開。`:'至少要有一個看點是親眼看到的，封印才會打開。'}</span></section>`};
const refresh=id=>{if(norm(location.hash)!='#/site/'+id)return;const s=S[id];if($('#go'))$('#go').innerHTML=goBtn(s);if($('#hid'))$('#hid').innerHTML=hidHTML(s);document.querySelectorAll('#sb [data-chk]').forEach(c=>c.checked=!!st.chk[c.dataset.chk])};
function hero(id){const a=IM['a:'+id],n=now[id]??(!a||a.note?1:0),k=n?id+':h':'a:'+id,i=IM[k];return`<div class="hw">${pic(k,S[id].name,'hero')}${a?`<div class="hs" role="group" aria-label="切換主圖"><button data-now="0" aria-pressed="${!n}">古畫</button><button data-now="1" aria-pressed="${!!n}">今天</button></div>`:''}${a||i.cap?`<p class="hc">${n?(i.cap||'今天的樣子'):`${i.cap}。${i.note||'David Roberts 繪，1838 至 1839 年。'}`}</p>`:''}</div>`}
function siteBody(s){const id=s.id,i=segs[id]||0;
const mp=maps[id],nums=new Set([...(mp?mp.pins:[]),...(BK.extraPins[id]||[])]);
if(i==0)return`${mp?`<figure class="mapc grp"><div class="mw" data-map="${id}">${mp.svg}</div><button class="cell mb" data-map="${id}"><span class="li">${ic(I.find)}</span><span class="tx"><b class="pl">放大地圖，點編號看介紹</b><span>${mp.rt?'紅點線是建議走法':'可以雙指縮放'}</span></span>${chev}</button></figure><p class="gf">${mp.note}地圖資料 © OpenStreetMap contributors。</p>`:''}${s.plan?`<figure class="dg grp">${diagrams[s.plan]}</figure><p class="gf">古夫金字塔內部剖面，依公尺換算比例。</p>`:''}<ul class="see">${s.see.map(([t,w,x],i)=>`<li class="grp">${pic(id+':'+i,t)}<label class="cell"><span class="tx"><b>${nums.has(i+1)?`<span class="num">${i+1}</span>`:''}${t}</b><span class="w">${w}</span><span class="d">${x}</span></span><input type="checkbox" data-chk="${id}:${i}" aria-label="看到了：${t}" ${st.chk[id+':'+i]?'checked':''}></label>${pic(id+':'+i+'b',t)}</li>`).join('')}</ul><div id="hid">${hidHTML(s)}</div>`;
if(i==1)return`<article class="read">${s.story.map(p=>`<p>${p}</p>`).join('')}${MORE[id].more.map(([a,b])=>`<h2>${a}</h2><p>${b}</p>`).join('')}</article>${[2,3].some(n=>IM['a:'+id+n])?`<section class="olds"><h2 class="gh">古畫裡的這裡</h2>${[2,3].map(n=>pic('a:'+id+n,s.name)).join('')}</section>`:''}${s.myth?grp('傳說與爭議',txt([s.myth])):''}${s.fix?grp('和行程資料不同的地方',txt([s.fix])):''}<p class="gf">${s.src.length?`查證過的來源（${buildDate}，需連網開啟）：<br>${s.src.map(k=>`<a href="${sources[k][1]}" target="_blank" rel="noopener">${sources[k][0]}</a>`).join('<br>')}<br>其餘內容依埃及學常見說法整理，未逐條查證。`:'這一頁依常見說法整理，沒有逐條查證來源。'}</p>`;
return`${grp('現場提醒',txt(s.tips))}${grp('基本資料',MORE[id].facts.map(([a,b])=>kv(a,b)).join(''))}<section><h2 class="gh">我的筆記</h2>${memo('s.'+id,s.name+'的筆記','導遊說了什麼？')}</section>${noSave()}`}
function vSite(id){const s=S[id];if(!s)return vSites();const dy=days.find(d=>d.sites.includes(id)&&d.d==(vSite.day||0))||days[s.days[0]-1],nx=S[dy.sites[dy.sites.indexOf(id)+1]];
return{title:s.name,act:star(id),html:`${hero(id)}${head(s.name,`${s.en}，${s.city}`)}<div class="p"><p class="lead">${s.line}</p>
<div id="go">${goBtn(s)}</div>
<section class="quick" aria-label="30 秒看懂"><h2 class="gh">30 秒看懂</h2><dl class="grp">${['這是什麼','為什麼重要','只看一樣'].map((t,i)=>`<div class="cell"><dt>${t}</dt><dd>${tour[id].quick[i]}</dd></div>`).join('')}</dl></section>
${seg('內容',segs[id]||0,['看什麼','故事','實用'])}<div id="sb">${siteBody(s)}</div>
${BK.siteLinks[id]?grp('在這裡用得到',BK.siteLinks[id].map(a=>lk(...a)).join('')):''}${nx?`<section><h2 class="gh">第 ${dy.d} 天的下一站</h2>${list([nx])}</section>`:''}</div>`}}
/* 路線 */
let cy=-1;
const cityHTML=()=>cy<0?'<p class="gf">點地圖上的城市，看那裡的景點。</p>':`<section><h2 class="gh">${cities[cy][0]}</h2>${list(sites.filter(s=>cities[cy][3].includes(s.city)))}</section>`;
const vMap=()=>({root:1,title:'路線',html:`${head('路線',BK.mapSub)}<div class="p"><div class="grp">${routeMap}</div><div class="key"><span><i></i>車</span><span><i class="d"></i>飛機</span><span><i class="n"></i>${BK.mapKey}</span></div><div id="city">${cityHTML()}</div></div>`});
/* 圖鑑 */
const vGods=k=>{if(TBP.includes(k))return{title:(k=='table'?TB:TB[k]).title,html:vTable(k)};const c=CH.find(x=>x[0]==k);
if(k=='album'){const n=sites.filter(s=>isDone(s.id)).length;return{title:BK.albumTitle,html:`${head(BK.albumTitle,`${BK.albumSub}，目前 ${n}／${sites.length}`)}<div class="p"><progress max="${sites.length}" value="${n}" aria-label="收集進度"></progress><div class="alb">${sites.map(s=>{const o=isDone(s.id),k=IM['a:'+s.id]&&!IM['a:'+s.id].note?'a:'+s.id:s.id+':h',w=st.done[s.id];return`<a href="#/site/${s.id}" class="${o?'got':''}"><img src="img/${IM[k].f}" width="120" height="150" alt="" loading="lazy" decoding="async"><b>${s.name}</b><span>${o?(w=='-'?'已走完':md(w)):`${walked(s)}／${s.see.length}`}</span></a>`}).join('')}</div></div>`}}
if(k=='kings')return{title:'重要法老',html:`${pic('m:kings','阿蒙霍特普三世','hero')}${head('重要法老','年代都是西元前，各家推算可能差上數十年')}<div class="p"><div class="grp">${kings.map(([y,n,x],i)=>`<button class="cell" data-king="${i}">${thumb('k:'+i)}<span class="tx"><b>${n}</b><span>${y}，${x}</span></span>${chev}</button>`).join('')}</div></div>`};
if(k=='walls')return{title:'看懂牆面',html:`${pic('m:walls','墓室壁畫','hero')}${head('看懂牆面','六個線索，讓浮雕開口說話')}<div class="p">${quick.map(([a,b],i)=>`<article class="grp card">${pic('q:'+i,a)}<div class="cell"><span class="tx"><b>${a}</b><span class="d">${b}</span></span></div></article>`).join('')}<article class="grp card">${pic('q:5','國王打敵人')}<div class="cell"><span class="tx"><b>國王舉棒打敵人</b><span class="d">表示國王維持秩序，從納爾邁到羅馬皇帝都這樣畫，不一定真的發生過那場戰爭。這張是艾德芙的塔門。</span></span></div></article></div>`};
if(c)return{title:c[1],html:`${head(c[1],c[2])}<div class="p"><article class="read">${c[3].map(([a,b])=>`<h2>${a}</h2><p>${b}</p>`).join('')}</article><p class="gf">這一章依常見說法整理，沒有逐條查證來源。</p></div>`};
return{root:1,title:'圖鑑',html:`${head('圖鑑','先看頭上戴什麼，再看是什麼動物的頭',`<img class="wg" src="img/${IM[BK.headArt].f}" width="900" height="140" alt="${IM[BK.headArt].cap}">`)}<div class="p"><section><h2 class="gh">眾神</h2><div class="gods">${gods.map(([i,n,e,m])=>`<button data-god="${i}">${thumb('g:'+i,'gt')}<b>${n}</b><span>${m}</span></button>`).join('')}</div><p class="gf">後期神殿常混用頭飾，最準的還是旁邊的名字。</p></section>
<section class="olds">${pic('m:gods','阿努比斯')}</section>
${grp('我的旅程',`<a class="cell" href="#/gods/album">${thumb('khan:h')}<span class="tx"><b>${BK.albumTitle}</b><span>${BK.albumSub}</span><em>${Object.keys(st.done).filter(k=>S[k]).length}／${sites.length}</em></span>${chev}</a>`)}
${grp('旅途中',lk('#/gods/table','f:koshari',TB.title,TB.sub))}
${grp('人與牆面',`<a class="cell" href="#/gods/kings">${thumb('k:10')}<span class="tx"><b>重要法老</b><span>14 位統治者與他們的建築</span></span>${chev}</a><a class="cell" href="#/gods/walls">${thumb('k:9')}<span class="tx"><b>看懂牆面</b><span>王名圈、王冠、安卡</span></span>${chev}</a>`)}
${grp('延伸閱讀',CH.map(c=>`<a class="cell" href="#/gods/${c[0]}"><span class="tx"><b>${c[1]}</b><span>${c[2]}</span></span>${chev}</a>`).join(''))}</div>`}};
/* 吃喝與市集 */
const TBP=['table','eat','ancient','cup','papyrus'],FOOD=TB.eat.groups.flatMap(g=>g[1]),FD=Object.fromEntries(FOOD.map(f=>[f[0],f])),DR=Object.fromEntries(TB.cup.drinks.map(d=>[d[0],d])),RATE=['很喜歡','還可以','不適合我'];
const eaten=()=>FOOD.filter(f=>st.eat[f[0]]).length,cups=()=>Object.keys(st.cup).sort().reverse();
const lk=(h,k,t,x)=>`<a class="cell" href="${h}">${thumb(k)}<span class="tx"><b>${t}</b><span>${x}</span></span>${chev}</a>`;
const eatLk=()=>lk('#/gods/eat','f:koshari',TB.eat.title,`${TB.eat.sub}，已收 ${eaten()} 道`);
const pills=(n,cur,a,l)=>`<div class="pl2" role="group" aria-label="${l}">${a.map(([v,t])=>`<button data-pill="${n}" data-v="${v}" aria-pressed="${cur==v}">${t}</button>`).join('')}</div>`;
const srcP=a=>`<p class="gf">來源：${srcs(a)}（需連網開啟）。</p>`;
const foodBtn=f=>`<button data-food="${f[0]}" class="${st.eat[f[0]]?'got':''}"><img src="img/${IM['f:'+f[0]].f}" width="120" height="120" alt="" loading="lazy" decoding="async"><b>${f[1]}</b><span>${st.eat[f[0]]?md(st.eat[f[0]].d)+' 吃到':f[2]}</span></button>`;
const foodHTML=id=>{const[,n,en,ar,x,al]=FD[id],e=st.eat[id];return`${pic('f:'+id,n)}<p class="m">${en}　<bdi lang="ar" dir="rtl">${ar}</bdi></p><p>${x}</p>${al?`<p class="gf al">常有：${al}</p>`:''}<button class="btn wide ${e?'alt':'gob'}" data-eat="${id}">${e?'取消「吃到了」':'吃到了'}</button>${e?`<h2 class="gh sg">味道</h2>${pills('eat:'+id,e.r,RATE.map((t,i)=>[i+1,t]),'味道')}<h2 class="gh sg">記一句</h2><textarea class="grp memo" data-eatn="${id}" aria-label="${n}的筆記" placeholder="在哪裡吃的、和誰一起">${esc(e.n||'')}</textarea>`:''}`};
const cupList=()=>{const c=cups();return c.length?`<ul class="grp cups">${c.map(k=>{const o=st.cup[k],d=DR[o.k]||DR.other;return`<li><div class="cell">${IM['c:'+o.k]?`<img class="th" src="img/${IM['c:'+o.k].f}" width="64" height="64" alt="">`:''}<span class="tx"><b>${d[1]}${o.s?`，${o.s}`:''}</b><span>${[md(o.d),esc(o.p||''),o.r?RATE[o.r-1]:''].filter(Boolean).join('，')}</span>${o.n?`<span class="d">${esc(o.n)}</span>`:''}</span><button class="del" data-delcup="${k}" aria-label="刪除這一筆：${d[1]}">刪除</button></div></li>`}).join('')}</ul>`:'<p class="gf">還沒有記錄。喝完第一杯，從上面加進來。</p>'};
const cupForm=()=>{const f=st.f;return`<h2 class="gh">喝了什麼</h2><div class="dr">${TB.cup.drinks.map(([k,n])=>`<button data-pill="cup.k" data-v="${k}" aria-pressed="${f['cup.k']==k}">${IM['c:'+k]?`<img src="img/${IM['c:'+k].f}" width="100" height="100" alt="">`:`<i>${ic('<path d="M12 5v14M5 12h14"/>')}</i>`}<span>${n}</span></button>`).join('')}</div>${f['cup.k']&&DR[f['cup.k']][4]?`<p class="gf" role="status">${DR[f['cup.k']][2]} <bdi lang="ar" dir="rtl">${DR[f['cup.k']][3]}</bdi>，${DR[f['cup.k']][4]}</p>`:''}<h2 class="gh sg">甜度</h2>${pills('cup.s',f['cup.s'],TB.cup.sweet.map(x=>[x[0],x[0]]),'甜度')}<h2 class="gh sg">喜歡嗎</h2>${pills('cup.r',f['cup.r'],RATE.map((t,i)=>[i+1,t]),'喜歡程度')}<div class="grp sg2"><label class="cell col"><span class="k">在哪裡</span><input data-f="cup.p" value="${esc(f['cup.p'])}" placeholder="市集的老咖啡館" enterkeyhint="done"></label><label class="cell col"><span class="k">記一句</span><input data-f="cup.n" value="${esc(f['cup.n'])}" placeholder="旁邊的人教我怎麼喝" enterkeyhint="done"></label></div><button class="btn wide gob" data-addcup>記下這一杯</button>`};
let pq=[];const papRes=()=>{const n=pq.filter(x=>x!=null).length,Q=TB.papyrus;if(n<Q.q.length)return`<p class="gf">還有 ${Q.q.length-n} 項沒看。</p>`;const r=pq[0]=='n'?Q.no:pq[0]=='y'&&!pq.includes('n')&&pq.filter(x=>x=='y').length>2?Q.ok:Q.mid;return`<div class="grp res"><b>${r[0]}</b><p>${r[1]}</p></div><button class="btn wide alt" data-papre>換一張再看一次</button>`};
const papQ=()=>TB.papyrus.q.map(([t,x],i)=>`<li class="grp"><div class="cell"><span class="tx"><b><span class="num">${i+1}</span>${t}</b><span class="d">${x}</span></span></div>${pills('pap:'+i,pq[i],[['y','是'],['n','不是'],['u','看不出來']],t)}</li>`).join('');
const vTable=k=>{const T=k=='table'?TB:TB[k],hd=head(T.title,T.sub);
if(k=='table')return`${hd}<div class="p">${grp('吃',eatLk()+lk('#/gods/ancient','x:bread',TB.ancient.title,TB.ancient.sub))}${grp('喝',lk('#/gods/cup','c:ahwa',TB.cup.title,cups().length?`已記下 ${cups().length} 杯`:TB.cup.sub))}${grp('逛市集',lk('#/gods/papyrus','y:light',TB.papyrus.title,TB.papyrus.sub)+`<a class="cell" href="#/gods/food"><span class="tx"><b>會幾句話</b><span>打招呼、問價錢</span></span>${chev}</a>`)}</div>`;
if(k=='eat')return`${hd}<div class="p"><progress id="ep" max="${FOOD.length}" value="${eaten()}" aria-label="收集進度"></progress><p class="gf" id="ec">目前 ${eaten()}／${FOOD.length}</p><section><h2 class="gh">吃之前</h2><div class="grp warn">${txt(T.warn)}</div>${srcP(T.warnSrc)}<details class="grp ask"><summary>${T.askT}</summary><p class="gf">${T.askNote}</p>${T.askList.map(([z,a])=>`<p class="ar"><span>${z}</span><bdi lang="ar" dir="rtl">${T.ask} ${a}</bdi></p>`).join('')}</details></section>${T.groups.map(([h,a])=>`<section><h2 class="gh">${h}</h2><div class="alb eat">${a.map(foodBtn).join('')}</div></section>`).join('')}${srcP(T.src)}</div>`;
if(k=='ancient')return`${hd}<div class="p"><p class="gf">${T.note}</p>${T.items.map(([n,i,a,b,c,r])=>`<article class="grp card anc">${pic(i,n)}<div class="cell"><span class="tx"><b>${n}</b><span class="d">${a}</span><span class="d"><i>今天</i>${b}</span><span class="d"><i>這趟在哪裡看</i>${c}</span><span class="sr">來源：${srcs(r)}</span></span></div></article>`).join('')}</div>`;
if(k=='cup')return`${hd}<div class="p"><section><h2 class="gh">${T.howT}</h2><div class="grp swt">${T.sweet.map(([z,e,a])=>`<div class="cell"><b>${z}</b><span>${e}</span><bdi lang="ar" dir="rtl">${a}</bdi></div>`).join('')}</div><p class="gf">${T.how}${T.fact}</p>${srcP(T.src)}</section><section id="cf">${cupForm()}</section><section><h2 class="gh">喝過的</h2><div id="cl">${cupList()}</div></section>${noSave()}</div>`;
return`${hd}<div class="p"><p class="lead">${T.intro}</p><div class="two2">${pic('y:light','紙莎草對著光')}${pic('y:cut','切紙莎草的莖')}</div><ol class="see pq" id="pq">${papQ()}</ol><div id="pr" aria-live="polite">${papRes()}</div><p class="gf">${T.note}</p>${srcP(T.src)}</div>`};
/* 工具 */
const pkText=()=>`已準備 ${Object.keys(st.pack).length}／${packing.reduce((n,p)=>n+p[1].length,0)} 項`;
const T={
sos:()=>['緊急聯絡','走散時留在原地，先打給領隊',`${grp('我的聯絡人',fld('c.leader','領隊','姓名與電話')+fld('c.tw','台灣聯絡人','姓名與電話')+fld('c.ins','旅遊保險','公司與保單號碼'),'只存在這支手機。')}${noSave()}${grp(office.name,`<a class="cell red" href="tel:${office.sos}"><span class="li">${ic(I.phone)}</span><span class="tx"><b class="pl">${office.sosT}</b><span>急難專線，重大事件才撥</span></span></a><a class="cell" href="tel:${office.tel}"><span class="li">${ic(I.phone)}</span><span class="tx"><b class="pl">${office.telT}</b><span>${office.hours}</span></span></a><a class="cell" href="mailto:${office.mail}"><span class="tx"><b class="pl">${office.mail}</b></span></a>`,office.addr)}`],
flights:()=>['航班','都是當地時間，以航空公司公告為準',flights.map(f=>{const a=f[2].split(' '),b=f[3].split(' ');return`<div class="grp bp"><p><b>${f[1]}</b><span>${f[0]}</span></p><div><span><small>${a[0]}</small><b>${a[1]}</b></span>${ic(I.plane)}<span><small>${b[0]}</small><b>${b[1]}</b></span></div></div>`}).join('')],
pack:()=>['打包清單',`<span id="pk">${pkText()}</span>`,packing.map(([h,a],i)=>grp(h,a.map((x,j)=>`<label class="cell"><span class="tx">${x}</span><input type="checkbox" data-pack="${i}:${j}" ${st.pack[i+':'+j]?'checked':''}></label>`).join(''))).join('')],
info:()=>['實用資訊','行李、小費、穿著與回台規定',info.map(([h,a])=>grp(h,txt(a))).join('')],
offline:()=>['離線使用','出發前用飛航模式測一次',`<div class="grp"><div class="cell" data-off>${offText()}</div></div>${standalone()?'':grp('加到主畫面',txt(['1. 用 Safari 開這個網址。','2. 點分享按鈕，選「加入主畫面」。','3. 有網路時，從主畫面圖示打開，停在畫面上等圖片存完。${BK.size}，建議用 Wi-Fi。']))}${grp('測試',txt(['開飛航模式並關掉 Wi-Fi，把旅遊書從背景滑掉，再從圖示打開。能看到照片就沒問題。']))}`],
backup:()=>['備份筆記','筆記和時間只存在這支手機',`<p class="lead">刪掉主畫面圖示，內容可能會一起消失，建議偶爾匯出。</p><button class="btn wide" data-export>匯出文字</button><div id="ex"></div>`],
credits:()=>['圖片與地圖來源','Wikimedia Commons 與開放地圖資料',`<p class="lead">景點地圖依 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> 的資料繪製，採 ODbL 授權。路線圖的海岸與河道來自 Natural Earth。</p><p class="lead">圖片已裁切、縮小並重新壓縮，連結需連網開啟。採 CC BY-SA 授權的圖片，縮小後的版本也依相同授權提供。</p><div class="grp">${[...new Map(Object.values(IM).map(i=>[i.f,i])).values()].map(i=>`<div class="cell cr"><img src="img/${i.f}" width="48" height="48" alt="" loading="lazy"><span class="tx">${cred(i)}</span></div>`).join('')}</div>`]};
const vTools=k=>{if(T[k]){const[t,s,h]=T[k]();return{title:t,html:head(t,s)+`<div class="p">${h}</div>`}}
return{root:1,title:'工具',html:`${head('工具','旅途中的行囊')}<div class="p">${grp('',link('#/tools/sos','phone','緊急聯絡','領隊、保險與駐外單位','red'))}${grp('出發前',link('#/tools/pack','bag','打包清單',pkText())+link('#/tools/offline','cloud','離線使用',off=='ok'?'已存到這支手機':'還沒存好'))}${grp('旅途中',link('#/tools/flights','plane','航班','6 段航程')+link('#/tools/info','info','實用資訊','行李、小費、穿著、退稅'))}${grp('其他',link('#/tools/backup','share','備份筆記')+link('#/tools/credits','photo','圖片與地圖來源'))}</div>`}};
function exportText(){let o=BK.exportTitle+'\n';for(const d of days){const w=['wake','bf','meet'].map((k,i)=>st.f[`d${d.d}.${k}`]&&['晨喚','早餐','集合'][i]+' '+st.f[`d${d.d}.${k}`]).filter(Boolean).join('、'),n=st.f[`d${d.d}.note`];if(w||n)o+=`\n第 ${d.d} 天 ${md(d.date)} ${d.title}\n${[w,n].filter(Boolean).join('\n')}\n`}
for(const s of sites){const n=st.f['s.'+s.id];if(n)o+=`\n${s.name}\n${n}\n`}
const c=[['c.leader','領隊'],['c.tw','台灣聯絡人'],['c.ins','保險']].filter(([k])=>st.f[k]).map(([k,l])=>`${l}：${st.f[k]}`).join('\n');if(c)o+=`\n聯絡\n${c}\n`;
const fv=sites.filter(s=>st.fav[s.id]).map(s=>s.name).join('、'),se=sites.filter(s=>isDone(s.id)).map(s=>s.name+(st.done[s.id]=='-'?'':`（${md(st.done[s.id])}）`)).join('、');if(fv)o+=`\n收藏：${fv}\n`;if(se)o+=`\n走完：${se}\n`;
const ea=FOOD.filter(f=>st.eat[f[0]]).map(f=>{const e=st.eat[f[0]];return`${f[1]}（${md(e.d)}${e.r?'，'+RATE[e.r-1]:''}）${e.n?' '+e.n:''}`}).join('\n');if(ea)o+=`\n吃到了\n${ea}\n`;
const cu=cups().reverse().map(k=>{const c=st.cup[k];return[md(c.d),(DR[c.k]||DR.other)[1]+(c.s?`（${c.s}）`:''),c.p,c.r?RATE[c.r-1]:'',c.n].filter(Boolean).join('，')}).join('\n');if(cu)o+=`\n喝一杯\n${cu}\n`;return o}
/* 導覽：每個分頁各有自己的路徑堆疊與捲動位置 */
const tabs=['day','sites','map','gods','tools'],stacks={},pos={};let tab='day',trail=[],cur='',mode='';
const norm=h=>{h=h||'';if(!/^#\/(day|sites|site|map|gods|tools|credits)/.test(h)||h=='#/day/0'||h=='#/day')return'#/day/'+curDay();return h=='#/credits'?'#/tools/credits':h};
const rootTab=h=>{const[,v,a]=h.split('/');return v=='site'||TBP.includes(a)?null:v};
const isRoot=h=>/^#\/(day\/\d+|sites|map|gods|tools)$/.test(h);
const view=h=>{const[,v,a]=h.split('/');return v=='site'?vSite(a):v=='sites'?vSites():v=='map'?vMap():v=='gods'?vGods(a):v=='tools'?vTools(a):vDay(+a||curDay())};
function render(){const h=norm(location.hash),k=()=>tab+h;if(cur)pos[cur]=scrollY;document.querySelectorAll('dialog').forEach(d=>d.close());
let dir=mode||'push';
if(!mode&&trail.length>1&&trail[trail.length-2]==h)dir='swipe';
if(dir=='swipe'||dir=='back')trail.pop();else if(dir=='replace')trail[trail.length-1]=h;else if(trail[trail.length-1]!=h)trail.push(h);
if(dir=='swipe'&&!rootTab(h)){const o=tabs.find(n=>stacks[n]?.at(-1)==h);if(o)tab=o}
if(dir!='tab'){const rt=rootTab(h);if(isRoot(h)){if(rt!=tab)dir='tab';tab=rt;stacks[tab]=[h]}else{let s=stacks[tab];if(rt&&rt!=tab){tab=rt;s=stacks[tab]}if(!s)s=stacks[tab]=[tab=='day'?'#/day/'+curDay():'#/'+tab];const i=s.lastIndexOf(h);if(i>=0)s.length=i+1;else s.push(h)}}
const s=stacks[tab]||(stacks[tab]=[h]),up=s[s.length-2];const m=/^#\/day\/(\d+)/.exec(s[0]);vSite.day=m?+m[1]:0;
const x=view(h);main.innerHTML=x.html;document.title=x.title+'｜'+BK.title;
$('.nb').innerHTML=`<span class="l">${up?`<button data-back aria-label="返回${view(up).title}">${ic(I.back)}<span>${view(up).title}</span></button>`:''}</span><b aria-hidden="true">${x.title}</b><span class="r">${x.act||''}</span>`;
document.querySelectorAll('nav.tabs a').forEach(e=>e.dataset.t==tab?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current'));
const r=$('.days [aria-current]');if(r)r.parentNode.scrollLeft=r.offsetLeft-r.parentNode.clientWidth/2+29;
if(h=='#/map'&&cy>=0)$(`[data-city="${cy}"]`).classList.add('on');
main.classList.remove('push','back');if(cur&&(dir=='push'&&!isRoot(h)||dir=='back')){void main.offsetWidth;main.classList.add(dir)}
cur=k();scrollTo(0,dir=='replace'||dir=='push'&&!isRoot(h)?0:pos[cur]||0);mode='';bar();main.focus({preventScroll:true})}
const bar=()=>{const e=main.querySelector('h1');$('.nb').classList.toggle('on',!!e&&e.getBoundingClientRect().bottom<$('.nb').offsetHeight+4)};
addEventListener('scroll',bar,{passive:true});addEventListener('hashchange',render);main.addEventListener('animationend',()=>main.classList.remove('push','back'));
const go=(h,m)=>{if(norm(location.hash)==h){mode='';return}mode=m;if(m=='replace'||m=='back')location.replace(h);else location.hash=h};
function back(){const s=stacks[tab],up=s[s.length-2];if(!up)return;if(trail[trail.length-2]==up){mode='back';history.back()}else{trail.splice(-1,0,up);go(up,'back')}}
document.addEventListener('click',e=>{const t=s=>e.target.closest(s);let b;
if(b=t('nav.tabs a')){e.preventDefault();const n=b.dataset.t,s=stacks[n];if(n==tab){if(s.length>1){s.length=1;go(s[0],'push')}else if(scrollY>4)scrollTo({top:0,behavior:calm.matches?'auto':'smooth'});else if(n=='day')go('#/day/'+curDay(),'replace')}else{const h=s?s[s.length-1]:n=='day'?'#/day/'+curDay():'#/'+n;pos[cur]=scrollY;cur='';tab=n;stacks[n]=s||[h];go(h,'tab')}}
else if(t('[data-back]'))back();
else if(b=t('[data-day]'))go('#/day/'+b.dataset.day,'replace');
else if(b=t('[data-now]')){const id=location.hash.split('/')[2],w=$('.hw');now[id]=+b.dataset.now;w.outerHTML=hero(id);$(`[data-now="${now[id]}"]`).focus({preventScroll:true})}
else if(b=t('.mapd .pin'))selPin(+b.dataset.n);else if(b=t('[data-pin]'))selPin(+b.dataset.pin);else if(b=t('[data-zoom]'))MZ?.zoom(+b.dataset.zoom);
else if(b=t('[data-map]')){const p=t('.pin');openMap(b.dataset.map,b.dataset.at?+b.dataset.at:p?+p.dataset.n:0,b)}
else if(b=t('[data-img]'))openImg(b.dataset.img,b);else if(b=t('[data-god]'))openGod(b.dataset.god,b);else if(b=t('[data-king]'))openKing(b.dataset.king,b);
else if(b=t('[data-food]')){const f=FD[b.dataset.food];sheet(f[1],foodHTML(f[0]),b,'food')}
else if(b=t('[data-eat]')){const id=b.dataset.eat,sb=b.closest('.sb');if(st.eat[id]){if((st.eat[id].n||st.eat[id].r)&&b.dataset.sure!='1'){b.dataset.sure='1';b.textContent='會刪掉這道菜的筆記，再按一次確定';return}delete st.eat[id]}else{st.eat[id]={d:todayStr()};toast('收進收集冊')}save();sb.innerHTML=foodHTML(id);sb.querySelector('[data-eat]').focus({preventScroll:true});const g=$(`[data-food="${id}"]`);if(g)g.outerHTML=foodBtn(FD[id]);if($('#ep')){$('#ep').value=eaten();$('#ec').textContent=`目前 ${eaten()}／${FOOD.length}`}}
else if(b=t('[data-pill]')){const n=b.dataset.pill,v=b.dataset.v,on=b.getAttribute('aria-pressed')=='true';if(n.startsWith('eat:')){const e=st.eat[n.slice(4)];if(on)delete e.r;else e.r=+v;save()}else if(n.startsWith('pap:')){pq[n.slice(4)]=on?null:v;$('#pr').innerHTML=papRes()}else{if(on)delete st.f[n];else st.f[n]=v;save();if(n=='cup.k'){$('#cf').innerHTML=cupForm();$(`[data-pill="cup.k"][data-v="${v}"]`).focus({preventScroll:true});return}}b.parentNode.querySelectorAll('[data-pill]').forEach(x=>x.setAttribute('aria-pressed',x==b&&!on))}
else if(t('[data-addcup]')){const f=st.f;if(!f['cup.k'])return toast('先選喝了什麼');let k=Date.now();while(st.cup[k])k++;const o={k:f['cup.k'],d:todayStr()};if(f['cup.s'])o.s=f['cup.s'];if(f['cup.r'])o.r=+f['cup.r'];if(f['cup.p'])o.p=f['cup.p'];if(f['cup.n'])o.n=f['cup.n'];st.cup[k]=o;['k','s','r','p','n'].forEach(x=>delete f['cup.'+x]);save();$('#cf').innerHTML=cupForm();$('#cl').innerHTML=cupList();toast('記下了')}
else if(b=t('[data-delcup]')){if(b.dataset.sure!='1'){b.dataset.sure='1';b.textContent='確定刪除';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='刪除'}},4000);return}delete st.cup[b.dataset.delcup];save();$('#cl').innerHTML=cupList()}
else if(t('[data-papre]')){pq=[];$('#pq').innerHTML=papQ();$('#pr').innerHTML=papRes();$('#pq').scrollIntoView({block:'center'})}
else if(b=t('[data-close]'))shut(b.closest('dialog'));
else if(b=t('[data-fav]')){const on=flip(st.fav,b.dataset.fav);b.setAttribute('aria-pressed',on);toast(on?'已收藏':'已取消收藏')}
else if(b=t('[data-tour]'))openTour(b.dataset.tour,b,b.dataset.at?+b.dataset.at:-1);
else if(b=t('[data-seg]')){const i=+b.dataset.seg,g=b.parentNode;g.style.setProperty('--i',i);g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',x==b));if($('#sb')){const id=location.hash.split('/')[2];segs[id]=i;$('#sb').innerHTML=siteBody(S[id]);const top=g.getBoundingClientRect().top-$('.nb').offsetHeight;if(top<=8)scrollTo(0,$('#sb').getBoundingClientRect().top+scrollY-$('.nb').offsetHeight-g.offsetHeight-12)}else{ar=i;$('#hits').innerHTML=hitHTML()}}
else if(b=t('[data-city]'))pick(b);
else if(t('[data-export]')){$('#ex').innerHTML=`<textarea readonly class="grp memo" style="min-height:200px" aria-label="匯出的文字">${esc(exportText())}</textarea>${navigator.share?'<button class="btn wide alt" data-share>分享或存到備忘錄</button>':'<p class="gf">長按全選後複製。</p>'}`}
else if(t('[data-share]'))navigator.share({title:BK.exportTitle,text:exportText()}).catch(()=>{})});
function pick(b){cy=+b.dataset.city;document.querySelectorAll('[data-city]').forEach(x=>x.classList.toggle('on',x==b));$('#city').innerHTML=cityHTML()}
document.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-city]');if(b&&(e.key=='Enter'||e.key==' ')){e.preventDefault();pick(b)}const g=e.target.closest?.('[data-seg]');if(g&&/^Arrow(Left|Right)$/.test(e.key)){const n=e.key=='ArrowLeft'?g.previousElementSibling:g.nextElementSibling;n?.focus();n?.click()}if(e.target.id=='q'&&e.key=='Enter')e.target.blur()});
document.addEventListener('input',e=>{const t=e.target;if(t.id=='q'){q=t.value;$('#hits').innerHTML=hitHTML()}else if(t.dataset.eatn){const e=st.eat[t.dataset.eatn];if(t.value)e.n=t.value;else delete e.n;save()}else if(t.dataset.f){if(t.value)st.f[t.dataset.f]=t.value;else delete st.f[t.dataset.f];save()}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.chk){const[id]=d.chk.split(':');if(flip(st.chk,d.chk)){delete st.skip[d.chk];save()}const nu=settle(S[id],todayStr());refresh(id);TR?.sync();if(nu&&!TR){document.querySelector('dialog.mapd')?.close();openTour(id,$('.gob'),'end')}}if(d.pack){flip(st.pack,d.pack);$('#pk').textContent=pkText()}});
/* 隔天重新打開時換到當天 */
let last=todayStr();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&todayStr()!=last){last=todayStr();if(tab=='day'&&stacks.day.length==1)go('#/day/'+curDay(),'replace')}});
history.scrollRestoration='manual';render();
