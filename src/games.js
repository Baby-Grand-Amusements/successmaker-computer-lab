// The original activities live entirely in the mock student's session.
const themes=['','','','sea','rail','clockshop','cosmos','isle','sea','clockshop'];
const scenes=['','sea','rail','cosmos','clockshop'];
let scenery=0;
const prizes=['book','paint','calculator','octopus','train','clock','rocket','turtle','shell','crab','fish','star','whale','boat','pearl','anchor'];
const descriptions=['Read a story in three parts.','Stamp a picture and add a sentence.','Add, subtract and multiply.','Match pictures with words.','Spell four words to send the train on its way.','Move the hands to set the time.','Blast the planet with the right answer.','Plan a path to the boat.','Use sentence clues to find the meaning.','Pay for school supplies with coins.'];
const gameHelp={
 3:'Turn over two cards. A picture goes with its word. Find all six pairs in as few turns as you can. A new deck is shuffled each time.',
 4:'Click the letter blocks in order to spell the picture word, or type the letters. Use Undo or Backspace to remove one. Hint gives you the next letter. Fill every car to send the train away.',
 5:'Read the time on the ticket. Drag the short red hand to the hour and the long blue hand to the minutes. You can also use the plus and minus buttons. Each big mark is five minutes. Choose Check.',
 6:'Tap the planet with the correct answer to fire. Or steer with the left and right arrow keys and press Space to shoot. A missed shot gives you another try. Hit six planets.',
 7:'Plan your trip with the arrows or the keyboard. You can also click the next square. Collect every star, avoid rocks and end at the sailboat. A dotted line shows your plan. Click Swim or press Return to run it.',
 8:'Read the sentence. Choose the meaning of the yellow word. A wrong choice gives you a clue. Answer five to fill the tide pool. Score 80% to try harder words next time.',
 9:'Use pennies, nickels, dimes and quarters to pay the exact cost. Undo takes one coin back. Check your total for a hint. Score 80% to try making change next time.'
};
const rand=(a,b)=>a+Math.floor(Math.random()*(b+1-a));
function shuffled(items){
 const a=items.slice();
 for(let i=a.length-1;i>0;i--){const j=rand(0,i);[a[j],a[i]]=[a[i],a[j]]}
 return a;
}
// Regions of the transparent sticker sheet, in pixels. Clip the close corners of adjoining stickers.
const frames=[
 [28,55,285,270],[312,38,303,287],[623,41,287,284],[913,40,317,288],
 [13,338,320,299,'0 0,100% 0,100% 100%,0 100%'],[333,329,269,315],[646,329,220,329],[894,363,337,252],
 [13,657,301,259],[312,657,306,265],[619,661,304,257],[925,649,295,272],
 [13,925,330,291,'0 0,100% 0,100% 64%,90% 100%,0 100%'],[325,922,288,305,'19% 0,100% 0,100% 100%,0 100%,0 59%,17% 40%'],[618,938,306,280],[923,922,302,311]
];
function decal(i){
 const [x,y,w,h,poly]=frames[i],f=100/340;
 return '<span aria-hidden="true" class="decal"><i style="width:'+w*f+'%;height:'+h*f+'%;background-size:'+125400/w+'% '+125400/h+'%;background-position:'+100*x/(1254-w)+'% '+100*y/(1254-h)+'%;'+(poly?'clip-path:polygon('+poly+')':'')+'"></i></span>';
}
let returnPage='room';
function album(){
 if(view!=='album')returnPage=view;
 const badges=labels.map((l,i)=>button('medal'+i,decal(i)+'<span>'+l+'</span>',i in log?'full':'empty','aria-label="'+l+(i in log?', sticker earned':', earn this sticker')+'"')).join('');
 show('album','My Sticker Book','<section class="binder"><h2>'+name()+'’s Sticker Book <span>'+Object.keys(log).length+' of '+labels.length+'</span></h2><div class="pages">'+badges+'</div><div class="rings"></div><p>'+(Object.keys(log).length===labels.length?'You earned your certificate!':'Click a sticker to choose a lesson.')+'</p></section>',
 'Use your stickers in Story Painter.',(Object.keys(log).length===labels.length?opener('Certificate','certificate',true):'')+opener('Report','report')+opener('Back','backAlbum'));
}
function certificate(){
 if(Object.keys(log).length!==labels.length)return;
 const strip=labels.map((_,i)=>decal(i)).join('');
 show('certificate','Certificate of Achievement','<article class="diploma"><div class="foil">'+strip+'</div><p class="sealText">Maple Grove Elementary School</p><h2>Certificate of Achievement</h2><p>Presented to</p><strong>'+name()+'</strong><p>for completing all ten Computer Lab activities</p><div class="signatures"><span>Ms. Reed</span>'+icon('sunstar')+'<span>January 22, 2004</span></div></article>','All ten stickers collected!',opener('Print…','printAward')+opener('Back','fromCertificate'));
}
function closeAlbum(){({quick,room,chooser:choose,picker,done:choose}[returnPage]||homePage)()}
let game=null;
function leaveGame(){
 if(!game)return;
 clearTimeout(game.timer);game=null;
}
function later(fn,ms){
 const saved=game;clearTimeout(saved.timer);
 saved.timer=setTimeout(function tick(){
  if(!game||game!==saved)return;
  if(dialog.open||!play()||document.hidden||menuSource){saved.timer=setTimeout(tick,110);return}
  fn();
 },reduced()&&ms!==1500?Math.min(ms,220):ms);
}
const keycap=(a,t,c='',attr='')=>button('g_'+a,t,'toy '+c,attr);
const topBar=(sub='')=>'<header class="scoreboard"><b>'+labels[selection]+'</b><span class="counter">'+sub+'</span></header>';
function stage(content){
 if(view!=='game'){
  show('game',labels[selection],'<div class="fieldgame '+themes[selection]+'"></div>',name()+' • '+labels[selection],opener('Report','report')+opener('Stop','stop'));
 }
 $('.fieldgame').innerHTML=content;
 scene.focus({preventScroll:true});
}
function say(msg,signal=''){
 const el=$('.gameNote');if(!el)return;
 el.textContent=msg;el.dataset.signal=signal;
}
const note=t=>'<div class="gameNote" role="status">'+t+'</div>';
function award(message){
 game.won=true;game.busy=false;
 const correct=[0,0,0,6,4,4,6,3,5,4][selection];
 recordLesson(message,correct,selection===3?game.turns:correct+game.misses);
 scene.insertAdjacentHTML('beforeend','<div class="victory"><div>'+decal(selection)+'<strong>'+['','','','All six pairs!','All aboard!','Right on time!','Mission complete!','Safe at the dock!','Five words found!','All paid up!'][selection]+'</strong><p>'+message+'</p>'+keycap('finish','Get Sticker','green')+'</div></div>');
 sample('sparkle');$('[data-do=g_finish]').focus({preventScroll:true});
}
function startGame(){
 leaveGame();game={busy:false,won:false,round:0,misses:0};
 if(selection===3)reef();
 if(selection===4)rail();
 if(selection===5)shop();
 if(selection===6)space();
 if(selection===7)trails();
 if(selection===8)wordTide();
 if(selection===9)marketMath();
}
function handleGame(action){
 if(!game||game.busy)return;
 if(game.won){if(action==='finish')finish();return}
 const [,cmd,num]=/^(\D+)(\d*)$/.exec(action);
 [null,null,null,flip,spell,turn,fly,plan,tidePick,marketPay][selection](cmd,Number(num));
}
function gameKey(e){
 if(!game||game.won||['Escape','Tab'].includes(e.key)||(!scene.contains(e.target)&&e.target!==document.body))return false;
 const k=e.key;
 let cmd;
 if(selection===4){
  if(k==='Backspace')cmd='undo';
  else if(/^[a-z]$/i.test(k)){
   const i=game.letters.findIndex((a,j)=>a===k.toUpperCase()&&!game.loaded.includes(j));
   if(i===-1){if(!game.busy){say('Choose a letter from the blocks.');blip('try')}return true}
   cmd='letter'+i;
  }
 }
 if(selection===6)cmd=({ArrowLeft:'left',ArrowRight:'right',' ':'fire'})[k];
 if(selection===7){
  cmd=({ArrowLeft:'west',ArrowRight:'east',ArrowUp:'north',ArrowDown:'south',Backspace:'undo'})[k];
  if(k==='Enter'&&(e.target===scene||e.target.closest('.compass,.lagoon')))cmd='swim';
 }
 if(!cmd)return false;
 handleGame(cmd);return true;
}
// Words and pictures on the reef
function reef(){
 const ids=shuffled([3,7,8,9,10,11,12,13,14,15]).slice(0,6);
 Object.assign(game,{cards:shuffled(ids.flatMap(id=>[{id,word:false},{id,word:true}])),open:[],matches:0,turns:0});
 const cards=game.cards.map((c,i)=>button('g_flip'+i,'<span class="backface"><b>?</b></span><span class="face">'+(c.word?prizes[c.id]:decal(c.id))+'</span>','card','aria-label="Card '+(i+1)+'"')).join('');
 stage(topBar('0 pairs &nbsp; • &nbsp; 0 turns')+Array.from({length:12},(_,i)=>'<i class="bubble" style="left:'+(i%2?4+i:96-i)+'%;animation-delay:-'+i*1.46+'s"></i>').join('')+'<div class="cards">'+cards+'</div>'+note('Find each picture and its word.'));
}
function fold(){
 const g=game;
 g.open.forEach(i=>{const b=$$('.card')[i];b.classList.remove('up');b.setAttribute('aria-label','Card '+(i+1))});
 g.open=[];
}
function flip(cmd,i){
 const g=game,buttons=$$('.card'),el=buttons[i];
 if(!el||el.disabled)return;
 if(g.open.length===2){clearTimeout(g.timer);fold()}
 if(g.open.includes(i))return;
 const c=g.cards[i];
 effect('bubble');el.classList.add('up');el.setAttribute('aria-label',(c.word?'Word ':'Picture of ')+prizes[c.id]);
 g.open.push(i);
 if(g.open.length===1){say('Find the matching '+(c.word?'picture.':'word.'));return}
 g.turns++;
 if(g.cards[g.open[0]].id===c.id){
  g.matches++;blip('yes');say('You found the '+prizes[c.id]+'!','yes');
  g.open.forEach(j=>{buttons[j].classList.add('matched');buttons[j].disabled=true});g.open=[];
  if(g.matches===6){g.busy=true;later(()=>award('6 pairs in '+g.turns+' turns'),740)}
 }else{
  say('Remember those two. Try another pair.');
  later(()=>{fold();say('Find each picture and its word.')},1500);
 }
 $('.counter').textContent=g.matches+(g.matches===1?' pair':' pairs')+'   •   '+g.turns+(g.turns===1?' turn':' turns');
}
// The spelling railroad
function rail(){
 const g=game;
 if(!g.round)g.words=[...shuffled([0,9,10,11,13]).slice(0,2),...shuffled([4,5,8,12,14]).slice(0,1),...shuffled([6,7,15]).slice(0,1)];
 const id=g.words[g.round];g.word=prizes[id].toUpperCase();g.loaded=[];g.busy=false;
 g.letters=shuffled([...g.word]);
 if(g.letters.join('')===g.word)g.letters.push(g.letters.shift());
 const cars=g.letters.map((_,i)=>'<div class="wagon w'+(i%3)+'"><span></span><i></i><i></i></div>').join('');
 const letters=g.letters.map((l,i)=>keycap('letter'+i,l,'block')).join('');
 stage(topBar('Word '+(1+g.round)+' of 4')+'<div class="clue" role="img" aria-label="Spell '+prizes[id]+'">'+decal(id)+'</div>'+note('Spell the picture. Load the train from left to right.')+
 '<div class="tracks"></div><div class="convoy">'+cars+'<div class="engine">'+decal(4)+'<i></i><i></i><i></i></div></div><div class="letters">'+keycap('undo','Undo','undo')+letters+keycap('hint','Hint','undo')+'</div>');
 paintCars();
}
function paintCars(){
 const g=game;
 $$('.wagon span').forEach((el,j)=>el.textContent=g.letters[g.loaded[j]]||'');
 $$('.block').forEach((b,j)=>b.disabled=g.loaded.includes(j));
 $('[data-do=g_undo]').disabled=!g.loaded.length;
}
function spell(cmd,i){
 const g=game,at=g.loaded.length;
 if(cmd==='undo'){g.loaded.pop();paintCars();say('Choose a letter.');return}
 if(cmd==='hint'){say('The next letter is '+g.word[at]+'.');return}
 if(g.loaded.includes(i))return;
 g.loaded.push(i);paintCars();
 if(g.loaded.length!==g.word.length){say('Keep going!');return}
 const wrong=g.loaded.findIndex((n,j)=>g.letters[n]!==g.word[j]);
 g.busy=true;
 if(wrong!==-1){
  g.misses++;blip('try');say('Try again from car '+(wrong+1)+'.');
  $$('.wagon')[wrong].classList.add('oops');
  later(()=>{g.loaded.length=wrong;paintCars();$('.oops').classList.remove('oops');g.busy=false},850);
 }else{
  blip('yes');say(g.word+' is right! All aboard!','yes');$('.convoy').classList.add('depart');effect('steam');
  later(()=>{if(++g.round===4)award('4 words spelled');else rail()},1850);
 }
}


// The two hands turn independently. The hour hand advances with the minutes.
const clockTime=(h,m)=>(h||12)+':'+String(m).padStart(2,'0');
function shop(){
 const g=game;
 g.hh=9;g.mm=0;g.busy=false;
 g.goalH=rand(1,11);g.goalM=[0,30,[15,45][rand(0,1)],[5,10,20,25,35,40,50,55][rand(0,7)]][g.round];
 if(g.goalH===9)g.hh=10;
 const ticks=Array.from({length:60},(_,i)=>'<path d="M100 6v'+(i%5?'4':'9')+'" stroke-width="'+(i%5?'0.8':'2')+'" transform="rotate('+6*i+' 100 100)"/>').join('');
 const nums=Array.from({length:12},(_,i)=>'<text x="'+(100+72*Math.sin(i*Math.PI/6))+'" y="'+(107-72*Math.cos(i*Math.PI/6))+'">'+(i||12)+'</text>').join('');
 const face='<div class="watch"><svg class="dial" viewBox="0 0 200 200"><g stroke="#3d1d18">'+ticks+'</g><g text-anchor="middle" fill="#321c1a" font-weight="bold" font-size="21">'+nums+'</g><g class="hand small"><path d="M100 55l7 14-3 1v40h-8V70l-3-1Z" fill="#c52d1a" stroke="#6c140e"/><path d="M100 105V55" stroke="transparent" stroke-width="20"/></g><g class="hand big"><path d="M100 42l5 12-2 4v56h-6V58l-2-4Z" fill="#2154a4" stroke="#102562"/><path d="M100 96V16" stroke="transparent" stroke-width="16"/></g><circle cx="100" cy="100" r="6" fill="#f6b337" stroke="#703a06"/></svg></div>';
 const step=(x,n)=>'<div class="spin '+x+'">'+keycap(x+'minus','−','','aria-label="Subtract '+n+'"')+'<b>'+n+'</b>'+keycap(x+'plus','+','','aria-label="Add '+n+'"')+'</div>';
 stage(topBar('Clock '+(g.round+1)+' of 4')+face+'<div class="ticket"><strong>Set the clock to</strong><p>'+clockTime(g.goalH,g.goalM)+'</p>'+step('hours','1 hour')+step('mins','5 min')+'<div class="yourTime">Your clock <b></b></div>'+keycap('check','Check','green')+'</div>'+note('Drag a hand or use the + and − buttons.'));
 const dial=$('.dial');
 let moving='';
 const move=e=>{
  if(g.busy||g.won||!moving)return;
  const b=dial.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
  if(Math.hypot(dx,dy)<b.width*.06)return;
  const v=(Math.round(Math.atan2(dx,-dy)*6/Math.PI)+12)%12;
  if(moving==='big')g.mm=v*5;else g.hh=v;
  clockUpdate();
 };
 dial.onpointerdown=e=>{
  if(!e.isPrimary||g.busy||g.won)return;
  const hand=e.target.closest('.hand');
  const b=dial.getBoundingClientRect();
  moving=hand?(hand.classList.contains('big')?'big':'small'):(Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)>b.width*.29?'big':'small');
  dial.setPointerCapture(e.pointerId);
  if(!hand)move(e);
 };
 dial.onpointermove=move;
 dial.onpointerup=dial.onpointercancel=dial.onlostpointercapture=()=>{moving=''};
 clockUpdate();
}
function clockUpdate(){
 $('.small.hand').setAttribute('transform','rotate('+(game.hh*30+game.mm/2)+' 100 100)');
 $('.big.hand').setAttribute('transform','rotate('+game.mm*6+' 100 100)');
 $('.yourTime b').textContent=clockTime(game.hh,game.mm);
}
function turn(cmd){
 const g=game;
 if(cmd==='check'){
  if(g.hh!==g.goalH||g.mm!==g.goalM){
   blip('try');g.misses++;
   say(g.hh!==g.goalH?'Move the short red hand to '+g.goalH+'.':'Point the long blue hand at '+(g.goalM/5||12)+'.');return
  }
  say('Right! It’s '+clockTime(g.hh,g.mm)+'.','yes');blip('yes');g.busy=true;
  later(()=>{if(++g.round===4)award('4 clocks set');else shop()},1120);
 }else{
  effect('tick');const d=cmd.endsWith('plus')?1:-1;
  if(cmd.startsWith('hours'))g.hh=(g.hh+d+12)%12;
  else g.mm=(g.mm+5*d+60)%60;
  clockUpdate();
 }
}
// Rocket Math
function space(){
 const stars=Array.from({length:26},(_,i)=>'<i class="glint" style="top:'+rand(10,92)+'%;left:'+rand(1,98)+'%;animation-delay:-'+(i*.43)+'s"></i>').join('');
 game.lane=1;
 stage(topBar('0 of 6')+stars+'<div class="targets"></div><div class="ship">'+decal(6)+'<i class="jet"></i></div><div class="laser"></div><div class="problem"></div>'+
 '<div class="console">'+keycap('left','◀','','aria-label="Steer left"')+keycap('fire','FIRE','fire')+keycap('right','▶','','aria-label="Steer right"')+'</div>'+note('Click an answer or use ← → and Space.'));
 planets();
}
function planets(){
 const g=game;g.busy=false;
 const mult=g.round>=4,minus=g.round%2===1&&!mult;
 const a=mult?rand(3,9):rand(minus?13:6,23),b=mult?rand(2,8):rand(3,12);
 g.answer=mult?a*b:minus?a-b:a+b;
 g.symbols=a+' '+(mult?'×':minus?'−':'+')+' '+b;
 const bag=new Set([g.answer]);
 while(bag.size<3)bag.add(Math.abs(g.answer+rand(-6,8)));
 g.values=shuffled([...bag]);
 $('.targets').innerHTML=g.values.map((v,i)=>button('g_planet'+i,'<span>'+v+'</span>','planet p'+i,'aria-label="Fire at '+v+'"')).join('');
 $('.problem').innerHTML=g.symbols+' = <em>?</em>';
 say('Tap a planet or use ← → and Space.');pointShip(g.lane);
}
function pointShip(i){
 game.lane=i;$('.fieldgame').style.setProperty('--lane',i);
 $$('.planet').forEach((el,j)=>el.classList.toggle('locked',j===i));
}
function fly(cmd,i){
 const g=game;
 if(cmd==='left'||cmd==='right'){pointShip((g.lane+(cmd==='right'?1:2))%3);return}
 if(cmd==='planet')pointShip(i);
 if($$('.planet')[g.lane].disabled){say('Try a different planet.');return}
 g.busy=true;
 const hit=$$('.planet')[g.lane],ok=g.values[g.lane]===g.answer;
 effect('shot');const beam=$('.laser');beam.classList.add('shoot');
 later(()=>{
  beam.classList.remove('shoot');
  if(ok){
   g.round++;$('.counter').textContent=g.round+' of 6';$('.problem em').textContent=g.answer;
   $('.ship').classList.add('boost');hit.classList.add('burst');blip('yes');say('Direct hit!','yes');
  }else{
   g.misses++;hit.classList.add('missed');hit.disabled=true;blip('try');
   say(g.values[g.lane]<g.answer?'Aim for a larger number.':'Aim for a smaller number.');
  }
  later(()=>{
   if(g.round===6){award('6 hits in '+(g.misses+6)+' shots');return}
   if(ok){$('.ship').classList.remove('boost');planets()}
   else{g.busy=false;pointShip([...document.querySelectorAll('.planet')].findIndex(el=>!el.disabled))}
  },ok?840:520);
 },440);
}
// Movement puzzles. The course may be reflected on replay.
const routes=[
 ['.......','..#.#..','T.*.#.B','..#.*..','.......'],
 ['..*#..B','.#.#.#.','.#...#.','.*##.#.','T...*..'],
 ['.#..*.B','...##.#','*#.#...','.#...#.','T..#..*']
];
const steps={west:[-1,0,'←'],east:[1,0,'→'],north:[0,-1,'↑'],south:[0,1,'↓']};
const centre=i=>[(i%7+.5)*10,(Math.floor(i/7)+.5)*10];
function trails(){
 const g=game;
 const mirror=rand(0,1);
 g.map=routes[g.round].map(s=>mirror?[...s].reverse().join(''):s).join('');
 g.origin=g.map.indexOf('T');g.goal=g.map.indexOf('B');
 g.stars=[...g.map].map((s,i)=>s==='*'?i:null).filter(x=>x!==null);
 g.path=[g.origin];g.busy=false;
 const grid=[...g.map].map((s,i)=>button('g_cell'+i,s==='#'?'<i class="rocks"></i>':s==='B'?decal(13):s==='*'?decal(11):'<i></i>','seaCell '+(s==='#'?'rock':'waterTile'),'tabindex="-1" aria-label="Row '+(1+Math.floor(i/7))+' column '+(i%7+1)+' '+({'#':'rock','*':'star',B:'boat',T:'start'}[s]||'sea')+'"')).join('');
 const compass=Object.entries(steps).map(([a,d])=>keycap(a,d[2],a,'aria-label="Move '+a+'"')).join('');
 stage(topBar('Island '+(g.round+1)+' of 3')+'<div class="lagoon">'+grid+'<svg viewBox="0 0 70 50"><polyline fill="none" stroke="#2c3c6b" stroke-width=".6" stroke-dasharray=".4 1.2" stroke-linecap="round"/><circle class="cursor" r="1.6" stroke="#273959" stroke-width=".65" fill="#fffc77"/></svg><div class="swimmer">'+decal(7)+'</div></div>'+
 '<div class="chart"><strong>Plan a path</strong><div class="compass">'+compass+'</div><div class="steps"></div>'+keycap('undo','Undo')+keycap('reset','Clear')+keycap('swim','Swim','green')+'</div>'+note('Collect the stars and finish at the boat.'));
 routeDisplay();turtleAt(g.origin);
}
function turtleAt(i){
 const [x,y]=centre(i),t=$('.swimmer');
 t.style.left=x*100/70+'%';t.style.top=y*2+'%';
}
function routeDisplay(){
 const p=game.path;
 $('.lagoon polyline').setAttribute('points',p.map(i=>centre(i).join(',')).join(' '));
 const [x,y]=centre(p.at(-1));
 $('.cursor').setAttribute('cx',x);$('.cursor').setAttribute('cy',y);
 $('.steps').textContent=(p.length-1)+(p.length===2?' move':' moves');
 $$('.chart button').forEach(b=>b.disabled=['g_swim','g_undo','g_reset'].includes(b.dataset.do)&&p.length===1);
}
function plan(cmd,i){
 const g=game,p=g.path,prev=p.at(-1);
 if(cmd==='swim'){
  if(p.length===1){say('Use the arrows to plan a path first.');return}
  g.busy=true;let idx=0;
  $$('.chart button').forEach(el=>el.disabled=true);
  say('Swimming…');
  const swim=()=>{
   if(++idx<p.length){
    turtleAt(p[idx]);const b=$$('.seaCell')[p[idx]];
    if(g.stars.includes(p[idx])&&!b.classList.contains('picked')){b.classList.add('picked');effect('bubble')}
    else blip('click');
    later(swim,reduced()?100:255);return;
   }
   const left=g.stars.filter(v=>!p.includes(v));
   if(!left.length&&p.at(-1)===g.goal){
    say('All the stars are on board!','yes');
    later(()=>{if(++g.round===3)award('3 islands explored');else trails()},960);
   }else{
    g.misses++;say(left.length?'Your path missed a star. Keep planning!':'End your path at the sailboat.');
    g.busy=false;turtleAt(g.origin);routeDisplay();$$('.picked').forEach(el=>el.classList.remove('picked'));
   }
  };
  swim();return
 }
 if(cmd==='reset')p.length=1;
 else if(cmd==='undo'){if(p.length>1)p.pop()}
 else{
  const [dx,dy]=cmd==='cell'?[i%7-prev%7,Math.floor(i/7)-Math.floor(prev/7)]:steps[cmd];
  if(Math.abs(dx)+Math.abs(dy)!==1){say('Choose a square beside the yellow dot.');return}
  const x=prev%7+dx,y=Math.floor(prev/7)+dy,at=y*7+x;
  if(x<0||x>6||y<0||y>4||g.map[at]==='#'){say('Watch out! Go around the rocks.');blip('try');return}
  if(p.length>1&&at===p.at(-2)&&!g.stars.includes(prev))p.pop();
  else if(p.length>=29){say('The path is full. Try Undo or Clear.');return}
  else p.push(at);
 }
 routeDisplay();
 const found=g.stars.filter(i=>p.includes(i)).length;
 say(found===g.stars.length&&p.at(-1)===g.goal?'Ready! Click Swim to try your route.':found+' of '+g.stars.length+' stars on your path.');
}

// Short synthesized sound effects use the desktop's existing audio switch.
function effect(kind){
 if(kind==='bubble')return sample('bubble',{rate:1.14,volume:.48});
 if(!audioReady())return;
 const t=context.currentTime;
 if(kind==='steam'){
  const samples=Math.ceil(.2*context.sampleRate);
  const buf=context.createBuffer(1,samples,context.sampleRate),ch=buf.getChannelData(0);
  for(let j=0;j<samples;j++)ch[j]=(Math.random()*2-1)*Math.pow(1-j/samples,1.3);
  for(const d of [0,.38,.69,.94,1.15,1.32]){
   const src=context.createBufferSource(),f=context.createBiquadFilter(),v=context.createGain();
   src.buffer=buf;f.type='bandpass';f.frequency.value=1040;v.gain.value=.082;
   src.connect(f);f.connect(v);v.connect(context.destination);startVoice(src,t+d);
  }
  return
 }
 const [a,b,life]=({shot:[1560,129,.27],tick:[1290,673,.042]})[kind];
 const tone=context.createOscillator(),gain=context.createGain();
 tone.type=kind==='shot'?'triangle':'sine';
 tone.frequency.setValueAtTime(a,t);tone.frequency.exponentialRampToValueAtTime(b,t+life*.82);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.052,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+life);
 tone.connect(gain);gain.connect(context.destination);startVoice(tone,t);tone.stop(t+life);
}
