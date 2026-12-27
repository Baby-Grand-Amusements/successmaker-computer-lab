// The local readings precede the ten print books in the catalog.
const library=[
 {id:421,kind:0,title:'The Last Stop',author:'June Bell',level:'2.4',points:0.5,art:4,theme:'rail',
 pages:[
  'Every Saturday, Rosa and her father rode the little red train to the lake. One morning, Rosa found a red mitten on the seat. Inside it was a folded paper star.',
  'They asked everyone in their car about the mitten. No one claimed it. At the last stop, a boy stood by the ticket window. His left hand was bare. In his right hand he held a paper moon.',
  '“Did you make a star, too?” Rosa asked. The boy grinned. He took his mitten and put the star beside the moon. “Now I can finish my sky,” he said.'
 ],
 questions:[
  ['Where were Rosa and her father going?','To the lake','To a concert','To the zoo','To the library'],
  ['What was inside the mitten?','A paper star','A ticket','A coin','A paper moon'],
  ['Where was the boy standing?','By the ticket window','On a bridge','Inside a boat','Near the school'],
  ['Which clue helped Rosa find the owner?','The boy had one bare hand.','A name was on the seat.','The boy had a red hat.','Her father knew the boy.'],
  ['Why was the paper star important to the boy?','He needed it for his picture.','It was his train ticket.','He wanted to sell it.','It showed the way home.']
 ]},
 {id:637,kind:0,title:'A Light on the Reef',author:'Ellis Shore',level:'3.1',points:1,art:3,theme:'sea',
 pages:[
  'At the aquarium, Arun kept a notebook about an octopus called Plum. Every afternoon she hid in the same clay pot. At closing time, a bright blue stone appeared at the mouth of the pot.',
  'Arun suspected the keeper was putting it there. So the keeper agreed to stay with him after feeding time. They sat quietly on the bench. The lights dimmed. For ten minutes, nothing happened.',
  'A long arm reached out, rolled the stone across the sand and set it in front of the pot. A stripe of light caught it. Blue spots danced on the glass. Arun opened his notebook and crossed out the word “keeper.”'
 ],
 questions:[
  ['Where did Plum spend her afternoons?','In a clay pot','Under a bench','On the glass','Behind a log'],
  ['What color was the stone?','Blue','Green','Red','White'],
  ['Who did Arun think moved the stone at first?','The keeper','A visitor','His teacher','Another fish'],
  ['What did Arun and the keeper do after feeding time?','They watched quietly.','They polished the stone.','They scrubbed the glass.','They walked home.'],
  ['Why did Arun change his notes?','He saw Plum move the stone.','His pen ran out.','The light went out.','The stone was gone.']
 ]},
 {id:805,kind:0,title:'Signals at Sunrise',author:'Kit Vega',level:'4.2',points:1.5,art:6,theme:'cosmos',
 pages:[
  'Before breakfast, Bea carried a flashlight and a square of red paper out to the porch. Her cousin Leo was camping across the valley. The night before, they had agreed on a signal. Three red flashes meant that the model rocket was ready.',
  'Bea fastened the paper over the lens. She flashed once, twice, three times. No answer. The sun was rising behind her, flooding the hillside with light. From Leo’s tent, her flashlight would look as faint as a firefly at noon.',
  'She remembered the bright silver lid of an old cookie tin. By tipping the lid she could send a patch of sunlight across the valley. She covered it with the red paper and tried again. Three bright flashes came back. An hour later, two cousins stood in the meadow counting backward from ten.'
 ],
 questions:[
  ['What did three red flashes mean?','The rocket was ready.','Breakfast was ready.','Go back to sleep.','Look for the tent.'],
  ['Why was the flashlight difficult to see?','The sun was bright.','It began to rain.','The valley was foggy.','The batteries were missing.'],
  ['Which object did Bea use as a reflector?','A cookie tin lid','A drinking glass','A compass','A watch'],
  ['What did the return signal tell Bea?','Leo had seen the message.','The tent had fallen.','The launch was canceled.','The paper was torn.'],
  ['What will the cousins most likely do next?','Launch their rocket','Pack a lunch','Buy batteries','Build a porch']
 ]},
 {id:217,kind:1,title:'Words in Context',author:'Reading Lab',level:'3.0',points:0.5,art:0,theme:'clockshop',
 pages:['A clue can hide in the words next to an unfamiliar word. Read the whole sentence before choosing a meaning.','For example, “Sam was drenched after the rain” suggests that drenched means very wet. Now try five sentences.'],
 questions:[
  ['“Rina whispered so the baby could sleep.” How did she speak?','Softly','Angrily','Loudly','Quickly'],
  ['“The narrow trail was only wide enough for one person.” What does narrow mean?','Not very wide','Made of mud','Steep','Very long'],
  ['“Ben repaired his broken skate.” Which word could replace repaired?','Fixed','Lost','Painted','Borrowed'],
  ['“Milo peered through the tiny hole.” What did Milo do?','Looked carefully','Shouted','Ran away','Pointed'],
  ['“The kitten vanished. No one could find it.” What does vanished mean?','Disappeared','Made a noise','Fell asleep','Grew larger']
 ]},
 {id:118,kind:2,title:'The Maple Grove News',author:'Room 6',level:'3.4',points:0.5,art:7,theme:'rail',
 pages:['School Garden Opens Friday\n\nRoom 6 will open the school garden at noon on Friday. The entrance is behind the library. Visitors should bring a cup for lemonade.','Third graders spent six weeks growing lettuce. When a turtle nibbled the first leaves, the class built a low fence. At the opening, two students will show guests how to plant seeds in paper cups.'],
 questions:[
  ['When does the garden open?','Friday at noon','Monday at noon','Friday after school','Thursday morning'],
  ['Where is the entrance?','Behind the library','By the gym','Across the street','In the lunchroom'],
  ['What should visitors bring?','A cup','A notebook','A shovel','A flashlight'],
  ['Why did the class build a fence?','To protect the lettuce','To mark a race','To hold a sign','To block the wind'],
  ['What will two students demonstrate?','How to plant seeds','How to make lemonade','How to fold a boat','How to build a shed']
 ]},
 ...schoolShelf,...fables
];
const readerNode=$('#readingApp'),readerFoot=$('#readingFoot');
const studentNames=['Jamie Park','Maya Chen','Sam Rivera'];
function newReader(){return {page:'roster',profile:user,kind:0,shelf:0,book:0,leaf:0,record:{},picks:[],idx:0,answer:-1}}
let ar=newReader();
const arButton=(cmd,title,attr='')=>button('ar_'+cmd,title,'arButton',attr);
const arStudent=()=>studentNames[ar.profile];
const pointsFor=(book,score)=>score>=3?Math.round(book.points*score*2)/10:0;
const arTotal=()=>library.reduce((n,b,i)=>n+pointsFor(b,ar.record[i]?.best||0),0);
const arInfo=()=>'<div class="arIdentity">Class &nbsp; Ms. Reed’s third grade<br>Name &nbsp; '+arStudent()+' &nbsp; · &nbsp; ID '+(3061+ar.profile)+'</div>';
const arPencil='<i class="arPencil" aria-hidden="true"></i>';
const arSections=['Reading Practice','Literacy Skills','Other Reading'];
function openReader(){
 if(ar.page==='roster'&&!readerNode.childElementCount)ar.profile=user;
 showApp('reader');renderReader();
}
function exitReader(){
 const quit=()=>{ar=newReader();readerNode.replaceChildren();closeWindow()};
 if(ar.page==='roster')quit();
 else ask('Quit Accelerated Reader?','Return to the desktop? '+scoreBooks.status('reader',ar.profile),'Quit',quit);
}
function readerMenu(key){
 return {
  file:[['Switch to SuccessMaker','open'],['Log Out…','ar_logout',false,ar.page==='roster'],null,['Close Window','closeWindow'],['Quit Accelerated Reader…','quit']],
  edit:[['Student Record','ar_records',false,['roster','quiz'].includes(ar.page)],['Goals and Points','ar_goals',false,['roster','quiz'].includes(ar.page)]],
  help:[['Reader Help…','help',false,false,'F1'],['Historical References…','sources'],['About Accelerated Reader…','ar_about']]
 }[key];
}
function readerHelp(){
 const tips={
  roster:'Pick a fictional student and click Login. No account or password is needed.',
  menu:'Open Reading Practice to see our library. Choose Library Books for print titles, or Read Here to read a whole story on this Mac.',
  list:'Choose a title and click Read or Book Card. Library Books lists 10 print titles from a May 2004 quiz catalog, in order of their 2007 third-grade popularity. Our quizzes are original.',
  book:'Turn the pages with the arrow keys. You can return to the list or begin the quiz.',
  quiz:'Pick A, B, C or D. Click Next or press Return. You can change your choice until you move on.',
  result:'Print a fictional take-home report or click Review to check the answers.',
  review:'Your choice is listed first, followed by the correct answer.',
  records:'The best result for each title counts toward your points. Use Reset to clear only this fictional reader’s record.',
  goals:'Your reading goal is three points. Score at least three out of five to earn points. Replays can improve your best score.'
 };
 popup('Accelerated Reader Help','<p>'+tips[ar.page]+'</p><p>Switch applications using the menu in the upper right. Each demo has its own session.</p>');
}
function matchesShelf(b){
 return b.kind===ar.kind&&(ar.shelf===0||Boolean(b.rank)===(ar.shelf===1));
}
function shelfInfo(){
 const b=library[ar.book];
 return library.filter(matchesShelf).length+' titles  •  '+(b.rank?'Print book  •  Grade 3 rank in 2007: '+b.rank:'Read on this computer');
}
function libraryCard(b){
 return '<article class="libraryCard"><header><strong>Maple Grove Elementary</strong>School Library</header>'+
  '<div class="cardTitle"><b>'+b.title+'</b><i>'+b.author+'</i></div><p>'+b.pages[0]+'</p>'+
  '<footer><span>Quiz #'+b.id+'　 BL '+b.level+'　 '+b.points.toFixed(1)+' pts.</span><strong>Grade 3 • 2007 • #'+b.rank+'</strong></footer>'+
  '<small>Read the print book before taking this practice quiz.</small></article>';
}
function readerList(){
 const tabs=ar.kind===0?'<div class="shelves">'+['All Titles','Library Books','Read Here'].map((label,i)=>arButton('shelf'+i,label,'aria-pressed="'+(ar.shelf===i)+'"')).join('')+'</div>':'';
 const rows=library.map((b,i)=>matchesShelf(b)?button('ar_pick'+i,'<span>'+b.id+'</span><span>EN</span><b>'+b.title+'</b><span>'+b.author+'</span><span>'+b.level+'</span><span>'+b.points.toFixed(1)+'</span>','arRow','aria-pressed="'+(i===ar.book)+'"'):'').join('');
 return tabs+'<div class="arGrid quizzes scrollList"><div class="arRow"><span>Quiz ID</span><span>Lang</span><span>Title</span><span>Author</span><span>BL</span><span>Pts.</span></div><div class="arRows">'+rows+'</div><small>'+shelfInfo()+'</small></div>';
}
function readerRecord(goals){
 const total=arTotal();
 if(goals)return '<div class="goalSheet">'+decal(0)+'<h2>'+arStudent()+'’s Reading Goal</h2><p>'+total.toFixed(1)+' of 3.0 points earned</p><div class="arMeter"><i style="width:'+Math.min(100,total/3*100)+'%"></i></div><p>'+(total>=3?'You met your reading goal!':'Your best score for each title counts.')+'</p></div>';
 return '<div class="arGrid recordTable scrollList"><div class="arRow"><span>Title</span><span>Tries</span><span>Last</span><span>Best</span><span>Points</span></div><div class="arRows" tabindex="0">'+library.map((b,i)=>{
  const r=ar.record[i];if(!r)return '';
  return '<div class="arRow"><span>'+b.title+'</span><span>'+(r?.count||0)+'</span><span>'+(r?r.last*20+'%':'—')+'</span><span>'+(r?r.best*20+'%':'—')+'</span><span>'+pointsFor(b,r?.best||0).toFixed(1)+'</span></div>';
 }).join('')+'</div><small>Total &nbsp; '+total.toFixed(1)+' points　 '+scoreBooks.status('reader',ar.profile)+'</small></div>';
}
function takeHome(b){
 const {last:n,when}=ar.record[ar.book];
 const greeting=n===5?'A perfect score':n>=3?'Good reading':'Keep practicing';
 return '<div class="goalSheet takeHome">'+
  '<header><b>Accelerated Reader</b><span>'+when+'</span></header>'+
  '<h2>'+arSections[b.kind]+' TOPS Report</h2>'+
  '<p>Maple Grove Elementary &nbsp; • &nbsp; Ms. Reed’s third grade</p>'+
  '<h3>'+greeting+', '+arStudent()+'!</h3>'+
  '<p><b>'+b.title+'</b> &nbsp; by '+b.author+'</p>'+
  '<p>Quiz No. '+b.id+' &nbsp;&nbsp;&nbsp; Book level '+b.level+'</p>'+
  '<div class="topsScore"><strong>'+n+' of 5 correct &nbsp; '+n*20+'%</strong><b>'+pointsFor(b,n).toFixed(1)+' of '+b.points.toFixed(1)+' points</b></div>'+
  '<p>Total points &nbsp; '+arTotal().toFixed(1)+' &nbsp; (best scores)</p>'+
  '<footer>Parent signature ____________________ &nbsp; <b>Demo copy</b></footer></div>';
}
function renderReader(){
 const b=library[ar.book];
 let title='',body='',commands='',status=ar.page==='roster'?'Demo profiles • Scores kept locally':arStudent();
 const back=arButton('back','Back'),help=arButton('help','Help'),take=arButton('take','Take Quiz');
 if(ar.page==='roster'){
  title='Select your name';
  body='<div class="arGrid roster"><div class="arRow"><span>Name</span><span>ID</span><span>Grade</span></div>'+studentNames.map((n,i)=>button('ar_profile'+i,'<span>'+n.split(' ').reverse().join(', ')+'</span><span>'+(3061+i)+'</span><span>3</span>','arRow','aria-pressed="'+(i===ar.profile)+'"')).join('')+'<small>'+(ar.profile+1)+' / 3</small></div>';
  commands=help+'<span>Class &nbsp; Ms. Reed’s third grade</span>'+arButton('quit','Quit')+arButton('login','Login');
 }else if(ar.page==='menu'){
  title='Select a button below';
  const tasks=[['kind0','Take Reading Practice Quizzes','Library books and stories to read here.'],['kind1','Take Literacy Skills Tests','Use clues to find word meanings.'],['kind2','Take Other Reading Quizzes','Read the school newspaper.'],['records','View Student Record Report','Look at your quiz scores.'],['goals','View Goals and Points','See your reading progress.']];
  body='<div class="arChoices">'+tasks.map(([cmd,label,desc],i)=>'<div>'+(i<3?arPencil:'<i></i>')+arButton(cmd,label)+'<span>'+desc+'</span></div>').join('')+'</div>';
  commands=arInfo()+arButton('logout','Logout')+help;
 }else if(ar.page==='list'){
  title='Select a '+arSections[ar.kind]+' quiz to take';
  body=readerList();commands=arInfo()+arButton('read',b.rank?'Book Card':'Read')+take+help+back;
 }else if(ar.page==='book'){
  title=b.title;status='Page '+(ar.leaf+1)+' of '+b.pages.length;
  if(b.rank){
   status='Library copy • Quiz '+b.id;body=libraryCard(b);
  }else body='<div class="readerBook"><div class="art '+b.theme+'">'+decal(b.art)+'</div><div class="arPage"><h2>'+b.title+'</h2><i>by '+b.author+'</i><p>'+b.pages[ar.leaf]+'</p><small>— '+(1+ar.leaf)+' —</small></div></div>';
  commands=b.rank?back+take:back+arButton('prev','Previous',ar.leaf?'':'disabled')+(ar.leaf===b.pages.length-1?take:arButton('page','Next Page'));
 }else if(ar.page==='quiz'){
  const q=b.questions[ar.idx];
  body='<div class="arTest"><header>'+icon('readerBook')+arStudent()+'<b>'+arPencil+b.title+'</b></header><p>'+q[0]+'</p><div class="responses">'+ar.order[ar.idx].map((num,i)=>button('ar_option'+i,'<b>'+'ABCD'[i]+'.</b><span>'+q[num]+'</span>','response','aria-pressed="'+(ar.answer===i)+'"')).join('')+'</div><div class="arBottom"><span>Question '+(ar.idx+1)+' of 5 &nbsp;&nbsp; '+arSections[ar.kind]+'</span>'+arButton('cancel','Stop')+arButton('next',ar.idx===4?'Finish':'Next >',ar.answer<0?'disabled':'')+'</div></div>';
  status='Choose A, B, C or D.';
 }else if(ar.page==='result'){
  title='Quiz Results';body=takeHome(b);
  commands=arButton('print','Print…')+arButton('review','Review')+arButton('records','Record')+arButton('menu','Done');
 }else if(ar.page==='review'){
  title='Review • '+b.title;
  body='<div class="arReview">'+b.questions.map((q,i)=>'<div><b>'+(i+1)+'. '+q[0]+'</b><p>'+ (ar.picks[i]===1?'✓ '+q[1]:'Your answer — '+q[ar.picks[i]]+' &nbsp; | &nbsp; Correct — '+q[1])+'</p></div>').join('')+'</div>';
  commands=back+arButton('menu','Done');
 }else{
  title=ar.page==='records'?'Student Record Report':'Goals and Points';body=readerRecord(ar.page==='goals');
  commands=arInfo()+(ar.page==='records'?arButton('reset','Reset…'):'')+arButton(ar.page==='records'?'goals':'records',ar.page==='records'?'Goals':'Record')+arButton('menu','Done');
 }
 readerNode.dataset.page=ar.page;
 readerNode.innerHTML=title?'<h2 class="arTitle">'+title+'</h2>'+body+'<div class="arControls">'+commands+'</div>':body;
 readerFoot.innerHTML=button('help','?','classic tiny','aria-label="Reader help"')+'<span class="hint">'+status+'</span>'+arcadeLink()+opener('SuccessMaker','open');
 readerNode.focus({preventScroll:true});
 if(ar.page==='list')readerNode.querySelector('.arRow[aria-pressed=true]').scrollIntoView({block:'nearest'});
 live(title||b.questions[ar.idx][0]);
}

function arGo(page){ar.page=page;renderReader()}
function readerAction(cmd){
 const i=Number(cmd.match(/\d+$/)?.[0]);
 if(cmd==='help')return readerHelp();
 if(cmd==='about')return popup('About Accelerated Reader','<div class="about">'+icon('readerBook')+'<strong>Accelerated Reader Student</strong></div><p>Unofficial classroom demo inspired by Mac screenshots of version 6.1. Print title details come from Heritage Elementary’s May 2004 quiz catalog. Ranks are from Renaissance’s 2007 national third-grade list. Book cards, quizzes, on-screen readings and scoring are our own.</p>',[['Sources…',sourcesPanel],['OK']]);
 if(cmd==='quit')return exitReader();
 if(cmd==='print'&&ar.page==='result')return printSchoolPage('TOPS Report','.takeHome');
 if(cmd==='logout')return ask('Log out of Reader?',scoreBooks.status('reader',ar.profile)+' Your SuccessMaker session stays open.','Log Out',()=>{ar=newReader();renderReader()});
 if(cmd==='reset'&&ar.page==='records')return ask('Clear reading record?','Remove the quiz results and points for '+arStudent()+' only?','Clear',()=>{
  ar.record={};scoreBooks.save('reader',ar.profile,ar.record);renderReader();
 });
 if(cmd.startsWith('shelf')){
  ar.shelf=i;ar.book=library.findIndex(matchesShelf);return arGo('list');
 }
 if(cmd.startsWith('profile')||cmd.startsWith('pick')){
  const roster=cmd.startsWith('profile');
  if(roster)ar.profile=i;else ar.book=i;
  readerNode.querySelectorAll('button.arRow').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.do==='ar_'+cmd)));
  $('.arGrid small').textContent=roster?(i+1)+' / 3':shelfInfo();
  if(!roster){
   readerNode.querySelector('[data-do=ar_read]').textContent=library[i].rank?'Book Card':'Read';
   readerNode.querySelector('[aria-pressed=true].arRow').scrollIntoView({block:'nearest'});
  }
  live(roster?arStudent():library[i].title);return
 }
 else if(cmd==='login'){ar.record=scoreBooks.get('reader',ar.profile);return arGo('menu')}
 else if(cmd.startsWith('kind')){ar.kind=i;ar.shelf=0;ar.book=library.findIndex(matchesShelf);ar.page='list'}
 else if(cmd==='read'){ar.leaf=0;ar.page='book';sample('paper')}
 else if(cmd==='page'||cmd==='prev'){
  const next=Math.max(0,Math.min(library[ar.book].pages.length-1,ar.leaf+(cmd==='page'?1:-1)));
  if(ar.leaf!==next)sample('paper',{rate:cmd==='page'?1.22:.96});
  ar.leaf=next;
 }
 else if(cmd==='take'){
  const b=library[ar.book];
  return popup('Reading Quiz','<p><b>'+b.title+'</b> by '+b.author+'</p><p>Quiz '+b.id+' &nbsp; · &nbsp; 5 questions &nbsp; · &nbsp; '+b.points.toFixed(1)+' possible points</p><p>'+(b.rank?'Read the print book first. These five questions were written for this demo.':'Read the selection before you begin. You can change each answer until you click Next.')+'</p>',[['Cancel'],['Start Quiz',()=>{
   ar.order=b.questions.map(()=>shuffled([1,2,3,4]));
   ar.answer=-1;ar.idx=0;ar.picks=[];arGo('quiz');
  }]]);
 }else if(cmd.startsWith('option')&&ar.page==='quiz'){
  ar.answer=i;
  $$('.response').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===i)));
  $('[data-do=ar_next]').disabled=false;
  readerNode.focus({preventScroll:true});live('Selected '+'ABCD'[i]);return
 }else if(cmd==='next'&&ar.page==='quiz'&&ar.answer>=0){
  ar.picks.push(ar.order[ar.idx][ar.answer]);ar.answer=-1;
  if(++ar.idx===5){
   const score=ar.picks.filter(n=>n===1).length,prior=ar.record[ar.book];
   const when=schoolTime().toLocaleString('en-US',{dateStyle:'short',timeStyle:'short'});
   ar.record[ar.book]={last:score,when,best:Math.max(score,prior?.best||0),count:1+(prior?.count||0)};
   scoreBooks.save('reader',ar.profile,ar.record);
   ar.page='result';labEarn('reader');sample('paper',{rate:1.38});
   if(score===5)sample('sparkle',{delay:.18});
  }
 }else if(cmd==='cancel')return ask('Stop this quiz?','This unfinished quiz will be left out of your record.','Stop',()=>arGo('list'));
 else if(cmd==='back')ar.page=({list:'menu',book:'list',review:'result',roster:'roster'}[ar.page]||'menu');
 else if(['menu','goals','records','review'].includes(cmd))ar.page=cmd;
 renderReader();
}
readerNode.addEventListener('dblclick',e=>{
 if(!e.target.closest('button.arRow'))return;
 readerAction(ar.page==='roster'?'login':'read');
});
function readerKey(e){
 const k=e.key,focus=e.target.closest('button');
 if(k==='Escape'){
  e.preventDefault();
  if(ar.page==='quiz')readerAction('cancel');
  else if(ar.page==='roster')closeWindow();
  else readerAction('back');
  return;
 }
 if(ar.page==='quiz'&&/^[a-dA-D1-4]$/.test(k)){
  e.preventDefault();readerAction('option'+('ABCD'.indexOf(k.toUpperCase())<0?Number(k)-1:'ABCD'.indexOf(k.toUpperCase())));return;
 }
 if(focus&&!focus.matches('.arRow'))return;
 const row=ar.page==='roster'||ar.page==='list';
 if(row&&['ArrowUp','ArrowDown'].includes(k)){
  e.preventDefault();
  const choices=[...readerNode.querySelectorAll('button.arRow')];
  const idx=choices.findIndex(t=>t.getAttribute('aria-pressed')==='true');
  choices[(choices.length+idx+(k==='ArrowDown'?1:-1))%choices.length].click();return;
 }
 if(ar.page==='book'&&['ArrowLeft','ArrowRight'].includes(k)){
  e.preventDefault();readerAction(k==='ArrowLeft'?'prev':'page');return;
 }
 if(k==='Enter'){
  const cmd={roster:'login',list:'read',book:ar.leaf<library[ar.book].pages.length-1?'page':'take',quiz:'next',result:'menu'}[ar.page];
  if(cmd){e.preventDefault();readerAction(cmd)}
 }
}
