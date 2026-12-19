import {tour} from './tour'
import * as T from 'three'
import {makeScene} from './scene'
import {unit} from './ground'
import license from './THREE-LICENSE'
import projectLicense from './LICENSE'
const $=id=>document.getElementById(id)
const paths={
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
 layer:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5.2 2c-1.2 1-2.2 1-2.2 3M12 17h.01',
 plus:'M12 5v14M5 12h14',minus:'M5 12h14',close:'M6 6l12 12M6 18 18 6',
 focus:'M3 8V4h5M16 4h5v4M21 16v4h-5M8 20H3v-4M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 top:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
 cube:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
 gate:'M2 20h20M4 20v-8a8 8 0 0 1 16 0v8M8 20v-8a4 4 0 0 1 8 0v8',
 lake:'M2 17q2-2 5 0t5 0t5 0t5 0M2 21q2-2 5 0t5 0t5 0t5 0M4 13a8 8 0 0 1 16 0M8 13a4 4 0 0 1 8 0',
 book:'M3 20h18M3 9h18L12 3zM6 10v7M10 10v7M14 10v7M18 10v7',
 dorm:'M3 21V4h11v17M14 9h7v12H2M7 8h.2M10.5 8h.2M7 12h.2M10.5 12h.2M8 21v-5h2v5M17 13h1M17 17h1',
 sport:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2v20M5 5q8 7 0 14M19 5q-8 7 0 14',
 pin:'M19 10c0 5-7 12-7 12s-7-7-7-12a7 7 0 1 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0'}
function icon(i,size=19){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+paths[i]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
$('license').textContent=license
$('project-license').textContent=projectLicense
window.addEventListener("error",()=>{if(!$("load").hidden)$("load").textContent="无法加载三维场景。请用支持 WebGL 2 的 Chrome 或 Edge 打开，并开启硬件加速。"})
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
const canvas=renderer.domElement;$('stage').append(canvas)
const {scene,targets,build,showPlan}=makeScene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,9600),ray=new T.Raycaster()
const labels=$('labels'),details=$('details'),query=$('query'),results=$('results'),nav=$('views')
let w,h,mobile,sel=null,mode=0,state=[],goal=[],plan=false,drag=new Map(),moved=false,pending=0
const westLinks='<div class="refrow"><a target="_blank" rel="noopener" href="https://jjc.jnu.edu.cn/2026/1027/c4802a865579/page.htm">校方交付公告 ↗</a><a target="_blank" rel="noopener" href="https://www.gcpo.com.cn/gcpo/c100055/202606/b810f49f57344ff785b58f2a1710969d.shtml">项目配图 ↗</a></div>'
function study(on){
 clearSelection()
 for(let b of build)if(b.study){b.study.visible=on;if(b.zone)b.mesh.visible=!on}
 $('west').checked=on;$('westflag').hidden=!on
 renderer.shadowMap.needsUpdate=true
 if(on){
 view(4)
 goal=limit([245,749,1.69,mobile?.96:.66,mobile?674:762])
 }else start()
}
$('west').onchange=e=>study(e.target.checked)
$('westflag').onclick=()=>study(false)
const shots=tour({build,renderer,scene,canvas,start,hideTools,clearSelection})
const views=[
 ['全景','cube',1000,934,.34,.83,1840],
 ['南门','gate',1203,1518,.445,.39,290],
 ['镜湖','lake',1027,998,.59,.51,785],
 ['教学区','book',1155,1140,.77,.73,920],
 ['西区宿舍','dorm',332,744,.446,.86,810],
 ['运动区','sport',1695,675,.60,.87,840]]
const main=['图书馆','恒大楼','南门','T17','东运动场','山顶公园','法学院','F1','F2','B 组团','D 组团','暨伯学院','N4','体育馆','西运动场','五洲广场','E 组团','T9','镜湖','A 组团','东门','N1','N2','生活中心','公寓3','T2']
const short={T17:'西区宿舍',T9:'北区宿舍','公寓3':'人才公寓',T2:'学生宿舍',N1:'第一食堂',N2:'春晖园',N4:'N4 食堂'}
const order=build.filter(b=>b.u).sort((a,b)=>(main.includes(a.u)?main.indexOf(a.u):100)-(main.includes(b.u)?main.indexOf(b.u):100))
for(let b of order){
 let tag=document.createElement('button');tag.textContent=b.u
 tag.style.setProperty('--dot',({'学生宿舍':'#cf8052','运动场馆':'#4e81af','生活服务':'#bb934e','景观':'#4e9c83'})[b.k]||'#326d5c')
 tag.onclick=e=>{if(e.detail&&moved)return;if(b.u==='T17'&&state[4]>1580){view(4)}else focus(b)}
 labels.append(tag);b.tag=tag
}
views.forEach(([n,i],k)=>{let a=document.createElement('button');a.innerHTML=icon(i)+n;a.onclick=()=>view(k);nav.append(a)})
function updateActive(){[...nav.children].forEach((b,i)=>b.classList.toggle('active',mode===i))}
function limit(s){s[0]=T.MathUtils.clamp(s[0],0,2048);s[1]=T.MathUtils.clamp(s[1],0,1950);s[3]=T.MathUtils.clamp(s[3],.21,Math.PI/2-.0001);s[4]=T.MathUtils.clamp(s[4],98,Math.max(5000,3400*w/h));return s}
function view(i,now=false){
 mode=i;updateActive();clearSelection();hideTools()
 let [x,z,a,e,d]=views[i].slice(2)
 if(!i){
 let yaw=mobile?.25:.34, tilt=mobile?1.06:.81
 if(w/h>1.9)tilt=.67
 let W=[],H=[]
 for(let [X,Z] of [[16,548],[983,33],[1550,142],[2048,666],[862,1962],[265,1490],[125,1123],[101,680],[1620,290],[385,980]]){
 W.push(X*Math.cos(yaw)-Z*Math.sin(yaw));H.push(X*Math.sin(yaw)+Z*Math.cos(yaw))}
 let lo=Math.min(...W),hi=Math.max(...W),top=Math.min(...H),bottom=Math.max(...H),u=(lo+hi)/2,v=(top+bottom)/2
 d=Math.max((hi-lo)*(mobile?1.11:1.05),(bottom-top)*Math.sin(tilt)*w/(h-(mobile?200:211)))
 x=Math.cos(yaw)*u+Math.sin(yaw)*v;z=-Math.sin(yaw)*u+Math.cos(yaw)*v
 a=yaw;e=tilt
 }else d=Math.max(d*(mobile?1.09:1),d*.72*w/Math.max(220,h-(mobile?185:125)))
 if(i===4&&mobile){d=530;x=298;z=757;e=.98}goal=limit([x,z,a,e,d]);if(now)state=goal.slice();start()
}
function clearSelection(){
 if(sel?.mesh){sel.mesh.material=sel.orig;sel.glow?.dispose()}
 sel=null;details.hidden=true;document.body.classList.remove('selected');start()
}
function focus(b){
 hideTools();clearSelection();mode=-1;updateActive()
 if(b.t===1&&!plan)setPlan(true)
 sel=b
 if(b.mesh){b.orig=b.mesh.material;b.glow=b.orig.clone();b.glow.onBeforeCompile=b.orig.onBeforeCompile;if(!b.detail)b.glow.color.set('#ffbc73');b.mesh.material=b.glow}
 let d=b.zoom||(b.k==='学生宿舍'?365:Math.min(785,Math.max(430,Math.max(...b.s.flatMap(s=>s[2].map(p=>Math.max(...p[0].map(v=>Math.hypot(v[0]-b.p[0],v[1]-b.p[1])))) ))*3.65)))
 let a=state[2],e=.67
 d=Math.max(d,d*.68*w/Math.max(h-145,230));let off=mobile?.03*d:-Math.min(.08*d,b.h/unit*.38)
 goal=limit([b.p[0]+Math.sin(a)*off,b.p[1]+Math.cos(a)*off,a,e,d])
 let extra=b.h?[b.f?b.f+' 层':'',b.h?'主体约 '+b.h+' 米':''].filter(Boolean).join('　·　'):''
 details.innerHTML='<button aria-label="关闭地点信息">'+icon('close',16)+'</button><small>'+b.k+'　/　'+(b.approx?'位置示意 · 门面待核':b.study?.visible?'校方方案 · 竣工外观待核':b.typology?'同类高层参考 · 未逐栋核实':b.detail?(b.u.startsWith('T')&&!b.observed?'同类宿舍参考 · 未逐栋核实':'实拍参考'):b.t===1?'规划体量':b.s?'立面待核 · 白模':'区位示意')+'</small><h2>'+b.n+'</h2>'+(extra?'<div>'+extra+'</div>':'')+'<p>'+(b.d||'轮廓参考总平面示意图，细节待实景复核。')+'</p>'
 if(b.zone&&!b.study?.visible)details.innerHTML+=shots.link(b)
 if(b.study)details.innerHTML+=westLinks+'<button class="go" id="westtoggle">'+(b.study.visible?'返回默认外观':'预览西区方案 · 非实拍')+' →</button>'
 else if(!b.zone)details.innerHTML+=shots.link(b);
 if(b.study)$('westtoggle').onclick=()=>study(!b.study.visible);
 details.hidden=false;details.querySelector('button').onclick=clearSelection;document.body.classList.add('selected');start()
}
function setPlan(v){if(!v&&sel?.t===1)clearSelection();plan=v;$('plan').checked=v;showPlan(v);renderer.shadowMap.needsUpdate=true;start()}
const project=(x,z,y=0)=>{const p=new T.Vector3(x,y,z).project(cam);return [(p.x+1)*w/2,(1-p.y)*h/2]}
function draw(){
 if(shots.render())return
 let [x,z,a,e,d]=state,si=Math.sin(a),co=Math.cos(a),dist=4400*Math.cos(e)
 cam.position.set(x+si*dist,4400*Math.sin(e),z+co*dist);cam.lookAt(x,0,z)
 cam.left=-d/2;cam.right=d/2;cam.top=d*h/w/2;cam.bottom=-cam.top;cam.updateProjectionMatrix()
 renderer.render(scene,cam);$('load').hidden=true
 $('north').querySelector('svg').style.transform='rotate('+a+'rad)'
 let value=[1,2,5,10,20,25,50,75,100,150,200,250,500].filter(m=>m/unit*w/d<105).at(-1)||1
 $('ruler').dataset.value=value+' m';$('ruler').style.width=value/unit*w/d+'px'
 $('vertical').innerHTML=icon('top')+(goal[3]>1.54?'恢复斜视':'切换到正俯视')
 document.body.classList.toggle("zoomed",d<1750);let far=d>1580&&mode!==4,boxes=[],count=0
 for(let b of [...order].sort((a,b)=>Number(b===sel)-Number(a===sel)||(mode===4?Number(/^T1[4-9]|^T20|^N4/.test(b.u))-Number(/^T1[4-9]|^T20|^N4/.test(a.u)):0))){
 let el=b.tag,[px,py]=project(...b.p,b.h/unit+3);py-=30
 let text=b.caption||({F1:"化学与材料学院",F2:"药学院"})[b.u]||far&&short[b.u]||((b.u==='N4'||b.u==='N1'||b.u==='N2')?short[b.u]:b.u)
 let len=mobile?text.length*8+24:text.length*12+32,ok=$('names').checked&&(!far||main.includes(b.u))&&(b.t!=1||plan)&&px>len/2+12&&px<w-len/2-12&&py>(mobile?142:105)&&py<h-110
 if(px>w-(mobile?56:92)-len/2&&Math.abs(py-(mobile?h-218:h/2))<(mobile?149:184))ok=false
 if(sel&&px<325&&py>h-390)ok=false
 if(ok&&(boxes.some(([i,j,l])=>Math.abs(py-j)<(mobile?35:46)&&Math.abs(px-i)<(l+len)/2+7)||count>=(mobile?8:far?13:18)))ok=false
 el.hidden=!ok;if(!ok)continue
 if(el.textContent!==text)el.textContent=text
 el.classList.toggle('sel',sel===b)
 el.style.transform='translate('+Math.round(px)+'px,'+Math.round(py)+'px) translate(-50%,-50%)'
 boxes.push([px,py,len]);count++
 }
}
let last=0
function frame(t){
 pending=0;let u=1-Math.exp(-Math.min(50,t-last)/120);last=t;let more=false
 state=state.map((n,i)=>{let diff=goal[i]-n;if(Math.abs(diff)<(i==2||i==3?.0004:.12))return goal[i];more=true;return n+diff*u})
 draw();if(more)start()
}
function start(){if(!pending)pending=requestAnimationFrame(frame)}
function resize(){if(shots.active()){w=innerWidth;h=innerHeight;mobile=w<721;renderer.setSize(w,h);start();return}w=innerWidth;h=innerHeight;mobile=w<721&&h>530;renderer.setPixelRatio(Math.min(2,devicePixelRatio*1.2));renderer.setSize(w,h);if(mode>=0)view(mode,true);start()}
function hideTools(){$('layer').hidden=results.hidden=true;$('layers').classList.remove('active');query.blur()}
function norm(x){return x.toLowerCase().replace(/[-·\s栋号楼]/g,'')}
function search(){
 let q=norm(query.value),lst=build.filter(b=>norm(b.n+b.k+(b.alias||"")+(b.zone?b.zone+'宿舍':'')+(b.u==='生活中心'?'西雅星安生活中心西亚兴安生活中心西雅星安生活服务中心超市':'')+(b.u==='N2'?'二饭二食堂春晖园钟楼':'')+(b.u==='门诊楼'?'校医室医务室医院':'')+(b.u||'')+(b.n.startsWith('T')?b.n.match(/\d+/)[0]+'宿舍':'')+b.n.replaceAll('运动场','操场')+(b.u==='N4'?'第四食堂四饭堂西区食堂':'')+(b.u==='恒大楼'?'H组团':'')+(b.u==='图书馆'?'惠全':'')).includes(q))
 if(q)lst.sort((a,b)=>Number(norm(b.u||'')===q)-Number(norm(a.u||'')===q))
 else lst=[...order,...build.filter(b=>!b.u)]
 results.hidden=false;$('layer').hidden=true;results.innerHTML='<p>'+(lst.length?(q?'找到 '+lst.length+' 个地点':'校园地点　'+lst.length):'没有找到该地点，试试“宿舍”或“镜湖”')+'</p>'
 for(let b of lst){let el=document.createElement('button');el.innerHTML=icon('pin',16)+b.n+'<span>'+(b.t==1?'规划':b.k)+'</span>';el.onclick=()=>{query.value='';focus(b)};results.append(el)}
 results.scrollTop=0
}
query.onfocus=query.oninput=search
$('catalog').onclick=()=>{if(results.hidden)query.focus();else hideTools()}
$('layers').onclick=()=>{results.hidden=true;$('layer').hidden=!$('layer').hidden;$('layers').classList.toggle('active',!$('layer').hidden)}
$('info').onclick=()=>{hideTools();$('about').showModal()}
$('vertical').onclick=()=>{let toTop=goal[3]<1.54;if(mode===0&&toTop)goal[4]*=1.32;if(mode===0&&!toTop){view(0);return}goal[3]=toTop?Math.PI/2-.0001:.76;hideTools();start()}
$('plan').onchange=e=>setPlan(e.target.checked);$('names').onchange=start
$('north').onclick=()=>{goal[2]=Math.round(goal[2]/(Math.PI*2))*Math.PI*2;start()}
const rotateButton=$('rotate'),hint=document.querySelector('.credit'),panHint=hint.innerHTML
let rotationMode=false
function setRotation(on){
 rotationMode=on
 rotateButton.setAttribute('aria-pressed',String(on))
 rotateButton.title=on?'恢复左键平移（Esc）':'开启左键旋转'
 document.body.classList.toggle('rotating',on)
 hint.innerHTML=on?'左键旋转 <span> / </span> Esc 恢复平移':panHint
}
rotateButton.onclick=()=>{hideTools();setRotation(!rotationMode)}
// A browser may suppress the synthetic click immediately after a touch drag.
rotateButton.addEventListener('touchend',e=>{
 if(!e.cancelable||e.touches.length||e.changedTouches.length!==1)return
 e.preventDefault()
 const t=e.changedTouches[0]
 if(document.elementFromPoint(t.clientX,t.clientY)===rotateButton)rotateButton.click()
},{passive:false})
$('reset').onclick=()=>{setRotation(false);view(0)}
function zoom(k,x=w/2,y=h/2){let d=goal[4];goal[4]*=k;limit(goal);pan(x-w/2,y-h/2,goal[4]-d);start()}
$('plus').onclick=()=>zoom(.7);$('minus').onclick=()=>zoom(1/.7)
// Ground displacement for a screen vector in the orthographic overview.
function offset(dx,dy,d=goal[4]){
 const c=Math.cos(goal[2]),s=Math.sin(goal[2])
 dy/=Math.sin(goal[3])
 return [d*(dx*c+dy*s)/w,d*(dy*c-dx*s)/w]
}
function pan(dx,dy,d){
 const [x,z]=offset(dx,dy,d)
 goal[0]-=x;goal[1]-=z;limit(goal)
}
function hit(x,y){ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),cam);let v=ray.intersectObjects(targets,false).find(i=>plan||build[i.object.userData.idx].t!==1);if(v)return build[v.object.userData.idx];const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());if(p)return build.find(b=>!b.mesh&&Math.hypot(p.x-b.p[0],p.z-b.p[1])<(b.u.includes('运动场')?95:48))}
function beginDrag(e){
 if(shots.active()||drag.size>=2)return
 hideTools()
 if(!drag.size){goal=state.slice();moved=false}
 else moved=true
 const tag=e.target.closest('#labels button')
 ;(tag||canvas).setPointerCapture(e.pointerId)
 drag.set(e.pointerId,{x:e.clientX,y:e.clientY,tag,rotate:rotationMode||e.button!==0||e.shiftKey,modified:e.shiftKey})
}
function moveDrag(e){
 const p=drag.get(e.pointerId)
 if(!p||shots.active())return
 const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
 if(!moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?7:4))return
 moved=true;document.body.classList.add('dragging')
 if(drag.size===2){
  // Keep the point under the two-finger midpoint fixed while pinching or turning.
  const q=[...drag.values()].find(v=>v!==p)
  const [a,b]=offset((p.x+q.x-w)/2,(p.y+q.y-h)/2)
  const u=p.x-q.x,v=p.y-q.y,U=x-q.x,V=y-q.y
  const before=Math.hypot(u,v),after=Math.hypot(U,V)
  if(Math.min(before,after)>10){
   goal[4]*=before/after
   goal[2]+=Math.atan2(u*V-v*U,u*U+v*V)
   limit(goal)
  }
  const [c,d]=offset((x+q.x-w)/2,(y+q.y-h)/2)
  goal[0]+=a-c;goal[1]+=b-d
 }else if(p.rotate){goal[2]-=dx*.005;goal[3]+=dy*.005}
 else pan(dx,dy)
 p.x=x;p.y=y;state=limit(goal).slice();start()
}
function endDrag(e){
 const p=drag.get(e.pointerId)
 if(!p)return
 drag.delete(e.pointerId)
 if(!drag.size)document.body.classList.remove('dragging')
 if(e.type!=='pointerup'){moved=true;return}
 if(shots.active()||moved||p.tag||p.modified||e.button!==0)return
 const b=hit(e.clientX,e.clientY)
 if(b)focus(b);else clearSelection()
}
for(const surface of [canvas,labels]){
 surface.onwheel=e=>{if(shots.active())return;e.preventDefault();zoom(Math.exp(Math.max(-.35,Math.min(.35,e.deltaY*.0014))),e.clientX,e.clientY)}
 surface.oncontextmenu=e=>e.preventDefault()
 surface.onpointerdown=beginDrag
 surface.onpointermove=moveDrag
 surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=endDrag
}
window.addEventListener('blur',()=>{
 if(drag.size){drag.clear();moved=true;document.body.classList.remove('dragging')}
})
canvas.ondblclick=e=>{if(moved||shots.active())return;if(!hit(e.clientX,e.clientY))zoom(.55,e.clientX,e.clientY)}
window.onkeydown=e=>{if(shots.active())return;if($('about').open)return;if(e.key==='Escape'){if(rotationMode){setRotation(false);return}hideTools();clearSelection()}if(e.key==='/'&&document.activeElement!==query){e.preventDefault();query.focus()}if(!e.isComposing&&e.key==='Enter'&&document.activeElement===query)results.querySelector('button')?.click()}
window.onresize=resize;resize()

