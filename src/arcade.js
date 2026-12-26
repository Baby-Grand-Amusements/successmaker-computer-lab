// The browser and its history stay inside the lab. No address is fetched.
const arcadeNode=$('#arcadeApp'),arcadeFoot=$('#arcadeFoot');
const arcadeActive=()=>!arcadeNode.hidden;
const arcadeLink=()=>button('arcade',icon('arcIcon')+'<span>Games</span>','classic switchReader','aria-label="Open Cool Math Games" title="Open Cool Math Games"');
const arcadeButton=(action,html,cls='',attrs='')=>button('arc_'+action,html,cls,attrs);
const gameButton=(action,label,disabled=false,aria='')=>arcadeButton(action,label,'gameButton',(disabled?'disabled ':'')+(aria?'aria-label="'+aria+'"':''));
const drawSvg=(box,content)=>'<svg aria-hidden="true" viewBox="'+box+'">'+content+'</svg>';
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const pickInt=n=>rand(0,n-1);

const arcadeGames={
 lemon:['Field Day Lemonade Stand','Raise $55 for the class trip over eight recesses. Each pitcher serves six. The recipe counts lemons, scoops of sugar and scoops of ice. Try two of each for a classic mix. Tune the recipe to the crowd, set your price and open the stand. The shop orders supplies as needed. You can change the price during recess. Extra ice melts at the end of each day. Give the correct change for a 50¢ bonus. Books shows your account.',lemonade.create,lemonade.draw,lemonade.action],
 stand:['Snow Cone Stand','Buy ice, set a price and try to earn $30 in five days! Each scoop costs 25¢. The ice melts every evening. Lower prices bring in more customers. After a slow day the neighborhood club covers your first dollar of supplies.',newStand,drawStand,standAction],
 moon:['Moon Mail','Deliver the mail to the striped pad. Hold ↑ or Space to brake and use ← or → to steer. On a touch screen, hold the buttons. Keep both speed readings green at touchdown. Save fuel for the final approach. P pauses.',newFlight,drawFlight,flightAction],
 glow:['Glow Grid','Light every bulb. Turn a tile clockwise by clicking it. Wires carry current only when both ends line up. Start at the yellow power bolt. Hint fixes one tile for you.',newGrid,drawGrid,gridAction],
 sums:['Bubble Sums','Pick two bubbles that add up to the target. Click your first choice again to undo. Clear all the bubbles in as few guesses as you can.',newBubbles,drawSums,sumsAction],
 hike:['Number Hike','Step on every square once. Follow the numbered signs in order on your way to the campsite. Move one space at a time, horizontally or vertically, never diagonally. Click the last square or Undo to retrace a step.',newHike,drawHike,hikeAction],
 flags:['Fraction Flags','Design six signal flags. Color a fraction of the flag by clicking squares. A second click erases a square. Check the flag to see whether you colored the right amount.',newFlags,drawFlags,flagsAction]
};
const arcadeKeys=Object.keys(arcadeGames);
const arcade={page:'home',back:[],forward:[],saves:{}};
function openArcade(){
 showApp('arcade');
 renderArcade();
}
function pauseArcade(){
 pauseFlight();
 lemonade.pause();
}
function arcadeMenu(key){
 return {
  file:[['Games Home','arc_home'],['New Game…','arc_new',false,arcade.page==='home'],null,['Close Window','closeWindow']],
  edit:[['Back','arc_back',false,!arcade.back.length],['Forward','arc_forward',false,!arcade.forward.length]],
  help:[['How to Play…','help',false,false,'F1'],['Historical References…','sources'],['About the Arcade…','arc_about']]
 }[key];
}
function arcadeHelp(){
 const game=arcadeGames[arcade.page];
 popup(game?game[0]:'Classroom Arcade','<p>'+(game?game[1]:'Click an underlined title to play. The banner picks a game for you. Use Home or Escape to return to the directory. Reopen a game to pick up where you left off.')+'</p><p>Progress lasts until you reload the lab.</p>');
}
function arcadeLinks(){
 const sites=[
  ['The 2004 directory at Web Design Museum','https://www.webdesignmuseum.org/gallery/cool-math-games-in-2004'],
  ['ArithmAttack • Argonne’s 60-second drill at Math.com','https://www.math.com/students/practice/arithmattack.htm'],
  ['The Number Monster • Classic Edition','https://www.coolmath.com/games/number-monster'],
  ['Lemonade Stand at Coolmath Games','https://www.coolmathgames.com/0-lemonade-stand'],
  ['Tower of Hanoi at Coolmath Games','https://www.coolmathgames.com/0-tower-of-hanoi']
 ];
 popup('Cool Math Games • Links','<p>The Number Monster was the featured game on the 2004 page. Other links included Crab Race, Shisen, Digital Flood and Lunar Lander. These links lead to the archive and four games from that list. These websites open online in a new tab. Versions and browser support can change.</p><ul>'+sites.map(([title,url])=>'<li><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+'</a></li>').join('')+'</ul>',[['Lab Sources…',sourcesPanel],['Done']]);
}
function browseGame(page,direction){
 pauseArcade();
 if(direction){
  if(!arcade[direction].length)return;
  arcade[direction==='back'?'forward':'back'].push(arcade.page);
  page=arcade[direction].pop();
 }else if(page!==arcade.page){
  arcade.back.push(arcade.page);
  if(arcade.back.length>50)arcade.back.shift();
  arcade.forward=[];
 }
 arcade.page=page;
 renderArcade();
}
function renderArcade(){
 const id=arcade.page,game=arcadeGames[id];
 const nav=(action,symbol,label,disabled)=>arcadeButton(action,'<b aria-hidden="true">'+symbol+'</b>'+label,'',disabled?'disabled':'');
 arcadeNode.dataset.page=id;
 arcadeNode.innerHTML='<div class="webTools">'+nav('back','◀','Back',!arcade.back.length)+nav('forward','▶','Forward',!arcade.forward.length)+nav('home','⌂','Home')+
  '<span>http://games.maplegrove.local/'+(game?id+'.html':'')+'</span>'+nav('help','?','Help')+icon('arcIcon')+'</div><div id="webPage"></div>';
 arcadeFoot.innerHTML=button('help','?','classic tiny','aria-label="Arcade help"')+'<span class="hint">'+(id==='lemon'?'Earn $55 for the class trip in four days.':'Done • Classroom copy')+'</span>'+
  (game?opener('New Game','arc_new')+opener('All Games','arc_home'):opener('Reader','reader')+opener('SuccessMaker','open'));
 if(game){
  arcade.saves[id]??=game[2]();
  drawArcade();
 }else $('#webPage').innerHTML=gameDirectory();
 arcadeNode.focus({preventScroll:true});
 live(game?game[0]:'Cool Math Games');
}
function drawArcade(){
 const id=arcade.page;
 const focus=arcadeNode.contains(document.activeElement)&&document.activeElement.dataset.do;
 $('#webPage').innerHTML=arcadeGames[id][3](arcade.saves[id]);
 if(id==='moon')showFlight(arcade.saves.moon);
 if(focus){
  const next=$('#webPage [data-do="'+focus+'"]:enabled');
  (next||arcadeNode).focus({preventScroll:true});
 }
}
function arcadeAction(a){
 if(!arcadeActive())return;
 if(a==='back'||a==='forward')return browseGame(null,a);
 if(a==='home'||arcadeKeys.includes(a))return browseGame(a);
 if(a==='random')return browseGame(arcadeKeys[pickInt(arcadeKeys.length)]);
 if(a==='help')return arcadeHelp();
 if(a==='links')return arcadeLinks();
 if(a==='about')return popup('About the Arcade','<p>Seven original games on an imaginary school intranet. The directory takes its colors and layout from a 2004 Cool Math Games screenshot preserved by Web Design Museum.</p><p>This unofficial tribute runs entirely inside the computer lab.</p>',[['Sources…',sourcesPanel],['OK']]);
 const id=arcade.page,game=arcadeGames[id];
 if(!game)return;
 const reset=()=>{pauseArcade();arcade.saves[id]=game[2]();renderArcade()};
 if(a==='new')return ask('New Game?','Start '+game[0]+' again? Your other games will keep their progress.','Start Over',reset);
 if(a==='replay')return reset();
 if(game[4](arcade.saves[id],a)!==false)drawArcade();
}
function arcadeKey(e){
 if(e.key==='Escape'){e.preventDefault();browseGame('home');return}
 if(arcade.page==='moon')flightKey(e);
 if(arcade.page==='hike'&&e.key.startsWith('Arrow')){
  e.preventDefault();arcadeAction(e.key);
 }
}
function gameDirectory(){
 const logo=drawSvg('0 0 140 100','<g transform="rotate(-22 70 50)"><circle cx="70" cy="50" r="35" fill="url(#shineGold)" stroke="#ff9710" stroke-width="3"/><path d="M36 44C-48 52 37 70 125 57Q150 49 105 45" fill="none" stroke="#f34434" stroke-width="6"/><path d="M48 34Q53 22 67 22" stroke="white" stroke-width="5" fill="none"/></g><path fill="#0ff" d="M19 7l2 9 10 2-10 2-2 10-2-10-10-2 10-2z"/>');
 const art=[
  snowCone(),
  mailShip(),
  '<path d="M5 11h38v16h22v41h24M43 27v35H18v24" stroke="#03f8ee" stroke-width="9" fill="none"/><g fill="#fff91c" stroke="#ec991a" stroke-width="4"><circle cx="43" cy="27" r="13"/><circle cx="82" cy="69" r="12"/><circle cx="18" cy="83" r="11"/></g>',
  series(3,i=>'<g transform="translate('+[26,72,47][i]+' '+[34,36,69][i]+')"><circle r="24" fill="'+['#168cc9','#e94074','#019e81'][i]+'" stroke="white" stroke-width="2"/><path d="M-15 -8q1-9 13-10" fill="none" stroke="#fff" stroke-width="4"/><text y="10" font-size="29" text-anchor="middle" fill="white">'+[3,7,5][i]+'</text></g>'),
  '<path d="M0 88 40 10 65 60 76 34 100 88Z" fill="#3dbe37"/><path d="m25 39 15-29 15 30-12-7-6 10-4-9" fill="white"/><path d="M58 90V4h6v86" fill="#ffa052"/><path d="M64 6 99 19 64 33Z" fill="#ff382d"/>',
  '<path fill="#fdcc64" d="M12 5h8v90h-8z"/><path fill="#fc2337" d="M20 10h70v58H20z"/><path fill="#ffed35" d="M20 10h35v29H20zm35 29h35v29H55z"/><circle cx="16" cy="7" r="6" fill="white"/>'
 ];
 const dice=drawSvg('0 0 100 90','<g transform="rotate(15 50 45)"><rect x="17" y="12" width="65" height="65" rx="12" fill="white" stroke="#aabbff" stroke-width="5"/><path d="M33 28h1m30 0h1M33 60h1m30 0h1M49 44h1" stroke="#d31111" stroke-width="12" stroke-linecap="round"/></g>');
 return '<div class="webDirectory"><div class="webLinks">'+button('open','SuccessMaker')+' | '+button('reader','Accelerated Reader')+' | <b>&gt;&gt; MATH GAMES &lt;&lt;</b> | '+arcadeButton('help','Help')+'</div>'+
  '<div class="webLogo">'+logo+'<h2 aria-label="Cool Math Games"><svg viewBox="0 0 610 118" aria-hidden="true"><ellipse cx="291" cy="60" rx="236" ry="29" fill="none" stroke="#407de0" stroke-width="3.5" transform="rotate(-12 291 60)"/><text textLength="594" lengthAdjust="spacingAndGlyphs" x="7" y="83">Cool Math Games</text></svg></h2><i>✦</i></div>'+
  '<div class="webNews"><b>Teachers and kids!</b> &nbsp;Click a game to play. &nbsp;<strong>Have fun!</strong></div>'+
  '<div class="webFeature"><strong>Featured Game:</strong> '+arcadeButton('lemon','Field Day Lemonade Stand')+' <small>(new!)</small><p>Mix it, price it, sell it! Can you pay for the class trip?</p></div>'+
  '<div class="gameLinks">'+arcadeKeys.filter(id=>id!=='lemon').map((id,i)=>arcadeButton(id,drawSvg('0 0 100 100',art[i])+'<span>'+arcadeGames[id][0]+'</span>')).join('')+'</div>'+
  arcadeButton('random',dice+'<b>Can’t decide?</b><strong>PLAY A RANDOM GAME!</strong>'+dice,'webBanner')+
  '<div class="webBottom">'+arcadeButton('about','About this site')+' &nbsp; • &nbsp; Maple Grove Elementary &nbsp; • &nbsp; '+arcadeButton('links','Links')+'</div></div>';
}
