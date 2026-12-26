const $=id=>document.getElementById(id),cl=(x,l,h)=>Math.min(h,Math.max(l,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),ink='#0a202c',cream='#fff2c9',gold='#ffdb78',colors=['#c92327','#673397'];
let seed=1453,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),trees=[],homes=[],boats=[],ground,flat;
const coast=x=>Math.max(0,(x-610)*.426)+64;
let cachedID=-1; function makeMap(){cachedID=S.id;
 seed=327+S.id;trees=[];homes=[];boats=[];
 ground=document.createElement('canvas');ground.width=3200;ground.height=2000;
 let c=ground.getContext('2d',{willReadFrequently:true});c.scale(2,2);c.translate(200,150);
 function poly(pts,color,stroke,width=1){c.beginPath();for(let p of pts)c.lineTo(...p);if(color){c.closePath();c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
 function disk(x,y,r,a){c.fillStyle=a;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 let g=c.createLinearGradient(0,0,1250,700);g.addColorStop(0,S.id==1?'#829454':'#d2af73');g.addColorStop(.54,S.id==1?'#c0b977':'#edcf96');g.addColorStop(1,'#aa8e56');c.fillStyle=g;c.fillRect(-200,-150,1600,1000);
 for(let n=0;n<115;n++){
 let x=rand()*1600-200,y=rand()*1000-150,r=rand()*110+12,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,n%3?'#66702a2c':'#8446102c');g.addColorStop(1,'#ffecaa00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 if(false)for(let y=-180;y<920;y+=15){let v=[];for(let x=-210;x<1420;x+=8)v.push([x,y+28*Math.cos(y*.009+x*.014)+8*Math.sin(x*.038-y*.014)]);poly(v,null,'#7b4e2724',.9)}
 for(let n=0;n<18000;n++){c.fillStyle=n%2?'#592c1319':'#fff7c736';c.fillRect(rand()*1600-200,rand()*1000-150,rand()*2+.5,1)}
 let field=$('texture')
 if(field.naturalWidth){c.globalAlpha=.85;c.drawImage(field,-200,-150,1600,1000);c.globalAlpha=1}
 if(S.id===1){c.fillStyle='#526e3670';c.fillRect(-200,-150,1600,1000)}
 if(S.id===2){c.fillStyle='#94451531';c.fillRect(-200,-150,1600,1000)}
 for(let i=0;i<65;i++){
 let x=rand()*1600-200,y=rand()*1000-150,r=rand()*122+50,g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,i%2?'#25300135':'#fff0ba23');g.addColorStop(1,'#34210000');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 for(let yy of [98,537,335]){
 let road=[];for(let x=-200;x<=1400;x+=7)road.push([x,350+(yy-350)*Math.pow(Math.cos((x-100)/342),2)+10*Math.sin((x-600)*.027)]);poly(road,null,'#7d543334',15);poly(road,null,'#ead4a849',9)}
 if(S.id===0){
 let water=c.createLinearGradient(0,-40,1190,760);water.addColorStop(0,'#127581');water.addColorStop(1,'#064356');
 poly([[480,-160],[1400,-160],[1400,860],[480,860],[600,636],[610,636],[1165,399],[1165,301],[610,64],[600,64]],water,'#fff1bc91',3)
 for(let j=0;j<3000;j++){let x=rand()*940+495,y=rand()*1000-150;if(x<615&&y>-130&&y<830||x<1175&&Math.abs(y-350)<356-coast(x))continue;poly([[x,y],[x+4,y-1],[x+9,y],[x+14,y-1]],null,'#a0ded432',.8)}
 for(let y=82;y<630;y+=19)for(let x=641;x<1145;x+=21){if(Math.abs(y-350)>317-coast(x)||Math.abs(y-350)<23||[210,350,490].some(k=>Math.hypot(x-705,y-k)<56)||[249,350,451].some(k=>Math.hypot(x-862,y-k)<53)||rand()<.19||Math.hypot(x-979,y-350)<82)continue;homes.push([x+rand()*7,y+rand()*7,10+rand()*9,10+rand()*6,6+rand()*9,rand()*.5-.25]);}
 for(let j=0;j<11;j++)boats.push([876+rand()*400,j%2?60+rand()*78:548+rand()*104,rand()-.5])
 c.fillStyle='#8a603844';c.fillRect(558,70,17,560);c.fillStyle='#d7b473';c.fillRect(585,70,30,560);
 }else{
 for(let [x,y] of [[555,155],[644,551],[80,600],[1045,75]])for(let i=0;i<7;i++){
 let pts=[];for(let a=0;a<=6.3;a+=.1)pts.push([x+(112-i*12)*Math.cos(a)+9*Math.sin(a*3),y+(83-i*8)*Math.sin(a)])
 poly(pts,'#92602810','#74451948',1.2)}
 }
 for(let n=0;n<78;n++){
 let x=rand()*(S.id?1450:710)-115,y=rand()*980-140;if(y>10&&y<620&&x>40&&x<1120)continue
 for(let k=0;k<20;k++){let u=x+rand()*98-49,v=y+rand()*82-41;if(!S.id&&(u>534||u>459&&(v<50||v>650)))continue;trees.push([u,v,3+rand()*5,rand()]);disk(u+4,v+4,6,'#4a321632')}
 }
 for(let i=0;i<800;i++){
 let x=rand()*1300-50,y=rand()*780-40
 if(S.id===0&&x>540)continue
 disk(x,y,.4+rand()*1.5,'#36251059')
 }
 landscape(c);flat=document.createElement('canvas');flat.width=3200;flat.height=2000;c=flat.getContext('2d',{willReadFrequently:true});c.drawImage(ground,0,0);c.scale(2,2);c.translate(200,150);
 for(let [x,y,r,a] of trees){disk(x,y,r+1,'#443f27');disk(x,y,r,a>.5?'#506734':'#768640');disk(x-1,y-2,r*.55,'#b7bb61a8')}
 for(let [x,y,w,h,z,a] of homes){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#986035';c.fillRect(-1,-1,w+2,h+2);c.fillStyle=z>15?'#c5774e':'#d89867';c.fillRect(0,0,w,h);c.fillStyle='#ffd89970';c.fillRect(0,0,w,h*.45);c.restore()}
 if(!S.id){
 for(let sign of [-1,1]){let y=350+sign*282;poly([[606,y],[1164,350+sign*48]],null,'#5d4632',8);poly([[606,y],[1164,350+sign*48]],null,'#e5ca94',4);for(let i=0;i<18;i++){let x=608+i*32;disk(x,y-i*13.4*sign,6,'#54331f');disk(x,y-i*13.4*sign,4,'#efd198')}}
 for(let [x,y,a] of boats){c.save();c.translate(x,y);c.rotate(a);poly([[-24,0],[-12,-7],[16,-6],[24,0],[15,6],[-13,7]],'#b2763c','#422919',2);poly([[-6,-12],[10,-9],[9,10],[-6,12],[0,0]],'#fff1cf','#79512b');c.restore()}
 c.fillStyle=cream;c.font='italic 19px Georgia';c.fillText('H A L İ Ç',709,64);c.fillText('M A R M A R A',910,569);
 }
}
function drawWalls(c){
 for(let w of S.walls){
 let y=w.y-35;if(w.hp<=0){for(let i=0;i<19;i++){c.fillStyle=i%2?'#60412b':'#977650';c.fillRect(578+i*13%40,y+i*17%62,7,6)}continue}
 for(let x of [585,607]){c.fillStyle='#4d3525';c.fillRect(x-7,y,14,71);c.fillStyle='#e9d2a0';c.fillRect(x-4,y,8,71);c.fillRect(x-8,y-7,16,16);c.strokeStyle='#493625';c.lineWidth=3;c.strokeRect(x-8,y-7,16,16)}
 }
}
