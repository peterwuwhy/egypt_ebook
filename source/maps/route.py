"""Natural Earth 1:10m（公有領域）→ 路線總圖底圖。用法：route.py <資料夾>"""
import json,sys
from shapely.geometry import shape,box,LineString
from shapely.ops import unary_union
D=sys.argv[1];B=box(24.6,21.35,37.2,32.4);K=31;KY=34.5
pj=lambda c:(round((c[0]-24.6)*K,1),round((32.05-c[1])*KY,1))
def pth(g,close):
    s=''
    for q in getattr(g,'geoms',[g]):
        for r in([q.exterior,*q.interiors] if q.geom_type=='Polygon' else [q]):s+='M'+'L'.join(f'{x:g} {y:g}' for x,y in map(pj,r.coords))+('z' if close else '')
    return s
rd=lambda n:json.load(open(f'{D}/{n}.json'))['features']
land=unary_union([shape(f['geometry']).buffer(0).intersection(B) for f in rd('ne_10m_land') if shape(f['geometry']).intersects(B)]).simplify(.02)
riv=[(f['properties'].get('name'),shape(f['geometry']).intersection(B)) for f in rd('ne_10m_rivers_lake_centerlines') if shape(f['geometry']).intersects(B)]
print({n for n,_ in riv})
nile=[g.simplify(.008) for n,g in riv if n in('Nile','Damietta Branch','Rosetta Branch') and not g.is_empty and g.geom_type in('LineString','MultiLineString')]
lak=[(f['properties'].get('name'),shape(f['geometry']).buffer(0).intersection(B)) for f in rd('ne_10m_lakes') if shape(f['geometry']).intersects(B)]
print({n for n,_ in lak})
json.dump(dict(land=pth(land,1),nile=''.join(pth(g,0) for g in nile),lake=''.join(pth(g.simplify(.012),1) for _,g in lak if g.area>.02)),open('content/routebase.json','w'));import os;print(os.path.getsize('content/routebase.json'))
