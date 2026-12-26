let context;
function blip(kind){
 if(!sound)return;
 try{
  context??=new (window.AudioContext||window.webkitAudioContext)();
  if(context.state==='suspended')context.resume();
  const now=context.currentTime;
  const [pitch,end,length,amount]=({start:[495,975,.24,.059],yes:[900,1160,.16,.054],try:[334,220,.14,.042],click:[660,360,.045,.032],drop:[440,296,.18,.054]})[kind];
  const osc=context.createOscillator(),amp=context.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(pitch,now);osc.frequency.exponentialRampToValueAtTime(end,now+length*.45);
  amp.gain.setValueAtTime(.0001,now);amp.gain.exponentialRampToValueAtTime(amount,now+.009);amp.gain.exponentialRampToValueAtTime(.0001,now+length);
  osc.connect(amp).connect(context.destination);osc.start(now);osc.stop(now+length+.01);
 }catch{/* The page also works when audio is unavailable. */}
}
function toggleSound(){
 sound=!sound;
 if(!sound)window.speechSynthesis?.cancel();
 $$('[data-do="sound"]').forEach(b=>{b.setAttribute('aria-pressed',String(sound));b.title=sound?'Turn sound off':'Turn sound on'});

 if(sound)blip('yes');else if(context)context.suspend().catch(()=>{});
 live(sound?'Sound on':'Sound off');
}

// Local Mac-style desktop
const clockStart=Date.now();
let showDate=false;
const schoolTime=()=>new Date(2004,0,22,9,41,Math.floor((Date.now()-clockStart)/1000));
function time(){
 const date=schoolTime();
 const message=date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
 const reading=date.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
 $('#clock').textContent=showDate?message:reading;
 $('#clock').setAttribute('aria-label','Classroom clock, '+reading+', '+message);
}
time();setInterval(time,10000);
function popup(title,html,buttons=[['OK']]){
 $('#dialog-title').textContent=title;
 dialog.querySelector('.message').innerHTML=html;
 const row=dialog.querySelector('.actions');
 row.replaceChildren();
 buttons.forEach(([name,callback],i)=>{
  const b=document.createElement('button');
  b.type='button';b.textContent=name;b.className='classic';
  if(i===buttons.length-1)b.classList.add('primary');
  b.onclick=()=>{dialog.close();callback?.()};
  row.append(b);
 });
 pauseFlight();
 dialog.showModal();
 row.lastElementChild.focus({preventScroll:true});
}
function ask(title,content,label,accept){popup(title,content,[['Cancel'],[label,accept]])}
let offsetX=0,offsetY=0,drag=null;
function place(x=0,y=0){
 const b=frame.getBoundingClientRect();
 const top=$('.system').getBoundingClientRect().bottom;
 if(!b.width)return;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const margin=parseFloat(getComputedStyle(frame).marginRight)||0;
 offsetX=clamp(x,-(window.innerWidth-b.width-margin)/2,(window.innerWidth-b.width+margin)/2);
 offsetY=clamp(y,-(window.innerHeight-top-b.height)/2,(window.innerHeight-top-b.height)/2);
 frame.style.setProperty('--x',Math.round(offsetX)+'px');
 frame.style.setProperty('--y',Math.round(offsetY)+'px');
}
function shade(){
 const y=frame.getBoundingClientRect().top;
 const rolled=frame.classList.toggle('rolled');
 if(rolled)pauseFlight();
 const b=$('#bar [data-do=shade]');
 b.setAttribute('aria-expanded',String(!rolled));
 b.title=rolled?'Roll down window':'Roll up window';b.setAttribute('aria-label',b.title);
 place(offsetX,offsetY+y-frame.getBoundingClientRect().top);
}
function zoom(){
 if(frame.classList.contains('rolled'))shade();
 const on=frame.classList.toggle('zoom');
 $('#bar [data-do=zoom]').setAttribute('aria-pressed',String(on));
 place();
}
const bar=$('#bar');
bar.addEventListener('pointerdown',e=>{
 if(e.target.closest('button')||e.button!==0||document.body.classList.contains('compact'))return;
 drag=[e.clientX-offsetX,e.clientY-offsetY];bar.setPointerCapture(e.pointerId);
});
bar.addEventListener('pointermove',e=>{if(drag)place(e.clientX-drag[0],e.clientY-drag[1])});
bar.addEventListener('lostpointercapture',()=>drag=null);
bar.addEventListener('dblclick',e=>{if(!e.target.closest('button'))shade()});
function layout(){
 document.body.classList.toggle('compact',innerWidth<=690&&innerHeight>=innerWidth);
 place();closeMenu();
}
window.addEventListener('resize',layout);
let menuSource=null;
function closeMenu(focus=false){
 if(!menuSource)return;
 menuSource.setAttribute('aria-expanded','false');
 if(focus)menuSource.focus();
 menu.hidden=true;menuSource=null;
}
function openMenu(source,keyboard=false){
 pauseFlight();closeMenu();menuSource=source;source.setAttribute('aria-expanded','true');
 menu.replaceChildren();
 menuItems(source.dataset.menu).forEach(item=>{
  if(!item){menu.append(document.createElement('hr'));return}
  const [text,action,checked,disabled,shortcut]=item;
  const b=document.createElement('button');b.type='button';b.dataset.do=action;
  b.textContent=text;if(checked)b.dataset.check='✓';b.disabled=!!disabled;
  if(shortcut){const k=document.createElement('kbd');k.textContent=shortcut;b.append(k)}
  menu.append(b);
 });
 menu.hidden=false;
 menu.style.left=Math.max(0,Math.min(source.getBoundingClientRect().left,innerWidth-menu.offsetWidth-1))+'px';
 if(keyboard)menu.querySelector('button:enabled')?.focus();
}
const sources=$$('[data-menu]');
sources.forEach(b=>{
 b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','menu');
 b.addEventListener('click',e=>{if(b!==menuSource)openMenu(b,e.detail===0);else closeMenu()});
 b.addEventListener('pointerenter',e=>{if(menuSource&&e.pointerType==='mouse'&&b!==menuSource)openMenu(b)});
});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-menu],#menu'))closeMenu()});
document.addEventListener('focusin',e=>{if(!e.target.closest('[data-menu],#menu'))closeMenu()});
