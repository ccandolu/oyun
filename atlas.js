'use strict'
const rosters={
4:[[1,2,1,2,0,2,1],[0,1,0,2,0,1,0,2]],
5:[[2,0,1,2,1],[0,0,1,2,0]],
6:[[0,2,1,2,0,1,2,0],[2,1,2,0,2,1,2,0]],
7:[[0,1,0,2,2,3,3],[2,2,0,2,0,1,1,2]],
8:[[0,1,3,0,1,2,2,3],[2,0,1,2,2,1,0,3]],
9:[[0,0,0,0,3,3],[0,0,0,0,0,3,3]]}
for(const [year,title,a,b,hint] of [
 ['1176','Miryokefalon','Selçuklu','Bizans','Geçitte pusu kur.'],
 ['1299','Beyliğin Doğuşu','Osmanlı','Tekfurluk','Kurgusal sınır çatışmasında süvarini koru.'],
 ['1402','Ankara','Osmanlı','Timurlu','Atlılarla kanatları koru.'],
 ['1526','Mohaç','Osmanlı','Macaristan','Toplarını baskından koru.'],
 ['1683','II. Viyana','Osmanlı','Müttefikler','Kuşatma dışındaki meydan savaşında tepeleri tut.'],
 ['1915','Çanakkale','Osmanlı','İtilaf','Tüfekli piyadeyi siperlerde tut.']
])maps.push([year,title,a,b,hint+' Rakibi %15’e indir.', 'Karşı taarruzla rakibi %15’e indir.'])
const nations=['Osmanlı','Bizans','Selçuklu','Safevî','Timurlu','Macaristan','İtilaf','Tekfurluk'],seasons=['Değişken','Açık','Yağmur','Sis','Gün batımı'],tour=[5,6,0,2,7,8,9]
let foe=[2,2,2,1],flags=[0,1],climate=0,format=0,deploy=false,follow=-1,book=[],replaying=false,cursor=0,oldState,recorder,voice=false,brush=0
function read(k,f){try{return JSON.parse(localStorage.getItem('m3'+k))??f}catch{return f}}
function keep(k,v){try{localStorage.setItem('m3'+k,JSON.stringify(v));return true}catch{return false}}
let groundKit=read('map',[]),stage=read('stage',0)
const duplicate=o=>JSON.parse(JSON.stringify(o))
function home(){
 running=false;replaying=false;follow=-1;deploy=false;syncAudio();document.body.classList.remove('locked');$('tools').hidden=false
 if(format===1){chosen=tour[stage%tour.length];side=0}
 if(format===3)chosen=3
 let m=maps[chosen],special=chosen===3
 const sel=(id,lab,items,n)=>'<label>'+lab+'<select id="'+id+'">'+choices(items,n)+'</select></label>'
 const army=(a,id)=>'<div class="row">'+a.map((n,i)=>sel(id+i,kinds[i],[0,1,2,3],n)).join('')+'</div>'
 const layout='<div class="kicker">SAVAŞ ATLASI　/　IV</div><h1>MEYDAN</h1><div data-map class="row">'+sel('fmt','Oyun',['Tarihî savaş','Kariyer','İki oyuncu','Serbest savaş'],format)+sel('sky','Hava',seasons,climate)+'</div>'+
 (format===1?'<p>Sefer '+(stage+1)+' / 7　·　'+m[0]+'　'+m[1]+'</p>':format===3?'':'<div class="row">'+sel('mapSel','Senaryo',maps.map(a=>a[0]+'　'+a[1]),chosen)+'</div>')+
 (special?'<div class="row">'+sel('flag0','Birinci ordu',nations,flags[0])+sel('flag1','İkinci ordu',nations,flags[1])+'</div>'+army(custom,'a')+army(foe,'b')+'<button id="edit">Araziyi düzenle　↗</button>':'')+
 '<div class="row">'+(format===1||special?'':sel('side',format===2?'İlk oyuncu':'Taraf',m.slice(2,4),side))+(format===2?'':sel('level','Zorluk',['Kolay','Normal','Zor'],level))+'</div>'+
 '<p id="brief">'+(format===2?'Aynı cihazda sırayla emir verin. İki taraf hazır olunca savaş 8 saniye ilerler.':special?'İki ordunun birlik sayılarını belirle.':m[4+side])+'</p>'+
 '<div class="row"><button id="two" class="'+(view===2?'active':'')+'">2D · Harita</button><button id="three" class="'+(view===3?'active':'')+'">3D · Arazi</button></div><button class="primary" id="go">Savaşa başla　→</button><div class="links"><button id="help">Rehber</button>'+(slot?'<button id="load">Kaydı aç</button>':'')+(format===0||format===3?'<button id="watch">Simülasyon</button>':'')+'</div>'
 popup(layout)
 function change(id,fn){if($(id))$(id).onchange=e=>{fn(+e.target.value);home()}}
 change('fmt',v=>{format=v;side=0;chosen=0})
 change('mapSel',v=>{chosen=v;side=0});change('level',v=>level=v);change('side',v=>side=v);change('sky',v=>climate=v)
 for(let j=0;j<2;j++)change('flag'+j,v=>flags[j]=v)
 for(let j=0;j<4;j++)for(let id of ['a','b'])if($(id+j))$(id+j).onchange=e=>(id==='a'?custom:foe)[j]=+e.target.value
 if($('edit'))$('edit').onclick=editor
 for(let i of ['two','three'])$(i).onclick=()=>{view=i==='two'?2:3;home()}
 $('help').onclick=()=>help(home)
 if($('load'))$('load').onclick=()=>{
 free3();S=duplicate(slot.S);custom=slot.custom;foe=slot.foe;auto=slot.auto;chosen=S.id;side=S.side;level=S.level;format=S.format;climate=S.climate
 if(chosen===3){flags=S.flags;maps[3].splice(2,2,...flags.map(n=>nations[n]))}
 resetWorld();running=true;selected=[];mode='move';speed=1;result=null;fx=[];paused=!(S.duel&&S.phase===2);document.body.classList.toggle('locked',!paused);book=[];makeMap();$('reset').click();toggleView(slot.view);resume();syncAudio()
 }
 for(let id of ['go','watch'])if($(id))$(id).onclick=()=>{
 if(special){if(!custom.some(Boolean)||!foe.some(Boolean)||flags[0]===flags[1])return $('brief').textContent='İki farklı taraf ve her biri için en az bir birlik seç.';side=0;maps[3].splice(2,2,...flags.map(n=>nations[n]))}
 start(chosen,side);running=true;auto=id==='watch';toggleView(view);if(view===3){zoom=1.42;pan=S.id?[575,350]:[side?722:433,350]}resume();paused=!auto;syncAudio()
 notify(auto?'Simülasyon başladı.':S.duel?'İlk emirlerini ver, ardından Hazır’a bas.':'Taktik menüsünden dizilimi ayarla. ▶ ile başlat.')
 }}
function editor(){
 let data=duplicate(groundKit)
 popup('<h2>Arazi atölyesi</h2><p>Bir öğe seç ve haritaya dokun. En fazla 28 öğe ekleyebilirsin.</p><canvas id="land" width="600" height="350"></canvas><div class="row">'+['Tepe','Orman','Sığ su','Siper'].map((n,i)=>'<button data-brush="'+i+'">'+n+'</button>').join('')+'</div><div class="row"><button id="undo">Geri al</button><button id="clear">Temizle</button></div><button class="primary" id="done">Kaydet ve dön</button>')
 let el=$('land'),g=el.getContext('2d')
 function draw(){g.fillStyle='#93794a';g.fillRect(0,0,600,350);for(let a of data){g.fillStyle=['#dcbc80','#304729','#3d8595','#543424'][a.t];g.beginPath();g.arc(a.x/2,a.y/2,a.r/2,0,7);g.fill()}code('[data-brush]').forEach(b=>b.classList.toggle('active',+b.dataset.brush===brush))}
 code('[data-brush]').forEach(b=>b.onclick=()=>{brush=+b.dataset.brush;draw()})
 el.onclick=e=>{let r=el.getBoundingClientRect();if(data.length<28)data.push({x:1200*(e.clientX-r.left)/r.width,y:700*(e.clientY-r.top)/r.height,r:[89,56,59,38][brush],t:brush});draw()}
 $('undo').onclick=()=>{data.pop();draw()};$('clear').onclick=()=>{data=[];draw()};$('done').onclick=()=>{groundKit=data;keep('map',data);home()};draw()
}
function prepare(){
 follow=-1;deploy=false;book=[];replaying=false;document.body.classList.remove('locked')
 Object.assign(S,{format,climate,flags:flags.slice(),duel:format===2,phase:0,cds:[0,0],first:S.side,fallen:[],flames:[],built:0,victory:false,areas:[],stage})
 if(S.id===3)S.areas=duplicate(groundKit)
 else if(S.id){
 for(let [x,y] of [[460,148],[741,548],[125,575],[1050,110]])S.areas.push({x,y,t:0,r:S.id===4?155:108})
 for(let j=0;j<4;j++)S.areas.push({x:470+j*87,y:240+(j%2)*236,t:1,r:43})
 if([6,7,8].includes(S.id))for(let y=20;y<720;y+=38)if(Math.abs(y-350)>65)S.areas.push({t:2,r:28,x:598+30*Math.sin(y/55),y})
 if(S.id===9)for(let x of [463,740])for(let y=130;y<660;y+=86)S.areas.push({t:3,r:46,x,y})
 }else for(let y of [110,570])S.areas.push({t:1,x:342,y,r:45})
 for(let t of [0,1]){
 let troops=S.units.filter(u=>u.team===t)
 for(let u of troops){u.ammo=u.type===1?12:u.type===3?7:S.id===9?15:-1;u.reserve=u.ammo;u.cmd=false;u.flee=0;u.last=u.n;if(format===1&&!t)u.max=u.n=Math.round(u.n*(1+stage*.036))}
 ;(troops.find(u=>u.type===0)||troops[0]).cmd=true
 }
 S.initial=[sum(0),sum(1)];resetWorld()
}
function area(u,t){return S.areas.some(a=>a.t===t&&dist(a,u)<a.r)}
function heightAt(x,y){let h=0;for(let a of S.areas)if(!a.t){let f=((a.x-x)**2+(a.y-y)**2)/a.r**2;if(f<1)h=Math.max(h,29*(1-f)**2)}return h}
function high(u){return heightAt(u.x,u.y)>6}
function sky(){return S.climate||[1,4,2,3,1][Math.floor(S.time/6)%5]}
function mobility(u){return (area(u,2)?.46:area(u,1)?.76:1)*(sky()===2?.84:1)}
function rangeFor(u){return u.ammo===0?56:((S.id===9&&u.type===0)?194:reach[u.type])*(u.ammo>0?(high(u)?1.19:1)*(sky()===3?.74:1):1)}
function impact(u,v){
 u.loaded=u.ammo>0
 if(u.loaded){u.ammo--;if(!u.ammo)u.reload=S.time+4.5}
 let d=u.ammo===0&&!u.loaded?.36:1
 if(high(u)&&!high(v))d*=1.23
 if(area(v,3))d*=.62
 if(u.ambush){d*=area(u,1)?2.45:1.48;u.ambush=false}
 if(!isWall(v)&&dist(u,v)<80){v.duelUntil=u.duelUntil=S.time+.68;u.rival=v.id;v.rival=u.id;d*=closeDuel(u,v)}
 
 if(!isWall(v)&&dist(u,v)<80)sample(1);if(u.loaded&&u.type===1)tone(970,.22,.02)
 return d
}
function retreat(u,dt){
 if(u.walk&&u.type===2)sample(0);if(!u.ammo&&S.time>u.reload)u.ammo=u.reserve
 if(u.feint&&S.time>u.feint)order(u,'attack')
 if(!u.flee)return false
 if(S.time>u.flee){u.flee=0;u.morale=38;order(u,'attack');return false}
 march(u,point(u.team?1110:85,u.home.y),dt);return true
}
function postCombat(){
 for(let u of S.units){
 if(u.n<=0&&!u.down){u.down=true;S.fallen.push(point(u.x,u.y))
 if(u.cmd){for(let v of alive())if(v.team===u.team)v.morale=Math.max(0,v.morale-32);notify('★ '+maps[S.id][u.team+2]+' komutanını kaybetti.')}}
 if(u.n>0&&u.morale<21&&!u.flee){u.flee=S.time+2.3;order(u,'guard')}
 }
}
function advance(dt){
 if(S.time>=(S.nextShot||0)){book.push(duplicate({S,fx}));S.nextShot=S.time+.16;if(book.length>840)book.shift()}
 if(S.duel&&S.phase===2){S.left-=dt;S.cds=S.cds.map(x=>Math.max(0,x-dt/.42));if(S.left<=0){S.phase=0;paused=true;switchTeam(S.first);notify('Yeni tur • '+maps[S.id][S.side+2])}}
 if(S.time>145&&result===null)finish(sum(0)/S.initial[0]>=sum(1)/S.initial[1]?0:1)
}
function landscape(c){
 c.save()
 if([6,7,8].includes(S.id)){
  for(let [w,col] of [[54,'#5a552daa'],[48,'#dbcc98'],[44,'#427271'],[36,'#326970'],[24,'#316375']]){
   c.lineWidth=w;c.strokeStyle=col;c.beginPath()
   for(let y=-150;y<860;y+=3)c.lineTo(598+30*Math.sin(y/55)+Math.sin(y/8),y)
   c.stroke()
  }
  c.lineWidth=1;c.strokeStyle='#c5f9ff66'
  for(let j=0;j<455;j++){let y=rand()*960-130,x=598+30*Math.sin(y/55)+rand()*36-18;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*2,y+5);c.stroke()}
  c.save();c.translate(599,350);c.rotate(-.37)
  for(let j=-47;j<49;j+=5){c.fillStyle=j%2?'#946343':'#ad8058';c.fillRect(j,-38,4.8,76)}
  c.fillStyle='#59321b';for(let z of [-37,34])c.fillRect(-49,z,100,3);c.restore()
 }
 for(let {x,y,t,r} of S.areas){
 if(t===2&&S.id!==3)continue;let g=c.createRadialGradient(x-r*.2,y-r*.2,0,x,y,r)
 g.addColorStop(0,['#efd9a0','#435327','#337e93','#332518'][t]);g.addColorStop(.84,['#65502a77','#26381ac0','#4d939d','#705030'][t]);g.addColorStop(1,'#baa06900');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 if(!t&&view===2)for(let i=1;i<6;i++){c.strokeStyle='#5a3c254f';c.beginPath();c.arc(x,y,r*i/6,0,7);c.stroke()}
 if(t===1)for(let i=0;i<21;i++)trees.push([x+Math.cos(i*5)*r*i/23,y+Math.sin(i*5)*r*i/23,4+rand()*3,rand()])
 if(t===3){c.fillStyle='#2c211b';c.fillRect(x-5,y-r,10,2*r);for(let j=-r;j<r;j+=6){c.fillStyle='#ac895d';c.fillRect(x-9,y+j,18,3)}}
 }
 c.restore()
}
function terrainMesh(){
 let g=new T.PlaneGeometry(1600,1000,148,92),a=g.attributes.position
 for(let i=0;i<a.count;i++)a.setZ(i,heightAt(a.getX(i)+600,350-a.getY(i)))
 g.computeVertexNormals();return g
}
function environment3(part){
 for(let a of S.areas)if(a.t===3)for(let i=-a.r;i<a.r;i+=7)for(let j of [-7,7])part('box',a.x+j,2,a.y+i,5,5,6,0xa38557)
 for(let j=0;j<90;j++){
 let x=-300+j*21,y=j%2?-210:932,h=52+rand()*166
 if(S.id||x<470)part('ball',x,-43,y,360,h*1.65,345,j%3?0x827353:0x594f39,rand()*3)
 }
 for(let i=0;i<5900;i++){
 let x=rand()*1160,y=rand()*700
 if(!S.id&&x>540||area({x,y},2))continue
 part('pine',x,heightAt(x,y)+.9,y,.94,rand()*3.5+.85,.76,i%3?0xb9a56c:0x657340,rand()*3)
 }
}
function lighting(){
 let k=sky(),s=scene.userData.sun
 s.color.set([0,0xffedce,0xc3d6e1,0xece5d8,0xffbb73][k]);s.intensity=[0,2.55,1.38,1.42,2.18][k]
 s.position.y=k===4?245:460
 scene.fog.color.set(k===4?0xf6ba83:0xd6dbd7);scene.fog.density=(k===3?.00078:k===2?.00043:.00022)*Math.min(1,scale)
}
function decorations(add){
 for(let w of S.walls){
 if(!w.hp)for(let i=0;i<37;i++)add('box',w.x+Math.sin(i*42)*18,1.8,w.y+i*1.7-31,5+i%5,3+i%6,7,i%2?0x927b60:0xbfa784,i*3,i)
 if(w.reinforced&&w.hp>0)for(let j=-30;j<=30;j+=5)add('cyl',565,6,w.y+j,4,12,4,0x523721,0,0,.15)
 }
 physicalMeshes(add)
}
function atmosphere(){
 ctx.save()
 let t=S.time
 drawFlight()
 function puff(x,y,r,alpha,rgb){
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(1,'rgba('+rgb+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 for(let u of alive()){
 if(u.walk&&sky()!==2)for(let i=0;i<6;i++){
 let a=(t*1.4+i/6)%1,d=22+33*a,p=screen(u.x-Math.cos(u.angle)*d+11*Math.sin(i*5),u.y-Math.sin(u.angle)*d+12*Math.cos(i*5),heightAt(u.x,u.y)+4)
 puff(p.x,p.y,cl(scale,1,5)*(6+a*17),.28*(1-a),'236,207,154')
 }
 if(u.ambush||u.flee){let p=screen(u.x,u.y);ctx.textAlign='center';ctx.fillStyle='#101a1ddd';ctx.fillRect(p.x-23,p.y+12,46,20);ctx.fillStyle=cream;ctx.font='bold 11px Arial';ctx.fillText(u.flee?'RİCAT':'PUSU',p.x,p.y+26)}
 }
 if(view===2){
 for(let w of S.walls)if(w.hp&&w.reinforced){let a=screen(565,w.y);ctx.fillStyle='#473220';ctx.fillRect(a.x-4,a.y-29*scale,8,58*scale)}
 for(let u of S.fallen){let p=screen(u.x,u.y);ctx.fillStyle='#302818a6';ctx.font='21px Georgia';ctx.fillText('×',p.x,p.y)}
 }
 for(let f of S.flames.slice(-8)){
 let a=t-f.time;if(a>12)continue
 for(let i=0;i<10;i++){
 let k=(a*.47+i*.1)%1,p=screen(f.x+15*k+5*Math.sin(i*19),f.y+7*Math.cos(i*4)+windNow()*k*2.7,view===3?11+k*70:0)
 if(view===2)p.y-=k*60*scale
 puff(p.x,p.y,(8+19*k)*Math.min(4,scale),.79*(1-k),k<.21?'255,123,19':'59,50,45')
 if(k<.17)puff(p.x,p.y,6*scale,.95,'255,235,107')
 }}
 if(sky()===2){ctx.strokeStyle='#daeaf54d';ctx.beginPath();for(let i=0;i<450;i++){let x=(i*317+t*101)%W,y=(i*79+t*610)%H;ctx.moveTo(x,y);ctx.lineTo(x+3,y+14)}ctx.stroke()}
 const g=ctx.createLinearGradient(0,0,W*.73,H)
 g.addColorStop(0,['','#ffffff00','#30486455','#e4edee94','#ffbb4b4a'][sky()]);g.addColorStop(1,['','#2510070b','#1f38593d','#e9eeee24','#511c1c41'][sky()])
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore()
}
function place(q){
 let u=S.units[selected[0]]
 if(!u||selected.length!==1)return notify('Bir sancak seç.')
 if(S.time||!paused||(!S.side?q.x>474:q.x<726))return notify('Kendi cephene yerleştir.')
 if(friends().some(v=>v!==u&&dist(v,q)<54))return notify('Başka bir birliğe çok yakın.')
 u.home=q;Object.assign(u,q);order(u,'guard');dirty=true;tone(420);notify('Birlik yerleşti.')
}
function switchTeam(t){
 S.side=t;S.cd=S.cds[t];selected=[];deploy=false;follow=-1;mode='move';dirty=true;document.body.classList.remove('locked')
}
$('pause').onclick=()=>{
 deploy=false
 if(!S.duel){paused=!paused;return}
 if(S.phase===2)return
 S.cds[S.side]=S.cd
 if(!S.phase){S.phase=1;switchTeam(1-S.side);notify('Sıra '+maps[S.id][2+S.side]+' tarafında.')}
 else{S.phase=2;paused=false;S.left=3.36;selected=[];document.body.classList.add('locked')}
}
function trackUnit(){if(replaying)return;
 let u=S.units[follow]
 if(!live(u)){follow=-1;if($('tail').textContent!=='Takip')$('tail').textContent='Takip';return}
 pan=[u.x,u.y];$('tail').textContent='Bırak'
}
$('tail').onclick=()=>{
 if(follow>=0){follow=-1;zoom=1.6;dirty=true;return}
 let u=S.units[selected[0]]||friends().find(u=>u.type===2)||friends()[0]
 if(!u)return
 follow=u.id;pan=[u.x,u.y];zoom=view===3?5:2.6;dirty=true
}
function sample(n){
 let a=$('cue'+n)
 if(!running||!sound||!a.paused||performance.now()<(+a.dataset.next||0))return
 a.dataset.next=performance.now()+[4700,4100,7000][n];a.volume=[.24,.21,.25][n];a.currentTime=0;a.play().catch(()=>{})
}
function syncAudio(){
 if(!running||!sound)for(let i of [0,1,2])$('cue'+i).pause()
 let el=$('music');el.volume=.21
 if(sound&&running)el.play().catch(()=>{});else el.pause()
}
function talk(txt){
 if(!voice||!sound||!window.speechSynthesis)return
 let u=new SpeechSynthesisUtterance(txt);u.lang='tr-TR';u.rate=.94;u.pitch=.78;speechSynthesis.cancel();speechSynthesis.speak(u)
}
$('attack').addEventListener('click',()=>{sample(2);talk('Hücuma geçin!')})
$('hold').addEventListener('click',()=>talk('Mevziyi koruyun!'))
$('special').addEventListener('click',()=>talk(!S.id&&!S.side?'Topçular, ateş!':'Hazır olun!'))
$('orders').onclick=()=>{
 if(replaying)return
 let arr=friends().filter(u=>selected.includes(u.id))
 let ops=[['follow','Kamerayı yaklaştır'],['slow','Ağır çekim'],['sky','Hava • '+seasons[sky()]],['voice','Sesli emir '+(voice?'✓':'')],['film',recorder?'Kaydı bitir':'Video kaydet']]
 if(!auto&&!(S.duel&&!paused)){
 if(!S.time){ops.unshift(['place',deploy?'Dizilimi bitir':'Yerleşim']);if(!S.id&&S.side)ops.push(['build','Hat inşa et'])}
 ops.unshift(['brace','Mızrak hattı'],['moon','Hilal'],['bait','Sahte ricat'],['hide','Pusu'])
 }
 popup('<div class="kicker">KOMUTA　/　'+(arr.length||0)+' BİRLİK</div><h2>Taktik</h2><div class="grid">'+ops.map(a=>'<button id="op'+a[0]+'">'+a[1]+'</button>').join('')+'</div><p>Mızrak hattı için piyadeyi seç. Önden gelen atlıları karşılar. Hilal tüm orduyu, pusu ve ricat seçili birlikleri etkiler.</p><button id="close" class="primary">Dön</button>')
 $('close').onclick=resume
 for(let [id] of ops)$('op'+id).onclick=()=>{
 resume();deploy=id==='place'&&!deploy;dirty=true
 if(id==='place')return notify(deploy?'Sancağı seç, sonra kendi cephene dokun.':'Dizilim tamamlandı.')
 if(id==='follow')return $('tail').click()
 if(id==='slow'){speed=.5;return}
 if(id==='sky'){S.climate=sky()%4+1;return notify(seasons[sky()])}
 if(id==='voice'){voice=!voice;talk('Emrinizi bekliyoruz.');return notify(voice?'Türkçe ses cihaz desteğine bağlıdır.':'Sesli emirler kapalı.')}
 if(id==='film')return record()
 if(id==='build')return engineer()
 if(id==='brace'){let line=arr.filter(u=>u.type===0);if(!line.length)return notify('Önce piyade seç.');for(let u of line){order(u,'hold');u.form=2}mode='hold';return notify('Mızrak hattı • Ön cephe korumada')}
 if(id==='moon'){
 let army=friends().sort((a,b)=>(a.y-b.y)),dir=S.side?-1:1
 army.forEach((u,i)=>{let f=army.length<2?0:i/(army.length-1)*2-1;order(u,'move',[position(point(600+dir*(-230+Math.abs(f)*159-(u.type===3?124:0)),350+f*240))])});selected=army.map(u=>u.id);return notify('Hilal düzeni • Kanatlar ileri.')}
 if(!arr.length)return notify('Önce bir birlik seç.')
 for(let u of arr)if(id==='bait'){order(u,'move',[position(point(u.x+(S.side?1:-1)*144,u.y))]);u.feint=S.time+2.5}
 else{order(u,'hold');u.ambush=true}
 notify(id==='bait'?'Geri çekil ve karşı saldır.':'Pusu hazır • Ormanda daha etkili.')
 }}
async function record(){
 if(recorder){recorder.stop();return}
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return notify('Bu tarayıcı kayıt desteklemiyor.')
 try{
 let canvas=document.createElement('canvas');canvas.width=cvs.width;canvas.height=cvs.height
 let stream=canvas.captureStream(30),chunks=[],r=new MediaRecorder(stream)
 recorder=r;r.surface=canvas.getContext('2d')
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 r.onstop=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));a.download='Meydan.'+(r.mimeType.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);stream.getTracks().forEach(t=>t.stop());recorder=null}
 r.start();notify('Sessiz kayıt başladı. Taktik menüsünden bitir.')
 }catch{recorder=null;notify('Kayıt başlatılamadı.')}
}
function capture(){
 if(!recorder)return
 let c=recorder.surface
 if(view===3)c.drawImage($('world'),0,0,c.canvas.width,c.canvas.height)
 c.drawImage(cvs,0,0,c.canvas.width,c.canvas.height)
}
function complete(t){document.body.classList.remove("locked");
 if(recorder?.state==='recording')recorder.stop()
 if(S.format===1&&!auto&&t===0&&!S.victory&&stage===S.stage){
 S.victory=true;stage=(stage+1)%tour.length;keep('stage',stage)
 }
}
function endTools(t){
 syncAudio()
 if(S.victory){$('quit').textContent=stage?'Sonraki sefer':'Sefer tamamlandı';if(!stage)$('quit').onclick=()=>{format=0;home()}}
 if(!book.length)return
 let el=document.createElement('button');el.textContent='Tekrarı izle';el.id='review';panel.append(el)
 el.onclick=()=>{
 oldState={S,fx,html:panel.innerHTML,t};cursor=0;replaying=true;paused=false;follow=-1;selected=[];resume();dirty=true
 document.body.classList.add('review');$('goal').textContent='Tekrar'
 }
}
function playback(dt){
 cursor+=dt*5
 if(cursor>=book.length)return stopReplay()
 let f=book[Math.floor(cursor)];S=f.S;fx=f.fx;dirty=true
}
function stopReplay(){
 replaying=false;paused=true;document.body.classList.remove('review');S=oldState.S;fx=oldState.fx
 popup(oldState.html);$('review')?.remove();$('again').onclick=again;$('quit').onclick=home;endTools(oldState.t)
}

function engineer(){
 popup('<div class="kicker">1453　/　İSTİHKÂM</div><h2>Surları hazırla</h2><p>Kuzeyden güneye iki burca ek savunma hattı kur. Her ahşap kazık hattı 100 dayanıklılık ekler.</p><div class="grid">'+S.walls.map((w,i)=>'<button data-gate="'+i+'" class="'+(w.reinforced?'active':'')+'">Burç '+(i+1)+'　'+w.hp+'</button>').join('')+'</div><button id="return" class="primary">Dön</button>')
 code('[data-gate]').forEach(b=>b.onclick=()=>{
 let w=S.walls[+b.dataset.gate]
 if(!w.reinforced&&S.walls.filter(x=>x.reinforced).length===2){panel.querySelector('p').textContent='Önce altın renkli burçlardan birini seçerek savunmayı kaldır.';return}
 w.reinforced=!w.reinforced;w.hp=w.reinforced?300:200;dirty=true;engineer()
 })
 $('return').onclick=resume
}
function closeDuel(u,v){
 let first=0,pairs=Math.max(1,Math.min(8,Math.ceil(u.n/130),Math.ceil(v.n/130)))
 for(let n=0;n<pairs;n++){
 let offense=Math.random()+u.energy*.002+(u.type===2&&u.run>55?.2:0)
 let defense=Math.random()+v.morale*.0015+(v.form===2?.12:0)
 first+=offense>defense?1.28:.72
 }
 return first/pairs
}
