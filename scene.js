let gl,scene,cam,armyMesh,wallMesh=[],fMeshes,dirty=true,geos,mat,T=window.THREE
function free3(){if(scene){scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});scene=null}}
function init3(){
 if(!T)throw Error('Three.js')
 gl??=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false})
 gl.setSize(W*pixel,H*pixel,false)
 scene=new T.Scene();scene.background=new T.Color(0x255a5c)
 cam=new T.OrthographicCamera();scene.add(new T.HemisphereLight(0xfff6df,0x928477,1.9))
 let sun=new T.DirectionalLight(0xffe5bc,2.1);sun.position.set(-360,530,-290);scene.add(sun)
 let tex=new T.CanvasTexture(ground);tex.colorSpace=T.SRGBColorSpace
 let plane=new T.Mesh(new T.PlaneGeometry(1600,1000),new T.MeshBasicMaterial({map:tex}));plane.rotation.x=-Math.PI/2;plane.position.set(600,0,350);scene.add(plane)
 geos={box:new T.BoxGeometry(),cone:new T.ConeGeometry(.72,1,4),pine:new T.ConeGeometry(.57,1,7),ball:new T.SphereGeometry(.5,9,6),cyl:new T.CylinderGeometry(.5,.5,1,9),shadow:new T.CircleGeometry(.5,9)}
 mat=new T.MeshStandardMaterial({roughness:1})
 let groups={};function part(form,x,h,y,w,z,b,color,a=0,rx=0,rz=0){(groups[form]??=[]).push([x,h,y,w,z,b,color,a,rx,rz])}
 function shadow(x,y,w,b){part('shadow',x,.21,y,w,b,1,0x190e02,0,-Math.PI/2)}
 function finish(parent){
 for(let [type,list] of Object.entries(groups)){
 let m=new T.InstancedMesh(geos[type],type==='shadow'?new T.MeshBasicMaterial({transparent:true,opacity:.26,depthWrite:false}):mat,list.length)
 list.forEach((r,i)=>setPart(m,i,...r));parent.add(m)
 }groups={}}
 for(let [x,y,r,a] of trees){shadow(x+5,y+6,r*2.5,r*2);part('cyl',x,5,y,2,10,2,0x624630);part('pine',x,10+r,y,r*2,15+r*2,r*2,a>.5?0x536731:0x40532b)}
 for(let [x,y,w,b,h,a] of homes){shadow(x+6,y+7,w*1.4,b*1.4);part('box',x,h/2,y,w,h,b,0xe6c79c,a);part('cone',x,h+3,y,w+2,9,b+2,h>16?0xae4e2e:0xbd6946,a+Math.PI/4)}
 for(let [x,y,a] of boats){part('ball',x,1,y,47,10,14,0x663b20,a);part('box',x,13,y,2,27,2,0x4a311f);part('box',x,16,y,16,18,1,0xffecbf,a+.8);part('box',x+4,27,y,10,5,1,0xad201c)}
 if(S.id===0)for(let side of [-1,1])for(let i=0;i<18;i++){
 let x=616+i*31,y=350+side*(280-i*13.2)
 part('box',x,8,y,36,16,6,0xb29b75,side*.4);part('box',x,12,y,10,24,10,0xcca983)}
 if(S.id===0){
 part('box',978,17,350,68,34,58,0xd3ab84);part('cyl',978,36,350,51,25,51,0xd7c19b);part('ball',978,48,350,52,40,52,0x657378)
 for(let dx of [-30,30])for(let dy of [-25,25]){part('box',978+dx,22,350+dy,15,44,15,0xe3cca8);part('ball',978+dx,44,350+dy,16,16,16,0x7e8882)}
 }else for(let [x,y] of [[555,155],[644,551],[80,600],[1045,75]])for(let i=0;i<28;i++)part('ball',x+rand()*104-52,0,y+rand()*50-25,30,rand()*42,32,0x9a885d)
 finish(scene);wallMesh=[]
 for(let w of S.walls){
 let g=new T.Group();wallMesh.push(g);scene.add(g)
 for(let x of [584,607]){
 let h=x===584?22:40
 part('box',x,h/2,w.y,11,h,70,0xc9a985);part('box',x,h*.55,w.y,12,3,70,0x936044)
 for(let j=0;j<9;j++)part('box',x,h+3,w.y-32+j*8,12,6,5,0xe6d3ad)
 part('box',x,h*.67,w.y-30,22,h*1.34,22,0xd8bc91)
 for(let j of [-7,7])for(let k of [-7,7])part('box',x+j,h*1.34+3,w.y-30+k,6,6,6,0xf2d8ad)
 for(let j of [-5,5])part('box',x-11.2,h*.91,w.y-30+j,1,7,2,0x281b14)
 }finish(g)}
 fMeshes={};for(let type of ['box','ball','cyl','shadow']){let m=new T.InstancedMesh(geos[type],type==='shadow'?new T.MeshBasicMaterial({transparent:true,opacity:.36,depthWrite:false}):mat,5000);m.frustumCulled=false;m.count=0;scene.add(m);fMeshes[type]=m}
}
let obj,col
function setPart(m,i,x,h,y,w,z,b,color,a=0,rx=0,rz=0){
 obj??=new T.Object3D();col??=new T.Color()
 obj.position.set(x,h,y);obj.rotation.set(rx,a,rz,'YXZ');obj.scale.set(w,z,b);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,col.set(color))
}
function render3(){
 let a=W/(2*scale),b=H/(2*scale)
 Object.assign(cam,{left:-a,right:a,top:b,bottom:-b,near:1,far:5000})
 cam.position.set(CX,2000*tilt,CY+2000*Math.sqrt(1-tilt*tilt));cam.lookAt(CX,0,CY);cam.updateProjectionMatrix()
 wallMesh.forEach((g,i)=>g.scale.y=S.walls[i].hp>0?.7+.3*S.walls[i].hp/200:.075)
 for(let m of Object.values(fMeshes))m.count=0
 function add(type,...args){let m=fMeshes[type];setPart(m,m.count++,...args)}
 for(let u of alive()){
 let clr=u.team?0x722a94:0xc01c19,heading=u.team?Math.PI:0
 soldiers(u,(x,y,i)=>{
 let bob=u.walk?Math.sin(S.time*14+i)*1.3:0,h=u.type===2?7:1
 add('shadow',x+3,.42,y+3,10,7,1,0x100901,0,-Math.PI/2)
 if(u.type===3){
 add('box',x,4,y,16,5,9,0x5a3519);add('cyl',x+(u.team?-4:4),9,y,7,22,7,0x916e34,heading,0,Math.PI/2)
 for(let side of [-1,1])add('cyl',x,4,y+side*5,9,2,9,0x392519,0,Math.PI/2)
 }else{
 if(u.type===2){add('ball',x,5,y,12,9,5,0x512d19);add('box',x+(u.team?-6:6),8,y,4,7,4,0x75482b)}
 add('cyl',x,h+4+bob,y,5,8,5,clr);add('ball',x,h+9+bob,y,4.6,5,4.6,i%3?0xf9e5b6:0xd1b070)
 if(i%2===0)add('box',x+2,8+h+bob,y+2,1,14,1,0x67441c,0,0,u.team?.29:-.29)
 }})
 add('cyl',u.x,20,u.y,1.6,40,1.6,0x614323)
 add('box',u.x+9,35,u.y,18,11,1,clr,.14*Math.sin(S.time*3))
 }
 for(let m of Object.values(fMeshes)){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 gl.render(scene,cam)
}
