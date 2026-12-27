// One foreground window. App sessions and window positions live only in this tab.
const desktop=$('.desktop'),finderWindow=$('#finderWindow');
const apps={
 lab:{node:scene,controls:foot,label:'SuccessMaker',art:'app',action:'open'},
 reader:{node:readerNode,controls:readerFoot,label:'Accelerated Reader',art:'readerBook',action:'reader'},
 arcade:{node:arcadeNode,controls:arcadeFoot,label:'Cool Math Games',art:'arcIcon',action:'arcade'},
 day:{node:$('#dayApp'),label:'Lab Day',art:'dayIcon',action:'day'},
 paint:{node:$('#paintApp'),label:'Computer Lab Paint',art:'paintBox',action:'paint'},
 writer:{node:$('#writerApp'),label:'SimpleText',art:'writerIcon',action:'writer'},
 orbit:{node:$('#orbitApp'),label:'Orbit Pop',art:'popIcon',action:'orbitPop'},
 finder:{node:finderWindow,label:'Finder',art:'finderFace'}
};
let selectedIcon=null,folderName='folder';
const inFinder=()=>frame.hidden||frame.dataset.app==='finder'||frame.classList.contains('inactive');
function setFront(active){
 const app=apps[frame.dataset.app];
 const inactive=!!app&&!active;
 if(inactive&&!frame.classList.contains('inactive'))pauseArcade();
 frame.classList.toggle('inactive',inactive);
 const front=inFinder()?apps.finder:app;
 if($('#appmenu span').textContent===front.label)return;
 $('#appmenu span').textContent=front.label;
 $('#appmenu use').setAttribute('href','#'+front.art);
 $('[data-menu=utility]').textContent=front===apps.finder?'View':front===apps.reader?'Commands':'Window';
 $('[data-menu=special]').hidden=front!==apps.finder;
}
function rememberWindow(){
 const app=apps[frame.dataset.app];
 if(!app)return;
 stopEffects();
 if(playing)login();
 if(arcadeActive())pauseArcade();
 window.speechSynthesis?.cancel();
 if(frame.classList.contains('rolled'))shade();
 app.position=frame.classList.contains('zoom')?normalPosition:[offsetX,offsetY];
 app.zoom=frame.classList.contains('zoom');
}
function showApp(key){
 rememberWindow();
 selectIcon(null);
 const app=apps[key];
 for(const [id,{node,controls}] of Object.entries(apps)){
  node.hidden=id!==key;
  if(controls)controls.hidden=node.hidden;
 }
 frame.dataset.app=key;
 frame.hidden=false;
 const title=key==='finder'?folderTitle():['day','paint','writer'].includes(key)?app.label:app.label+(key==='reader'?' Student':'')+' • Unofficial Demo';
 $('#bar h1').textContent=title;
 if(key==='finder')$('#bar h1').insertAdjacentHTML('afterbegin',icon(['secret','shared'].includes(folderName)?'folder':folderName));
 frame.setAttribute('aria-label',title);
 setFront(true);
 normalPosition=app.position||[0,0];
 setZoom(!!app.zoom);
 place(...(app.zoom?[0,0]:normalPosition));
 app.node.focus({preventScroll:true});
}
function closeWindow(){
 const wasOpen=!frame.hidden;
 rememberWindow();
 if(arcadeActive()){
  arcade.page='home';arcade.back=[];arcade.forward=[];
 }
 frame.hidden=true;
 for(const {node,controls} of Object.values(apps)){
  node.hidden=true;
  if(controls)controls.hidden=true;
 }
 delete frame.dataset.app;
 selectIcon(null);setZoom(false);setFront(false);
 desktop.focus({preventScroll:true});
 if(wasOpen){
  if(location.hash)history.replaceState(null,'','#desktop');
  sample('tap',{rate:.68,volume:.32});live('Finder desktop');
 }
}
function windowCommands(){
 return [['Zoom Window','zoom',frame.classList.contains('zoom')],[frame.classList.contains('rolled')?'Roll Down Window':'Roll Up Window','shade'],['Center Window','center']];
}
const folders={
 drive:['Macintosh HD'],folder:['Classroom','drive'],trash:['Trash'],shared:['Shared','drive'],secret:['DO NOT OPEN','shared']
};
const folderTitle=()=>folders[folderName][0];
function directory(which){
 folderName=which;
 const item=(id,art,name,kind)=>button(id,icon(art)+'<span>'+name+'</span><small>'+kind+'</small>','item','aria-pressed="false"');
 const contents=which==='trash'?[]:which==='secret'?[
  item('feedFish','fishIcon','Feed the Fish','Application')
 ]:which==='shared'?[
  item('doodle','doodleIcon','Untitled 3','Painting'),
  item('bookReport','paperIcon','Book Report FINAL','Document'),
  item('secret','folder','DO NOT OPEN','Folder')
 ]:which==='drive'?[
  item('folder','folder','Classroom','Folder'),
  item('shared','folder','Shared','Folder'),
  item('printer','printerIcon','Lab Printer','Printer'),
  item('finderHelp','reading','Read Me','Document')
 ]:[
  item('open','app','SuccessMaker','Application'),
  item('reader','readerBook','Accelerated Reader','Application'),
  item('arcade','arcIcon','Cool Math Games','Application'),
  item('day','dayIcon','Lab Day','Application'),
  item('paint','paintBox','Computer Lab Paint','Application'),
  item('writer','writerIcon','SimpleText','Application'),
  item('orbitPop','popIcon','Orbit Pop','Game'),
  item('typing','keysIcon','Typing Practice','Activity'),
  item('sources','reading','References','Document')
 ];
 finderWindow.classList.toggle('asList',listView);
 const parent=folders[which][1];
 finderWindow.innerHTML='<div class="finderStatus">'+(parent?button(parent,'▲ '+folders[parent][0],'upFolder','title="Go to enclosing folder"'):icon(which))+
  '<span>'+contents.length+(contents.length===1?' item':' items')+'</span><span>'+(which==='trash'?'Trash is empty':'3.4 GB available')+'</span></div>'+
  '<div class="listing" role="group" aria-label="'+folderTitle()+'">'+contents.join('')+'</div>';
 showApp('finder');live(folderTitle()+', '+contents.length+' items');
}
function finderHelp(){
 popup('Finder Help','<div class="about">'+icon('finderFace')+'<strong>Maple Grove Computer Lab</strong></div><p>Click once to select an icon. Double-click or double-tap to open it. You can also use the arrow keys and Return.</p><p>Drag icons to arrange the desktop. This browser remembers their places. Use Edit → Undo Move to take back the last drag or Special → Clean Up Desktop to reset the arrangement.</p><p>Drag the title bar to move a window or double-click it to roll it up. The box on the left closes the window. Reopen a lesson or game to continue.</p><p>Use the little monitor on the Control Strip to change the picture. Special → Match iMac Color restores the matching design. This browser remembers the case, picture, sound, clock, Control Strip and folder view.</p><p>Open Lab Day for Ms. Reed’s notes. Lab Day marks and fictional student scores stay in this browser when storage is available. Reset them separately in Lab Day, SuccessMaker’s Report or Reader’s Student Record. Reloading clears your other work.</p><p>Try the Apple menu for the aquarium and power controls. Look in Macintosh HD → Shared to see what the last class left behind.</p>');
}
function finderMenu(key){
 const selected=!!selectedIcon;
 return {
  file:[['Open','openIcon',false,!selected,'⌘O'],['Get Info…','iconInfo',false,!selected,'⌘I'],null,['Close Window','closeWindow',false,frame.hidden]],
  edit:[['Undo Move','undoIcon',false,!lastMove],['Deselect','deselect',false,!selected,'Esc']],
  utility:[...(!finderWindow.hidden?[['as Icons','asIcons',!listView],['as List','asList',listView],null]:[]),
   ...(frame.hidden?[['Open Classroom','folder'],['Clean Up Desktop','tidy']]:windowCommands())],
  special:[['Clean Up Desktop','tidy'],['Change Desktop Color','appearance'],['Match iMac Color','matchCase',picture==='Match'],null,['Sound','sound',sound],['Control Strip','foldStrip',!folded],null,...powerCommands()],
  help:[['Finder Help…','finderHelp',false,false,'F1'],['Historical References…','sources']]
 }[key];
}
function selectIcon(b){
 if(selectedIcon===b)return;
 selectedIcon?.setAttribute('aria-pressed','false');
 selectedIcon=b;
 if(b){
  b.setAttribute('aria-pressed','true');
  b.focus({preventScroll:true});
  live(b.querySelector('span').innerText+' selected');
 }
}
function iconInfo(){
 if(!selectedIcon)return;
 const item=selectedIcon,label=item.getAttribute('aria-label')||item.querySelector('span').innerText;
 const kind=item.querySelector('small')?.textContent||({savedStory:'Document',drive:'Hard disk',folder:'Folder',trash:'Trash'})[item.dataset.do]||'Application alias';
 const where=desktop.contains(item)?'Desktop':folderTitle();
 popup(label+' Info','<div class="about">'+item.querySelector('svg').outerHTML+'<div><strong>'+label+'</strong><br>'+kind+'</div></div><p>Location &nbsp; '+where+'</p>');
}
function openIcon(b=selectedIcon){
 if(!b)return;
 const from=b.getBoundingClientRect();
 const action=b.dataset.do;
 selectIcon(null);
 actions[action]?.();
 if($('dialog[open]')||!$('#powerScreen').hidden||frame.hidden)return;
 sample('tap',{rate:1.12,volume:.34});
 if(reduced())return;
 // A short outline expands from the icon without delaying the new window.
 const to=frame.getBoundingClientRect(),box=document.createElement('div');
 box.className='zoomOutline';document.body.append(box);
 const rect=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
 box.animate([rect(from),rect(to)],{duration:150,easing:'steps(6,end)'}).onfinish=()=>box.remove();
}
function folderView(list){
 listView=list;saveDesktop();
 finderWindow.classList.toggle('asList',list);
}
function syncStrip(){
 const b=$('#controlStrip [data-do=foldStrip]');
 $('#controlStrip').classList.toggle('folded',folded);
 b.setAttribute('aria-expanded',String(!folded));
 b.title=(folded?'Expand':'Collapse')+' Control Strip';b.setAttribute('aria-label',b.title);
}
syncStrip();
function nextPicture(){
 return pictures[(pictures.indexOf(picture)+1)%pictures.length];
}
function syncPicture(){
 document.body.dataset.color=picture;
 const monitor=$('#controlStrip [data-do=appearance]');
 const finish=$('.wallpaper').dataset.finish,next=nextPicture();
 const label=picture==='Match'?finish+' (matches iMac)':picture;
 monitor.title=label+' • Click for '+(next==='Match'?finish:next);
 monitor.setAttribute('aria-label','Change desktop color, '+monitor.title);
 return label;
}
function setPicture(choice){
 picture=choice;
 live(syncPicture()+' desktop');
 saveDesktop();
}
const finderActions={
 finder:closeWindow,finderHelp,openIcon,iconInfo,deselect:()=>selectIcon(null),
 asList:()=>folderView(true),asIcons:()=>folderView(false),
 tidy:cleanDesktop,undoIcon:undoMove,
 appearance:()=>setPicture(nextPicture()),matchCase:()=>setPicture('Match'),
 calendar:()=>setClock(!showDate),
 foldStrip:()=>{folded=!folded;syncStrip();restoreIcons();saveDesktop()}
};

const iconSelector='.desktop button,.listing button';
const desktopIcons=Array.from(desktop.querySelectorAll('button'));
const iconPositions=readIconPositions(desktopIcons);
for(const b of desktopIcons){
 b.setAttribute('aria-pressed','false');
 const label=Array.from(b.querySelector('span').childNodes,n=>n.nodeName==='BR'?' ':n.textContent).join('');
 b.title='Double-click to open '+label;
 b.setAttribute('aria-label',label);
}
let lastClick=null,iconDrag=null,lastMove=null,ignoreClick=false;
function handleIconClick(b,e){
 if(ignoreClick&&e.detail){ignoreClick=false;return}
 const twice=lastClick?.icon===b&&e.timeStamp-lastClick.time<460;
 // Keyboard and assistive technology already send an activation click.
 if(!e.detail||twice||e.detail===2){
  lastClick=null;openIcon(b);
 }else{
  selectIcon(b);lastClick={icon:b,time:e.timeStamp};
 }
}
function finderKey(e){
 if(e.altKey)return false;
 if(e.metaKey||e.ctrlKey){
  if(!selectedIcon||!['o','i'].includes(e.key.toLowerCase()))return false;
  e.preventDefault();
  if(!e.repeat)e.key.toLowerCase()==='o'?openIcon():iconInfo();
  return true;
 }
 if(e.key==='Escape'){
  selectIcon(null);lastClick=null;
  (finderWindow.hidden?desktop:finderWindow).focus({preventScroll:true});
  return true;
 }
 if(e.key==='Enter'&&selectedIcon&&!e.target.closest('.system,.titlebar,#controlStrip')){
  e.preventDefault();if(!e.repeat)openIcon();return true;
 }
 if(!e.key.startsWith('Arrow')||e.target.closest('.system,.titlebar,#controlStrip'))return false;
 const root=selectedIcon?.parentElement||(!finderWindow.hidden&&!frame.classList.contains('rolled')?$('.listing'):desktop);
 const icons=Array.from(root.querySelectorAll('button')).filter(b=>b.offsetWidth);
 if(!icons.length)return false;
 e.preventDefault();
 if(!selectedIcon){selectIcon(icons[0]);return true}
 const r=selectedIcon.getBoundingClientRect();
 const horizontal=['ArrowRight','ArrowLeft'].includes(e.key),dir=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
 let target,nearest=Infinity;
 for(const icon of icons){
  const box=icon.getBoundingClientRect();
  const dx=box.left-r.left+(box.width-r.width)/2,dy=box.top-r.top+(box.height-r.height)/2;
  const ahead=dir*(horizontal?dx:dy),side=Math.abs(horizontal?dy:dx);
  if(ahead>5&&ahead+side*2<nearest){nearest=ahead+side*2;target=icon}
 }
 if(target)selectIcon(target);
 return true;
}
function setIconOffset(b,x,y){
 b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
}
// Each icon travels within the space between the menu bar and screen edges.
function iconRange(r){
 const top=$('.system').offsetHeight+3;
 return {left:3,top,width:innerWidth-r.width-6,height:innerHeight-r.height-top-3};
}
function overlapsIcon(r,other){
 return r.left<other.right&&r.right>other.left&&r.bottom>other.top&&r.top<other.bottom;
}
function fitIcon(base,point,occupied){
 const range=iconRange(base);
 const x=range.left+point[0]*range.width,y=range.top+point[1]*range.height;
 const {width,height}=base;
 // A narrower screen can push neighbors together. Try the nearest free
 // edges without changing the coordinates saved for the original screen.
 function candidate(left,top){
  return new DOMRect(base.x+Math.round(left-base.x),base.y+Math.round(top-base.y),width,height);
 }
 const free=r=>!occupied.some(other=>overlapsIcon(r,other));
 const target=candidate(x,y);
 if(free(target))return target;
 const xs=[x],ys=[y];
 for(const r of occupied){
  xs.push(r.left-width-3,r.right+3);
  ys.push(r.top-height-3,r.bottom+3);
 }
 let best,distance=Infinity;
 for(const left of xs)for(const top of ys){
  if(left<range.left||top<range.top||left>range.left+range.width||top>range.top+range.height)continue;
  const d=(left-x)**2+(top-y)**2;
  if(d>=distance)continue;
  const r=candidate(left,top);
  if(free(r)){best=r;distance=d}
 }
 return best;
}
function restoreIcons(){
 if(desktop.closest('#macShell'))return;
 if(iconDrag){
  iconDrag.icon.classList.remove('dragging');
  ignoreClick=!!iconDrag.moving;iconDrag=null;
 }
 for(const b of desktopIcons)b.style.removeProperty('transform');
 if(compactIcons()||!Object.keys(iconPositions).length)return;
 const occupied=[$('#controlStrip').getBoundingClientRect()],moves=[];
 for(const b of desktopIcons){
  if(b.hidden)continue;
  const base=b.getBoundingClientRect(),point=iconPositions[b.dataset.do];
  if(point)moves.push({b,base,point});
  else occupied.push(base);
 }
 for(const {b,base,point} of moves){
  const r=fitIcon(base,point,occupied);
  if(!r){
   // If even the fallback positions are occupied, keep the original grid.
   for(const icon of desktopIcons)icon.style.removeProperty('transform');
   return;
  }
  setIconOffset(b,r.x-base.x,r.y-base.y);
  occupied.push(r);
 }
}
function cleanDesktop(){
 for(const id of Object.keys(iconPositions))delete iconPositions[id];
 saveIconPositions(iconPositions);restoreIcons();
 lastMove=null;selectIcon(null);live('Desktop icons arranged');
}
function undoMove(){
 if(!lastMove)return;
 const {id,previous}=lastMove;
 if(previous)iconPositions[id]=previous;
 else delete iconPositions[id];
 saveIconPositions(iconPositions);restoreIcons();
 lastMove=null;
}
function activateSurface(e){
 if($('dialog[open]')||e.target.closest('.system,#controlStrip,dialog,#powerScreen'))return;
 const b=e.target.closest(iconSelector);
 setFront(frame.contains(e.target));
 if(b)selectIcon(b);
 else{
  selectIcon(null);
  // WebKit may focus the enclosing group between touchend and its click.
  if(e.type==='pointerdown')lastClick=null;
 }
}
document.addEventListener('focusin',activateSurface);
document.addEventListener('pointerdown',e=>{
 if(e.button!==0||dialog.open)return;
 ignoreClick=false;
 activateSurface(e);
 const icon=e.target.closest('.desktop button');
 if(!icon||!e.isPrimary||compactIcons())return;
 const rect=icon.getBoundingClientRect();
 iconDrag={icon,rect,id:e.pointerId,x:e.clientX,y:e.clientY,previous:icon.style.transform};
});
function compactIcons(){return innerWidth<=740||innerHeight<=560}
// A fast drag may leave the icon before the first pointermove reaches it.
document.addEventListener('pointermove',e=>{
 const d=iconDrag;
 if(!d||e.pointerId!==d.id)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y;
 if(!d.moving){
  if(Math.hypot(dx,dy)<5)return;
  d.moving=true;lastClick=null;
  d.icon.setPointerCapture(d.id);d.icon.classList.add('dragging');
  const transform=getComputedStyle(d.icon).transform;
  const css=transform==='none'?new DOMMatrix():new DOMMatrix(transform);
  d.left=css.e;d.top=css.f;d.range=iconRange(d.rect);
 }
 const {left,top,width,height}=d.range;
 const x=Math.max(left,Math.min(d.rect.x+dx,left+width));
 const y=Math.max(top,Math.min(d.rect.y+dy,top+height));
 setIconOffset(d.icon,d.left+x-d.rect.x,d.top+y-d.rect.y);
});
function finishIconDrag(e){
 const d=iconDrag;
 if(!d||e.pointerId!==d.id)return;
 iconDrag=null;
 if(!d.moving)return;
 d.icon.classList.remove('dragging');ignoreClick=true;
 const r=d.icon.getBoundingClientRect();
 const overlap=desktopIcons.some(b=>b!==d.icon&&!b.hidden&&overlapsIcon(r,b.getBoundingClientRect()));
 if(overlap||e.type==='pointercancel'||overlapsIcon(r,$('#controlStrip').getBoundingClientRect())){
  d.icon.style.transform=d.previous;
  return;
 }
 const range=d.range,id=d.icon.dataset.do;
 const fraction=(value,span)=>Math.max(0,Math.min(1,value/span));
 lastMove={id,previous:iconPositions[id]};
 iconPositions[id]=[fraction(r.x-range.left,range.width),fraction(r.y-range.top,range.height)];
 saveIconPositions(iconPositions);
}
document.addEventListener('pointerup',finishIconDrag);
document.addEventListener('pointercancel',finishIconDrag);
