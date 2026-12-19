const launchBrowser=require('./browser.cjs'),{pathToFileURL}=require('url'),assert=require('node:assert'),fs=require('fs')
;(async()=>{
require('node:fs').mkdirSync('ref',{recursive:true})
const b=await launchBrowser({args:['--enable-unsafe-swiftshader']})
try{
const file='index.html'
assert(!fs.readFileSync(file,'utf8').includes('54b7c7'))
const p=await b.newPage({viewport:{width:1100,height:730}}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
await p.context().setOffline(true)
p.setDefaultTimeout(14000)
await p.goto(pathToFileURL(file).href)
await p.waitForSelector('#load',{state:'hidden'})
await p.click('#info')
assert.equal(await p.locator('#project-license').textContent(),fs.readFileSync('LICENSE','utf8'))
assert.equal((await p.locator('#license').textContent()).trim(),fs.readFileSync('THREE-LICENSE','utf8').trim())
await p.keyboard.press('Escape')
await p.locator('#views button').last().click()
await p.waitForTimeout(1450)
await p.screenshot({path:'ref/sharecheck.jpg',quality:90})
for(let [q,expected] of [['伯明翰','联合学院'],['F1','化学与材料学院'],['药学院','F2'],['环境学院','环境与气候学院'],['光子技术','B'],['D3','化学与材料'],['肯德基','KFC'],['湖景餐厅','湖景餐厅'],['西雅星安','西亚兴安生活服务中心'],['春晖园','第二食堂'],['T8','T8'],['T17','T17'],['公寓3','人才公寓']]){
 await p.fill('#query',q);await p.keyboard.press('Enter')
 await p.waitForSelector('#details h2')
 assert((await p.locator('#details h2').innerText()).includes(expected),q)
 if(q==='西雅星安'||q==='春晖园'){await p.waitForTimeout(1450);await p.screenshot({path:'ref/'+q+'.jpg'})}
 await p.locator('#details [data-go]').first().click();await p.click('#exit')
}
await p.click('#launch')
assert.equal(await p.locator('#loc option').count(),25)
await p.selectOption('#loc','14')
assert.equal(await p.locator('#building').innerText(),'西区游泳池')
await p.click('#exit')
assert.deepEqual(errors,[])
console.log('Offline OK',fs.statSync(file).size)
}finally{await b.close()}})()
