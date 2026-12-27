// Clockwise wire ends, starting at north. Build a spanning tree before scrambling.
const wires=[1,2,4,8];
const turnTile=mask=>((mask<<1)&15)|(mask>>3);
function neighbors(cell,n){
 return [cell>=n?cell-n:-1,cell%n<n-1?cell+1:-1,cell<n*n-n?cell+n:-1,cell%n?cell-1:-1];
}
function powered(g){
 const lit=new Set([g.start]);
 for(const i of lit){
  neighbors(i,g.n).forEach((j,d)=>{
   if(j>=0&&(g.tiles[i]&wires[d])&&(g.tiles[j]&wires[(d+2)%4]))lit.add(j);
  });
 }
 return lit;
}
function newGrid(level=0){
 const n=level+3,start=Math.floor(n*n/2),plan=Array(n*n).fill(0);
 const built=new Set([start]),edges=[];
 function extend(i){
  built.add(i);
  neighbors(i,n).forEach((j,d)=>{if(j>=0&&!built.has(j))edges.push([i,j,d])});
 }
 extend(start);
 while(edges.length){
  const [[i,j,d]]=edges.splice(pickInt(edges.length),1);
  if(built.has(j))continue;
  plan[i]|=wires[d];plan[j]|=wires[(d+2)%4];extend(j);
 }
 const g={n,start,level,plan,tiles:plan.slice(),moves:0,hints:0,won:false,fixed:-1};
 for(const i of built){
  for(let k=pickInt(4);k>0;k--)g.tiles[i]=turnTile(g.tiles[i]);
 }
 if(powered(g).size===plan.length){
  const i=plan.findIndex(mask=>mask!==15);
  g.tiles[i]=turnTile(plan[i]);
 }
 return g;
}
function gridAction(g,a){
 if(a==='nextGrid'){Object.assign(g,newGrid(g.level+1));return}
 if(g.won)return false;
 const i=a==='hint'?g.tiles.findIndex((m,k)=>g.plan[k]!==m):Number(a.slice(4));
 if(a==='hint'){g.tiles[i]=g.plan[i];g.hints++;g.fixed=i}
 else{g.tiles[i]=turnTile(g.tiles[i]);g.fixed=-1}
 g.moves++;
 const lit=powered(g);
 g.won=lit.size===g.tiles.length;
 sample('tap',{rate:lit.has(i)?1.3:.8,volume:.47});
 if(g.won){sample('sparkle');live('All the lights are on!')}
}
function drawGrid(g){
 const lit=powered(g);
 return '<div class="puzzleStage glowStage"><div class="wireGrid" style="--n:'+g.n+'">'+g.tiles.map((mask,i)=>{
  const litUp=lit.has(i);
  const paths=series(4,d=>mask&wires[d]?'<path d="M50 50V0" transform="rotate('+d*90+' 50 50)"/>':'');
  const center=i===g.start?'<path fill="#ffe219" stroke="#3b1d11" stroke-width="2" d="M50 14 28 54H47L39 88 74 40H54L68 14Z"/>':
   '<circle cx="50" cy="50" r="16" fill="'+(litUp?'#fff174':'#7dadd0')+'" stroke="#11163a" stroke-width="4"/>';
  const ends=wires.map((bit,d)=>mask&bit?['up','right','down','left'][d]:'').filter(Boolean).join(' ');
  return arcadeButton('tile'+i,drawSvg('0 0 100 100','<g stroke-width="16">'+paths+'</g>'+center),(litUp?'lit ':'')+(i===g.fixed?'fixed':''),'aria-label="Tile '+(i+1)+', '+(i===g.start?'power supply':litUp?'lit':'off')+', '+ends+'" '+(g.won?'disabled':''));
 }).join('')+'</div><div class="puzzleInfo"><h2>Glow Grid</h2><p>Level '+(g.level+1)+' of 4</p><strong>'+lit.size+' / '+g.tiles.length+' lit</strong><p>'+(g.won?'All systems go!':'Turn the tiles to carry power to every bulb.')+'</p><p>Turns &nbsp; '+g.moves+'<br>Hints &nbsp; '+g.hints+'</p>'+
 (g.won?(g.level===3?gameButton('replay','Play Again'):gameButton('nextGrid','Next Level')):gameButton('hint','Hint'))+'</div></div>';
}

function newBubbles(level=0){
 const target=[10,12,15,20][level],balls=[];
 for(let i=0;i<10;i++){
  const value=1+pickInt(target-1);
  balls.push(value,target-value);
 }
 return {target,balls:shuffled(balls),chosen:-1,level,moves:0,message:'Pick two bubbles.'};
}
function sumsAction(s,a){
 if(a==='nextSums'){Object.assign(s,newBubbles(s.level+1));return}
 const i=Number(a.slice(3));
 if(s.chosen===i){s.chosen=-1;s.message='Pick two bubbles.';return}
 if(s.chosen<0){sample('bubble',{rate:.78+s.balls[i]*.025,volume:.42});s.chosen=i;s.message=s.balls[i]+' + ? = '+s.target;return}
 const sum=s.balls[s.chosen]+s.balls[i];s.moves++;
 s.message=s.balls[s.chosen]+' + '+s.balls[i]+' = '+sum;
 if(sum===s.target){
  s.balls[s.chosen]=s.balls[i]=0;
  sample('match',{rate:1.15});
  if(!s.balls.some(Boolean))sample('sparkle',{delay:.23});
 }else{s.message+=sum<s.target?' • Too low':' • Too high';blip('try')}
 s.chosen=-1;live(s.message);
}
function drawSums(s){
 const won=!s.balls.some(Boolean);
 return '<div class="bubbleStage"><h2>Bubble Sums</h2><strong>Make '+s.target+'</strong><span>Round '+(s.level+1)+'/4<br>'+s.moves+' guesses</span><div class="sumBalls">'+
 s.balls.map((v,i)=>v?arcadeButton('pop'+i,v,'sumBall','aria-pressed="'+(s.chosen===i)+'" style="--hue:'+((i*137+181)%360)+'"'):'<i></i>').join('')+
 '</div><p>'+s.message+'</p>'+(won?'<div class="puzzleWin">All clear in '+s.moves+' guesses! '+(s.level===3?gameButton('replay','Play Again'):gameButton('nextSums','Next Round'))+'</div>':'')+'</div>';
}

// Each trail is a complete path. Only the numbered waypoints are shown.
const hikeTrails=[
 [0,1,2,5,4,3,6,7,8],
 [12,8,4,0,1,5,9,13,14,15,11,10,6,2,3,7],
 [0,4,8,12,13,14,15,11,7,3,2,1,5,9,10,6],
 [20,21,22,17,16,15,10,5,0,1,2,7,6,11,12,13,18,23,24,19,14,9,4,3,8],
 [2,1,0,5,10,15,20,21,16,11,6,7,12,17,22,23,24,19,18,13,8,3,4,9,14]
];
function newHike(level=0){
 const path=hikeTrails[level],n=Math.sqrt(path.length);
 const signs=path.filter((_,i)=>i%(n+1)===0||i===path.length-1);
 return {n,signs,level,won:false,walk:[path[0]],message:'Visit the signs in order. Use every square once.'};
}
function hikeAction(h,a){
 if(a==='nextHike'){Object.assign(h,newHike(h.level+1));return}
 const here=h.walk.at(-1),adjacent=neighbors(here,h.n);
 const i=a.startsWith('Arrow')?adjacent[['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(a)]:Number(a.slice(4));
 if(h.won)return false;
 if(a==='undo'||i===here){
  if(h.walk.length>1)h.walk.pop();
  h.message='Try another path.';
 }else if(!adjacent.includes(i)||i<0)h.message='Use an adjacent square. No diagonals.';
 else if(h.walk.includes(i))h.message='That spot is used. Try Undo.';
 else if(h.signs.includes(i)&&i!==h.signs.find(k=>!h.walk.includes(k)))h.message='Visit the next sign first.';
 else if(i===h.signs.at(-1)&&h.walk.length<h.n*h.n-1)h.message='Use every other square before the last sign.';
 else{
  h.walk.push(i);h.won=h.walk.length===h.n*h.n;
  h.message=h.won?'You reached camp!':'Next sign: '+(1+h.signs.findIndex(k=>!h.walk.includes(k)));
  if(h.won)sample('sparkle');
  else if(h.signs.includes(i))sample('bank',{rate:1.18,volume:.43});
  else sample('tap',{rate:h.walk.length%2?.62:.74,volume:.37});
 }
 live(h.message);
}
function drawHike(h){
 const points=h.walk.map(i=>(i%h.n+.5)*100+','+(Math.floor(i/h.n)+.5)*100).join(' ');
 return '<div class="puzzleStage trailStage"><div class="trailMap" style="--n:'+h.n+'">'+
 series(h.n*h.n,i=>arcadeButton('step'+i,'<b>'+(h.signs.indexOf(i)+1||'')+'</b>',i===h.walk.at(-1)?'here':h.walk.includes(i)?'used':'','aria-label="Square '+(i+1)+(h.signs.includes(i)?', sign '+(1+h.signs.indexOf(i)):'')+'"'))+
 drawSvg('0 0 '+h.n*100+' '+h.n*100,'<polyline points="'+points+'" fill="none" stroke="#864026" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/>')+
 '</div><div class="puzzleInfo"><h2>Number Hike</h2><p>Trail '+(h.level+1)+' / '+hikeTrails.length+'</p><strong>'+h.walk.length+' / '+h.n*h.n+'</strong><p>'+h.message+'</p>'+
 (h.won?(h.level===hikeTrails.length-1?gameButton('replay','Play Again'):gameButton('nextHike','Next Trail')):gameButton('undo','Undo',h.walk.length===1))+'</div></div>';
}

function newFlags(level=0){
 const [top,bottom]=[[1,2],[1,3],[3,4],[5,6],[2,3],[7,12]][level];
 return {level,top,bottom,won:false,marked:new Set(),message:'Click the squares to paint your design.'};
}
function flagsAction(f,a){
 if(a==='nextFlag'){Object.assign(f,newFlags(f.level+1));return}
 if(f.won)return false;
 if(a==='check'){
  const diff=f.marked.size-12*f.top/f.bottom;
  f.won=diff===0;
  f.message=f.won?'Flag approved!':(diff>0?'Too many. ':'Too few. ')+'Each 1/'+f.bottom+' is '+12/f.bottom+' squares.';
  live(f.message);blip(f.won?'yes':'try');return;
 }
 const i=Number(a.slice(4));
 if(f.marked.has(i))f.marked.delete(i);else f.marked.add(i);
 sample('bubble',{rate:f.marked.has(i)?.75:.56,volume:.42});
 f.message=f.marked.size+' of 12 squares painted.';
}
function drawFlags(f){
 return '<div class="puzzleStage flagStage"><div class="flagPole"><div class="flagCloth" style="--dye:'+['#c71539','#1351ac','#0a8052','#db4c0b','#781193','#1586a8'][f.level]+'">'+
 series(12,i=>arcadeButton('dye_'+i,'','','aria-pressed="'+f.marked.has(i)+'" aria-label="Paint square '+(i+1)+'" '+(f.won?'disabled':'')))+
 '</div></div><div class="puzzleInfo"><h2>Fraction Flags</h2><p>Flag '+(f.level+1)+' of 6</p><strong>Paint '+f.top+'/'+f.bottom+'</strong><p>'+f.message+'</p>'+
 (f.won?(f.level===5?gameButton('replay','Play Again'):gameButton('nextFlag','Next Flag')):gameButton('check','Check It'))+'</div></div>';
}
