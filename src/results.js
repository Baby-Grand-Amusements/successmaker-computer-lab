// A compact interpretation of the Results Manager course and review reports.
function lessonRecords(){return scoreBooks.get('lessons',user)}
function restoreStickers(){
 const records=lessonRecords();
 log={};
 for(const [id,r] of Object.entries(records)){
  log[id]=id==='1'?true:+id<3?r.last:r.last+' of '+r.outOf+' turns';
 }
}
const percent=(n,d)=>Math.round(100*n/d);
function recordLesson(result,last,outOf){
 const records=lessonRecords(),prev=records[selection];
 records[selection]={
  count:(prev?.count||0)+1,last,outOf,
  best:Math.max(prev?.best||0,percent(last,outOf)),
  total:(prev?.total||0)+last,possible:(prev?.possible||0)+outOf
 };
 scoreBooks.save('lessons',user,records);
 log[selection]=result;labEarn('lesson');
}
function extraPractice(i){
 const r=lessonRecords()[i];
 return !!r&&percent(r.last,r.outOf)>=80;
}
function resultsManager(){
 const records=lessonRecords();
 const review=Object.keys(records).map(Number)
  .filter(i=>!extraPractice(i))
  .sort((a,b)=>records[a].last/records[a].outOf-records[b].last/records[b].outOf)[0];
 const next=review??labels.findIndex((_,i)=>!(i in records));
 const rows=labels.map((label,i)=>{
  const r=records[i];
  const detail=r?[r.count,r.last+'/'+r.outOf,r.best+'%',percent(r.total,r.possible)+'%']:['—','—','—','—'];
  return '<tr><th scope="row">'+label+'</th>'+detail.map(d=>'<td>'+d+'</td>').join('')+'</tr>';
 }).join('');
 const hint=next<0?'All activities complete. Try a challenge round!':(review==null?'Next activity':'Suggested review')+' • '+labels[next];
 const page='<section class="schoolResults"><h3>'+studentNames[user]+' • Grade 3 • Room 6</h3>'+
  '<p>Maple Grove Elementary　 '+Object.keys(records).length+' / '+labels.length+' activities</p>'+
  '<table><thead><tr><th>Course</th><th>Runs</th><th>Last</th><th>Best</th><th>Overall</th></tr></thead><tbody>'+rows+'</tbody></table>'+
  '<p><b>'+hint+'</b></p><p>Last shows first tries in reading and math, completed pictures in Story Painter, and successful turns in games. Overall combines all runs.</p><p>'+scoreBooks.status('lessons',user)+'</p></section>';
 const buttons=[
  ['Reset…',()=>ask('Reset SuccessMaker?','Erase '+name()+'’s lesson scores, stickers and current work, then log out? Other profiles, Reader and Lab Day stay as they are.','Reset',()=>{
   scoreBooks.save('lessons',user,{});clearSession();
  })],
  ['Print…',()=>labPrint('Course Report',{text:paper})]
 ];
 if(next>=0&&!['game','paint','exercise','certificate'].includes(view)){
  buttons.push(['Practice',()=>{selection=next;choose()}]);
 }
 popup('Results Manager • Student Report',page,[...buttons,['OK']]);
 const paper=$('.schoolResults').innerText;
}
