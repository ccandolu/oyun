let gl,scene,cam,armyMesh,wallMesh=[],fMeshes,dirty=true,geos,mat,T=window.THREE
function free3(){if(scene){scene.traverse(o=>{o.shadow?.dispose();if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});scene=null}}
function init3(){
 if(!T)throw Error('Three.js')
 gl??=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false})
 gl.setSize(W*pixel,H*pixel,false)
 scene=new T.Scene();scene.background=new T.Color(0x405c5a);scene.fog=new T.FogExp2(0xe9d4ae,.00026)
 cam=new T.PerspectiveCamera(33,W/H,1,6000);scene.add(new T.HemisphereLight(0xfff6df,0x99877a,1.18))
 let sun=new T.DirectionalLight(0xffedcf,2.55);sun.position.set(170,420,85);sun.target.position.set(600,0,350);scene.add(sun,sun.target)
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
 scene.userData.sun=sun;sun.castShadow=true;let resolution=W<900?1024:2048;sun.shadow.mapSize.set(resolution,resolution)
 Object.assign(sun.shadow.camera,{left:-710,right:710,bottom:-680,top:680,near:.5,far:1800});sun.shadow.normalBias=.35;sun.shadow.bias=-.00022;sun.shadow.camera.updateProjectionMatrix()
 let tex=new T.CanvasTexture(ground);tex.colorSpace=T.SRGBColorSpace
 let earth=new T.MeshStandardMaterial({map:tex,roughness:.92,bumpMap:tex,bumpScale:.68})
 earth.onBeforeCompile=shader=>{
 scene.userData.soil=shader
 shader.uniforms.rain={value:0};shader.uniforms.waves={value:0}
 shader.vertexShader="varying vec3 xyzG;\n"+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n xyzG=(modelMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader="varying vec3 xyzG;uniform float rain;uniform float waves;\n"+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec2 uvD=fract(xyzG.xz/96.);
 vec3 detail=texture2D(map,uvD*vec2(.28,.46)+vec2(.18,.3)).rgb;
 float land=step(diffuseColor.b,diffuseColor.r);
 diffuseColor.rgb*=mix(vec3(1.),clamp(vec3(.6)+detail*1.65,vec3(.57),vec3(1.32)),land);
 diffuseColor.rgb*=1.-.32*rain*land;
 float wave=sin(xyzG.z*1.82+sin(xyzG.x*.14+waves*1.3)+waves*2.)*.5+.5;
 float sparkle=pow(wave,12.)*(.5+.5*sin(xyzG.x*.26+xyzG.z*.31+waves*1.5));
 diffuseColor.rgb+=vec3(.13,.19,.19)*(1.-land)*sparkle;

 `)
 }
 let plane=new T.Mesh(terrainMesh(),earth);plane.rotation.x=-Math.PI/2;plane.position.set(600,0,350);plane.receiveShadow=true;scene.add(plane);tex.anisotropy=4
 let outskirts=new T.Texture($('texture'));outskirts.wrapS=outskirts.wrapT=T.MirroredRepeatWrapping;outskirts.repeat.set(9,9);outskirts.colorSpace=T.SRGBColorSpace;outskirts.needsUpdate=true
 let edge=new T.Mesh(new T.PlaneGeometry(14400,9000),new T.MeshBasicMaterial({map:outskirts,color:0x857454}));edge.rotation.x=-Math.PI/2;edge.position.set(600,-.65,350);scene.add(edge)
 if(!S.id){let sea=new T.Mesh(new T.PlaneGeometry(6200,9000),new T.MeshBasicMaterial({color:0x10505b}));sea.rotation.x=-Math.PI/2;sea.position.set(3580,-.32,350);scene.add(sea)}
 geos={box:new T.BoxGeometry(),cone:new T.ConeGeometry(.72,1,4),pine:new T.ConeGeometry(.57,1,7),ball:new T.SphereGeometry(.5,6,4),cyl:new T.CylinderGeometry(.5,.5,1,9),shadow:new T.CircleGeometry(.5,9)}
 geos.ashlar=geos.box
 let texWall=new T.Texture($('stone'));texWall.wrapS=texWall.wrapT=T.RepeatWrapping;texWall.anisotropy=4;texWall.colorSpace=T.SRGBColorSpace;texWall.needsUpdate=true
 let limestone=new T.MeshStandardMaterial({map:texWall,roughness:.96,bumpMap:texWall,bumpScale:.58})
 limestone.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
 #include <uv_vertex>
 vec3 wp=(instanceMatrix*vec4(position,1.)).xyz;
 vMapUv=abs(normal.x)>.5?wp.zy/48.:abs(normal.y)>.5?wp.xz/48.:wp.xy/48.;
 vBumpMapUv=vMapUv;
 `)
 }
 let turf=new T.MeshStandardMaterial({roughness:.98})
 turf.onBeforeCompile=shader=>{
 scene.userData.grass=shader;shader.uniforms.gust={value:0}
 shader.vertexShader='uniform float gust;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 transformed.x+=max(0.,position.y+.48)*.44*sin(gust+instanceMatrix[3].x*.13+instanceMatrix[3].z*.06);
 `)
 }
 mat=new T.MeshStandardMaterial({roughness:1})
 let groups={};function part(form,x,h,y,w,z,b,color,a=0,rx=0,rz=0){(groups[form]??=[]).push([x,h,y,w,z,b,color,a,rx,rz])}
 function shadow(x,y,w,b){part('shadow',x,.21,y,w,b,1,0x190e02,0,-Math.PI/2)}
 function finish(parent){
 for(let [type,list] of Object.entries(groups)){
 let m=new T.InstancedMesh(geos[type],type==="ashlar"?limestone:type==="pine"?turf:type==='shadow'?new T.MeshBasicMaterial({transparent:true,opacity:.26,depthWrite:false}):mat,list.length)
 list.forEach((r,i)=>setPart(m,i,...r));m.castShadow=m.receiveShadow=type!=='shadow';parent.add(m)
 }groups={}}
 for(let [x,y,r,a] of trees){shadow(x+5,y+6,r*2.5,r*2);part('cyl',x,5,y,2,10,2,0x624630);for(let n=0;n<3;n++)part('ball',x+Math.sin(4*n+a)*r*.5,8+r+n*2,y+Math.cos(n*4)*r*.55,r*1.69,r*2,r*1.73,[0x3d4921,0x4c612e,0x667636][n])}
 for(let [x,y,w,b,h,a] of homes){
 for(let d of [-1,1])part('box',x-w*.505*Math.cos(a)+d*b*.26*Math.sin(a),h*.62,y+w*.505*Math.sin(a)+d*b*.26*Math.cos(a),.55,2.6,1.9,0x543d2f,a)
 part('box',x-w*.502*Math.cos(a),2.6,y+w*.502*Math.sin(a),.65,5,2.9,0x653e27,a)
 part('box',x+3,h+3,y,2,9,2,0xab7959);shadow(x+6,y+7,w*1.4,b*1.4);part('ashlar',x,h/2,y,w,h,b,0xffecd9,a);part('cone',x,h+3,y,w+2,9,b+2,h>16?0xae4e2e:0xbd6946,a+Math.PI/4)}
 for(let [x,y,a] of boats){part('ball',x,1,y,47,10,14,0x663b20,a);part('box',x,13,y,2,27,2,0x4a311f);part('box',x,16,y,16,18,1,0xffecbf,a+.8);part('box',x+4,27,y,10,5,1,0xad201c)}
 if(S.id===0)for(let side of [-1,1])for(let i=0;i<18;i++){
 let x=616+i*31,y=350+side*(280-i*13.2)
 part('box',x,8,y,36,16,6,0xb29b75,side*.4);part('box',x,12,y,10,24,10,0xcca983)}
 if(S.id===0){
 part('box',978,17,350,68,34,58,0xd3ab84);part('cyl',978,36,350,51,25,51,0xd7c19b);part('ball',978,48,350,52,40,52,0x657378)
 for(let dx of [-30,30])for(let dy of [-25,25]){part('box',978+dx,22,350+dy,15,44,15,0xe3cca8);part('ball',978+dx,44,350+dy,16,16,16,0x7e8882)}
 }
 finish(scene);wallMesh=[];scene.userData.roofs=scene.children.find(o=>o.geometry===geos.cone);
 for(let w of S.walls){
 let g=new T.Group();wallMesh.push(g);scene.add(g)
 for(let x of [584,607]){
 let h=x===584?22:40
 for(let k=0;k<5;k++)part('ashlar',x,h/2,w.y-28+k*14,12,h,14.03,0xfffaee)
 for(let k of [2,h-2])part('ashlar',x,k,w.y,13.8,2.2,70,0xe0c196)
 for(let k=0;k<7;k++)part('box',x-6.14,h-6,w.y-30+k*10,.4,3.3,1.25,0x38291d)
 for(let j=0;j<9;j++)part('ashlar',x,h+3,w.y-32+j*8,12,6,5,0xfff1d0)
 part('ashlar',x,h*.67,w.y-30,22,h*1.34,22,0xfff4e2)
 for(let j of [-7,7])for(let k of [-7,7])part('box',x+j,h*1.34+3,w.y-30+k,6,6,6,0xf2d8ad)
 for(let j of [-5,5])part('box',x-11.2,h*.91,w.y-30+j,1,7,2,0x281b14)
 for(let k=0;k<5;k++)part('box',x,h*.23*k+4,w.y-30,22.5,1,22.5,0xa16a48)
 if(x===584){part('box',571,h*.78,w.y-30,.8,14,9,0x50195e);part('box',570.5,h*.78,w.y-30,.8,8,1.5,0xd7ad64);part('box',570.5,h*.83,w.y-30,.8,1.5,6,0xd7ad64)}
 }
 for(let r of [-18,18]){
 part('ashlar',589,5,w.y+r,19,10,7,0xbba185)
 part('ashlar',575,3,w.y+r,9,6,4,0xe2d6bb)}
 finish(g)}
 if(!S.id){
 for(let i=0;i<36;i++){
 let x=24+Math.floor(i/9)*33,y=83+65*(i%9)+rand()*19
 if(i%4===1)continue
 part('cyl',x,4,y,22,8,22,0xe8d4a7)
 part('pine',x,13,y,23,12,23,i%5?0xf4e6c8:0x993120)
 part('cyl',x,17,y,.8,12,.8,0x593820)
 part('box',x+4,22,y,8,4,.23,0xb71213)
 part('box',x+11,3,y,1,7,5,0x3e2616)
 }
 for(let i=0;i<560;i++){let x=550+rand()*22,y=68+rand()*560;part('ball',x,.5,y,rand()*4+1,rand()*2+1,rand()*4+1,0x796546)}
 }
 environment3(part);finish(scene);initModels();fMeshes={};for(let type of ['box','ball','cyl','shadow']){let m=new T.InstancedMesh(geos[type],type==='shadow'?new T.MeshBasicMaterial({transparent:true,opacity:.36,depthWrite:false}):mat,5000);m.frustumCulled=false;m.count=0;scene.add(m);fMeshes[type]=m}
}
let obj,col
function setPart(m,i,x,h,y,w,z,b,color,a=0,rx=0,rz=0){
 obj??=new T.Object3D();col??=new T.Color()
 obj.position.set(x,h,y);obj.rotation.set(rx,a,rz,'YXZ');obj.scale.set(w,z,b);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,col.set(color))
}
function render3(){
 cam.aspect=W/H;cam.updateProjectionMatrix()
 let d=focal/scale,k=Math.sqrt(1-tilt*tilt)
 cam.position.set(CX+Math.sin(yaw)*k*d,d*tilt,CY+Math.cos(yaw)*k*d);cam.lookAt(CX,0,CY)
 wallMesh.forEach((g,i)=>g.scale.y=S.walls[i].hp>0?.85+.15*S.walls[i].hp/(S.walls[i].reinforced?300:200):.035)
 if(scene.userData.soil){scene.userData.soil.uniforms.rain.value=S.wet;scene.userData.soil.uniforms.waves.value=S.time} if(scene.userData.grass)scene.userData.grass.uniforms.gust.value=S.time*5
 let roofs=scene.userData.roofs
 if(roofs&&roofs.userData.fire!==S.burnt.length){
 roofs.userData.fire=S.burnt.length
 homes.forEach(([x,y,w,b,h,a],i)=>{
 let black=S.burnt.includes(x)
 setPart(roofs,i,x,h+(black?.2:3),y,w+2,black?2:9,b+2,black?0x30241b:h>16?0xae4e2e:0xbd6946,a+Math.PI/4)})
 roofs.instanceMatrix.needsUpdate=roofs.instanceColor.needsUpdate=true
 }
 lighting();units3();gl.render(scene,cam)
}