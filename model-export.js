import * as T from 'three'
import projectLicense from './LICENSE'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {makeScene} from './scene'
import {unit} from './ground'
window.collect=async()=>{
 const {build}=makeScene(),root=new T.Group()
 root.name='暨南大学番禺校区'
 root.userData.license=projectLicense
 let groups=['校园建筑','规划体量','待核实'].map(n=>{let g=new T.Group();g.name=n;root.add(g);return g})
 let mat=[0xfffcf2,0xf2b273,0xe9eee9].map(color=>new T.MeshStandardMaterial({color}))
 for(let b of build){
 if(!b.mesh)continue
 let geom=[b.mesh.geometry].map(g=>{let a=g.clone();a.deleteAttribute('fac');a.deleteAttribute('uv');return a})
 const merged=mergeGeometries(geom)
 merged.translate(-b.p[0],0,-b.p[1]);merged.scale(unit,unit,unit)
 const part=new T.Mesh(merged,b.detail?b.mesh.material:mat[b.t]);part.name=b.n
 part.position.set((b.p[0]-1000)*unit,0,(b.p[1]-1000)*unit)
 part.userData={name:b.n,group:b.k,status:groups[b.t].name,facade:b.approx?"位置示意":b.typology?"同类高层参考":b.detail?(b.u.startsWith("T")&&!b.observed?"同类参考":"实拍概括"):"白模"}
 for(let label of b.mesh.children){let a=label.clone();a.position.sub(new T.Vector3(b.p[0],0,b.p[1])).multiplyScalar(unit);a.scale.multiplyScalar(unit);part.add(a)}groups[b.t].add(part)
 }
 const bytes=await new GLTFExporter().parseAsync(root,{binary:true})
 const check=await new GLTFLoader().parseAsync(bytes,'')
 let n=0;let test={}
 check.scene.traverse(o=>{if(!o.isMesh||!o.userData.status)return;n++
 const size=new T.Box3().setFromObject(o).getSize(new T.Vector3())
 if(!Number.isFinite(size.x+size.y+size.z)||Math.min(size.x,size.y,size.z)<=0)throw Error('尺寸无效 '+o.name)
 test[o.userData.name]=+size.y.toFixed(2)
 const item=build.find(k=>k.n===o.userData.name)
 if(item.s&&!item.detail&&Math.abs(size.y-item.h)>.03)throw Error('楼高不符：'+item.n)})
 if(n!==build.filter(b=>b.mesh).length||!test['N4 食堂']||!test['T20 宿舍'])throw Error('缺失模型')
 const s=await new Promise(res=>{let r=new FileReader();r.onload=()=>res(r.result);r.readAsDataURL(new Blob([bytes]))})
 return {n,test,s:s.split(',')[1]}
}
