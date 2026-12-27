// A little aquarium at classic low resolution. Its second mode lives in Shared.
function drawTank(canvas,interactive){
 const ctx=canvas.getContext('2d'),status=$('#tankStatus'),drop=status.querySelector('button');
 const backdrop=document.createElement('canvas'),bg=backdrop.getContext('2d');
 const still=reduced(),colors=[
  ['#ff9b15','#ffe45c','#c24a14'],['#f45475','#ffb3bf','#af2248'],
  ['#6cd347','#d8fa5b','#167261'],['#936afd','#fc99ee','#5637ab'],
  ['#30c5f4','#adffff','#1471d2']
 ];
 let w,h,frameId,last=0,elapsed=0,pellet,school=[];
 const pixel=(c,x,y,width,height,color)=>{
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),width,height);
 };
 function rock(x,y,r,shades){
  for(let i=-r;i<=r;i++){
   const dx=Math.round(Math.sqrt(r*r-i*i)*1.4);
   pixel(bg,x-dx,y+i,dx*2,1,shades[i<-r*.65?0:i<0?1:2]);
  }
 }
 function landscape(){
  const water=bg.createLinearGradient(0,0,0,h);
  ['#41d9de','#118ace','#0757a0','#192275','#0b103d'].forEach((s,i)=>water.addColorStop(i/4,s));
  pixel(bg,0,0,w,h,water);
  for(let i=0;i<w+75;i+=7){
   const size=2+Math.floor(Math.random()*11);
   for(let y=0;y<h*.84;y++)pixel(bg,i-y*.45,y,size,1,'rgba(176,255,251,'+(1-y/h)*.074+')');
   pixel(bg,i,Math.random()*5,size,1,'#caffffa3');
  }
  for(let i=0;i<w*.55;i++)pixel(bg,Math.random()*w,Math.random()*h,1,1,'#9cefea78');
  function plants(x,y,length,color,light){
   for(let j=0;j<length;j++){
    const k=x+3*Math.sin(x+j/7);
    pixel(bg,k,y-j,3,1,color);pixel(bg,k,y-j,1,1,light);
    if(j%7===0){
     const dir=j%14?1:-1;
     for(let a=0;a<8;a++)pixel(bg,k+a*dir,y-j-a,3,a<6?5:3,color);
    }
   }
  }
  for(let x=0;x<w;x+=5){
   plants(x,h-10,8+Math.floor(9*Math.sin(x/14)+Math.random()*27),'#151d60','#17286d');
  }
  for(let x=0;x<w;x++){
   const y=h-10+Math.round(Math.sin(x/19)*3);
   pixel(bg,x,y,1,18,'#ab604e');pixel(bg,x,y,1,7,'#e59b64');pixel(bg,x,y,1,2,'#f6c582');
  }
  for(let i=0;i<w*.8;i++)pixel(bg,Math.random()*w,h-Math.random()*9,2,1,i%2?'#ffda91':'#894652');
  for(const pos of [.06,.14,.36,.82,.95]){
   const x=pos*w;
   for(let i=-1;i<2;i++)plants(x+i*9,h-9,Math.round((.07+Math.random()*.22)*h),'#167868','#5ac568');
   for(let i=-1;i<2;i++)rock(x+i*9,h-9,3+Math.floor(Math.random()*6),['#94a7c9','#61647e','#343251']);
  }
  const x=Math.round(w*.63),y=h-19;
  pixel(bg,x-17,y-6,35,18,'#542039');pixel(bg,x-15,y-9,31,3,'#542039');
  pixel(bg,x-14,y-7,29,14,'#954729');pixel(bg,x-16,y-5,33,4,'#d47838');
  pixel(bg,x-17,y,35,3,'#391933');
  for(const d of [-13,10]){
   pixel(bg,x+d,y-8,4,19,'#efa33d');pixel(bg,x+d,y-7,2,8,'#ffda57');
  }
  pixel(bg,x-3,y-2,7,7,'#ffdf59');pixel(bg,x,y,1,3,'#6c331d');
  for(const d of [-20,-15,-10,14,21])rock(x+d,h-7,2,['#fff999','#ffd251','#ce7010']);
 }
 function size(){
  const scale=Math.max(1.65,Math.min(innerWidth/245,innerHeight/195,Math.max(innerWidth,innerHeight)/380));
  w=canvas.width=backdrop.width=Math.round(innerWidth/scale);
  h=canvas.height=backdrop.height=Math.round(innerHeight/scale);
  landscape();render();
 }
 const body=[
  '      ..####.....   ',
  '    ..AAABB##....   ',
  '   .AAAYYAAB###..   ',
  '  .AAYYAAYSYAAA##   ',
  ' .AAYYAASSSYAWWAB#  ',
  '.AAYYAASSSYAW##WA#  ',
  '.AAYYAASSSYAW##AA## ',
  ' .AAYYAASSYAWWA###  ',
  '  .BYYAAASYYAAAAB#  ',
  '   .BBYYAAAYYBBB#   ',
  '    .#BBBBBBBB##    ',
  '       #######      '
 ].map(line=>line.replaceAll('.',' '));
 // Outline the left edge, which meets the tail.
 function fish(f,i){
  const [main,bright,dark]=colors[i],x=Math.round(f.x*w),y=Math.round(f.y*h);
  const inks={A:main,Y:bright,S:dark,B:dark,W:'#fff','#':'#101844'};
  ctx.save();ctx.translate(x,y);ctx.scale(f.dir,1);
  const sway=Math.round(2*Math.sin(elapsed*7+i));
  for(let v=-6;v<=6;v++){
   const len=10-Math.abs(v)+sway;
   pixel(ctx,-18-sway,v,len,1,inks['#']);
   if(Math.abs(v)<6)pixel(ctx,-17-sway,v,len-2,1,v<0?bright:dark);
  }
  for(let j=0;j<body.length;j++){
   const line=body[j];
   pixel(ctx,line.search(/\S/)-10,j-6,2,1,inks['#']);
   for(let k=0;k<line.length;k++)if(inks[line[k]])pixel(ctx,k-9,j-6,1,1,inks[line[k]]);
  }
  for(let j=0;j<3;j++)pixel(ctx,-5+j,sway+j,6-j,1,j===0?bright:dark);
  if(f.fed){
   [0b0110110,0b1111111,0b1111111,0b0111110,0b0011100,0b0001000].forEach((row,j)=>{
    for(let k=0;k<7;k++)if(row&(1<<k))pixel(ctx,k-3,j-16,1,1,j===0?'#ffbcc5':'#ff496b');
   });
  }
  ctx.restore();
 }
 function render(){
  ctx.drawImage(backdrop,0,0);
  for(let i=0;i<24;i++){
   const x=w*((i*.389)%1)+2*Math.sin(i+elapsed*2);
   const y=(h-10)-((i*.171+elapsed*(.07+i%3*.015))%1)*(h-10);
   const r=i%3+1;
   pixel(ctx,x-r,y-r,r*2,1,'#b9faff99');pixel(ctx,x-r,y+r,r*2,1,'#9beaee77');
   pixel(ctx,x-r,y-r,1,r*2,'#b9faff66');pixel(ctx,x+r,y-r,1,r*2,'#b9faff66');
   pixel(ctx,x-r+1,y-r+1,1,1,'#efffff');
  }
  if(pellet){
   pixel(ctx,pellet.x*w-2,pellet.y*h-2,5,5,'#84342c');
   pixel(ctx,pellet.x*w-1,pellet.y*h-1,3,3,'#ffdf29');
  }
  school.forEach(fish);
 }
 function update(){
  const n=school.filter(f=>f.fed).length;
  status.querySelector('span').textContent=n===5?'Five happy fish!':n+' of 5 fed • Tap the water or drop food.';
  drop.textContent=n===5?'Play Again':'Drop Food';
 }
 function reset(){
  pellet=null;
  school=colors.map((_,i)=>({x:[.23,.7,.43,.8,.26][i],y:.215+i*.127,dir:i%2?-1:1,fed:false}));
  update();
 }
 function eat(){
  pellet.friend.fed=true;pellet=null;update();sample('bubble',{rate:1.35,delay:still?.1:0});
 }
 function feed(x,y){
  if(school.every(f=>f.fed)){reset();render();return}
  const options=school.filter(f=>!f.fed);
  const dist=f=>Math.hypot(f.x-x,f.y-y);
  const friend=options.sort((a,b)=>dist(a)-dist(b))[0];
  pellet={x:Math.max(.08,Math.min(.92,x)),y:Math.max(.2,Math.min(.8,y)),friend};
  sample('bubble',{rate:.78});
  if(still){eat();render()}
 }
 function animate(now){
  frameId=requestAnimationFrame(animate);
  if(now-last<33)return;
  const dt=Math.min((now-last)/1000,.06);
  last=now;elapsed+=dt;
  school.forEach((f,i)=>{
   if(pellet?.friend===f){
    const dx=(pellet.x-f.x)*w,dy=(pellet.y-f.y)*h,d=Math.hypot(dx,dy);
    if(d<6)eat();
    else{
     if(Math.abs(dx)>1)f.dir=Math.sign(dx);
     const rate=Math.min(1,dt*Math.max(w,h)*.65/d);
     f.x+=dx*rate/w;f.y+=dy*rate/h;
    }
   }else{
    f.x+=f.dir*(12+i*2)*dt/w;
    if(f.x>.94||f.x<.06)f.dir=f.x>.94?-1:1;
    f.y+=(.215+i*.127+.026*Math.sin(elapsed*1.6+i)-f.y)*dt*1.7;
   }
  });
  render();
 }
 function tap(e){feed(e.clientX/innerWidth,e.clientY/innerHeight)}
 function sprinkle(){feed(.2+Math.random()*.6,.26+Math.random()*.47)}
 status.hidden=!interactive;
 reset();size();
 if(interactive){
  canvas.addEventListener('click',tap);
  drop.addEventListener('click',sprinkle);
  drop.focus({preventScroll:true});
 }
 if(!still)frameId=requestAnimationFrame(animate);
 window.addEventListener('resize',size);
 return ()=>{
  cancelAnimationFrame(frameId);
  window.removeEventListener('resize',size);
  canvas.removeEventListener('click',tap);
  drop.removeEventListener('click',sprinkle);
  status.hidden=true;
 };
}
