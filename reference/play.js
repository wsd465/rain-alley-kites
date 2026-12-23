(function(){
'use strict';
const canvas=document.querySelector('#game'), main=canvas.parentNode;
const draw=makeView(canvas),s=Rain.create(),keys=new Set(),touch=new Map();
let muted=false, audio, last=0, debt=0,clock=0,pendingJump=false;
function enableAudio(){
  if(muted||!window.AudioContext)return;
  if(!audio)audio=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function note(hz,start,duration,gain){
  const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+start;
  o.frequency.value=hz;o.type='sine';v.gain.setValueAtTime(.00001,t);
  v.gain.exponentialRampToValueAtTime(gain,t+.012);
  v.gain.exponentialRampToValueAtTime(.00001,t+duration);
  o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+duration+.02)
}
function sound(event){
  if(!audio||muted)return;
  const seq={start:[392,523,587],jump:[440,660],land:[174],wind:[523,659,784],fall:[349,262,175],kite:[523,659,784,1047],next:[392,587]}[event];
  if(seq)seq.forEach((hz,i)=>note(hz,i*.095,event==='land'?.13:.51,.074))
}
function clear(){
  keys.clear();touch.clear();pendingJump=false;
  document.querySelectorAll('button').forEach(b=>b.classList.remove('down'))
}
function command(kind){
  if(kind==='mute'){
    muted=!muted;if(!muted){enableAudio();sound('next')}
    else if(audio)audio.suspend().catch(()=>{});
    return;
  }
  clear();Rain.step(s,{[kind]:true});sound(s.event);
}
function primary(){
  if(s.mode==='title')command('start');
  else if(s.mode==='won')command('restart');
  else if(s.mode==='paused')command('pause');
}
const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump'};
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(!map[e.code]&&!['Enter','KeyM','KeyR','KeyP','Escape'].includes(e.code))return;
  e.preventDefault();if(e.repeat)return;enableAudio();
  if(e.code==='KeyM')command('mute');
  else if(e.code==='KeyR')command('restart');
  else if(e.code==='KeyP'||e.code==='Escape'){if(['play','paused'].includes(s.mode))command('pause')}
  else if(e.code==='Enter'||(e.code==='Space'&&s.mode!=='play'))primary();
  else if(map[e.code]&&s.mode==='play'){
    keys.add(e.code);if(map[e.code]==='jump')pendingJump=true;
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{clear();if(s.mode==='play')command('pause')});
canvas.addEventListener('pointerdown',e=>{
  enableAudio();
  const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*1280/b.width,y=(e.clientY-b.top)*720/b.height;
  if(y<84&&x>1199)command('mute');
  else if(s.mode==='title')primary();
  else if(s.mode==='paused'||s.mode==='won'){
    if(Math.abs(x-640)<124&&Math.abs(y-494)<40)primary();
    else if(s.mode==='paused'&&y<84&&x>1145)command('pause');
    else if(y<84&&x>1085&&x<1145)command('restart')
  }else if(s.mode==='play'&&y<84){
    if(x>1145)command('pause');else if(x>1085)command('restart')
  }
});
canvas.addEventListener('pointermove',e=>{
  const b=canvas.getBoundingClientRect();
  canvas.style.cursor=s.mode!=='play'||(e.clientY-b.top<b.height*.12&&e.clientX-b.left>b.width*.85)?'pointer':'default';
});
for(const b of document.querySelectorAll('button')){
  b.onpointerdown=e=>{
    e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.key);
    if(b.dataset.key==='jump')pendingJump=true;b.classList.add('down')
  };
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
    touch.delete(e.pointerId);b.classList.remove('down')
  }
}
function loop(now){
  debt+=Math.min(.1,(now-(last||now))/1000);last=now;
  while(debt+1e-9>=Rain.DT){
    if(s.mode!=='paused')clock++;
    const input={jump:pendingJump};pendingJump=false;
    for(const k of keys)input[map[k]]=true;
    for(const k of touch.values())input[k]=true;
    Rain.step(s,input);if(s.event)sound(s.event);
    if(s.event==='next'||s.event==='kite')clear();
    debt-=Rain.DT;
  }
  main.dataset.play=String(s.mode==='play');
  canvas.dataset.state=JSON.stringify(s);
  draw(s,clock,muted);requestAnimationFrame(loop)
}
requestAnimationFrame(loop);
})();
