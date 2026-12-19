import json,random,math
from shapely.geometry import Polygon,Point,LineString,box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.affinity import rotate
from shapely import contains_xy,prepare
random.seed(101)
D=json.load(open('shapes.json', encoding='utf8'))
def parts(q):
 if q.geom_type=='Polygon':return [q] if q.area>1 else []
 return sum([parts(p) for p in getattr(q,'geoms',[])],[])
def make(r):
 s=[Polygon(p).buffer(0) for p in r if len(p)>3]
 if not s:return Polygon()
 q=max(s,key=lambda p:p.area)
 for p in s:
  if p==q:continue
  q=q.symmetric_difference(p)
 return q.buffer(0)
def tidy(p,k=.85):
 return p.buffer(k,join_style=2).buffer(-k*2,join_style=2).buffer(k,join_style=2).simplify(k,preserve_topology=True).buffer(0)
def geom(p):
 def ring(r):return [[round(x,2),round(y,2)] for x,y in list(r.coords)[:-1]]
 return [[ring(i.exterior)]+[ring(h) for h in i.interiors if Polygon(h).area>5] for i in parts(p)]
def bx(x,y,w,h,a=-25.55):return rotate(box(x-w/2,y-h/2,x+w/2,y+h/2),a,origin=(x,y))
B=[make(q) for q in D['b']];green=unary_union([make(q) for q in D['g']]);water=unary_union([Polygon(p).buffer(0) for q in D['w'] for p in q])
build=[];solids=[]
def add(name,group,ls,tag=0,desc='',fl=0,code='',pos=None):
 shapes=[];pp=[]
 for source,h,*base in ls:
  if type(source)==int:q=B[source]
  elif type(source)==list:q=unary_union([B[i] for i in source])
  else:q=source
  q=tidy(q,1.7 if source in (15,17,13,31,30) else .81)
  pp.append(q);solids.append(q)
  shapes.append([h,base[0] if base else 0,geom(q),geom(q.buffer(-2.3,join_style=2).simplify(.5))])
 c=unary_union(pp).centroid
 build.append(dict(n=name,k=group,t=tag,f=fl,d=desc,u=code,p=pos or [round(c.x),round(c.y)],h=max(row[1] for row in ls),s=shapes))
S='学生宿舍';A='教学科研';L='生活服务';T='运动场馆'
for i,id,h,fl in [(1,20,32.55,0),(2,14,39.75,0),(3,21,46.95,0),(4,23,46.95,0),(5,24,49.95,0),(6,96,59.9,16),(7,97,59.9,16),(8,[34,38],60.75,0),(9,[35,37],63.1,0),(10,28,64.35,0),(11,27,49.95,0),(12,25,49.95,0),(14,53,60.45,16),(15,57,60.15,16),(16,55,63.75,17),(17,59,63.75,17),(18,54,67.35,18),(19,50,67.35,18),(20,45,67.35,18)]:
 ls=[(id,h)]
 if i==14:ls.append((49,6.15))
 if i in (6,7,8,9,10,11,12,5,4,3,2):
  q=B[id] if isinstance(id,int) else unary_union([B[j] for j in id])
  x0,y0,x1,y1=q.bounds; a=x1-52 if i==12 else x0+52
  q1=q.intersection(box(a if i==12 else x0-1,y0-1,x1+1 if i==12 else a,y1+1))
  ls=[(q.difference(q1),h),(q1,{6:52.8,7:52.8,8:49.95,9:54.15,10:54.15,2:32.55}.get(i,39.75))]
 add(f'T{i} 宿舍',S,ls,2 if i in [6,7] else 0,('西操场西侧 · 按校内反馈纳入，层数参照专项规划。' if i>=14 else '山顶公园周边学生生活区。') ,fl,'T'+str(i))
add('N4 食堂',L,[(bx(429,948,78,75),23.3),(44,13.3)],0,'西区宿舍组团南端，T14 东侧。地上 4 层，地下部分未建模。',4,'N4')
add('西区连廊',L,[(46,4.5,3.4),(48,4.5,3.4),(bx(320,869,67,6),4.5,3.4),(bx(367,754,353,8,64.45),4.5,3.4),(bx(325,642,23,24),8),(bx(386,772,23,24),8)],2,'连廊与附属空间为近似示意。')
add('第一食堂 · 裕华堂',L,[(30,16)],0,'山顶公园东南侧。',4,'N1')
add('第二食堂',L,[(98,10.7),(99,29.5)],2,'依总图标示的体量，开放状态待核。',0,'N2')
add('生活服务中心',L,[(26,13.05),(29,11.5)])
add('门诊楼',L,[(18,14.2)])
add('惠全楼 · 图书馆','公共建筑',[(19,32)],0,'镜湖北岸，前广场与五洲广场通过双桥相连。',0,'图书馆')
add('恒大楼 · 教学楼',A,[(31,34)],0,'镜湖北岸的公共教学组团。东西两个内院由中间楼体分隔。',0,'恒大楼')
add('教学实验组团 F',A,[(13,25),(bx(1219,970,86,33),33),(bx(1252,1036,82,31),33)],0,'镜湖南岸，部分楼翼高度按总图概括。',0,'F 组团')
for id,n in [(15,'D'),(17,'B')]:
 add('教学实验组团 '+n if n=='D' else '学院楼组团 B',A,[(id,16)],0,'南门中轴两侧的院落式建筑群。',4,n+' 组团')
add('法学院 · 知识产权学院',A,[(bx(633,988,109,35),70.85),(bx(603,1041,39,63),16.96),(bx(706,971,44,57),34.95)],0,'图书馆西侧，主楼与裙楼按图上高度分层表示。',0,'法学院')
add('东看台',T,[(8,10.26)])
add('霍英东体育馆',T,[(12,23.7)],0,'东区运动场西南侧。',0,'体育馆')
add('动力保障楼',L,[(11,18)],2,'高度与用途待现场复核。')
for i,id,h in [(1,4,99.35),(2,0,96.1),(3,3,96.1),(4,1,99.05),(5,10,49.95),(6,9,49.95)]:
 add('人才公寓 '+str(i)+' 栋',L,[(id,h)],2,'依据总平面示意图，楼号对应及高度待复核。',0,'公寓'+str(i))
add('幼儿园',L,[(7,13.8)],2)
add('教学科研 A 组团',A,[(105,46.5),(101,21.5),(109,21.5),(108,46.5),(102,94.5),(107,6.15),(104,13.8)],1,'南门西侧。含 A1、A2 及规划总图中的 A3 体量。',0,'A 组团')
add('教学科研 E 组团',A,[(64,57),(61,57),(68,57),(65,75),(63,43.5),(69,10.5),(66,14.65)],1,'总图方案示意。报建版本有变化，实际进度与轮廓待核。',0,'E 组团')
add('综合体 S 组团',A,[(81,63),(80,25.2),(85,46.2),(83,58.8),(72,21.55),(84,96.2),(77,19.5)],1,'按总图表达，不代表已建成。',0,'S 组团')
add('西区综合体育馆',T,[(Polygon(D['b'][42][0]).intersection(box(200,1030,590,1250)),32.1)],1)
add('西区公寓组团',L,[(92,95.15),(91,92.2),(93,80.4)],1)
add('西侧配套设施',L,[(94,17),(95,12.85),(106,15.4)],1)
land=Polygon([(16,548),(983,33),(1224,385),(1550,142),(2048,666),(2048,715),(862,1962),(637,1492),(336,1658),(302,1581),(438,1515),(399,1420),(269,1487),(125,1123),(277,1064),(273,1013)])
land=Polygon([(64,635),(277,502),(983,33),(1224,385),(1550,142),(1956,542),(2048,666),(2048,716),(862,1962),(637,1492),(336,1658),(302,1581),(438,1515),(399,1420),(269,1487),(125,1123),(277,1064),(273,1013)])
green=green.intersection(land).difference(water)
mask=green.difference(unary_union(solids).buffer(6)).difference(unary_union([box(350,420,620,858),box(1430,400,1950,910),box(390,1210,580,1415),bx(1104,1344,180,490),bx(708,1147,146,98)]))
trees=[];prepare(mask)
for i in range(27000):
 x=random.uniform(0,2050);z=random.uniform(60,1930)
 if contains_xy(mask,x,z) and (x<1300 or z<800 or random.random()<.33):
  trees.append([round(x),round(z),round(random.uniform(.72,1.4),2)])
for i in range(130):
 x=random.uniform(1340,1500);z=random.uniform(408,520)
 if z<1320-.615*x and z>1260-.615*x:trees.append([round(x),round(z),round(random.uniform(.64,1.03),2)])
trees=[r for r in trees if not (820<r[0]<1050 and 952<r[1]<1080) and not bx(1215,1547,136,106).contains(Point(*r[:2]))]
data=dict(build=build,green=geom(tidy(green,.6)),water=geom(water),land=geom(land),trees=trees)
print(len(trees),len(build),len(data['green']))
json.dump(data,open('model.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
