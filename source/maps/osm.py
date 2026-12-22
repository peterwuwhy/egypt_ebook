"""讀 OSM 原始資料，換成以景點為中心、入口朝下的公尺座標。"""
import json,math,os
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import polygonize,unary_union,linemerge
HERE=os.path.dirname(os.path.abspath(__file__))
class Site:
    def __init__(s,src,lat,lon,up):
        d=json.load(open(f'{HERE}/osm/{src}.json'));d=d['elements'] if isinstance(d,dict) else d
        s.lat,s.lon=lat,lon;s.kx=111320*math.cos(math.radians(lat));s.ky=110860;a=math.radians(up);s.c,s.s=math.cos(a),math.sin(a)
        s.n={e['id']:s.xy(e['lat'],e['lon']) for e in d if e['type']=='node'};s.nodes=[e for e in d if e['type']=='node' and e.get('tags')]
        s.w={e['id']:e for e in d if e['type']=='way'};s.r=[e for e in d if e['type']=='relation'];s.ids={e['id']:e for e in d}
    def xy(s,lat,lon):
        e,n=(lon-s.lon)*s.kx,(lat-s.lat)*s.ky
        return(e*s.c-n*s.s,-(e*s.s+n*s.c))   # 上方＝行進方向，y 向下
    def pts(s,w):return[s.n[i] for i in w.get('nodes',[]) if i in s.n]
    def geoms(s):
        """(id, tags, kind, geom)"""
        out=[]
        for w in s.w.values():
            p=s.pts(w);t=w.get('tags') or {}
            if len(p)<2:continue
            closed=w['nodes'][0]==w['nodes'][-1] and len(p)>3
            out.append((w['id'],t,'area' if closed else 'line',Polygon(p).buffer(0) if closed else LineString(p)))
        for r in s.r:
            if (r.get('tags')or{}).get('type')not in('multipolygon','building'):continue
            o=[];inn=[]
            for m in r['members']:
                if m['type']=='way' and m['ref'] in s.w:
                    p=s.pts(s.w[m['ref']])
                    if len(p)>1:(inn if m['role']=='inner' else o).append(LineString(p))
            if o:
                g=unary_union(list(polygonize(unary_union(o))))
                for q in polygonize(unary_union(inn)) if inn else []:g=g.difference(q)
                if not g.is_empty:out.append((r['id'],r['tags'],'area',g))
        return out
