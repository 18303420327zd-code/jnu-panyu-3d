const fs=require('fs'),esbuild=require('esbuild')
const bundle=esbuild.buildSync({define:{'import.meta.env':'{}'},entryPoints:['app.js'],bundle:true,format:'iife',write:false,minify:true,target:'es2020',loader:{'':'text'}}).outputFiles[0].text
fs.writeFileSync('./index.html',fs.readFileSync('page.html','utf8').replace('/*STYLE*/',()=>fs.readFileSync('style.css','utf8')).replace('/*APP*/',()=>bundle.replaceAll('</script','<\\/script')))
