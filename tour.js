import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import D from './model.json'
const site='https://panyu.jnu.edu.cn/40521/list.htm',news='https://news.jnu.edu.cn/wap/content/202411/29/c3844.html'
const aerial='BV1bh4y1S7QT',walk='BV1sG411j7vW',sky='BV11h411A7Eg',intro='BV1KP4y147tJ',edu='BV1Fg411a736'
const entries=[
 ['图书馆','惠全楼 · 图书馆',walk,103,site,'临湖立面分为 17 个开间，细格栅与红色馆牌按实拍概括。',[45,47,231],[0,23,0],47],
 ['南门','南门 · 彩虹门',intro,138,site,'正面金色题字、前后拱与横梁。字体依本机字库近似。',[6,10,88],[0,14,0],38],
 ['五洲广场','五洲广场',intro,18,site,'按校方近照概括银色基座和放射状人形，数量与姿态近似。',[13,12,49],[0,10.9,0],37],
 ['东桥','镜湖 · 东桥',walk,54,news,'桥面石栏和黑色路灯参照步行镜头。拱跨数量与花木为近似。',[0,10,62],[0,14,-82],54],
 ['恒大楼','恒大楼 · 教学楼',intro,54,site,'双内院、蓝色坡屋顶、端塔与临湖雨棚。',[-129,121,214],[0,24,0],57],
 ['F1','化学与材料学院 · F1',sky,42,'https://chemmatexpcent.jnu.edu.cn/35921/list.htm','按正面照片细化红褐色双山墙、穿孔窗和入口台阶。',[-239,38,25],[-110,20,23],39],
 ['B 组团','B · 环境与气候学院、光子技术研究院等',aerial,50,'https://jjc.jnu.edu.cn/2017/0714/c5035a150086/page.htm','双坡玻璃门厅、屋顶天窗和连廊依据校方实拍概括。',[185,56,-45],[39,11,0],54],
 ['D 组团','D · 经管、化学与材料、药学实验楼',sky,108,'https://jjc.jnu.edu.cn/2017/0714/c5035a150083/page.htm','按基建处照片补充入口柱廊、窗框、格栅和院落台阶。',[-176,31,26],[-53,11,1],53],
 ['法学院','法学院 · 知识产权学院',aerial,16,news,'浅色竖向框架、中央凹槽和高低裙楼。',[-176,78,138],[0,50,0],49],
 ['体育馆','霍英东体育馆',intro,66,'https://panyu.jnu.edu.cn/2026/1112/c27109a866597/page.htm','浅灰悬挑上部体量、玻璃基座、题字与阶梯。入口朝向待核。',[-100,35,174],[0,19,0],46],
 ['T3','环山宿舍 · T1–T4',aerial,28,'https://jjc.jnu.edu.cn/2017/0714/c5035a150085/page.htm','按校方 T1–T4 合照细化端塔和深色基座。T5、T10–T12 仅作同类参考。',[169,66,69],[0,35,8],51],
 ['N1','第一食堂 · 裕华堂','https://jjc.jnu.edu.cn/2017/0714/c5035a150077/page.htm','食堂外观','https://panyu.jnu.edu.cn/40640/list.htm','红瓦山墙、四角小亭及外楼梯参考校方实拍。入口朝向待核。',[-122,40,74],[0,11,0],43],
 ['门诊楼','门诊楼 · 李国华楼','https://jjc.jnu.edu.cn/2017/0714/c5035a150080/page.htm','门诊楼近照','https://www.bilibili.com/video/BV1bh4y1S7QT/?t=16','立面参考校方近照，屋顶参考泳池旁航拍。字形及入口朝向近似。',[-21,17,88],[3,10,26],48],
 ['东看台','东运动场 · 看台','https://panyu.jnu.edu.cn/2024/0920/c27109a821206/page.htm','看台正面','https://panyu.jnu.edu.cn/2026/1112/c27109a866597/page.htm','正面座席、中央遮棚与临跑道通道参考两次校方活动照片。',[130,19,28],[0,8,0],47],
 ['游泳池','西区游泳池',aerial,16,'https://panyu.jnu.edu.cn/40513/main.htm','航拍可见深色泳道线、围栏和南端小楼。尺寸、泳道数量为近似。',[45,58,-114],[0,2,9],45],
 ['T17','西区宿舍 · T14–T20',aerial,28,'https://jjc.jnu.edu.cn/2017/0714/c5035a150085/page.htm','七栋沿用 T2–T4 的宿舍外观，楼栋位置与主体高度保留。',[202,149,96],[-36,36,0],58],
 ['T8','北区宿舍 · T6–T9',aerial,28,'https://jjc.jnu.edu.cn/2017/0714/c5035a150085/page.htm','四栋沿用 T2–T4 的宿舍外观，保留各栋高低错落的楼翼。',[-165,151,-229],[-32,43,0],57],
 ['N2','春晖园 · 第二食堂',null,'5 张现场照片',null,'第一食堂前方的春晖园。旋转查看山顶公园一侧的钟楼与连廊。',[-56,31,122],[0,15,4],45],
 ['生活中心','西亚兴安生活服务中心',null,'3 张现场照片',null,'T3 与 T4 之间，沿山顶公园一侧道路展开。',[18,17,80],[0,6,0],44],
 ['公寓3','人才公寓 · 高层组团',null,'2 张高层照片',null,'高层楼栋沿用照片中的红褐色基座、浅色竖框及阳台。照片未标楼号。',[20,122,286],[4,81,0],49],
 ['N2','春晖园 · 钟楼与连廊',null,'5 张现场照片',null,'山顶公园一侧的坡道、柱廊和红砖钟楼。钟面为固定示意。',[64,34,-114],[3,19,-16],47],
 ['暨伯学院','暨南大学伯明翰大学联合学院',null,'正面照片','', '沿用原白模轮廓，保留两侧窗间墙、中央三角玻璃窗和双侧门牌。侧背面与朝向近似。',[1,11,68],[0,10.8,10],35],
 ['F2','药学院 · F2',sky,42,'https://lab.jnu.edu.cn/2021/0907/c16274a647517/page.htm','按提供的照片还原七层立面、竖排院名和坡顶雨棚。两院楼翼分界按总图推定。',[218,37,-48],[83,27,-51],40],
 ['湖景餐厅','湖景餐厅 · 图书馆负一层东侧','https://panyu.jnu.edu.cn/40640/list.htm','校方餐饮指南','https://www.sohu.com/a/898994311_121061786','白色标记指示临湖东侧的大致范围，具体门面待核。',[-23,10,36],[-1,6,-4],46],
 ['KFC','肯德基 · 图书馆负一层','https://drivethruindex.com/restaurants/cn/gd/%E5%B9%BF%E5%B7%9E/kfc-VAC022?lang=zh-hans','门店地址',null,'地址为图书馆负一层自编 1 号。暂用白色标记放在临湖西侧，具体位置及门面待核。',[1,10,42],[0,6,-4],45]
]
const $=id=>document.getElementById(id)
function get(k){return entries.findIndex(r=>r[0]===k)}
function src(i){let [k,n,v,t,u]=entries[i]
 if(k==='湖景餐厅'||k==='KFC')return '<a target="_blank" rel="noopener" href="'+v+'">'+t+' ↗</a>'+(u?'<a target="_blank" rel="noopener" href="'+u+'">位置参考 ↗</a>':'')
 if(!v)return '<span>建模参考 · '+t+'</span>'
 if(k==='T17'||k==='T8')return '<a target="_blank" rel="noopener" href="'+u+'">原型宿舍照片 ↗</a><a target="_blank" rel="noopener" href="https://jjc.jnu.edu.cn/2026/1027/c4802a865579/page.htm">交付记录 ↗</a>'
 if(v.startsWith('https'))return '<a target="_blank" rel="noopener" href="'+v+'">'+t+' ↗</a><a target="_blank" rel="noopener" href="'+u+'">'+(k==='门诊楼'?'B 站航拍':k==='N1'?'食堂正门':'跑道近照')+' ↗</a>'
return '<a target="_blank" rel="noopener" href="https://www.bilibili.com/video/'+v+'/?t='+t+'">B 站实拍 '+String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+' ↗</a><a target="_blank" rel="noopener" href="'+u+'">'+(k==='F1'||k==='F2'?'校方楼号':k==='游泳池'?'校区地图':'校方照片')+' ↗</a>'}
function lake(){
const rings=D.water.map(p=>new T.Shape(p[0].map(([x,y])=>new T.Vector2(x,-y))))
for(let [x,y] of [[924,1135],[1036,1023]])rings.push(new T.Shape([[-8,-56],[8,-56],[8,56],[-8,56]].map(([u,v])=>new T.Vector2(x+u*.902+v*.431,-y+u*.431-v*.902))))
let g=new T.ShapeGeometry(rings)
const sh=Reflector.ReflectorShader
let r=new Reflector(g,{textureWidth:820,textureHeight:560,clipBias:.002,multisample:0,shader:{...sh,fragmentShader:sh.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`vec2 coord=vUv.xy/vUv.w;float ripple=sin(coord.y*680.+sin(coord.x*78.))*0.0018+sin(coord.y*1230.+coord.x*63.)*.00136;
 vec4 base = texture2D(tDiffuse,coord+vec2(0.,ripple));`).replace('blendOverlay( base.rgb, color )','mix(vec3(.055,.229,.21),base.rgb,.48)+ripple*6.') }})
 r.rotation.x=-Math.PI/2;r.position.y=.33;r.visible=false;return r
}
export function tour({build,renderer,scene,canvas,start,hideTools,clearSelection}){
 let index=-1,cam=new T.PerspectiveCamera(48,1,.38,5000),controls=new OrbitControls(cam,canvas)
 controls.enabled=false;controls.minPolarAngle=.02;controls.maxPolarAngle=1.69;controls.enablePan=false
 const mirror=lake();scene.add(mirror)
 const fog=new T.FogExp2(0xdde9ef,.00117),bg=new T.Mesh(new T.SphereGeometry(3400,36,25),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 wp;
 float hash21(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise2d(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash21(i),hash21(i+vec2(1,0)),u.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),u.x),u.y);}
 void main(){vec3 v=normalize(wp);
 vec3 sky=mix(vec3(.77,.86,.89),vec3(.067,.322,.677),smoothstep(0.,.56,v.y));
 vec2 offset=v.xz/(.045+max(v.y,.0))*1.8;
 float clouds=0.;float fac=.58;for(int i=0;i<5;i++){clouds+=noise2d(offset)*fac;fac*=.55;offset*=2.1;}
 sky=mix(sky,vec3(.98,.97,.93),smoothstep(.64,.97,clouds)*.77*smoothstep(.01,.22,v.y));
 float sun=pow(max(0.,dot(v,normalize(vec3(-.4,.37,.9)))),12.);
 gl_FragColor=vec4(sky+vec3(.5,.33,.2)*sun,1.);
 #include <colorspace_fragment>
 }`}))
 bg.visible=false;scene.add(bg)
 let floor=new T.Mesh(new T.PlaneGeometry(6600,6600).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xb0c4ac}));floor.position.set(1000,-.75,1000);floor.visible=false;scene.add(floor)
 function link(b){
 let i=get(b.u);if(i<0&&b.detail&&b.u?.startsWith('T'))i=get('T3')
 if(b.u==='西桥')i=get('东桥')
 if(b.zone)i=get(b.zone==='西区'?'T17':'T8')
 if(b.typology)i=get('公寓3')
 if(i<0)return ''
 let name=b.typology?'查看高层组团':b.observed||b.zone?'查看宿舍区近景':entries[i][0]===b.u?'查看建筑近景':'查看同类实拍视角'
 return '<div class="refrow">'+src(i)+'</div><button class="go" data-go="'+i+'">'+name+' →</button>'
 }
 function render(){if(index<0)return false;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();bg.position.copy(cam.position);renderer.render(scene,cam);return true}
 function go(i){
 i=(i+entries.length)%entries.length
 hideTools();clearSelection();if($('west').checked)$('westflag').click()
 index=i;document.body.classList.add('touring')
 let [k,n,v,t,u,text,eye,look,fov]=entries[i],b=build.find(b=>b.u===k)
 const xyz=arr=>new T.Vector3(...arr).applyAxisAngle(new T.Vector3(0,1,0),(k==='N2'||k==='暨伯学院')?Math.PI/2+.446:k==='生活中心'?Math.PI/2:k==='公寓3'?0:k==='门诊楼'?.446-Math.PI:k==='T3'||k==='T8'||k==='东看台'||k==='游泳池'?0:.446).add(new T.Vector3((b.origin||b.p)[0],0,(b.origin||b.p)[1]))
 const portrait=innerWidth<innerHeight
 cam.fov=portrait?Math.min(88,fov*1.73):fov;cam.position.copy(xyz(eye));controls.target.copy(xyz(look))
 if(portrait){
 const ratio=({图书馆:1.42,南门:1.68,恒大楼:1.21,N1:1.33,东看台:1.5,N2:1.28,生活中心:1.42})[k]||1
 cam.position.sub(controls.target).multiplyScalar(ratio).add(controls.target)
 }
 controls.minDistance=8;controls.maxDistance=730;controls.enabled=true;controls.update()
 mirror.visible=['图书馆','恒大楼','东桥','F1','F2','湖景餐厅','KFC','五洲广场'].includes(k)
 bg.visible=floor.visible=true;scene.fog=fog
 $('seq').textContent=String(i+1).padStart(2,'0')+' / '+entries.length
 $('building').textContent=n;$('why').textContent=text;$('citations').innerHTML=src(i)
 $('loc').value=i
 renderer.shadowMap.needsUpdate=true;start()
 }
 function leave(){
 if(index<0)return
 index=-1;controls.enabled=false;scene.fog=null;mirror.visible=bg.visible=floor.visible=false;document.body.classList.remove('touring');start()
 }
 $('loc').innerHTML=entries.map((b,i)=>'<option value="'+i+'">'+b[1]+'</option>').join('')
 $('loc').onchange=e=>go(Number(e.target.value));$('exit').onclick=leave;$('launch').onclick=()=>go(0);$('prev').onclick=()=>go(index-1);$('next').onclick=()=>go(index+1);$('replay').onclick=()=>go(index)
 $('details').addEventListener('click',e=>{if(e.target.dataset.go)go(+e.target.dataset.go)})
 controls.addEventListener('change',()=>{if(index>=0)start()})
 window.addEventListener('keydown',e=>{if(index<0||document.activeElement===$('loc')&&e.key!=='Escape')return
 if(e.key==='Escape')leave();else if(e.key==='ArrowRight')go(index+1);else if(e.key==='ArrowLeft')go(index-1)})
 return {render,link,active:()=>index>=0}
}

