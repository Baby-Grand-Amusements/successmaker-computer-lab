// Computer Lab Day keeps four task flags. Typing is matched one key at a time.
const labDay=(()=>{
 const root=$('#dayApp');
 const tasks=[
  ['lesson','Finish a SuccessMaker lesson','open','#f9b52e','<path d="m32 5 8 17 19 3-14 13 4 20-17-10-17 10 4-20L5 25l19-3Z"/>'],
  ['reader','Take a Reader quiz','reader','#ec5449','<path d="M32 22C10 8 2 34 16 53q6 8 16 2 10 6 16-2c14-19 6-45-16-31Z"/><path fill="#7ab443" d="M33 17Q33 2 51 6 49 19 33 17Z"/><path d="M32 24q0-11-6-15" fill="none"/>'],
  ['typing','Practice typing','typing','#49bede','<path d="M23 25 9 33 5 47l17-4 2 16 15-8 2-15Z"/><path fill="#ff9542" d="M18 39 5 59l20-11Z"/><path d="M15 34Q32 5 58 6q0 25-29 42Z"/><circle fill="white" cx="39" cy="25" r="7"/>'],
  ['paint','Draw a picture in Paint','paint','#a982e1','<path d="M31 5c-35 1-39 49 0 54 23 2-5-24 15-20C69 43 61 5 31 5Z"/><circle fill="#fc5693" cx="27" cy="18" r="5"/><circle fill="#ffcf06" cx="44" cy="24" r="5"/><circle fill="#6bdf66" cx="16" cy="32" r="5"/><circle fill="white" cx="24" cy="47" r="4"/>']
 ];
 const notesDate='Thursday, January 22, 2004';
 const messages=['all aboard','lift off','hello moon'];
 const total=messages.join('').length;
 let badges,persisted=true,line=0,letter=0,errors=0;

 function earned(){
  if(!badges){
   const saved=readLabProgress();
   badges=new Set(tasks.map(t=>t[0]).filter(key=>saved.includes(key)));
  }
  return badges;
 }
 function earn(key){
  if(earned().has(key)||!tasks.some(t=>t[0]===key))return;
  badges.add(key);
  persisted=writeLabProgress([...badges]);
  live('Computer Lab Day sticker earned! '+badges.size+' of '+tasks.length);
 }
 function sticker([id,title,,color,path]){
  return '<svg viewBox="0 0 64 64" class="daySticker" role="img" aria-label="'+title+(earned().has(id)?' complete':' incomplete')+'">'+
   '<g fill="'+color+'" stroke="#312451" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+path+'</g></svg>';
 }
 function control(id,label,style='classic'){
  return '<button type="button" class="'+style+'" data-day="'+id+'">'+label+'</button>';
 }
 function notes(){
  const n=earned().size,complete=n===tasks.length;
  const checks=tasks.map(([id,label])=>control(id,'<i aria-hidden="true"></i><span>'+label+'</span><span class="sr-only">'+(badges.has(id)?', complete':', incomplete')+'</span>','dayTask'+(badges.has(id)?' checked':''))).join('');
  const prizes=tasks.map(t=>'<span class="'+(badges.has(t[0])?'won':'pending')+'">'+sticker(t)+'</span>').join('');
  return `<div class="dayBoard">
   <article class="dayPaper dayList"><p>${notesDate}</p>
    <h2>Computer Lab Day</h2>
    <p>Good morning! Click a job to begin.</p>
    <div class="dayTasks">${checks}</div>
    ${control('games','Free time → Cool Math Games','dayLink')}
    <p class="daySignature">Have fun! &nbsp; Ms. Reed</p>
   </article>
   <article class="dayPaper dayRules">
    <h3>Lab rules</h3>
    <p>• Clean hands, please.<br>• Save before you quit.<br>• Push in your chair!</p>
   </article>
   <article class="dayPaper dayClue">
    <p>Psst! Look in Macintosh HD → Shared. I left a drawing called “Untitled 3.”</p>
    <p class="daySignature">— Maya</p>
    <svg viewBox="0 0 110 48" aria-hidden="true"><g stroke="#422e83" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
     <path d="M7 22q9 15 26 10Q38 3 64 10q26-16 29 5l-3 7-17 1q12 26-26 15Q17 45 7 22Zm49-13 7-7 2 9m-31 16-7-6 12-1-6-9 12 2-2-9 9 6M47 39l-2 6h6m13-6-2 6h5m9-29 16-1"/>
     <circle cx="73" cy="11" r="1.6"/><path d="M96 11q7-6 11 1m-9 6 8 1m-8 4 6 5"/></g></svg>
   </article>
   <aside class="dayPaper dayPrizes">
    <h3>${complete?'Great work!':'My stickers'} &nbsp; ${n} of 4</h3>
    <div>${prizes}</div>
    ${complete?control('print','Print award…'):'<small>Collect all 4 for an award.</small>'}
   </aside>
  </div><div class="dayStatus"><span>${!persisted?'Stickers last for this visit only.':n?'Optional • Stickers saved in this browser.':'All jobs are optional.'}</span>${control('reset','Reset Day…')}</div>`;
 }
 function typing(){
  const rows=['qwertyuiop','asdfghjkl','zxcvbnm',' '];
  const keys=rows.map(row=>'<div>'+[...row].map(k=>'<button type="button" data-letter="'+k+'">'+(k===' '?'Space':k)+'</button>').join('')+'</div>').join('');
  return `<div class="dayTyping">
   <header>${control('notes','‹ Notes')}<h2>Moon Mail</h2>${control('again','Restart')}</header>
   <div class="daySky" aria-hidden="true">
    <svg viewBox="0 0 90 90"><circle cx="45" cy="45" r="42" fill="#fff6d7"/><path d="M61 6Q98 80 11 69A42 42 0 0 0 61 6Z" fill="#dbcdaf"/>
     <g fill="#ddcca3"><circle cx="33" cy="22" r="9"/><circle cx="21" cy="40" r="5"/><circle cx="53" cy="48" r="12"/></g></svg>
    <span>${sticker(tasks[2])}</span>
   </div>
   <div class="daySignal">
    <p>Type each message to fly to the moon.</p>
    <div class="dayMessage"></div><p class="dayCue" role="status"></p>
   </div>
   <div class="dayKeys" role="group" aria-label="On-screen keyboard">${keys}</div>
  </div>`;
 }
 function updateTyping(wrong=false){
  const word=messages[line],finished=!word;
  const remaining=messages.slice(line).join('').length-letter;
  root.querySelector('.daySky span').style.left=(100*(1-remaining/total))+'%';
  if(finished){
   const correct=Math.round(100*total/(total+errors));
   root.querySelector('.daySignal').innerHTML='<h3>Special delivery!</h3><p>3 messages delivered • '+correct+'% accuracy</p>';
   root.querySelector('.dayKeys').innerHTML=sticker(tasks[2])+'<p>Your rocket sticker is on the board.</p>'+control('notes','See my stickers')+control('again','Fly again');
   live('Special delivery! All three messages delivered.');
   return;
  }
  const next=word[letter],label=next===' '?'Space':next.toUpperCase();
  const msg=root.querySelector('.dayMessage');
  msg.innerHTML='<span>'+word.slice(0,letter)+'</span><b>'+(next===' '?'_':next)+'</b>'+word.slice(letter+1);
  msg.classList.toggle('dayMiss',wrong);
  root.querySelector('.dayCue').textContent='Message '+(line+1)+' of 3 • '+(wrong?'Try again. ':'')+'Press '+label;
  root.querySelectorAll('[data-letter]').forEach(b=>b.classList.toggle('dayNext',b.dataset.letter===next));
 }
 function press(k){
  if(line>=messages.length)return;
  if(k!==messages[line][letter]){
   errors++;blip('try');updateTyping(true);return;
  }
  if(++letter===messages[line].length){
   line++;letter=0;blip('yes');
   if(line===messages.length)earn('typing');
  }else sample('tap',{volume:.28,rate:letter%2?.9:1});
  updateTyping();
 }
 function open(which='notes'){
  root.dataset.page=which;
  root.innerHTML=which==='typing'?typing():notes();
  if(which==='typing')updateTyping();
  showApp('day');
  root.scrollTop=0;
 }
 function reset(){
  ask('Reset Computer Lab Day?','Remove all four job checkmarks, stickers and typing progress? Your work in the other programs will stay as it is.','Reset Day',()=>{
   badges=new Set();persisted=writeLabProgress([]);
   line=letter=errors=0;
   open();
  });
 }
 function print(){
  if(earned().size!==tasks.length)return popup('Computer Lab Day','Collect all four stickers for a printable award.');
  const sheet=document.createElement('canvas');
  sheet.width=1200;sheet.height=850;
  const ctx=sheet.getContext('2d');
  ctx.fillStyle='#fffce9';ctx.fillRect(0,0,1200,850);
  const ink='#292571';
  ctx.strokeStyle=ink;ctx.lineWidth=12;ctx.strokeRect(34,34,1132,782);
  ctx.lineWidth=4;ctx.strokeRect(52,52,1096,746);
  ctx.textAlign='center';
  function write(s,y,font,color=ink){
   ctx.font=font;ctx.fillStyle=color;ctx.fillText(s,600,y,1000);
  }
  write('MAPLE GROVE ELEMENTARY',148,'bold 36px Arial');
  write('Computer Lab Day',275,'bold 103px Georgia','#7a308a');
  write('Awarded to the student at Station 6',371,'italic 48px Georgia');
  write('for completing all four jobs in Ms. Reed’s class',432,'36px Georgia');
  tasks.forEach(([,,,color,path],i)=>{
   ctx.save();ctx.translate(184+212*i,482);ctx.scale(3,3);
   ctx.fillStyle=color;ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.lineJoin='round';
   for(const el of new DOMParser().parseFromString('<svg>'+path+'</svg>','image/svg+xml').documentElement.children){
    const mark=new Path2D(el.getAttribute('d')||'');
    if(el.tagName==='circle')mark.arc(+el.getAttribute('cx'),+el.getAttribute('cy'),+el.getAttribute('r'),0,Math.PI*2);
    if(el.getAttribute('fill')!=='none'){ctx.fillStyle=el.getAttribute('fill')||color;ctx.fill(mark)}
    ctx.stroke(mark);
   }
   ctx.restore();
  });
  write(notesDate,745,'32px Georgia');
  labPrint('Computer Lab Day Award',{image:sheet.toDataURL()});
 }
 function help(){
  popup('Computer Lab Day','<p>Pick any job on the yellow note. Finish one SuccessMaker lesson, take a reading quiz, type three Moon Mail messages and draw in Paint. Come back to Lab Day to see your stickers and print your award.</p><p>Free time is always open. Only the four checkmarks can be saved on this device. Reset Day clears them.</p>');
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.letter){
   root.focus({preventScroll:true});press(b.dataset.letter);return;
  }
  blip('click');
  const id=b.dataset.day;
  const task=tasks.find(t=>t[0]===id);
  if(id==='typing'||id==='again'){
   if(id==='again')line=letter=errors=0;
   open('typing');
  }else if(task)actions[task[2]]();
  else if(id==='games')actions.arcade();
  else if(id==='notes')open();
  else if(id==='reset')reset();
  else if(id==='print')print();
 });
 // Keep typing after the window is moved, zoomed or rolled back down.
 document.addEventListener('keydown',e=>{
  if(frame.inert||$('dialog[open]'))return;
  if(root.hidden||root.dataset.page!=='typing'||inFinder()||frame.classList.contains('rolled')||menuSource||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){e.preventDefault();open();return}
  if(line===messages.length||!/^[a-z ]$/i.test(e.key)||(e.key===' '&&e.target.closest('button')))return;
  e.preventDefault();
  if(!e.repeat){root.focus({preventScroll:true});press(e.key.toLowerCase())}
 });
 return {open,earn,help,print,reset,complete:()=>earned().size===tasks.length};
})();
