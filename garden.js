import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {axis,plantHere,entranceClearance} from './ground'
import D from './model.json'
// Seeded canopy cards for the grove and boulevard. No photographs in the textures.
let sd=15231;const rnd=()=>((sd=sd*16807%2147483647)/2147483647)
function crown(id){
 let c=document.createElement('canvas');c.height=c.width=512;let g=c.getContext('2d')
 const circle=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,r*.76,rnd()*2,0,Math.PI*2);g.fill()}
 function stem(x,y,u,v,w){
 g.lineWidth=w;g.strokeStyle='#574633';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 stem(256,510,256,230,15)
 for(let j=0;j<16;j++){let a=j*2.4,d=rnd()*146;stem(256,415-rnd()*76,256+Math.sin(a)*d,217+Math.cos(a)*d,6)}
 let arr=Array.from({length:72},(_,i)=>{let a=i*2.399,d=Math.sqrt(rnd())*167;return [256+d*Math.sin(a),218+d*Math.cos(a)*.85,35+rnd()*30]}).sort((a,b)=>b[1]-a[1])
 for(let [x,y,r] of arr){
 const h=95+id*10+rnd()*13,l=27+15*(1-y/400)+rnd()*10
 circle(x,y,r*.83,'hsl('+h+' 32% '+(l*.56)+'%)')
 for(let j=0;j<100;j++){
 let a=rnd()*6.28,d=Math.sqrt(rnd())*r
 let q=x+d*Math.sin(a),p=y+.83*d*Math.cos(a)
 circle(q,p,rnd()*9+2,'hsl('+(h+rnd()*8)+' '+(23+rnd()*18)+'% '+(l+(y-p)*.28+rnd()*12-9)+'%)')
 }
 for(let j=0;j<240;j++){
 let a=rnd()*6.28,d=Math.sqrt(rnd())*r*1.16
 let q=x+d*Math.sin(a),p=y+.83*d*Math.cos(a)
 circle(q,p,rnd()*3.1+.9,'hsl('+(h-rnd()*13)+' '+(26+rnd()*21)+'% '+(l+(y-p)*.22+rnd()*28-10)+'%)')
 }
 }
 return texture(c)
}
function palm(){
 let c=document.createElement('canvas');c.height=768;c.width=640;let g=c.getContext('2d')
 g.fillStyle='#614a33';g.fillRect(306,245,27,526)
 for(let j=0;j<63;j++){g.fillStyle='#94775c';g.fillRect(306,268+j*8,25,4)}
 g.lineCap='round'
 for(let j=0;j<33;j++){
 let s=j%2?1:-1,l=90+rnd()*205,y=190-rnd()*212,down=175+rnd()*190
 g.strokeStyle='#486328';g.lineWidth=5;g.beginPath();g.moveTo(320,253);g.quadraticCurveTo(320+l*s*.56,y,320+l*s,down);g.stroke()
 for(let i=1;i<=65;i++){
 let t=i/65,x=320+l*s*(1.12*t-.12*t*t),v=253*(1-t)**2+2*y*(1-t)*t+down*t*t
 g.strokeStyle='hsl('+(70+rnd()*37)+' 43% '+(19+rnd()*26)+'%)';g.lineWidth=rnd()*3.4+1
 let length=(42+rnd()*35)*Math.sin(Math.PI*t)**.5
 g.beginPath();g.moveTo(x,v);g.quadraticCurveTo(x+20*s,v+length*.4,x+13*s,v+length);g.stroke()
 }}
 return texture(c)
}
function texture(c){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function garden(parent){
 const arbor=new T.Group(),sets=[[],[],[],[]]
 const add=(x,z,s=1,kind=Math.floor(rnd()*3),y=.2)=>entranceClearance(x,z)&&sets[kind].push([x,z,s,y])
 const local=(cx,cz,x,z,s,i,y)=>{const [u,v]=axis(x,z);add(cx+u,cz+v,s,i,y)}
 for(let [x,z,s] of D.trees){
 if(!plantHere(x,z))continue
 add(x,z,s*1.08)
 }
 for(let sign of [-1,1]){
 local(1061,588,22,sign*15.8,.55)
 local(1061,588,23,sign*19.4,.41)
 for(let j=0;j<20;j++)local(1045,1191,sign*69,50+16*j,1.07+rnd()*.23,j>=14?3:undefined)
 for(let j=0;j<8;j++)local(901,912,sign*(20+j*4.7),71+rnd()*3,.72+rnd()*.29)
 for(let j=0;j<6;j++)local(901,912,sign*(58+j*8),42,.61+rnd()*.13,undefined,7.5)
 for(let j=0;j<5;j++)local(901,912,sign*106,45+10*j,.75)
 for(let j=0;j<10;j++)local(1045,1191,sign*(21+j*7),9,.32)
 }
 for(let j=0;j<26;j++){
 let x=-115+j*9
 if(Math.abs(x)>29)local(1187,770,x,65,.72+rnd()*.26)
 }
 for(let [i,list] of sets.entries()){
 let t=i===3?palm():crown(i)
 let geo=mergeGeometries([0,1,2].map(j=>new T.PlaneGeometry(i===3?16:17,i===3?19:17).translate(0,i===3?9.5:8.5,0).rotateY(j*Math.PI/3)))
 const a=geo.attributes.normal;for(let j=0;j<a.count;j++)a.setXYZ(j,0,1,0)
 const clump=new T.InstancedMesh(geo,new T.MeshBasicMaterial({map:t,alphaTest:.37,side:T.DoubleSide}),list.length),tree=new T.Object3D()
 list.forEach(([x,z,s,y],id)=>{tree.position.set(x,y,z);tree.rotation.y=rnd()*6.28;tree.scale.set(s*(.85+rnd()*.33),s,s);tree.updateMatrix();clump.setMatrixAt(id,tree.matrix);clump.setColorAt(id,new T.Color().setScalar(.7+rnd()*.44))})
 clump.castShadow=true;arbor.add(clump)
 }
 let hedge=[],flowers=[]
 const put=(x,z,w,d,h,y=0)=>hedge.push(new T.BoxGeometry(w,h,d).rotateY(.446).translate(x,y+h/2,z))
 for(let sign of [-1,1])for(let j=0;j<2;j++){
 let [x,z]=axis(sign*79,29+j*20);put(901+x,912+z,51,2,1.9,7.3)
 }
 for(let [x,z] of [[924,1135],[1036,1023]])for(let sign of [-1,1]){
 let [u,v]=axis(sign*8.5,0);put(x+u,z+v,1.65,139,1.04,7)
 for(let j=0;j<120;j++){let [p,q]=axis(sign*(8.2+rnd()),rnd()*139-69.5);flowers.push([x+p,7.6+rnd()*.93,z+q,rnd()*.38+.24])}
 }
 for(let sign of [-1,1]){
 let [x,z]=axis(sign*8,0);put(1045+x,1191+z,1.5,17,1.1)
 }
 const bush=new T.Mesh(mergeGeometries(hedge),new T.MeshStandardMaterial({color:0x526c36}));arbor.add(bush)
 let fill=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial(),flowers.length),obj=new T.Object3D()
 flowers.forEach(([x,y,z,s],i)=>{obj.position.set(x,y,z);obj.scale.setScalar(s);obj.updateMatrix();fill.setMatrixAt(i,obj.matrix);fill.setColorAt(i,new T.Color([0x668525,0x497438,0x788927,0xd93356,0xe55075][Math.floor(rnd()*5)]))})
 arbor.add(fill);parent.add(arbor);return arbor
}

