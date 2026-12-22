import sys,cairosvg
from osm import *
def dbg(name,src,lat,lon,up,W,H,S=3):
    s=Site(src,lat,lon,up);B=box(-W/2,-H/2,W/2,H/2);o=[];F=lambda a:' '.join(f'{x:.1f},{y:.1f}' for x,y in a)
    for i,t,k,g in sorted(s.geoms(),key=lambda x:-x[3].area):
        if not g.intersects(B) or g.area>W*H*3:continue
        for q in getattr(g,'geoms',[g]):
            if k=='area' and hasattr(q,'exterior'):
                c='#7ab' if t.get('natural')=='water' else '#9c7' if 'landuse' in t else '#c96' if 'building' in t or 'historic' in t else '#ccc'
                o.append(f'<polygon points="{F(q.exterior.coords)}" fill="{c}" fill-opacity=".45" stroke="#333" stroke-width="{W/900}"/>')
            elif k=='line':o.append(f'<polyline points="{F(q.coords)}" fill="none" stroke="{"#c00" if "barrier" in t else "#06c" if "highway" in t else "#080"}" stroke-width="{W/600}"/>')
        nm=t.get('name:en')or t.get('name');c=g.representative_point()
        if B.contains(c) and(nm or(k=='area' and g.area>W*H/900)):o.append(f'<text x="{c.x:.1f}" y="{c.y:.1f}" font-size="{W/85}" fill="#903" text-anchor="middle">{(nm or "")[:22].replace("&","+")} {str(i)[-5:]}</text>')
    for e in s.nodes:
        x,y=s.n[e['id']];nm=e['tags'].get('name:en')or e['tags'].get('name')
        if nm and B.contains(Point(x,y)):o.append(f'<circle cx="{x}" cy="{y}" r="{W/250}" fill="red"/><text x="{x}" y="{y}" font-size="{W/90}" fill="blue">{nm[:22].replace("&","+")}</text>')
    st=W/10;o+=[f'<path d="M{-W/2+i*st} {-H/2}v{H}" stroke="#0002" stroke-width="{W/1500}"/><text x="{-W/2+i*st}" y="{H/2-1}" font-size="{W/90}">{-W/2+i*st:.0f}</text>' for i in range(1,10)]
    o+=[f'<path d="M{-W/2} {-H/2+i*st}h{W}" stroke="#0002" stroke-width="{W/1500}"/><text x="{-W/2}" y="{-H/2+i*st}" font-size="{W/90}">{-H/2+i*st:.0f}</text>' for i in range(1,int(H/st)+1)]
    cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-W/2} {-H/2} {W} {H}"><rect x="{-W/2}" y="{-H/2}" width="{W}" height="{H}" fill="white"/>{"".join(o)}</svg>'.encode(),write_to=f'/tmp/m/{name}.png',output_width=1500)
A=dict(karnak=('karnak',25.7185,32.6579,109,330,640),luxor=('luxor',25.6996,32.6391,212,130,310),edfu=('edfu',24.9778,32.8734,0,110,170),komombo=('kom-ombo',24.4522,32.9281,45,150,150),dendera=('dendera',26.1420,32.6701,198,190,300),
abusimbel=('abu-simbel',22.3375,31.6258,285,260,200),philae=('philae',24.0255,32.8842,20,200,300),hatshepsut=('hatshepsut',25.7381,32.6071,298,180,230),medinet=('medinet',25.7200,32.6005,310,200,330),saqqara=('saqqara',29.8708,31.2165,0,420,640),
giza=('giza',29.9765,31.1330,0,1700,1500),kv=('kv',25.7402,32.6015,0,420,520),citadel=('citadel',30.0290,31.2605,0,700,700),gem=('gem',29.9945,31.1190,0,900,900))
if __name__=="__main__":
  for k in sys.argv[1:] or A:dbg(k,*A[k])
