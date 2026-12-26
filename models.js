// Model kit in world coordinates. +X is forward. Each kit is batched per faction.
let models=[]
function buildUnit(type,team){
 const pos=[],norm=[],cols=[],shapes={}
 const coat=team?0x343455:0x911716,trim=0xd9af59,leather=0x452618,metal=0x494d4c,skin=0xbe8558,linen=0xf2dfb2
 function add(form,c,x,y,z,w,h,d,rz=0,rx=0,ry=0){
 let g=shapes[form]??=(form==='box'?new T.BoxGeometry():form==='tube'?new T.CylinderGeometry(.5,.5,1,8):form==='cone'?new T.CylinderGeometry(.33,.55,1,8):form==='round'?new T.SphereGeometry(.5,6,4):new T.TorusGeometry(.44,.06,5,14)).toNonIndexed()
 let m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d)),normal=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3(),a=new T.Color(c)
 for(let i=0;i<g.attributes.position.count;i++){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(normal).normalize();norm.push(v.x,v.y,v.z);cols.push(a.r,a.g,a.b)}
 }
 const box=(...a)=>add('box',...a),rod=(...a)=>add('tube',...a),oval=(...a)=>add('round',...a),pi=Math.PI
 if(type===3){
 box(leather,0,3,0,24,3,7);box(0x8b5834,-10,2,0,10,2,5,.18)
 for(let s of [-1,1]){
 box(0x88512b,0,5,s*3,18,4,1)
 add('wheel',leather,2,4.6,s*5,10,10,9);add('wheel',metal,2,4.6,s*5.4,10,10,4)
 for(let j=0;j<5;j++)box(0x885124,2,4.6,s*5,.65,9,.6,j*pi/5)
 rod(trim,2,4.6,s*5,2.6,3,2.6,0,pi/2)
 }
 rod(0x79542a,6,8.8,0,5.7,27,5.7,-1.43)
 for(let j of [-7,-6,-2,4,12,18,19])rod(0xb78a48,j,8+(j*.14),0,6.45,.86,6.45,-1.43)
 rod(0x151410,19.6,10.74,0,4.55,.36,4.55,-1.43)
 }else{
 let horse=type===2,h=horse?5.7:0
 if(horse){
 for(let side of [-1,1]){
 oval(0x391f16,5.8,11.65,side*.8,.85,2.2,.8,-.08)
 oval(0x120f0b,7.4,10.67,side*1.12,.42,.43,.42)
 box(trim,6.9,10,side*1.33,.28,2.65,.24,-.26);box(leather,4.6,9.7,side*1.33,5,.23,.22,.13)
 box(trim,-1,5.35,side*2.52,6,.31,.26)
 }
 oval(0x673822,0,6,0,12,5,4.5);oval(leather,-4,6,0,5,5,4.6);oval(0x693c23,4.8,8,0,3.8,7,3.4,-.46)
 oval(0x55331f,7,10,0,5,3,2.6,-.34);box(0x241612,4,9,0,1.3,5,1.5,-.5)
 box(coat,-1,6.6,0,6,3.7,4.9);box(0x281814,-6,4.3,0,1.3,6,1.3,-.38)
 for(let s of [-1,1])for(let x of [-4,4]){box(leather,x,2.6,s*1.44,1.3,5.4,1.15,s*x*.07);box(0x211710,x+s*x*.16,.45,s*1.44,1.4,.95,1.3)}
 }
 for(let s of [-1,1]){box(0x322522,0,h+1.9,s*(horse?2.1:.86),1.25,3.4,1.2,s*.15);box(0x281e18,.3,h+.6,s*(horse?2.1:.86),1.8,1,1.2)}
 add('cone',coat,0,h+4,0,3.7,3.9,4.3);rod(leather,0,h+4.7,0,3.4,.62,3.7);oval(metal,0,h+6,0,3.3,3.2,4.2)
 for(let s of [-1,1]){oval(coat,.45,h+5.74,s*1.85,1.6,3.6,1.38,.4);oval(skin,1.4,h+4.8,s*1.85,1,1,.95)}
 oval(skin,.14,h+7.9,0,2.3,2.7,2.3);oval(0x302113,.4,h+7.45,0,2.12,1.46,2.3)
 oval(team?metal:linen,0,h+8.9,0,3.1,2.25,3.05);rod(team?trim:coat,0,h+8.65,0,3.15,.38,3.15)
 rod(trim,0,h+5.21,0,3.7,.26,4.08)
 for(let d of [-1,1]){
 box(leather,.04,h+6.22,d*1.67,1.3,2.6,1.4,.17)
 oval(metal,.04,h+6.59,d*1.83,2.23,1.58,1.43)
 box(trim,1.51,h+6,d*.44,.29,2.35,.24,d*.52)
 oval(0x211918,1.21,h+8.09,d*.46,.18,.2,.24)
 }
 add('cone',team?0x797570:0x928064,0,h+9.76,0,1.94,1.66,1.94)
 oval(trim,0,h+10.53,0,.62,.68,.62)
 box(coat,-1.65,h+5.46,0,.38,4.87,3.47,.17)
 if(type===1){add('wheel',leather,2,h+5.7,1.9,3,8,2);box(linen,2,h+5.7,1.9,.13,7,.13)}
 else{
 if(type!==0||S.id!==9){rod(leather,2.1,h+7,-2,.34,14,.34,-.21);add('cone',0xe2daba,3.71,h+14.4,-2,.86,2,.86,-.21)
 }else box(leather,2,6,-2,9,.78,.9);rod(trim,1.8,h+5,1.61,4.7,.57,4.7,0,1.12);rod(coat,2.03,h+5,1.75,4.25,.56,4.25,0,1.12);oval(trim,2.3,h+5,2,1.68,1.68,1.68)
 }}
 const geom=new T.BufferGeometry()
 for(let [key,data] of [['position',pos],['normal',norm],['color',cols]])geom.setAttribute(key,new T.Float32BufferAttribute(data,3))
 Object.values(shapes).forEach(g=>g.dispose());return geom
}
function initModels(){
 models=[]
 for(let i=0;i<8;i++){
 let m=new T.InstancedMesh(buildUnit(i%4,Math.floor(i/4)),new T.MeshStandardMaterial({vertexColors:true,roughness:.67,metalness:.12}),600)
 m.geometry.setAttribute('motion',new T.InstancedBufferAttribute(new Float32Array(600),1))
 m.material.onBeforeCompile=shader=>{
 shader.uniforms.clockBattle={value:0};m.userData.shader=shader
 shader.vertexShader='attribute float motion;uniform float clockBattle;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 float cycle=sin(clockBattle*13.+instanceMatrix[3].x*.02+instanceMatrix[3].z*.02);
 float weight=max(0.,1.-position.y/3.65)*motion;
 transformed.x+=weight*sign(position.z)*cycle*1.45;
 transformed.y+=weight*max(0.,-sign(position.z)*cos(clockBattle*13.+instanceMatrix[3].x*.02+instanceMatrix[3].z*.02))*.92;
 `)
 }
 m.count=0;m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;models.push(m);scene.add(m)
 }}
function units3(){
 for(let m of models)m.count=0
 for(let m of Object.values(fMeshes))m.count=0
 function add(type,...args){let m=fMeshes[type];setPart(m,m.count++,...args)}
 decorations(add);for(let u of alive()){
 let a=u.angle||0,clr=u.team?0x562277:0xb51817,m=models[u.team*4+u.type],gun=u.type===3
 soldiers(u,(x,y,i)=>{
 let recoil=gun?cl((u.recoil-S.time)/.38,0,1):0
 if(recoil){x-=Math.cos(a)*recoil*5;y-=Math.sin(a)*recoil*5}
 let p=screen(x,y)
 if(p.x< -130||p.y< -130||p.x>W+130||p.y>H+160)return
 let floor=heightAt(x,y);let wob=u.walk&&!gun?Math.sin(S.time*22+i*3):0,sz=1+.045*Math.sin(i*43)
 let swing=!gun&&u.swing>S.time?Math.sin((u.swing-S.time)*13+i*.19)*.22:0
 if(u.type===0&&swing){let ang=Math.sin(i*5+S.time*18);add('box',x+Math.cos(a)*3,floor+7,y+Math.sin(a)*3,.55,9,.74,0xf2f5ff,-a,0,-1+ang*.95)}obj.position.set(x,floor+Math.abs(wob)*.76,y);obj.rotation.set(.045*wob,-a+.045*Math.sin(i*42),-swing-.07*wob+(u.shock>S.time?.53:0),'YXZ');obj.scale.setScalar(sz);obj.updateMatrix();m.geometry.attributes.motion.setX(m.count,u.walk&&!gun?1:0);m.setMatrixAt(m.count++,obj.matrix)
 add('shadow',x+1,floor+.35,y+1,gun?22:7,gun?12:5,1,0x21160b,0,-Math.PI/2)
 })
 add('cyl',u.x,14+heightAt(u.x,u.y),u.y,.82,28,.82,0x563620)
 add('ball',u.x,28.5+heightAt(u.x,u.y),u.y,2,2,2,0xffca61)
 for(let k=0;k<7;k++)add('box',u.x+1+k*2,23.1+heightAt(u.x,u.y)+.32*Math.cos(S.time*5-k*.63),u.y+(1.3+Math.abs(breeze)*.08)*Math.sin(S.time*6-k*.54),2.25,8-.23*k,.36,clr,.3*Math.cos(S.time*6-k*.54))
 }
 for(let m of models){m.geometry.attributes.motion.needsUpdate=true;if(m.userData.shader)m.userData.shader.uniforms.clockBattle.value=S.time}
 for(let m of [...models,...Object.values(fMeshes)]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
}
