import * as T from 'three'
import {unit} from './ground'
const {sin,cos,PI,abs,round,max,min}=Math
const H=1/unit
const ivory=0xe6d7b8, sand=0xd5bd91,grain=0xc9ad80, cool=0xf0e6d0, buff=0xbaa384,red=0x994e40, brick=0xa76a53,umber=0x654439,slate=0x445462,blue=0x32537a,teal=0x256174,blueglass=0x426782,glass=0x45616f,edge=0x293942,shadow=0x242c32,steel=0x83929b,pearl=0xe7e5dc,white=0xfffcf6,ink=0x24303a,gray=0x8d8d84
const palette=new Map()
function rgb(c){if(!palette.has(c))palette.set(c,new T.Color(c).toArray());return palette.get(c)}
const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide})
class Builder{
 constructor(b,angle=-.446){this.b=b;this.pos=[];this.col=[];this.indices=[];this.labels=[];this.a=angle;this.rot=null}
 point(x,y,z){
 if(this.rot){let [cx,cz,a]=this.rot;let u=x*cos(a)-z*sin(a);z=cz+x*sin(a)+z*cos(a);x=cx+u}
 return [x,y,z]}
 face(c,...vs){
 let j=this.pos.length/3;const color=rgb(c)
 for(let v of vs){this.pos.push(...v);this.col.push(...color)}
 this.indices.push(j,j+1,j+2);if(vs.length===4)this.indices.push(j,j+2,j+3)
 }
 box(x,z,w,d,h,y,c,ang=0,cap=c){
 let a=cos(ang)*w/2,b=sin(ang)*w/2,k=-sin(ang)*d/2,l=cos(ang)*d/2
 const p=(i,j,t)=>this.point(x+a*i+k*j,y+h*t,z+b*i+l*j)
 let v=[p(-1,1,0),p(1,1,0),p(1,-1,0),p(-1,-1,0),p(-1,1,1),p(1,1,1),p(1,-1,1),p(-1,-1,1)]
 for(let i=0;i<4;i++)this.face(c,v[i],v[(i+1)%4],v[(i+1)%4+4],v[i+4])
 this.face(cap,v[4],v[5],v[6],v[7]);this.face(c,v[0],v[3],v[2],v[1])
 }
 plane(x,z,w,h,y,c){this.face(c,this.point(x-w/2,y,z),this.point(x+w/2,y,z),this.point(x+w/2,y+h,z),this.point(x-w/2,y+h,z))}
 at(x,z,a,draw){const prior=this.rot;this.rot=[x,z,a];draw();this.rot=prior}
 post(x,z,r,s,h,y,c,n=10){for(let i=0;i<n;i++){
 let p=(j,t)=>this.point(x+cos(j*PI*2/n)*(t?s:r),y+t*h,z-sin(j*PI*2/n)*(t?s:r))
 this.face(c,p(i,0),p(i+1,0),p(i+1,1),p(i,1));if(s)this.face(c,p(i,1),p(i+1,1),this.point(x,y+h,z))}}
 roof(x,z,w,d,y,rise,c,hip=false,rotate=false){
 if(rotate)[w,d]=[d,w]
 let l=w/2,k=d/2,peak=hip?max(0,l-k):l
 const p=(u,h,v)=>rotate?this.point(x-v,y+h,z+u):this.point(x+u,y+h,z+v)
 for(let i of [-1,1]){
 this.face(c,p(-l,0,i*k),p(l,0,i*k),p(peak,rise,0),p(-peak,rise,0))
 this.face(hip?c:buff,p(i*l,0,-k),p(i*l,0,k),p(i*peak,rise,0))
 for(let j=0;j<=2*k;j+=1.22){
 let u=-l+(l-peak)*(j/(2*k)),v=i*k*(1-j/(2*k)),t=rise*j/(2*k)
 this.face(0x47596b,p(u,t+.035,v),p(-u,t+.035,v),p(-u,t+.04,v+i*.08),p(u,t+.04,v+i*.08))
 }}
 this.box(x,z,rotate?d:w,rotate?w:d,.48,y-.45,0x3d454b)
 if(peak>.2)this.box(x,z,rotate?.5:2*peak,rotate?2*peak:.5,.33,y+rise-.1,0x687a88)
 }
 text(x,y,z,w,h,fn,angle=0){
 let canvas=document.createElement('canvas');canvas.width=1536;canvas.height=Math.min(1600,Math.round(1536*h/w))
 let ctx=canvas.getContext('2d');ctx.scale(canvas.width/w,canvas.height/h);ctx.textAlign='center';ctx.textBaseline='middle';fn(ctx,w,h)
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 let t=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.12,side:T.FrontSide}))
 t.position.set(x,y,z);t.rotation.y=-angle;t.name=this.b.n+' · 字牌';this.labels.push(t)
 }
 finish(){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(this.col,3));geo.setIndex(this.indices);geo.computeVertexNormals()
 const [x,z]=this.b.origin||this.b.p
 geo.rotateY(-this.a).translate(x,0,z);geo.computeBoundingBox()
 let obj=new T.Mesh(geo,skin);obj.name=this.b.n;obj.castShadow=obj.receiveShadow=true
 for(let l of this.labels){l.position.applyAxisAngle(new T.Vector3(0,1,0),-this.a).add(new T.Vector3(x,0,z));l.rotation.y-=this.a;obj.add(l)}
 return obj
 }
}
function panel(m,x,z,w,h,y,c,n=3,rails=1){
 m.plane(x,z,w,h,y,c)
 for(let j=1;j<n;j++)m.plane(x-w/2+j*w/n,z+.035,.14,h,y,edge)
 for(let j=1;j<=rails;j++)m.plane(x,z+.045,w,.13,y+h*j/(rails+1),edge)
 m.plane(x,z+.03,w,.26,y+h-.26,0x253b48)
}
function stairs(m,x,z,w,len,h,steps,mat=0xbab8ae){
 for(let i=0;i<steps;i++)m.box(x,z+len*(i+.5)/steps,w,len/steps+.02,h*(steps-i)/steps,0,mat)
}
function gate(m){
 const band=(r,R,z,d,c,n=96)=>{
 const p=(i,a,t)=>[cos(i*PI/n)*a,sin(i*PI/n)*a*.85+.6,z+t*d/2]
 for(let i=0;i<n;i++){
 for(let t of [-1,1])m.face(c,p(i,r,t),p(i,R,t),p(i+1,R,t),p(i+1,r,t))
 for(let a of [r,R])m.face(c,p(i,a,1),p(i,a,-1),p(i+1,a,-1),p(i+1,a,1))
 }}
 for(let s of [-1,1]){
 band(27,35,s*4.45,2.05,white)
 for(let [r,k] of [[27,.4],[29.1,.21],[29.5,.22],[34.5,.38]])band(r,r+k,s*5.55,.36,pearl)
 m.box(31*s,0,10.2,12,1.05,0,pearl)
 m.box(40.6*s,0,11.4,9.3,6,0,white);m.box(40.6*s,0,12.3,10,.65,6,pearl);m.box(40.6*s,0,11,9,.1,6.66,slate)
 m.box(50*s,0,9,1.4,4.6,0,red);m.box(50*s,0,9.5,2,.55,4.6,pearl)
 for(let x of [37,44,54])m.post(x*s,4.95,.6,.55,6,0,white)
 }
 for(let j=0;j<19;j++){
 let a=PI*(j+.5)/19;m.box(31*cos(a),0,1,8,6,.85*31*sin(a)-2.4,pearl)
 }
 band(26.92,27.22,0,8,0xefe2cd)
 for(let i=1;i<46;i++){
 let a=PI*i/46
 for(let j of [-2,0,2])m.box(26.87*cos(a),j,.23,.22,.24,26.87*.85*sin(a)+.49,0x937954)
 }
 m.box(0,9,146,42,.17,.04,0xcdbda8);for(let i=-30;i<=30;i++)m.box(i*2.4,9,.035,42,.06,.19,buff);for(let i=0;i<12;i++)m.box(0,i*2.5,145,.055,.06,.19,buff);m.box(0,0,54,.18,1.8,0,steel)
 for(let i=-26;i<=26;i++)m.box(i,0,.13,.32,2.14,0,ink)
 m.box(0,0,54,.5,.16,2,edge);for(let i=-26;i<26;i++){for(let s of [-1,1])for(let k=0;k<7;k++)m.box(i+.5+s*(k-3)*.13,.27,.15,.15,.24,.37+k*.2,steel)}
 m.text(0,15.8,5.86,70,32,(g,w,h)=>{
 g.translate(35,31.2);g.scale(1,.85)
 const words=(s,r,step,size,font)=>Array.from(s).forEach((ch,j)=>{
 g.save();g.rotate((j-(s.length-1)/2)*step);g.font='bold '+size+'px '+font
 g.fillStyle='#72532a';g.fillText(ch,.05,-r+.09);g.fillStyle='#c69340';g.fillText(ch,0,-r);g.restore()})
 words('暨南大学',32,.2,3.42,'KaiTi,STKaiti,serif');words('JINAN UNIVERSITY',28.2,.039,1.36,'Georgia,serif')
 })
}
function library(m){
 // Seventeen repeated bays. The U-shaped wings on the plan are the podium.
 const W=210,Z=16,h=32*H
 m.box(2,-15,W,62,h,0,ivory,0,0xa4a298)
 m.box(2,-15,W-4,59,.4,h,0xb6b2a4)
 for(let s of [-1,1]){
 m.box(2+s*78,36,54,43,6.6,0,sand,0,0xd9cdb8)
 m.box(2+s*78,38,56,43,.65,6.65,ivory)
 m.box(2+s*78,38,45,31,.32,7.3,0x829563)
 m.box(2+s*78,58,52,.8,.75,7.5,steel)
 m.at(2+s*105.01,-15,-s*PI/2,()=>{
  m.plane(0,.06,57,h-5,2,glass)
  for(let i=0;i<=12;i++)m.box((i-6)*4.8,.35,.66,.85,h-4,2,sand)
  for(let i=0;i<6;i++)m.box(0,.3,58,.72,1.1,5+i*7.35,ivory)
 })
 }
 m.at(2,-46.01,PI,()=>{m.plane(0,.1,204,h-4,2,glass)
 for(let i=-17;i<=17;i++)m.box(i*6,.42,.84,.87,h-4,2,sand)
 for(let i=0;i<6;i++)m.box(0,.4,204,.92,1.15,4+i*7.5,ivory)})
 m.plane(2,Z+.09,205,h-3,0,edge)
 for(let j=0;j<17;j++){
 let x=2+(j-8)*12
 m.box(x-6,Z+.54,1.35,1.8,h-1,1,0xdabe91)
 panel(m,x,Z+.22,10.65,9,1,0x2e515f,4)
 for(let t=0;t<5;t++){
 let y=11.2+t*7.88
 for(let k=-2;k<=2;k++){
 let shade=[0x345364,0x55768a,0x59778c,0x3f6075,0x436980][(j*11+t*7+k+8)%5]
 panel(m,x+k*2.12,Z+.22,1.99,6.53,y,shade,1,2)
 if(k<2)m.box(x+k*2.12+1.06,Z+.63,.35,1.12,7.93,y-.1,grain)
 if(k%2===0){
 for(let r=0;r<4;r++){
 let v=y+.75+r*1.57
 m.plane(x+k*2.12,Z+.29,1.96,.12,v,edge)
 for(let s of [-1,1])m.plane(x+k*2.12+s*.44,Z+.31,.12,1.57,v-.68,edge)
 m.plane(x+k*2.12,Z+.32,.92,.12,v+.73,edge)
 }}

 }
 m.box(x,Z+.28,10.7,.28,1.33,y+6.5,grain)
 for(let r=0;r<4;r++)m.plane(x,Z+.45,10.7,.1,y+6.67+r*.31,buff)
 }
 }
 for(let x of [-101.6,105.6])m.box(x,Z+.66,3.2,1.7,h,0,ivory)
 m.box(2,Z+.85,210,2.6,2.35,h-2.3,ivory)
 m.box(2,Z+1.7,204,4.8,1.35,9.92,sand)
 m.box(2,23,108,14,1.1,6.05,ivory);panel(m,2,16.8,75,5.6,.23,0x2a444c,26,1);for(let x=-38;x<=42;x+=10)m.box(x,24,.64,.7,6,0,edge)
 stairs(m,2,21,99,15,1.1,7)
 m.box(86,Z+1.6,10.45,.85,12.6,26.1,0x852f28)
 m.text(86,32.4,Z+2.09,10,12,(g,w,h)=>{
 g.fillStyle='#e4d3ae';g.fillRect(0,0,w,h);g.fillStyle='#913527'
 g.font='bold 5.05px KaiTi,serif';g.fillText('圖',7.38,3.3);g.fillText('書',7.38,8.7);g.save();g.scale(.89,2.06);g.fillText('館',2.8,3.05);g.restore()
 })
 for(let x of [-52,7,53])m.box(x,-12,13,24,.52,h+.3,gray)
}
function hall(m){
 // Twin teaching courts around a raised central roof.
 const h=41.4
 function wing(x,z,w,d,rows=5){
 m.box(x,z,w,d,h,0,sand,0,buff)
 for(let j=0;j<4;j++){
 let a=j*PI/2,l=j%2?d:w,dist=(j%2?w:d)/2
 m.at(x-sin(a)*dist,z+cos(a)*dist,a,()=>{
 let n=Math.max(2,round(l/10)),span=l/n
 for(let k=0;k<n;k++){
 let u=-l/2+(k+.5)*span
 for(let r=0;r<rows;r++){
 let y=1.05+r*8
 panel(m,u,.11,span-1.65,r==4?4.8:6.38,y,[0x1f5060,0x33727b,0x306572,0x396f79][(k+2*r)%4],4,r==4?1:2)
 }
 m.box(u-span/2+.3,.4,1.12,.84,h-.8,.3,sand)
 if(j===0)m.box(u-span/2+.3,.94,.8,.42,19,0,0x5f574d)
 }
 m.box(0,.4,l,.9,.78,h-2.1,grain)
 })}
 }
 wing(-5,38.7,214,19.8)
 for(let s of [-1,1]){
 wing(-5+s*62,-27,99,33)
 wing(-5+s*113,0,25,94)
 m.roof(-5+s*62,-27,101,35,h,7,blue,true)
 m.roof(-5+s*114,0,26,95,h,5.5,blue,true,true)
 let x=-5+s*101
 m.box(x,40,18,25,55,0,sand)
 m.box(x,40,19,26,.8,54.6,buff)
 m.box(x,40,18.5,25.6,.5,49,grain)
 m.roof(x,40,19,26,55.35,5.25,blue,false,true)
 panel(m,x,52.65,6.5,43.5,4.1,teal,2,9)
 m.box(x,52.7,8,.65,.45,47.6,buff)
 for(let t of [-1,1])m.box(x+t*3.8,52.7,.7,.65,43.65,4,buff)
 }
 wing(-5,-3,50,67)
 m.roof(-5,-1,38,41,42,10.5,blue,true)
 m.roof(-5,39,219,22.5,h,6.5,blue)
 m.box(-5,49.3,30,2.1,32,0,buff)
 panel(m,-5,50.42,25.6,29.8,.3,teal,7,6)
 m.box(-5,55,51,15,1.48,13.6,0x544a41,0,0xc7bdaa)
 for(let i of [-22,-9,9,22])m.box(i-5,61,1.2,1.25,13.6,0,0x584b41)
 stairs(m,-5,61.3,48,5,1.6,8)
}


function outer(m,x,z,w,d,y,h,c,draw){
 m.box(x,z,w,d,h,y,c,0,gray)
 for(let j=0;j<4;j++){
 let a=j*PI/2,l=j%2?d:w,dist=(j%2?w:d)/2
 m.at(x-sin(a)*dist,z+cos(a)*dist,a,()=>draw(l,j,y,h))
 }
}
function ge(m,l,j,y,h,n,f,c1,c2,ratio=.72){
 const s=l/n,d=h/f
 for(let r=0;r<f;r++)for(let i=0;i<n;i++){
 let x=-l/2+s*(i+.5)
 panel(m,x,.1,s*ratio,d*.65,y+d*(r+.21),((i*7+r*3)%5?c1:c2),s>=6?3:2,1)
 }
}
function academy(m,sign){
 function wing(x,z,w,d,top=26){
 outer(m,x,z,w,d,0,top,0xb09476,(l,j)=>{
 let n=Math.max(2,round(l/5.8)),s=l/n
 m.plane(0,.04,l,6.15,0,umber)
 ge(m,l,j,0,top,n,4,0x425b6b,0x2f465a,.74)
 for(let k=0;k<=n;k++){
 let u=(k-n/2)*s
 m.box(u,.5,.62,.98,top-6.3,5.8,ivory)
 if(k%3==0)m.box(u,.81,.84,1.16,top-6.4,5.7,ivory)
 }
 for(let t of [5.9,18.9,25.15])m.box(0,.53,l+1.4,1.15,.49,t,ivory)
 })
 m.roof(x,z,w+2.5,d+2.4,top,4.65,slate,false,d>w)

 }
 for(let side of [-1,1]){
  wing(-33*sign,side*93,81,29)
  wing(40*sign,side*94,41,27)
  wing(-36*sign,side*35,75,26)
  for(let j=0;j<4;j++){
    m.box(36*sign,side*57,13.4,52,.85,6.25*j,0xab917a,0,0x827c71)
    m.box(42*sign,side*57,.5,51,1.6,6.25*j+.58,buff)
    for(let k=0;k<6;k++)m.box(42*sign,side*(36+k*8.5),.65,.76,6.2,6.25*j,sand)
  }
  m.box(36*sign,side*57,14,50,1,25,ivory,0,gray)
   m.box(14*sign,side*91,13,16,34,0,0xba9877,0,slate)
   m.at(14*sign,side*83,side>0?PI:0,()=>{
    panel(m,0,.16,10.5,26,6.5,0x415565,5,7)
    for(let i of [-1,1])m.box(i*5.61,.42,.56,1.1,28,5.83,umber)
   })
   m.at(20.5*sign,side*91,-sign*PI/2,()=>panel(m,0,.27,14.6,6.66,26.88,0x55636d,7,2))
  for(let j=0;j<4;j++)m.box(14*sign,side*103,13,15,.85,j*6.2,0x856f5e)
 }
 atrium(m,sign)
 m.box(-68*sign,0,8,172,22.3,0,buff,0,slate)
 for(let i=-4;i<=4;i++)m.box(-72*sign,i*18,1,1,22,0,ivory)
 for(let j=0;j<4;j++)m.box(-72*sign,0,1.2,172,1.15,j*6,cream)

 for(let side of [-1,1]){
  m.at(60.5*sign,side*94,-sign*PI/2,()=>{
   m.box(0,1.03,27.8,1.5,25.83,.18,0xd2b791)
   m.plane(0,1.85,26.9,4.47,20.2,0x674b3e)
   slope(m,0,1.97,29,4.66,25.9,.54,sand,sand)
   for(let j=0;j<4;j++)panel(m,side*2,1.96,4.8,5,1.6+j*6.2,0x304553,3,2)
   for(let k of [-1,1])m.box(side*2+3*k,2,.56,.71,27.2,.1,ivory)
  })
  m.at(42*sign,side*57,-sign*PI/2,()=>{
   stairs(m,0,0,20,17,6.25,20)
   for(let i of [-1,1]){
    m.box(i*11.1,7.8,1.33,16,6.3,0,sand)
    m.box(i*11.1,7.8,1.41,16,.27,6.3,ivory)
   }
   for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    let u=(j-2)*8.5
    m.plane(u,.75,7,.21,9.1+k*6.25,0x644434)
    for(let a=-3;a<=3;a++){
     m.plane(u+a*.94,.72,.105,3.11,9.08+k*6.25,0x774839)
     m.plane(u,.73,6.7,.094,10.61+k*6.25+a*.45,0x774839)
    }
    for(let r of [-1,1])m.plane(u+3.35*r,.76,.16,3.1,9.1+k*6.25,0x644434)
   }
  })
 }
}
const cream=0xe6d5ad
function labs(m){
 function block(x,z,w,d,h,n){
 outer(m,x,z,w,d,0,h,ivory,(l,j)=>{
 let k=Math.max(2,round((l-5)/5.6)),sp=(l-5)/k,t=h/n
 m.plane(0,.03,l,t*1.38,0,red)
 m.plane(0,.03,l,t*1.19,h-t*1.19,red)
 ge(m,l-5,j,0,h,k,n,0x3a5068,0x536b80,.66)
 for(let i=0;i<=k;i++){
  let u=(i-k/2)*sp
  m.box(u,.36,.82,.72,h-2*t,t*.95,ivory)
  m.box(u,.45,.73,.8,t*1.06,h-t*1.1,0x883e36)
 }
 for(let r=2;r<n;r++)for(let i=0;i<4;i++)m.plane(0,.22,l-4.2,.13,r*t-.7+i*.38,buff)
 m.box(0,.44,l,.87,.55,h-t*1.33,ivory)
 })
 m.box(x,z,w+2.3,d+2.6,.78,h,slate)
 m.box(x,z,w-6,d-7,.85,h,0x999e99)
 for(let i=0;i<Math.floor(w/8.6)-1;i++)m.box(x-w/2+7+i*8.6,z,4,6.2,2.7,h+1,0xa8b3ae,0,0xe6ece6)
 for(let v of [-1,1]){
 m.box(x,z+v*(d/2-2),w+1,4,1.6,h,0x404954)
 m.box(x+v*w/2,z,2.9,d+1,2.1,h,slate)}
 }
 const ph=m.b.u==='F2'
 labFront(m,ph)
 if(ph){
  block(38,-88,87,33,54.6,7);block(38,-14,87,33,54.6,7)
  return
 }
 for(let z of [-14,60])block(-68,z,81,33,38.5,5)
 block(38,60,87,33,38.5,5)
 {
 const x=76,z=22
 for(let t=0;t<6;t++){m.box(x,z,15,43,1.2,t*6.53,buff);m.box(x+7,z,.42,44,1.7,t*6.53+1.2,sand)}
 for(let v of [-14,0,14])m.box(x+7,z+v,.8,.8,39,0,sand)
 for(let f=0;f<5;f++){
  m.box(82.7,22,1.88,41.2,.55,6.53*f+1.35,red)
  for(let j=-15;j<=15;j++)m.box(83.43,22+j*1.29,.13,.13,1.66,6.53*f+1.92,umber)
  m.box(83.43,22,.16,41.1,.16,6.53*f+3.47,umber)
 }
 m.box(76,22,15,41,.85,38.39,slate)
 }
 m.box(-16,22,20,100,38,0,sand,0,slate)
 m.at(-16,72,0,()=>{panel(m,0,.2,16,36,0,glass,4,6)})
}
function law(m){
 for(let [x,z,w,d,h,n] of [[-8,-15,108,35,117.3,17],[-58,19,39,63,28,4],[64,2,44,57,57.8,8]]){
 outer(m,x,z,w,d,0,h,0xcbb394,(l,j)=>{
 let k=max(3,round(l/5.5)),s=l/k
 if(n===17&&j%2){
 m.box(0,.15,l-.2,.3,h,0,ivory)
 m.plane(l*.3,.34,3,h-8,3,glass)
 return
 }
 m.plane(0,.1,l,h-5,1,0x726152)
 ge(m,l,j,1,h-6,k,n,0x3f5361,0x526879,.83)
 for(let i=0;i<=k;i++)m.box(s*(i-k/2),.68,.88,1.4,h-2,0,ivory)
 for(let f=1;f<n;f++)m.box(0,.43,l,.65,.62,1+(h-6)*f/n,sand)
 if(n===17){m.box(0,.9,15,1.7,h-4,0,0x5b5247)
 m.plane(0,1.82,10,h-6,0,0x354451)
 for(let f=1;f<6;f++)m.box(0,2,12,2,1.1,f*18,ivory)}
 m.box(0,1,l+2.2,2.5,2.8,h-4,cream)
 })
 m.box(x,z,w+4,d+3,1.45,h-.9,ivory)
 m.box(x,z,w-3,d-3,1,h,0x7e888a)
 }
 m.text(-62.5,74,-15,21,63,(g,w,h)=>{g.fillStyle='#49361e';g.font='bold 3.23px KaiTi,serif';Array.from('法学院').forEach((a,i)=>g.fillText(a,14,6+i*5));Array.from('知识产权学院').forEach((a,i)=>g.fillText(a,7,6+i*5))},PI/2)
}
function dormFace(m,l,j,top,levels,dy,documented){
 if(j%2===1){
 m.plane((j===1?1:-1)*7,.08,2.6,top-6,3,0xb6a98c)
 for(let k=0;k<levels;k++)m.plane((j===1?1:-1)*7,.15,2.15,2.65,k*dy+1.7,glass)
 return
 }
 let n=max(1,round((l-4)/6.2)),s=(l-4)/n
 m.plane(0,.11,l,8,0,0x705039)
 for(let i=0;i<n;i++){
 let u=(i-(n-1)/2)*s
 m.plane(u,.15,s-.68,top-4,0,0x60564c)
 for(let k=0;k<levels;k++){
 let y=k*dy
 panel(m,u,.19,s-.94,dy*.75,y+.62,(k+i)%3?0x384850:0x4d5f62,2,0)
 m.box(u,.87,s-.22,1.81,.4,y,0xa59680)
 m.plane(u,1.78,s-.4,1.48,y+.24,0x978e82)
 m.box(u,1.8,s-.3,.16,.17,y+1.64,0x50483b)
 if((i+k)%2===1)m.box(u+1,2.02,1.38,.68,.91,y+.88,0xc7c4af)
 }}
 for(let i=0;i<=n;i++){
  let u=(i-n/2)*s
  m.box(u,1,.98,2.1,top-4,0,ivory)
  if(documented)m.box(u,1,1.08,2.19,3*dy,0,0x745445)
 }
 if(documented)m.box(0,1,l+1.4,2.44,.7,3*dy,0x5f443b)
 m.box(0,1,l+1.3,2.2,1.25,top-5.3,cool)
 for(let j=0;j<n*2;j++)m.plane(-l/2+2.6+j*(l-3)/n/2,.17,1.45,2.9,top-3.64,edge)
}
function dormTower(m,x,z,w,top,levels,dy,one){
  m.at(x+w/2,z,-PI/2,()=>{
   m.box(0,.4,18,4,top+5,0,0xe0d1b7)
   m.box(0,.7,18.1,3.65,3*dy,0,0x755649)
   m.box(0,1,18.7,4.3,.64,3*dy,0,0x67493c)
   panel(m,0,2.65,8.5,top-3*dy-1,3*dy+.8,0x405464,6,levels-3)
   m.plane(0,2.78,6.15,top-3*dy-2,3*dy+.82,0x866358)
   panel(m,0,2.63,2.6,dy*2.5,dy*.23,glass,2,2)
   if(!one){
    for(let j=0;j<levels;j++)panel(m,-12,.2,5.15,dy-.84,.53+j*dy,0x547385,4,1)
    for(let u of [-6.9,6.9]){
     m.box(u,.6,3.6,4.7,2.4,top+5,ivory)
     m.box(u,.6,4,5,.36,top+7.4,buff)
    }
   }
  })
  if(one){
   for(let j=-3;j<=3;j++)m.box(x+w/2,z+j*2.25,8,.47,6,top+5,ivory)
   m.roof(x+w/2,z,11,18,top+11,2.5,0x874d47,true,true)
  }
}
// Match the hill dormitory facade while following each plan's perimeter.
function adaptDorm(m,b){
 const id=+b.u.slice(1),west=id>=14
 for(const [height,base,polys] of b.s){
  const top=height*H,levels=height===b.h&&b.f?b.f:round((top-4)/5.9),dy=(top-4)/levels
  let east=null
  for(const [outline] of polys){
   const pts=outline.map(([x,z])=>{
    x-=b.p[0];z-=b.p[1]
    return [x*cos(m.a)+z*sin(m.a),-x*sin(m.a)+z*cos(m.a)]
   })
   if(T.ShapeUtils.area(pts.map(p=>new T.Vector2(...p)))>0)pts.reverse()
   for(let i=0;i<pts.length;i++){
    let [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length],l=Math.hypot(u-x,v-z)
    if(l<.01)continue
    let a=Math.atan2(v-z,u-x),side=abs(sin(a))>.75
    if(side&&v<z&&l>15&&(!east||x>east[0]))east=[(x+u)/2,(z+v)/2]
    m.at((x+u)/2,(v+z)/2,a,()=>{
     m.plane(0,0,l,top,0,height<10?0x775645:0xe1d2b4)
     if(height>=10&&l>=12)dormFace(m,l,side?1:0,top,levels,dy,true)
     else if(height<10&&l>9)panel(m,0,.1,l-2,top*.45,top*.32,glass,round(l/4),1)
     m.box(0,.13,l+.1,.74,.76,top-.7,ivory)
    })
   }
   for(let tri of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[])){
    m.face(height<10?buff:0x854d47,...tri.map(i=>[pts[i][0],top,pts[i][1]]))
    m.face(0x785844,...tri.map(i=>[pts[i][0],0,pts[i][1]]))
   }
  }
  if(height<10)continue
  const pieces=west?({
   14:[[-15,18,44,31],[29,26,66,31]],15:[[-5,-5,84,33],[22,15,30,32]],
   16:[[-15,-3,67,32],[30,6,36,32]],17:[[-5,-5,84,33],[22,15,30,32]],
   18:[[16,-3,68,33],[-30,6,36,33]],19:[[-5,-5,84,33],[22,15,30,32]],
   20:[[15,-3,68,33],[-30,6,37,33]]})[id]:height===b.h?[[26,-6,62,32]]:[[-31,11,51,31],[-14,-10,18,25]]
  for(let [x,z,w,d] of pieces)m.roof(x,z,w+3,d+3,top+.05,3.8,0x854d47,true,d>w)
  if(height===b.h&&east)dormTower(m,east[0],east[1],0,top,levels,dy,false)
 }
}

function residence(m,b){
 const documented=/^T[1-4]$/.test(b.u),one=b.u==='T1',tw=b.u==='T12'
 for(let [height,y,polys] of b.s){
 let x,z,w,d
 if(one){x=0;z=0;w=134;d=30}
 else if(height===b.h){x=tw?-26:26;z=-6;w=69;d=30}
 else{x=tw?35:-35;z=10;w=52;d=30}
 const top=height*H,levels=round((top-3.6)/5.6),dy=(top-4)/levels
 outer(m,x,z,w,d,0,top,0xe1d2b4,(l,j)=>{
 dormFace(m,l,j,top,levels,dy,documented)
 })
 m.box(x,z,w+2.6,d+4,.82,top-1,ivory)
 m.roof(x,z,w+3.6,d+5,top,3.8,0x854d47,true)
 // Campus Office, T1–4: glazed corner window, brown vertical panel and a raised stair head.
 if(documented && height===b.h){
  dormTower(m,x,z,w,top,levels,dy,one)
 }
 }
}
function gym(m){
 outer(m,0,0,104,78,0,16,steel,(l,j)=>{ge(m,l,j,0,16,round(l/6),2,0x3a505c,0x628195,.95)})
 m.box(0,0,135,102,1.3,15.8,0x844e42)
 outer(m,0,0,136,104,16.6,22.5,0xa0a9b1,(l,j)=>{
 for(let i=1;i<l/3;i++)m.plane(-l/2+i*3,.03,.09,22,16.7,0x737f86)
 for(let i=0;i<9;i++)m.plane(0,.065,l,.095,17+i*2.52,0x7b838a)
 })
 m.box(0,0,137,105,.7,39,pearl)
 m.box(0,0,133,101,.72,39,slate)
 m.box(0,0,114,99,1.12,39,0xcacfd1)
 // Upper screen and inscription, based on the campus gallery.
 for(let j=0;j<4;j++){
 const a=j*PI/2,l=j%2?104:136,d=j%2?68:52
 m.at(-sin(a)*d,cos(a)*d,a,()=>{
 for(let i=0;i<round(l/5);i++){
 let x=-l/2+i*l/round(l/5),dx=l/round(l/5)
 for(let dir of [-1,1]){
 let u=dir>0?x:x+dx
 let p=(v,y)=>m.point(u+v,y,.1)
 m.face(0xc3c9cc,p(0,19),p(.15,19),p(dx*dir+.15,34),p(dx*dir,34))
 }
 }
 })
 }
 m.text(-22,36.1,52.27,57,4.4,(g,w,h)=>{
 g.fillStyle='#ddc18b';g.font='bold 2.98px SimSun, serif'
 Array.from('习近平总书记视察暨南大学').forEach((c,i)=>g.fillText(c,5+i*4.1,h/2))
 })
 m.text(0,31.4,52.27,100,7,(g,w,h)=>{
 const s='把中华优秀传统文化传播到五洲四海'
 g.font='bold 4.5px SimSun, serif'
 Array.from(s).forEach((c,i)=>{let x=w/2+(i-(s.length-1)/2)*5.4
 g.fillStyle='#49423b';g.fillText(c,x+.16,h/2+.29);g.fillStyle='#e8ce91';g.fillText(c,x,h/2)})
 })
 m.box(4,43,63,9,9,0,steel)
 stairs(m,4,47.45,38,24,9.1,30,0x939da3)
 for(let x of [-16,24])for(let i=0;i<24;i++)m.box(x,48+i,1.5,1.04,10.5-i*.395,0,0xb3bbc1)
 m.box(39,49,30,15,1.2,8.2,0xadb4bd)
 for(let x of [27,39,52])m.box(x,54,1.8,4.8,8.2,0,steel)
}


function bridge(m){
 // Bridge is placed crosswise in the local frame.
 const L=146,d=16
 m.box(0,0,L,d,.92,5.6,pearl,0,0xbeb7a7)
 for(let j=-1;j<=1;j++)m.box(0,j*5,L,.38,.075,6.52,gray)
 for(let i=-7;i<=7;i++)m.box(i*10,0,.22,15,.08,6.53,gray)
 for(let side of [-1,1]){
 for(let j=0;j<4;j++){
 let x=-L/2+(j+.5)*L/4
 for(let i=0;i<18;i++){
 let point=(k,top)=>{let u=k/18;return [x+(u-.5)*(L/4-.8),top?5.72:.1+Math.pow(sin(PI*u),.53)*5.16,side*7.8]}
 m.face(sand,point(i,0),point(i+1,0),point(i+1,1),point(i,1))
 }
 m.post(x-L/8,side*7.8,1.8,.86,3.55,0,0xc29470)
 }
 m.box(0,side*7.38,L,.57,1.25,6.55,pearl);for(let i=-70;i<73;i+=6.08)m.box(i,side*7.1,4.9,.12,.78,6.79,0xc3bfb7)
 m.box(0,side*7.38,L,.66,.28,8.17,white)
 for(let j=0;j<=24;j++){let x=-73+j*146/24
 m.box(x,side*7.38,.77,.8,2.36,6.54,white)
 m.post(x,side*7.38,.6,.38,.32,8.85,pearl,6)
 if(j%4===2){
 let z=side*7.27
 m.post(x,z,.57,.21,2.42,7.92,ink);m.post(x,z,.17,.11,3.2,10,ink,6);m.post(x,z,.37,.59,1,13,ink);m.post(x,z,.55,.86,1.14,14,0xfff9df,6);m.post(x,z,.91,.15,.89,15.14,ink,8);for(let q=0;q<6;q++)m.post(x+cos(q*PI/3)*.68,z+sin(q*PI/3)*.68,.055,.065,1.32,13.92,ink,5);m.post(x,z,.31,.33,.32,10.62,ink);m.post(x,z,.48,.45,.21,12.94,ink);m.post(x,z,.15,.07,.55,16,ink)
 }
 }}
 for(let x of [-67.5,67.5])for(let j=0;j<12;j++)m.box(x+Math.sign(x)*(j+5),0,1.05,d,(12-j)*.54,0,pearl)
}
function sculpture(m){
 m.box(0,0,17,15,1.7,0,edge);m.box(0,0,11,10,1.25,1.7,ink)
 // Turned metal support and inclined figures, from the plaza photograph.
 const profile=[[2.95,3.1],[3.4,3.1],[3.75,2.4],[4,1.05],[4.95,1.16],[6.5,1.67],[8.25,2.12],[9.2,2.08],[10.7,1.45],[13.8,1.13]]
 for(let j=1;j<profile.length;j++){
 let [y,r]=profile[j-1],[v,s]=profile[j]
 m.post(0,0,r,s,v-y,y,steel,32)
 }
 function limb(a,b,r,s,c){
 const u=new T.Vector3().subVectors(b,a).normalize(),v=new T.Vector3(0,1,0).cross(u).normalize(),w=new T.Vector3().crossVectors(u,v)
 const p=(o,k,d)=>o.clone().addScaledVector(v,d*cos(k*PI/3)).addScaledVector(w,d*sin(k*PI/3)).toArray()
 for(let k=0;k<6;k++)m.face(c,p(a,k,r),p(a,k+1,r),p(b,k+1,s),p(b,k,s))
 }
 for(let [layer,count,level,angle,start,scale] of [[0,10,10.6,-.07,1.75,.8],[1,12,12.25,.14,2.1,1],[2,11,12.5,.63,1.62,1],[3,9,13,1.16,1.4,.97]]){
 for(let i=0;i<count;i++){
 let a=2*PI*i/count+layer*.86,c=[0xbc472a,0xd65d39,0xcb5131][i%3],t=angle+sin(i*1.72)*.047
 function pos(x,y,z){
 let d=start+(x*cos(t)-y*sin(t))*scale
 return new T.Vector3(cos(a)*d-sin(a)*z,level+scale*(x*sin(t)+y*cos(t)),sin(a)*d+cos(a)*z)
 }
 const chain=(...nodes)=>{for(let j=1;j<nodes.length;j++)limb(pos(...nodes[j-1]),pos(...nodes[j]),nodes[j-1][3]*scale,nodes[j][3]*scale,c)}
 chain([.35,0,0,.03],[.64,0,0,.36],[.95,0,0,.37],[1.24,0,0,.21],[1.61,-.04,0,.47],[2.26,-.13,0,.47],[3.27,-.29,0,.35],[3.96,-.24,0,.49],[4.3,-.16,0,.32])
 for(let s of [-1,1]){
 chain([1.65,-.04,0,.24],[1.06,-.06,s*.81,.18],[.2,.03,s*.82,.13],[-1,.12,s*.36,.1],[-1.39,.05,s*.05,.035])
 let dy=.42*s
 chain([3.91,-.24,s*.19,.34],[4.75,-.17,s*.26,.39],[6,.07+dy,s*.39,.23],[6.71,.11+dy,s*.43,.26],[7.92,.3+dy,s*.49,.13],[8.22,.59+dy,s*.51,.16],[8.8,.83+dy,s*.49,.022])
 }
 }}
}

// The sign and window pattern follow the Infrastructure Office's facade portrait.
// The offset wings and courtyard follow the 2023 flyover.
function clinic(m){
 const wall=0xd3c3aa, trim=0xb7a58f, frame=0x4a3032, pane=0x385261
 const window=(x,z,w,y,h,n)=>{
  m.plane(x,z,w,h,y,frame);panel(m,x,z+.04,w-.4,h-.35,y+.16,pane,n,1)
 }
 function wing(x,z,w,d,top){
  m.box(x,z,w,d,top,0,wall)
  m.box(x,z,w+1.9,d+1.9,.63,top,trim)
  m.roof(x,z,w+3,d+3,top+.64,3.15,0x465263,true,d>w)
  for(let j=0;j<4;j++){
   const a=j*PI/2,l=j%2?d:w,r=(j%2?w:d)/2
   m.at(x-sin(a)*r,z+cos(a)*r,a,()=>{
    const n=round(l/5.3),span=l/n
    m.box(0,.09,l,.42,1.45,0,trim)
    for(let i=0;i<n;i++){
     const u=(i+.5)*span-l/2
     for(let row=0;row<3;row++)window(u,.1,span*.69,1.65+row*6.4,4.48,2)
     m.box(u-span*.45,.25,.4,.48,18.25,1.5,wall)
    }
   })
  }
 }
 wing(-31,-4,24,69,20);wing(36,5,22,50,20)
 wing(-1,-24,36,17,20);wing(3,18,44,22,22.1)
 m.box(3,29,43,2,14.9,0,trim)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   let x=3+s*(12.2+i*2.65)
   window(x,30.04,2.45,1.5,11,1)
   m.box(x-s*1.32,30.44,.45,1,13.6,.15,wall)
  }
  for(let j=0;j<6;j++)m.box(3+s*16.2,30.32,10.8,.44,.17,12.75+j*.35,trim)
  m.box(3+s*10.1,31.6,2.1,5.5,14,0,wall)
 }
 for(let y of [5.4,8.8,12.2])m.box(3,30.42,43,.78,.38,y,wall)
 m.box(3,31.5,22.6,6,3.64,12.1,wall)
 window(3,30.12,18.2,.25,11.85,7)
 for(let x=-6;x<12.2;x+=2.57)m.box(x,30.24,.16,.19,12.1,.17,frame)
 for(let y of [4.7,7.45,10.3])m.box(3,30.24,18.2,.22,.16,y,frame)
 m.box(3,30.49,7,.6,4.67,.1,frame);window(3,30.83,6.5,.2,4.29,4)
 m.text(3,13.86,34.59,15,2.88,(g,w,h)=>{g.font='bold 2.15px KaiTi,serif'
 Array.from('李国华楼').forEach((c,i)=>{let x=3+i*3;g.fillStyle='#6d5442';g.fillText(c,x,h/2+.1);g.fillStyle='#f5d591';g.fillText(c,x,h/2)})})
 m.text(3,8.87,30.56,2.5,2.5,g=>{
  g.translate(1.25,1.25);g.rotate(PI/4);g.fillStyle='#f9efdf';g.fillRect(-.85,-.85,1.7,1.7);g.rotate(-PI/4)
  g.fillStyle='#b93246';g.fillRect(-.25,-.78,.5,1.56);g.fillRect(-.78,-.25,1.56,.5)})
 stairs(m,3,33.4,26,5,.57,4)
}

function stand(m){
 // Long axis north to south. Open galleries sit immediately west of the lanes.
 const stone=0xc1bdb4,rail=0x384245,seat=0xb8b8b2
 m.box(0,-6,141,9,6.2,0,0x656563)
 m.box(0,0,145,21,.8,5.35,pearl)
 for(let i=-10;i<=10;i++){
  m.box(7*i,7.8,1.3,3,5.4,0,stone)
  if(i<10)panel(m,i*7+3.5,-1.18,4.8,2.1,2.36,glass,4)
 }
 function fence(x,z,w,y){
  for(let j=0;j<3;j++)m.box(x,z,w,.09,.11,y+.49+j*.51,rail)
  for(let i=0;i<=round(w/2.9);i++)m.box(x-w/2+i*w/round(w/2.9),z,.1,.1,1.65,y,rail)
 }
 for(let s of [-1,1]){
  fence(44*s,10.3,56,6.1)
  m.box(s*70,-.4,1.4,21,9.5,0,stone)
  for(let j=0;j<13;j++){
   let z=7.6-j*1.34
   m.box(s*49,z,41,1.36,(j+1)*.7,6,seat,0,0xd8d6cb)
   if(j>=6)m.box(23.5*s,z,10,1.35,(j+1)*.7,6,seat)
   else if(j>=4)m.box(23.5*s,z,10,1.36,.7,6+j*.7,stone)
  }
  m.box(23.5*s,1.4,8,1,3.6,6,shadow)
  for(let x of [18.6,28,68])m.box(s*x,-1,.88,18,8,6,stone)
  for(let z of [0,7])m.box(13.7*s,z,1,1,16,6,stone)
  for(let j=0;j<26;j++)m.box(16.31*s,7.91-j*.67,3.8,.69,(j+1)*.35,6,stone)
 }
 for(let j=0;j<14;j++)m.box(0,8-j*1.31,29,1.34,(j+1)*.69,6,stone)
 m.box(0,-9,140,2,1.02,15,stone)
 m.box(0,-6,27,6,3.1,15.4,pearl)
 panel(m,0,-2.9,25,2.6,15.7,glass,10)
 m.box(0,0,33,22,.7,23.8,pearl)
 for(let i=-7;i<=7;i++)m.box(i*2,0,.18,22,.34,23.49,steel)
 for(let z of [-7,1,9])for(let s of [-1,1]){
  let pt=(t,d)=>m.point(s*15*t,21.3+2.5*sin(t*PI)+d,z)
  for(let j=0;j<14;j++)m.face(0x745348,pt(j/14,0),pt((j+1)/14,0),pt((j+1)/14,.28),pt(j/14,.28))
 }
 fence(0,10.3,30,6.1)
}


function dining(m){
 const tile=0x9e4652,ochre=0xae654b,beige=0xe3cfa5,frame=0x733d31,win=0x486275
 // Cross gables and four open lanterns at the corners.
 function gable(x,z,w,d,y,rise,rotate=false){
  m.roof(x,z,w,d,y,rise,tile,false,!rotate)
  let l=rotate?d:w
  for(let s of [-1,1]){
   let a=rotate?-s*PI/2:s>0?0:PI
   m.at(x+(rotate?s*w/2:0),z+(rotate?0:s*d/2),a,()=>{
    for(let i=-5;i<=5;i++){
     let h=rise*(1-abs(i)/6),u=l*i/12
     m.plane(u,.061,l/12-.42,h-.16,y,win)
     m.box(u,.2,.47,.56,h+.7,y-.5,frame)
    }
    for(let t of [-1,1]){
     let p=(v,o)=>m.point(t*l/2*v,y+rise*(1-v)+o,.48)
     m.face(beige,p(0,-.36),p(1,-.36),p(1,.42),p(0,.42))
    }
   })
  }
 }
 function block(x,z,w,d){
  m.box(x,z,w,d,20.2,0,beige)
  for(let j=0;j<4;j++){
   const a=j*PI/2, l=j%2?d:w,r=(j%2?w:d)/2
   m.at(x-sin(a)*r,z+cos(a)*r,a,()=>{
    m.box(0,.2,l,.55,1.56,0,0xb6977f)
    let n=max(1,round(l/7.3)),s=l/n
    for(let row=0;row<3;row++){
     let y=2.25+row*6.19
     m.box(0,.56,l+1,1.22,.64,y+4.7,frame)
     m.box(0,.48,l+.8,1.15,.6,y+4.04,0xbd976f)
     for(let i=0;i<n;i++){
      const u=(i+.5)*s-l/2
      m.plane(u,.1,s*.81,3.98,y,ochre)
      for(let k=-1;k<=1;k++)panel(m,u+k*s*.25,.17,s*.218,3.43,y+.28,win,1,1)
     }
    }
    for(let i=0;i<=n;i++)m.box(-l/2+i*s,.56,.92,1.4,20,.2,beige)
   })
  }
 }
 block(0,0,78,76)
 m.roof(0,0,86,84,20.35,8.4,tile,true)
 block(0,0,48,94);gable(0,0,52,99,20.45,9.3)
 block(2,0,83,37);gable(2,0,95,41,20.45,8.2,true)
 for(let s of [-1,1])for(let k of [-1,1]){
  let x=39*s,z=37*k
  block(x,z,13.2,13.2)
  m.box(x,z,14,14,1.3,20.1,beige)
  for(let u of [-4,4])for(let v of [-4,4])m.box(x+u,z+v,.86,.86,4.2,21.4,frame)
  m.roof(x,z,14,14,25.5,4.4,tile)
  m.roof(x,z,14,14,25.55,4.4,tile,false,true)
 }
 // Open stairs and the raised landing on the approach from the dormitories.
 m.at(-39,0,PI/2,()=>{
  m.plane(0,.9,34,18.98,.25,0x604034)
  panel(m,0,1.02,14.6,5.45,.25,0x314850,5,1)
  for(let i of [-1,1]){
   for(let j=0;j<16;j++){
    let u=i*(17-j*.68),y=(j+1)*.376
    m.box(u,7.2,.71,4.9,y,0,beige)
    m.box(u,9.5,.08,.1,1.63,y,frame)
    m.box(u,9.5,.73,.16,.15,y+1.6,frame)
   }
   m.box(11.8*i,4.2,12.5,6,.6,12.34,beige)
   m.box(7.5*i,8.23,1.9,2.1,6.15,0,0xca9b78)
  }
  for(let x of [-17,-7.5,7.5,17])m.box(x,8.12,1.04,1.46,14.4,6.1,ochre)
  for(let y of [6.08,12.39]){
   m.box(0,5.35,15.8,9,1.52,y-.57,beige)
   for(let j=-15;j<=15;j++)m.box(j*.47,9.73,.082,.11,1.62,y+.85,frame)
   m.box(0,9.8,14.4,.14,.15,y+2.45,frame)
  }
  for(let x=-16;x<=16;x+=4)m.box(x,6,.48,11,.49,20.18,frame)
  m.box(0,5,38,11,.73,20.75,beige)
  stairs(m,0,9.96,35,5,.69,5)
 })
 m.text(-48.96,6.23,0,13.2,2.37,(g,w,h)=>{g.font='bold 2.04px KaiTi,serif'
 Array.from('裕華堂').forEach((c,i)=>{let x=3.5+i*3.08;g.fillStyle='#6c4b32';g.fillText(c,x,h/2+.09);g.fillStyle='#ffdf94';g.fillText(c,x,h/2)})},PI/2)
}


// Separate, opt-in study of the publicly illustrated west scheme.
// Preserve every surveyed plan edge. Never put this layer into the as-observed export.
export function westStudy(b){
 if(!/^T(1[4-9]|20)$/.test(b.u)&&b.u!=='N4'&&b.n!=='西区连廊')return
 const m=new Builder(b,0),food=b.u==='N4',link=b.n==='西区连廊'
 const cream=0xeadcc7,clay=0x895748,tan=0xbf8359,shade=0x485061
 for(const [height,base,ps] of b.s)for(const [ring] of ps){
  let area=0
  const pts=ring.map(([x,z])=>[x-b.p[0],z-b.p[1]])
  for(let j=0;j<pts.length;j++){
   let [x,z]=pts[j],[X,Z]=pts[(j+1)%pts.length]
   area+=x*Z-X*z
  }
  if(area>0)pts.reverse()
  const top=height*H,y0=base*H
  // The original white solid supplies depth. Only the concept finishes are added.
  for(let j=0;j<pts.length;j++){
   let [x,z]=pts[j],[X,Z]=pts[(j+1)%pts.length],l=Math.hypot(X-x,Z-z)
   if(l<1)continue
   let a=Math.atan2(Z-z,X-x)
   m.at((X+x)/2,(Z+z)/2,a,()=>{
    m.plane(0,.13,l,top-y0,y0,link?clay:cream)
    m.box(0,.16,l+.15,.48,.57,top-.3,link?tan:clay)
    if(link||l<7)return
    const low=food?top*.49:min(12.3,top)
    m.plane(0,.26,l,low,0,clay)
    const n=max(1,round(l/6.7))
    for(let r=0;r<(low>8?2:1);r++)
    for(let i=0;i<n;i++){
     let u=l*((i+.5)/n-.5)
     panel(m,u,.37,l/n-.98,low*.36,low*(.06+r*.49),0x60504b,3,1)
    }
    if(top-low<3)return
    if(food){
     for(let s=0;s<2;s++){
      let y=low+s*(top-low)/2
      panel(m,0,.33,l-.41,(top-low)/2-.98,y+.35,0x668091,round(l/2.7),2)
      for(let a=0;a<n*2;a++)m.box(l*((a+.5)/(n*2)-.5),.54,.39,.86,(top-low)/2,y,cream)
      m.box(0,.54,l,1.53,.66,y,pearl)
     }
     return
    }
    let floors=b.f-2,h=(top-low-2.4)/floors
    let longitudinal=abs(cos(a+.446))>.82
    if(longitudinal&&l>=23){
     for(let i=0;i<n;i++){
      let u=((i+.5)/n-.5)*l
      m.plane(u,.34,l/n-.66,top-low-2.5,low,clay)
      for(let r=0;r<floors;r++){
       let y=low+r*h
       panel(m,u,.42,l/n-1.18,h-.88,y+.48,shade,3,1)
       m.box(u,.64,l/n-.44,1,.31,y+.32,ivory)
       m.plane(u,1.09,l/n-.64,1.27,y+.62,0x796661)
      }
     }
    }else if(!longitudinal&&l>17){
     for(let i of [-1,1]){
      let u=l*i*.152,w=i<0?l*.123:l*.073
      m.plane(u,.29,w,top-low,low,tan)
      for(let r=0;r<floors;r++)panel(m,u,.39,w*.73,h*.61,low+r*h+.84,0x544534,2,1)
     }
    }
    m.box(0,.36,l,.9,1.4,top-1.6,clay)
    m.box(0,.48,l,1.4,.47,top-.28,tan)
   })
  }
  const tri=T.ShapeUtils.triangulateShape(pts.map(([x,z])=>new T.Vector2(x,z)),[])
  for(let f of tri)m.face(link?tan:0xd5cdc2,...f.map(k=>[pts[k][0],top+.62,pts[k][1]]))
 }
 const o=m.finish();o.visible=false;return o
}



// User field photos. Model coordinates use the site's original drawing units.
function chunhui(m){
 const wall=0xdac7a4,wood=0x975736,post=0xe7cb9e,dark=0x473738,pane=0x435e66
 // Double-height glazed wings, open upper gallery, broad ochre soffits.
 outer(m,4,5,81,45,0,21.6,wall,(l,j)=>{
  let n=round(l/7.6)
  for(let i=0;i<n;i++){
   const x=(i+.5)*l/n-l/2
   for(let y of [1.4,11.1])panel(m,x,.12,l/n-.88,7.52,y,pane,3,1)
   m.box(x-l/n/2,.31,.64,.9,20.6,0,post)
  }
  m.box(0,.58,l,1.38,1.37,9.04,wood)
  m.box(0,.6,l,1.3,1.68,19,wood)
 })
 for(let s of [-1,1]){
  let x=4+27*s
  outer(m,x,5,26,43,21.5,8.45,dark,(l,j)=>panel(m,0,.13,l-.58,7.6,21.84,0x334b51,round(l/3),1))
  m.box(x,5,30,48,.84,29.78,post)
  m.box(x,5,30.38,48.35,.45,30.6,0x4d5154)
 }
 function pediment(x,z,w,d,y,r){
  m.roof(x,z,w,d,y,r,0x435057,false,true)
  for(let s of [-1,1]){
   let t=z+s*d/2
   const p=(a,h,k)=>[x+a,h,t+s*k]
   m.face(pane,p(-w/2,y,.11),p(w/2,y,.11),p(0,y+r,.11))
   for(let j=-6;j<=6;j++){
    let a=j*w/14
    m.box(x+a,t+s*.23,.23,.25,r*(1-abs(a)/(w/2)),y,dark)
   }
   for(let v of [-1,1])m.face(post,p(0,y+r,.42),p(w/2*v,y,.42),p(w/2*v,y-1.02,.42),p(0,y+r-1.02,.42))
  }
 }
 outer(m,4,5,26,45,21.4,10.7,dark,(l,j)=>panel(m,0,.12,l-.46,10.1,21.6,0x3e545c,round(l/2.7),1))
 pediment(4,5,31,48,32,4.1)
 // Entrance portico and stair on the long front.
 for(let x of [-34,-26,-18,-10,-2,6,14,22,30,38])m.box(x,32,.67,.8,20.9,0,post)
 m.box(2,30.3,75,5.6,1.1,9.8,wood)
 m.box(2,30.3,75,6.1,.77,20.3,wood)
 for(let y=17.6;y<20;y+=.44)m.box(2,31.42,72,.26,.15,y,dark)
 for(let j=0;j<25;j++){
  let x=-31+j*.9,y=(j+1)*.425
  m.box(x,34,.94,4.1,.72,y-.63,wood)
  m.box(x,36,.14,.12,2,y,dark)
  m.box(x,36,.95,.15,.17,y+2,dark)
 }
 m.box(7,30.1,31,8,10.7,0,wall)
 panel(m,7,34.28,27.6,9.4,.23,0x39616b,8,1)
 for(let x of [-6.5,1.5,13.5,21.5])m.box(x,37.35,.97,1.22,15.9,0,dark)
 m.box(7.5,36,30,3.3,1,10,dark)
 panel(m,7.5,37.68,28,5.1,11,pane,20,1)
 pediment(7.5,33.7,34,10.3,16.1,5.55)
 stairs(m,7,38.2,34,4,.79,5)
 // Side gallery seen from the slope and west-side covered approach.
 for(let s of [-1,1]){
  for(let k=0;k<8;k++){
   let z=-17+k*6.4
   m.box(4+s*44,z,.76,.66,20.8,0,post)
   m.box(4+s*42,z,4.9,.68,1.02,19.82,wood)
  }
  m.box(4+s*42,5,5,46,.92,9.77,wood)
  m.box(4+s*42,5,5,46,.52,20.5,post)
 }
 for(let i=0;i<11;i++){
  m.box(-35+i*7.7,-25,.64,.64,10.21,0,post)
  m.box(-35+i*7.7,-21.5,.6,7.9,.64,9.7,wood)
 }
 m.box(3.5,-25,78,.82,.62,9.74,post)
 m.at(-26,-24,PI,()=>stairs(m,0,0,19,18,9.65,25,0xb9ad9a))
 m.box(-26,-21,19,7,1,9,post)
 for(let j=0;j<25;j++)m.box(-26,-24-j*.72,20,.72,.11,9.64-j*.386,0xdacfb3)
 // Brick clock tower. The dial is fixed for this static architectural model.
 const tx=4,tz=-35
 m.box(tx,tz,6,6,38,0,0x553738)
 for(let i of [-1,1])for(let j of [-1,1])m.box(tx+3.5*i,tz+3.5*j,1.78,1.78,38,0,0x9f4836)
 for(let j=0;j<4;j++){
  let a=j*PI/2
  m.at(tx-sin(a)*3.8,tz+cos(a)*3.8,a,()=>{
   m.box(0,0,8,.85,10.3,28,0xb35541)
   for(let i=-6;i<=6;i++)m.plane(i*.37,.14,.12,25,2,0xb66749)
  })
  m.text(tx-sin(a)*4.37,33,tz+cos(a)*4.37,6.25,6.25,(g,w,h)=>{
   g.translate(w/2,h/2);g.fillStyle='#fcf3db';g.beginPath();g.arc(0,0,3,0,2*PI);g.fill()
   g.fillStyle='#2c4051'
   for(let i=0;i<12;i++){g.fillRect(-.08,-2.66,.16,.49);g.rotate(PI/6)}
   g.rotate(-1.04);g.fillRect(-.12,-1.45,.24,1.6);g.rotate(2.1);g.fillRect(-.09,-2.13,.18,2.38)
  },a)
 }
 m.box(tx,tz,9.85,9.85,.85,38.2,post)
 for(let i=-3;i<=3;i++)for(let s of [-1,1]){
  m.box(tx+i*1.37,tz+s*4.48,.45,.52,2.4,39,wall)
  m.box(tx+s*4.48,tz+i*1.37,.52,.45,2.4,39,wall)
 }
 m.box(tx,tz,9.6,9.6,.53,41.4,post)
 m.roof(tx,tz,8.45,8.45,41.94,10,0x874337,true)
}

function shops(m){
 const olive=0x274846,copper=0x72533c,pearl=0xe9d7af
 m.box(0,0,71,14,12.22,0,0xe3d7bc)
 m.box(0,0,74,19,.53,12.22,0x42484a)
 m.box(0,0,73,18,.47,11.81,pearl)
 for(let s of [-1,1])m.at(0,s*7,s===1?0:PI,()=>{
  m.plane(0,.11,71,6.1,0,olive)
  m.box(0,1,72,3.3,.55,5.69,copper)
  for(let i=0;i<15;i++){
   let x=(i-7)*4.59
   panel(m,x,.18,3.6,4.45,6.52,i%3===1?0xd3c396:0x8c9a8d,2,1)
   m.box(x-2.19,1.95,.31,.31,5.76,6.13,pearl)
   if(s<0||x<3)m.plane(x,.27,2.13,4.01,.89,0xf4d99e)
   m.box(x,2,.66,.61,.19,11.64,0xfff2bd)
  }
  for(let j=-70;j<=70;j++)m.box(j*.5,2.32,.065,.06,1.39,6.16,edge)
  m.box(0,2.32,71,.17,.13,7.58,edge)
 })
 for(let s of [-1,1])for(let i=0;i<16;i++){
  let x=s*(39-i*.65),y=.388*(i+1)
  m.box(x,9,.68,3.92,y,0,0x7e7463)
  m.box(x,11,.12,.11,y+1.45,0,olive)
  m.box(x,11,.73,.14,.18,y+1.42,olive)
 }
 for(let i=-66;i<=66;i++){
  let x=i*.48
  if(x<5||x>21)m.box(x,9.5,.125,.18,6.6,0,olive)
 }
 for(let i=-26;i<=2;i+=2)m.box(i,9.67,1.83,.2,1.42,6.09,[0xad6343,0x9d4643,0x538479,0xbd9959][(i+26)/2%4])
 panel(m,13,7.39,15,5.4,.16,0x4b6867,6,1);panel(m,9,7.56,6.1,4.97,.1,0xf3deb3,2,0)
 m.box(13,9.25,19,1.22,2.95,5.15,olive)
 m.text(13,6.64,9.94,18.8,2.42,(g,w,h)=>{
  g.fillStyle='#f5ffe9';g.font='bold 1.62px Microsoft YaHei,sans-serif';g.fillText('西亚兴安生活服务中心',w/2,h/2,w-.55)
 })
 for(let x of [4.2,21.8])m.box(x,9.25,1.12,1.24,5.3,0,olive)
 stairs(m,13,9.65,16,2.15,.48,3)
}



// The provided high-rise photos show stacked balconies and red-brown crowns.
// Follow the plan perimeter so the cross-shaped wings and recessed corners remain.
function flats(m,b){
 const cream=0xead7b4,crown=0x925a47,rail=0x533e37,metal=0xaf9275,slab=0x68463e
 const top=b.h*H,levels=round((top-5)/5.12),dy=(top-5)/levels
 const pts=b.s[0][2][0][0].map(([x,z])=>[x-b.p[0],z-b.p[1]])
 if(T.ShapeUtils.area(pts.map(p=>new T.Vector2(...p)))>0)pts.reverse()
 for(let i=0;i<pts.length;i++){
  let [x,z]=pts[i],[X,Z]=pts[(i+1)%pts.length],w=Math.hypot(X-x,Z-z)
  if(w<.015)continue
  let a=Math.atan2(Z-z,X-x)
  m.at((x+X)/2,(z+Z)/2,a,()=>{
   m.plane(0,0,w,top,0,cream)
   m.plane(0,.074,w,dy*3,0,crown)
   m.plane(0,.074,w,dy+5.01,top-dy-5,crown)
   if(w<4.4)return
   let n=max(1,round(w/6.45)),span=w/n
   for(let j=0;j<n;j++){
    let u=-w/2+span*(j+.5)
    const balcony=w>=13&&abs(j-(n-1)/2)<=n*.32
    const louver=!balcony&&w>8&&w<13
    for(let r=0;r<levels;r++){
     let y=r*dy,lower=r<3
     if(w<6.1){
      m.plane(u,.14,1.6,2.18,y+1.5,glass)
      continue
     }
     m.plane(u,.13,span-.6,dy-.22,y+.09,slab)
     panel(m,u,.19,span-1.09,dy*.59,y+.95,(r+j)%4?0x3c525b:0x567281,3,0)
     if(balcony){
      m.box(u,.9,span,1.92,.4,y,lower?crown:cream)
      m.plane(u,1.72,span-.28,1.11,y+.32,0x63534d)
      m.box(u,1.77,span,.14,.14,y+1.46,rail)
      m.box(u+span*.46,1,.33,1.85,dy,y,crown)
     }else if(louver){
      for(let k=0;k<6;k++)m.plane(u+span*.25,.33,span*.32,.11,y+.6+k*.59,metal)
     }
    }
    for(let side of [-1,1]){
     let xx=u+side*(span/2-.22)
     m.box(xx,.47,.48,1.25,top-3*dy-5,dy*3,cream)
     m.box(xx,.47,.54,1.25,3*dy,0,crown)
    }
    if(w>10)for(let col=-1;col<2;col++)m.plane(u+col*1.38,.18,.79,2.51,top-3.9,rail)
   }
   m.box(0,.38,w,1.19,.55,top-.55,slab)
   m.box(0,.57,w,1.53,.6,dy*3,crown)
  })
 }
 for(let f of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[])){
  for(let y of [0,top])m.face(0x916755,...f.map(i=>[pts[i][0],y,pts[i][1]]))
 }
}


export function buildDetail(b){
 const k=b.u
 const funcs={暨伯学院:joint,F1:labs,F2:labs,KFC:restaurant,湖景餐厅:restaurant,N2:chunhui,生活中心:shops,'游泳池':pool,'门诊楼':clinic,'东看台':stand,N1:dining,'图书馆':library,'恒大楼':hall,'体育馆':gym,'南门':gate,'五洲广场':sculpture,'法学院':law,'西桥':bridge,'东桥':bridge,'B 组团':m=>academy(m,1),'D 组团':m=>academy(m,-1)}
 const west=/^T(1[4-9]|20)$/.test(k),adapted=west||/^T[6-9]$/.test(k)
 const dorm=adapted||/^T([1-5]|1[012])$/.test(k)
 if(b.typology)funcs[k]=m=>flats(m,b)
 if(!funcs[k]&&!dorm)return
 const m=new Builder(b,b.typology?0:(k==='N2'||k==='暨伯学院')?-PI/2-.446:k==='生活中心'?-PI/2:k==='门诊楼'?PI-.446:k==='游泳池'?PI:k==='东看台'?-PI/2:k.endsWith('桥')?PI/2-.446:dorm&&!west&&k!=='T1'?0:-.446)
 if(adapted)adaptDorm(m,b);else if(dorm)residence(m,b);else funcs[k](m)
 return m.finish()
}


// North-facing side of the pool building visible at 00:16.
function pool(m){
 const wall=0xd4c6ad
 m.box(-1,-54,51,13,10.3,0,wall)
 m.box(-1,-54,53,14.5,.41,10.31,slate)
 m.roof(-1,-54,54,15.5,10.72,2.74,slate,true)
 for(let i=-5;i<=5;i++){
  let x=-1+i*4.44
  panel(m,x,-47.38,3.56,4.6,1.36,0x465666,2,1)
  panel(m,x,-47.38,3.56,1.87,7.39,0x384954,2,0)
  m.box(x,-47.1,4.55,1.2,.39,6.77,wall)
 }
 for(let s of [-1,1]){
  for(let i=0;i<=19;i++)m.post(s*25-1,-45+i*5.4,.109,.109,3.85,0,edge,6)
  for(let y of [.6,2,3.8])m.box(s*25-1,6,.08,103,.1,y,edge)
  m.box(-1+s*21.7,6,1.05,96,.39,0,pearl)
 }
 for(let i=-4;i<4;i++)m.box(-1+(i+.5)*5.21,5.5,.54,90,.08,.15,0x22596b)
 m.box(-1,5.5,42,95,.06,.143,0x4eb8d0)
 m.box(-1,53.65,44,1.03,.43,0,pearl)
 for(let i=0;i<=10;i++)m.post(-26+i*5,57.5,.11,.11,3.9,0,edge,6)
 for(let y of [.6,2,3.8])m.box(-1,57.5,50,.1,.1,y,edge)
}

// Local elevations use u for horizontal distance and v for depth from the front wall.
function fascia(m,x,y,z,w,h,s,col='#432b21',a=0,vertical=false){
 m.text(x,y,z,w,h,(g,W,H)=>{
  g.fillStyle=col
  if(vertical){
   g.font='bold '+min(W*.92,H/s.length*.86)+'px "Microsoft YaHei",sans-serif'
   Array.from(s).forEach((v,i)=>g.fillText(v,W/2,(i+.5)*H/s.length))
  }else{
   g.font='bold '+H*.8+'px "Microsoft YaHei",sans-serif'
   g.fillText(s,W/2,H*.55,W*.96)
  }
 },a)
}
function slope(m,x,z,w,r,y,thick,c,fill){
 if(fill)m.face(fill,m.point(x-w/2,y,z-.02),m.point(x+w/2,y,z-.02),m.point(x,y+r,z-.02))
 for(let s of [-1,1]){
  let p=(u,h)=>m.point(x+s*w*u/2,y+r*(1-u)+h,z)
  m.face(c,p(0,0),p(1,0),p(1,thick),p(0,thick))
 }
}
function joint(m){
 const body=0xe2d1bb,trim=0x934e3b,tile=0x824433,frame=0x643731
 // Keep every original survey vertex, including both entrance returns.
 const ring=m.b.s[0][2][0][0].map(([x,z])=>{
  x-=m.b.p[0];z-=m.b.p[1]
  return [x*cos(m.a)+z*sin(m.a),-x*sin(m.a)+z*cos(m.a)]
 })
 const top=m.b.h*H
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[])){
  for(const y of [0,top])m.face(body,...[i,j,k].map(r=>m.point(ring[r][0],y,ring[r][1])))
 }
 ring.forEach(([x,z],i)=>{
  const [X,Z]=ring[(i+1)%ring.length],l=Math.hypot(X-x,Z-z)
  m.face(body,m.point(x,0,z),m.point(X,0,Z),m.point(X,top,Z),m.point(x,top,z))
  if(l<4||i===10||i===11)return
  m.at((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x),()=>{
  m.box(0,.16,l,.45,.98,0,0x847464)
  for(let y of [1,5.73,11.68,17.22])m.box(0,.27,l+.54,.62,.35,y,trim)
  let n=max(1,round(l/5.9)),dx=l/n
  for(let i=0;i<n;i++){

   let x=(i-(n-1)/2)*dx
   for(let f=0;f<3;f++){
    let y=[1.41,6.13,12.1][f],h=f===2?3.59:3
    m.plane(x,.31,dx*.68,h+.25,y-.12,frame)
    panel(m,x,.34,dx*.61,h,y,((i+f)%3?0x567281:0x7896a7),3,1)
    m.plane(x,.42,dx*.64,.16,y+h*.63,trim)
    if(f<2)for(let k=0;k<6;k++)m.box(x,.36,dx*.68,.32,.105,y+h+.23+k*.196,0x9f7158)
    else for(let s of [-1,1])m.box(x+s*dx*.389,.34,.43,.54,5.27,12,trim)
   }
  }
 })
 })
 m.box(0,0,39.8,24.5,.45,17.58,cool)
 m.roof(0,0,40,24.9,18,3.74,tile,true)
 for(let s of [-1,1])for(let k=-44;k<=44;k++)m.post(k*.444,12.36*s,.163,.16,.25,17.99,tile,5)
 // Forward projecting entrance bay with a glazed gable
 m.box(0,14.63,14.6,1.12,17.7,.3,body)
 m.roof(0,7.25,17.4,15.9,18,4.45,tile,false,true)
 slope(m,0,15.24,17.4,4.45,17.55,.54,body,body)
 slope(m,0,15.27,17.65,4.45,18.07,.18,tile)
 m.at(0,1.3,0,()=>{
 m.plane(0,13.93,9.9,5.76,12,frame)
 panel(m,0,14,9.5,5.56,12.04,0x7494aa,8,2)
 // Glazing sits ahead of the infill triangle.
 slope(m,0,14.11,10,2.7,17.5,.31,frame,0x728ea6)
 for(let j=-4;j<=4;j++){
  let x=j*1.22
  m.box(x,14.15,j%2?.135:.26,.18,2.71-abs(x)*.525,17.48,frame)
  m.box(x,14.1,j%2?.135:.26,.18,5.8,11.85,frame)
 }
 for(let s of [-1,1]){
  m.box(s*5.85,14.04,.65,.56,5.78,11.95,trim)
  m.box(s*6.03,14.05,2.42,.54,5.68,.31,body)
  m.box(s*6.04,14.21,2.45,.61,1.22,0,buff)
 }
 for(let y of [5.7,11.66])m.box(0,14.15,14.97,.92,.42,y,trim)
 for(let f=0;f<2;f++){
  let y=f?6.16:.52
  m.plane(0,13.97,9.56,f?3.6:4.62,y,frame)
  panel(m,0,14.02,9.2,f?3.32:4.42,y+.09,f?0x5f7a88:0x324851,f?7:5,1)
  for(let i=-2;i<=2;i++)m.box(i*2.29,14.2,.21,.35,f?3.5:4.62,y,frame)
  for(let i=0;i<5;i++)m.box(0,14.2,9.65,.41,.12,(f?10:5.18)+i*.205,0x92634b)
 }
 m.box(0,14.84,9.6,2.15,.42,5.46,trim)
 m.plane(-6.04,14.57,1.71,3.82,1.76,0x422d28)
 fascia(m,-6.04,3.69,15.92,1.4,3.59,'暨南大学伯明翰大学联合学院','#fff7e6',0,true)
 m.plane(6.04,14.57,2.38,1.23,2.86,0xf4eadd)
 fascia(m,6.04,3.65,15.92,2.28,.44,'暨南大学','#433633')
 fascia(m,6.04,3.21,15.92,2.32,.37,'University of Birmingham','#433633')
 })
 for(let side of [-1,1]){
  m.box(side*6.1,15.5,2.54,.67,.34,1.15,trim)
  m.box(side*1.14,15.82,.07,.09,1.85,1.62,0xc0aea1)
  for(let i=0;i<5;i++)m.box(side*6.04,15.87,2.35,.04,.055,.32+i*.16,gray)
 }
 stairs(m,0,15.33,10.4,2,.61,3)
 for(let i=-2;i<=2;i++)for(let j=0;j<6;j++)m.box(i*2.05,18.26+1.91*j,2.01,1.87,.075,.204,0xdad5c9)
}
function restaurant(m){
 // A neutral map marker on the podium, independent of its structure.
 const east=m.b.u==='湖景餐厅'
 m.box(0,.23,51,.6,6.24,.27,0xebe9e3)
 m.box(0,.61,26,.26,3.4,1.7,0xfffcf6)
 fascia(m,0,3.42,.82,24,2.55,east?'湖景餐厅  ·  B1':'KFC  ·  肯德基  B1','#335971')
}

function labFront(m,ph){
 const x=ph?84:-112.7,z=ph?-51:23,a=ph?-PI/2:PI/2,n=ph?7:5,h=ph?54.6:38.5,t=h/n
 const wall=0xeee3ca,clay=ph?0x9c3935:0x8d4532,metal=0xa5a194
 const label=(u,y,v,w,h,s,col,vert=false)=>fascia(m,x+u*cos(a)-v*sin(a),y,z+u*sin(a)+v*cos(a),w,h,s,col,a,vert)
 m.at(x,z,a,()=>{
  for(let sign of [-1,1]){
   let cx=sign*37
   m.box(cx,-3.3,33.4,7.1,h,0,clay)
   m.box(cx,.37,33.55,.53,h-2*t,t,wall)
   m.box(cx,.56,33.68,.54,.53,t,0xf5eee0)
   m.box(cx,.56,33.68,.54,.56,h-t,0xf5eee0)
   m.roof(cx,-11,36.6,24,h+.49,4.2,0x374350,false,true)
   slope(m,cx,1.14,36.6,4.2,h,.51,pearl,clay)
   for(let j=-1;j<=1;j++){
    let u=cx+j*5.27-sign*1.09
    m.plane(u,.72,3.88,h-2*t-.62,t+.58,0xb9aa92)
    for(let f=0;f<n;f++){
     let y=f*t+1.18
     panel(m,u,.82,3.36,4.36,y,(f+j)%3?0x334652:0x536578,2,1)
     if(f===0||f===n-1)continue
     for(let k=0;k<5;k++)m.plane(u,.92,3.5,.115,y-.08+k*.46,metal)
     m.box(u,.83,3.93,.6,.25,y-.28,wall)
    }
   }
   for(let f=0;f<n-2;f++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)
    m.plane(cx+sign*12+j*1.56,.74,.73,.83,(f+1.5)*t+k*1.73,0x493e35)
  }
  let top=h-(ph?0:1.25)
  m.box(0,-8.7,41.1,12.3,top,0,0xad9172)
  for(let j=0;j<8;j++){
   let u=(j-3.5)*5.09
   for(let f=0;f<n;f++){
    let y=f*t+.81
    m.plane(u,-2.46,4.83,6.78,y-.46,0xd2bfa4)
    panel(m,u,-2.39,4.36,5.53,y,(f+j)%3?0x394e5c:0x586c76,3,1)
    m.box(u,-2.29,4.56,.59,.33,y-.41,0xe6d6b9)
    for(let k=0;k<5;k++)m.plane(u,-1.94,4.48,.119,y+k*.46,0xceceba)
    for(let k=-1;k<=1;k++)m.plane(u+k*1.55,-1.91,.085,2,y,0xada899)
   }
  }
  for(let j=-4;j<=4;j++)m.box(j*5.09,-1.59,1.11,2.12,top-1,0,clay)
  m.box(0,-1.14,41.1,3.58,1.05,top-1.37,clay)
  m.box(0,-5,41.5,11,1.85,top-.35,wall)
  for(let i=-10;i<=10;i++)m.box(i*1.8,-4,.26,5.5,1.48,top+1.4,wall)
  m.box(0,-2,37,.29,.28,top+2.8,wall)
  if(ph){
   label(-23.3,27.4,.84,3.84,16.6,'药学院','#992c24',true)
   label(23.5,28,.84,2.95,23,'全国重点实验室','#982f26',true)
   m.box(0,2.1,22,9.8,.52,7.66,wall)
   m.roof(0,2,22.8,10.3,8.15,4.65,slate,false,true)
   slope(m,0,7.24,22.8,4.65,7.88,.54,pearl,wall)
   label(0,9.42,7.39,9.2,2.15,'药学院','#382821')
   for(let i of [-1,1])m.post(i*7.3,5.36,1.09,.95,7.8,0,pearl,12)
   stairs(m,0,6,23,4,.96,4)
  }else{
   m.box(0,3.38,32,12.43,2.07,7.51,white)
   m.box(0,3.38,31.63,12.12,.31,9.58,slate)
   for(let i of [-14,-7,7,14])m.post(i,7.66,.75,.71,7.52,0,white,12)
   label(0,8.52,9.68,24,1.99,'化 学 与 材 料 学 院','#342c26')
   m.box(0,3.43,32,12.7,2.12,0,0xc3baa4)
   stairs(m,0,9.8,28,11,2.12,10)
   for(let i of [-1,1]){
    m.box(i*14,15.3,1.68,11.5,2.22,0,buff,0,0x623c40)
    m.box(i*9,15.3,1.21,11.5,2.22,0,buff,0,0x663034)
   }
  }
 })
}
function atrium(m,sign){
 const a=-sign*PI/2
 m.at(63*sign,0,a,()=>{
  const sand=0xceb48e
  m.box(0,-24,68,48,14.85,0,0x957c60)
  m.roof(0,-24,72,51,15.34,2.46,slate)
  m.box(0,-22,28,49,15.42,0,0x887159)
  m.roof(0,-22,30,50,15.78,6.76,slate,false,true)
  for(let s of [-1,1]){
   for(let j=0;j<8;j++){
    let v=-40+j*4.5
    // Roof lights set on the inclined roof
    let p=(u,d)=>m.point(s*u,22.76-u*.451,v+d)
    m.face(0x90a9b2,p(1,0),p(12,0),p(12,4.02),p(1,4.02))
   }
   for(let k=0;k<4;k++){
    let u=s*(17+k*5.02)
    for(let f=0;f<2;f++)panel(m,u,.1,4.64,5.58,.8+f*7.12,0x344856,2,1)
    m.box(u,1.62,4.98,3.47,.43,7.09,sand)
    for(let j=0;j<5;j++)m.plane(u,3.41,5,.095,7.58+j*.39,0x4a4743)
    for(let j=-4;j<=4;j++)m.plane(u+j*.55,3.42,.075,2.11,7.47,0x4a4743)
   }
   for(let i=0;i<5;i++)m.box(s*(14.2+i*5),2.9,.91,1.11,14.94,0,sand)
   m.box(s*24.7,2,21.5,5.1,1.04,14.27,ivory)
  }
  m.plane(0,2.61,27.95,15.72,0,0x416073)
  slope(m,0,3.12,30,6.76,15.55,.68,ivory,0x486572)
  for(let i=-7;i<=7;i++){
   let u=i*1.93
   m.box(u,3.25,.17,.24,22.17-abs(u)*.455,0,0x573831)
  }
  for(let y of [5.97,7.13,11.86,15.36])m.box(0,3.26,27.4,.31,.25,y,0x53332c)
  for(let s of [-1,1]){
   m.box(s*9.69,4.2,2.01,2.38,13.17,0,cool)
   m.box(s*12.45,3.4,3.37,1.94,12.8,0,sand)
  }
  slope(m,0,5.45,21.4,5,12.21,1.91,cool)
  panel(m,0,3.55,16.99,5.3,.4,0x223543,8,0)
  stairs(m,0,3.55,20.68,4,.54,3)
 })
}

