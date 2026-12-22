import fs from'fs';
const pj=(lo,la)=>[((lo-24.6)*31).toFixed(1),((32.05-la)*34.5).toFixed(1)];
const L=a=>a.map(p=>pj(...p).join(',')).join(' '),B=JSON.parse(fs.readFileSync('content/routebase.json','utf8'));
export default function(cities,label){
const lab=cities.map(([n,lo,la,,side],i)=>{const[x,y]=pj(lo,la).map(Number);const r=side=='r';
return `<g class="city" data-city="${i}" tabindex="0" role="button" aria-label="${n}"><rect x="${r?x-10:x-94}" y="${y-9}" width="104" height="18" fill="transparent"/><circle cx="${x}" cy="${y}" r="5"/><text x="${r?x+10:x-10}" y="${y+4.5}" text-anchor="${r?'start':'end'}">${n}</text></g>`}).join('');
return `<svg class="route" viewBox="0 0 390 365" role="group" aria-label="${label}"><path class="land" d="${B.land}"/><path class="lk" d="${B.lake}"/><path class="nile" d="${B.nile}"/>
<polyline class="road" points="${L([[31.24,30.05],[28.6,27.9]])}"/><path class="fly" d="M${pj(31.24,30.05)} Q${pj(29.9,27)} ${pj(32.9,24.05)}"/><polyline class="road" points="${L([[32.9,24.05],[31.62,22.34]])}"/>
<polyline class="road" points="${L([[32.64,25.7],[32.67,26.14],[33.83,27.25]])}"/><path class="fly" d="M${pj(33.83,27.25)} Q${pj(33,29.3)} ${pj(31.24,30.05)}"/>
<text class="sea" x="${pj(35.6,25.6)[0]}" y="${pj(35.6,25.6)[1]}">紅海</text><text class="sea" x="175" y="17">地中海</text>${lab}</svg>`}
