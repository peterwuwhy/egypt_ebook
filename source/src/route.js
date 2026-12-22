const pj=(lo,la)=>[((lo-24.6)*31).toFixed(1),((31.95-la)*34.5).toFixed(1)];
const L=a=>a.map(p=>pj(...p).join(',')).join(' ');
const land=[[25,31.6],[25.9,31.62],[27.3,31.36],[28.9,30.85],[29.9,31.2],[30.4,31.48],[31.05,31.6],[31.9,31.52],[32.3,31.27],[33.1,31.05],[33.8,31.13],[34.22,31.32],[34.9,29.5],[34.62,28.6],[34.25,27.73],[33.6,28.23],[33.18,28.95],[32.62,29.95],[32.45,29.9],[32.65,29.1],[33.1,28.36],[33.55,27.85],[33.83,27.25],[33.94,26.73],[34.28,26.1],[34.9,25.05],[35.5,24],[35.6,23.2],[36.3,22.6],[36.9,22],[25,22]];
const nile=[[31.24,30.05],[31.2,29.4],[31.1,29.07],[30.75,28.1],[31.18,27.18],[31.7,26.55],[32.2,26.05],[32.72,26.16],[32.75,25.9],[32.64,25.7],[32.45,25.45],[32.55,25.29],[32.87,24.98],[32.93,24.45],[32.9,24.09]];
const lake=[[32.88,23.95],[32.85,23.4],[32.6,22.9],[32.0,22.6],[31.62,22.34],[31.35,22]];
export default function(cities){
const lab=cities.map(([n,lo,la,,side],i)=>{const[x,y]=pj(lo,la).map(Number);const r=side=='r';
return `<g class="city" data-city="${i}" tabindex="0" role="button" aria-label="${n}"><rect x="${r?x-10:x-94}" y="${y-9}" width="104" height="18" fill="transparent"/><circle cx="${x}" cy="${y}" r="5"/><text x="${r?x+10:x-10}" y="${y+4.5}" text-anchor="${r?'start':'end'}">${n}</text></g>`}).join('');
return `<svg class="route" viewBox="0 0 390 345" role="group" aria-label="埃及路線圖"><polygon class="land" points="${L(land)}"/>
<polyline class="nile" points="${L([[31.24,30.05],[30.4,31.48]])}"/><polyline class="nile" points="${L([[31.24,30.05],[31.8,31.5]])}"/><polyline class="nile" points="${L(nile)}"/><polyline class="lake" points="${L(lake)}"/>
<polyline class="road" points="${L([[31.24,30.05],[28.6,27.9]])}"/><path class="fly" d="M${pj(31.24,30.05)} Q${pj(29.9,27)} ${pj(32.9,24.05)}"/><polyline class="road" points="${L([[32.9,24.05],[31.62,22.34]])}"/>
<polyline class="road" points="${L([[32.64,25.7],[32.67,26.14],[33.83,27.25]])}"/><path class="fly" d="M${pj(33.83,27.25)} Q${pj(33,29.3)} ${pj(31.24,30.05)}"/>
<text class="sea" x="${pj(35.6,25.6)[0]}" y="${pj(35.6,25.6)[1]}">紅海</text><text class="sea" x="175" y="9">地中海</text>${lab}</svg>`}
