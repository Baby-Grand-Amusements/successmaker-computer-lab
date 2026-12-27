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
 const mac=$('#macShell'),display=$('#macDisplay'),wall=$('.wallpaper');
 const shell=mac.querySelector('svg'),swatches=$('#caseSwatches');
 // First release, translucent plastic, deep edge, underside, desktop picture, optional print.
 const finishes=[
  ['Bondi Blue',1998,'#29b8bd','#08777e','#054557','Surf'],
  ['Blueberry',1999,'#389fff','#1957c1','#0b3270','Oxygen'],
  ['Grape',1999,'#8067d1','#43317e','#2b1a4f','Orbit'],
  ['Strawberry',1999,'#ff748c','#cf2454','#761432','Globes'],
  ['Tangerine',1999,'#ffac32','#ef6207','#913503','Molecules'],
  ['Lime',1999,'#b4e632','#67a610','#336005','Fireflies'],
  ['Graphite',1999,'#838d96','#434d58','#262a30','Glass'],
  ['Indigo',2000,'#4569bf','#1c328d','#0f1a52','Glass'],
  ['Ruby',2000,'#ee334c','#ab0922','#5d061b','Glass'],
  ['Sage',2000,'#9fb99e','#567a65','#354f42','Glass'],
  ['Snow',2000,'#ffffff','#c9d2dd','#818e9c','Glass'],
  ['Blue Dalmatian',2001,'#3c9ee8','#1777cf','#0c4484','Spots','macSpots'],
  ['Flower Power',2001,'#ff81af','#ea4289','#88316e','Flowers','macFlowers']
 ];
 let selected;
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
 function chooseCase(index){
  if(index===selected)return;
  selected=index;
  const [name,year,resin,deep,shade,art,print]=finishes[index];
  // Put the colors on the SVG itself so its serialized zoom image matches.
  for(const surface of [shell,wall]){
   surface.style.setProperty('--resin',resin);
   surface.style.setProperty('--deep',deep);
   surface.style.setProperty('--shade',shade);
  }
  // A new case starts with its own picture. Reloads keep a manual choice.
  wall.dataset.finish=name;
  $('#casePicture').setAttribute('href','#paper'+art);
  if(mode==='off'&&picture!=='Match'){
   picture='Match';saveDesktop();
  }
  syncPicture();
  for(const part of shell.querySelectorAll('[data-print]'))part.setAttribute('fill',print?'url(#'+print+')':'none');
  const bondi=name==='Bondi Blue';
  $('#macTray').setAttribute('display',bondi?'inline':'none');
  $('#macSlot').setAttribute('display',bondi?'none':'inline');
  screen.style.setProperty('--glow',deep);
  $('#caseLabel strong').textContent=name;
  $('#caseLabel span').textContent=year;
  Array.from(swatches.children).forEach((button,i)=>{
   button.setAttribute('aria-checked',i===index);
   button.tabIndex=i===index?0:-1;
  });
  if(mode==='off'){
   saveCaseColor(name);
   mac.querySelector('canvas')?.remove();
   if(!reduced())prepareCase();
  }
 }
 finishes.forEach(([name,year,resin,deep,,,print],i)=>{
  const button=document.createElement('button');
  button.type='button';
  button.setAttribute('role','radio');
  button.setAttribute('aria-label',name);
  button.setAttribute('aria-description','Introduced in '+year);
  button.title=name+' ('+year+')';
  button.style.setProperty('--resin',resin);
  button.style.setProperty('--deep',deep);
  if(print)button.innerHTML='<svg viewBox="0 0 90 90" aria-hidden="true"><rect width="90" height="90" fill="url(#'+print+')"/></svg>';
  button.addEventListener('click',()=>chooseCase(i));
  swatches.append(button);
 });
 const saved=readCaseColor(),initial=finishes.findIndex(([name])=>name===saved);
 chooseCase(initial<0?finishes.findIndex(([name])=>name==='Grape'):initial);
 swatches.addEventListener('keydown',e=>{
  const count=finishes.length;
  const next={ArrowRight:selected+1,ArrowDown:selected+1,ArrowLeft:selected-1,ArrowUp:selected-1,Home:0,End:count-1}[e.key];
  if(e.key==='Escape')key.focus();
  else if(next!==undefined){
   e.preventDefault();
   chooseCase((next+count)%count);
   swatches.children[selected].focus({preventScroll:true});
  }
 });
 // Cache the static case for each camera move. Rasterizing the SVG at
 // the final zoom scale on the first frame is expensive on wide displays.
 async function prepareCase(){
  const finish=selected,drawing=shell.cloneNode(true);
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
   if(finish!==selected||!['off','shutdown'].includes(mode)||mac.querySelector('canvas'))return;
   const layer=document.createElement('canvas');
   layer.width=width;layer.height=height;
   layer.getContext('2d').drawImage(image,0,0);
   mac.prepend(layer);
  }catch{
   // The inline drawing also works for immediate presses or blocked images.
  }
 }
 function restoreDisplay(){
  if(display.parentNode===mac){frame.before(display);restoreIcons()}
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
  if(mode==='off'&&(e.key==='Tab'||swatches.contains(e.target)))return;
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
