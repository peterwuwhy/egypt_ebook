// 簡化示意圖。n(x,y,編號) 對應觀看重點的編號
const n=(x,y,k)=>`<g class="pin" data-n="${k}"><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y+4.5}">${k}</text></g>`;
const r=(x,y,w,h,c='rm')=>`<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const t=(x,y,s,a='middle')=>`<text class="lb" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
const cols=(x0,y0,nx,ny,dx,dy,R=2.6)=>{let s='';for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)s+=`<circle class="col" cx="${x0+i*dx}" cy="${y0+j*dy}" r="${R}"/>`;return s};
const pylon=(y,w=200,gap=26,h=18)=>`<path class="wl" d="M${160-w/2} ${y}h${(w-gap)/2}v${-h}h${-(w-gap)/2}z M${160+gap/2} ${y}h${(w-gap)/2}v${-h}h${-(w-gap)/2}z"/>`;
const svg=(h,b,label)=>`<svg viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${b}</svg>`;
// 古夫：以公尺換算，北方在右
const K=1.22,cx=160,gy=196,X=m=>(cx+m*K).toFixed(1),Y=m=>(gy-m*K).toFixed(1),P=a=>a.map(([x,y])=>X(x)+','+Y(y)).join(' ');
const khufu=svg(262,
`<rect class="ground" x="0" y="${gy}" width="320" height="66"/><polygon class="mass" points="${P([[-115,0],[0,146.6],[115,0]])}"/>
<polyline class="ps" points="${P([[101.7,17],[76.6,4.5],[7.7,-29.8],[-1,-29.8]])}"/><rect class="void" x="${X(-15)}" y="${Y(-27)}" width="17" height="6"/>
<polyline class="ps" points="${P([[110,6.5],[77,5]])}" stroke-dasharray="3 2"/><polyline class="ps" points="${P([[76.6,4.5],[41.7,21.9],[0,21.3]])}"/><rect class="void" x="${X(-3)}" y="${Y(27)}" width="7" height="7"/>
<polygon class="void" points="${P([[41.7,21.9],[-0.4,42.9],[-0.4,51.5],[41.7,30.4]])}"/><polyline class="ps" points="${P([[-0.4,43],[-7,43]])}"/><rect class="void" x="${X(-12.5)}" y="${Y(49)}" width="7" height="7.4"/>
${[52,55,58,61].map(m=>`<line class="ps" x1="${X(-12.5)}" x2="${X(-7)}" y1="${Y(m)}" y2="${Y(m)}"/>`).join('')}
${t(X(-34),Y(24),'王后墓室')}${t(X(-34),+Y(-30)+4,'地下墓室')}${t(286,150,'原始入口')}${t(292,250,'北 →')}
${n(302,188,1)}${n(+X(66)+8,+Y(18)-2,2)}${n(+X(26),+Y(56),3)}${n(+X(-26),+Y(48),4)}`,'古夫金字塔剖面示意圖');
export default{khufu};
