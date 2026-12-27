// In Moon Mail, coordinates are meters in a 1000 by 500 playfield.
const mailRoutes=[
 {to:'Luna Base',x:435,pad:495,width:252,gravity:29},
 {to:'Post 17',x:260,pad:705,width:188,gravity:32},
 {to:'Far Side',x:770,pad:287,width:141,gravity:37}
];
function newFlight(level=0){
 return {level,x:mailRoutes[level].x,y:66,vx:0,vy:0,fuel:100,mode:'ready',held:new Set()};
}
function mailShip(){
 return '<g stroke="#1e152f" stroke-width="4" stroke-linejoin="round">'+
 '<path d="M34 65 18 91H6m60-26 16 26h12M25 48h-9V19" fill="none" stroke="#c4c7df" stroke-width="6"/>'+
 '<circle cx="15" cy="18" r="7" fill="#ff3434"/><path d="M42 63 33 84h34L58 63" fill="#ec7c12"/>'+
 '<path d="M25 51V37a25 25 0 0 1 50 0v14" fill="#5bcbfc"/><path d="M35 32q1-8 11-10" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'+
 '<rect x="9" y="44" width="82" height="28" rx="11" fill="#eb4945"/><path d="M30 39h40v33H30z" fill="#fffad3"/><path d="m31 42 19 16 19-16" fill="none"/>'+
 '<path d="M17 54h6m54 0h6" stroke="#fff384" stroke-width="6"/></g>';
}
function moonTerrain(r){
 return '<defs><linearGradient id="starNight" x2="0" y2="1"><stop stop-color="#00000c"/><stop offset="1" stop-color="#361574"/></linearGradient><linearGradient id="moonEarth"><stop stop-color="#8afffb"/><stop offset="1" stop-color="#092181"/></linearGradient></defs>'+
 '<rect width="1000" height="500" fill="url(#starNight)"/>'+
 series(116,i=>'<circle cx="'+((i*233)%997)+'" cy="'+((i*i*381)%413)+'" r="'+(i%8===0?2.4:1.1)+'" fill="'+(i%3?'white':'#64d8ff')+'"/>')+
 '<g transform="translate(120 104) rotate(-22)"><circle r="68" fill="url(#moonEarth)" stroke="#7fccfc" stroke-width="4"/><path fill="#7be38c" d="M-37-55-2-51-3-32-23-17-35-22-38-1-64-7Q-61-36-37-55M-32 7-8 2 11 24-15 54-27 36Z"/></g>'+
 '<path fill="#4d4077" d="M0 365 72 318 165 414 274 356 350 402 495 293 612 392 738 351 808 390 908 266 1000 336V500H0Z"/>'+
 '<path fill="#372b58" d="M0 381 132 430 297 401 387 429 482 386 542 411 690 390 789 423 900 344 1000 417V500H0Z"/>'+
 '<path fill="#a89abf" d="M0 447H1000V500H0Z"/>'+series(14,i=>'<ellipse cx="'+(i*123%999)+'" cy="'+(460+i*21%37)+'" rx="'+(12+i%4*9)+'" ry="7" fill="#655481"/>')+
 '<g transform="translate('+(r.pad-r.width/2)+' 447)"><rect width="'+r.width+'" height="26" fill="#161224"/>'+
 series(9,i=>'<path d="M'+i*r.width/9+' 23l'+r.width/18+'-20h'+r.width/18+'l-'+r.width/18+' 20Z" fill="#fff13a"/>')+
 '<g fill="#6dff49"><circle cy="-5" r="7"/><circle cx="'+r.width+'" cy="-5" r="7"/></g>'+
 '<text x="'+r.width/2+'" y="-17" text-anchor="middle" font-size="23" fill="#eaff3e">▼ MAIL ▼</text></g>';
}
function drawFlight(f){
 const r=mailRoutes[f.level],won=f.mode==='safe',failed=f.mode==='crash',done=f.level===mailRoutes.length-1;
 const control=(key,text)=>arcadeButton('thrust'+key,text,'burn','data-thrust="'+key+'"');
 const prompt={
  ready:'Deliver to '+r.to+'. Land gently on the stripes!',
  paused:'Flight paused',
  safe:done?'All three deliveries made!':'Special delivery! Mail received.',
  crash:f.reason
 };
 return '<div class="moon"><div class="moonStats"><b>MOON MAIL '+(f.level+1)+'/3</b><span id="fuel"></span><span id="hSpeed"></span><span id="vSpeed"></span></div>'+
 drawSvg('0 0 1000 500',moonTerrain(r)+'<g id="postShip"><path id="exhaust" d="M40 82 50 122 60 82Z" fill="#ffdb2f" stroke="#f64116" stroke-width="5"/>'+mailShip()+'</g>')+
 (f.mode==='flying'?'':'<div class="flightNotice"><p>'+prompt[f.mode]+'</p>'+gameButton(won&&done?'replay':'fly',({safe:done?'Play Again':'Next Delivery',crash:'Try Again',paused:'Resume',ready:'Launch'})[f.mode])+'</div>')+
 '<div class="flightKeys">'+control('left','◀ Left')+control('up','▲ Thrust')+control('right','Right ▶')+gameButton('pause','Pause',f.mode!=='flying')+'</div></div>';
}
function showFlight(f){
 const stat=(selector,text,safe)=>{
  const el=$(selector);
  el.textContent=text;el.classList.toggle('warning',!safe);
 };
 stat('#fuel','Fuel '+Math.ceil(f.fuel)+'%',f.fuel>15);
 stat('#hSpeed','↔ '+Math.ceil(Math.abs(f.vx))+' / 42',Math.abs(f.vx)<=42);
 stat('#vSpeed','↕ '+Math.ceil(Math.abs(f.vy))+' / 56',Math.abs(f.vy)<=56);
 $('#postShip').setAttribute('transform','translate('+(f.x-34)+' '+(f.y-63)+') scale(.68)');
 $('#exhaust').style.display=f.held.has('up')&&f.fuel>0?'':'none';
}
function stepFlight(f,dt){
 const r=mailRoutes[f.level],power=f.fuel>0;
 const direction=power?(+f.held.has('right')- +f.held.has('left')):0;
 const lift=power&&f.held.has('up');
 f.fuel=Math.max(0,f.fuel-dt*(lift*22+Math.abs(direction)*7));
 f.vx+=(direction*123-f.vx*.86)*dt;
 f.vy+=(r.gravity-lift*104)*dt;
 f.x+=f.vx*dt;f.y+=f.vy*dt;
 if(f.x<34||f.x>966){f.vx*=-.28;f.x=Math.max(34,Math.min(f.x,966))}
 if(f.y<64){f.y=64;f.vy=Math.max(0,f.vy)}
 if(f.y<447)return;
 f.y=447;
 const missed=Math.abs(f.x-r.pad)>r.width/2-30;
 const fast=Math.abs(f.vx)>42||f.vy>56;
 f.mode=missed||fast?'crash':'safe';
 f.reason=!fast&&!missed?'':missed?'Off target. Land both feet on the pad.':'Too fast! Keep both speeds green.';
}
let flightFrame=0;
function pauseFlight(){
 const f=arcade.saves.moon;
 if(f?.mode!=='flying')return;
 cancelAnimationFrame(flightFrame);f.mode='paused';f.held.clear();
 drawArcade();
}
function flightAction(f,a){
 if(a==='pause'){pauseFlight();return false}
 if(a!=='fly'||f.mode==='flying')return false;
 if(f.mode==='crash'||f.mode==='safe')Object.assign(f,newFlight(f.level+(f.mode==='safe'?1:0)));
 f.mode='flying';blip('start');
 let last=performance.now();
 function tick(now){
  if(f.mode!=='flying')return;
  let elapsed=Math.min(.06,(now-last)/1000);last=now;
  while(elapsed>0&&f.mode==='flying'){
   const dt=Math.min(1/100,elapsed);
   stepFlight(f,dt);elapsed-=dt;
  }
  showFlight(f);
  if(f.mode==='flying')flightFrame=requestAnimationFrame(tick);
  else{
   f.held.clear();
   if(f.mode==='safe')sample('sparkle',{rate:.92});
   else sample('drop',{rate:.7});
   drawArcade();
   live($('.flightNotice p').textContent);
  }
 }
 flightFrame=requestAnimationFrame(tick);
}
function engineKey(key){
 return ({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',' ':'up'})[key];
}
function thrust(f,direction){
 if(f.fuel>0&&!f.held.has(direction)){
  sample('launch',{rate:direction==='up'?.66:.91,volume:.34});
 }
 f.held.add(direction);
}
function flightKey(e){
 const f=arcade.saves.moon;
 if(e.key.toLowerCase()==='p'&&!e.repeat&&['flying','paused'].includes(f.mode)){
  arcadeAction(f.mode==='paused'?'fly':'pause');return;
 }
 if(f.mode!=='flying'||!engineKey(e.key))return;
 e.preventDefault();thrust(f,engineKey(e.key));
}
window.addEventListener('keyup',e=>arcade.saves.moon?.held.delete(engineKey(e.key)));
arcadeNode.addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-thrust]');
 if(!b||arcade.saves.moon.mode!=='flying')return;
 b.setPointerCapture(e.pointerId);thrust(arcade.saves.moon,b.dataset.thrust);
});
arcadeNode.addEventListener('lostpointercapture',e=>{
 if(e.target.dataset.thrust)arcade.saves.moon?.held.delete(e.target.dataset.thrust);
});
window.addEventListener('blur',pauseFlight);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseFlight()});
