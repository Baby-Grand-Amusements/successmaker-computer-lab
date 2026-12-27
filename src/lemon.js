// A school fundraiser in eight recesses. Money is in cents, inventory in units.
const lemonade=(()=>{
 const seed=1000,goal=5500;
 const goods=['Lemons','Sugar','Ice','Cups'],pack=[4,6,6,12];
 const events=[
  ['Relay races',2,2,'The runners like a classic mix.'],
  ['Art club',2,3,'The artists have a sweet tooth.'],
  ['Marching band',3,2,'The band likes a little zing.'],
  ['Science fair',1,1,'The judges prefer a light mix.'],
  ['Soccer finals',3,1,'The players love tart lemonade.'],
  ['School picnic',2,2,'Families like a balanced mix.'],
  ['Dance team',3,3,'Go big on both lemon and sugar.'],
  ['Tug of war',2,1,'The teams want less sugar.']
 ];
 const iceFor=temp=>temp>=87?3:temp>=76?2:1;
 function create(){
  const order=[events[0],...shuffled(events.slice(1))];
  const temps=[80,88,...shuffled([71,76,84,93,68,90])];
  const schedule=order.map(([name,lemons,sugar,tip],i)=>{
   const temp=temps[i],ice=iceFor(temp);
   const count=6+ice*2+rand(0,3);
   return {name,tip,temp,mix:[lemons,sugar,ice],
    costs:[i<2?120:rand(4,7)*20,60,ice===3?90:60,60],
    visitors:Array.from({length:count},(_,j)=>({style:(i+j)%6,budget:rand(8,14)*10+ice*10}))};
  });
  return {schedule,slot:0,cash:seed,stock:[0,0,0,0],extra:[0,0,0,0],recipe:[2,2,2],price:100,count:2,stage:'plan',books:[],paused:false};
 }
 const period=i=>'Day '+(1+Math.floor(i/2))+' • '+(i%2?'Lunch':'Recess');
 function cart(s){
  const event=s.schedule[s.slot];
  const needed=[...s.recipe,6].map(n=>n*s.count);
  const packs=needed.map((n,i)=>Math.max(0,Math.ceil((n-s.stock[i])/pack[i]))+s.extra[i]);
  const cost=packs.reduce((total,n,i)=>total+n*event.costs[i],0);
  return {packs,cost,left:s.stock.map((n,i)=>n+packs[i]*pack[i]-needed[i])};
 }
 function open(s){
  const {cost,left}=cart(s);
  if(cost>s.cash)return false;
  s.cash-=cost;s.stock=left;s.extra.fill(0);
  s.stage='open';s.paused=false;
  s.sale={cost,made:s.count*6,sold:0,seen:0,earned:0,misses:0,comment:'Here they come!',change:null,bonus:0};
  sample('pour',{rate:1.1});scheduleSale(s);
 }
 function feedback(s){
  const [lemon,sweet,ice]=s.schedule[s.slot].mix.map((x,i)=>s.recipe[i]-x);
  if(ice<0)return 'Needs more ice!';
  if(ice>0)return 'Too much ice!';
  if(lemon<0)return 'More lemon, please!';
  if(lemon>0)return 'That’s sour!';
  if(sweet<0)return 'Needs more sugar!';
  if(sweet>0)return 'Too sweet!';
  return ['Just right!','Great lemonade!','Love it!'][s.sale.seen%3];
 }
 function serve(s){
  const event=s.schedule[s.slot],sale=s.sale;
  const visitor=event.visitors[sale.seen++];
  const diff=event.mix.reduce((total,n,i)=>total+Math.abs(s.recipe[i]-n),0);
  sale.bought=visitor.budget+15-diff*18>=s.price;
  if(sale.bought){
   sale.sold++;sale.earned+=s.price;s.cash+=s.price;
   sale.comment=feedback(s);
   sale.lastPrice=s.price;
  }else{
   sale.misses++;sale.comment=visitor.budget+15<s.price?'Too expensive!':feedback(s);
  }
  return sale.seen===event.visitors.length||sale.sold===sale.made;
 }
 function close(s){
  const sale=s.sale;
  s.stage='receipt';s.paused=false;
  sale.melted=s.slot%2?s.stock[2]:0;
  s.stock[2]-=sale.melted;
  if(sale.sold){
   const due=200-sale.lastPrice;
   sale.change=shuffled([due,due+25,due>25?due-25:due+50]);
  }
  s.books.push(sale);
  live('Recess over. Sold '+sale.sold+' cups. Net '+money(sale.earned-sale.cost)+'.');
  blip(sale.earned>=sale.cost?'yes':'try');
 }
 let timer;
 function scheduleSale(s){
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if(s.stage!=='open'||s.paused||arcade.page!=='lemon'||!arcadeActive())return;
   if(s.ending){close(s);s.ending=false;drawArcade();return}
   s.ending=serve(s);
   if(s.sale.bought)sample('coin',{volume:.47,rate:1+.04*(s.sale.sold%3)});
   // Keep the price controls mounted as the line advances.
   refreshSale(s);
   scheduleSale(s);
  },s.ending?1100:960);
 }
 function pause(){
  const s=arcade.saves.lemon;
  if(!s||s.stage!=='open'||s.paused)return;
  clearTimeout(timer);s.paused=true;
  if(arcadeActive()&&arcade.page==='lemon')drawArcade();
 }
 window.addEventListener('blur',pause);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

 function action(s,a){
  if(a==='ledger'){
   pause();
   popup('Class Trip • Account Book',ledger(s));
   return false;
  }
  if((a==='cheaper'||a==='dearer')&&['plan','open'].includes(s.stage)){
   s.price=Math.max(25,Math.min(200,s.price+(a==='dearer'?5:-5)));
   if(s.stage==='open'){refreshSale(s,false);return false}
   return;
  }
  if(s.stage==='plan'){
   if(a==='market')s.stage='shop';
   if(a==='pitchUp'||a==='pitchDown')s.count+=a==='pitchUp'?1:-1;
   if(a.startsWith('mix'))s.recipe[Number(a.at(-1))]+=a.startsWith('mixUp')?1:-1;
   if(a==='sell')return open(s);
   if(a==='small'){
    s.count=1;s.extra.fill(0);s.recipe.fill(1);
   }
   if(a==='finish')s.stage='final';
  }else if(s.stage==='shop'){
   if(a==='plan')s.stage='plan';
   if(a.startsWith('pack'))s.extra[Number(a.at(-1))]+=a.startsWith('packUp')?1:-1;
  }else if(s.stage==='open'){
   if(a==='skip'){
    clearTimeout(timer);
    while(!s.ending)s.ending=serve(s);
    s.ending=false;close(s);
   }
   if(a==='pause'){
    if(!s.paused){pause();return false}
    s.paused=false;scheduleSale(s);
   }
  }else if(s.stage==='receipt'){
   if(a.startsWith('change')&&s.sale.change&&!s.sale.checked){
    s.sale.checked=true;
    if(s.sale.change[Number(a.at(-1))]===200-s.sale.lastPrice){
     s.sale.bonus=50;s.cash+=50;blip('yes');
    }else blip('try');
   }
   if(a==='next'){
    if(s.slot===s.schedule.length-1)s.stage='final';
    else{s.slot++;s.stage='plan';s.sale=null}
   }
  }
 }
 const net=entry=>entry.earned+entry.bonus-entry.cost;
 function ledger(s){
  const rows=s.books.map((entry,i)=>'<tr><td>'+period(i)+'</td><td>'+entry.sold+'</td><td>'+money(entry.cost)+'</td><td>'+money(entry.earned+entry.bonus)+'</td><td>'+money(net(entry))+'</td></tr>');
  const current=s.stage==='open'?'<p>Current recess so far &nbsp; '+money(net(s.sale))+'</p>':'';
  return '<div class="lemonLedger"><p>The class lent you $10. Earn $55 more for the field trip. Sales include change bonuses.</p>'+
   (rows.length?'<table><thead><tr><th>Session</th><th>Cups</th><th>Cost</th><th>Sales</th><th>Net</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>':'<p>Completed sessions will appear here.</p>')+
   current+'<p><b>Cash '+money(s.cash)+' &nbsp; • &nbsp; Profit '+money(s.cash-seed)+'</b></p></div>';
 }

 // The playground is drawn in a fixed, wide strip of the Mac window.
 function fruit(){
  return '<g stroke="#71421d" stroke-width="3" stroke-linejoin="round"><path d="M41 17Q52-4 80 9Q67 29 41 17" fill="#71c83c"/><path d="M10 51Q9 17 51 18Q88 19 92 44Q101 51 90 56Q80 77 44 74Q14 70 10 58Q1 56 10 51" fill="url(#lemonGold)"/><path d="M21 40Q28 26 43 28" fill="none" stroke="#fffbd3" stroke-width="7" stroke-linecap="round"/></g>';
 }
 function tree(x,y,scale){
  return '<g transform="translate('+x+' '+y+') scale('+scale+')"><path d="M-16 134-7 76-37 28-3 53 14 9 14 73 37 54 10 98 17 134Z" fill="#a06638" stroke="#673920" stroke-width="4"/>'+
   '<path d="M-52 29Q-90 13-66-18Q-76-55-34-57Q-14-100 29-71Q72-72 69-34Q100-21 75 11Q78 49 32 38Q-7 75-24 40Q-53 57-52 29Z" fill="#399331" stroke="#2e662e" stroke-width="4"/>'+
   '<path d="M-69 0Q-61-29-49-26Q-57-54-28-49Q-8-90 27-62Q60-67 57-37Q81-30 69-6Q43-16 31 0Q-3-9-16 21Q-31 4-59 21Z" fill="#82c934"/>'+
   '<path d="M-48-23Q-40-45-21-43Q0-77 24-52Q-4-56-2-32Q-21-36-29-19Z" fill="#b7e845"/></g>';
 }
 function schoolyard(temp){
  const cool=temp<76;
  const windows=series(8,i=>'<g transform="translate('+(i<4?538+i*40:789+(i-4)*40)+' 127)"><path d="M0 0h27v48H0Z" fill="#88cbd3" stroke="#844633" stroke-width="3"/><path d="M1 23h25M14 0v48M-4 49h35" stroke="#fff1bb" stroke-width="4"/></g>');
  const cloud='<path d="M0 54Q2 31 26 37Q41-4 73 19Q104-3 121 35Q144 26 151 54Z" fill="#fff" opacity=".88"/>';
  return '<defs>'+
   '<linearGradient id="lemonSky" x2="0" y2="1"><stop stop-color="'+(cool?'#9ccee7':'#399fea')+'"/><stop offset="1" stop-color="#e5fcff"/></linearGradient>'+
   '<linearGradient id="lemonGold" x2=".3" y2="1"><stop stop-color="#ffff85"/><stop offset=".52" stop-color="#ffe621"/><stop offset="1" stop-color="#f1a208"/></linearGradient>'+
   '<linearGradient id="lemonWood" x2="0" y2="1"><stop stop-color="#ffd576"/><stop offset=".4" stop-color="#f5aa51"/><stop offset="1" stop-color="#da7734"/></linearGradient></defs>'+
   '<rect width="1000" height="220" fill="url(#lemonSky)"/><circle cx="895" cy="44" r="38" fill="#fff6a0" stroke="#fff8c358" stroke-width="17"/>'+
   '<g transform="translate(465 2)">'+cloud+'</g><g transform="translate('+(cool?786:822)+' 10) scale(1.36)">'+cloud+'</g>'+
   '<path d="M0 134Q330 69 590 163Q855 91 1000 126V221H0Z" fill="#80bd41"/>'+
   '<path d="M0 186H1000V244H0Z" fill="#8ad341"/><path d="M0 220H1000V319H0Z" fill="#eacda2"/><path d="M0 219H1000M0 272H1000" stroke="#fff3d0" stroke-width="8"/>'+
   '<path d="M0 276H1000M608 277l-27 41m269-41 29 41" fill="none" stroke="#d9b689" stroke-width="4"/>'+
   '<path fill="#e18457" stroke="#994638" stroke-width="3" d="M523 101H945V194H523Z"/><path fill="#685576" d="M498 113 537 80H927L958 113Z"/>'+windows+
   '<path fill="#f3a270" stroke="#944231" stroke-width="4" d="M683 193V85L737 41 791 85V193Z"/><path d="M668 94 737 38 804 94" stroke="#42456b" stroke-width="12" fill="none"/>'+
   '<circle cx="737" cy="91" r="19" fill="#ffffde" stroke="#693b37" stroke-width="4"/><path d="M737 78V92L747 96" fill="none" stroke="#364051" stroke-width="3"/>'+
   '<path fill="#355882" d="M711 194V144a26 22 0 0 1 52 0v50Z"/><path d="M713 154h50m-26 0v40" stroke="#fcebce" stroke-width="4"/>'+
   '<path fill="#fff8c6" d="M676 111h121v24H676z"/><text x="737" y="128" text-anchor="middle" font-size="16" font-weight="bold" fill="#73402b">MAPLE GROVE</text>'+
   tree(50,65,1.07)+tree(391,110,.63)+tree(481,100,.83)+tree(966,66,1.04)+
   '<path d="M383 0Q682 62 1010 2" fill="none" stroke="#604330" stroke-width="3"/>'+
   series(13,i=>'<path transform="translate('+(398+i*49)+' '+(4+26*Math.sin(i*Math.PI/12))+') rotate('+(10-i*1.6)+')" d="M0 0h34L18 33Z" fill="'+['#f24750','#ffdf2c','#097bb9','#fffef7'][i%4]+'" stroke="#9e5432" stroke-width="1.4"/>');
 }
 function kiosk(price){
  return '<g stroke="#73331d" stroke-width="4" stroke-linejoin="round">'+
   '<ellipse cx="234" cy="304" rx="220" ry="13" fill="#8c674889" stroke="none"/>'+
   '<path d="M62 96h23v128H62zm295 0h23v128h-23Z" fill="url(#lemonWood)"/>'+
   '<path d="M32 91H403V136H32Z" fill="#67463388" stroke="none"/>'+
   series(10,i=>'<path transform="translate('+(67+i*31)+' 61)" d="M0 0h31l'+(i*8-32)+' 42v7q-19 31-39 0v-7Z" stroke-width="2.8" fill="'+(i%2?'#fff8cd':'#2dae75')+'"/>')+
   '<g transform="rotate(-3 221 51)"><rect x="57" y="14" width="329" height="69" rx="11" fill="#db7332"/><rect x="57" y="8" width="329" height="66" rx="11" fill="url(#lemonGold)"/>'+
   '<text x="106" y="56" textLength="265" lengthAdjust="spacingAndGlyphs" fill="#193968" stroke="#ffffd9" stroke-width="4" paint-order="stroke" font-size="44" font-weight="1000">LEMONADE</text></g>'+
   '<g transform="translate(7 10) rotate(-26 52 42)">'+fruit()+'</g>'+
   '<path d="M179 154q-41-16-29 20 6 16 28 13M173 143h71l-10 15 5 36q-31 14-65 0l8-36Z" fill="#b9f5f9" stroke="#205181"/>'+
   '<path d="M183 160h47l4 31q-26 10-54 0Z" fill="#ffe325" stroke="#f8a223"/><path d="M191 166v17" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'+
   '<circle cx="238" cy="150" r="15" fill="#fff57a" stroke="#eca91a"/><path stroke="white" stroke-width="2" d="M224 150h28m-14-14v28m-10-24 20 20m0-20-20 20"/>'+
   series(4,i=>'<path d="M271 '+(168-i*7)+'h41l-5 34h-31Z" fill="#e85034" stroke="#fff" stroke-width="3"/>')+
   '<g transform="translate(85 172) scale(.53)">'+fruit()+'</g>'+
   '<path d="M43 213H398V302H43Z" fill="url(#lemonWood)"/><path d="M46 263H395" stroke="#a95027"/>'+
   '<path d="M25 203H416V225H25Z" fill="#ffc569"/><path d="M29 209H412" stroke="#ffeda1"/>'+
   '<g transform="rotate(3 326 266)"><rect x="246" y="230" width="141" height="67" rx="4" fill="#173d3b" stroke="#8c4023" stroke-width="6"/>'+
   '<text id="lemonPrice" x="316" y="277" text-anchor="middle" fill="#fcfff4" stroke="none" font-size="41" font-weight="bold">'+money(price)+'</text></g>'+
   '<text x="147" y="278" transform="rotate(-4 147 278)" fill="#efff9e" font-size="36" font-style="italic" text-anchor="middle" paint-order="stroke">Field Day!</text></g>';
 }

 function pupil(style,x,y,scale,walking,drink,smile=true){
  const skin=['#be794c','#ffcd9e','#8b4e35','#ffd2ad','#e3a574','#ab6442'][style];
  const hair=['#442323','#e68528','#30212a','#613420','#362428','#241927'][style];
  const shirt=['#ff5d38','#3368cc','#9e53c4','#60bc3f','#ef4784','#fbaf22'][style];
  const cap=style===0||style===3;
  const leg=i=>'<g class="lemonLeg'+i+'" transform="translate('+(i?13:-12)+' -48)"><path d="M0 0v35" stroke="#2b4479" stroke-width="17"/><path fill="'+shirt+'" d="M9 28v16h-31Q-25 32-10 31Z"/><path d="M-21 42H9" stroke="white" stroke-width="5"/></g>';
  return '<g transform="translate('+x+' '+y+') scale('+scale+')"><ellipse rx="50" ry="8" fill="#a16c3a60"/><g class="'+(walking?'lemonWalking':'')+'" stroke="#3d2531" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">'+
   leg(0)+leg(1)+'<g class="lemonHead">'+
   '<path d="M10-88q27-11 26 15v20q-13 8-23 1Z" fill="#ef483a"/><path d="M-22-86q21-21 42 1l5 39h-52Z" fill="'+shirt+'"/>'+
   '<path d="M-23-60h42" stroke="white" stroke-width="6"/>'+
   (style===1||style===4?'<circle cx="36" cy="-114" r="21" fill="'+hair+'"/>':'')+
   '<path d="M-40-128Q-39-162-4-160Q37-162 36-128L31-108Q24-83-16-90Q-46-94-40-128Z" fill="'+skin+'"/>'+
   '<path d="M-45-124Q-50-167-10-169Q41-178 40-127L28-110 14-122 8-144-6-135-9-146Q-20-133-45-132Z" fill="'+hair+'"/>'+
   '<path d="M23-119q15-9 12 7-3 10-14 7" fill="'+skin+'"/>'+
   (cap?'<path d="M-43-142q7-44 56-31 22 5 25 25Z" fill="'+shirt+'"/><path d="M6-147q-46-9-70 8-11 11 65 0Z" fill="'+shirt+'"/>':'')+
   (style===2||style===5?series(5,i=>'<circle cx="'+(-35+16*i)+'" cy="'+(-147-Math.sin(i*.78)*17)+'" r="15" fill="'+hair+'" stroke="none"/>'):'')+
   '<g fill="#302132" stroke="none"><ellipse cx="-30" cy="-119" rx="4" ry="7"/><ellipse cx="-7" cy="-119" rx="4" ry="7"/></g>'+
   '<path d="'+(smile?'M-25-104q8 9 18-1':'M-24-100q7-7 15-2')+'" fill="none"/>'+
   (style===4?'<g fill="none"><circle cx="-30" cy="-119" r="10"/><circle cx="-6" cy="-119" r="10"/><path d="M-20-119h4m20 0h15"/></g>':'')+
   (drink?'<path d="M-52-88h32l-5 34h-22Z" fill="#ffe340"/><path d="M-51-88h31" stroke="white" stroke-width="6"/><path d="M-39-87l-5-13h-9" fill="none" stroke="#e32336"/>':'')+
   '<path d="M9-70'+(drink?'q-1 22-42 10c-19 0-18-17-4-15l30 1':'l-1 20q3 17-12 14-8-6-4-15v-15')+'" fill="'+skin+'"/><path d="M-9-86Q10-94 13-71H-11Z" fill="'+shirt+'"/></g></g></g>';
 }
 function tripBus(){
  return '<g class="tripBus"><ellipse cx="720" cy="302" rx="262" ry="13" fill="#ab7950" opacity=".55"/>'+
   '<g stroke="#342337" stroke-width="5" stroke-linejoin="round">'+
   '<path d="M462 280V209Q466 194 498 194L521 99Q525 72 556 72H935Q968 72 968 99V279Z" fill="url(#lemonGold)"/>'+
   '<rect x="624" y="43" width="231" height="49" rx="13" fill="#ffae12"/>'+
   '<text x="739" y="77" text-anchor="middle" font-size="31" fill="#231636" stroke="none">CLASS TRIP</text>'+
   '<path d="M536 107h60v90h-84Z" fill="#8ae6fe"/>'+
   series(5,i=>'<rect x="'+(608+69*i)+'" y="107" width="62" height="90" rx="6" fill="#89d9fa"/>')+
   '<path d="M488 218H967M490 257H966" stroke-width="9"/>'+
   '<path d="M457 261h33v20h-33Zm479 0h38v20h-38Z" fill="#8498a8"/>'+
   '<circle cx="477" cy="231" r="11" fill="#fffbe9"/><path d="M949 225h19v20h-19Z" fill="#db230a"/>'+
   [552,883].map(x=>'<circle cx="'+x+'" cy="278" r="35" fill="#373342"/><circle cx="'+x+'" cy="278" r="16" fill="#c9dce3"/>').join('')+
   '</g><clipPath id="busGlass"><path d="M604 103H954V195H604Z"/></clipPath><g clip-path="url(#busGlass)">'+
   series(5,i=>pupil(i,639+69*i,235,.66,false,false))+'</g></g>';
 }
 function line(s){
  const open=s.stage==='open',sale=s.sale,visitors=s.schedule[s.slot].visitors;
  if(s.stage==='final'&&s.cash-seed>=goal)return tripBus();
  const served=open||s.stage==='receipt'?sale.seen:0;
  const waiting=s.stage==='receipt'?[]:visitors.slice(served,served+5);
  const customer=served?visitors[served-1]:null;
  const walking=open&&!s.paused&&served>0&&!reduced();
  const queue=waiting.map(({style},i)=>pupil(style,542+112*i,281-i*4,1.03-i*.034,walking,false)).reverse().join('');
  const comment=customer?(s.stage==='receipt'&&sale.sold===sale.made?'Sold out!':sale.comment):'';
  return '<g class="'+(walking?'lemonLine':'')+'">'+queue+'</g>'+
   (customer?'<g class="'+(walking?'lemonExit':'')+'">'+pupil(customer.style,441,309,1.1,walking,sale.bought,sale.bought)+'</g>':'')+
   (comment?'<path d="M382 52q0-20 22-20h277q21 0 21 20v28q0 18-21 18H493l-30 27 4-27h-63q-22 0-22-19Z" fill="#fffdf0" stroke="#323054" stroke-width="4"/><text x="541" y="76" fill="#2e2345" font-size="28" text-anchor="middle">'+comment+'</text>':'');
 }
 function playground(s){
  const event=s.schedule[s.slot];
  return drawSvg('0 0 1000 318',schoolyard(event.temp)+kiosk(s.price)+'<g id="lemonLine">'+line(s)+'</g>');
 }
 function badge(i){
  const art=[
   fruit(),
   '<path d="M17 18h65L76 70H23Z" fill="#fafeff" stroke="#173e83" stroke-width="6"/><path d="M17 12H82M21 31H81" stroke="#3583cb" stroke-width="12"/><path d="M37 54 50 39 65 54 50 67Z" fill="#db4262"/>',
   '<path d="M19 13 63 4 85 18 79 60 40 74 14 55Z" fill="#82ebff" stroke="#265e93" stroke-width="6"/><path d="M21 17 43 32 80 20M43 31 38 68" fill="none" stroke="white" stroke-width="6"/>',
   '<path d="M17 13H80L69 71H29Z" fill="#ff5837" stroke="#94332a" stroke-width="5"/><path d="M24 32H75M27 50H73" stroke="white" stroke-width="9"/>'
  ];
  return drawSvg('0 0 100 80',art[i]);
 }
 const key=(cmd,label,cls='',disabled=false,title='')=>arcadeButton(cmd,label,'lemonKey '+cls,(disabled?'disabled ':'')+(title?'aria-label="'+title+'"':''));
 function stepper(value,down,up,min,max,name){
  return '<div class="lemonStep">'+key(down,'−','',min,'Decrease '+name)+'<b>'+value+'</b>'+key(up,'+','',max,'Increase '+name)+'</div>';
 }
 const priceControl=s=>stepper(money(s.price),'cheaper','dearer',s.price<=25,s.price>=200,'price');
 function plan(s){
  const event=s.schedule[s.slot],{cost}=cart(s);
  const short=cost>s.cash,minimum=short&&s.count===1&&s.recipe.every(n=>n===1)&&s.extra.every(n=>!n);
  return '<div class="lemonMix"><h3>Mix one pitcher</h3>'+
   s.recipe.map((n,i)=>'<div>'+badge(i)+goods[i]+stepper(n,'mixDown'+i,'mixUp'+i,n<=1,n>=4,goods[i])+'</div>').join('')+
   '</div><div class="lemonBatch"><h3>'+s.count+' pitcher'+(s.count>1?'s':'')+' • '+s.count*6+' cups</h3>'+
   stepper(s.count,'pitchDown','pitchUp',s.count===1,s.count===4,'pitchers')+
   '<h3>Price per cup</h3>'+priceControl(s)+'</div>'+
   '<div class="lemonPlan"><h3>'+event.name+' • '+event.visitors.length+' kids</h3>'+
   '<p>'+event.tip+' '+(event.mix[2]===3?'Lots of ice!':event.mix[2]===1?'Easy on ice.':'')+'</p>'+
   key('market','Shop • '+money(cost)+' ▸','shopKey')+
   (short?key(minimum?'finish':'small',minimum?'Out of cash • Finish':'Short on cash • Mix less','warnKey'):key('sell','Open Stand!','goKey'))+'</div>';
 }
 function shop(s){
  const {cost,packs,left}=cart(s);
  return '<div class="lemonOrders"><div class="lemonRow"><span>Supply</span><span>Have</span><span>Pack price</span><span>Buy packs</span><span>Left</span></div>'+
   goods.map((name,i)=>'<div class="lemonRow"><span>'+badge(i)+name+'</span><span>'+s.stock[i]+'</span><span>'+pack[i]+' for '+money(s.schedule[s.slot].costs[i])+'</span>'+
    stepper(packs[i],'packDown'+i,'packUp'+i,!s.extra[i],s.extra[i]===4,name+' packs')+'<span>'+left[i]+'</span></div>').join('')+
   '</div><div class="lemonBill"><h3>Supply shop</h3><p>The minimum is packed for you. Extra supplies keep, except ice melts after lunch.</p><strong>Order '+money(cost)+'</strong>'+key('plan','Back to mix','goKey')+'</div>';
 }
 function saleStats(s){
  const sale=s.sale;
  return '<h3>'+sale.sold+' of '+sale.made+' cups sold</h3><div class="lemonMeter"><i style="width:'+100*sale.sold/sale.made+'%"></i></div><strong>'+money(sale.earned)+' sales</strong><p>'+sale.misses+' walked away</p>';
 }
 function selling(s){
  return '<div class="lemonTally">'+saleStats(s)+'</div><div class="lemonLive"><h3>Price per cup</h3><div id="lemonLivePrice">'+priceControl(s)+'</div><p>Change it as you sell.</p></div>'+
   '<div class="lemonClock"><h3>'+(s.paused?'Recess paused':'Stand open!')+'</h3>'+key('pause',s.paused?'Resume':'Pause','goKey')+key('skip','Finish now »')+'</div>';
 }
 function refreshSale(s,advance=true){
  if(advance){
   $('#lemonLine').innerHTML=line(s);
   $('.lemonTally').innerHTML=saleStats(s);
   $('#lemonCash').textContent=money(s.cash);
   $('#lemonGoal').textContent=money(s.cash-seed)+' / $55';
  }else{
   $('#lemonPrice').textContent=money(s.price);
   const price=$('#lemonLivePrice');
   price.querySelector('b').textContent=money(s.price);
   price.querySelector('[data-do=arc_cheaper]').disabled=s.price===25;
   price.querySelector('[data-do=arc_dearer]').disabled=s.price===200;
  }
 }

 function receipt(s){
  const sale=s.sale;
  const quiz=sale.checked?'<strong>'+(sale.bonus?'Right! +50¢ bonus':'Change was '+money(200-sale.lastPrice))+'</strong>':
   sale.change?'<p>The last cup cost '+money(sale.lastPrice)+'. Paid with $2. Change?</p><div>'+sale.change.map((n,i)=>key('change'+i,money(n))).join('')+'</div>':'<p>No sales. Try lowering the price or adjusting the recipe.</p>';
  return '<div class="lemonResult"><h3>'+sale.sold+' / '+sale.made+' cups sold</h3><p>Sales &nbsp; '+money(sale.earned)+'</p><p>Supplies &nbsp; '+money(sale.cost)+'</p><strong>Net '+money(net(sale))+'</strong></div>'+
   '<div class="lemonQuiz"><h3>Cashier bonus</h3>'+quiz+'</div>'+
   '<div class="lemonNext"><h3>Bell report</h3><p>'+(sale.made-sale.sold)+' cups wasted<br>'+sale.melted+' ice melted</p>'+
    key('next',s.slot===7?'Trip results ▸':'Next bell ▸','goKey')+'</div>';
 }
 function final(s){
  const total=s.cash-seed;
  return '<div class="lemonTotal"><h3>'+(total>=goal?'Pack your bags!':'The bus fund')+'</h3><p>You raised <b>'+money(total)+'</b> of $55.</p><p>'+s.books.reduce((n,b)=>n+b.sold,0)+' cups sold in '+s.books.length+(s.books.length===1?' recess.':' recesses.')+'</p></div>'+
   '<div class="lemonChart"><h3>Net by recess</h3><div>'+s.books.map((b,i)=>'<span title="'+period(i)+' • '+money(net(b))+'"><i style="height:'+Math.min(100,Math.max(4,Math.abs(net(b))/20))+'%;background:'+(net(b)<0?'#bb3e25':'#339752')+'"></i>'+(i+1)+'</span>').join('')+'</div></div>'+
   '<div class="lemonNext">'+key('ledger','View sales')+key('replay','Play again','goKey')+'</div>';
 }
 function draw(s){
  const temp=s.schedule[s.slot].temp;
  const panel={plan,shop,open:selling,receipt,final}[s.stage](s);
  return '<div class="lemonGame" data-stage="'+s.stage+'"><div class="lemonHud"><b>'+period(s.slot)+'</b><span>'+temp+'°F &nbsp;'+(temp>=87?'Hot':temp>=76?'Sunny':'Cool')+'</span><span>Cash <b id="lemonCash">'+money(s.cash)+'</b></span><span>Trip <b id="lemonGoal">'+money(s.cash-seed)+' / $55</b></span>'+key('ledger','Books')+'</div><div class="lemonScene">'+playground(s)+'</div><div class="lemonDesk">'+panel+'</div></div>';
 }
 return {create,draw,action,pause};
})();
