// Paint keeps the class sketch and the visitor's own page in separate sketchbooks.
const labPaint=(()=>{
 const root=$('#paintApp'), W=768,H=480;
 const colors=[
  ['Black','#141421'],['Brown','#934823'],['Red','#e71731'],['Orange','#ff8116'],['Yellow','#ffe324'],
  ['Green','#179547'],['Teal','#068c98'],['Blue','#194fd9'],['Purple','#7629b8'],['Berry','#a61760'],
  ['White','#ffffff'],['Gray','#888894'],['Salmon','#ff837e'],['Peach','#ffca95'],['Cream','#fff5b5'],
  ['Lime','#96e549'],['Mint','#6bffd4'],['Sky','#70ceff'],['Lilac','#c2a0ff'],['Pink','#ff87cb']
 ];
 const tools={
  Pencil:'<path fill="#ffbe26" d="M2 22l2-7L17 2l5 5L9 20z"/><path fill="#fc94b3" d="M14 5l3-3 5 5-3 3z"/><path fill="#ffe2c2" d="M2 22l2-7 5 5z"/><path d="M2 22l1-3 2 2zM7 15l8-8M12 7l5 5"/>',
  Brush:'<path fill="#e94729" d="M7 15L18 2Q23-1 22 5L11 17z"/><path fill="#bbb" d="M6 15l5-6 5 5-6 5z"/><path fill="#613921" d="M11 17Q12 24 1 22Q3 21 4 16Q7 11 11 17Z"/><path fill="#3099f3" d="M1 22l3-5 4 4z"/>',
  Rainbow:'<path d="M2 16a10 10 0 1 1 20 0" stroke="#e33139" stroke-width="3"/><path d="M5 16a7 7 0 1 1 14 0" stroke="#f59d00" stroke-width="3"/><path d="M8 16a4 4 0 1 1 8 0" stroke="#2aa45d" stroke-width="3"/><path fill="#bde1ff" d="M4 15q-6 2-2 5h6q5-2 0-5Q6 11 4 15ZM16 15q-6 2-2 5h7q4-2-1-5Q18 11 16 15Z"/>',
  Spray:'<path fill="#9294bc" d="M3 9l3-3v-4h5v4l3 3v13H3z"/><path fill="#43c5c9" d="M3 10h11v10H3z"/><path d="M6 6h5m3-2h1m2 1h1m2 2h1m-2-5h1m-4 6h1m4 3h1m-5 1h1m3-8h1" stroke-width="2"/>',
  Fill:'<path fill="#aaaac4" d="M2 14L13 3l8 8-11 11z"/><path fill="#7482ff" d="M2 14h16l-8 8Z"/><path d="M9 10Q10-5 16 5" stroke-width="2"/><path fill="#2045e4" d="M21 13Q15 22 21 21Q26 21 21 13Z"/>',
  Eraser:'<path fill="#ff91ad" d="M2 14L13 3l9 8-10 10H9z"/><path fill="#74b9ee" d="M8 8l5-5 9 8-5 5z"/><path d="M13 21H22M16 18h2m2-2h1"/>'
 };
 const svg=art=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#161424" stroke-width="1.3" shape-rendering="crispEdges">'+art+'</svg>';
 const stamps=['Saturn','Cat','Sunflower','Saucer','Pizza','Star','Robot','Heart'];
 const sizes=['Small','Medium','Large'];
 let tool='Brush',color=0,size=1,seal=0,sheet,canvas,ctx,pointer=null,point,penDown=false;
 const pages=[],pictures=[];
 const btn=(kind,id,label,body)=>'<button type="button" data-'+kind+'="'+id+'" title="'+label+'" aria-label="'+label+'">'+body+'</button>';
 function setup(){
  for(const name of stamps){
   const pic=document.createElement('canvas');
   pic.width=pic.height=96;
   const p=pic.getContext('2d');
   p.scale(2,2);p.lineWidth=1.8;p.lineJoin='round';p.strokeStyle='#241933';
   paintStamp(p,name);pictures.push(pic);
  }
  root.innerHTML='<div class="artRack">'+
   '<div class="artTools" role="group" aria-label="Tools">'+Object.entries(tools).map(([id,pic])=>btn('tool',id,id,svg(pic)+'<span>'+id+'</span>')).join('')+'</div>'+
   '<div class="artSizes" role="group" aria-label="Size">'+sizes.map((s,i)=>btn('size',i,s,'<i style="width:'+(4+i*5)+'px"></i>')).join('')+'</div>'+
   '<div class="artColors" role="group" aria-label="Colors">'+colors.map(([name,hex],i)=>btn('color',i,name,'<i style="background:'+hex+'"></i>')).join('')+'</div></div>'+
   '<div class="artBoard"><div><canvas width="'+W+'" height="'+H+'" tabindex="0" aria-label="Drawing paper. Drag to draw, or use the arrow keys and hold Space."></canvas><i hidden></i></div></div>'+
   '<div class="artBottom"><div class="artStamps" role="group" aria-label="Stamps">'+stamps.map((s,i)=>btn('stamp',i,s+' stamp','<img src="'+pictures[i].toDataURL()+'" width="30" height="30" alt="">')).join('')+'</div>'+
   '<div class="artJobs">'+['Undo','Redo','Clear','Save PNG','Print','Help'].map(name=>btn('art',name,name,name)).join('')+'</div></div>'+
   '<div class="artStatus"><b></b><span role="status"></span><small>768 × 480</small></div>';
  canvas=root.querySelector('canvas');ctx=canvas.getContext('2d',{alpha:false});
  ctx.lineJoin=ctx.lineCap='round';
  canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0||pointer!==null||penDown)return;
   pointer=e.pointerId;canvas.setPointerCapture(pointer);canvas.focus({preventScroll:true});
   root.querySelector('.artBoard i').hidden=true;
   begin(coords(e));
  });
  canvas.addEventListener('pointermove',e=>{
   if(pointer===e.pointerId)extend(coords(e));
  });
  const end=e=>{if(pointer===e.pointerId)pointer=null};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,end);
  canvas.addEventListener('blur',()=>{penDown=false;root.querySelector('.artBoard i').hidden=true});
  canvas.addEventListener('blur',()=>{penDown=false});
  canvas.addEventListener('keydown',keyboardDraw);
  canvas.addEventListener('keyup',e=>{if(e.key===' ')penDown=false});
 }
 function open(doodle=false){
  if(!canvas)setup();
  if(sheet)sheet.image=snapshot();
  const id=doodle?1:0;
  sheet=pages[id]??={name:doodle?'Untitled 3':'Untitled',undo:[],redo:[]};
  if(sheet.image){ctx.putImageData(sheet.image,0,0);sheet.image=null}
  else{blank();if(doodle)schoolSketch()}
  pointer=null;penDown=false;point=[W/2,H/2];
  root.querySelector('.artBoard i').hidden=true;
  showApp('paint');
  const label=sheet.name+' – Computer Lab Paint';
  $('#bar h1').textContent=label;frame.setAttribute('aria-label',label);
  update();
 }
 function update(){
  const pressed=(group,value)=>root.querySelectorAll('[data-'+group+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[group]===String(value))));
  pressed('color',color);pressed('tool',tool);pressed('size',size);pressed('stamp',tool==='Stamp'?seal:-1);
  root.querySelector('[data-art=Undo]').disabled=!sheet.undo.length;
  root.querySelector('[data-art=Redo]').disabled=!sheet.redo.length;
  root.querySelector('.artStatus b').textContent=tool==='Stamp'?stamps[seal]+' stamp':tool;
  root.querySelector('.artStatus span').textContent=tool==='Fill'?'Click inside a shape to fill with '+colors[color][0]+'.':
   tool==='Stamp'?'Click on the paper to stamp.':tool==='Rainbow'?'Drag to paint a rainbow trail.':tool==='Eraser'?'Drag to rub out marks.':
   colors[color][0]+' • '+sizes[size]+' — Drag on the paper to draw.';
 }
 const snapshot=()=>ctx.getImageData(0,0,W,H);
 function checkpoint(){
  if(sheet.undo.length===12)sheet.undo.shift();
  sheet.undo.push(snapshot());sheet.redo.length=0;update();
 }
 function restore(from,to){
  if(!from.length||pointer!==null||penDown)return;
  to.push(snapshot());ctx.putImageData(from.pop(),0,0);update();
 }
 function undo(){restore(sheet.undo,sheet.redo)}
 function redo(){restore(sheet.redo,sheet.undo)}
 function blank(){ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H)}
 function clear(){ask('Clear Picture?', 'Erase the whole page? You can undo this.', 'Clear',()=>{checkpoint();blank()})}
 function print(){labPrint(sheet.name,{image:canvas.toDataURL()})}
 function save(){
  const a=document.createElement('a');
  a.href=canvas.toDataURL();a.download=sheet.name+'.png';a.click();
  root.querySelector('.artStatus span').textContent='Saving a copy as '+a.download;
 }
 function help(){
  popup('Computer Lab Paint','<p>Choose a tool, dot size and color. Drag across the paper to draw. Try Rainbow for a trail of color, or click a stamp below and press it onto the page.</p><p>With the paper focused, move with the arrows and hold Space to draw. Undo and Redo remember the last 12 changes.</p><p>Save PNG downloads your picture. Closing the window keeps it here until you reload.</p>');
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||pointer!==null||penDown)return;
  blip('click');
  const d=b.dataset;
  if(d.art)return ({Undo:undo,Redo:redo,Clear:clear,'Save PNG':save,Print:print,Help:help})[d.art]();
  if(d.tool)tool=d.tool;
  if(d.size)size=+d.size;
  if(d.stamp){seal=+d.stamp;tool='Stamp'}
  if(d.color){color=+d.color;if(['Stamp','Rainbow','Eraser'].includes(tool))tool='Brush'}
  update();
 });
 root.addEventListener('keydown',e=>{
  if(!e.metaKey&&!e.ctrlKey)return;
  const run={s:save,z:e.shiftKey?redo:undo,y:redo}[e.key.toLowerCase()];
  if(run){e.preventDefault();if(!e.repeat)run()}
 });
 function keyboardDraw(e){
  if(pointer!==null||e.metaKey||e.ctrlKey||e.altKey)return;
  const move={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(!move&&e.key!==' ')return;
  e.preventDefault();
  if(move){
   const at=point.map((v,i)=>Math.min((i?H:W)-1,Math.max(0,v+move[i]*(e.shiftKey?1:6))));
   if(penDown)extend(at);else point=at;
  }else if(!penDown){penDown=true;begin(point)}
  const cross=root.querySelector('.artBoard i');cross.hidden=false;
  cross.style.left=point[0]*100/W+'%';cross.style.top=point[1]*100/H+'%';
 }
 function coords(e){
  const r=canvas.getBoundingClientRect();
  return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];
 }
 function begin(at){
  point=at;checkpoint();
  const [x,y]=point;
  if(tool==='Stamp'){
   const side=[40,68,96][size];
   ctx.drawImage(pictures[seal],x-side/2,y-side/2,side,side);sample('knock',{rate:.85});
  }else if(tool==='Fill')fill(Math.floor(x),Math.floor(y));
  else extend(at);
  if(tool!=='Eraser')labEarn('paint');
 }
 function extend(at){
  const [x,y]=at,[px,py]=point;point=at;
  const width=[5,12,26][size];
  if(tool==='Stamp'||tool==='Fill')return;
  if(tool==='Rainbow'||tool==='Spray'){
   const n=Math.max(1,Math.ceil(Math.hypot(x-px,y-py)/3));
   for(let i=1;i<=n;i++){
    const a=px+(x-px)*i/n,b=py+(y-py)*i/n;
    if(tool==='Rainbow'){
     const bands=['#e32245','#f88619','#ffe342','#4ac543','#10a4f9','#833cbe'];
     bands.forEach((c,j)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(a,b+(j-2.5)*width/3,width*.24+.5,0,Math.PI*2);ctx.fill()});
    }else{
     ctx.fillStyle=colors[color][1];
     for(let j=0;j<width;j++){
      const angle=Math.random()*2*Math.PI,r=Math.random()*width*1.5;
      ctx.fillRect(Math.floor(a+Math.sin(angle)*r),Math.floor(b+Math.cos(angle)*r),2,2);
     }
    }
   }
   return;
  }
  ctx.lineWidth=tool==='Pencil'?[1,2,4][size]:tool==='Eraser'?width*2:width;
  ctx.strokeStyle=tool==='Eraser'?'#ffffff':colors[color][1];
  ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x===px&&y===py?x+.01:x,y);ctx.stroke();
 }
 function fill(x,y){
  if(x<0||y<0||x>=W||y>=H)return;
  const image=snapshot(),pixels=new Uint32Array(image.data.buffer),start=y*W+x,old=pixels[start];
  ctx.fillStyle=colors[color][1];ctx.fillRect(x,y,1,1);
  const ink=new Uint32Array(ctx.getImageData(x,y,1,1).data.buffer)[0];
  if(ink===old)return;
  // Mark each queued pixel on entry so the queue never exceeds one sheet.
  const stack=new Uint32Array(pixels.length);
  let n=0;
  const mark=i=>{if(pixels[i]===old){pixels[i]=ink;stack[n++]=i}};
  mark(start);
  while(n){
   const i=stack[--n];
   if(i%W)mark(i-1);
   if(i%W!==W-1)mark(i+1);
   mark(i-W);mark(i+W);
  }
  ctx.putImageData(image,0,0);
 }
 function paintStamp(p,name){
  function shape(d,ink){
   const path=typeof d==='string'?new Path2D(d):d;
   if(ink){p.fillStyle=ink;p.fill(path)}
   p.stroke(path);
  }
  function oval(x,y,r,s,ink){
   const a=new Path2D();a.ellipse(x,y,r,s,0,0,7);shape(a,ink);
  }
  const yellow='#ffdb28',coral='#ff485f',night='#241933',mint='#7fe55e';
  function face(x,y){
   for(const side of [-1,1])oval(x+side*4,y,1,1.5,night);
   shape('M'+(x-3)+' '+(y+3)+'q3 4 6 0');
  }
  switch(name){
   case 'Saturn':
    p.translate(24,24);p.rotate(-.4);oval(0,0,16,16,'#a288ef');
    shape('M-12 -10Q0 -4 12 -10M-12 10Q0 14 12 10');
    shape('M-16 -5Q-35 6 0 6Q35 6 16 -5L16 -2Q24 2 0 2Q-24 2 -16 -2Z',yellow);break;
   case 'Cat':
    shape('M5 24L7 4L17 13Q24 10 31 13L41 4L43 24Q45 42 24 42Q3 42 5 24Z','#ffa141');
    shape('M19 12l2 6M25 12v7M31 13l-2 5M12 29L1 26M12 32L1 34M36 29L47 26M36 32L47 34');
    for(const i of [16,32])oval(i,25,2,3,night);
    shape('M20 28h8l-4 4Z','#ffbbdd');shape('M17 34q4 3 7-2q3 5 7 2');break;
   case 'Sunflower':
    p.translate(24,24);
    for(let i=0;i<8;i++){p.rotate(Math.PI/4);oval(0,-15,6,8,yellow)}
    oval(0,0,11,11,'#ff9249');face(0,-2);break;
   case 'Saucer':
    oval(24,23,14,16,'#acf6ff');oval(24,22,9,9,mint);face(24,19);
    oval(24,28,22,8,'#b9b7ec');
    for(const i of [11,24,37])oval(i,29,2,2,coral);break;
   case 'Pizza':
    shape('M5 11Q24 -1 43 11L24 45Z',yellow);
    shape('M5 16Q24 5 43 16Q49 9 41 7Q24 -1 7 7Q0 9 5 16Z','#c97632');
    for(const [x,y] of [[16,20],[30,18],[24,30]])oval(x,y,4,4,coral);break;
   case 'Star':
    shape('M24 2L30 16L46 18L34 29L37 44L24 36L10 44L13 29L2 18L18 16Z',yellow);face(24,23);break;
   case 'Robot':
    shape('M24 12V5M4 19H44V31H4Z','#9f93d8');oval(24,5,3,3,coral);
    shape('M8 12H40V40H8Z','#69d7ff');
    for(const x of [17,31])oval(x,22,4,4,yellow);
    shape('M16 30H32V35H16ZM21 30v5M27 30v5','#fff');break;
   case 'Heart':
    shape('M24 43C-17 16 11 -7 24 13C37 -7 65 16 24 43Z',coral);
    p.strokeStyle='white';p.lineWidth=3;shape('M9 18Q10 10 16 12');break;
  }
 }
 function schoolSketch(){
  // A previous classmate's dream school bus, left on the drive.
  ctx.save();
  const ink='#302451',blue='#1374d5',grass='#75ce53',yellow='#ffdb28';
  function line(d,c,w=4,fill){
   const path=new Path2D(d);
   if(fill){ctx.fillStyle=fill;ctx.fill(path)}
   ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke(path);
  }
  function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill()}
  function words(s,x,y,h,c){
   ctx.font='bold '+h+'px "Comic Sans MS", Chalkboard, sans-serif';ctx.fillStyle=c;
   for(let i=0;i<s.length;i++){
    ctx.save();ctx.translate(x,y+Math.sin(i*12)*3);ctx.rotate(Math.sin(i*7)*.12);
    ctx.fillText(s[i],0,0);ctx.restore();x+=ctx.measureText(s[i]).width+1;
   }
  }
  ctx.fillStyle='#a4e5ff';ctx.fillRect(0,0,W,H);
  ['#fc5362','#ff993d',yellow,'#75ce53','#5291ff','#a378ed'].forEach((c,i)=>line('M-15 266Q102 '+(-205+i*45)+' 388 270',c,17));
  for(let i=0;i<12;i++){
   ctx.save();ctx.translate(681,82);ctx.rotate(i*Math.PI/6);line('M55 0L73 2','#ff9335',7);ctx.restore();
  }
  dot(681,82,47,yellow);dot(663,76,5,ink);dot(698,76,5,ink);line('M657 91Q680 117 704 89',ink);
  line('M-5 246Q157 144 359 280Q500 175 780 244V489H-5Z','#40a456',7,grass);
  line('M-20 475L794 363','#838492',135);
  for(let i=0;i<9;i++)line('M'+i*99+' '+(475-i*13.5)+'l45 -7',yellow,7);
  line('M16 324L27 202L125 137L229 204L234 326Z',ink,4,'#f58461');
  line('M9 202L124 123L247 203Z',ink,5,'#d54254');dot(124,166,20,'white');line('M124 151v15l11 7',ink);
  line('M98 323L98 262H154V325M126 263V324',ink,4,blue);
  for(const x of [34,178]){ctx.save();ctx.translate(x,256);line('M0 0H38V45H0ZM19 0V45M0 22H38',ink,4,'#adf8ff');ctx.restore()}
  words('SCHOOL',61,241,28,ink);
  // A kid, her backpack and a saucer under a glass bubble.
  line('M303 256Q293 106 436 114Q565 120 558 244Z',blue,6,'#edffff');
  line('M378 247Q357 195 390 197H442L454 250Z',ink,5,'#f5616b');
  line('M404 247Q405 194 430 200Q454 195 460 248Z',ink,5,'#a488ed');
  line('M443 223L476 219L489 186M489 186l-5 -8M489 186l5 -10M489 186l10 -2',ink);
  dot(428,168,33,ink);dot(461,149,13,ink);dot(394,149,13,ink);dot(430,175,27,'#d4955d');
  dot(421,171,4,ink);dot(441,171,4,ink);line('M419 183Q431 195 443 181',ink,3);
  line('M354 158Q330 177 331 210','white',12);
  line('M245 263Q372 195 603 237Q711 264 551 310Q329 349 245 279Z',ink,6,'#988cda');
  line('M248 264Q411 305 648 256',ink);
  for(let i=0;i<7;i++)dot(306+i*48,277+Math.sin(i*.55)*16,9,i%2?'#f85268':yellow);
  for(let i=0;i<4;i++)line('M'+(356+50*i)+' 338l-24 39','#fff949',8);
  words('MY RIDE',283,70,43,ink);line('M509 68Q597 85 582 159l-18 -30M582 159l24 -26',ink,6);
  words('beep!',560,212,29,'#e4285d');
  ctx.drawImage(pictures[5],262,143,45,45);ctx.drawImage(pictures[2],671,264,55,55);
  ctx.drawImage(pictures[7],625,417,44,44);words('Maya',671,448,23,ink);
  ctx.restore();
 }
 return {open,print,save,undo,redo,clear,help};
})();
