const fs=require('fs'),launchBrowser=require('./browser.cjs'),esbuild=require('esbuild')
;(async()=>{let b=await launchBrowser();try{
let p=await b.newPage()
let script=esbuild.buildSync({entryPoints:['model-export.js'],bundle:true,write:false,loader:{'':'text'},define:{'import.meta.env':'{"EXPORT":true}'}}).outputFiles[0].text
await p.addScriptTag({content:script});let {n,test,s}=await p.evaluate(()=>window.collect())
console.log(n,test);fs.writeFileSync('./jnu-panyu-3d.glb',Buffer.from(s,'base64'))
}finally{await b.close()}})()
