'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const frame=$('#window'),scene=$('#scene'),dialog=$('#dialog'),foot=$('#foot'),menu=$('#menu');
const button=(action,text,style='',attrs='')=>'<button type="button" data-do="'+action+'" class="'+style+'" '+attrs+'>'+text+'</button>';
const icon=(id,cls='')=>'<svg class="'+cls+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const roomImage='data:image/webp;base64,ROOM_ASSET';
const roomPic='<img alt="" width="1448" height="1086" src="'+roomImage+'">';
let blue=location.hash==='#school';
function switchScreen(){
 if(view!=='login'||playing)return;
 blue=!blue;login();
}
const alternate='<div class="publisher">PEARSON<span>Digital<br>Learning</span></div><div class="portrait"></div>'+icon('orbit','schoolmark')+'<div class="schoolname">SuccessMaker<small>ENTERPRISE</small><b>1.6 School</b></div>';
const live=text=>$('#live').textContent=text;
const names=['Jamie','Maya','Sam'];
const name=()=>names[user];
let view='login',user=0,sound=true,home='quick',playing=false,stepTimer,log={},selection=2,current=0,tries=0,score=0,done=false,mailRead=false;
const labels=['Reading Adventures Primary','Story Painter','Math Concepts and Skills','Reef Pairs','Spelling Express','The Clock Shop','Rocket Math','Turtle Trails'];
// GAMES
// READER
// CLASSIC
// ARCADE
const play=()=>!scene.hidden&&!frame.hidden&&!frame.classList.contains('rolled');
const signed=()=>view!=='login';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const opener=(caption,action,primary=false)=>button(action,caption,'classic'+(primary?' primary':''));
const header=title=>'<div class="topline"><h2>'+title+'</h2>'+(view==='login'?'<div class="site"><strong>Site Name:</strong><span>Maple Grove</span><strong>Site Number:</strong><span>DEMO-06</span></div>':'')+'</div>';
const options=(values,index)=>values.map((s,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+s+'</option>').join('');
function show(page,caption,content,hint,controls=''){
 if(view==='game'&&page!=='game')leaveGame();
 view=page;
 scene.dataset.view=page;scene.setAttribute('aria-label',caption);scene.setAttribute('role','region');
 scene.innerHTML=content;
 foot.innerHTML=button('help','?','classic tiny','aria-label="Help" title="Help"')+
    (page==='login'?'<select id="profiles" aria-label="Fictional student">'+options(names.map(n=>'Demo • '+n),user)+'</select>':'')+
    '<span class="hint">'+hint+'</span>'+(page==='login'?button('reader','<svg><use href="#readerBook"/></svg><span>Reader</span>','classic switchReader','aria-label="Open Accelerated Reader" title="Open Accelerated Reader"')+arcadeLink():'')+controls;
 if(!dialog.open&&play())scene.focus({preventScroll:true});
 live(caption);
}
function login(){
 clearTimeout(stepTimer);
 leaveGame();view='login';playing=false;home='quick';selection=3;mailRead=false;log={};painting=[];activeBook=0;ink=-1;stories=books[0];math=firstMath;scenery=0;stamp=0;
 const display=(id,label)=>'<span>'+label+':</span>'+button('start','','field','id="'+id+'" aria-label="Play the sample login as '+name()+'"');
 scene.dataset.screen=blue?'blue':'violet';
 show('login','SuccessMaker Enterprise demo',header(blue?'':'<b>Log</b>In')+(blue?alternate:icon('word','mark'))+'<div class="mock">'+
 display('who','User Name')+display('dots','Password')+'</div>',blue?'1.6 School • Login comparison only':'Press Return for demo.',opener(blue?'2004 Login':'1.6 Login','switchScreen')+opener('Log In ↩','start',true));
 $('#profiles').onchange=e=>{user=+e.target.value;login()};
}
function start(){
 if(view!=='login'||playing||!play())return;
 playing=true;
 $('#profiles').disabled=true;
 $('#foot [data-do="switchScreen"]').disabled=true;
 $('.hint').textContent='Logging in as '+name()+'…';
 const preset=name().toLowerCase()+'06';
 const who=$('#who'),dots=$('#dots');let pos=0;
 function type(){
   if(pos>=preset.length+5){playing=false;blip('start');picker();return}
   const a=pos<preset.length;
   who.classList.toggle('typing',a);dots.classList.toggle('typing',!a);
   if(a)who.textContent=preset.slice(0,pos+1);else dots.textContent+=blue?'*':'•';
   pos++;
   stepTimer=setTimeout(type,reduced()?8:pos===preset.length?195:pos===preset.length+5?218:63);
 }
 type();
}
function picker(){
 const path=(id,title,thumb)=>button(id,'<span class="mini '+id+'">'+thumb+'</span><strong>'+title+'</strong>','path');
 show('picker','Select an Interface','<section class="picker">'+icon('orbit','water')+'<h2>Select an Interface</h2><div class="band">Student</div><div class="paths">'+
 path('quick','QuickStart',icon('orbit','quickmark'))+path('room','Classroom',roomPic)+'</div></section>',
 name()+' • Choose a way to open your assignments.',opener('Log Out','logout'));
}
const utilities=[['Assignments','choose'],['User Info','info'],['Send/Open Mail','mail'],['Request Help','request'],['Open a Resource','resources'],['Exit','logout']];
function quick(){
 home='quick';
 show('quick','QuickStart',header('<b>Quick</b>Start')+icon('orbit','quickmark')+'<div class="quickbox">'+utilities.map(([t,a])=>button(a,t)).join('')+'</div><div class="quicknote">Maple Grove</div>',name()+' • QuickStart',opener('Stickers','album')+opener('Interfaces','picker')+opener('Report','report'));
}
function room(){
 home='room';
 function hit(x,y,w,h,action,title){
  return button(action,'','hot','aria-label="'+title+'" title="'+title+'" style="--left:'+x+'%;--top:'+y+'%;--width:'+w+'%;--height:'+h+'%"');
 }
 const content='<div class="room">'+roomPic+
 '<div class="board"><span id="boardtext">Welcome to your classroom.</span><div class="mail"><svg viewBox="0 0 60 40" aria-hidden="true"><path fill="#eceff7" stroke="#633b47" stroke-width="2" d="M4 5h51v30H4Z"/><path fill="#fff" stroke="#70244a" stroke-width="2" d="M4 5 29 23 55 5Z"/><circle fill="'+(mailRead?'#7a8099':'#e3302a')+'" cx="51" cy="8" r="7"/></svg>Mail</div></div>'+
 '<div class="monitor">SuccessMaker'+icon('sunstar')+'</div>'+
 hit(39,53,22,26,'choose','Assignments')+hit(32,19,38,12,'report','Student report')+
 hit(61,31,9,12,'mail','Send/Open Mail')+hit(16,21,12,11,'resources','Open a Resource')+
 hit(17,33,10,12,'globe','Explore the globe')+hit(74,27,7,17,'request','Request Help')+
 hit(14,71,13,27,'info','User Info')+hit(33,46,5,6,'fact','Apple of the day')+
 hit(84,12,15,49,'logout','Exit')+'</div>';
 show('room','Classroom',content,'Click the laptop for assignments.',opener('Stickers','album')+opener('Interfaces','picker')+opener('Assignments','choose'));
 $$('.hot').forEach(el=>{
  for(const event of ['pointerenter','focus'])el.addEventListener(event,()=>$('#boardtext').textContent=el.title);
  for(const event of ['pointerleave','blur'])el.addEventListener(event,()=>$('#boardtext').textContent='Welcome to your classroom.');
 });
}
function homePage(){home==='room'?room():quick()}
function choose(){
 const list=labels.map((t,i)=>button('course'+i,t,i in log?'passed':'','aria-pressed="'+(selection===i)+'"')).join('');
 const bar='<div class="blue">'+icon('app')+'Choose a Lesson'+button('home','×','','aria-label="Close lesson chooser"')+'</div>';
 show('chooser','Choose a Lesson','<div class="lesson raised">'+bar+'<div class="columns"><div class="list">'+list+'</div><div class="preview"></div></div>'+
 '<div class="traffic">'+button('home','<b>Stop</b>','stop')+'<span class="brief"></span>'+button('go','<b>Go</b>','go')+'</div></div>',
 'Select a lesson, then click Go.',opener('Stickers','album')+opener('Report','report'));
 selectCourse(selection);
}
function selectCourse(n){
 selection=n;
 $$('.list button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 $('.preview').innerHTML=n<3?(n===2?icon('blocks'):n===0?icon('reading','reading'):'<div class="littlepaint">'+sticker(1)+'</div>'):button('go',decal(n),'postcard '+themes[n],'aria-label="Play '+labels[n]+'"');
 $('.brief').textContent=descriptions[n];
 live(labels[n]+' selected');
}
function go(){
 if(view!=='chooser'&&view!=='done')return;
 current=tries=score=0;done=false;
 if(selection>=3){startGame();return}
 if(selection===1){paint();return}
 if(selection===0&&0 in log)stories=books[++activeBook%books.length];
 if(selection===2&&2 in log)math=newSums();
 courseTask();
}
let stories=[
 ['A Rainy Recess','Ava and Lee watched rain run down the window. They put away the jump rope and pulled out a box of chalk.','Why did the children stay inside?',['It was late.','It was raining.','It was hot.'],1,'Look at what ran down the window.'],
 ['A Tiny City','Ava drew a road on the blackboard. Lee added a post office and a store. Then Ava drew a bridge over a river.','Which place did Lee draw?',['A post office','A zoo','A school'],0,'Lee drew two places.'],
 ['Here Comes the Sun','When the bell rang, the sun came out. The children ran outside with their chalk. This time they had a whole playground for their city.','What will they probably do next?',['Read a book','Eat lunch','Draw a bigger city'],2,'Think about why they brought the chalk.']
];
const firstMath=[[18,7,'+',25,'Make 20 first. Then add the rest.'],[45,9,'−',36,'Take away 10 and add 1 back.'],[6,7,'×',42,'Try six groups of seven.']];
let math=firstMath,activeBook=0;
const books=[stories,[
 ['The Secret Guest','Jules found a trail of tiny wet footprints in the hall. The trail started at the open back door.','Where did the guest come from?',['Outside','The kitchen','The attic'],0,'Think about the open door.'],
 ['A Strange Song','The prints led to a boot. A low croak came from inside. Two round green eyes peeked over the top.','What was in the boot?',['A cat','A canary','A frog'],2,'Which animal croaks?'],
 ['The Way Home','Jules carried the boot to the pond and tipped it gently. There was a splash, then a chorus of croaks.','Why did Jules take the boot out?',['To wash it','To free the frog','To dry it'],1,'Think about where frogs live.']
],[
 ['A Special Delivery','Noah put a note in a bottle and floated it down the creek. His sister Mia waited on the bridge below.','Who was on the bridge?',['Noah','Mia','A neighbor'],1,'Read the second sentence.'],
 ['Stuck!','The bottle caught on a branch. Mia reached down with a long stick and nudged the bottle free.','What does “nudged” mean?',['Painted','Hid','Pushed gently'],2,'The stick helped the bottle move.'],
 ['An Invitation','Mia read the note. “Picnic at noon. Bring two cups!” She ran to get a blanket and a jug of lemonade.','What will they do next?',['Eat outdoors','Go to sleep','Watch a show'],0,'What do you do at a picnic?']
]];
function newSums(){
 const a=rand(12,49),b=rand(5,19),c=rand(40,90),d=rand(6,28),e=rand(3,9),f=rand(3,9);
 return [[a,b,'+',a+b,'Add the ones, then the tens.'],[c,d,'−',c-d,'Take away the tens first.'],[e,f,'×',e*f,'Count '+e+' groups of '+f+'.']];
}
let digits='';
function check(i){
 if(done||view!=='exercise')return;
 const reading=selection===0;
 if(!reading&&columns&&digits.length<String(math[current][3]).length){$('.feedback').textContent=digits?'Enter the tens digit first.':'Start with the ones on the right.';return}
 if(!reading&&!digits){$('.feedback').textContent='Choose a number first.';return}
 const ok=reading?i===stories[current][4]:Number(digits)===math[current][3];
 if(!ok){
  tries++;blip('try');
  $('.feedback').textContent='Try again. '+(reading?stories[current][5]:math[current][4]);
  if(reading)$$('.reader [data-do^=ans]')[i].disabled=true;else{digits='';updateSum();$('.feedback').textContent='Try again. '+math[current][4]}
  return;
 }
 done=true;if(!tries)score++;
 if(!reading)updateSum();
 $$('.study button:not(.roundTool,.hotWord)').forEach(b=>b.disabled=true);
 if(reading)$$('.reader [data-do^=ans]')[i].classList.add('right');
 if(current===2)log[selection]=score;
 $('.feedback').innerHTML=(reading?'That’s right! ':'<span class="yellowRibbon">That’s right! &nbsp; +1 point</span> ')+button('next',current===2?'Finish':'Next','metal');
 $('.feedback button').focus({preventScroll:true});blip('yes');
}
function next(){
 if(!done||view!=='exercise')return;
 if(++current<3)courseTask();else finish();
}
function finish(){
 const summary=selection>=3?log[selection]:selection===1?'Story finished.':score+' of 3 right on the first try.';
 show('done','Lesson complete','<div class="result raised"><div class="blue">Student Awards</div><div class="award">'+decal(selection)+'</div><h2>Nice work, '+name()+'!</h2><p>'+labels[selection]+' &nbsp; • &nbsp; '+summary+'</p><small>'+Object.keys(log).length+' of 8 stickers in your book</small><div>'+button('again','Play Again','metal')+button('album','Sticker Book','metal')+button('choose','Choose a Lesson','metal')+'</div></div>',
 'Lesson complete',opener('Report','report')+opener('Back to '+(home==='quick'?'QuickStart':'Classroom'),'home'));
 blip('start');
}

let painting=[],stamp=0,sentence=0;
const stickers=[
 ['Sun','<circle cx="40" cy="40" r="26" fill="#ffd33e" stroke="#f78d14" stroke-width="4"/><path d="M40 1v8M40 71v8M1 40h8M71 40h8M12 12l6 6M62 62l6 6M68 12l-6 6M18 62l-6 6" stroke="#f6980e" stroke-width="5"/>'],
 ['House','<path d="M10 34H70V75H10Z" fill="#ffdd8d" stroke="#7d342b"/><path d="M3 37 40 3 77 37Z" fill="#b9302b"/><path d="M31 47H48V75H31Z" fill="#8d4c21"/><path d="M15 43H25V56H15ZM54 43H64V56H54Z" fill="#59bcfb"/>'],
 ['Tree','<path d="M34 76 37 17H43L48 76Z" fill="#774633"/><g fill="#17733f"><circle cx="23" cy="36" r="17"/><circle cx="56" cy="36" r="17"/><circle cx="40" cy="23" r="22"/></g><circle cx="33" cy="20" r="14" fill="#4aab3e"/>'],
 ['Kite','<path d="M38 47C15 65 56 59 30 78" fill="none" stroke="#14154f" stroke-width="2"/><path d="M39 55 16 26 46 3 63 32Z" fill="#bd1969"/><path d="M39 55 43 29 16 26M46 3 43 29 63 32" fill="#ffb200"/>'],
 ['Cloud','<path d="M12 53C-5 39 6 25 20 28C26 8 53 8 56 29C77 25 82 48 65 54Z" stroke="#5ea3da" stroke-width="2" fill="white"/>']
];
const lines=['It was a sunny day.','The wind carried my kite home.','We played under the trees.','A cloud floated over our house.','A train came down the mountain.','I saw a sunken treasure.','We flew beyond the moon.','The turtle took the long way home.','An octopus came to our school.'];
function sticker(i){if(i>=5)return decal(i-5);return '<svg viewBox="0 0 80 80" aria-hidden="true">'+stickers[i][1]+'</svg>'}
function paint(){
 const earned=Object.keys(log).map(Number);
 const extras=earned.map(i=>button('stamp'+(5+i),decal(i),'metal','aria-label="'+prizes[i]+'" aria-pressed="'+(stamp===5+i)+'"')).join('');
 const choices=stickers.map(([label],i)=>button('stamp'+i,sticker(i)+label,'metal','aria-pressed="'+(stamp===i)+'"')).join('');
 show('paint','Story Painter','<div class="studio raised"><h2 class="blue">Story Painter</h2><div class="tools">'+choices+button('study_ink','<i></i>Pen','metal brush','title="Click to cycle ink colors. Choose a stamp to put the pen down."')+'</div><button class="skybox '+scenes[scenery]+'" type="button" aria-label="Place stamp in picture"></button><select id="line" aria-label="Story sentence">'+options(lines,sentence)+'</select><div class="tools">'+button('landscape','Scene','metal')+button('undo','Undo','metal')+button('reset','Clear','metal')+button('complete','Done','metal')+'</div></div>','Pick a stamp, then click in the picture.',opener('Stop','stop'));
 if(extras)$('.skybox').insertAdjacentHTML('beforebegin','<div class="tools earned">'+extras+'</div>');
 $('#line').onchange=e=>sentence=+e.target.value;
 freehand();
 $('.skybox').onclick=e=>{
   if(ink>=0)return;
   const b=e.currentTarget.getBoundingClientRect();
   const x=e.detail?(e.clientX-b.left)/b.width:.15+painting.length%5*.17;
   const y=e.detail?(e.clientY-b.top)/b.height:stamp===0||stamp===4?.25:.65;
   if(painting.length===50){live('Picture full. Choose Undo to free space.');return}
   painting.push([stamp,Math.min(94,Math.max(6,x*100)),Math.min(88,Math.max(12,y*100))]);
   draw();blip('click');
 };
 draw();
}
function draw(){
 $('.skybox').innerHTML=painting.map(([i,x,y])=>i==='ink'?brushLine(x,y):'<span style="left:'+x+'%;top:'+y+'%">'+sticker(i)+'</span>').join('');
 $('[data-do=undo]').disabled=$('[data-do=reset]').disabled=!painting.length;
 $('[data-do=complete]').disabled=!painting.length;
}
function clearSession(){
 painting=[];stamp=0;sentence=0;login();
}
function stopLesson(){
 if(view==='game'&&game?.won){choose();return}
 if(view==='game'||view==='paint'||(view==='exercise'&&!(done&&current===2)))ask('Stop this lesson?',view==='paint'?'Your picture will stay here until you log out.':'This activity will start over next time.','Stop',choose);
 else choose();
}
function report(){
 const rows=labels.map((label,i)=>'<tr><th scope="row">'+label+'</th><td>'+(i in log?(i===1?'Finished':i>2?log[i]:log[i]+' of 3'):'—')+'</td></tr>').join('');
 popup('Student Report','<p><strong>'+name()+'</strong> · Maple Grove Elementary</p><table><thead><tr><th>Lesson</th><th>Result</th></tr></thead><tbody>'+rows+'</tbody></table><p>Reading and math count first tries. Results and stickers clear when you log out.</p>');
}
function mail(){
 mailRead=true;
 if(view==='room')$('.mail circle').setAttribute('fill','#7a8099');
 popup('Class Mail','<p><strong>From Ms. Reed</strong> · Thursday</p><p>Hi '+name()+'! Can you bring the octopus from Reef Pairs and the train from Spelling Express into the same Story Painter picture? Click Scene to visit the reef.</p><p>This note is part of the demo. You can leave a pretend reply here.</p>',[['Close'],['Reply',()=>popup('My Reply','<p>Choose a reply for your practice mailbox.</p>',[['I’ll try!',()=>reply('I’ll try!')],['I did it!',()=>reply('I did it!')]])]]);
}
function reply(line){popup('Class Mail','<p>Your pretend reply reads “'+line+'”</p><p>No message was sent.</p>')}
function resources(){
 popup('Bookshelf','<p><strong>Dictionary</strong></p><p><b>recess</b> &nbsp; A short break between lessons.</p><p><b>sum</b> &nbsp; The result of adding numbers.</p><p><b>illustrate</b> &nbsp; To tell part of a story with pictures.</p>',[['Globe',globe],['Close']]);
}
function globe(){popup('World Atlas','<p>The globe in the classroom shows North and South America. The Pacific Ocean lies to their west and the Atlantic Ocean to their east.</p>')}
function help(){
 if(arcadeActive())return arcadeHelp();
 if(!readerNode.hidden)return readerHelp();
 const tips={certificate:'You earned all eight stickers! Print opens your browser’s print dialog. Back returns to your sticker book.',game:gameHelp[selection],album:'Pick a sticker to open its lesson. When you finish, your sticker appears in full color. You can use it in Story Painter.',login:'Press Return or click a white box to play a demo. No text or passwords are accepted. The 1.6 Login button compares a blue screen photographed in a 2009 staff walkthrough. Both designs open the 2004 student path.',picker:'Choose QuickStart for a list of buttons or Classroom for the picture of the room. Both lead to the same lessons.',quick:'Choose Assignments to start. Use Interfaces below the window to try the classroom.',room:'Click the laptop for a lesson, the books for a dictionary or the envelope for a note. The backpack opens your student information. The door logs you out.',chooser:'Pick a title and press Return or click Go. Stop takes you back.',paint:'Choose a picture stamp, then click the scene to place it. Use Scene to change the setting. Your stickers are in the second row. Finish with Done.',exercise:selection===2?'Enter the full answer, or choose Column Practice to start with the ones. The owl offers guided practice. Help shows the answer and counts as practice.':'Try Word Study or click the underlined word. Then read the story and choose your answer.',done:'Choose another lesson or use the buttons below to see your report and go back.'};
 popup('SuccessMaker Help','<p>'+(frame.hidden?'Use the purple desktop icon to reopen the demo.':tips[view])+'</p><p>File lets you log out. Help includes the historical references. All work stays in this tab until you leave.</p>',[['About…',about],['OK']]);
}
function about(){
 popup('About SuccessMaker Enterprise','<div class="about">'+icon('app')+'<div><strong>SuccessMaker Enterprise</strong><br>Computer Lab edition</div></div><p>An unofficial fan project, unaffiliated with the publisher. The January 2004 Cherokee County training slides show the purple login, interface choice and lesson selector. The desktop is an imagined Mac OS 9 setting.</p><p>The five extra games, sticker book, artwork and lessons were created for this demo. Maple Grove, its students, mail and sample activities are fictional. No account or password is used.</p>',[['Sources…',sourcesPanel],['OK']]);
}
function sourcesPanel(){
 const slide='https://image3.slideserve.com/5578248/';
 const refs=[['Student route, slide 29',slide+'student-path-to-courses-l.jpg'],['Login, slide 30',slide+'successmaker-enterprise2-l.jpg'],['Interface choices, slide 31',slide+'results-manager-interfaces-l.jpg'],['Teacher’s view, slide 32',slide+'results-manager-classroom-interface-l.jpg'],['Full 2004 training presentation','https://www.slideserve.com/dafydd/successmaker-enterprise'],['Mac OS 9 in a 2004 computer lab, page 2','https://www.cmu.edu/tcinc/reports/SHES-PCentgraf.pdf#page=2']];
 refs.push(['Mac student screens, Accelerated Reader 6.1','https://www.macintoshrepository.org/47521-accelerated-reader-6-1-windows-mac-'],['Math screens and report, 2000, page 54','https://files.eric.ed.gov/fulltext/ED455837.pdf#page=54'],['Course descriptions, 2001, pages 73–75','https://www.advocacyinstitute.org/resources/consumer_guide.pdf#page=73'],['Product guide, 2005 math redesign','https://www.techlearning.com/news/back-to-school-product-guide2']);
 refs.push(['1.6 School, step 2 of a 2009 staff walkthrough','https://ahaxhiu-605.blogspot.com/2009/09/step-1-turn-your-computer-on-and-double.html']);
 refs.push(['Math tutor and rewards, Manning, 2004','https://stars.library.ucf.edu/etd/211/'],['Take-home report, Fruitland Library','https://www.slideshare.net/slideshow/accelerated-reader-powerpoint-16994520/16994520']);
 refs.push(['Cool Math Games in 2004, Web Design Museum','https://www.webdesignmuseum.org/gallery/cool-math-games-in-2004']);
 popup('Historical references','<p>These sources open online in a separate tab. The Mac report leaves the edition unspecified.</p><ul>'+refs.map(([title,url])=>'<li><a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+'</a></li>').join('')+'</ul>');
}
function directory(which){
 popup(which==='drive'?'Macintosh HD':'Classroom','<div class="listing">'+(which==='drive'?button('folder',icon('folder')+'Classroom','item'):'')+button('open',icon('alias')+'SuccessMaker<br>Enterprise','item')+button('reader',icon('readerBook')+'Accelerated<br>Reader','item')+button('arcade',icon('arcIcon')+'Cool Math<br>Games','item')+button('sources',icon('reading')+'References','item')+'</div>',[['Close']]);
}
function showApp(key){
 if(playing&&key!=='lab')login();
 if(arcadeActive())pauseArcade();
 window.speechSynthesis?.cancel();
 const apps={
  lab:[scene,foot,'SuccessMaker','app'],
  reader:[readerNode,readerFoot,'Accelerated Reader','readerBook'],
  arcade:[arcadeNode,arcadeFoot,'Cool Math Games','arcIcon']
 };
 for(const [id,[node,controls]] of Object.entries(apps))node.hidden=controls.hidden=id!==key;
 const [node,,label,art]=apps[key];
 $('#bar h1').textContent=label+(key==='reader'?' Student':'')+' • Unofficial Demo';
 $('#appmenu span').textContent=label;
 $('#appmenu use').setAttribute('href','#'+art);
 frame.setAttribute('aria-label',label);
 $('[data-menu=utility]').textContent=key==='reader'?'Commands':'Window';
 frame.hidden=false;
 if(frame.classList.contains('rolled'))shade();
 place();node.focus({preventScroll:true});
}
function openApp(){showApp('lab')}
function logout(){ask('Log out?','This will close your lessons and clear your work for this visit.','Log Out',()=>{clearSession();blip('drop')})}
function quit(){
 if(arcadeActive())return openApp();
 if(!readerNode.hidden)return exitReader();
 ask('Quit SuccessMaker?',signed()?'Quitting clears the work for this visit and returns you to the desktop.':'You can open the program again with the purple desktop icon.', 'Quit',()=>{
  if(frame.classList.contains('rolled'))shade();
  if(frame.classList.contains('zoom'))zoom();
  user=0;clearSession();frame.hidden=true;$('#appmenu span').textContent='Finder';$('#appmenu use').setAttribute('href','#folder');
  $('#shortcut').focus();blip('drop');
 });
}
function menuItems(key){
 const idle=frame.hidden,ready=!signed(),closed=frame.classList.contains('rolled');
 const reopen=['Open SuccessMaker','open'];
 const readerActive=!readerNode.hidden;
 const override=readerActive?readerMenu(key):arcadeActive()?arcadeMenu(key):null;
 if(override)return override;
 return {
  apple:[['About This Computer…','computer'],['About SuccessMaker…','about'],null,['Classroom','folder']],
  file:idle?[reopen,['Open Classroom','folder']]:[ready?['Log In','start',false,closed||playing,'↩']:['Log Out…','logout'],null,['Quit SuccessMaker…','quit']],
  edit:idle?[['Open Classroom','folder']]:ready?names.map((n,i)=>['Demo • '+n,'profile'+i,i===user,playing]):[['User Info…','info'],['Student Report…','report'],null,['Select an Interface','picker']],
  utility:[['Sound','sound',sound],null,...(idle?[reopen]:[['Zoom Window','zoom',frame.classList.contains('zoom')],[closed?'Roll Down Window':'Roll Up Window','shade'],['Center Window','center']])],
  help:[['SuccessMaker Help…','help',false,false,'F1'],['Historical References…','sources'],['About SuccessMaker…','about']],
  clock:[['Show Time','time',!showDate],['Show Date','date',showDate]],
  apps:[['Finder','drive',idle],['SuccessMaker','open',!idle&&!scene.hidden],['Accelerated Reader','reader',readerActive],['Cool Math Games','arcade',arcadeActive()]]
 }[key];
}
// SHARED
const actions={
 reader:openReader,arcade:openArcade,
 album,certificate,fromCertificate:()=>{const saved=returnPage;album();returnPage=saved},printAward:()=>{if(view==='certificate')window.print()},backAlbum:closeAlbum,again:go,landscape:()=>{scenery=(scenery+1)%scenes.length;paint()},
 help,about,quit,zoom,shade,start,logout,quick,picker,room,choose,go,next,report,mail,resources,globe,switchScreen,
 complete:()=>{log[1]=true;finish()},reset:()=>{painting=[];draw()},undo:()=>{painting.pop();draw()},
 erase:()=>mathInput('erase'),check:()=>check(),home:homePage,stop:stopLesson,
 sources:sourcesPanel,sound:toggleSound,open:openApp,drive:()=>directory('drive'),folder:()=>directory('folder'),
 info:()=>popup('User Info','<p><strong>'+name()+'</strong> · Grade 3</p><p>Maple Grove Elementary<br>Ms. Reed’s class · Station 6</p><p>Fictional student for this visit.</p>',[['Stickers',album],['Report',report],['OK']]),
 request:()=>popup('Request Help','<p>A real classroom could call for a teacher. This demo can give you a hint here instead.</p>',[['Close'],['Show Help',help]]),
 fact:()=>popup('Apple of the Day','<p>“An apple a day keeps the doctor away” is a saying. Can you find the two words that rhyme?</p>',[['Close'],['Answer',()=>popup('Rhyming Words','The words <b>day</b> and <b>away</b> rhyme.')]]),
 trash:()=>popup('Trash','<div class="about">'+icon('trash')+'<p>The Trash is empty.</p></div>'),
 computer:()=>popup('About This Computer','<div class="about">'+icon('drive')+'<p><strong>Maple Grove Elementary</strong><br>Computer Lab · Station 6</p></div><p>A simulated Mac OS 9 desktop set on January 22, 2004.</p>'),
 time:()=>{showDate=false;time()},date:()=>{showDate=true;time()},center:()=>place()
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');
 if(!b||b.disabled)return;
 const a=b.dataset.do;
 if(menuSource)closeMenu(true);
 if(dialog.open&&b.closest('.listing'))dialog.close();
 if(a!=='sound')blip('click');
 const n=Number(a.match(/\d+$/)?.[0]);
 if(a.startsWith('arc_')){arcadeAction(a.slice(4));return}
 if(a.startsWith('ar_')){readerAction(a.slice(3));return}
 if(a.startsWith('study_')){studyAction(a.slice(6));return}
 if(view==='game'&&a.startsWith('g_')){handleGame(a.slice(2));return}
 if(a.startsWith('medal')){selection=n;choose();return}
 if(a.startsWith('course'))selectCourse(n);
 else if(a.startsWith('profile')){user=n;login()}
 else if(a.startsWith('ans'))check(n);
 else if(/^digit\d/.test(a))mathInput(String(n));
 else if(a.startsWith('stamp')){stamp=n;ink=-1;showInk()}
 else actions[a]?.();
});
scene.addEventListener('dblclick',e=>{if(view==='chooser'&&e.target.closest('.list button'))go()});
document.addEventListener('keydown',e=>{
 if(dialog.open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(menuSource){
  const rows=[...menu.querySelectorAll('button:enabled')],i=rows.indexOf(document.activeElement);
  if(e.key==='Escape'){e.preventDefault();closeMenu(true)}
  else if(e.key==='Tab')closeMenu(true);
  else if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();rows[(i+(e.key==='ArrowDown'?1:i===-1?0:-1)+rows.length)%rows.length]?.focus();
  }else if(['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();openMenu(sources[(sources.indexOf(menuSource)+(e.key==='ArrowRight'?1:-1)+sources.length)%sources.length],true);
  }
  return;
 }
 if(e.key==='F1'){e.preventDefault();help();return}
 if(e.target.closest('[data-menu]')&&e.key==='ArrowDown'){e.preventDefault();openMenu(e.target,true);return}
 if(arcadeActive()){if(!frame.classList.contains('rolled'))arcadeKey(e);return}
 if(!readerNode.hidden){if(!e.repeat&&!frame.classList.contains('rolled'))readerKey(e);return}
 if(!play()||e.repeat||e.target.closest('select'))return;
 if(view==='game'&&gameKey(e)){e.preventDefault();return}
 if(view==='chooser'&&(e.target===scene||e.target.closest('.list'))&&['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();selectCourse((selection+(e.key==='ArrowUp'?labels.length-1:1))%labels.length);$$('.list button')[selection].focus();return;
 }
 if(e.key==='Escape'){
  e.preventDefault();
  if(view==='exercise'||view==='paint'||view==='game')stopLesson();else if(view==='album')closeAlbum();else if(view==='certificate')actions.fromCertificate();
  else if(view==='chooser'||view==='done')homePage();
  else if(view==='room'||view==='quick')picker();
  return;
 }
 if(e.target.closest('button:not(.list button)')&&!e.target.closest('.tenPad .key'))return;
 if(view==='exercise'&&selection===2&&!done){
  if(/^[0-9]$/.test(e.key))mathInput(e.key);
  if(e.key==='Backspace'){e.preventDefault();mathInput('erase')}
  if(e.key==='Enter'){e.preventDefault();check()}
 }else if(e.key==='Enter'){
  e.preventDefault();
  if(view==='login')start();else if(view==='chooser')go();else if(view==='room'||view==='quick')choose();
 }
});
layout();login();
function route(){
 if(location.hash==='#reader')openReader();
 else if(location.hash==='#arcade'||location.hash==='#lemonade'){
  showApp('arcade');
  browseGame(location.hash==='#lemonade'?'lemon':'home');
 }
 else openApp();
}
route();
window.addEventListener('hashchange',route);
