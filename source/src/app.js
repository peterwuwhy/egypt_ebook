const {sites,sources,trip,diagrams,routeMap,buildDate}=G;
const {days,cities,packing,info,flights,gods,quick,kings,office}=trip;
const S=Object.fromEntries(sites.map(s=>[s.id,s]));
const $=q=>document.querySelector(q),main=$('main');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 儲存 */
const KEY='egypt-guide-v1';let saveOK=true,st={fav:{},seen:{},chk:{},pack:{},f:{}};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o=='object')for(const k in st)if(o[k]&&typeof o[k]=='object')st[k]=o[k]}catch(e){}
try{localStorage.setItem(KEY+'-t','1');localStorage.removeItem(KEY+'-t')}catch(e){saveOK=false}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));saveOK=true}catch(e){saveOK=false}};
const flip=(o,k)=>{if(o[k])delete o[k];else o[k]=1;save();return!!o[k]};
/* 日期 */
const wd=d=>'日一二三四五六'[new Date(d+'T12:00').getDay()];
const pad=n=>String(n).padStart(2,'0');
const todayStr=()=>{const n=new Date();return`${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())}`};
const curDay=()=>{const t=todayStr();if(t<days[0].date)return 1;if(t>days[14].date)return 15;return days.find(d=>d.date==t).d};
const md=d=>{const[,m,x]=d.split('-');return`${+m}/${+x}`};
/* 離線狀態 */
let off='wait';const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const offText=()=>off=='ok'?`<span class="st-ok">已存到這支手機，沒有網路也能開。</span>`:off=='wait'?'正在存到手機，請保持連線…':`<span class="st-no">還沒存好。請連上網路後重新打開一次。</span>`;
function setOff(v){off=v;document.querySelectorAll('[data-off]').forEach(e=>e.innerHTML=offText());const b=$('[data-setup]');if(b)b.hidden=off=='ok'&&standalone()}
async function checkOff(){try{const c=await caches.open('egypt-'+G.version);setOff(await c.match('./index.html')?'ok':'no')}catch(e){setOff('no')}}
if('serviceWorker'in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(checkOff).catch(checkOff);setTimeout(()=>off=='wait'&&checkOff(),15000);navigator.storage?.persist?.().catch(()=>{})}else off='no';
/* 元件 */
const starI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/></svg>';
const star=id=>`<button class="star" data-fav="${id}" aria-pressed="${!!st.fav[id]}" aria-label="收藏${S[id].name}">${starI}</button>`;
const row=s=>`<li><a class="go ${st.seen[s.id]?'seen':''}" href="#/site/${s.id}"><b>${s.name}</b><span>${s.line}</span></a>${star(s.id)}</li>`;
const list=a=>`<ul class="list">${a.map(row).join('')}</ul>`;
const bl=a=>`<ul class="b">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const fld=(k,l,t='text')=>`<label>${l}<input type="${t}" data-f="${k}" value="${esc(st.f[k])}" autocomplete="off"></label>`;
const noSave=()=>saveOK?'':'<p class="st-no">目前的瀏覽模式不允許儲存，填寫的內容關掉就會消失。請改從主畫面圖示開啟。</p>';
/* 頁面 */
function vDay(n){const d=days[n-1]||days[0],t=todayStr();
return{tab:'day',title:`第 ${d.d} 天`,html:`<header class="sky"><div class="daynum">第 ${d.d} 天　${md(d.date)}（${wd(d.date)}）${d.date==t?'　今天':''}</div><h1>${d.title}</h1><div class="en">${d.en}</div></header>
<div class="rod" role="group" aria-label="選擇日期">${days.map(x=>`<button data-day="${x.d}" class="${x.date==t?'today':''}" ${x.d==d.d?'aria-current="true"':''} aria-label="第 ${x.d} 天，${md(x.date)}">${x.d}<small>${md(x.date)}</small></button>`).join('')}</div>
<div class="p"><div class="note" data-setup ${off=='ok'&&standalone()?'hidden':''}><span data-off>${offText()}</span>${standalone()?'':' 還沒加到主畫面？看<a href="#/tools">工具裡的安裝步驟</a>。'}</div>
<p class="note">${d.note}</p>
<div class="fields">${fld(`d${d.d}.wake`,'晨喚','time')}${fld(`d${d.d}.bf`,'早餐','time')}${fld(`d${d.d}.meet`,'集合','time')}</div>${noSave()}
${d.sites.length?`<h2>今天的景點</h2>${list(d.sites.map(i=>S[i]))}`:''}
${d.acts.length?`<h2>體驗與安全</h2>${bl(d.acts)}`:''}
<h2>交通</h2>${bl(d.move)}
<h2>餐食與住宿</h2><dl><dt>早餐</dt><dd>${d.meals[0]}</dd><dt>午餐</dt><dd>${d.meals[1]}</dd><dt>晚餐</dt><dd>${d.meals[2]}</dd><dt>住宿</dt><dd>${d.hotel}</dd></dl>
<h2>我的筆記</h2><textarea data-f="d${d.d}.note" aria-label="第 ${d.d} 天的筆記" placeholder="房號、導遊說的故事、想記住的事">${esc(st.f[`d${d.d}.note`])}</textarea>
<div class="pager">${d.d>1?`<a class="btn alt" href="#/day/${d.d-1}">第 ${d.d-1} 天</a>`:'<span></span>'}${d.d<15?`<a class="btn" href="#/day/${d.d+1}">第 ${d.d+1} 天</a>`:''}</div></div>`}}
const areas=['全部','收藏','還沒看','開羅周邊','沙漠','亞斯文一帶','路克索一帶','紅海'];
const areaOf={開羅:3,吉薩:3,沙卡拉:3,達舒爾:3,西部沙漠:4,亞斯文:5,阿布辛貝:5,孔翁波:5,艾德芙:5,伊斯納:6,路克索:6,路克索西岸:6,基納:6,虎加達:7};
let q='',ar=0;
function hits(){const k=q.trim().toLowerCase();return sites.filter(s=>(ar==0||ar==1&&st.fav[s.id]||ar==2&&!st.seen[s.id]||areaOf[s.city]==ar)&&(!k||JSON.stringify([s.name,s.en,s.city,s.line,s.see,s.story,s.myth]).toLowerCase().includes(k)))}
const hitHTML=()=>{const h=hits();return h.length?list(h):`<p>${ar==1&&!q?'還沒有收藏。點景點右邊的星星就會出現在這裡。':'找不到符合的景點。換個關鍵字，或選「全部」。'}</p>`};
const vSites=()=>({tab:'sites',title:'景點',html:`<div class="search"><h1>景點</h1><input type="search" id="q" value="${esc(q)}" placeholder="搜尋景點、法老、神祇" aria-label="搜尋景點、法老、神祇"></div><div class="chips" role="group" aria-label="篩選">${areas.map((a,i)=>`<button data-ar="${i}" aria-pressed="${i==ar}">${a}</button>`).join('')}</div><div class="p" id="hits">${hitHTML()}</div>`});
function vSite(id){const s=S[id];if(!s)return vSites();
return{tab:'sites',title:s.name,html:`<header class="sky"><div><a class="back" href="#/day/${s.days[0]}">回第 ${s.days[0]} 天</a></div><h1>${s.name}</h1><div class="en">${s.en}，${s.city}</div></header>
<div class="p"><p class="note" style="font-size:1.12rem">${s.line}</p>
<div><button class="btn alt" data-seen="${id}" aria-pressed="${!!st.seen[id]}">${st.seen[id]?'已看過，取消標記':'標記為已看'}</button><button class="btn alt" data-fav="${id}" data-word aria-pressed="${!!st.fav[id]}">${st.fav[id]?'取消收藏':'收藏'}</button></div>
<h2>到現場看什麼</h2>${s.plan?`<figure class="dg">${diagrams[s.plan]}</figure><figcaption style="font-size:.88rem;color:var(--mut)">簡化示意圖，比例與細節僅供找位置。黃色數字對應下面的重點。</figcaption>`:''}
<ul class="see">${s.see.map(([t,w,x,n],i)=>`<li><label><input type="checkbox" data-chk="${id}:${i}" ${st.chk[id+':'+i]?'checked':''}><span>${n?`<span class="num">${n}</span>`:''}<b>${t}</b><span class="w">${w}</span>${x}</span></label></li>`).join('')}</ul>
<h2>歷史故事</h2>${s.story.map(p=>`<p>${p}</p>`).join('')}
${s.myth?`<div class="myth"><h3>傳說與爭議</h3><p>${s.myth}</p></div>`:''}
${s.fix?`<div class="fix"><h3>和行程資料不同的地方</h3><p>${s.fix}</p></div>`:''}
<div class="warn"><h2>現場提醒</h2>${bl(s.tips)}</div>
<h2>我的筆記</h2><textarea data-f="s.${id}" aria-label="${s.name}的筆記">${esc(st.f['s.'+id])}</textarea>${noSave()}
<div class="src">${s.src.length?`查證過的來源（${buildDate}，需連網開啟）：<br>${s.src.map(k=>`<a href="${sources[k][1]}" target="_blank" rel="noopener">${sources[k][0]}</a>`).join('<br>')}<br>其餘內容依埃及學常見說法整理，未逐條查證。`:'這一頁依常見說法整理，沒有逐條查證來源。'}</div></div>`}}
let cy=-1;
const cityHTML=()=>{if(cy<0)return'<p>點地圖上的城市，看那裡的景點。</p>';const c=cities[cy];return`<h2>${c[0]}</h2>${list(sites.filter(s=>c[3].includes(s.city)))}`};
const vMap=()=>({tab:'map',title:'路線',html:`<div class="p" style="padding-top:calc(18px + env(safe-area-inset-top));padding-bottom:12px"><h1>路線</h1></div>${routeMap}<div class="key"><span><i></i>車</span><span><i class="d"></i>飛機</span><span><i class="n"></i>尼羅河（河輪段：亞斯文到路克索）</span></div><div class="p" id="city">${cityHTML()}</div>`});
const sun=(x=32,y=18,r=9)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e8ad33"/>`,W='fill="#fff"',F='fill="#58c3c9"',N='fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
const falcon=`<path ${W} d="M18 56V44q0-16 16-16 10 0 14 9l-6 3q-2 6-8 6v10z"/><circle cx="35" cy="36" r="2.4" fill="#14263b"/>`,face=`<path ${W} d="M20 56V42q0-14 13-14 11 0 11 11l3 5h-3v5h-8v7z"/>`;
const hats={ra:falcon+sun(),amun:face+`<path ${F} d="M22 28V6q5-3 8 0v22zM33 28V6q5-3 8 0v22z"/>`,osiris:face+`<path ${W} d="M24 27q0-14 8-22 8 8 8 22z"/><path ${F} d="M22 27q-6-10 0-19 3 9 2 19zM42 27q6-10 0-19-3 9-2 19z"/>`,isis:face+`<path fill="#e8ad33" d="M24 27V18h8V7h8v20z"/>`,horus:falcon+`<path ${W} d="M26 27q0-12 7-19 6 8 6 19z"/><path fill="#d8573c" d="M22 28h20V9h-3v11H22z"/>`,hathor:face+sun(32,16,8)+`<path ${N} d="M21 6q0 20 11 20T43 6"/>`,seth:`<path ${W} d="M18 56V40q0-9 6-12V9h6v16h4V9h6v19q12 4 15 18l-5 1q-5-6-12-6l-2 15z"/><circle cx="35" cy="35" r="2.4" fill="#14263b"/>`,anubis:`<path ${W} d="M18 56V38L22 8l8 16 6-14 4 18 16 9-2 5H38l-2 14z"/><circle cx="37" cy="31" r="2.4" fill="#14263b"/>`,thoth:`<path ${W} d="M18 56V36q0-14 14-14 9 0 12 7 10 5 13 22-8-13-17-13-4 0-4 18z"/><circle cx="35" cy="30" r="2.4" fill="#14263b"/>`,sobek:`<path ${W} d="M12 56V40q0-10 12-10l32 6v4l-4 3-3-3-3 4-3-4-3 4-3-3-3 5v10z"/><circle cx="25" cy="36" r="2.4" fill="#14263b"/><path ${F} d="M18 28V8q4-3 7 0v20zM27 28V8q4-3 7 0v20z"/>`,maat:face+`<path ${F} d="M31 28V8q8-8 12 0 0 6-5 6l-3 14z"/>`,sekhmet:`<path ${W} d="M16 56V40q0-13 14-13 12 0 14 8l5 6-4 5h-9v10z"/><circle cx="24" cy="29" r="4.5" ${W}/><circle cx="36" cy="36" r="2.4" fill="#14263b"/>`+sun(32,16,9),ptah:face+`<path ${F} d="M20 40q-1-16 13-16 10 0 11 10z"/>`,khonsu:face+`<circle cx="32" cy="14" r="8" ${W}/><path ${N} d="M20 14q2 12 12 12t12-12"/>`};
const vGods=()=>({tab:'gods',title:'認神',html:`<div class="p" style="padding-top:calc(18px + env(safe-area-inset-top))"><h1>認神與法老</h1><p>先看頭上戴什麼，再看是什麼動物的頭。後期神殿常混用頭飾，最準的還是旁邊的名字。</p>
${gods.map(([i,n,e,m,x,s])=>`<div class="god"><svg viewBox="0 0 64 64" aria-hidden="true">${hats[i]}</svg><div><h3>${n} <span>${e}</span></h3><p class="m">${m}</p><p>${x}</p><a href="#/site/${s}">在${S[s].name}找找看</a></div></div>`).join('')}
<h2>看懂牆面</h2><dl>${quick.map(([a,b])=>`<dt style="color:var(--ink);font-weight:700;font-size:1rem">${a}</dt><dd>${b}</dd>`).join('')}</dl>
<h2>重要法老</h2><p>年代都是西元前，各家推算可能差上數十年。</p><table class="kings">${kings.map(([y,n,x,s])=>`<tr><td>${y}</td><td><b>${n}</b><br>${x}。<a href="#/site/${s}">${S[s].name}</a></td></tr>`).join('')}</table></div>`});
const vTools=()=>({tab:'tools',title:'工具',html:`<div class="p" style="padding-top:calc(18px + env(safe-area-inset-top))"><h1>工具</h1>
<h2>離線使用</h2><p data-off>${offText()}</p>${standalone()?'':`<ol><li>用 Safari 開這個網址。</li><li>點分享按鈕，選「加入主畫面」。</li><li>有網路時，從主畫面圖示打開一次，等上面顯示「已存到這支手機」。</li><li>開飛航模式並關掉 Wi-Fi，把它從背景滑掉，再從圖示打開確認。</li></ol>`}
<h2>緊急聯絡</h2><div>${fld('c.leader','領隊姓名與電話')}${fld('c.tw','台灣聯絡人')}${fld('c.ins','保險公司與保單號碼')}</div>${noSave()}
<p><b>${office.name}</b><br>電話 <a href="tel:${office.tel}">${office.telT}</a><br>急難 <a href="tel:${office.sos}">${office.sosT}</a>（急難重大事件才撥）<br>${office.hours}<br><a href="mailto:${office.mail}">${office.mail}</a><br>${office.addr}</p>
<h2>航班</h2><div class="scroll"><table class="fl">${flights.map(f=>`<tr><td>${f[0]}</td><td><b>${f[1]}</b></td><td>${f[2]}<br>${f[3]}</td></tr>`).join('')}</table></div><p>都是當地時間，以航空公司公告為準。</p>
<h2>打包清單</h2><p id="pk">${pkText()}</p>${packing.map(([h,a],i)=>`<details class="pack"><summary>${h}</summary><div>${a.map((x,j)=>`<label><input type="checkbox" data-pack="${i}:${j}" ${st.pack[i+':'+j]?'checked':''}>${x}</label>`).join('')}</div></details>`).join('')}
<h2>實用資訊</h2>${info.map(([h,a])=>`<details><summary>${h}</summary><div>${bl(a)}</div></details>`).join('')}
<h2>備份我的內容</h2><p>筆記和時間只存在這支手機。刪掉主畫面圖示，內容可能會一起消失，建議偶爾匯出。</p><button class="btn" data-export>匯出文字</button><div id="ex"></div></div>`});
function pkText(){const a=packing.reduce((n,p)=>n+p[1].length,0);return`已準備 ${Object.keys(st.pack).length}／${a} 項`}
function exportText(){let o='我的埃及旅行筆記\n';for(const d of days){const w=['wake','bf','meet'].map((k,i)=>st.f[`d${d.d}.${k}`]&&['晨喚','早餐','集合'][i]+' '+st.f[`d${d.d}.${k}`]).filter(Boolean).join('、'),n=st.f[`d${d.d}.note`];if(w||n)o+=`\n第 ${d.d} 天 ${md(d.date)} ${d.title}\n${[w,n].filter(Boolean).join('\n')}\n`}
for(const s of sites){const n=st.f['s.'+s.id];if(n)o+=`\n${s.name}\n${n}\n`}
const c=[['c.leader','領隊'],['c.tw','台灣聯絡人'],['c.ins','保險']].filter(([k])=>st.f[k]).map(([k,l])=>`${l}：${st.f[k]}`).join('\n');if(c)o+=`\n聯絡\n${c}\n`;
const fv=sites.filter(s=>st.fav[s.id]).map(s=>s.name).join('、'),se=sites.filter(s=>st.seen[s.id]).map(s=>s.name).join('、');if(fv)o+=`\n收藏：${fv}\n`;if(se)o+=`\n看過：${se}\n`;return o}
/* 路由 */
const pos={};let cur='';
function render(){const h=location.hash||'#/day/'+curDay(),[,v,a]=h.split('/');if(cur)pos[cur]=scrollY;
const x=v=='site'?vSite(a):v=='sites'?vSites():v=='map'?vMap():v=='gods'?vGods():v=='tools'?vTools():vDay(+a||curDay());
main.innerHTML=x.html;document.title=x.title+'｜埃及旅遊書';
document.querySelectorAll('nav.tabs a').forEach(e=>e.dataset.t==x.tab?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current'));
const r=$('.rod [aria-current]');if(r)r.parentNode.scrollLeft=r.offsetLeft-r.parentNode.offsetLeft-r.parentNode.clientWidth/2+26;
if(v=='map'&&cy>=0)$(`[data-city="${cy}"]`).classList.add('on');
scrollTo(0,v=='sites'||v=='map'||v=='gods'?pos[h]||0:0);cur=h;main.focus({preventScroll:true})}
addEventListener('hashchange',render);
document.addEventListener('click',e=>{const t=s=>e.target.closest(s);let b;
if(b=t('[data-day]'))location.hash='#/day/'+b.dataset.day;
else if(b=t('[data-fav]')){const on=flip(st.fav,b.dataset.fav);b.setAttribute('aria-pressed',on);if('word'in b.dataset)b.textContent=on?'取消收藏':'收藏'}
else if(b=t('[data-seen]')){const on=flip(st.seen,b.dataset.seen);b.setAttribute('aria-pressed',on);b.textContent=on?'已看過，取消標記':'標記為已看'}
else if(b=t('[data-ar]')){ar=+b.dataset.ar;document.querySelectorAll('[data-ar]').forEach(x=>x.setAttribute('aria-pressed',x==b));$('#hits').innerHTML=hitHTML()}
else if(b=t('[data-city]'))pick(b);
else if(t('[data-export]')){const x=exportText();$('#ex').innerHTML=`<textarea readonly style="margin-top:12px;min-height:200px" aria-label="匯出的文字">${esc(x)}</textarea>${navigator.share?'<button class="btn alt" data-share>分享或存到備忘錄</button>':'<p>長按全選後複製。</p>'}`}
else if(t('[data-share]'))navigator.share({title:'我的埃及旅行筆記',text:exportText()}).catch(()=>{})});
function pick(b){cy=+b.dataset.city;document.querySelectorAll('[data-city]').forEach(x=>x.classList.toggle('on',x==b));$('#city').innerHTML=cityHTML()}
document.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-city]');if(b&&(e.key=='Enter'||e.key==' ')){e.preventDefault();pick(b)}});
document.addEventListener('input',e=>{const t=e.target;if(t.id=='q'){q=t.value;$('#hits').innerHTML=hitHTML()}else if(t.dataset.f){if(t.value)st.f[t.dataset.f]=t.value;else delete st.f[t.dataset.f];save()}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.chk)flip(st.chk,d.chk);if(d.pack){flip(st.pack,d.pack);$('#pk').textContent=pkText()}});
/* 隔天重新打開時換到當天 */
let last=todayStr();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&todayStr()!=last){last=todayStr();if(/^#\/day|^$/.test(location.hash)){location.hash='#/day/'+curDay();render()}}});
render();
