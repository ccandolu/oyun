'use strict'
// Distances are tactical map units, time is the battle clock.
const gravity=176
let crowd=[],tracks=[],pins=[],dolls=[],breeze=0,lastWorld=null
function resetWorld(){
 crowd=[];tracks=[];pins=[];dolls=[];lastWorld=S
 S.flight??=[];S.chips??=[];S.burnt??=[];S.wet??=0
 for(let u of S.units){u.vx??=0;u.vy??=0;u.pushX??=0;u.pushY??=0;u.armour??=u.type===0?1:.26;u.shock??=0}
}
function shift(u,dx,dy){
 let p=position(point(u.x+dx,u.y+dy))
 if(!S.id&&wallAt(p.y).hp>0&&Math.abs(p.x-596)<20)p.x=u.x<596?576:616
 if(!blocked(u,p)){u.x=p.x;u.y=p.y}
}
function stride(u,x,y,limit,dt){
 const horse=u.type===2,r=Math.hypot(x,y)||1,nx=x/r,ny=y/r
 let rise=Math.max(0,(heightAt(u.x+nx*10,u.y+ny*10)-heightAt(u.x,u.y))/10)
 let top=limit*(1-u.armour*.105)*(1-S.wet*.22)/(1+rise*(horse?2.3:1.24))
 if(u.shock>S.time)top*=.32
 if(S.walls.some(w=>!w.hp&&dist(w,u)<40))top*=.54
 let a=horse?59:u.type===3?36:116
 let target=Math.min(top,Math.sqrt(2*a*r)),dx=nx*target-u.vx,dy=ny*target-u.vy
 let f=Math.min(1,a*dt/(Math.hypot(dx,dy)||1))
 u.vx+=dx*f;u.vy+=dy*f;u.walk=true
 shift(u,u.vx*dt,u.vy*dt);u.energy=Math.max(0,u.energy-dt*(1.1+rise*6+S.wet*.6))
}
function word(u,s){fx.push({a:point(u.x,u.y),b:point(u.x,u.y),age:0,word:s})}
function harm(u,n,origin,force=0){
 if(!u||!u.n||n<=0)return
 let r=Math.max(1,dist(origin,u)),x=(u.x-origin.x)/r,y=(u.y-origin.y)/r
 let old=u.n
 u.n=Math.max(0,u.n-n);if(u.n<22)u.n=0
 u.morale=Math.max(0,u.morale-n/u.max*83)
 u.pushX+=x*force;u.pushY+=y*force
 if(force>27)u.shock=S.time+.46
 let guys=crowd[u.id]
 if(guys?.length){
 let m=Math.ceil((u.type===3?3:u.type===2?30:56)*u.n/u.max)
 for(let i=0;i<guys.length;i++){
 let p=guys[i],d=dist(origin,p)
 if(force&&d<54){p.vx+=x*force*(1-d/54);p.vy+=y*force*(1-d/54)}
 }
 if(u.type!==3)while(guys.length>m){
 let i=0
 for(let j=1;j<guys.length;j++)if(dist(guys[j],origin)<dist(guys[i],origin))i=j
 let p=guys.splice(i,1)[0];if(dolls.length<52)fall(p,u.team,x,y,force)
 }}
 if(old&&!u.n)for(let q of alive())if(q.team===u.team&&dist(q,u)<142)q.morale=Math.max(0,q.morale-9)
}
function shockCharge(u,v){
 let h=Math.hypot(u.vx,u.vy),dir=Math.atan2(v.y-u.y,v.x-u.x)
 let speed=Math.max(0,u.vx*Math.cos(dir)+u.vy*Math.sin(dir))
 if(speed<17||h<20)return 1
 let p=cl(speed/60,0,1.45)**2
 u.vx*=.21;u.vy*=.21;u.run=0
 if(v.type===0&&(v.order==='hold'||v.form===2)&&Math.cos(dir-v.angle)<-.42){
 harm(u,115*p,v,68*p);word(v,'Mızrak hattı');return .39
 }
 harm(v,8*p,u,112*p);word(v,'Darbe');return 1+p*(u.form===1?1.25:.85)
}
function fire(u,v,dmg){
 let gun=u.type===3,rifle=u.type===0,n=gun?1:rifle?4:7
 let yaw=Math.atan2(v.y-u.y,v.x-u.x),wind=windNow(),d=dist(u,v)
 let speed=gun?275:rifle?465:162
 for(let i=0;i<n;i++){
 let shift=(i-(n-1)/2)*5,x=u.x+Math.cos(yaw)*10-Math.sin(yaw)*shift,y=u.y+Math.sin(yaw)*10+Math.cos(yaw)*shift
 let z=heightAt(x,y)+(gun?10:7),time=Math.max(.14,Math.hypot(v.x-x,v.y-y)/speed)
 let end=isWall(v)?12:heightAt(v.x,v.y)+3
 if(!gun&&!rifle&&!S.id&&blocked(u,v))time=Math.max(time,1.52)
 let scatter=gun?3:15
 let dx=v.x-x+((v.vx||0)*time*.55)+(Math.random()-.5)*scatter,dy=v.y-y+((v.vy||0)*time*.55)+(Math.random()-.5)*scatter
 S.flight.push({x,y,z,vx:dx/time,vy:dy/time,vz:(end-z)/time+.5*gravity*time,age:0,side:u.team,gun,rifle,damage:dmg/n,wx:wind*(gun?.09:1),src:u.id})
 }
 if(gun){
 u.recoil=S.time+.38
 blast(u,true);tone(108,.45,.18);tone(0,.95,.43,true)
 }
}
function windNow(){return (sky()===2?19:10)*Math.sin(S.time*.28+.72)}
function blast(p,muzzle){fx.push({a:point(p.x,p.y),b:point(p.x,p.y),age:0,gun:true,burst:true,muzzle})}
function crumble(w,p,hit){
 if(!w.hp)return
 if(hit>=20){w.scars??=[];w.scars.push([cl(p.y,w.y-32,w.y+32),cl(p.z||15,5,19)])}
 w.hp=Math.max(0,w.hp-hit);w.strikeY=p.y;w.strikeZ=p.z||10
 if(w.hp&&hit<20)return
 let count=w.hp?10:62
 for(let i=0;i<count;i++){
 let s=Math.random(),a=i*2.4
 S.chips.push({x:589+Math.random()*11,y:cl(p.y+(Math.random()-.5)*(w.hp?14:56),w.y-33,w.y+33),z:3+Math.random()*30,vx:Math.cos(a)*(19+70*s),vy:Math.sin(a)*48*s,vz:6+Math.random()*39,life:1.9,r:.65+s*2.3})
 }
 if(!w.hp){notify('Gedik açıldı!');tone(0,1,.47,true);ignite(645,w.y);dirty=true}
}
function ignite(x,y){
 if(S.flames.some(f=>Math.hypot(f.x-x,f.y-y)<13)||S.flames.length>=28)return
 S.flames.push({x,y,time:S.time})
}
function resolveShot(q,w,v){
 if(w)crumble(w,q,q.gun?55:q.rifle?2:.27)
 if(q.gun){
 blast(q,false);tone(0,.55,.26,true)
 for(let p of alive()){
 let d=dist(p,q);if(d>51||blocked(q,p))continue
 let power=(1-d/52)**1.3
 harm(p,q.damage*power*(p.form===2?1.28:1),q,68*power)
 }
 if(!S.id&&q.x>621)ignite(q.x,q.y)
 }else{
 let shield=false
 if(v){
 let dir=Math.atan2(q.vy,q.vx)
 shield=!q.rifle&&(v.type===0||v.type===2)&&Math.cos(dir-v.angle)<-.4&&Math.random()<(v.order==='hold'?.79:.39)
 if(!shield)harm(v,q.damage*(1-.14*v.armour),q,0)
 else if(S.time>(v.blockTime||0)){word(v,'Kalkan');v.blockTime=S.time+1}
 }
 if(!q.rifle&&!w){pins.push({x:q.x,y:q.y,angle:Math.atan2(q.vy,q.vx),time:S.time,id:shield?v.id:-1,dx:v?q.x-v.x:0,dy:v?q.y-v.y:0});if(pins.length>140)pins.shift()}
 }
}
function flight(dt){
 let survivors=[]
 for(let q of S.flight){
 let n=Math.ceil(dt/.014),h=dt/n,done=false
 for(let k=0;k<n;k++){
 let x=q.x
 q.x+=q.vx*h;q.y+=q.vy*h+q.wx*h*h*.5;q.vy+=q.wx*h
 q.z+=q.vz*h-gravity*h*h*.5;q.vz-=gravity*h;q.age+=h
 let w=null,v=null
 if(!S.id&&q.y>=70&&q.y<=630){
 let b=wallAt(q.y)
 if(b.hp&&((x-584)*(q.x-584)<=0&&q.z<=25||(x-607)*(q.x-607)<=0&&q.z<=43||Math.abs(q.x-596)<13&&q.z<=19))w=b
 }
 let altitude=q.z-heightAt(q.x,q.y)
 if(!w&&altitude<10&&q.age>.05){
 for(let u of S.units){
 if(!u.n||u.team===q.side||dist(u,q)>43)continue
 let a=crowd[u.id]
 if(!a?.length?dist(u,q)<19:a.some(p=>(p.x-q.x)**2+(p.y-q.y)**2<(u.type===2?22:11))){v=u;break}
 }}
 if(w||v||altitude<=0||q.age>4){resolveShot(q,w,v);done=true;break}
 }
 if(!done)survivors.push(q)
 }
 S.flight=survivors
 S.chips=S.chips.filter(q=>{
 q.life-=dt;q.vz-=gravity*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt
 if(q.z<=q.r){if(q.vz< -32)for(let v of alive())if(dist(v,q)<29)harm(v,q.r*1.4,q,2)
 q.z=q.r;q.vz*=-.28;q.vx*=.62;q.vy*=.62}
 return q.life>0})
}
function fall(p,team,x,y,force){
 let points=[[0,5],[0,8],[2.5,4],[-2.5,4],[1.4,0],[-1.4,0]].map(([j,h])=>{
 let k=Math.min(20,force*.2+5)*(.35+h/8),z=heightAt(p.x,p.y)+h+.5
 return {x:p.x-y*j,y:p.y+x*j,z,ox:p.x-y*j-x*k*.021,oy:p.y+x*j-y*k*.021,oz:z-.07}})
 dolls.push({points,team,age:0})
}
function rag(dt){
 dolls=dolls.filter(d=>d.age<10)
 for(let d of dolls){
 d.age+=dt;if(d.age>1.6)continue
 let h=1/60
 d.acc=(d.acc||0)+dt
 while(d.acc>=h){
 d.acc-=h
 for(let p of d.points){
 let floor=heightAt(p.x,p.y)+.64,k=p.z<floor+.1?.68:.994
 let x=p.x,y=p.y,z=p.z;p.x+=(x-p.ox)*k;p.y+=(y-p.oy)*k;p.z=Math.max(floor,z+(z-p.oz)*.99-96*h*h);p.ox=x;p.oy=y;p.oz=z
 }
 for(let i=0;i<4;i++)for(let [a,b,l] of [[0,1,3],[1,2,4.7],[1,3,4.7],[0,4,4.9],[0,5,4.9],[4,5,2.8],[2,3,5]]){
 let p=d.points[a],q=d.points[b],r=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)||1
 for(let dim of ['x','y','z']){let v=(p[dim]-q[dim])*(1-l/r)*.5;p[dim]-=v;q[dim]+=v}
 }
 }}
}
function soldiers(u,cb){
 if(S!==lastWorld||!S.time||!crowd[u.id]?.length||replaying)return slots(u,cb)
 crowd[u.id].forEach((p,i)=>cb(p.x,p.y,i,p))
}
function bodies(dt){
 const hash=new Map(),all=[]
 for(let u of alive()){
 let list=crowd[u.id]??=[],num=0
 slots(u,(x,y,i)=>{
 let p=list[i]??={x,y,vx:0,vy:0,r:u.type===2?4.85:u.type===3?6:2.62}
 num++
 let k=1-Math.exp(-11*dt)
 p.vx+=(cl((x-p.x)*7,-92,92)-p.vx)*k;p.vy+=(cl((y-p.y)*7,-92,92)-p.vy)*k
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.team=u.team;all.push(p)
 })
 list.length=num
 }
 for(let loop=0;loop<2;loop++){
 hash.clear()
 for(let p of all){
 let i=Math.floor(p.x/12)+Math.floor(p.y/12)*256
 for(let a=-256;a<=256;a+=256)for(let k=i+a-1;k<=i+a+1;k++){
 let cells=hash.get(k);if(!cells)continue
 for(let q of cells){
 let dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy,r=p.r+q.r
 if(d>=r*r)continue
 if(!d){dx=.01;d=.0001}
 let l=Math.sqrt(d),m=(r-l)/l,b=p.r/(p.r+q.r)
 p.x+=dx*m*(1-b);p.y+=dy*m*(1-b);q.x-=dx*m*b;q.y-=dy*m*b
 }}
 if(!S.id&&Math.abs(p.x-596)<19&&wallAt(p.y).hp)p.x=p.x>596?616:576
 if(!hash.has(i))hash.set(i,[]);hash.get(i).push(p)
 }}
}
function physics(dt){
 if(lastWorld!==S)resetWorld()
 S.wet=cl(S.wet+dt*(sky()===2?.32:-.068),0,1);breeze=windNow()
 for(let u of alive()){
 if(!u.walk){
 let v=Math.hypot(u.vx,u.vy),k=Math.max(0,1-(u.type===2?88:129)*dt/(v||1))
 u.vx*=k;u.vy*=k;shift(u,u.vx*dt,u.vy*dt)
 }
 shift(u,u.pushX*dt,u.pushY*dt+(area(u,2)?8*dt:0))
 u.pushX*=Math.exp(-4.5*dt);u.pushY*=Math.exp(-4.5*dt)
 if(u.walk&&S.time>(u.trace||0)){u.trace=S.time+.16;tracks.push({x:u.x,y:u.y,a:u.angle,t:S.time});if(tracks.length>230)tracks.shift()}
 if(!u.check||u.check<S.time){
 u.check=S.time+.6;let sides=new Set()
 for(let v of alive())if(v.team!==u.team&&dist(u,v)<110)sides.add(Math.floor((Math.atan2(u.y-v.y,u.x-v.x)+Math.PI+.4)*2/Math.PI)%4)
 if(sides.size>2)u.morale=Math.max(0,u.morale-5)
 }
 if(u.waitOrder&&S.time>=u.waitOrder.t){let w=u.waitOrder;u.waitOrder=null;order(u,w.k,w.path,w.id,true)}
 }
 for(let f of S.flames){
 let age=S.time-f.time
 if(!f.spread&&age>2.2&&sky()!==2){
 f.spread=true
 let x=f.x+16,y=f.y+Math.sign(breeze)*16
 let house=homes.find(h=>Math.hypot(h[0]-x,h[1]-y)<22&&!S.burnt.includes(h[0]))
 if(house){S.burnt.push(house[0]);ignite(house[0],house[1])}
 }
 if(age<8)for(let u of alive())if(dist(u,f)<22)harm(u,dt*9,f)
 }
 S.flames=S.flames.filter(f=>S.time-f.time<(sky()===2?4:12))
 bodies(dt);flight(dt);rag(dt)
}
function physicalMeshes(add){
 for(let w of S.walls)if(w.hp)for(let [y,z] of w.scars||[]){
 add('ball',577.68,z,y,1.7,8,10,0x4c3524)
 add('ball',577.31,z,y,1.5,6,7,0x211b16)
 for(let j=0;j<7;j++)add('box',577.91,z+4*Math.sin(j*4.6),y+4.5*Math.cos(j*4.6),.56,3.9,.45,0x4e3927,0,j*4.6)
 }
 for(let p of S.flight)if(p.gun)add('ball',p.x,p.z,p.y,4.9,4.9,4.9,0x251914)
 for(let p of S.chips)add('box',p.x,p.z,p.y,p.r*2,p.r*1.4,p.r*1.8,0xac8564,p.life*6,p.life*5)
 if(replaying)return
 for(let q of pins){
 if(S.time-q.time>8)continue
 let a=S.units[q.id],x=a?a.x+q.dx:q.x,y=a?a.y+q.dy:q.y
 add('box',x,heightAt(x,y)+(a?5:1.5),y,5,.26,.26,0x58341c,-q.angle,0,a?-.1:-.52)
 }
 for(let d of dolls){
 let l=d.points
 add('ball',l[1].x,l[1].z,l[1].y,2.6,2.5,2.6,0x68675b)
 for(let [i,j,r] of [[0,1,3.1],[1,2,1.1],[1,3,1.1],[0,4,1.4],[0,5,1.4]]){
 let a=l[i],b=l[j],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
 add('box',(a.x+b.x)/2,(a.z+b.z)/2,(a.y+b.y)/2,Math.hypot(x,y,z),r,r,i+j===1?(d.team?0x412349:0x821c14):0x45372c,-Math.atan2(y,x),0,Math.atan2(z,Math.hypot(x,y)))
 }}
}
function drawFlight(){
 let t=S.time
 if(!replaying)for(let p of tracks){
 if(t-p.t>6)continue
 let a=screen(p.x,p.y)
 ctx.save();ctx.translate(a.x,a.y);ctx.rotate(p.a+yaw);ctx.fillStyle='rgba(48,28,8,'+(.13+S.wet*.14)*(1-(t-p.t)/6)+')'
 for(let j=-2;j<=2;j++)ctx.fillRect(0,j*7*scale,3.1*scale,1.6*scale)
 ctx.restore()
 }
 for(let p of S.flight){
 let a=screen(p.x,p.y,p.z-heightAt(p.x,p.y)),b=screen(p.x-p.vx*.052,p.y-p.vy*.052,p.z-p.vz*.052-heightAt(p.x,p.y))
 if(view===2){a.y-=p.z*.42;b.y-=(p.z-p.vz*.052)*.42}
 ctx.strokeStyle=p.gun?'#fff0ba85':'#fff2c5';ctx.lineWidth=p.gun?3:1.45;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
 ctx.fillStyle='#251612';ctx.beginPath();ctx.arc(a.x,a.y,p.gun?Math.min(scale*2.5,9):1.5,0,7);ctx.fill()
 }
 if(view===2)for(let p of S.chips){
 let a=screen(p.x,p.y);ctx.fillStyle='#705239';ctx.fillRect(a.x,a.y-p.z*.35,p.r*scale*2,p.r*scale*2)}
}
function drawBlast(f,p){
 let t=f.age,k=Math.min(3.7,scale),r=f.muzzle?1:.84
 ctx.save()
 for(let i=0;i<13;i++){
 let a=i*6.91,x=p.x+(Math.sin(a)*t*19+t*windNow())*k,y=p.y-k*(t*(16+i)+Math.cos(a)*t*13+6)
 let d=k*r*(5+t*(13+i)),g=ctx.createRadialGradient(x,y,0,x,y,d)
 g.addColorStop(0,t<.12?'#ffffca':f.muzzle?'#d1c6b3':'#604735');g.addColorStop(.52,t<.12?'#ff952c':'#a28b776b');g.addColorStop(1,'#c8ac8400')
 ctx.globalAlpha=Math.max(0,1-t/1.45)*.61;ctx.fillStyle=g;ctx.fillRect(x-d,y-d,2*d,2*d)
 }
 ctx.restore()
}
