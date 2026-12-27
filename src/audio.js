// All sounds share the Mac's speaker switch and a single Web Audio context.
let context;
function audioReady(){
 if(!sound||document.hidden)return false;
 try{
  context??=new (window.AudioContext||window.webkitAudioContext)();
  if(context.state==='suspended'||context.state==='interrupted')context.resume().catch(()=>{});
  return context.state!=='closed';
 }catch{return false}
}

const clips=SOUND_SAMPLES,decoded=new Map(),voices=new Set();
function sample(name,{volume=.65,rate=1,delay=0,pan=0}={}){
 if(!audioReady())return;
 if(!decoded.has(name)){
  const bytes=Uint8Array.from(atob(clips[name]),c=>c.charCodeAt(0));
  const data=new DataView(bytes.buffer);
  const buffer=context.createBuffer(1,bytes.length/2,22050),out=buffer.getChannelData(0);
  for(let i=0;i<out.length;i++)out[i]=data.getInt16(i*2,true)/32768;
  decoded.set(name,buffer);
 }
 const source=context.createBufferSource(),gain=context.createGain();
 source.buffer=decoded.get(name);
 source.playbackRate.value=rate;
 gain.gain.value=volume;
 source.connect(gain);
 if(pan&&context.createStereoPanner){
  const stereo=context.createStereoPanner();
  stereo.pan.value=pan;
  gain.connect(stereo).connect(context.destination);
 }else gain.connect(context.destination);
 startVoice(source,context.currentTime+delay);
}
function startVoice(source,when){
 // Bound simultaneous tails, including rapid fire with reduced motion.
 if(voices.size>=12){
  const oldest=voices.values().next().value;
  oldest.stop();voices.delete(oldest);
 }
 voices.add(source);
 source.onended=()=>voices.delete(source);
 source.start(when);
}
function stopEffects(){
 for(const source of voices)source.stop();
 voices.clear();
}

// A single, softly struck tone. The bright overtones fade before the body.
function powerChime(on,delay=0){
 if(!audioReady())return;
 const now=context.currentTime+delay;
 function partial(hz,level,attack,decay){
  const osc=context.createOscillator(),amp=context.createGain();
  osc.frequency.setValueAtTime(hz,now);
  if(!on)osc.frequency.exponentialRampToValueAtTime(hz*.56,now+decay);
  amp.gain.setValueAtTime(0,now);
  amp.gain.linearRampToValueAtTime(level,now+attack);
  amp.gain.exponentialRampToValueAtTime(level*.42,now+decay*.26);
  amp.gain.exponentialRampToValueAtTime(.0001,now+decay);
  osc.connect(amp).connect(context.destination);
  startVoice(osc,now);
  osc.stop(now+decay+.01);
 }
 if(on){
  partial(174,.072,.049,1.63);
  partial(261,.061,.042,1.48);
  partial(349,.044,.022,1.14);
  partial(351,.033,.032,1.18);
  partial(437,.029,.018,.93);
  partial(698,.018,.008,.64);
  partial(1052,.012,.005,.36);
 }else{
  partial(260,.078,.018,.46);
  partial(521,.042,.007,.27);
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopEffects()});
function blip(kind){
 if(!audioReady())return;
 try{
  const now=context.currentTime;
  const [pitch,end,length,amount]=({printer:[95,174,.32,.026],start:[495,975,.24,.093],yes:[900,1160,.16,.087],try:[334,220,.14,.076],click:[660,360,.045,.05],drop:[440,296,.18,.085]})[kind];
  const osc=context.createOscillator(),amp=context.createGain();
  osc.type=kind==='printer'?'sawtooth':'sine';osc.frequency.setValueAtTime(pitch,now);osc.frequency.exponentialRampToValueAtTime(end,now+length*.45);
  amp.gain.setValueAtTime(.0001,now);amp.gain.exponentialRampToValueAtTime(amount,now+.009);amp.gain.exponentialRampToValueAtTime(.0001,now+length);
  osc.connect(amp).connect(context.destination);startVoice(osc,now);osc.stop(now+length+.01);
 }catch{/* The page also works when audio is unavailable. */}
}
function syncSound(){
 $$('[data-do="sound"]').forEach(b=>{b.setAttribute('aria-pressed',String(sound));b.title=sound?'Turn sound off':'Turn sound on'});
}
syncSound();
function toggleSound(){
 sound=!sound;
 if(!sound){stopEffects();window.speechSynthesis?.cancel()}
 syncSound();saveDesktop();
 if(sound)blip('yes');
 live(sound?'Sound on':'Sound off');
}
