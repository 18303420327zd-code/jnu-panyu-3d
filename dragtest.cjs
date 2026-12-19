const launchBrowser=require('./browser.cjs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
require('node:fs').mkdirSync('ref',{recursive:true})

const browser=await launchBrowser({args:['--enable-unsafe-swiftshader']})
try{
for(const phone of [false,true]){
const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1340,height:830},hasTouch:phone,isMobile:phone})
await p.context().setOffline(true)
p.setDefaultTimeout(7000)
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
await p.goto(pathToFileURL('index.html').href)
await p.waitForSelector('#load',{state:'hidden'})
const wait=()=>p.waitForTimeout(320)
const marker=()=>p.evaluate(()=>{let map={};for(let t of document.querySelectorAll('#labels button:not([hidden])')){let b=t.getBoundingClientRect();map[t.innerText]=[b.x+b.width/2,b.y+b.height/2]}return map})
const angle=()=>p.locator('#north svg').evaluate(e=>e.style.transform)
function compare(a,b,x,y){
 const deltas=Object.keys(a).filter(k=>b[k]).map(k=>[b[k][0]-a[k][0],b[k][1]-a[k][1]])
 const matches=deltas.filter(([u,v])=>Math.abs(u-x)<=1.5&&Math.abs(v-y)<=1.5)
 console.log(phone?'touch':'mouse',x,y,matches.length,'of',deltas.length)
 assert(matches.length>0&&matches.length>=deltas.length*.8,JSON.stringify(deltas))
}
const c=await p.context().newCDPSession(p)
const touch=(type,...pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
async function slide(x,y,dx,dy,button='left'){
 if(phone){await touch('touchStart',[x,y]);await touch('touchMove',[x+dx/2,y+dy/2]);await touch('touchMove',[x+dx,y+dy]);await touch('touchEnd')}
 else{await p.mouse.move(x,y);await p.mouse.down({button});await p.mouse.move(x+dx,y+dy,{steps:5});await p.mouse.up({button})}
 await wait()
}
await wait()
const start=await marker(),n=await angle()
if(phone)await slide(35,392,21,63)
else await slide(202,526,55,94)
const a=await marker()
compare(start,a,phone?21:55,phone?63:94)
assert.equal(n,await angle())
let [x,y]=Object.values(a).find(([x,y])=>x>75&&y>260&&y<620)
await slide(x,y,-25,-54)
let b=await marker();compare(a,b,-25,-54)
assert(await p.locator('#details').isHidden())
assert.equal(n,await angle())
const toggle=p.locator('#rotate')
const changeMode=()=>phone?toggle.tap():toggle.click()
await changeMode();await wait()
assert.equal(await toggle.getAttribute('aria-pressed'),'true')
await p.screenshot({path:'ref/rotate-'+(phone?'mobile':'desktop')+'.jpg',quality:90})
const x0=phone?46:800
await slide(x0,445,55,-18)
const turned=await angle()
assert.notEqual(n,turned)
assert(await p.locator('#details').isHidden())
if(phone)await changeMode();else await p.keyboard.press('Escape');await wait()
assert.equal(await toggle.getAttribute('aria-pressed'),'false')
const prev=await marker()
await slide(x0,445,21,31)
compare(prev,await marker(),21,31)
assert.equal(turned,await angle())
if(!phone){
 await p.keyboard.down('Shift')
 await slide(x0,445,28,10)
 await p.keyboard.up('Shift')
 assert.notEqual(turned,await angle())
 assert.equal(await toggle.getAttribute('aria-pressed'),'false')
}
console.log('left rotation and pan restore OK')
const priorAngle=await angle()
if(phone){
 await touch('touchStart',[113,335],[271,335])
 await touch('touchMove',[83,320],[301,350])
 await touch('touchEnd');await wait()
 assert.notEqual(priorAngle,await angle())
 assert(await p.locator('#details').isHidden())
 console.log('pinch/rotate OK')
}else{
 await slide(800,445,55,-18,'right')
 assert.notEqual(priorAngle,await angle())
 console.log('right button OK')
}
let candidate=p.locator('#labels button:visible').first()
if(phone)await candidate.tap();else await candidate.click()
await p.locator('#details').waitFor({state:'visible'})
assert(!await p.evaluate(()=>document.body.classList.contains('dragging')))
assert.deepEqual(errors,[])
console.log('click/tap OK')
await p.close()
}
}finally{await browser.close()}
})()
