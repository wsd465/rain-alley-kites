// Original scenery and characters. All shapes are drawn in Canvas coordinates.
(function(root){
'use strict';
const tau=Math.PI*2, {sin,cos}=Math;
let c,seed;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fill()}
function path(d,fill,stroke,width=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function line(x,y,a,b,col,w=1){path('M'+x+' '+y+'L'+a+' '+b,null,col,w)}
function grad(a,b,...cols){
  let g=c.createLinearGradient(0,a,0,b);
  cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
}
function glow(x,y,r,color){
  let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,224,154,0)');rect(x-r,y-r,r*2,r*2,g)
}
function at(x,y,k=1,r=0){c.save();c.translate(x,y);c.scale(k,k);c.rotate(r)}
function end(){c.restore()}
function text(t,x,y,size,col,font='sans',align='center',weight='normal'){
  c.font=weight+' '+size+'px '+({ink:'STXingkai, KaiTi, STKaiti, "Kaiti SC", serif',serif:'"Source Han Serif SC",SimSun,serif',sans:'"Microsoft YaHei", "PingFang SC", sans-serif',latin:'Georgia, serif'}[font]);
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y);
}
function pill(x,y,w,h,r,col,edge){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=1.5;c.stroke()}
}
function roof(x,y,w,h,col,edge){
  at(x,y);c.scale(w/100,h/30);
  path('M-55 8 Q-39 11 -23 -9 L20 -9 Q41 10 55 8 L49 15 Q0 26 -49 15Z',col);
  path('M-55 8 Q-48 13 0 13 Q48 13 55 8 M-25 -10L24 -10',null,edge,1.8);
  for(let j=-8;j<=8;j++)line(j*2.65,-8,j*5.6,12-Math.abs(j)*.28,edge,.55);
  end()
}
function pagoda(x,y,k,col,edge,wall){
  at(x,y,k);
  for(let i=0;i<6;i++){
    const w=105-i*10,a=-i*34;
    rect(-w*.32,a-25,w*.64,52,wall);
    for(let j=-2;j<=2;j++)rect(w*j*.13-2,a-23,4,35,col);
    rect(-w*.39,a-4,w*.78,6,col);
    roof(0,a-30,w,27,col,edge)
  }
  path('M-24 -202Q-5 -210 0 -238 Q4 -210 24 -202Z',col);
  line(0,-222,0,-260,col,2);
  for(let i=0;i<5;i++)oval(0,-227-i*5,6-i,.9,col);
  end()
}
function lantern(x,y,k){
  at(x,y,k);
  line(0,-30,0,34,'#552e24',1.6);glow(0,1,56,'#ffc05791');
  rect(-8,-21,16,42,'#702d23');
  oval(0,0,16,18,grad(-18,18,'#d44b26','#ffb445','#ee5523'));
  oval(0,0,9,17,'#ffd97299');oval(-5,-4,3,9,'#ffec95a8');
  for(let i=-2;i<=2;i++)path('M'+i*2+' -17 Q'+i*12+' 0 '+i*2+' 17',null,'#b83a1c77',.9);
  rect(-8,-19,16,3,'#e8a24a');rect(-8,16,16,3,'#e8a24a');
  path('M0 21L-3 37L3 37Z','#d55b31');end()
}
function town(bottom,scale,shade,wall,edge){
  let x=-60;
  while(x<1400){
    const w=(78+rand()*112)*scale,y=bottom-(30+rand()*125)*scale;
    rect(x-w*.45,y,w*.9,bottom-y,wall);
    for(let i=0;i<4;i++){
      let l=x+(i-1.5)*w*.19;
      rect(l-w*.06,y+20*scale,w*.12,21*scale,shade);
      if(rand()<.42)rect(l-w*.05,y+22*scale,w*.1,17*scale,'#f9d999ad');
      line(l,y+21*scale,l,y+42*scale,shade,2);
    }
    roof(x,y-6*scale,w,40*scale,shade,edge);
    if(rand()<.33)lantern(x-w*.39,y+37*scale,.53*scale);
    x+=w*.76;
  }
}
function tree(x,y,k,rich=false){
  at(x,y,k);
  const cols=rich?['#9e481f','#c66726','#dc8528','#efae3f','#ffcf61']:['#375d55','#548075','#6f9681','#81a68d'];
  for(let i=0;i<24;i++){
    const a=rand()*tau,r=rand()*85,X=cos(a)*r,Y=sin(a)*r*.64;
    path('M0 120 Q-12 35 '+X+' '+Y,null,rich?'#423e30':'#406660',2+rand()*3);
    for(let j=0;j<68;j++){
      let f=rand()*tau,b=rand()*33;
      oval(X+b*cos(f),Y+b*.6*sin(f),rand()*6+2,2+rand()*2,cols[0|rand()*cols.length],f)
    }
  }
  end()
}
function willow(x,y,k){
  at(x,y,k);
  path('M-30 -40 Q85 38 302 22 Q144 46 -15 5Z','#133a36');
  for(let i=0;i<40;i++){
    let a=rand()*305, len=(1-a/435)*(100+rand()*230),bend=rand()*56-15;
    path('M'+a+' 22 q-20 '+len*.5+' '+bend+' '+len,null,'#2c5444',1.4);
    for(let j=0;j<18;j++){
      let t=j/18;
      let X=a-40*t*(1-t)+bend*t*t,Y=22+len*t;
      oval(X,Y,2+rand()*2,6+rand()*8,['#17443e','#386151','#4d7960','#7d985e'][0|rand()*4],(j%2?-.4:.4)-t*.3)
    }
  }
  end()
}
function background(ctx,variant){
  c=ctx;seed=4521+variant*53;c.lineJoin='round';c.lineCap='round';
  const title=variant===0;
  const sky=[['#82bbb7','#fff1c8','#b1cdc1'],['#86bbbd','#ffefce','#9cb5ad'],['#74a2b0','#fbd0a7','#97b4b3'],['#557e95','#f3b398','#87a6b1']][variant];
  rect(0,0,1280,720,grad(0,570,...sky));
  const sx=[810,930,733,663][variant],sy=[151,169,142,145][variant];
  glow(sx,sy,268,'#fff0c7ef');oval(sx,sy,58,58,'#fff9d9ec');
  for(let j=0;j<3;j++){
    const y=280+j*71;
    let d='M-20 640';
    const phase=rand()*8;
    for(let x=-20;x<=1310;x+=4){
      const Y=y+sin(phase+x/103)*55+sin(phase+x/49)*36+sin(x/14)*7+sin(x/5)*3+rand()*4;
      d+=' L'+x+' '+Y;
    }
    path(d+'L1310 640Z',grad(y-90,y+110,['#63999876','#46858487','#316d6d94'][j],'#dbe3c9a0'));
  }
  for(let j=0;j<100;j++){
    let x=rand()*1280,y=140+rand()*330;
    oval(x,y,25+rand()*175,1+rand()*6,'#fff9d72a',-.02)
  }
  pagoda(title?743:[0,1005,250,554][variant],title?419:404,title?.87:.96,'#426b68','#80a19a','#91a79a');
  town(538,.82,'#58807b','#99afa0','#80a19a');
  rect(0,280,1280,249,grad(280,529,'#fff8d700','#f9f0cf7c'));
  if(title){
    const haze=c.createRadialGradient(355,237,70,355,237,420);
    haze.addColorStop(0,'#fff2cfe8');haze.addColorStop(1,'#fff2cf00');
    rect(0,0,780,660,haze);
  }
  tree(1126,415,1.16,true);tree(90,458,.85);
  town(594,1.14,'#315756','#c1c9ad','#659089');
  rect(0,565,1280,155,grad(565,720,'#7ea69b','#346b6d','#19444f'));
  for(let i=0;i<470;i++){
    const x=rand()*1280,y=rand()*155+565;
    rect(x,y,rand()*55+3,rand()*2+.4,rand()<.27?'#f1d89c66':'#9fe6d32d');
  }
  // Moon bridge with its arch cut through to the water.
  const bx=title?508:654;
  at(bx,558);
  path('M-320 26 Q0 -160 320 26 L320 48 L133 48 C105 -60 -105 -60 -133 48 L-320 48Z','#355b57');
  path('M-320 26 Q0 -160 320 26 M-320 5 Q0 -181 320 5',null,'#56766a',5);
  for(let i=-8;i<=8;i++){let x=i*37;rect(x,-96+x*x*.00091,5,36,'#456560')}
  path('M-133 48 C-105 -60 105 -60 133 48',null,'#87a08a',6);end();
  if(title){
    tree(1240,377,1.7,true);tree(15,469,1.15);
    willow(0,-10,1.02);
    at(1280,0);c.scale(-1,1);willow(0,-20,.82);end();
  }
  // Fine paper grain, generated once per scene.
  for(let i=0;i<32000;i++)rect(rand()*1280,rand()*720,rand()*2+.5,1,rand()<.5?'#1235370d':'#ffffdf17');
}
function platform(ctx,r,t){
  c=ctx;
  const {x,y,w,moving}=r;at(x,y);
  if(!moving){
    rect(12,17,w-24,740-y,grad(18,360,'#0f3036','#175055','#102c34'));
    for(let i=30;i<w-50;i+=102){
      rect(i,74,68,183,'#081f27');rect(i+5,80,58,168,grad(80,248,'#865235','#ffb951','#ae5426'));
      for(let j=0;j<=4;j++)rect(i+4+j*14,78,3,173,'#4a3529');
      for(let j=0;j<5;j++)rect(i+2,81+j*39,65,4,'#49362b');
      rect(i+73,48,10,320,'#0c292e');rect(i+75,54,2,310,'#416460');
      glow(i+33,159,77,'#ff98282b')
    }
    rect(5,45,w-10,13,'#0b272b');rect(5,58,w-10,3,'#94623b');
    for(let i=14;i<w-(w>250?109:46);i+=155)lantern(i+21,86,.95);
    if(w>250)lantern(w-28,92,1.08);
    rect(12,175,w-24,390,grad(175,360,'#10283100','#081f2bce'));
  }else{
    path('M0 4 L'+w+' 4 l-20 33 h-'+(w-40)+'Z','#49352c');
    rect(18,25,w-36,5,'#f4af53');rect(29,33,w-58,6,'#123439');
    lantern(32,60,.67);lantern(w-32,60,.67);
    for(const [X,d] of [[w/2-20,-1],[w/2+20,1]]){
      at(X,52);c.scale(d,1);path('M-11 0H9M3 -5L9 0L3 5',null,'#fff0a6',3);end()
    }
  }
  const h=moving?16:42;
  rect(0,0,w,h,grad(0,h,'#3f7169','#15363e','#0d2830'));
  for(let i=0;i<w;i+=17){
    const xx=i+Math.min(15,w-i)*.5;
    line(xx,3,xx,h,'#081f29',4);line(xx+2,3,xx+2,h-2,'#51766a',2);
    oval(xx,h,7,4,'#132e32');oval(xx,h-1,5,2,'#54756b');
  }
  rect(0,0,w,5,moving?'#ffd376':'#a8d8bc');rect(1,5,w-2,2,'#f4e5a3');
  for(const X of [0,w]){
    at(X,0);if(X===w)c.scale(-1,1);
    path('M-9 -10 Q0 1 28 3 L5 14Z','#28544f','#a9d3ad',2);end()
  }
  end()
}
function kite(ctx,x,y,k,r,t){
  c=ctx;at(x,y,k,r);
  const flutter=sin(t*.044)*10;
  for(let side of [-1,1]){
    c.save();c.scale(side,1);
    path('M8 47 Q12 95 '+(55+side*flutter)+' 112 Q82 134 57 170 Q68 141 45 123 Q8 94 3 50Z',side===1?'#e34c2e':'#c03926');
    path('M0 -58 Q40 -36 97 -15 Q64 -8 57 34 Q25 30 0 73Z',side===1?'#ed542b':'#bd3425','#722e22',2);
    path('M2 -46 Q49 -24 82 -16 Q58 -4 52 24 Q29 23 5 55Z',null,'#ffcf72',2);
    path('M0 -9 Q37 -32 68 -13 Q46 -13 40 2 Q19 24 5 18Z','#ffdfa1');
    path('M12 5 Q36 -20 49 -13 Q28 -11 22 8Z','#0d5350');
    oval(26,-6,7,7,'#1b4e46');oval(27,-8,2.7,2.7,'#fff3c8');
    for(let i=0;i<3;i++)path('M8 '+(28+i*7)+' Q23 '+(11+i*6)+' 35 '+(9+i*4),null,'#ffca73',2.4);
    path('M0 -5 Q35 -24 97 -15',null,'#622e21',1.6);end();
  }
  path('M0 -58V72',null,'#ffd379',3);oval(0,-9,5,5,'#ffdf89');end()
}
function cat(ctx,x,y,k,s,t){
  c=ctx;at(x,y,k);c.scale(s.facing||1,1);
  const air=s.roof<0,run=Math.abs(s.vx)>.4,cycle=sin(t*.39), outline='#173a3a',white='#fff6dc';
  let bob=air?0:run?Math.abs(cycle)*3:sin(t*.06)*1.1;
  if(!air)oval(0,-1,22,4,'#071a2270');
  at(0,-bob);
  path('M-10 -11 Q-38 -11 -32 '+(-27+sin(t*.1)*5)+' Q-27 -39 -24 -27',null,outline,10);
  path('M-10 -11 Q-38 -11 -32 '+(-27+sin(t*.1)*5)+' Q-27 -39 -24 -27',null,'#edac56',6);
  for(let d of [-1,1]){
    let X=d*(air?14:run?8+cycle*6:8);
    oval(X,-5+(air?d*3:run?cycle*d*3:0),6.5,5.5,outline);
    oval(X,-5+(air?d*3:run?cycle*d*3:0),5,4,white)
  }
  oval(0,-17,14,15,outline);oval(0,-17,12,14,white);
  path('M-13 -28 Q-24 -35 -40 '+(-28+sin(t*.14)*4)+' L-35 -23 L-41 -18 Q-25 -28 -11 -20Z','#d93623','#872a20',1);
  pill(-16,-31,32,9,4,'#d93826');oval(6,-23,3.8,4.5,'#f2a734');
  path('M-19 -39 L-18 -58 Q-16 -61 -6 -51 Q0 -53 7 -51 L18 -59 L19 -40 Q24 -25 1 -25 Q-23 -25 -19 -39Z',white,outline,2.2);
  path('M-16 -54L-9 -48L-16 -46Z M15 -54L16 -46L10 -48Z','#e48965');
  path('M-9 -49Q-2 -52 4 -50 L2 -42 L-2 -47 L-5 -41Z','#df9449');
  if(t%203>196)path('M-8 -38H-4 M9 -38H13',null,outline,2);
  else{oval(-5,-38,2.3,3.2,outline);oval(12,-38,2.3,3.2,outline)}
  oval(-11,-34,3.6,1.8,'#ecad83');oval(15,-34,3,1.8,'#ecad83');
  path('M1 -35 L6 -35 L4 -32Z','#ab5137');end();end()
}
function wind(ctx,[l,r,a,b],t){
  c=ctx;
  rect(l,a,r-l,b-a,grad(a,b,'#ccfff100','#84f5df79','#e5ffe829'));
  for(let i=0;i<26;i++){
    const f=((t*.009+i*.371)%1);
    const X=l+12+((i*71)%(r-l-24))+sin(t*.035+i)*9,Y=b-f*(b-a);
    c.globalAlpha=sin(f*Math.PI)*.84;
    path('M'+X+' '+Y+' q-7 12 -2 30',null,'#e5fff2',i%3?2:3.5);
    if(i%4===0)oval(X,Y,5,2.5,'#ffe484',-.8);
  }
  c.globalAlpha=1;
  for(let j=0;j<3;j++){
    at((l+r)/2,(a+b)*.5+j*19-20+sin(t*.06)*4);
    path('M-17 7 L0 -4 L17 7',null,'#24746f',8);path('M-17 6 L0 -5 L17 6',null,'#efffcf',4);end()
  }
}
function weather(ctx,t){
  c=ctx;
  for(let i=0;i<176;i++){
    let x=((i*467-t*1.6)%1320+1320)%1320,y=(i*313+t*(6+i%6))%768;
    line(x,y,x-3,y+13+i%8,'#e8fffa40',1.1)
  }
  for(let i=0;i<18;i++){
    let x=((i*235-t*.8)%1380+1380)%1380,y=(i*67+t*.65+sin(t*.023+i)*22)%765;
    oval(x,y,5,2,'#ecad47c4',t*.02+i)
  }
}
root.Art={background,platform,wind,weather,cat,kite,at,end,path,line,rect,oval,text,grad,glow,pill,use:ctx=>{c=ctx;c.lineCap='round';c.lineJoin='round'}};
})(globalThis);
