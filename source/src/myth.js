// 神話圖像：全部自繪向量，不需連網
const G='#edb84a',W='#fff6df',R='#c4472b',T='#3fb3b0',B='#2f6fb5';
const wing=s=>`<g transform="scale(${s},1)">${[0,1,2].map(r=>Array.from({length:9-r*2},(_,i)=>{const x=17+i*11.5+r*2,y=-7+r*8.5+i*(.5+.18*i);return`<path d="M${x} ${y}q11 1 12.5 ${9-r}q-8 3-13 ${-1}z" fill="${[B,T,R][r]}" stroke="${G}" stroke-width=".8"/>`}).join('')).join('')}<path d="M12-8Q60-13 122 4" fill="none" stroke="${G}" stroke-width="2.4"/></g>`;
const cobra=s=>`<path transform="scale(${s},1)" d="M12 9q9 7 6 15q-1 5 3 6q5 0 4-7q-1-4-4-3" fill="none" stroke="${G}" stroke-width="2.6" stroke-linecap="round"/>`;
const winged=`<g>${wing(1)}${wing(-1)}${cobra(1)}${cobra(-1)}<circle r="16" fill="${R}" stroke="${G}" stroke-width="3"/></g>`;
const scarab=`<g stroke="${G}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M-15-4l-11-9-3-11M15-4l11-9 3-11M-17 6l-13 1-5 9M17 6l13 1 5 9M-13 17l-10 7-2 9M13 17l10 7 2 9" fill="none" stroke-width="3"/><path d="M-13-12q13-9 26 0l3 9h-32z" fill="${T}"/><path d="M-17-3h34q4 28-17 34q-21-6-17-34z" fill="${B}"/><path d="M0-3v34M-11 3q-2 14 7 24M11 3q2 14-7 24" fill="none"/><path d="M-8-15q8-8 16 0l-2 4h-12z" fill="${G}"/></g>`;
const barque=(sun=true)=>`<g stroke-linecap="round" stroke-linejoin="round"><path d="M-74-14q5 30 40 32h68q35-2 40-32q-13 17-42 17h-64q-29 0-42-17z" fill="${G}"/><path d="M-74-14q-2-13 7-18M74-14q2-13-7-18" fill="none" stroke="${G}" stroke-width="4"/><path d="M-70-33l5-6 5 7zM70-33l-5-6-5 7z" fill="${T}"/><path d="M-46 9h92" stroke="${R}" stroke-width="3"/><path d="M-19 3v-28h38v28" fill="none" stroke="${W}" stroke-width="3"/><path d="M-24-25h48l-4-6h-40z" fill="${T}"/>${sun?`<circle cy="-9" r="11" fill="${R}" stroke="${G}" stroke-width="2.4"/>`:''}<path d="M46 3l12 26M-46 3l-8 24" stroke="${W}" stroke-width="2.4"/></g>`;
const star=(x,y,s=1,o=1)=>`<path transform="translate(${x} ${y}) scale(${s})" opacity="${o}" d="M0-8V8M-7.6-2.5L7.6 2.5M7.6-2.5L-7.6 2.5" stroke="${G}" stroke-width="2.2" stroke-linecap="round"/>`;
const hills=(a,b)=>`<path d="M0 190V150q40-6 78-4L118 104l42 42h34l58-60 62 62q40-4 76 4v38z" fill="${a}"/><path d="M0 190v-22q100-14 196-6t194-4v32z" fill="${b}"/>`;
const wave=c=>[174,181].map((y,j)=>`<path d="M0 ${y}${Array.from({length:33},(_,i)=>`l6 ${i%2?4:-4}`).join('')}${Array.from({length:33},(_,i)=>`l6 ${i%2?-4:4}`).join('')}" fill="none" stroke="${c}" stroke-width="1.6" opacity="${.8-j*.3}"/>`).join('');
const nut=Array.from({length:36},(_,i)=>star(18+(i%12)*32+(i/12|0)%2*16,18+(i/12|0)*30,.62,.85-(i/12|0)*.2)).join('');
const sc=(id,c,b)=>`<svg class="scene" viewBox="0 0 390 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1">${c.map((x,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${x}"/>`).join('')}</linearGradient></defs><path fill="url(#${id})" d="M0 0h390v190H0z"/>${b}</svg>`;
export default {
 scenes:{
  dawn:sc('gd',['#12305c','#28598c','#7d6d86'],nut.replace(/opacity="[^"]+"/g,'opacity=".28"')+hills('#33456b','#1b2c50')+`<g transform="translate(195 74)"><circle cy="-27" r="19" fill="${R}" stroke="${G}" stroke-width="3"/><g transform="translate(0 14) scale(.95)">${scarab}</g></g>`),
  noon:sc('gn',['#12305c','#1c5c93','#3a8fae'],hills('#b98436','#8d5f25')+`<g transform="translate(195 58) scale(1.22)">${winged}</g>`),
  dusk:sc('gu',['#12305c','#5d3b62','#b5533a'],hills('#4b2c46','#2b1c38')+`<g transform="translate(195 120)">${barque()}</g>`+wave(G)),
  night:sc('gt',['#12305c','#0c1f47','#081433'],nut+hills('#0d1c40','#081433')+`<g transform="translate(195 128)">${barque()}</g>`+wave(T))},
 winged:`<svg viewBox="-128 -24 256 62" aria-hidden="true">${winged}</svg>`,
 barque:`<svg viewBox="-80 -44 160 78" aria-hidden="true">${barque()}</svg>`};
