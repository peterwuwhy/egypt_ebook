import json,sys,math,re
from osm import *
from spec import M
from shapely.affinity import translate
W=360;f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def classify(i,t,k,g,m):
    if i in m['cls']:return m['cls'][i]
    n=(t.get('name:en') or t.get('name') or '');a=g.area
    if k=='area':
        if t.get('natural')=='water' or t.get('leisure')=='swimming_pool':return'water'
        if t.get('landuse') in('grass','cemetery') and not m.get('tombs') or t.get('leisure') in('garden','park','golf_course','pitch') or t.get('natural')in('grassland','scrub','wood'):return'veg' if t.get('landuse')!='cemetery' else 'x'
        if m.get('urban') and t.get('building:part'):return'dome' if a<900 else 'x'
        if t.get('natural') or t.get('boundary') or t.get('landuse') or t.get('place'):return'x'
        if t.get('highway')=='pedestrian' or 'highway' in t:return'pave'
        if m.get('tombs') and (t.get('historic')=='tomb' or 'building' in t):return'tomb'
        if re.search('ylon|wall|Wall',n) or t.get('ruins')=='wall' or t.get('barrier'):return'wall' if a<4000 or not m.get('urban') else 'x'
        if t.get('man_made')=='courtyard' or 'court' in n.lower() or t.get('indoor')=='room':return'court'
        if a<9 and not m.get('min'):return'col'
        if t.get('historic')=='castle' and 'building' not in t:return'x'
        if t.get('historic')=='archaeological_site' and a>6000:return'x'
        if a<m.get('min',0):return'x'
        if t.get('building') or t.get('historic') or t.get('building:part') or t.get('ruins'):return'mass'
        return'x'
    if t.get('barrier') in('wall','city_wall','retaining_wall'):return'lw'
    if t.get('natural')=='cliff':return'cliff'
    h=t.get('highway')
    if h in('footway','path','steps','pedestrian','corridor'):return'path'
    if h and h!='crossing':return'road'
    return'x'
def path(g,T):
    s=''
    for q in getattr(g,'geoms',[g]):
        if q.geom_type=='Polygon':
            for r in[q.exterior,*q.interiors]:s+='M'+'L'.join(f1(x)+' '+f1(y) for x,y in map(T,list(r.coords)[:-1]))+'z'
        elif q.geom_type=='LineString':s+='M'+'L'.join(f1(x)+' '+f1(y) for x,y in map(T,q.coords))
    return s
def build(k,m):
    s=Site(m['src'],*m['c']);x0,x1,y0,y1=m['f'];K=W/(x1-x0);H=(y1-y0)*K;T=lambda p:((p[0]-x0)*K,(p[1]-y0)*K);B=box(x0,y0,x1,y1)
    L={c:[] for c in'veg pave cast ground hall court road path cliff mass water tomb wall dome lw stat col'.split()}
    G=s.geoms();names={}
    for i,t,kd,g in sorted(G,key=lambda x:-x[3].area):
        c=classify(i,t,kd,g,m)
        if c=='x' or c not in L or not g.intersects(B):continue
        if m.get('drop_named') and kd=='area' and g.area>9 and B.contains(g.centroid) and abs(g.centroid.x)<25:continue
        g=g.intersection(B).simplify(.35/K)
        if not g.is_empty:L[c].append(g)
    order='cast veg ground pave hall road path court mass water tomb wall lw cliff dome stat col'.split()
    if m.get('pyr'):  # 金字塔加上四面稜線
        L['ridge']=[]
        for g in list(L['mass']):
            r=g.minimum_rotated_rectangle
            if g.geom_type=='Polygon' and (g.area>9000 or 1500<g.area<2700 and abs(math.sqrt(g.area)-44)<8 and r.area/g.area<1.05) :
                p=list(r.exterior.coords);d=[math.dist(p[0],p[1]),math.dist(p[1],p[2])]
                if min(d)/max(d)>.93:c=(r.centroid.x,r.centroid.y);L['ridge']+=[LineString([a,c]) for a in p[:4]]
        order.insert(order.index('water'),'ridge')
    o=[f'<rect class="{"water" if m.get("water_bg") else "gnd"}" width="{W}" height="{f1(H)}"/>']
    raw={}
    for c,p in m.get('raw',[]):raw.setdefault(c,[]).append((c,p))
    if m.get('drop_named'):
        for c in order:
            if L.get(c) and c in('road','path','veg','pave'):o.append(f'<path class="{c}" d="{"".join(path(g,T) for g in L[c])}"/>')
        for c,p in m['raw']:o.append(f'<path class="{c}" d="{path(Polygon(p),T)}"/>')
        order=['mass_','col']
        if L['mass']:o.append(f'<path class="mass" d="{"".join(path(g,T) for g in L["mass"])}"/>')
    mix=[(g.area,c,g) for c in('cast','ground','hall','court','mass') for g in L.get(c,[])] if not m.get('drop_named') else []
    if m.get('water_at'):
        ln=[LineString(s.pts(s.w[r['ref']])) for e in s.r if e['id']==13985343 for r in e['members'] if r['type']=='way' and r['ref'] in s.w and len(s.pts(s.w[r['ref']]))>1]
        for z in polygonize(unary_union([B.exterior,*[l.intersection(B) for l in ln]])):
            if z.contains(Point(m['water_at'])):o.append(f'<path class="water" d="{path(z,T)}"/>')
    for c in order:
        if mix and c in('cast','ground','hall','court','mass'):
            if c=='mass':
                for _,k2,g in sorted(mix,key=lambda x:-x[0]):o.append(f'<path class="{k2}" d="{path(g,T)}"/>')
                for k2 in('court','mass'):o+=[f'<path class="{k2}" d="{path(Polygon(p),T)}"/>' for _,p in raw.get(k2,[])]
            continue
        if L.get(c):
            gs=L[c]
            if c in('col','stat'):gs=[g for g in gs if g.area*K*K>.6]
            o.append(f'<path class="{c}" d="{"".join(path(g,T) for g in gs)}"/>')
        if c in raw and not m.get('drop_named'):o+=[f'<path class="{c}" d="{path(Polygon(p),T)}"/>' for _,p in raw[c]]
    dot=lambda P,r,c:o.append('<path class="%s" d="%s"/>'%(c,''.join(f'M{f1(T(p)[0]-r)} {f1(T(p)[1])}a{f1(r)} {f1(r)} 0 1 0 {f1(2*r)} 0a{f1(r)} {f1(r)} 0 1 0 {f1(-2*r)} 0' for p in P))) if P else 0
    dot(m.get('cols'),max(1.25*K,1.1),'col');dot(m.get('big'),max(1.9*K,1.6),'col');dot(m.get('stat'),max(.8*K,1.5),'stat')
    tr=[s.n[e['id']] for e in s.nodes if e['tags'].get('natural')=='tree'];dot([p for p in tr if B.contains(Point(p))],max(2.2*K,1.6),'tree')
    for x,y in m.get('ob',[]):X,Y=T((x,y));o.append(f'<path class="ob" d="M{f1(X-3)} {f1(Y-3)}h6v6h-6z"/>')
    for r in('route','route2'):
        if m.get(r):
            P=[T(p) for p in m[r]];o.append('<path class="rt" d="M'+'L'.join(f1(x)+' '+f1(y) for x,y in P)+'"/>')
            (ax,ay),(bx,by)=P[-2:];a=math.degrees(math.atan2(by-ay,bx-ax));n=next((p for p in m['pins'].values() if math.dist(T(p),(bx,by))<14),None)
            if not n:o.append(f'<path class="ra" transform="translate({f1(bx)} {f1(by)}) rotate({f1(a)})" d="M-5-4.500L4 0-5 4.500z"/>')
    for l in m['lab']:
        X,Y=T(l[1:3]);c=l[3] if len(l)>3 else''
        o.append(f'<g transform="translate({f1(X)} {f1(Y)})"><text class="lb {c}">{l[0]}</text></g>')
    for n,p in m['pins'].items():X,Y=T(p);o.append(f'<g class="pin" data-n="{n}" transform="translate({f1(X)} {f1(Y)})"><g class="s"><circle class="hit" r="19"/><circle class="dot" r="10.500"/><text y="4.300">{n}</text></g></g>')
    step=next(v for v in(5,10,20,25,50,100,200,250,500) if v*K>=52);a=-m['c'][2]
    furn=f'<g class="nor" transform="translate({W-24} {f1(H-42) if m.get("np") else 26})"><circle r="15"/><g transform="rotate({f1(a)})"><path class="n2" d="M-3.800 0h7.600L0 12z"/><path class="n1" d="M-3.800 0h7.600L0-12.500z"/></g><text x="{f1(22*math.sin(math.radians(a)) if 0 else 0)}" y="27">北</text></g><g class="scl" transform="translate(12 {f1(H-14)})"><path d="M0-4V0H{f1(step*K)}V-4"/><text x="{f1(step*K/2)}" y="-4">{step} 公尺</text></g>'
    return dict(svg=f'<svg class="mp" viewBox="0 0 {W} {f1(H)}" role="img" aria-label="NAME平面圖">{"".join(o)}<g class="fur">{furn}</g></svg>',w=W,h=round(H,1),note=m['note'],pins=sorted(m['pins']),mpu=round(1/K,4),rt=bool(m['route']))
if __name__=='__main__':
    only=sys.argv[1:];out={}
    for k,m in M.items():
        if m['src'] and (not only or k in only):out[k]=build(k,m);print(k,len(out[k]['svg'])//1024,'KB',out[k]['h'])
    if not only:json.dump(out,open(HERE+'/../content/maps.json','w'),ensure_ascii=False,separators=(',',':'))
    json.dump(out,open('/tmp/m/out.json','w'),ensure_ascii=False)
