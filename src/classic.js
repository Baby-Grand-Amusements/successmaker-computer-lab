// Early courseware conventions adapted to the demo's short sessions.
let columns=false,ink=-1;
const wordBank=[
 [['chalk','A soft stick for writing on a board.','A bag for holding toys.'],['bridge','A way to cross over something.','A place where you buy food.'],['playground','An outdoor place to play.','A room for storing books.']],
 [['trail','A line of clues left behind.','A kind of window.'],['croak','A low, rough sound.','A quiet place to hide.'],['chorus','Many voices sounding together.','A bucket of water.']],
 [['creek','A small stream.','A type of fish.'],['nudged','Pushed gently.','Looked carefully.'],['blanket','A warm cloth covering.','A cup with a lid.']]
];
const wordEntry=()=>wordBank[activeBook%wordBank.length][current];
const toolsArt=[
 '<path d="M12 14C11 1 35 2 33 15C32 23 22 19 22 29M22 35v2" stroke="#241881" stroke-width="6" fill="none"/>',
 '<path d="M7 25V19a15 15 0 0 1 30 0v9" stroke="#232342" stroke-width="4" fill="none"/><path fill="#2068bd" stroke="#1a2446" stroke-width="2" d="M3 22l10-3 3 17-9 2zm38 0-10-3-3 17 9 2z"/>',
 '<path d="M5 7L17 13Q22 11 27 13L39 7L37 29Q22 47 7 29Z" fill="#e29134" stroke="#682619" stroke-width="2"/><g fill="white" stroke="#291927"><ellipse cx="15" cy="22" rx="6" ry="7"/><ellipse cx="29" cy="22" rx="6" ry="7"/></g><circle cx="16" cy="23" r="3"/><circle cx="28" cy="23" r="3"/><path d="M18 28h8l-4 6Z" fill="#693520"/>',
 '<path d="M15 14V8h14v6" stroke="#231730" stroke-width="4" fill="none"/><path fill="#c32b18" stroke="#602023" stroke-width="2" d="M4 14h36v21H4Z"/><path d="M4 23H40" stroke="#521722" stroke-width="3"/><path d="M18 19h8v10h-8z" stroke="#502102" fill="#fff096"/>',
 '<path d="M3 7L22 10L41 7V34L22 38L3 34Z" fill="#247641" stroke="#122c45" stroke-width="2"/><path d="M7 5L22 8L37 5V30L22 34L7 30Z" fill="#fff5ad"/><path d="M22 9v24m-12-20 9 2m6 0 9-2m-24 5 9 2m6 0 9-2" stroke="#6d3e11" stroke-width="1.6"/>',
 '<path d="M7 4h30v35H7Z" stroke="#1f2540" stroke-width="2" fill="white"/><path d="M12 13h20" stroke="#3458b2" stroke-width="4"/><path d="M12 22h14" stroke="#118a50" stroke-width="4"/><path d="M12 31h9" stroke="#bf361c" stroke-width="4"/>'
];
function dock(reading){
 const cmds=reading?['hint','repeat','tutor','words','glossary','chart']:['hint','repeat','tutor','box','glossary','chart'];
 const labels=['Help','Repeat','Tutor',reading?'Word Study':'Toolbox','Glossary','Report'];
 return '<nav class="courseDock" aria-label="Lesson tools">'+cmds.map((n,i)=>button('study_'+n,'<svg viewBox="0 0 44 44" aria-hidden="true">'+toolsArt[i]+'</svg><span>'+labels[i]+'</span>','roundTool','title="'+labels[i]+'"')).join('')+'</nav>';
}
function classicMath(){
 columns=false;
 const [a,b,op]=math[current];
 const keypad=[7,8,9,4,5,6,1,2,3,0,'⌫','OK'].map(n=>button(n==='⌫'?'erase':n==='OK'?'check':'digit'+n,n,'key',n==='⌫'?'aria-label="Erase"':'')).join('');
 return '<div class="mathPaper"><div class="vertical"><i class="stripe"></i><small class="carried"></small><div>'+a+'</div><div><span>'+op+'</span>'+b+'</div><output id="digits">?</output></div><div class="tenPad"><div class="keypad">'+keypad+'</div>'+button('study_columns','Column Practice','metal','aria-pressed="false"')+'</div></div>';
}
function classicReading(){
 const [title,passage,prompt,choices]=stories[current],word=wordEntry()[0];
 return '<div class="reader"><h2>'+title+'</h2><p>'+passage.replace(word,button('study_glossary',word,'hotWord'))+'</p><strong>'+prompt+'</strong><div>'+choices.map((c,i)=>button('ans'+i,c,'metal')).join('')+'</div></div>';
}
function courseTask(){
 done=false;tries=0;digits='';
 const reading=selection===0;
 show('exercise',labels[selection]+' '+(current+1)+' of 3','<div class="study '+(reading?'read':'sums')+'"><div class="ribbon"><strong>'+labels[selection]+'</strong><span>'+(current+1)+' of 3</span></div>'+(reading?classicReading():classicMath())+'<div class="feedback" role="status">'+(reading?'Click the underlined word for its meaning.':'Enter the answer. Click OK to check.')+'</div>'+dock(reading)+'</div>',
  name()+' • '+(current+1)+' of 3',opener('Report','report')+opener('Stop','stop'));
}
function updateSum(){
 const out=$('#digits'),[a,b,op,answer]=math[current];
 out.textContent=digits||'?';
 $('.vertical').classList.toggle('toTens',columns&&digits.length===1&&answer>=10);
 $('.vertical').classList.toggle('complete',done);
 const carry=op==='+'&&a%10+b%10>=10;
 $('.carried').textContent=carry&&(done||columns&&digits.length)?'1':'';
 if(columns&&!done){
  $('.feedback').textContent=!digits?'Start with the ones on the right.':digits.length<String(answer).length?'Now enter the tens digit.':'Click OK to check.';
 }
}
function mathInput(s){
 if(done||view!=='exercise'||selection!==2)return;
 const answer=math[current][3];
 if(s==='erase')digits=columns?digits.slice(1):digits.slice(0,-1);
 else if(columns){
  const expected=String(answer).split('').reverse()[digits.length];
  if(!expected)return;
  if(s!==expected){tries++;blip('try');$('.feedback').textContent=digits?'Look again at the tens.':'Check the ones digit.';return}
  digits=s+digits;
 }else if(digits.length<3)digits+=s;
 updateSum();
}
function studyAction(cmd){
 if(cmd==='ink'){ink=ink<0?0:(ink+1)%paints.length;showInk();return}
 if(view!=='exercise')return;
 const [a,b,op,answer,hint]=math[current];
 const [title,passage,prompt,choices,correct,clue]=stories[current];
 const [word,meaning,other]=wordEntry(),reading=selection===0;
 if(cmd==='columns'&&!done){
  digits='';columns=!columns;updateSum();
  const btn=$('[data-do=study_columns]');btn.setAttribute('aria-pressed',String(columns));
  btn.textContent=columns?'Whole Answer':'Column Practice';
  if(!columns)$('.feedback').textContent='Enter your answer from left to right.';
  scene.focus();return;
 }
 if(cmd==='glossary')return popup('Glossary',reading?'<p><strong>'+word+'</strong></p><p>'+meaning+'</p>':'<p><b>Ones</b> are individual units. Ten ones make one ten.</p><p>A <b>sum</b> is the answer to an addition problem.</p><p>A <b>difference</b> is the result of subtraction. A <b>product</b> is the result of multiplication.</p>');
 if(cmd==='words'){
  const order=shuffled([meaning,other]);
  return popup('Word Study','<p>What does <b>'+word+'</b> mean in this story?</p>'+order.map((s,j)=>'<p><b>'+(j+1)+'.</b> '+s+'</p>').join(''),order.map((s,j)=>['Choice '+(j+1),()=>{
   const ok=s===meaning;blip(ok?'yes':'try');popup('Word Study','<p>'+(ok?'That’s right!':'Try reading the sentence again.')+'</p><p><strong>'+word+'</strong> — '+meaning+'</p>');
  }]));
 }
 if(cmd==='chart')return progressChart();
 if(cmd==='box')return counters(a);
 if(cmd==='repeat'){
  const words=reading?passage+' '+prompt:a+({'×':' times ','+':' plus ','−':' minus '})[op]+b;
  const voice=sound&&window.speechSynthesis?.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang));
  if(voice){
   const speech=new SpeechSynthesisUtterance(words);speech.voice=voice;speech.rate=.89;
   speechSynthesis.cancel();speechSynthesis.speak(speech);
   dialog.addEventListener('close',()=>speechSynthesis.cancel(),{once:true});
  }
  live(words);
  return popup('Repeat','<p>'+words+'</p>'+(voice?'':'<p>'+(sound?'Text replay • No local English voice available.':'Sound is off.')+'</p>'));
 }
 if(cmd==='hint'){
  if(!done)tries++;
  return popup('Worked Example',reading?'<p>'+prompt+'</p><p><strong>'+choices[correct]+'</strong></p><p>'+clue+'</p>':'<p><b>'+a+' '+op+' '+b+' = '+answer+'</b></p><p>'+hint+'</p><p>'+explainSum(a,b,op)+'</p>');
 }
 if(cmd==='tutor'){
  if(reading)return popup('Tutor',owlTip(title,clue));
  const [x,y,sign]=[[16,8,'+'],[37,8,'−'],[4,6,'×']][current];
  const prompts=[
   [['How much do we add to 16 to make 20?',4,6],['That leaves 4 of the 8. What is 20 + 4?',24,28]],
   [['Start with 37. What is 37 minus 10?',27,17],['We took away 2 too many. What is 27 + 2?',29,25]],
   [['Make two groups of 6. How many is that?',12,8],['Double that to get four groups. What is 12 + 12?',24,18]]
  ][current];
  const practice=(step=0,retry=false)=>{
   const [line,right,other]=prompts[step];
   const buttons=shuffled([right,other]).map(n=>[String(n),()=>{
    blip(n===right?'yes':'try');
    if(n!==right)return practice(step,true);
    if(step===0)return practice(1);
    popup('Tutor',owlTip('Good work!',x+' '+sign+' '+y+' = '+right+'. Try that same idea on your own problem.'));
   }]);
   popup('Tutor',owlTip('Practice • '+x+' '+sign+' '+y,(retry?'Try once more. ':'')+line),[['Back'],...buttons]);
  };
  return popup('Tutor',owlTip('Think it through',hint),[['Practice',()=>practice()],['OK']]);
 }
}
function owlTip(title,tip){
 return '<div class="about"><svg viewBox="0 0 44 44">'+toolsArt[2]+'</svg><b>'+title+'</b></div><p>'+tip+'</p>';
}
function explainSum(a,b,op){
 if(op==='×')return Array(a).fill(b).join(' + ')+' = '+a*b+'.';
 if(op==='−')return a+' − '+(b-b%10)+' = '+(a-b+b%10)+'. Subtract '+b%10+' more to get '+(a-b)+'.';
 const ones=a%10+b%10;
 return 'The ones add up to '+ones+'. '+(ones>=10?'Write '+ones%10+' and carry one ten. ':'')+'You have '+Math.floor((a+b)/10)+' tens in all.';
}
function counters(n){
 const html='<div class="countTools"><div class="countBoard"></div><p></p></div>';
 popup('Toolbox • Counting Board',html);
 const board=$('.countBoard');
 function paintBeads(){
  board.innerHTML=Array.from({length:100},(_,i)=>'<i class="'+(i<n?'lit':'')+'"></i>').join('');
  $('.countTools p').textContent=n+' counters';
 }
 for(const step of [-10,-1,1,10]){
  const b=document.createElement('button');b.className='classic';b.textContent=(step>0?'+':'')+step;
  b.onclick=()=>{n=Math.min(100,Math.max(0,n+step));paintBeads();blip('click')};$('.countTools').append(b);
 }
 paintBeads();
}
function progressChart(){
 const attempted=current+Number(done),miss=attempted-score;
 const row=(t,n,c)=>'<div class="chartLine"><span>'+t+'</span><div><i style="width:'+(n*100/3)+'%;background:'+c+'"></i></div><b>'+n+'</b></div>';
 popup('Session Report','<div class="oldReport"><strong>'+labels[selection]+'</strong>'+(selection===2?'<p>'+attempted+' ribbon points</p>':'')+row('First try',score,'#6ae363')+row('Practice',miss,'#ffb75d')+'<p>'+(attempted?Math.round(score/attempted*100)+'% right on the first try':'No exercises finished yet.')+'</p></div>',[['Done']]);
}
const paints=['#22325d','#d52d3b','#15813d','#ffcf29','#fafafa'];
function showInk(){
 const box=$('.skybox'),brush=$('[data-do=study_ink]');
 if(!box||!brush)return;
 box.classList.toggle('drawing',ink!==-1);
 brush.setAttribute('aria-pressed',String(ink>=0));brush.style.setProperty('--inkColor',paints[ink]||paints[0]);
 $$('.tools [data-do^=stamp]').forEach(el=>el.setAttribute('aria-pressed',String(ink<0&&el.dataset.do==='stamp'+stamp)));
}
function freehand(){
 const box=$('.skybox');let line;
 function point(e){
  const pos=box.getBoundingClientRect();
  const x=Math.max(0,Math.min(1000,Math.round((e.clientX-pos.left)*1000/pos.width)));
  const y=Math.max(0,Math.min(440,Math.round((e.clientY-pos.top)*440/pos.height)));
  return x+','+y;
 }
 box.onpointerdown=e=>{
  if(ink<0||e.button!==0||!e.isPrimary||painting.length>=50)return;
  box.setPointerCapture(e.pointerId);line=['ink',ink,[point(e),point(e)]];painting.push(line);draw();
 };
 box.onpointermove=e=>{
  if(!line||!e.isPrimary||line[2].length>=1800)return;
  line[2].push(point(e));box.lastElementChild.firstElementChild.setAttribute('points',line[2].join(' '));
 };
 box.onlostpointercapture=()=>{line=null};showInk();
}
function brushLine(color,points){
 return '<svg class="stroke" viewBox="0 0 1000 440" preserveAspectRatio="none"><polyline stroke="'+paints[color]+'" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" points="'+points.join(' ')+'"/></svg>';
}
