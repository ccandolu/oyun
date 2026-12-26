'use strict'
const maps=[
 ['1453','İstanbul’un Fethi','Osmanlı','Bizans','Topçuyla gedik aç. Şehirdeki altın hedefi 8 saniye tut.','Surları ve şehir merkezini süre bitene kadar koru.'],
 ['1071','Malazgirt','Selçuklu','Bizans','Süvariyle kanatları dolaş. Rakibin savaş gücünü %15’e indir.','Piyade hattını koru. Rakibin savaş gücünü %15’e indir.'],
 ['1514','Çaldıran','Osmanlı','Safevî','Topçu hattını süvarilerden koru. Rakibi %15’e indir.','Süvarilerinle topçuları etkisizleştir. Rakibi %15’e indir.'],
 ['ÖZEL','Serbest savaş','Kızıl','Mor','Ordunu kur ve rakibin gücünü %15’e indir.','Ordunu kur ve rakibin gücünü %15’e indir.']]
const kinds=['Piyade','Okçu','Süvari','Topçu'],glyph=['⚔','➶','♞','✹'],reach=[62,202,65,415],pace=[36,33,64,19],cost=[1200,870,980,520]
let W,H,pixel,scale,CX,CY,tilt,S,view=3,zoom=1,pan=[600,350],paused=true,menuOpen=true,speed=1,selected=[],mode='move',fx=[],audioCtx,sound=true,count=0,prev=0,last3=0,chosen=0,side=0,level=1,custom=[2,2,2,1],result=null,auto=false,noteTimer,slot=null
const cvs=$('game'),ctx=cvs.getContext('2d'),mini=$('mini').getContext('2d'),alive=()=>S.units.filter(u=>u.n>0),friends=()=>alive().filter(u=>u.team===S.side),sum=t=>S.units.reduce((a,u)=>a+(u.team===t?Math.ceil(u.n):0),0),fmt=n=>n.toLocaleString('tr-TR'),near=(u,list)=>list.reduce((a,b)=>!a||dist(b,u)<dist(a,u)?b:a,null),code=x=>document.querySelectorAll(x),point=(x,y)=>({x,y}),fort=point(980,350)
function notify(msg){$('note').textContent=msg;$('note').style.opacity=1;clearTimeout(noteTimer);noteTimer=setTimeout(()=>$('note').style.opacity=0,2300)}
function tone(hz,len=.1,vol=.045,boom=false){
 if(!sound||!audioCtx)return
 let a=audioCtx,t=a.currentTime,g=a.createGain(),o
 if(boom){let buf=a.createBuffer(1,Math.floor(a.sampleRate*len),a.sampleRate),d=buf.getChannelData(0);let p=0;for(let i=0;i<d.length;i++){p=p*.89+(Math.random()-.5)*.33;d[i]=p}o=a.createBufferSource();o.buffer=buf}
 else{o=a.createOscillator();o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.65,t+len)}
 o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.start();o.stop(t+len)
}
document.addEventListener('pointerdown',()=>{try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume()}catch{}},{passive:true})
function start(id,team){
 free3();yaw=-.43;result=null;selected=[];mode='move';fx=[];speed=1;zoom=1;pan=[600,350];auto=false
 S={id,side:team,level,time:0,units:[],walls:[],cap:0,cd:0}
 if(!id)for(let i=0;i<8;i++)S.walls.push({x:596,y:105+i*70,hp:200,id:'w'+i})
 const formations=[[[1,0,2,0,1,2,3,3],[1,0,1,0,0,1]],[[2,1,2,0,1,2,2],[0,1,0,2,0,1,0,2]],[[2,0,1,0,2,3,3],[2,2,1,2,0,1,2,0]],[[0,1,2,0,1,2,3],[2,0,1,0,2,0,3]]][id]||rosters[id].map(r=>r.slice())
 if(id===1)formations[0].push(2);if(id===2)formations[0].splice(1,0,0);
 if(id===3&&custom.some(Boolean))formations[team]=custom.flatMap((n,i)=>Array(n).fill(i))
 if(id===3)formations[1-team]=foe.flatMap((n,i)=>Array(n).fill(i))
 for(let t=0;t<2;t++){
 let arr=formations[t].slice().sort((a,b)=>(a===3)-(b===3)),line=arr.filter(k=>k!==3).length,rows=Math.ceil(line/2)
 arr.forEach((type,i)=>{
 let col=i<rows?0:1,gun=type===3,idx=gun?i-line:i-col*rows,n=gun?arr.length-line:col?line-rows:rows
 let x=gun?160:col?275:407,y=350+(idx-(n-1)/2)*Math.min(150,405/Math.max(1,n-1))
 if(t)x=1200-x
 if(!id&&t){x=col?862:705;y=350+(idx-1)*(col?101:140)}
 let hp=Math.round(cost[type]*(id===0&&t===0?1.18:1))
 S.units.push({id:S.units.length,team:t,type,x,y,angle:t?Math.PI:0,form:0,n:hp,max:hp,order:'guard',path:[],target:null,cool:0,energy:100,home:{x,y},morale:100})
 })}
 S.initial=[sum(0),sum(1)]
 prepare();makeMap();selected=[friends().find(u=>u.type===0)?.id??friends()[0]?.id];dirty=true
}
function resize(){W=innerWidth;H=innerHeight;pixel=Math.min(devicePixelRatio||1,1.65,2100/W);cvs.width=W*pixel;cvs.height=H*pixel;ctx.setTransform(pixel,0,0,pixel,0,0);gl?.setSize(W*pixel,H*pixel,false);dirty=true;camera()}
let yaw=-.43,focal,cs,sn,depth
function camera(){
 tilt=view===3?.76-.21*cl((zoom-1)/2,0,1):1
 scale=Math.min(W/1210,H/(770*tilt))*zoom
 if(W/H<.95)scale*=1.27
 CX=pan[0];CY=pan[1];focal=H/(2*Math.tan(33*Math.PI/360))
 cs=view===3?Math.cos(yaw):1;sn=view===3?Math.sin(yaw):0;depth=Math.sqrt(1-tilt*tilt)
}
function screen(x,y,h=0){
 if(view===3&&S?.areas)h+=heightAt(x,y);let dx=x-CX,dy=y-CY,z=sn*dx+cs*dy,l=scale/(1-(depth*z+tilt*h)*scale/focal)
 return point(W/2+(cs*dx-sn*dy)*l,H/2+(tilt*z-h*depth)*l)
}
function groundPt(x,y){
 let h=0,p
 for(let i=0;i<(view===3?4:1);i++){
 let z=((y-H/2)*(1/scale-tilt*h/focal)+h*depth)/(tilt+depth*(y-H/2)/focal),r=(x-W/2)*(1/scale-(depth*z+tilt*h)/focal)
 p=point(CX+r*cs+z*sn,CY-r*sn+z*cs);h=heightAt(p.x,p.y)
 }
 return p
}
function position(p){let x=cl(p.x,57,1140),v=!S.id?coast(x)+19:90;return point(x,cl(p.y,v,700-v))}
function slots(u,fn){
 const gun=u.type===3,horse=u.type===2,n=gun?3:horse?30:56,cols=gun?1:horse?5:7,gap=gun?24:horse?12:8,angle=u.angle,ca=Math.cos(angle),sa=Math.sin(angle)
 let rows=n/cols,opponent=u.duelUntil>S.time?S.units[u.rival]:null
 for(let i=0;i<Math.ceil(n*u.n/u.max);i++){
 let x=(i%cols-(cols-1)/2)*gap,y=(Math.floor(i/cols)-(rows-1)/2)*gap
 if(!gun){if(u.form===1){x-=Math.abs(y)*.85-14;y*=1.12}else if(u.form===2){x*=.78;y*=.79}
 x+=.75*Math.sin(i*91+u.id);y+=.85*Math.cos(i*97+u.id)}
 let px=u.x+x*ca-y*sa,py=u.y+x*sa+y*ca
 if(opponent&&x>4&&!gun){let l=Math.sin(S.time*13+i*5);px+=(opponent.x-u.x)*(.055+.035*l);py+=(opponent.y-u.y)*(.055+.035*l)}
 fn(px,py,i)
 }}
function face(u,target,dt){
 let a=Math.atan2(target.y-u.y,target.x-u.x)-u.angle;u.angle+=cl(Math.atan2(Math.sin(a),Math.cos(a)),-4*dt,4*dt)
}
function wallAt(y){return S.walls[cl(Math.floor((y-70)/70),0,7)]}
function blocked(a,b){if(S.id||(a.x-596)*(b.x-596)>=0)return null;let w=wallAt(a.y+(b.y-a.y)*(596-a.x)/(b.x-a.x));return w?.hp>0?w:null}
const isWall=a=>a&&a.hp!==undefined,live=a=>a&&(isWall(a)?a.hp>0:a.n>0),resolve=id=>typeof id==='string'?S.walls.find(w=>w.id===id):S.units[id]
function order(u,kind,path=[],target=null,instant=false){
 if(!instant&&u.energy<32&&!paused&&!auto&&u.team===S.side&&!u.flee){u.waitOrder={k:kind,path,id:target,t:S.time+.46};return}
 u.waitOrder=null;u.ambush=false;u.feint=0;u.order=kind;u.target=target;u.path=path;u.strike=0}
function march(u,p,dt){
 if(!p)return
 let target=position(p)
 if(!S.id&&(u.x-596)*(target.x-596)<0){
 let direct=blocked(u,target),gap=near(u,S.walls.filter(w=>w.hp<=0))
 if(direct&&!gap)target={x:u.x<596?547:645,y:direct.y}
 else if(direct||Math.abs(u.x-596)>18&&gap&&Math.abs(u.y-gap.y)>23){
 let g=direct?gap:wallAt(u.y+(target.y-u.y)*(596-u.x)/(target.x-u.x))
 target={x:596+(u.x<596?1:-1)*(Math.abs(u.y-g.y)>21?-25:28),y:g.y}
 }}
 let r=dist(u,target);if(r<2)return
 face(u,target,dt);u.run=Math.min(120,(u.run||0)+dt*pace[u.type]);let step=Math.min(r,dt*pace[u.type]*mobility(u)*(u.form===2?.69:1)*(u.morale<35?.85:1)*(u.energy<18?.64:1)*(u.boost>S.time?1.55:1))
 stride(u,target.x-u.x,target.y-u.y,step/dt,dt)
}
function hit(u,v,dt){
 face(u,v,dt);if(u.cool>0)return;u.swing=S.time+.28
 let gun=u.type===3;u.cool=[.83,1.34,.91,3.65][u.type]*(.92+Math.random()*.16)
 let dmg=impact(u,v)*[88,89,103,157][u.type]*(.42+.58*u.n/u.max)*(!S.duel&&u.team!==S.side?[.76,1,1.21][S.level]:1)*(u.boost>S.time?1.55:1)
 if(u.loaded){fire(u,v,dmg);return}
 if(isWall(v)){crumble(v,v,8)}
 else{
 let flank=Math.cos(Math.atan2(u.y-v.y,u.x-v.x)-v.angle)
 if(flank<.15)dmg*=1.36
 if(u.type===2)dmg*=shockCharge(u,v);if(!u.n)return
 if(v.order==='hold')dmg*=.70
 if(v.form===2)dmg*=gun?1.35:.75
 if(u.form===2)dmg*=.87
 if(v.form===1)dmg*=1.1
 if(v.type===3&&dist(u,v)<90)dmg*=1.25
 if(flank<.15&&u.team===S.side)fx.push({a:point(u.x,u.y),b:point(v.x,v.y),word:'Kanat',age:0})
 if(u.type===2&&v.type===1)dmg*=1.44
 if(u.type===0&&v.type===2)dmg*=1.25
 if(u.type===3&&dist(u,v)<110)dmg*=.35
 harm(v,dmg*(1-v.armour*.085),u)
 }
 fx.push({a:point(u.x,u.y),b:point(v.x,v.y),gun:gun&&u.loaded,age:0})
 if(gun&&u.loaded){tone(108,.45,.18);tone(0,.95,.43,true)}else if(Math.random()<.34)tone(0,.19,.073,true)
}
function tick(dt){
 S.time+=dt;advance(dt);if(result!==null)return;S.cd=Math.max(0,S.cd-dt/.42)
 let troops=alive(),breach=S.walls.some(w=>!w.hp)
 for(let u of troops){
 if(!u.n)continue
 if(retreat(u,dt))continue; if(!u.walk)u.run=0;u.walk=false;u.cool-=dt
 let cpu=(!S.duel&&u.team!==S.side)||auto,enemies=troops.filter(v=>v.team!==u.team&&v.n>0),enemy=near(u,enemies)
 if(!enemy)continue
 let gun=u.type===3,range=rangeFor(u),target=resolve(u.target)
 if(!live(target))target=null
 if(cpu){
 if(gun&&S.id&&u.ammo&&dist(u,enemy)>130)enemy=near(u,enemies.filter(q=>q.type===0||q.type===1))||enemy
 if(u.type===2&&S.id&&dist(u,enemy)>120){
 let prey=near(u,enemies.filter(v=>v.type===3||v.type===1));if(prey&&dist(u,prey)<dist(u,enemy)+210)enemy=prey
 u.form=1
 }
 if(S.id===1&&u.team===0&&u.type===2&&S.time>6&&S.time<9&&dist(u,enemy)<200){march(u,u.home,dt);continue}
 if(!S.id&&u.team===1&&breach&&u.type===0&&dist(u,enemy)>165){let gap=near(u,S.walls.filter(w=>!w.hp));march(u,point(654,gap.y),dt);continue}

 if(!S.id&&u.team===0&&breach&&!gun&&dist(u,enemy)>180){march(u,fort,dt);continue}
 if(!S.id&&u.team===0&&!breach){target=gun?S.walls[3]:near(u,S.walls);if(!gun&&u.x<480)target=null}
 else if(!S.id&&u.team===1&&!breach){target=dist(u,enemy)<=range?enemy:null}
 else target=enemy
 if(u.type===2&&S.id===1&&S.time<6&&!u.team){march(u,point(575,u.y<350?105:595),dt);continue}
 }else if(u.order==='attack'&&!target)target=enemy
 if(!cpu&&u.ambush&&dist(u,enemy)>95)continue; if(!cpu&&!S.id&&!u.team&&!breach&&u.order==='attack'&&!isWall(target)&&target&&target.x>596)target=near(u,S.walls)
 if(!target&&dist(u,enemy)<=range)target=enemy
 if(!cpu&&u.order==='attack'&&target&&!isWall(target)&&dist(u,enemy)<=range&&dist(u,target)>range)target=enemy
 if(target&&!isWall(target)){
 let w=blocked(u,target)
 if(w&&(u.type===0||u.type===2||u.team===0&&gun)){
 if(u.team===0&&!breach)target=w
 else if(u.team===1&&!breach)target=null
 else if(dist(u,target)<range){march(u,target,dt);continue}
 }}
 if(target&&dist(u,target)<=range+(isWall(target)?6:0)&&(!u.path.length||cpu||u.type>0&&u.order!=='move'))hit(u,target,dt)
 else if(cpu){
 if(target)march(u,target,dt)
 else if(!u.team)march(u,point(514,u.home.y),dt)
 else if(!S.id&&dist(u,u.home)>10)march(u,u.home,dt)
 }else if(u.path.length){let p=u.path[0];march(u,p,dt);if(dist(u,p)<5)u.path.shift()}
 else if(target&&u.order==='attack')march(u,target,dt)
 if(!u.walk)u.energy=Math.min(100,u.energy+dt*2.3)
 }
 for(let i=0;i<troops.length;i++)for(let j=0;j<i;j++){
 let u=troops[i],v=troops[j],r=dist(u,v)||.01
 if(r>=(u.team===v.team?56:47))continue
 let f=Math.min(1.15,(56-r)*dt*2.5)/r
 for(let [a,b] of [[u,v],[v,u]]){let p=position(point(a.x+(a.x-b.x)*f,a.y+(a.y-b.y)*f));if(!blocked(a,p))Object.assign(a,p)}
 }
 fx=fx.filter(f=>(f.age+=dt)<(f.gun?1.45:f.word?.82:.46))
 selected=selected.filter(id=>S.units[id]?.n>0)
 physics(dt);postCombat();if(!S.id){
 if(troops.some(u=>!u.team&&dist(u,fort)<86))S.cap+=dt/.42;else S.cap=Math.max(0,S.cap-dt*.35)
 if(S.cap>=8)return finish(0)
 if(S.time>=100)return finish(1)
 }
 for(let t=0;t<2;t++)if(sum(t)<=S.initial[t]*(S.id ? .15 : 0))return finish(1-t)
}
let multi=false,drag=null,touches=new Map(),pinch=0
function toggleView(v){
 view=v;document.body.classList.toggle('three',view===3)
 if(v===3){try{if(!scene)init3()}catch(e){console.warn(e);view=2;document.body.classList.remove('three');notify('Bu cihazda 3D açılamadı. 2D görünüm etkin.')}}
 $('world').hidden=view===2;$('view').textContent=view===2?'3D':'2D';dirty=true;camera()
}
function route(pts){
 if(pts.length<2)return
 let a=pts.at(-2),b=pts.at(-1),angle=Math.atan2(b.y-a.y,b.x-a.x)
 ctx.save();ctx.strokeStyle='#ffdd62';ctx.lineWidth=3;ctx.setLineDash([8,5]);ctx.lineDashOffset=-S.time*16;ctx.beginPath();pts.forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke()
 ctx.translate(b.x,b.y);ctx.rotate(angle);ctx.fillStyle='#ffdd62';ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-11,-7);ctx.lineTo(-11,7);ctx.fill();ctx.restore()
}
function paint(now){
 camera()
 if(!menuOpen){
 let field=$('meteo'),wind=windNow(),value=seasons[sky()]+'  '+(wind>0?'↓':'↑')+Math.round(Math.abs(wind))+(S.wet>.14?'   •   Çamur %'+Math.round(S.wet*100):'')
 if(field.textContent!==value)field.textContent=value
 }
 ctx.clearRect(0,0,W,H)
 if(view===2){
 ctx.save();ctx.translate(W/2-CX*scale,H/2-CY*scale);ctx.scale(scale,scale)
 ctx.fillStyle=S.id?'#a3955b':'#094755';ctx.fillRect(-4000,-4000,8000,8000)
 ctx.drawImage(flat,-200,-150,1600,1000);drawWalls(ctx)
 for(let u of alive()){
 ctx.shadowColor="#361d15a0";ctx.shadowOffsetX=1.3;ctx.shadowOffsetY=1.7;ctx.fillStyle=colors[u.team];ctx.strokeStyle='#451d17';ctx.lineWidth=.6
 soldiers(u,(x,y)=>{
 if(u.type===3){ctx.save();ctx.translate(x,y);ctx.rotate(u.angle);x=0;y=0;ctx.fillStyle='#30261b';ctx.fillRect(x-10,y-4,24,8);ctx.fillStyle='#c49343';ctx.fillRect(x-10,y-2,22,2);ctx.fillStyle=ink;ctx.beginPath();ctx.arc(x-5,y+4,5,0,7);ctx.fill();ctx.restore()}
 else{ctx.beginPath();ctx.ellipse(x,y,u.type===2?6:3.35,u.type===2?3.5:3,u.angle,0,7);ctx.fill();ctx.stroke();ctx.fillStyle="#fce7a4";ctx.fillRect(x-1.1,y-1.6,1.7,1.7);ctx.fillStyle=colors[u.team]}})
 }
 ctx.restore()
 }else if(dirty||now-last3>26&&!paused&&!menuOpen){render3();last3=now;dirty=false}
 atmosphere();let clean=document.body.classList.contains("cinema");if(!clean){
 if(!S.id){
 let p=screen(980,350);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(.7854);ctx.fillStyle='#fac94d';ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.fillRect(-11,-11,22,22);ctx.strokeRect(-11,-11,22,22);ctx.restore()
 for(let w of S.walls){let q=screen(596,w.y);if(w.hp>0&&w.hp<(w.reinforced?300:200)){ctx.fillStyle=ink;ctx.fillRect(q.x-14,q.y-4,28,6);ctx.fillStyle=gold;ctx.fillRect(q.x-13,q.y-3,26*Math.min(1,w.hp/(w.reinforced?300:200)),4)}if(!w.hp){ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.beginPath();ctx.arc(q.x,q.y,19*scale,0,7);ctx.stroke()}}
 }
 for(let id of selected){let u=S.units[id];if(!live(u))continue
 ctx.strokeStyle='#ffe690';ctx.lineWidth=2
 function ring(r,fill){ctx.beginPath();for(let i=0;i<=60;i++){let a=i*Math.PI/30,p=screen(u.x+r*Math.cos(a),u.y+r*Math.sin(a));ctx.lineTo(p.x,p.y)}ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.stroke()}
 ring(42,'#fff1a319')
 if(selected.length===1){ctx.strokeStyle='#fff0a194';ctx.lineWidth=1;ctx.setLineDash([6,5]);ring(rangeFor(u),'#fff4aa0b');ctx.setLineDash([])}
 let p=screen(u.x,u.y)
 let v=resolve(u.target),pts=drag?.unit?[...drag.path]:live(v)?[v]:u.path;route([p,...pts.map(q=>screen(q.x,q.y))])
 }
 }
 for(let f of fx){
 let a=screen(f.a.x,f.a.y),b=screen(f.b.x,f.b.y),t=Math.min(1,f.age/(f.gun?.32:.19)),x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t-4*t*(1-t)*(f.gun?27:9)
 if(f.burst){drawBlast(f,a);continue}if(f.word&&clean)continue;if(f.word){ctx.save();ctx.font='bold 14px Arial';ctx.fillStyle=cream;ctx.shadowColor='black';ctx.shadowBlur=5;ctx.textAlign='center';ctx.fillText(f.word,b.x,b.y-52-f.age*46);ctx.restore();continue}
 if(f.gun){
 for(let j=0;j<2;j++){
 let age=f.age-j*.29;if(age<0)continue
 let p=j?b:a,rr=cl(scale,1,3)*(9+age*27)
 let g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,rr)
 g.addColorStop(0,age<.19?'#ffffca':'#d3c7af88');g.addColorStop(.4,age<.19?'#ff8d29c0':'#99846c42');g.addColorStop(1,'#b7905d00')
 ctx.fillStyle=g;ctx.fillRect(p.x-rr,p.y-rr,2*rr,2*rr)
 }}
 ctx.fillStyle=f.gun?'#442b12':'#fff1bd';ctx.beginPath();ctx.arc(x,y,f.gun?4:2,0,7);ctx.fill()
 if(f.gun){
 let age=f.age-.31
 if(age>0)for(let j=0;j<22;j++){
 let d=age*scale*(8+j%6*6),r=scale*(2+age*8)*(1+j%3*.35),xx=b.x+d*Math.cos(j*7.4),yy=b.y+Math.sin(j*7.4)*d*.54-age*scale*(14+j%7)
 let smoke=ctx.createRadialGradient(xx,yy,0,xx,yy,Math.max(.01,r))
 smoke.addColorStop(0,'rgba(105,84,63,'+.6*(1-age/1.2)+')');smoke.addColorStop(1,'#dfcaa000')
 ctx.fillStyle=smoke;ctx.fillRect(xx-r,yy-r,2*r,2*r)
 if(age<.76){ctx.fillStyle=j%3?'#693d26':'#ffb83d';ctx.fillRect(xx,yy-80*scale*age*(.76-age),scale*1.8,1.4*scale)}
 }
 for(let k=0;k<9;k++){ctx.fillStyle='rgba(242,228,195,'+(.34*(1-f.age/1.3))+')';ctx.beginPath();ctx.arc(a.x+Math.cos(k)*f.age*17,a.y+Math.sin(k)*12*f.age-18*f.age,6+f.age*15,0,7);ctx.fill()}}
 if(t===1){ctx.strokeStyle=f.gun?'#ffc264':'#fff6d5';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,4+f.age*13,0,7);ctx.stroke()}
 }
 if(clean)return
 if(drag?.box&&drag.moved){ctx.fillStyle="#efc97636";ctx.strokeStyle=gold;ctx.lineWidth=1;let {x,y}=drag.start,w=drag.prev.x-x,h=drag.prev.y-y;ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h)}
 for(let u of alive()){
 let p=badgePos(u),r=cl(scale*9,10,14)
 ctx.save();ctx.translate(p.x,p.y);ctx.shadowColor="#361d15a0";ctx.shadowOffsetX=1.3;ctx.shadowOffsetY=1.7;ctx.shadowColor='#000b';ctx.shadowBlur=5;ctx.fillStyle=colors[u.team];ctx.strokeStyle=selected.includes(u.id)?'#ffe55c':cream;ctx.lineWidth=selected.includes(u.id)?3:1.4
 ctx.beginPath();ctx.moveTo(-r,-r);ctx.lineTo(r,-r);ctx.lineTo(r,.63*r);ctx.lineTo(0,r);ctx.lineTo(-r,.63*r);ctx.closePath();ctx.fill();ctx.stroke()
 ctx.shadowBlur=0;ctx.fillStyle=cream;ctx.font='bold '+(r*1.29)+'px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(glyph[u.type],0,-1)
 if(u.cmd){ctx.fillStyle=gold;ctx.font="bold 25px Georgia";ctx.fillText("★",0,-r-21)}ctx.fillStyle=ink;ctx.fillRect(-r-1,-r-8,2*r+2,5);ctx.fillStyle=u.n/u.max>.4?'#99e66a':'#ff9654';ctx.fillRect(-r,-r-7,2*r*u.n/u.max,3)
 ctx.restore()
 }
 if(menuOpen)return
 mini.drawImage(flat,400,300,2400,1400,0,0,300,176)
 for(let u of alive()){mini.fillStyle=colors[u.team];mini.beginPath();mini.arc(u.x/4,u.y/4,6,0,7);mini.fill()}
 mini.strokeStyle='white';mini.lineWidth=2;mini.beginPath();for(let [x,y] of [[0,0],[W,0],[W,H],[0,H]]){let p=groundPt(x,y);mini.lineTo(p.x/4,p.y/4)}mini.closePath();mini.stroke()
 let m=maps[S.id],mine=selected.map(i=>S.units[i]).filter(live),u=mine[0]
 const update=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
 let scores=[sum(0),sum(1)]
 if($('total').dataset.k!==S.id+':'+scores.join()){
 $('total').dataset.k=S.id+':'+scores.join();$('total').innerHTML=[0,1].map(t=>'<span><i style="background:'+colors[t]+'"></i><small>'+m[t+2]+' </small>'+fmt(scores[t])+'</span>').join(' ⚔ ')}
 update('goal',(S.duel?m[S.side+2]+' • ':'')+(paused?'Duraklatıldı • ':'')+m[1]+' · '+(S.id?Math.floor(S.time/.42)+' sn':Math.ceil((100-S.time)/.42)+' sn  ◈ '+Math.floor(S.cap)+'/8'))
 update('info',auto?'Otomatik savaş':!u?'Birliğini seç':mine.length>1?mine.length+' birlik • '+fmt(mine.reduce((a,v)=>a+Math.ceil(v.n),0))+' asker':kinds[u.type]+' • '+fmt(Math.ceil(u.n))+'  ·  Moral %'+Math.ceil(u.morale)+(u.ammo>=0?'  ·  Cephane '+u.ammo:'  ·  Güç %'+Math.ceil(u.energy))+(u.flee?' · Ricat':high(u)?' · Tepe':''))
 update('form',['Hat','Kama','Sık'][u?.form||0]);update('pause',S.duel&&paused?'Hazır':paused?'▶︎':'Ⅱ');update('speed',speed+'×');update('special',S.cd>0?Math.ceil(S.cd)+' sn':S.id===0&&S.side?'Onar':S.id===0?'Top ateşi':S.id===1?'Atıl':'Takviye')
 $('special').disabled=S.cd>0||auto
 let list=friends(),key=S.id+":"+list.map(q=>q.id+"-"+q.type+'-'+Math.ceil(q.n/q.max*10)+'-'+selected.includes(q.id)).join()
 if($('groups').dataset.ids!==key){
 $('groups').dataset.ids=key;$('groups').innerHTML=list.map((q,i)=>'<button class="'+(selected.includes(q.id)?'active':'')+'" data-id="'+q.id+'" title="'+kinds[q.type]+'">'+glyph[q.type]+'<b style="width:'+Math.ceil(q.n/q.max*100)+'%"></b></button>').join('')
 code('[data-id]').forEach(b=>b.onclick=()=>{let id=+b.dataset.id,q=S.units[id];if(auto)return;if(selected.length===1&&selected[0]===id){pan=[q.x,q.y];zoom=Math.max(zoom,2.4);dirty=true}selected=[id];mode=q.order==='guard'?'move':q.order})
 }
 for(let a of ['move','hold','attack'])$(a).classList.toggle('active',mode===a)
}
function badgePos(u){let p=screen(u.x,u.y,view===3?24:0);p.y-=cl(scale*30,22,76);return p}
function loop(now){
 let dt=Math.min(.12,(now-prev)/1000);prev=now
 if(recorder)dirty=true;if(replaying)playback(dt);else if(!menuOpen&&!paused&&result===null){let f=dt*speed*.42;while(f>0&&!paused&&result===null){tick(Math.min(f,.05));f-=.05}}
 if(!menuOpen)trackUnit();; if(!menuOpen||dirty&&running&&S){paint(now);capture();dirty=false}
 requestAnimationFrame(loop)
}
function pick(p){
 let choices=alive().map(u=>[Math.min(dist(p,screen(u.x,u.y)),dist(p,badgePos(u))),u]).sort((a,b)=>a[0]-b[0])
 return choices[0]?.[0]<cl(scale*35,21,55)?choices[0][1]:null
}
function command(p,points){
 if(auto||replaying||S.duel&&!paused)return
 let v=pick(p),q=position(groundPt(p.x,p.y))
 if(v&&v.team===S.side&&!points){selected=multi?selected.includes(v.id)?selected.filter(i=>i!==v.id):selected.concat(v.id):[v.id];mode='move';tone(620);return}
 if(deploy&&selected.length)return place(q);if(!selected.length)return notify('Önce birliğini seç.')
 let w=!S.id&&Math.abs(q.x-596)<31?wallAt(q.y):null
 if(w?.hp&&S.side===0)v=w
 let enemy=v&&v.team!==S.side
 selected.forEach((id,j)=>{
 let u=S.units[id],offset=(j%4-(Math.min(selected.length,4)-1)/2)
 if(enemy)order(u,'attack',[],v.id)
 else order(u,'move',(points||[q]).map(b=>position(point(b.x+(u.team?1:-1)*Math.floor(j/4)*64,b.y+offset*60))))
 })
 mode=enemy?'attack':'move';tone(415)
}
function zoomAt(z,x=W/2,y=H/2){
 let a=groundPt(x,y);zoom=cl(z,.92,10);camera();let b=groundPt(x,y);pan=[cl(CX+a.x-b.x,0,1200),cl(CY+a.y-b.y,0,700)];dirty=true;camera()
}
cvs.oncontextmenu=e=>e.preventDefault()
cvs.onpointerdown=e=>{
 if(menuOpen||replaying||S.duel&&!paused)return
 cvs.setPointerCapture(e.pointerId);let p=point(e.clientX,e.clientY);touches.set(e.pointerId,p)
 if(touches.size>1){pinch=dist(...touches.values());drag=null;return}
 multi=e.shiftKey;let u=pick(p);drag={box:e.shiftKey&&!u,rotate:e.button===2&&view===3,start:p,prev:p,unit:u&&u.team===S.side&&!auto?u:null,path:[],moved:false}
}
cvs.onpointermove=e=>{
 if(!touches.has(e.pointerId))return
 let p=point(e.clientX,e.clientY);touches.set(e.pointerId,p)
 if(touches.size===2){let a=dist(...touches.values());if(pinch)zoomAt(zoom*a/pinch);pinch=a;return}
 if(!drag||!drag.moved&&dist(drag.start,p)<7)return
 drag.moved=true
 if(drag.rotate){yaw-=(p.x-drag.prev.x)*.006;dirty=true;camera()}
 else if(drag.box){}
 else if(drag.unit){if(!selected.includes(drag.unit.id))selected=[drag.unit.id];let a=position(groundPt(p.x,p.y));if(!drag.path.length||dist(a,drag.path.at(-1))>20)drag.path.push(a)}
 else{let a=groundPt(drag.prev.x,drag.prev.y),b=groundPt(p.x,p.y);pan=[cl(CX+a.x-b.x,35,1165),cl(CY+a.y-b.y,45,655)];dirty=true;camera()}
 drag.prev=p
}
cvs.onpointerup=e=>{touches.delete(e.pointerId);if(drag?.box&&drag.moved&&!auto){let {start:a,prev:b}=drag
 selected=friends().filter(u=>{let p=screen(u.x,u.y);return (p.x-a.x)*(p.x-b.x)<=0&&(p.y-a.y)*(p.y-b.y)<=0}).map(u=>u.id)
 }else if(drag&&!drag.rotate&&(!drag.moved||drag.unit))command(point(e.clientX,e.clientY),drag.moved?drag.path:null);drag=null}
cvs.onpointercancel=()=>{drag=null;touches.clear()}
cvs.onwheel=e=>{e.preventDefault();zoomAt(zoom*Math.exp(-e.deltaY*.001),e.clientX,e.clientY)}
$('mini').onpointerdown=e=>{let r=$('mini').getBoundingClientRect();pan=[(e.clientX-r.left)/r.width*1200,(e.clientY-r.top)/r.height*700];dirty=true}
$('reset').onclick=()=>{pan=[600,350];zoom=1;yaw=-.43;dirty=true}
$('plus').onclick=()=>zoomAt(zoom*1.22);$('minus').onclick=()=>zoomAt(zoom/1.22)
$('pause').onclick=()=>paused=!paused
$('view').onclick=()=>toggleView(5-view)
$('speed').onclick=()=>speed=speed===1?2:speed===2?4:1
$('all').onclick=()=>{selected=friends().map(u=>u.id);notify('Tüm birlikler seçildi.')}
for(let m of ['move','hold','attack'])$(m).onclick=()=>{
 if(auto)return
 mode=m;if(!selected.length)selected=friends().map(u=>u.id)
 selected.forEach(i=>order(S.units[i],m))
 notify({attack:'En yakın hedefe hücum',move:'Haritada hedefe dokun.',hold:'Mevzi korunuyor. Alınan hasar %30 azalır.'}[m])}
$('special').onclick=()=>{
 if(S.cd>0)return
 let team=friends()
 if(S.id===0&&S.side){let w=S.walls.filter(w=>w.hp>0&&w.hp<(w.reinforced?300:200)).sort((a,b)=>a.hp-b.hp)[0];if(!w)return notify('Onarılabilecek hasarlı sur yok.');w.hp=Math.min(w.reinforced?300:200,w.hp+105);notify('Hasarlı sur onarıldı.')}
 else if(!S.id){let guns=team.filter(u=>u.type===3);if(!guns.length)return notify('Topçu kalmadı.')
 let w=S.walls.filter(w=>w.hp>0).sort((a,b)=>a.hp-b.hp||Math.abs(a.y-350)-Math.abs(b.y-350))[0]
 if(S.walls.some(v=>v.hp===0))w=near(guns[0],alive().filter(u=>u.team!==S.side))
 guns.forEach(u=>{order(u,'attack',[],w?.id);u.cool=0;u.boost=S.time+3.36});selected=guns.map(u=>u.id);notify('Topçular hedefe yöneldi.')}
 else if(S.id===1){for(let u of team){u.energy=100;u.boost=S.time+3.36}notify('8 saniye hız ve saldırı desteği')}
 else{for(let u of team){u.n=Math.min(u.max,u.n+u.max*.16);u.morale=Math.min(100,u.morale+20)}notify('Birliklere takviye ulaştı.')}
 S.cd=25;tone(170,.28)
}
let running=false
const panel=$('panel')
try{slot=JSON.parse(localStorage.getItem('meydanV4'))}catch{}
function popup(html){document.body.classList.remove('cinema');$('overlay').classList.toggle('title',html.includes('data-map'))
 menuOpen=true;$('hud').hidden=true;$('overlay').hidden=false;panel.innerHTML=html;panel.scrollTop=0;dirty=true;touches.clear();drag=null
}
function resume(){camera();menuOpen=false;$('hud').hidden=false;$('overlay').hidden=true;dirty=true}
function choices(items,sel){return items.map((v,i)=>'<option value="'+i+'" '+(i===sel?'selected':'')+'>'+v+'</option>').join('')}
$('spinL').onclick=()=>{yaw-=Math.PI/8;dirty=true}
$('spinR').onclick=()=>{yaw+=Math.PI/8;dirty=true}
$('form').onclick=()=>{
 const arr=friends().filter(v=>selected.includes(v.id)&&v.type!==3)
 if(!arr.length||auto)return notify('Önce piyade, okçu veya süvari seç.')
 let next=(arr[0].form+1)%3
 arr.forEach(u=>u.form=next);dirty=true;notify(['Hat düzeni','Kama • Süvari hücumu güçlenir','Sık düzen • Yavaş ve dayanıklı'][next])
}
function help(back){
 popup('<div class="kicker">MEYDAN • REHBER</div><h2>Komuta rehberi</h2><p><b>Seç ve ilerle.</b> Shift ile boş zeminde seçim kutusu çiz. Kendi sancağına, ardından hedefe dokun. Birliğin üzerinden sürükleyerek rota çiz. Düşmana dokunmak o birliğe saldırı emri verir.</p><p><b>Tümü → Hücum</b> ordunu en yakın hedeflere gönderir. Savun ile mevzini koru. Seçili birliğin soluk çemberi menzilidir.</p><p><b>Kuşatma.</b> Topları seçip bir sura dokun veya Top ateşi kullan. Gedik açılınca askerlerini altın hedefe götür. Savunurken hasarlı suru yıkılmadan onar.</p><p><b>Düzen.</b> Hat düğmesiyle kama veya sık düzene geç. Yandan saldırılar daha etkilidir.</p><p><b>Kamera.</b> Sağ tuşla sürükleyerek veya Q ve E ile 3D kamerayı döndür. Boş araziyi sürükle, iki parmakla veya tekerlekle yakınlaş. Mini harita ile konum değiştir. ◎ başlangıç kadrajını getirir.</p><p>Yağış toprağı yumuşatır. Sık düzendeki piyadeye karşı süvariyi yandan kullan. Taktik menüsünden ormanda pusu kurabilir veya birlikleri savaş öncesi yerleştirebilirsin. ★ komutanını gösterir. H arayüzü gizler ve geri getirir. Boşluk duraklatır. V görünümü değiştirir. Birlikler ve sayılar oyun için dengelendi. Yatay ekran önerilir.</p><button class="primary" id="back">Geri</button>')
 $('back').onclick=back
}
function menu(){if(replaying)return stopReplay();if(recorder?.state==="recording")recorder.stop();
 popup('<div class="kicker">MEYDAN • '+maps[S.id][0]+'</div><h2>'+maps[S.id][1]+'</h2><p>'+maps[S.id][4+S.side]+'</p><button class="primary" id="back">Savaşa dön</button><div class="row"><button id="save">Kaydet</button><button id="help">Rehber</button><button id="sound">Ses '+(sound?'açık':'kapalı')+'</button></div><div class="row"><button id="again">Yeniden başla</button><button id="quit">Ana menü</button></div><p id="saved"></p>')
 $('back').onclick=resume;$('sound').onclick=()=>{sound=!sound;syncAudio();menu()};$('help').onclick=()=>help(menu)
 $('save').onclick=()=>{slot=JSON.parse(JSON.stringify({S,view,auto,custom,foe}));try{localStorage.setItem('meydanV4',JSON.stringify(slot));$('saved').textContent='Bu tarayıcıya kaydedildi.'}catch{$('saved').textContent='Kayıt sadece bu sekmede kullanılabilir.'}}
 $('again').onclick=again;$('quit').onclick=()=>{running=false;home()}
}
function again(){let a=auto;running=true;let priorStage=S.stage;level=S.level;start(S.id,S.first);S.stage=priorStage;auto=a;syncAudio();paused=!a;toggleView(view);resume()}
function finish(t){
 complete(t);result=t;paused=true;running=false;dirty=true;tone(t===S.side?480:128,.7)
 popup('<div class="kicker">MUHAREBE SONUCU</div><h2>'+(auto||S.duel?maps[S.id][t+2]+' kazandı':t===S.side?'Zafer':'Yenilgi')+'</h2><p>'+maps[S.id][1]+' · '+Math.floor(S.time/.42)+' saniye</p>'+[0,1].map(k=>'<p><b>'+maps[S.id][k+2]+'</b>　'+fmt(sum(k))+' asker kaldı<br>'+fmt(S.initial[k]-sum(k))+' kayıp</p>').join('')+'<button class="primary" id="again">Tekrar oyna</button><button id="quit">Ana menü</button>')
 $('again').onclick=again;$('quit').onclick=home;endTools(t)
}
$('menu').onclick=menu
onkeydown=e=>{if(replaying){if(e.key==="Escape")stopReplay();return}if(menuOpen||e.repeat&&e.code==='Space')return;if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('cinema');if(e.code==='Escape'&&document.body.classList.contains('cinema')){document.body.classList.remove('cinema');return}
 if(e.code==='Space'){e.preventDefault();$('pause').click()}if(e.key==='Escape')menu();if(e.code==='KeyQ')$('spinL').click();if(e.code==='KeyE')$('spinR').click();if(e.code==='KeyV')$('view').click()}
document.onvisibilitychange=()=>{if(document.hidden&&!menuOpen&&!S.duel)paused=true}
onresize=resize
window.onload=()=>{resize();home();requestAnimationFrame(loop)}
