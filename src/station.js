// App aliases, documents, and common Mac menus.
const schoolLinks=new Map([
 ['#paint','paint'],['#doodle','doodle'],['#day','day'],['#typing','typing'],
 ['#writer','writer'],['#report','bookReport'],['#shared','shared'],['#orbit','orbitPop']
]);
function printSchoolPage(title,selector){
 const source=$(selector);
 if(source)labPrint(title,{text:source.innerText.trim(),source});
}
const schoolActions={
 orbitPop:()=>orbitPop.open(),orbitNew:()=>orbitPop.restart(),orbitGuide:()=>orbitPop.toggleGuide(),
 day:()=>labDay.open(),typing:()=>labDay.open('typing'),dayReset:()=>labDay.reset(),dayPrint:()=>labDay.print(),
 paint:()=>labPaint.open(),doodle:()=>labPaint.open(true),
 paintPrint:()=>labPaint.print(),paintSave:()=>labPaint.save(),paintUndo:()=>labPaint.undo(),
 paintRedo:()=>labPaint.redo(),paintClear:()=>labPaint.clear(),
 writer:()=>labWriter.open(),bookReport:()=>labWriter.open('report'),savedStory:()=>labWriter.open('saved'),
 writerNew:()=>labWriter.open('new'),writerPrint:()=>labWriter.print(),writerSave:()=>labWriter.save(),
 writerExport:()=>labWriter.exportText(),writerAll:()=>labWriter.selectAll(),
 printer:()=>{pauseArcade();labPrinter()},
 schoolHelp:()=>({day:labDay,writer:labWriter,paint:labPaint,orbit:orbitPop})[frame.dataset.app]?.help(),
 shared:()=>directory('shared'),secret:()=>directory('secret'),
 saver:()=>station.aquarium(false),feedFish:()=>station.aquarium(true),
 restart:()=>station.power(true),shutdown:()=>station.power(false)
};
function powerCommands(){
 return [['Aquarium','saver'],['Restart…','restart'],['Shut Down…','shutdown']];
}
function appleCommands(){
 const aboutItem=inFinder()?null:({
  lab:['About SuccessMaker…','about'],reader:['About Accelerated Reader…','ar_about'],arcade:['About the Arcade…','arc_about']
 })[frame.dataset.app];
 return [['About This Computer…','computer'],...(aboutItem?[aboutItem]:[]),null,
  ['Macintosh HD','drive'],['Classroom','folder'],['Lab Day','day'],['Lab Printer…','printer'],null,...powerCommands()];
}
function schoolMenu(app,key){
 const menuByApp={
  orbit:{file:[['New Game…','orbitNew']],edit:[['Show Aim Guide','orbitGuide',orbitPop.guide()]]},
  day:{file:[['Lab Notes','day'],['Typing Practice','typing'],['Print Award…','dayPrint',false,!labDay.complete()]],
       edit:[['Reset Lab Day…','dayReset']]},
  paint:{file:[['Save as PNG…','paintSave'],['Print…','paintPrint']],
         edit:[['Undo','paintUndo',false,$('[data-art=Undo]')?.disabled],['Redo','paintRedo',false,$('[data-art=Redo]')?.disabled],null,['Clear Picture…','paintClear']]},
  writer:{file:[['New','writerNew'],['Save to Desktop','writerSave'],['Download Text…','writerExport'],['Print…','writerPrint']],
          edit:[['Select All','writerAll']]}
 };
 return {
  file:[...menuByApp[app].file,null,['Close Window','closeWindow']],
  edit:menuByApp[app].edit,utility:windowCommands(),
  help:[[apps[app].label+' Help…','schoolHelp',false,false,'F1'],['Finder Help…','finderHelp']]
 }[key];
}

const station=(()=>{
 const screen=$('#powerScreen'),key=$('#powerKey'),card=$('#bootCard'),row=$('#extensions'),tank=$('#fishTank');
 const mac=$('#macShell'),display=$('#macDisplay');
 const surfaces=[$('.system'),desktop,frame,$('#controlStrip')];
 let timer,mode='',returnTo,lastInput=Date.now(),stopTank;
 function cover(state,label){
  if(!mode)returnTo=document.activeElement;
  closeMenu();pauseArcade();stopEffects();
  window.speechSynthesis?.cancel();
  mode=screen.dataset.mode=state;
  screen.hidden=false;
  for(const el of surfaces)el.inert=true;
  row.hidden=card.hidden=state!=='boot';
  tank.hidden=!['saver','feed'].includes(state);
  key.textContent=label;
  key.focus({preventScroll:true});
 }
 // Cache the static case for each camera move. Rasterizing the SVG at
 // the final zoom scale on the first frame is expensive on wide displays.
 async function prepareCase(){
  const drawing=mac.querySelector('svg').cloneNode(true);
  drawing.querySelector('#powerArrow').remove();
  drawing.querySelector('#litSwitch').removeAttribute('display');
  const width=Math.min(1920,Math.max(960,Math.round(mac.clientWidth*Math.max(1.65,devicePixelRatio))));
  const height=Math.round(width*7/8);
  drawing.setAttribute('width',width);
  drawing.setAttribute('height',height);
  const image=new Image();
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(drawing));
  try{
   await image.decode();
   if(!['off','shutdown'].includes(mode)||mac.querySelector('canvas'))return;
   const layer=document.createElement('canvas');
   layer.width=width;layer.height=height;
   layer.getContext('2d').drawImage(image,0,0);
   mac.prepend(layer);
  }catch{
   // The inline drawing also works for immediate presses or blocked images.
  }
 }
 function restoreDisplay(){
  if(display.parentNode===mac)frame.before(display);
 }
 function off(){
  restoreDisplay();
  cover('off','Power On');
  if(!reduced()&&!mac.querySelector('canvas'))prepareCase();
 }
 function finishZoom(){
  screen.classList.remove('entering');
  mac.querySelector('canvas')?.remove();
 }
 mac.addEventListener('animationend',e=>{if(e.target===mac&&e.animationName==='leaveCase')finishZoom()});
 function enterMac(width){
  // The central 448 x 336 portion of the 800-unit case is inside the curved glass.
  const scale=Math.max(screen.clientWidth/448,screen.clientHeight/336)*800/width;
  screen.style.setProperty('--zoom',scale);
  screen.style.setProperty('--start-size',Math.min(.64,width*.38/card.offsetWidth));
  screen.classList.add('entering');
 }
 function wake(){
  if(!mode)return;
  // A browser with audio disabled must not defer the chime to a later click.
  if(mode==='shutdown'||(mode==='boot'&&context&&context.state!=='running'))stopEffects();
  restoreDisplay();
  clearTimeout(timer);
  finishZoom();
  if(stopTank){stopTank();stopTank=null}
  mode='';
  screen.hidden=true;
  for(const el of surfaces)el.inert=false;
  lastInput=Date.now();
  (returnTo?.isConnected&&returnTo!==document.body?returnTo:desktop).focus({preventScroll:true});
 }
 function boot(){
  const width=mode==='off'&&!reduced()?mac.getBoundingClientRect().width:0;
  cover('boot','Skip Startup');
  // Start Web Audio inside the power button or Restart confirmation gesture.
  powerChime(true);
  if(width)enterMac(width);
  row.replaceChildren();
  const parts=[
   ['Starting up…','drive'],['Loading the desktop…','finderFace'],
   ['Checking sound…','speaker'],['Connecting to Lab Printer…','printerIcon'],
   ['Checking classroom software…','folder'],['Ready for class!','dayIcon']
  ];
  let i=0;
  function step(){
   const [message,art]=parts[i++];
   $('#bootStatus').textContent=message;
   row.insertAdjacentHTML('beforeend',icon(art));
   $('.bootMeter i').style.width=Math.round(100*i/parts.length)+'%';
   timer=setTimeout(i===parts.length?wake:step,reduced()?100:390);
  }
  step();
 }
 function shutDown(){
  if(reduced()){off();powerChime(false);return}
  cover('shutdown','Shutting Down…');
  live('Shutting down…');
  const travel=1010;
  // Mount Finder inside the glass at the inverse of the camera zoom.
  // At the first frame both transforms cancel out for a full-size desktop.
  const tubeWidth=mac.clientWidth*.65,tubeHeight=mac.clientWidth*.46;
  const zoom=Math.max(screen.clientWidth/tubeWidth,screen.clientHeight/tubeHeight);
  screen.style.setProperty('--zoom',zoom);
  screen.style.setProperty('--travel',travel+'ms');
  screen.style.setProperty('--fill-x',zoom*tubeWidth/screen.clientWidth);
  screen.style.setProperty('--fill-y',zoom*tubeHeight/screen.clientHeight);
  mac.insertBefore(display,$('#crtLight'));
  prepareCase();
  // Schedule the falling tone in the confirmation gesture for the CRT cutoff.
  powerChime(false,travel/1000);
  timer=setTimeout(off,travel+500);
 }
 function power(restart){
  const verb=restart?'Restart':'Shut Down';
  ask(verb+' the lab Mac?','This only affects the pretend computer. Your work stays in this tab until you reload.',verb,()=>{
   closeWindow();
   if(restart)boot();
   else shutDown();
  });
 }
 function aquarium(feed){
  cover(feed?'feed':'saver',feed?'Back to Finder':'Wake');
  stopTank=drawTank(tank,feed);
 }
 key.addEventListener('click',()=>{
  if(mode==='off')boot();
  else if(mode!=='shutdown')wake();
 });
 function activity(){lastInput=Date.now()}
 document.addEventListener('keydown',e=>{
  activity();
  // The aquarium wakes through the full-screen Wake button's click handler.
  if(!mode||mode==='saver')return;
  if(mode==='off'&&[' ','Enter'].includes(e.key)&&!e.repeat)return;
  if(mode==='feed'&&e.key!=='Escape')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(mode!=='off'&&mode!=='shutdown')wake();
 },true);
 for(const type of ['pointerdown','pointermove','wheel','focusin','visibilitychange'])
  document.addEventListener(type,activity,{passive:true});
 // Leave active programs alone. Only a completely idle desktop goes to sleep.
 setInterval(()=>{
  if(!mode&&frame.hidden&&!reduced()&&!document.hidden&&!menuSource&&!iconDrag&&!$('dialog[open]')&&Date.now()-lastInput>=60000)aquarium(false);
 },2500);
 return {off,power,wake,aquarium};
})();
