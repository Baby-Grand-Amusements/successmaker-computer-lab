// A week at a boardwalk cart. Keep the accounts in whole cents.
function newStand(){
 const forecast=[82,...shuffled([69,75,88,96])];
 return {forecast,cash:1000,profit:0,batch:12,price:100,days:[],closed:false};
}
function money(cents){
 return (cents<0?'−':'')+'$'+(Math.abs(cents)/100).toFixed(2);
}
function standAction(s,a){
 if(a==='less'||a==='more')s.batch+=a==='less'?-2:2;
 if(a==='lower'||a==='higher')s.price+=a==='lower'?-25:25;
 if(a==='nextDay'){
  s.closed=false;
  s.cash=Math.max(s.cash,100);
  s.batch=Math.min(s.batch,2*Math.floor(s.cash/50));
 }
 if(a==='sell'&&!s.closed){
  const temp=s.forecast[s.days.length];
  const demand=Math.max(1,Math.round((temp-60)*.88*(1.85-s.price/125))+pickInt(3)-1);
  const sold=Math.min(s.batch,demand);
  const earned=sold*s.price-s.batch*25;
  s.days.push({sold,demand,earned});
  s.cash+=earned;
  s.profit+=earned;
  s.closed=true;
  live('Sold '+sold+' cones. Profit '+money(earned));
  if(earned>0)sample('coin');else blip('try');
 }
}
function snowCone(){
 return '<g stroke="#642a34" stroke-width="3.6" stroke-linejoin="round"><path fill="#fffeee" d="M9 37h82L50 98Z"/><path fill="#48c1ee" stroke="none" d="M24 53h51l-6 10H32zm14 21h23l-11 18z"/><path d="M9 43C-1 32 11 13 22 14Q44-9 63 7Q85 4 89 25Q106 43 79 50Q59 58 37 53Q19 53 9 43Z" fill="#ff396b"/><path fill="#ffbf15" stroke="none" d="M37 5Q55-2 62 10L53 51Q40 54 28 49Z"/><path fill="#92ec25" stroke="none" d="M63 9Q74 6 83 21L74 50 54 51Z"/><path d="M16 29q1-8 8-8m9-6q5-6 12-6" stroke="white" stroke-width="6" stroke-linecap="round"/></g>';
}
function boardwalk(temp,price){
 const cloud='<path fill="#fff" d="M0 40Q-10 20 23 21Q43-22 75 15Q114 4 117 30Q149 28 146 40Z"/>';
 const palm='<path fill="#b86c23" stroke="#733411" stroke-width="5" d="M0 540Q105 369 65 160L91 150Q145 315 61 545Z"/><g transform="translate(72 170)" stroke="#116b34" stroke-width="4">'+
  series(6,i=>'<path transform="rotate('+(-45+i*50)+')" fill="'+(i%2?'#2fc640':'#80dd30')+'" d="M0 0Q78-96 160 0L91-17 100-27 76-15 46-19 51-29 36-17Z"/>')+'</g>';
 return drawSvg('0 0 1000 691','<defs><linearGradient id="skyArc" x2="0" y2="1"><stop stop-color="#1694ff"/><stop offset="1" stop-color="#bdf6ff"/></linearGradient></defs>'+
 '<path fill="url(#skyArc)" d="M0 0h1000v430H0z"/><circle cx="468" cy="136" r="61" fill="#ffef37" stroke="#fff8ce" stroke-width="10"/>'+
 '<g transform="translate(56 63) scale(1.24)">'+cloud+'</g><g transform="translate('+(temp<80?332:216)+' 110) scale(1.41)">'+cloud+'</g>'+
 '<path fill="#078fd3" d="M0 326h1000v230H0z"/><path fill="#18dedf" d="M0 410q300-45 1000-11v172H0Z"/>'+
 series(19,i=>'<path fill="#eeffff" d="M'+(i*61%670)+' '+(335+(i*73)%129)+'l40-3 36 3-26 3z"/>')+
 '<path d="M-10 457Q102 485 276 435T660 450L1000 468V691H0Z" fill="#ffe59b" stroke="#fff" stroke-width="11"/>'+palm+
 '<ellipse fill="#c4924f" opacity=".55" cx="327" cy="632" rx="275" ry="35"/><g stroke="#642926" stroke-width="7" stroke-linejoin="round">'+
 '<path fill="#df843d" d="M131 226h28v334h-28zm350 0h28v330h-28Z"/>'+
 '<rect x="121" y="466" width="396" height="159" rx="9" fill="#f64834"/><path fill="#ffce23" d="M130 499H511v29H130zm0 90H511v25H130z"/>'+
 '<path d="M101 460h436v35H101Z" fill="#ffedd4"/>'+
 series(2,i=>'<circle cx="'+(153+i*324)+'" cy="617" r="38" fill="#262138"/><circle cx="'+(153+i*324)+'" cy="617" r="19" fill="#d8e8fc"/>')+
 series(3,i=>'<g transform="translate('+(170+i*54)+' 365)"><path fill="'+['#ef1567','#ffc10a','#2abc4f'][i]+'" d="M14 3h16v21l12 10v53H1V34l13-10Z"/><path d="M2 42h39v28H2Z" fill="#fff8dd"/></g>')+
 '<path fill="#3d3834" d="M348 334h180v118H348Z" stroke="#b46229" stroke-width="13"/>'+
 series(8,i=>'<path d="M'+(141+i*45)+' 184h45l'+(i*12-36)+' 76v16q-28 58-57 0v-16Z" fill="'+(i%2?'#fff2bf':'#ef4437')+'" stroke-width="4"/>')+
 '<rect x="155" y="93" width="332" height="98" rx="19" fill="#fff1a1"/></g>'+
 '<g text-anchor="middle" font-weight="1000"><text x="337" y="157" font-size="44" fill="#d02222" letter-spacing="-2">SNOW CONES</text><text x="438" y="373" font-size="24" fill="#fff">TODAY</text><text x="438" y="427" font-size="45" fill="#ffe34b">'+money(price)+'</text><text x="318" y="576" font-size="43" fill="#fff">ICE COLD!</text></g>'+
 '<g transform="translate(56 65) rotate(-13 53 65) scale(1.16)">'+snowCone()+'</g>');
}
function drawStand(s){
 const day=s.days.length-(s.closed?1:0),temp=s.forecast[day],last=s.days[day];
 const adjust=(label,value,less,more,min,max)=>'<div class="standAdjust"><b>'+label+'</b>'+gameButton(less,'−',min,'Decrease '+label)+'<strong>'+value+'</strong>'+gameButton(more,'+',max,'Increase '+label)+'</div>';
 let content='<h2>'+['Monday','Tuesday','Wednesday','Thursday','Friday'][day]+' &nbsp; '+temp+'°F</h2><p>'+(temp>85?'Hot! Expect a crowd.':temp>78?'Sunny beach weather.':'Cool. Fewer swimmers.')+'</p>'+
  '<p class="standLine">Cash box <b>'+money(s.cash)+'</b></p>';
 if(!s.closed){
  content+=adjust('Cones',s.batch,'less','more',s.batch<=2,s.batch>=48||(s.batch+2)*25>s.cash)+adjust('Price',money(s.price),'lower','higher',s.price<=50,s.price>=200)+
   '<p class="standLine">Ice at 25¢ each <b>'+money(s.batch*25)+'</b></p><p>Leftover ice melts!</p>'+gameButton('sell','Open for Business');
 }else{
  content+='<p class="standLine">Sold '+last.sold+' of '+s.batch+'<b>'+money(last.sold*s.price)+'</b></p><p class="standLine">Supply cost <b>'+money(s.batch*25)+'</b></p><p class="standLine">Today’s profit <b>'+money(last.earned)+'</b></p>'+
  '<p>'+(s.days.length===5?(s.profit>=3000?'You reached your goal!':'Week over. Try for $30!'):s.cash<100?'Club grant refills $1.':last.demand>s.batch?(last.demand-s.batch)+' more wanted cones.':last.demand===s.batch?'Just enough ice!':'Try a smaller batch.')+'</p>'+
  (s.days.length===5?gameButton('replay','Play Again'):gameButton('nextDay','Next Day ▶'));
 }
 return '<div class="standArt">'+boardwalk(temp,s.price)+'</div><div class="standProfit">Week’s profit &nbsp; '+money(s.profit)+' &nbsp; / &nbsp; $30</div><div class="standPaper">'+content+'</div>';
}
