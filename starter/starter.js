// 可运行的起点。保留基础移动、重力、第一段屋檐和可编辑美术。
'use strict';
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d');
const bg=document.createElement('canvas');bg.width=1280;bg.height=720;
Art.background(bg.getContext('2d'),1);
const roof={x:0,w:455,y:540},key=new Set();
let cat,t=0,last=0,debt=0;
function reset(){cat={x:150,y:540,vy:0,vx:0,facing:1,roof:0}}
reset();
onkeydown=e=>{
  if(e.repeat)return;
  key.add(e.code);
  if(e.code==='KeyR')reset();
  if(e.code==='Space'&&cat.roof===0){cat.vy=-11.4;cat.roof=-1}
};
onkeyup=e=>key.delete(e.code);
onblur=()=>key.clear();
function step(){
  t++;cat.vx=4.7*(Number(key.has('ArrowRight'))-Number(key.has('ArrowLeft')));
  if(cat.vx)cat.facing=Math.sign(cat.vx);
  cat.x=Math.max(16,Math.min(1264,cat.x+cat.vx));
  const y=cat.y;cat.vy+=.58;cat.y+=cat.vy;cat.roof=-1;
  if(cat.x<=roof.w&&y<=roof.y&&cat.y>=roof.y){
    cat.y=roof.y;cat.vy=0;cat.roof=0;
  }
  if(cat.y>800)reset();
  // TODO R1/R2 处理按键持续时间、风区、目标屋檐与收集。
  // TODO R3–R7 处理关卡状态、移动平台、存档点、暂停与结算。
}
function loop(now){
  debt+=Math.min(.1,(now-(last||now))/1000);last=now;
  while(debt>=1/60){step();debt-=1/60}
  c.drawImage(bg,0,0);Art.use(c);
  Art.platform(c,roof,t);Art.cat(c,cat.x,cat.y,1.05,cat,t);Art.weather(c,t);
  Art.pill(320,85,640,148,14,'#0e3438ee','#ffe4a6');
  Art.text('雨巷风筝 · 起始工程',640,130,39,'#ffeaba','ink');
  Art.text('← → 移动　 空格普通跳跃　 R 复位',640,178,21,'#fff4d9');
  Art.text('待实现　风区、后续屋檐、风筝收集与结算',640,209,17,'#b0d7c6');
  canvas.dataset.position=JSON.stringify(cat);
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop);
