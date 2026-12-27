// Practice sets cover word meaning in context and counting money.
const tideWords=[
 [
  ['We put up the sail when a gentle |breeze| began to blow.','light wind','heavy rain','bright light','Think about what fills a sail.'],
  ['The fish swam close to the top in the |shallow| pool.','not deep','very cold','very wide','You could stand up in this pool.'],
  ['We were cold on the boat, so we wrapped up in a |cozy| blanket.','warm and snug','wet and heavy','torn','What kind of blanket feels good on a cold day?'],
  ['We walked over the |smooth| stones. There were no bumps.','even','sharp','noisy','Imagine sliding your hand over the stones.'],
  ['The crab hid when it saw a |huge| bird towering above it.','very big','tiny','sleepy','The crab had to look a long way up.'],
  ['At |dawn| we watched the first sunlight touch the waves.','daybreak','noon','nightfall','The sky is just starting to get light.'],
  ['A wave left a |damp| mark on my shorts. They soon dried.','a little wet','burnt','colorful','The water had to dry.'],
  ['We went up the steps to |reach| the top of the lighthouse.','get to','paint','leave','Where were we going?']
 ],
 [
  ['The |transparent| water let us see every grain of sand below.','clear','muddy','foamy','Glass can have this quality, too.'],
  ['The turtle was |reluctant| to leave. It paused at the water’s edge.','hesitant','eager','unable','The turtle was unsure.'],
  ['The wind began to |subside| until the sail hung still.','die down','get stronger','change color','The sail stopped moving.'],
  ['A |scarce| shell is hard to find, even on this long beach.','rare','broken','common','There are very few of these shells.'],
  ['The fish used its stripes as |camouflage| among the reeds.','a disguise','a warning','a map','Its stripes helped it hide.'],
  ['The |sturdy| pier held up through three big storms.','strong','narrow','fragile','It was still standing.'],
  ['Two waves came together and |merged| into a single wave.','joined','shrank','disappeared','There was only one wave left.']
 ]
];
function wordTide(){
 const g=game;g.busy=false;
 g.deck??=shuffled(tideWords[+extraPractice(8)]).slice(0,5);
 const [sentence,right,a,b,hint]=g.deck[g.round];
 const [before,word,after]=sentence.split('|');
 g.choices=shuffled([right,a,b]);g.answer=g.choices.indexOf(right);g.hint=hint;
 stage(topBar((extraPractice(8)?'Challenge':'Word meaning')+' • '+(g.round+1)+' of 5')+
  '<section class="tideCard"><div>'+decal(3)+'</div><p>'+before+'<mark>'+word+'</mark>'+after+'</p></section>'+
  '<div class="tideChoices">'+g.choices.map((text,i)=>keycap('match'+i,decal(8)+'<span>'+text+'</span>','tideShell')).join('')+'</div>'+
  '<div class="tidePrize">'+[0,1,2,3,4].map(i=>i<g.round?decal(14):'<i></i>').join('')+'</div>'+note('Choose the meaning of “'+word+'”.'));
}
function tidePick(cmd,i){
 if(cmd!=='match')return;
 const b=$('[data-do=g_match'+i+']');
 if(!b||b.disabled)return;
 if(i!==game.answer){
  game.misses++;b.disabled=true;say(game.hint);blip('try');return;
 }
 game.busy=true;b.classList.add('green');blip('yes');
 $('.tidePrize i').outerHTML=decal(14);
 say('That fits! You found a pearl.','yes');
 later(()=>{if(++game.round===5)award('5 pearls in '+(5+game.misses)+' tries');else wordTide()},1050);
}
const shopItems=[['Paint set',1],['Storybook',0],['Toy train',4],['Toy rocket',6]];
const coinValues=[25,10,5,1];
function marketMath(){
 const g=game,[item,pic]=shopItems[g.round],change=extraPractice(9);
 g.busy=false;
 g.price=change?rand(29,91):rand(2+g.round*2,5+g.round*2)*5+rand(0,4);
 g.target=change?100-g.price:g.price;
 g.purse=[];
 stage(topBar((change?'Make change':'Count money')+' • '+(g.round+1)+' of 4')+
  '<div class="cashBox"><div>'+decal(pic)+'<strong>'+item+' • '+g.price+'¢</strong></div>'+
  '<section><h3>'+(change?'Change from $1.00':'Pay exactly '+g.price+'¢')+'</h3><output class="cashTotal"></output><div class="cashCount"></div></section></div>'+
  '<div class="coinDrawer">'+coinValues.map((v,i)=>keycap('coin'+i,'<b>'+v+'¢</b><span>'+['Quarter','Dime','Nickel','Penny'][i]+'</span>','coin c'+i)).join('')+'</div>'+
  '<div class="cashKeys">'+keycap('undo','Undo')+keycap('clear','Clear')+keycap('check','Check','green')+'</div>'+
  note(change?'Subtract the price from 100 cents.':'Choose coins to pay the exact price.'));
 countMoney();
}
function countMoney(){
 game.total=game.purse.reduce((a,b)=>a+b,0);
 $('.cashTotal').textContent=game.total+'¢';
 $('.cashCount').textContent=coinValues.map(v=>v+'¢ × '+game.purse.filter(c=>c===v).length).join('　');
 for(const b of $$('.cashKeys button'))b.disabled=!game.purse.length;
}
function marketPay(cmd,i){
 const g=game;
 if(cmd==='check'){
  const diff=g.target-g.total;
  if(diff){
   g.misses++;blip('try');
   say(diff>0?'You need '+diff+'¢ more. Try another coin.':'That is '+(-diff)+'¢ too much. Try Undo.');return;
  }
  g.busy=true;blip('yes');say('Exactly right! '+g.total+'¢','yes');
  later(()=>{if(++g.round===4)award('4 sales in '+(4+g.misses)+' tries');else marketMath()},960);
  return;
 }
 if(cmd==='undo')g.purse.pop();
 if(cmd==='clear')g.purse=[];
 if(cmd==='coin'){
  if(g.total>=100){say('Use Undo or Clear to take coins back.');return}
  g.purse.push(coinValues[i]);
  sample('coin',{rate:1.16-.09*i,volume:.52});
 }
 countMoney();say('Check your coins when you are ready.');
}
