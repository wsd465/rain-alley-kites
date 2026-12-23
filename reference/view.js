// Scene composition is shared by the game and the evidence viewer.
(function(root){
'use strict';
const {path,line,rect,oval,text,grad,glow,pill,at,end}=Art;
function makeView(canvas){
  const c=canvas.getContext('2d'), cache=[];
  function backdrop(id){
    if(!cache[id]){
      const b=document.createElement('canvas');b.width=1280;b.height=720;
      Art.background(b.getContext('2d'),id);cache[id]=b;
    }
    c.drawImage(cache[id],0,0);Art.use(c);
  }
  const ivory='#fff3cf',ink='#133939',red='#b93220';
  function action(x,y,label,w=228){
    at(x,y);
    pill(-w/2,-30,w,64,7,'#461d1888');
    pill(-w/2,-34,w,64,7,'#bb3724','#fff2bf');
    pill(-w/2+5,-29,w-10,54,4,'#ffffff00','#f6c6819c');
    text(label,-9,-2,25,ivory,'serif','center','bold');
    path('M70 -10L79 -2L70 6',null,ivory,3);end()
  }
  function icon(x,y,what){
    at(x,y);oval(0,0,23,23,'#102f33df');
    c.strokeStyle='#fff0c999';c.lineWidth=1;c.stroke();
    if(what==='pause'){rect(-8,-9,5,18,ivory);rect(3,-9,5,18,ivory)}
    if(what==='sound'||what==='mute'){
      path('M-12 -4H-7L0 -10V10L-7 4H-12Z',ivory);
      path(what==='sound'?'M5 -5Q10 0 5 5M9 -9Q18 0 9 9':'M5 -4L13 4 M13 -4L5 4',null,ivory,2.2)
    }
    if(what==='reset')path('M-8 -4A10 10 0 1 1-9 5 M-10 -12L-9 -3L-1 -5',null,ivory,2.5);
    end()
  }
  function title(t){
    backdrop(0);
    const kx=974+Math.sin(t*.018)*18,ky=161+Math.sin(t*.034)*12;
    path('M883 506 C661 323 982 385 '+kx+' '+ky,null,'#754831',1.8);
    Art.kite(c,kx,ky,1.18,.36+Math.sin(t*.025)*.1,t);
    Art.platform(c,{x:716,y:531,w:583},t);
    Art.cat(c,888,531,1.95,{facing:1,roof:0,vx:0},t);
    Art.weather(c,t);
    at(375,253);
    c.scale(1.35,.87);
    let wash=c.createRadialGradient(0,0,70,0,0,303);
    wash.addColorStop(0,'#fff0c9ef');wash.addColorStop(.65,'#fff1ccac');wash.addColorStop(1,'#fff3cf00');
    rect(-303,-303,606,606,wash);end();
    line(235,143,301,143,'#805733',1.5);line(482,143,548,143,'#805733',1.5);
    text('R A I N   A L L E Y',392,144,18,'#674329','latin','center','bold');
    for(let i=0;i<4;i++){
      at(178+i*135,248+[0,-10,5,-8][i],1,[-.07,.04,-.07,.04][i]);
      text('雨巷风筝'[i],2,4,145,'#fff3cf','ink');text('雨巷风筝'[i],0,0,145,ink,'ink');end()
    }
    pill(656,204,32,66,4,red);pill(659,207,26,60,3,'#0000','#f4b38b');
    text('江',672,224,20,ivory,'ink');text('南',672,249,20,ivory,'ink');
    text('踏 过 青 瓦 ， 借 风 追 回 三 只 风 筝',392,352,23,ink,'serif','center','bold');
    action(392,445,'借风出发');
    rect(0,609,1280,111,grad(609,720,'#10252800','#081f2ceb'));
    pill(215,639,850,52,26,'#0a252bc9','#ffe6ae47');
    text('←  →   移动       /       空格  长按借风 · 轻点短跳       /       P  暂停       /       R  重开',640,665,20,ivory);
  }
  function draw(s,t=0,mute=false){
    if(s.mode==='title'){title(t);icon(1229,48,mute?'mute':'sound');return}
    const scene=Rain.stages[s.level];backdrop(1+s.level);
    for(const w of scene.winds)Art.wind(c,w,t);
    for(const r of Rain.roofs(s))Art.platform(c,r,t);
    const [x,y]=scene.kite;
    if(s.mode!=='clear'&&s.mode!=='won'){
      glow(x,y-85,78,'#ffdd74dc');
      path('M'+x+' '+y+'q-24 -36 0 -91',null,'#7f4428',1.4);
      Art.kite(c,x,y-94+Math.sin(t*.05)*7,.49,.22+Math.sin(t*.046)*.1,t);
      for(let j=0;j<5;j++){
        at(x+Math.cos(j*4+t*.02)*53,y-82+Math.sin(j*4+t*.02)*52);
        path('M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z','#fff9cb');end()
      }
    }
    if(s.wind)glow(s.x,s.y-25,55,'#edffacaf');
    Art.cat(c,s.x,s.y,1.05,s,t);Art.weather(c,t);
    pill(27,24,278,54,27,'#0d3034ec','#f5e5ae8c');
    text('0'+(s.level+1),60,52,23,'#f9c977','latin','center','bold');
    line(84,36,84,67,'#f0d6a677',1.5);
    text(scene.name,137,52,23,ivory,'serif','center','bold');
    for(let i=0;i<3;i++){
      at(207+33*i,49,.9);
      path('M0 -14L13 -3L0 16L-13 -3Z',i<s.count?'#ed5534':'#1b4545','#f5d89c',1.8);
      if(i<s.count)path('M0 -13V15 M-11 -3H11',null,'#ffe391',1.5);end()
    }
    icon(1117,48,'reset');icon(1173,48,'pause');icon(1229,48,mute?'mute':'sound');
    const tip=s.mode==='clear'?'松开按键，进入下一段后重新起跑':s.flash?'落水了，已回到最近的屋檐':[
      '向右跑，进入风柱时长按跳跃，落在风筝旁',
      '从檐边跳上移台，靠近风柱再长按起跳',
      '先借风上屋檐，再跳上移台，乘第二阵风登楼'][s.level];
    pill(366,645,548,47,24,'#0a282fe8','#ffe9b256');
    text(tip,640,669,20,ivory);
    if(s.mode==='clear'){
      for(let j=0;j<33;j++){
        const d=87-s.delay,a=j*2.4;
        oval(x+Math.cos(a)*d*2,y-50+Math.sin(a)*d*2-d*.6,5,2,j%2?ivory:'#e7562d',a+t*.04)
      }
      pill(472,176,336,75,10,'#103639ed','#ffe69a');
      text('追回第'+'一二三'[s.level]+'只风筝',640,215,32,ivory,'ink')
    }
    if(s.mode==='won'||s.mode==='paused'){
      const won=s.mode==='won';
      rect(0,0,1280,720,'#09242999');pill(368,158,544,410,16,'#fcf0d1');
      pill(379,169,522,388,12,'#0000','#b79b63');
      if(won)for(let i=-1;i<2;i++)Art.kite(c,640+i*86,213+Math.abs(i)*8,.32,i*.25,t);
      text(won?'三筝归巷':'暂歇檐下',640,won?311:274,66,ink,'ink');
      text(won?'三只风筝都找回来了！':'← → 移动，长按空格借风，轻点短跳',640,won?369:353,22,ink);
      text(won?'用时 '+(s.elapsed/60).toFixed(1)+' 秒     ·     落水 '+s.falls+' 次':'P 继续     ·     R 重开     ·     M 声音',640,411,19,'#815637');
      action(640,494,won?'再走一回':'继续前行')
    }
  }
  return draw;
}
root.makeView=makeView;
})(globalThis);
