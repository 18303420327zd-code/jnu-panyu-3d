import {garden} from './garden'
import {buildDetail,westStudy} from './architecture'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import D from './model.json'
import {paint,axis,unit} from './ground'
const P=Math.PI, MET=1/unit, build=D.build.flatMap(b=>b.college?
 [{...b,s:[b.s[0]]},{...b.college,s:[b.s[1]]}]:[b])
const C=(hex)=>new T.Color(hex)
const shape=p=>{let path=r=>r.map(([x,z])=>new T.Vector2(x,-z));let s=new T.Shape(path(p[0]));s.holes=p.slice(1).map(r=>new T.Path(path(r)));return s}
const base=new T.MeshStandardMaterial({roughness:1}),porcelain=new T.MeshStandardMaterial({color:0xfffcf2}),gray=new T.MeshStandardMaterial({color:0xc6d2d0}),brass=new T.MeshStandardMaterial({color:0xb87045}),stone=new T.MeshStandardMaterial({color:0xd4cec1})
const tile=()=>{let a=new T.ShapeGeometry(shape(D.land[0])).rotateX(-P/2),{position:p,uv}=a.attributes;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/2048,1-p.getZ(i)/2048);return a}
const extrude=(p,h,base=0)=>new T.ExtrudeGeometry(shape(p),{depth:h,bevelEnabled:false}).rotateX(-P/2).translate(0,base,0)
const box=(x,z,w,d,h,y=0,angle=0)=>new T.BoxGeometry(w,h,d).rotateY(-angle).translate(x,y+h/2,z).toNonIndexed()
const solid=(geo,m=porcelain)=>{let mesh=new T.Mesh(geo,m);mesh.castShadow=mesh.receiveShadow=true;return mesh}
function shell(p,h,z,f){
 const a=extrude(p,h-z,z),v=a.attributes.position,normal=a.attributes.normal,wall=[]
 for(let i=0;i<v.count;i++){
 let x=v.getX(i),y=v.getY(i),k=v.getZ(i)
 wall.push((x*normal.getZ(i)-k*normal.getX(i))/5.7,Math.abs(normal.getY(i))>.1?-1:y*f/h)
 }
 a.setAttribute('fac',new T.Float32BufferAttribute(wall,2));return a
}
const materials=[0x92b481,0x729d78,0x58917a,0x9bba81,0x669578,0xabc58a,0x7ea884,0xc2cc8c]
export function makeScene(){
const scene=new T.Scene(),campus=new T.Group(),planned=new T.Group(),built=new T.Group(),targets=[]
campus.add(planned,built);scene.add(campus)
let light=new T.DirectionalLight(0xfff2db,2.32);light.position.set(690,1290,1810);light.target.position.set(1000,0,900)
light.castShadow=true;Object.assign(light.shadow.camera,{left:-1260,right:1260,top:1170,bottom:-1170,near:1,far:3800})
light.shadow.mapSize.set(4096,4096);light.shadow.normalBias=.42;light.shadow.bias=-.00007;light.shadow.radius=3
scene.add(light,light.target,new T.HemisphereLight(0xf3f8ff,0xdadfe9,1.76))
const earth=solid(extrude(D.land[0],20,-20),stone)
earth.castShadow=false;campus.add(earth)
let table=solid(tile(),base);table.position.y=.13;table.castShadow=false;campus.add(table)
let texture
function showPlan(plan){planned.visible=plan;texture?.dispose();texture=new T.CanvasTexture(paint(plan));texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;base.map=texture;base.needsUpdate=true}
showPlan(false)
let shadow=new T.Mesh(new T.PlaneGeometry(12000,12000).rotateX(-P/2),new T.ShadowMaterial({opacity:.12}));shadow.receiveShadow=true;shadow.position.y=-20.3;scene.add(shadow)
function register(b,m){m.userData.idx=build.indexOf(b);targets.push(m);return m}
let roofs=[[],[]]
function addDetail(b){
 let m=buildDetail(b);if(!m)return false
 b.mesh=register(b,m);b.detail=true;built.add(m);return true
}
for(let b of build){
 if(/^T[1-4]$/.test(b.u)){b.observed=true;b.d='基建处合照可辨认深色基座、端塔与阳台。逐层窗格按画面比例概括。'}
 if(/^T([6-9]|1[4-9]|20)$/.test(b.u)){
  b.zone=+b.u.slice(1)>=14?'西区':'北区'
  b.d=b.zone+'宿舍。保留原楼栋轮廓及主体高度，外观沿用 T2–T4 的窗格、阳台、端塔和红色坡顶。'
 }
 if(b.n==='门诊楼'){b.u='门诊楼';b.n='门诊楼 · 李国华楼';b.d='校医室。门楣、玻璃和十字标志参考校方近照，入口朝向待核。'}
 if(b.n==='东看台'){b.u='东看台';b.d='东运动场西侧的看台。中央雨棚、两侧席区和底层通道依据校方照片。'}
 if(b.u==='N1')b.d='朱红色坡顶、角楼与开放式楼梯。入口位置及侧背面为近似。'
 if(!import.meta.env.EXPORT){b.study=westStudy(b);if(b.study)built.add(b.study)}
 if(addDetail(b))continue
 const body=[],caps=[]
 for(let [h,z,ps,rs] of b.s){
 for(let p of ps)body.push(shell(p,h*MET,z*MET,h<10?1:(b.f&&Math.abs(h-b.h)<2?b.f:Math.round(h/3.8))))
 if(h<9)continue
 for(let p of rs){
 caps.push(extrude(p,.38,h*MET))
 }
 }
 const group=b.t==1?planned:built,j=b.t==1?1:0
 const m=register(b,solid(mergeGeometries(body),new T.MeshStandardMaterial({color:j?0xf6bf86:0xeeeae0,roughness:.93})));m.name=b.n;group.add(m);b.mesh=m
 roofs[j].push(...caps)
}
for(let i of [0,1]){let g=i?planned:built;g.add(solid(mergeGeometries(roofs[i]),i?new T.MeshStandardMaterial({color:0xf2c491}):gray))}
function site(n,k,p,h,u,d,zoom=340){let b={n,k,p,h,u,d,t:0,zoom};build.push(b);return b}
function special(b,arr,mat=porcelain){let m=register(b,solid(mergeGeometries(arr),mat));m.name=b.n;built.add(m);if(!b.mesh)b.mesh=m}
function local(cx,cz,a=-.446){return (x,z,w,d,h,y=0)=>{let [u,v]=axis(x,z,a);return box(cx+u,cz+v,w,d,h,y,a)}}
for(let [name,x,z] of [['西桥',924,1135],['东桥',1036,1023]])addDetail(site(name,'景观',[x,z],3,name,'跨越镜湖的石拱桥。白石栏板与黑色灯柱依据桥面实拍。',310))
addDetail(site('五洲广场','景观',[1045,1191],10,'五洲广场','按实拍概括红色放射状雕塑与银色基座。',290))
addDetail(site('南门 · 彩虹门','公共建筑',[1226,1568],18,'南门','白色双拱、横梁和金色中英文校名。字形使用本机字体近似。',212))
const stadium=site('东运动场','运动场馆',[1844,710],0,'东运动场','蓝色跑道，西侧为看台和球场。',540)
site('西运动场','运动场馆',[472,581],0,'西运动场','红色跑道，西侧紧邻 T14–T20 宿舍区。',540)
site('镜湖','景观',[1017,1086],0,'镜湖','双桥跨过湖面，湖岸由总平面图提取。',740)
site('山顶公园','景观',[869,508],0,'山顶公园','环山宿舍之间的绿地。当前版本按平面轮廓示意，尚未加入实测地形。',700)
site('东门','公共建筑',[1715,336],0,'东门','靠近人才公寓与东区球场。')
addDetail(site('西区游泳池','运动场馆',[502,783],0,'游泳池','西运动场南侧的露天泳池。南端建筑、池边围栏与深色泳道线按航拍概括。',282))
site('东区球场','运动场馆',[1650,525],0,'东区球场','东运动场西北侧的球场。',505)

garden(built)
return {scene,campus,targets,build,showPlan,light}
}
function inside([x,z],ring){let v=false;for(let i=0;i<ring.length;i++){let [a,b]=ring[i],[c,d]=ring.at(i-1);if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)v=!v}return v}

