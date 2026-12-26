// Only these four marks can persist. No names, scores, keystrokes or artwork.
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
