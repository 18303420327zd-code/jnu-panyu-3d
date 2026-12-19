// Run after place.cjs if regenerating model.json from scratch.
const fs=require('fs'),D=JSON.parse(fs.readFileSync('model.json','utf8')),build=D.build
if(build.some(b=>b.u==='F1'))process.exit(0)
const pick=u=>build.find(b=>b.u===u)
function xy([x,z],u,v){return [x+u*Math.cos(.446)+v*Math.sin(.446),z-u*Math.sin(.446)+v*Math.cos(.446)].map(a=>+a.toFixed(2))}
let other=build.find(b=>b.n==='待核建筑组团')
other.college={"n":"暨南大学伯明翰大学联合学院","u":"暨伯学院","alias":"暨伯联合学院伯明翰学院JNU Birmingham J-BJI","p":[1061,588],"h":11.5,"f":3,"t":0,"k":"教学科研","zoom":171,"d":"第一食堂与春晖园之间。正面按提供的照片重建，入口朝向和侧背面为近似。"}
Object.assign(pick('B 组团'),{n:'B · 环境与气候学院、光子技术研究院等',caption:'环境与气候学院等 · B',alias:'学院楼B组团B1祈福楼B2B3B4环境学院光子技术研究院',d:'B1 祈福楼。环境与气候学院在学院楼办公，原环境学院有 B3 活动记录，光子技术研究院在 B4 设有办公室。院落与入口参照基建处照片。'})
Object.assign(pick('D 组团'),{n:'D · 经管、化学与材料、药学实验楼',caption:'经管与化学实验楼等 · D',alias:'教学实验组团D组团D1经济管理实验教学中心管理学院D2生物材料D3分析化学D4仪器分析药学实验室',d:'D1 有经济管理实验教学中心，D2 有生物材料实验室，D3 有分析化学实验室，D4 有仪器分析实验室及药学院教学科研办公室。'})
const chem=pick('F 组团'),origin=chem.p
const pharm={...chem,s:chem.s.splice(1),origin,p:xy(origin,43,-51),zoom:390,n:'药学院 · F2',u:'F2',f:7,alias:'F组团F 组团药学楼',d:'东侧七层楼翼。照片中可见砖红色双山墙、浅色窗间墙、竖排院名和三角形入口雨棚。'}
Object.assign(chem,{origin,p:xy(origin,-63,23),zoom:425,n:'化学与材料学院 · F1',u:'F1',alias:'教学实验组团F组团F 组团化材学院化学楼',h:25,f:5,d:'面向五洲广场的入口。按正面照片概括五层楼翼、红褐色竖柱、穿孔墙、宽檐和台阶。F1 与 F2 楼翼分界按总图高度推定。'})
build.push(pharm)
pick('图书馆').d='惠全楼南面朝向镜湖。湖景餐厅和肯德基都在负一层，可分别搜索定位。'
for(let east of [true,false]){
 const p=xy(pick('图书馆').p,east?80:-76,57.5)
 build.push({n:east?'湖景餐厅 · 图书馆负一层':'肯德基 KFC · 图书馆负一层',k:'生活服务',p,h:0,s:[],u:east?'湖景餐厅':'KFC',alias:east?'湖景饭堂湖景食堂':'肯德基炸鸡',d:east?'镜湖边，图书馆负一层东侧。白色标记表示大致范围，门面外观待核。':'门店资料标明图书馆负一层自编 1 号。暂在临湖西侧示意，具体铺位和外观待核。',approx:true,zoom:214,t:0})
}
fs.writeFileSync('model.json',JSON.stringify(D))
