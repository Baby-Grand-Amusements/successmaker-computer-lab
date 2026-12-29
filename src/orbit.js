// Orbit Pop. The guide and the shot use the same wall reflections and hex grid.
const orbitPop=(()=>{
 const root=$('#orbitApp'),width=480,height=600,launch={x:240,y:549};
 const levels=[
  ['Moonrise',34,['0011220033','011223300','2200331122','  11  22 ','   00 11  ']],
  ['The Belt',40,['1122003344','001144220','3442001433',' 2233440 ',' 411  20  ',' 44   00 ']],
  ['Solar Flare',48,['0044551133','223344110','5224001133',' 0055442 ',' 31 00 22 ',' 33 1  0 ','    11    ']]
 ];
 const palette=[
  ['#fff89e','#ffae15','#a83509','★'],['#b6ffff','#1dbbff','#0a3796','◆'],
  ['#ffd2e2','#fc3466','#890d4b','♥'],['#edff82','#72e32f','#136338','✚'],
  ['#ffdcff','#c466ff','#511492','☾'],['#d8fff8','#0ad5b1','#01585c','▲']
 ];
 // Everyone shares the scoreboard. Without the library, the high score lasts for this visit.
 let scores,run;
 try{scores=Scorecade.createScores({game:'violet-orbit-pop',url:'https://scores.shwimp.dev',savedAs:'shwimp-scores:v1',boards:{score:{name:'High Scores'}}})}catch{}
 let canvas,ctx,sky,state,frameId,previous,activePointer,showGuide=true,high=scores?.best('score')||0;
 const get=s=>root.querySelector(s);
 const field=new Map();
 const index=(r,c)=>r*10+c;
 const slot=(r,c)=>({r,c,x:42+44*c+22*(r%2),y:25+38.105*r,id:index(r,c)});
 function neighbors(p){
  const a=[],offset=p.r%2;
  for(const [dr,dc] of [[0,-1],[0,1],[-1,offset-1],[-1,offset],[1,offset-1],[1,offset]]){
   const r=p.r+dr,c=p.c+dc;
   if(r>=0&&c>=0&&c<10-r%2)a.push(slot(r,c));
  }
  return a;
 }
 function linked(seeds,test){
  const seen=new Set(),queue=seeds.slice();
  while(queue.length){
   const p=queue.pop();
   if(!p||seen.has(p.id)||!test(p))continue;
   seen.add(p.id);
   for(const q of neighbors(p))queue.push(field.get(q.id));
  }
  return seen;
 }
 function trace(angle){
  const rad=angle*Math.PI/180,steps=[launch],banks=[];
  let x=launch.x,y=launch.y,dx=Math.sin(rad)*2,dy=-Math.cos(rad)*2;
  const distance=p=>(p.x-x)**2+(p.y-y)**2;
  for(let n=0;n<1200;n++){
   x+=dx;y+=dy;
   if(x<42||x>438){
    banks.push({at:steps.length,pan:x<42?-.62:.62});
    x=2*(x<42?42:438)-x;dx=-dx;
   }
   steps.push({x,y});
   let hit,nearest=43*43;
   for(const p of field.values()){
    const d=distance(p);
    if(d<=nearest){hit=p;nearest=d}
   }
   if(hit||y<=25){
    const options=hit?neighbors(hit):Array.from({length:10},(_,c)=>slot(0,c));
    const end=options.filter(p=>!field.has(p.id)).sort((a,b)=>distance(a)-distance(b))[0];
    if(end)return {steps,end,banks};
   }
  }
  return null;
 }
 function available(){
  // Pick colors with an exposed underside so a buried marble can't stall play.
  const exposed=[...field.values()].filter(p=>neighbors(p).some(q=>q.r>p.r&&!field.has(q.id)));
  const options=[...new Set(exposed.map(p=>p.color))];
  return options[rand(0,options.length-1)];
 }
 function loadLevel(n,score){
  cancelAnimationFrame(frameId);frameId=null;activePointer=null;stopEffects();
  const [title,shots,rows]=levels[n];
  field.clear();run=scores?.start();
  rows.forEach((s,r)=>[...s].forEach((ch,c)=>{
   if(ch!==' ')field.set(index(r,c),{...slot(r,c),color:+ch});
  }));
  state={n,shots,score,angle:0,roundStart:score,streak:0,color:n===2?1:n===1?4:0,next:available(),particles:[]};
  get('.opStage').textContent=(n+1)+' / 3　'+title;
  get('.opCard').hidden=true;
  get('.opShoot').disabled=false;
  message('Aim and fire. Match three of the same kind.');
  draw();
 }
 function message(text){
  get('.opNote').textContent=text;
  get('.opScore').textContent=String(state.score).padStart(6,'0');
  get('.opBest').textContent=String(high).padStart(6,'0');
  get('.opCount').textContent=state.shots;
  get('.opNext').style.backgroundImage=previews[state.next];
  get('.opNext').setAttribute('aria-label','Next symbol '+palette[state.next][3]);
 }
 function finishRound(won){
  const last=won&&state.n===levels.length-1;
  state.over=true;state.particles=[];
  // Every orbit counts, in case you leave after it. The board waits for the end of the game.
  get('score-panel').toggleAttribute('no-scores',!run||won&&!last);
  run?.finish({score:state.score});
  get('.opCard').hidden=false;
  get('.opCard b').textContent=last?'All orbits clear!':won?'Orbit clear!':'Out of orbit!';
  get('.opCard span').textContent=won?state.score+' points':state.shots?'The marbles reached the line.':'You used your last shot.';
  get('.opContinue').textContent=last?'Play Again':won?'Next Orbit':'Try Again';
  state.advance=won;
  get('.opShoot').disabled=true;
  get('.opContinue').focus({preventScroll:true});
  if(won){
   sample('sparkle',{delay:.34,rate:last?1.2:1,volume:.83});
   if(last)sample('sparkle',{delay:.57,rate:1.55,volume:.46});
  }else{
   sample('knock',{delay:.17,rate:.68});
   sample('launch',{delay:.31,rate:.48,volume:.52});
  }
 }
 function land(){
  const s=state,p={...s.flight.end,color:s.color};
  s.flight=null;field.set(p.id,p);
  const group=linked([p],b=>b.color===p.color);
  // With instant moves, leave just enough space to hear the launcher first.
  const delay=reduced()?.09:0;
  let dropped=0;
  if(group.size>=3){
   const detach=(id,fall)=>{
    const b=field.get(id);
    if(!reduced())s.particles.push({...b,fall,age:0,dx:rand(-80,80)});
    field.delete(id);
   };
   group.forEach(id=>detach(id,false));
   const anchored=linked([...field.values()].filter(b=>b.r===0),()=>true);
   for(const id of field.keys())if(!anchored.has(id)){detach(id,true);dropped++}
   s.streak++;
   const gain=group.size*10+dropped*25+20*(s.streak-1);
   s.score+=gain;high=Math.max(high,s.score);
   sample('match',{volume:.74,rate:1+.08*Math.min(5,s.streak-1),delay});
   if(dropped)sample('drop',{rate:1.1-Math.min(dropped,8)*.04,delay:delay+.16});
   message(group.size+' popped'+(dropped?' • '+dropped+' fell':'')+(s.streak>1?' • Chain ×'+s.streak:'')+'　+'+gain);
  }else{
   s.streak=0;
   sample('knock',{rate:1.12,volume:.49,delay});
   message('Try matching a pair, or bank a shot off the wall.');
  }
  if(!field.size||p.r>=12&&field.has(p.id)||!s.shots){finishRound(!field.size);return}
  s.color=[...field.values()].some(b=>b.color===s.next)?s.next:available();
  s.next=available();message(get('.opNote').textContent);
 }
 function visible(){
  return !root.hidden&&!inFinder()&&!frame.inert&&!document.hidden&&!menuSource&&!$('dialog[open]')&&!frame.classList.contains('rolled');
 }
 function tick(time){
  if(root.hidden){frameId=null;return}
  const dt=Math.max(0,Math.min((time-previous)/1000,.04));previous=time;
  if(visible()){
   if(state.flight){
    const flight=state.flight;
    flight.at+=dt*515;
    // Only the moving marble plays a rail hit. Aiming uses the same trace.
    while(flight.banks.length&&flight.at>=flight.banks[0].at){
     const {pan}=flight.banks.shift();
     sample('bank',{pan,rate:pan<0?.97:1.08,volume:.48});
    }
    if(flight.at>=flight.steps.length)land();
   }
   state.particles=state.particles.filter(b=>(b.age+=dt)<(b.fall?.77:.24));
   draw();
  }
  if(state.flight||state.particles.length)frameId=requestAnimationFrame(tick);
  else frameId=null;
 }
 function shoot(){
  if(!state||state.over||state.flight||!visible())return;
  const path=trace(state.angle);
  if(!path)return;
  state.flight={...path,at:0};state.shots--;
  sample('launch',{rate:reduced()?1.4:.96+state.color*.035,volume:reduced()?.4:.55});
  if(reduced()){land();draw();return}
  if(!frameId){previous=performance.now();frameId=requestAnimationFrame(tick)}
 }
 function aim(angle){
  if(state.over||state.flight)return;
  state.angle=Math.max(-72,Math.min(72,angle));draw();
 }
 function point(e){
  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)*width/r.width,y=(e.clientY-r.top)*height/r.height;
  aim(Math.atan2(x-launch.x,Math.max(15,launch.y-y))*180/Math.PI);
 }
 function keyboard(e){
  if(!visible()||state.over||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();aim(state.angle+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?1:3));
  }else if(e.key===' '||e.key==='Enter'&&!e.target.closest('button')){
   if(e.key===' '&&e.target.closest('button')&&!e.target.closest('.opPad'))return;
   e.preventDefault();if(!e.repeat)shoot();
  }
 }
 function help(){
  popup('Orbit Pop','<div class="about">'+icon('popIcon')+'<strong>Orbit Pop • Unofficial</strong></div><p>Drag to aim and release to launch. You can also tap a target, or use the arrow keys and Space. Hold Shift to fine-tune your aim. Bounce shots off the walls.</p><p>Link three or more matching symbols for 10 points each. Loose marbles fall for 25 each. Chain matches for bonuses. Clear all three orbits before you run out of shots or reach the red line.</p><p>The speaker in the menu bar turns sound effects on and off.</p><p>An original school computer game. High scores are public. Everyone can see your name, so don’t use your full name.</p>');
 }
 function restart(){ask('Start over?','Return to the first orbit with a fresh score?','New Game',()=>{loadLevel(0,0);root.focus()})}
 function toggleGuide(){showGuide=!showGuide;get('.opGuide').setAttribute('aria-pressed',String(showGuide));draw()}
 function open(){
  showApp('orbit');
  if(canvas){
   if(!frameId&&(state.flight||state.particles.length)){previous=performance.now();frameId=requestAnimationFrame(tick)}
   return;
  }
  root.innerHTML='<div class="opConsole"><div class="opWell"><canvas width="480" height="600" tabindex="0" aria-label="Aim with left and right. Press Space to launch."></canvas>'+
   '<div class="opCard" hidden><score-panel compact layout="stack" rows="5"><div class="opSays">'+icon('popIcon')+'<b></b><span></span></div><button type="button" slot="after" class="classic primary opContinue" autofocus></button></score-panel></div></div>'+
   '<aside><h2>Orbit<span>POP!</span></h2><div class="opStage"></div>'+
   '<div class="opMeter">SCORE<output class="opScore"></output>BEST<output class="opBest"></output></div>'+
   '<div class="opLoad"><div>NEXT<i role="img" class="opNext"></i></div><div>SHOTS<b class="opCount"></b></div></div>'+
   '<div class="opPad"><button type="button" aria-label="Aim left">◀</button><button type="button" class="opShoot">Fire</button><button type="button" aria-label="Aim right">▶</button></div>'+
   '<button type="button" class="opGuide" aria-pressed="true">Aim Guide</button><button type="button" class="opReset">New Game…</button><button type="button" class="opHelp">How to Play</button></aside></div>'+
   '<div class="opNote" role="status"></div>';
  canvas=get('canvas');ctx=canvas.getContext('2d');sky=makeSky();
  canvas.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||state.over||state.flight)return;
   activePointer=e.pointerId;canvas.setPointerCapture(e.pointerId);point(e);
  });
  canvas.addEventListener('pointermove',e=>{if(e.pointerId===activePointer||e.pointerType==='mouse')point(e)});
  canvas.addEventListener('pointerup',e=>{
   if(e.pointerId!==activePointer)return;
   activePointer=null;point(e);shoot();
  });
  canvas.addEventListener('lostpointercapture',()=>{activePointer=null});
  get('.opContinue').onclick=()=>{
   const n=state.advance?(state.n+1)%3:state.n;
   loadLevel(n,state.advance?(n?state.score:0):state.roundStart);root.focus();
  };
  get('.opHelp').onclick=help;get('.opReset').onclick=restart;get('.opGuide').onclick=toggleGuide;
  get('.opPad button:first-child').onclick=()=>aim(state.angle-3);
  get('.opPad button:last-child').onclick=()=>aim(state.angle+3);
  get('.opShoot').onclick=shoot;
  loadLevel(0,0);
 }
 function makeSky(){
  const sky=document.createElement('canvas');sky.width=width;sky.height=height;
  const c=sky.getContext('2d'),g=c.createLinearGradient(0,0,width,height);
  ['#080927','#211955','#141340','#0a0e2d'].forEach((color,i)=>g.addColorStop(i/3,color));
  c.fillStyle=g;c.fillRect(0,0,width,height);
  for(let i=0;i<186;i++){
   const x=rand(0,width),y=rand(0,height);
   c.fillStyle=['#7a73bc','#dadaff','#535281'][i%3];c.fillRect(x,y,2,2);
   if(!(i%15)){c.fillRect(x-3,y,8,1);c.fillRect(x,y-3,1,8)}
  }
  c.save();c.translate(377,355);c.rotate(-.41);
  const planet=c.createLinearGradient(0,-49,0,49);
  planet.addColorStop(0,'#a08af4');planet.addColorStop(.35,'#784cc0');planet.addColorStop(1,'#271760');
  c.globalAlpha=.55;c.fillStyle=planet;c.beginPath();c.arc(0,0,49,0,Math.PI*2);c.fill();
  c.strokeStyle='#d3adff';c.lineWidth=5;c.beginPath();c.ellipse(0,0,86,13,0,-.97,4.1);c.stroke();c.restore();
  c.fillStyle='#677ee5';c.fillRect(17,0,3,height);c.fillRect(460,0,3,height);
  c.fillStyle='#c4dfff';c.fillRect(18,0,1,height);c.fillRect(461,0,1,height);
  c.setLineDash([8,5]);c.strokeStyle='#f37690';c.lineWidth=2;c.beginPath();c.moveTo(20,465);c.lineTo(460,465);c.stroke();
  return sky;
 }
 const orbs=palette.map(([light,base,shadow,sign])=>{
  const tile=document.createElement('canvas');tile.width=tile.height=46;
  const c=tile.getContext('2d'),shine=c.createRadialGradient(15,10,2,18,19,25);
  shine.addColorStop(0,light);shine.addColorStop(.46,base);shine.addColorStop(.89,shadow);shine.addColorStop(1,base);
  c.fillStyle=shine;c.beginPath();c.arc(23,23,21,0,2*Math.PI);c.fill();c.strokeStyle=light;c.stroke();
  c.font='bold 22px Arial';c.textAlign='center';c.fillStyle=shadow;c.fillText(sign,23,33);c.fillStyle='white';c.fillText(sign,23,31);
  c.beginPath();c.ellipse(13,9,5,2,-.58,0,2*Math.PI);c.fill();return tile;
 });
 const previews=orbs.map(tile=>'url('+tile.toDataURL()+')');
 function marble(p,color,size=46){ctx.drawImage(orbs[color],p.x-size/2,p.y-size/2,size,size)}
 function draw(){
  const s=state;
  ctx.drawImage(sky,0,0);
  for(const b of field.values())marble(b,b.color);
  if(!s.flight&&!s.over&&showGuide){
   const path=trace(s.angle);
   if(path){
    ctx.fillStyle='#ffffdd';
    for(let i=33;i<path.steps.length;i+=8){
     const p=path.steps[i];ctx.fillRect(p.x-1.5,p.y-1.5,3,3);
    }
    ctx.globalAlpha=.5;marble(path.end,s.color);ctx.globalAlpha=1;
   }
  }
  ctx.save();ctx.translate(launch.x,launch.y);ctx.rotate(s.angle*Math.PI/180);
  const steel=ctx.createLinearGradient(-21,0,21,0);
  ['#315284','#74bef4','white','#7c98ed','#142f69'].forEach((c,i)=>steel.addColorStop(i/4,c));
  ctx.fillStyle=steel;ctx.fillRect(-15,-51,30,52);ctx.fillRect(-21,-56,42,11);
  ctx.fillStyle='#ffb62f';ctx.fillRect(-21,-55,42,4);
  ctx.fillStyle=steel;ctx.beginPath();ctx.arc(0,0,32,0,Math.PI*2);ctx.fill();ctx.restore();
  marble(launch,s.flight?s.next:s.color);
  if(s.flight)marble(s.flight.steps[Math.floor(s.flight.at)],s.color);
  for(const b of s.particles){
   const t=b.age;ctx.globalAlpha=Math.max(0,1-t/(b.fall?.77:.24));
   marble({x:b.x+t*b.dx,y:b.y+(b.fall?650*t*t:-22*t)},b.color,b.fall?46:46+t*85);
  }
  ctx.globalAlpha=1;
 }
 return {open,keyboard,help,restart,toggleGuide,guide:()=>showGuide};
})();
