// SimpleText keeps a working document and one desktop copy for this visit.
const labWriter=(()=>{
 const app=$('#writerApp');
 const report=`My Book Report
by Sam, Room 6

The Last Stop

I really liked the part with the bus. I take the bus too, except on Wednesdays when my grandma picks me up.

My favorite character was

REMEMBER TO DELETE THIS PART BEFORE I PRINT IT`;
 const fonts={Geneva:'Geneva, Arial, sans-serif',Times:'"Times New Roman", serif',Monaco:'Monaco, "Courier New", monospace',Chalkboard:'Chalkboard, "Comic Sans MS", cursive'};
 const blank=()=>({title:'Untitled',text:'',font:'Geneva',size:14,bold:false,italic:false});
 let saved,doc=blank(),area,dirty=false;
 const get=s=>app.querySelector(s);
 const appearance=()=>({
  fontFamily:fonts[doc.font],fontSize:doc.size+'pt',
  fontWeight:doc.bold?'bold':'normal',fontStyle:doc.italic?'italic':'normal'
 });
 function status(message){
  const words=doc.text.match(/\S+/g)?.length||0;
  get('.writeWords').textContent=words+' word'+(words===1?'':'s');
  get('.writeState').textContent=message||(dirty?'Edited':saved&&doc.title==='My Story'?'Saved for this visit':'SimpleText');
  if(frame.dataset.app==='writer'){
   const title=doc.title+(dirty?' *':'')+' – SimpleText';
   $('#bar h1').textContent=title;
   frame.setAttribute('aria-label',title);
  }
 }
 function format(){
  Object.assign(area.style,appearance());
  for(const key of ['font','size'])get('[data-style='+key+']').value=doc[key];
  for(const key of ['bold','italic'])get('[data-style='+key+']').setAttribute('aria-pressed',String(doc[key]));
 }
 function mount(){
  const control=(key,label,drawing)=>'<button type="button" data-write="'+key+'" title="'+label+'"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="#151525" stroke-linejoin="round">'+drawing+'</svg>'+label+'</button>';
  app.innerHTML='<div class="writeTools" role="group" aria-label="Document">'+
   control('new','New','<path fill="white" d="M5 2h10l5 5v15H5z"/><path fill="#aab8d7" d="M15 2v6h5"/><path d="M8 11h9M8 14h9M8 17h6"/>')+
   control('save','Save','<path fill="#637bbb" d="M2 2h18l2 2v18H2z"/><path fill="white" d="M5 11h14v11H5z"/><path fill="#dcdcdc" d="M6 2h12v6H6z"/><path fill="#242440" d="M14 3h2v4h-2z"/><path d="M7 14h10M7 17h8"/>')+
   control('download','Export','<path fill="#ffd459" d="M1 10h9l2 2h11l-2 10H3z"/><path fill="#349541" d="M10 1h4v7h4l-6 6-6-6h4z"/>')+
   control('print','Print','<path fill="#fff" d="M5 1h14v9H5z"/><path fill="#b9b9bb" d="M3 7h18l2 4v6H1v-6z"/><path d="M1 11h22"/><path fill="white" d="M6 14h12v8H6z"/><path d="M8 17h8M8 19h6"/><path stroke="green" d="M3 13h2"/>')+
   '<div class="writeStyles" role="group" aria-label="Style for entire document">'+
    '<select aria-label="Font for entire document" data-style="font">'+Object.keys(fonts).map(f=>'<option>'+f+'</option>').join('')+'</select>'+
    '<select aria-label="Point size" data-style="size">'+[10,12,14,18,24,36].map(n=>'<option>'+n+'</option>').join('')+'</select>'+
    '<button type="button" data-style="bold" aria-label="Bold" title="Bold"><b>B</b></button><button type="button" data-style="italic" aria-label="Italic" title="Italic"><i>I</i></button></div></div>'+
   '<div class="writeRuler" aria-hidden="true">'+Array.from({length:14},(_,i)=>'<span>'+i+'</span>').join('')+'</div>'+
   '<div class="writeFoot"><span class="writeWords"></span><span class="writeState" role="status"></span><button type="button" data-write="help" aria-label="SimpleText help">?</button></div>';
  area=document.createElement('textarea');
  area.setAttribute('aria-label','Document text');
  area.autocomplete='off';
  area.spellcheck=false;
  area.maxLength=32000;
  area.placeholder='Type your story here…';
  get('.writeFoot').before(area);
  area.addEventListener('input',()=>{doc.text=area.value;dirty=true;status()});
  area.addEventListener('keydown',e=>{
   if((e.metaKey||e.ctrlKey)&&['s','p'].includes(e.key.toLowerCase())){
    e.preventDefault();
    if(!e.repeat)e.key.toLowerCase()==='s'?save():print();
   }
  });
  app.addEventListener('change',e=>{
   const key=e.target.dataset.style;
   if(!key)return;
   doc[key]=key==='size'?Number(e.target.value):e.target.value;
   dirty=true;format();status();
  });
  app.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(!b)return;
   if(b.dataset.style){
    const key=b.dataset.style;
    doc[key]=!doc[key];dirty=true;format();status();area.focus();
   }else ({new:()=>open('new'),save,download:exportText,print,help})[b.dataset.write]?.();
  });
 }
 function open(which='resume'){
  if(!area)mount();
  function load(){
   if(which!=='resume'){
    doc=which==='saved'&&saved?{...saved}:which==='report'?{...blank(),title:'Book Report',text:report,font:'Times',size:18}:blank();
    dirty=false;
    area.value=doc.text;
    area.setSelectionRange(0,0);area.scrollTop=0;
   }
   format();showApp('writer');status();
   if(!document.body.classList.contains('compact'))area.focus({preventScroll:true});
  }
  if(which!=='resume'&&dirty)ask('Discard changes?','The current SimpleText draft has unsaved changes.','Discard',load);
  else load();
 }
 function save(){
  const store=()=>{
   doc.title='My Story';saved={...doc};dirty=false;
   $('#savedReport').hidden=false;restoreIcons();
   status('Saved for this visit');blip('yes');
  };
  if(saved&&doc.title!=='My Story')ask('Replace My Story?','This replaces your desktop copy for this visit.','Replace',store);
  else store();
 }
 function exportText(){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([doc.text],{type:'text/plain;charset=utf-8'}));
  link.download=doc.title+'.txt';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 }
 function print(){labPrint(doc.title,{text:doc.text,appearance:appearance()})}
 function help(){
  popup('SimpleText Help','<p>Type your story. Font, size, bold and italic apply to the whole document.</p><p>Save keeps a copy called <b>My Story</b> on this desktop until you reload. Export downloads a plain text file to keep.</p><p>Print sends a copy to the pretend lab printer. Choose System Print… to print a real copy.</p>');
 }
 return {open,save,print,help,exportText,selectAll:()=>{area.focus();area.select()}};
})();

// The tray starts with the last sheet of paper. Jobs keep a snapshot of the page.
const labSpool=(()=>{
 const jobs=[];
 let tray=1,printing=null,timer,selected,panel;
 const find=s=>panel.querySelector(s);
 const pending=()=>jobs.find(job=>!job.done);
 function run(){
  const current=pending();
  if(printing||!current||!tray)return;
  printing=current;blip('printer');
  timer=setTimeout(()=>{
   current.done=true;printing=null;tray--;
   sample('paper',{rate:.9});run();refresh();
  },1800);
 }
 function sheet(job){
  const page=document.createElement('div');
  page.className='labSheet';
  if(job.image){
   const img=document.createElement('img');
   img.alt=job.title;img.src=job.image;
   page.append(img);
  }else{
   page.textContent=job.text;
   if(job.appearance)Object.assign(page.style,job.appearance);
  }
  return page;
 }
 function refresh(){
  if(!panel.open)return;
  const current=pending(),state=printing?'Printing':current?'Out of paper':'Ready';
  panel.dataset.state=printing?'busy':current?'empty':'idle';
  find('.spoolStatus').textContent=state+(current?' • '+current.title:'');
  find('.spoolTray').textContent='Tray 1 • '+tray+' sheet'+(tray===1?'':'s');
  find('[data-spool=feed]').hidden=!!tray;
  find('[data-spool=cancel]').disabled=!selected||selected.done;
  find('[data-spool=system]').disabled=!selected?.done;
  const list=find('.spoolJobs');
  const focus=list.contains(document.activeElement)?document.activeElement.dataset.job:null;
  list.replaceChildren();
  if(!jobs.length)list.textContent='No documents';
  jobs.forEach((job,i)=>{
   const row=document.createElement('button');
   row.type='button';row.dataset.job=i;
   row.setAttribute('aria-pressed',String(job===selected));
   const name=document.createElement('span');
   name.textContent=job.title;
   row.append(name,job.done?'Printed':printing===job?'Printing':job===current?'Waiting':'Queued');
   list.append(row);
  });
  if(focus!=null)list.children[focus]?.focus({preventScroll:true});
  const preview=find('.spoolPreview');
  if(preview.job!==selected){
   preview.replaceChildren(selected?sheet(selected):'Select a document to preview.');
   preview.job=selected;preview.scrollTop=0;
  }
 }
 function systemPrint(){
  if(!selected?.done)return;
  // Preserve existing certificate/report print styles when the source is still visible.
  const original=selected.source;
  const exact=original?.getClientRects().length&&original.innerText===selected.sourceText;
  const copy=sheet(selected);
  copy.id='labHardCopy';
  if(!exact)document.body.append(copy);
  try{window.print()}finally{copy.remove()}
 }
 function mount(){
  panel=document.createElement('dialog');
  panel.id='labPrinter';
  panel.setAttribute('aria-labelledby','printerTitle');
  panel.innerHTML=`<div class="titlebar"><button type="button" aria-label="Close printer" data-spool="close"></button><i></i><h2 id="printerTitle">PrintMonitor</h2><i></i></div>
   <div class="spoolHead">
    <svg viewBox="0 0 96 84" aria-hidden="true" stroke="#191822" stroke-linejoin="round" stroke-width="1.5">
     <path fill="#9b9a92" d="M21 9h54v28H21z"/><path fill="white" d="M25 1h46v33H25z"/>
     <path fill="#e7e5da" d="M11 23h74l8 13v28H3V36z"/><path fill="#c7c5bb" d="M3 36h90v28H3z"/>
     <path stroke="white" d="M4 37h88"/><path fill="#706f6c" d="M15 21h66v5H15zM13 45h70v7H13z"/>
     <path stroke="#737269" d="M9 55h9m-9 3h9m61-3h9m-9 3h9"/><rect class="spoolLight" x="79" y="29" width="6" height="4"/>
     <g class="spoolPaper"><path fill="white" d="M23 49h50l5 32H18z"/><path d="M30 57h35M29 62h38M28 67h28M27 72h33"/></g>
    </svg>
    <div><strong>Lab Printer</strong><div class="spoolStatus" role="status"></div><div class="spoolTray"></div></div>
    <button type="button" data-spool="feed" class="classic">Add Paper</button>
   </div>
   <div class="spoolBody"><div><strong>Print Queue</strong><div class="spoolJobs" role="group" aria-label="Print queue"></div>
    <button type="button" data-spool="cancel" class="classic">Cancel Job</button></div>
    <div><strong>Preview</strong><div class="spoolPreview" tabindex="0"></div></div></div>
   <div class="spoolFoot"><button type="button" data-spool="system" class="classic">System Print…</button><button type="button" data-spool="close" class="classic primary">Done</button></div>`;
  panel.addEventListener('close',()=>{if(!panel.open)panel.remove()});
  panel.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(!b)return;
   if(b.dataset.job!==undefined)selected=jobs[Number(b.dataset.job)];
   switch(b.dataset.spool){
    case 'close':panel.close();return;
    case 'system':systemPrint();return;
    case 'feed':tray=5;sample('paper');break;
    case 'cancel':
     if(selected===printing){clearTimeout(timer);printing=null}
     jobs.splice(jobs.indexOf(selected),1);
     selected=pending()||jobs.at(-1);break;
   }
   run();refresh();
  });
 }
 function open(){
  if(!panel)mount();
  if(!panel.open){
   document.body.append(panel);
   panel.showModal();
   find('.primary').focus({preventScroll:true});
  }
  refresh();
 }
 function add(title,{text='',image,appearance,source}){
  // Keep the spool bounded, especially when printing multiple canvas snapshots.
  if(jobs.length>=12){
   if(!jobs[0].done){
    popup('Print Queue Full','Add paper or cancel a job before printing another copy.',[['Close'],['Print Queue',open]]);
    return;
   }
   jobs.shift();
  }
  selected={title,text,image,appearance,source,sourceText:source?.innerText};
  jobs.push(selected);run();open();
 }
 return {open,add};
})();
function labPrint(title,documentCopy){labSpool.add(title,documentCopy)}
function labPrinter(){labSpool.open()}
