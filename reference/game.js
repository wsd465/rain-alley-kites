// 雨巷风筝 · deterministic simulation. Coordinates are in logical pixels, time in 1/60 s.
(function (root) {
'use strict';
const stages = [
  { name:'听雨巷', start:150, roofs:[[0,455,540],[547,733,330]], winds:[[268,470,250,540]], kite:[710,330] },
  { name:'渡月桥', start:125, roofs:[[0,287,552],[362,249,465,52,240],[832,448,255]], winds:[[530,766,210,490]], kite:[1048,255] },
  { name:'望江楼', start:110, roofs:[[0,275,580],[382,224,373],[710,205,447,67,216],[1050,230,198]], winds:[[115,325,270,580],[802,1010,209,460]], kite:[1174,198] }
];
const DT=1/60;
function roofs(s) {
  return stages[s.level].roofs.map(([x,w,y,a=0,t=1],id)=>({
    x:x+a*Math.sin(2*Math.PI*s.tick/t), w,y,id,moving:a>0
  }));
}
function position(s,checkpoint=0){
  const r=roofs(s)[checkpoint];
  Object.assign(s,{x:checkpoint?r.x+r.w*.45:stages[s.level].start,y:r.y,
    vx:0,vy:0,roof:checkpoint,checkpoint,coyote:6,buffer:0,lift:0,wind:false,held:false,facing:1});
}
function create(mode='title'){
  const s={mode,level:0,count:0,tick:0,elapsed:0,falls:0,delay:0,flash:0,event:''};
  position(s);
  return s;
}
function step(s,input={}){
  s.event='';
  if(input.restart){Object.assign(s,create('play'));s.event='start';return}
  if(input.start && s.mode==='title'){Object.assign(s,create('play'));s.event='start';return}
  if(input.pause && (s.mode==='play'||s.mode==='paused')){
    s.mode=s.mode==='play'?'paused':'play';return;
  }
  if(s.mode==='clear'){
    if(--s.delay===0){
      s.level++;s.tick=0;s.mode='play';position(s);s.event='next';
    }
    return;
  }
  if(s.mode!=='play')return;
  const scene=stages[s.level], before=roofs(s);
  s.tick++;s.elapsed++;s.flash=Math.max(0,s.flash-1);
  const now=roofs(s);
  if(s.roof>=0) s.x+=now[s.roof].x-before[s.roof].x;
  const dx=Number(!!input.right)-Number(!!input.left);
  if(dx) s.facing=dx;
  const accel=s.roof>=0?.92:.67;
  s.vx+=Math.max(-accel,Math.min(accel,dx*4.7-s.vx));
  s.x=Math.max(16,Math.min(1264,s.x+s.vx));
  const jump=!!input.jump;
  s.buffer=jump&&!s.held?6:Math.max(0,s.buffer-1);
  s.coyote=s.roof>=0?6:Math.max(0,s.coyote-1);
  if(s.buffer&&s.coyote){
    s.roof=-1;s.vy=-11.4;s.lift=0;s.coyote=s.buffer=0;s.event='jump';
  }
  if(!jump&&s.vy< -3.2)s.vy=-3.2;
  const y0=s.y;
  const inWind=scene.winds.some(([l,r,t,b])=>s.x>=l&&s.x<=r&&s.y>t&&s.y<=b);
  s.wind=jump&&s.roof<0&&inWind&&s.lift<36;
  if(s.wind){
    if(!s.lift)s.event='wind';
    s.lift++;s.vy=Math.max(-9.4,s.vy-.74);
  } else {
    s.vy=Math.min(14,s.vy+(jump&&s.vy<0?.41:.58));
  }
  s.held=jump;
  s.y+=s.vy;
  if(s.y<84){s.y=84;s.vy=0}
  s.roof=-1;
  for(const r of now){
    if(s.x>=r.x-4&&s.x<=r.x+r.w+4&&s.vy>=0&&y0<=r.y&&s.y>=r.y){
      if(s.vy>3)s.event='land';
      s.y=r.y;s.vy=0;s.roof=r.id;s.lift=0;s.wind=false;
      if(!r.moving)s.checkpoint=r.id;
      break;
    }
  }
  if(s.y>800){
    position(s,s.checkpoint);s.falls++;s.flash=48;s.event='fall';return;
  }
  if(s.roof===now.length-1&&Math.abs(s.x-scene.kite[0])<=34){
    s.count++;s.mode=s.count===3?'won':'clear';s.delay=87;s.event='kite';s.vx=0;
  }
}
root.Rain={stages,roofs,create,step,DT};
})(globalThis);
