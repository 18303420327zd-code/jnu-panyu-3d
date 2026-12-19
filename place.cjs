const fs=require('fs'),d=JSON.parse(fs.readFileSync('model.json','utf8'))
// Remove the two spurious blue strips at the road between Hengda Hall and East Gate.
d.water=d.water.filter(([ring])=>!ring.every(([x,z])=>x>=1220&&x<1355&&z>458&&z<670))
let n=d.build.find(b=>b.u==='N2')
Object.assign(n,{n:'第二食堂 · 春晖园',t:0,d:'第一食堂前方，靠近山顶公园。按实拍概括尖顶钟楼、连廊与双坡门厅。',zoom:280})
let old=d.build.find(b=>b.n==='生活服务中心')
if(old){
 // Keep the two previously grouped, unconfirmed footprints separate from the relocated shop.
 old.n='待核建筑组团';old.d='保留总图中的建筑轮廓，具体用途待确认。'
 d.build.push({n:'西亚兴安生活服务中心',u:'生活中心',p:[738,606],h:7.8,f:2,t:0,k:'生活服务',zoom:214,d:'位于 T3、T4 之间，树的东侧，面向山顶公园。采用实拍中的深色格栅、外楼梯与二层走廊。',s:[[7.8,0,[[[[731,570],[731,642],[745,642],[745,570]]]],[]]]})
}
for(let b of d.build)if(/^公寓[1-4]$/.test(b.u)){
 b.d='依照两张人才公寓照片归纳高层立面。照片未标楼号，各栋使用同类外观，层数与窗格为近似。'
 b.typology=true
}
fs.writeFileSync('model.json',JSON.stringify(d))

