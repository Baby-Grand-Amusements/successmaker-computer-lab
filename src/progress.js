// The case color belongs to this browser, independent of classroom records.
const caseKey='maplegrove.imac.v1';
function readCaseColor(){
 try{return localStorage.getItem(caseKey)}catch{return null}
}
function saveCaseColor(name){
 try{
  if(name==='Grape')localStorage.removeItem(caseKey);
  else localStorage.setItem(caseKey,name);
 }catch{} // The selected case still lasts for this visit.
}

// Only fixed desktop choices are remembered. The Mac always starts powered off.
const desktopKey='maplegrove.desktop.v1';
const pictures=['Match','Lagoon','Graphite','Violet'];
function readDesktop(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem(desktopKey))}catch{}
 return {
  picture:pictures.includes(saved?.picture)?saved.picture:'Match',
  sound:saved?.sound!==false,showDate:saved?.showDate===true,
  folded:saved?.folded===true,listView:saved?.listView===true
 };
}
let {picture,sound,showDate,folded,listView}=readDesktop();
function saveDesktop(){
 try{
  if(picture==='Match'&&sound&&!showDate&&!folded&&!listView)localStorage.removeItem(desktopKey);
  else localStorage.setItem(desktopKey,JSON.stringify({picture,sound,showDate,folded,listView}));
 }catch{} // Keep using the current choices if storage is blocked or full.
}

// Only built-in icon IDs and normalized positions belong in the layout.
const iconKey='maplegrove.icons.v1';
function readIconPositions(icons){
 const positions={};
 try{
  const saved=JSON.parse(localStorage.getItem(iconKey));
  for(const b of icons){
   const id=b.dataset.do,point=saved?.[id];
   if(Array.isArray(point)&&point.length===2&&point.every(n=>Number.isFinite(n)&&n>=0&&n<=1))positions[id]=point;
  }
 }catch{}
 return positions;
}
function saveIconPositions(positions){
 try{
  if(Object.keys(positions).length)localStorage.setItem(iconKey,JSON.stringify(positions));
  else localStorage.removeItem(iconKey);
 }catch{} // Moves still last through a simulated restart in this tab.
}

// Four classroom-wide check marks, independent of the three fictional score books.
const markKey='maplegrove.labday.v1';
const labMarks=['lesson','reader','typing','paint'];
function readLabProgress(){
 try{
  const keys=(localStorage.getItem(markKey)||'').split(',');
  return labMarks.filter(key=>keys.includes(key));
 }catch{return []}
}
function writeLabProgress(keys){
 try{
  const marks=labMarks.filter(key=>keys.includes(key));
  if(marks.length)localStorage.setItem(markKey,marks.join(','));
  else localStorage.removeItem(markKey);
  return true;
 }catch{return false}
}
function labEarn(key){labDay.earn(key)}

// Only fixed lesson/quiz IDs and aggregate integers cross the storage boundary.
// A blocked or full store leaves the same profile controls working in memory.
const scoreBooks=(()=>{
 const cache=new Map(),temporary=new Set();
 const keyFor=(app,id)=>'maplegrove.'+app+'.v1.'+id;
 const columns={reader:['count','last','best'],lessons:['count','last','outOf','best','total','possible']};
 function get(app,id){
  const key=keyFor(app,id);
  if(cache.has(key))return cache.get(key);
  const result={},fields=columns[app];
  try{
   const data=JSON.parse(localStorage.getItem(key)||'{}');
   const ids=app==='reader'?library.map(b=>b.id):labels.map((_,i)=>i);
   ids.forEach((code,i)=>{
    const row=data?.[code];
    if(!Array.isArray(row)||row.length!==fields.length||!row.every(v=>Number.isSafeInteger(v)&&v>=0)||!row[0])return;
    const r=Object.fromEntries(fields.map((field,j)=>[field,row[j]]));
    if(app==='reader'?(r.last>r.best||r.best>5):(!r.outOf||r.last>r.outOf||r.best>100||!r.possible||r.total>r.possible))return;
    result[i]=r;
   });
  }catch{temporary.add(key)}
  cache.set(key,result);
  return result;
 }
 function save(app,id,record){
  const key=keyFor(app,id),data={};
  cache.set(key,record);
  for(const [index,r] of Object.entries(record)){
   const code=app==='reader'?library[index].id:index;
   data[code]=columns[app].map(field=>r[field]);
  }
  try{
   if(Object.keys(data).length)localStorage.setItem(key,JSON.stringify(data));
   else localStorage.removeItem(key);
   temporary.delete(key);
  }catch{temporary.add(key)}
 }
 function status(app,id){
  return temporary.has(keyFor(app,id))?'Changes last for this visit only.':'Scores saved in this browser.';
 }
 return {get,save,status};
})();
