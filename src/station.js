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
 const speaker=$('#startupSound');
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
 // Some browsers hold Web Audio until a gesture. Only play while booting,
 // so a later Finder click can never trigger a missed startup sound.
 function endStartupAudio(){
  context?.removeEventListener('statechange',playStartup);
  if(document.activeElement===speaker)key.focus({preventScroll:true});
  speaker.hidden=true;
 }
 function playStartup(){
  if(mode!=='boot'||context.state!=='running')return;
  endStartupAudio();
  powerChime(true);
 }
 speaker.addEventListener('click',audioReady);
 function wake(){
  if(!mode)return;
  if(mode==='boot')endStartupAudio();
  clearTimeout(timer);
  if(stopTank){stopTank();stopTank=null}
  mode='';
  screen.hidden=true;
  for(const el of surfaces)el.inert=false;
  lastInput=Date.now();
  (returnTo?.isConnected&&returnTo!==document.body?returnTo:desktop).focus({preventScroll:true});
 }
 function boot(){
  cover('boot','Skip Startup');
  if(audioReady()){
   context.addEventListener('statechange',playStartup);
   playStartup();
  }
  row.replaceChildren();
  const parts=[
   ['Starting up…','drive'],['Loading the desktop…','finderFace'],
   ['Checking sound…','speaker'],['Connecting to Lab Printer…','printerIcon'],
   ['Checking classroom software…','folder'],['Ready for class!','dayIcon']
  ];
  let i=0;
  function step(){
   const [message,art]=parts[i++];
   // Give an automatically starting context a moment before offering a button.
   if(i===2&&sound&&context?.state==='suspended')speaker.hidden=false;
   $('#bootStatus').textContent=message;
   row.insertAdjacentHTML('beforeend',icon(art));
   $('.bootMeter i').style.width=Math.round(100*i/parts.length)+'%';
   timer=setTimeout(i===parts.length?wake:step,reduced()?100:390);
  }
  step();
 }
 function power(restart){
  const verb=restart?'Restart':'Shut Down';
  ask(verb+' the lab Mac?','This only affects the pretend computer. Your work stays in this tab until you reload.',verb,()=>{
   closeWindow();
   if(restart)boot();
   else{cover('off','Power On');powerChime(false)}
  });
 }
 function aquarium(feed){
  cover(feed?'feed':'saver',feed?'Back to Finder':'Wake');
  stopTank=drawTank(tank,feed);
 }
 key.addEventListener('click',()=>{
  if(mode==='off')boot();
  else wake();
 });
 function activity(){lastInput=Date.now()}
 document.addEventListener('keydown',e=>{
  activity();
  // The aquarium wakes through the full-screen Wake button's click handler.
  if(!mode||mode==='saver')return;
  if(mode==='boot'&&!speaker.hidden&&(e.key==='Tab'||e.target===speaker&&[' ','Enter'].includes(e.key)))return;
  if(mode==='off'&&[' ','Enter'].includes(e.key)&&!e.repeat)return;
  if(mode==='feed'&&e.key!=='Escape')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(mode!=='off')wake();
 },true);
 for(const type of ['pointerdown','pointermove','wheel','focusin','visibilitychange'])
  document.addEventListener(type,activity,{passive:true});
 // Leave active programs alone. Only a completely idle desktop goes to sleep.
 setInterval(()=>{
  if(!mode&&frame.hidden&&!reduced()&&!document.hidden&&!menuSource&&!iconDrag&&!$('dialog[open]')&&Date.now()-lastInput>=60000)aquarium(false);
 },2500);
 return {boot,power,wake,aquarium};
})();
