import D from './model.json'
export const unit=.604
export const axis=(x,y,a=-.446)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
export function entranceClearance(x,z){
 const X=(a,b)=>(x-a)*.902-(z-b)*.431,Z=(a,b)=>(x-a)*.431+(z-b)*.902
 let u=X(1061,588),v=Z(1061,588)
 if(u>-16&&u<70&&Math.abs(v)<(u>26?22:14))return false
 u=X(1222,1065);v=Z(1222,1065)
 if(u>79&&u<217&&Math.abs(v+51)<49||u<-104&&u>-233&&Math.abs(v-23)<47)return false
 u=X(996,1432);v=Z(996,1432)
 if(u>=48&&u<183&&Math.abs(v+(u-60)*.25)<35)return false
 u=X(1240,1315);v=Z(1240,1315)
 if(u<=-42&&u>-180&&Math.abs(v)<32)return false
 return true
}
export function plantHere(x,z){
 if(!entranceClearance(x,z))return false
 let u=(x-901)*.902-(z-912)*.431,v=(x-901)*.431+(z-912)*.902
 if((Math.abs(u)<112&&v>-45&&v<132)||(x>1070&&x<1310&&z>799&&z<858&&z<1428-.49*x))return false
 const sx=-.431*(x-1011)-.902*(z-664),sz=.902*(x-1011)-.431*(z-664)
 if((sz>=40&&sz<153&&Math.abs(sx+sz*.42)<36)||(sz<=-40&&sz>-139&&Math.abs(sx+sz*.5)<29))return false
 if((x>716&&x<802&&z>555&&z<650)||(x>904&&x<1098&&z>593&&z<735))return false
 const nx=.902*(x-1195)-.431*(z-576),nz=.431*(x-1195)+.902*(z-576)
 if(Math.abs(nx)<67&&Math.abs(nz)<62)return false
 const cx=.902*(x-564)-.431*(z-906),cz=.431*(x-564)+.902*(z-906)
 if((Math.abs(cx)<35&&cz<0&&cz>-132)||(x>468&&x<535&&z>709&&z<858))return false
 return true
}
export function paint(plan){
const c=document.createElement('canvas');c.width=c.height=4096
const g=c.getContext('2d');g.scale(2,2)
function path(p){g.beginPath();for(const r of p){for(const [x,y] of r)g.lineTo(x,y);g.closePath()}}
function fill(col){g.fillStyle=col;g.fill('evenodd')}
function line(col,w=1,d=[]){g.strokeStyle=col;g.lineWidth=w;g.setLineDash(d);g.stroke();g.setLineDash([])}
function rect(x,y,w,h,col,s,lw=1){if(col){g.fillStyle=col;g.fillRect(x,y,w,h)}if(s){g.strokeStyle=s;g.lineWidth=lw;g.strokeRect(x,y,w,h)}}
function curve(ps,s,w=1,d=[]){g.beginPath();for(const p of ps)if(p.length===2)g.lineTo(...p);else g.bezierCurveTo(...p);line(s,w,d)}
function local(x,y,a,f){g.save();g.translate(x,y);g.rotate(a);f();g.restore()}
function circle(x,y,r,col,s,lw=1){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(col)fill(col);if(s)line(s,lw)}
const white='#fffdf6',pave='#f2ede1',sage='#c1d6ad'
rect(0,0,2048,2048,'#d6d8cb')
for(let [i,p] of D.green.entries()){path(p);line('#f7f3e8',5);fill(['#b4cca1','#b8cea4','#b9d0aa','#bfd3aa'][i%4])}

 if(!plan){
 for(let [x,z,w,h] of [[1444,1207,215,113],[836,1501,104,225],[952,1701,203,147],[443,1116,175,72],[297,1248,59,259]]){
  local(x,z,-.446,()=>{g.beginPath();g.roundRect(-w/2,-h/2,w,h,10);fill('#b0c89c');line('#f4f1e5',4);curve([[-w/2,0],[w/2,0]],'#dbdfc5',3);curve([[0,-h/2],[0,h/2]],'#dbdfc5',3)})
 }
 }
local(1415,416,-.55,()=>{g.beginPath();g.roundRect(-95,-19,177,36,8);fill('#a4c596');line('#ecebdd',3)})
for(let p of D.water){path(p);line('#97b7a7',7);line('#fff8e9',4);fill('#50aeba');g.save();g.clip('evenodd');line('#449da6',5);line('#89c8c6',2);let seed=283;let r=()=>((seed=seed*48271%2147483647)/2147483647);for(let i=0;i<5200;i++)rect(690+r()*1000,460+r()*910,3+r()*17,.68,'#d7fbec70');g.restore()}
function road(ps,width=17){curve(ps,white,width+6);curve(ps,'#a0aca8',width);curve(ps,'#fffbed',1,[7,7])}
g.lineJoin='round';g.lineCap='round'
road([[130,1137],[284,1082],[497,990],[825,838],[1045,733],[1286,613],[1426,522],[1720,345]])
road([[291,517],[372,694],[443,842],[503,988],[596,1165],[713,1416],[844,1691],[941,1872]],14)
road([[694,1434],[888,1344],[1109,1243],[1365,1122],[1488,1064,1511,1049,1617,1138]],13)
road([[1253,400],[1362,329],[1549,158],[1713,334]],10)
road([[760,1371],[899,1653]],10); road([[1270,1163],[1380,1392]],10); road([[861,1348],[965,1574]],10)
road([[785,1681],[1108,1527],[1417,1380]],15)
road([[325,538],[386,495],[482,436],[585,362],[765,272],[995,109]],10)
road([[337,486],[428,440],[543,439],[595,356],[685,355],[745,312],[855,253],[953,320],[985,392],[1004,489],[1030,551]],9)
road([[629,842],[622,696],[618,515],[563,489],[578,431],[627,403],[713,404],[758,314]],11)
road([[807,849],[771,777],[766,656],[768,536],[723,443],[723,338,777,297,853,298],[956,295,955,380,976,444],[997,510,1061,558,1132,518],[1201,483]],12)
road([[585,1180],[688,1128],[815,1063]],9);road([[862,1580],[782,1619]],9)
road([[727,893],[812,1077]],11)
road([[976,772],[1055,926]],10)
road([[1647,1080],[1779,942],[1926,818]],10)
road([[1391,593],[1556,816],[1758,938]],9)
curve([[805,816],[875,752,785,534,809,430],[816,333,929,344,922,427],[914,508,846,491,866,572],[901,682,988,588,1004,547]],'#f5efda',7)
curve([[787,640],[899,641,891,489,1000,522]],'#f9f0dc',5)
road([[110,708],[221,653],[340,601]],7)
road([[189,840],[310,784],[395,744]],8)
road([[269,942],[365,894],[445,856]],7)
road([[377,1027],[336,939]],7)
curve([[769,877],[795,929],[840,1032]],pave,5)
local(1045,1191,-.446,()=>{
rect(-91,-64,182,378,pave)
for(let i=-60;i<310;i+=9)rect(-90,i,181,.55,'#d9d6c8')
rect(-34,77,68,193,'#aec891')
for(let i=0;i<5;i++)rect(-34,85+i*46,68,4,'#fff7de')
for(let side of [-1,1]){rect(side*68-8,47,16,271,'#becea4');rect(side*44-1,42,2,234,'#ddd7bc')}
for(let r of [28,22,11])circle(0,0,r,null,'#b7b8a7',1.4)
rect(-108,-238,216,66,pave)
})
function track(x,y,s,color){local(x,y,0,()=>{
g.scale(s,s)
const oval=r=>{g.beginPath();g.roundRect(-r,-70-r,2*r,140+r*2,r)}
oval(93);fill('#f2eade');oval(87);fill(color)
for(let j=0;j<8;j++){oval(86-j*2.45);line('#fff6df',.75)}
oval(68);fill('#7bb289')
for(let i=0;i<12;i++)rect(-55,-91+i*15.17,110,15.17,i%2?'#81b78d':'#8dbf94')
rect(-55,-91,110,182,null,white,1.4);circle(0,0,16,null,white,1.5);rect(-55,-.7,110,1.4,white)
for(let i of [-1,1]){rect(-34,91*i,68,-26*i,null,white,1.4);rect(-14,91*i,28,-9*i,null,white,1.3);rect(-6,91*i,12,3*i,white)}
})}
track(1849,718,1,'#527fc0');track(474,577,.93,'#cd7859')
function court(x,y,w=27,h=54,col='#669b9c'){local(x,y,0,()=>{rect(-w/2,-h/2,w,h,col,white,1);rect(-w/2+2,-h/2+2,w-4,h-4,null,white,.55);circle(0,0,4,null,white,.7);for(let j of [-1,1])rect(-4,j*(h/2-2),8,-10*j,'#ecb292',white,.75);rect(-w/2,0,w,.9,white)})}
for(let j=0;j<10;j++){let n=[1,2,2,2,2,2,2,3,2,1][j],y=[540,516,497,477,455,431,430,430,452,472][j];for(let k=0;k<n;k++)court(1521+j*30,y+k*54)}
for(let j=0;j<3;j++){court(1014+26*j,414,25,49);for(let k=0;k<2;k++)court(547+26*j,760+49*k,25,49)}
for(let j=0;j<4;j++)for(let k=0;k<2;k++)court(457+j*29,1288+k*55,28,54,'#699990')

for(let j=0;j<3;j++)for(let k=0;k<2;k++)court(1586+j*41,627+26*k,38,25,'#79989b')
for(let j=0;j<2;j++)for(let k=0;k<4;k++)court(569+j*32,534+54*k,30,53,'#7f96a1')
for(let j=0;j<2;j++)court(375,496+j*58)
local(703,1150,-.446,()=>{for(let j=0;j<5;j++)for(let k=0;k<2;k++)court(-60+j*30,-25+k*50,29,49)})
rect(472,721,61,130,'#d4cebc')
rect(482,730,42,95,'#6fc7d7',white,4);for(let j=0;j<6;j++)rect(486+6*j,732,1,91,'#c3edf6')
local(1226,1568,-.446,()=>{rect(-62,-36,124,53,pave);rect(-25,-72,50,60,pave);for(let i=-5;i<6;i++)rect(i*4.4,-72,2.5,14,'#fffefa')})
for(let b of D.build)if(plan||b.t!=1) for(let [h,z,ps] of b.s||[])for(let p of ps){path(p);line('#958f7f25',15);line('#73756930',7);line('#66665c50',3);fill('#acaaa0')}
for(let x of D.trees)if(plantHere(x[0],x[1]))circle(x[0]+1,x[1]+2,5.2*x[2],'#44694241')
local(901,912,-.446,()=>{
 g.beginPath();for(let [x,y] of [[-117,65],[117,65],[117,90],[60,96],[32,101],[17,107],[-4,120],[-28,140],[-47,149],[-65,151],[-92,148],[-117,165]])g.lineTo(x,y)
 g.closePath();fill('#d2cfc0');g.save();g.clip()
 for(let x=-115;x<117;x+=6)rect(x,65,.46,101,'#b6b6a9')
 for(let z=65;z<=165;z+=6)rect(-117,z,234,.46,'#b6b6a9')
 g.restore()
 rect(-116,12,232,64,'#d6d3c6')
 for(let x=-115;x<115;x+=5)rect(x,12,.34,64,'#bdbeb4')
 for(let z=12;z<=76;z+=5)rect(-116,z,232,.34,'#bdbeb4')
 for(let i of [-1,1])rect(i*45-25,65,50,12,'#92ad69',white,1)
 rect(-18,71,35,15,'#8fac65')
})
local(1045,1191,-.446,()=>{
 for(let i=-84;i<90;i+=7)rect(i,-25,.36,324,'#abc0ba')
 for(let i=0;i<4;i++)rect(-38,83+i*47,76,41,'#86ad69')
 rect(-24,-16,48,33,'#ddd9cc','#c4bfb0')
 rect(-11,-10,22,20,'#95ad68')
})
local(1187,770,-.446,()=>{rect(-129,53,249,11,'#c9c7be');for(let x=-129;x<119;x+=7)rect(x,53,.45,11,'#9c9d9c')})
rect(721,565,40,83,'#c4c0ae')
for(let j=0;j<19;j++)rect(722,568+j*4.2,38,.17,'#a8a697')
local(1011,664,-.446,()=>{
 rect(-18,-47,65,90,'#beb8a7')
 for(let x=36;x<47;x+=2.4)rect(x,-47,.19,90,'#a6a192')
 rect(-50,-35,31,50,'#97ac73')
})
return c}

