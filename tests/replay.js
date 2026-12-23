// Each interval is [inclusive start, exclusive end), measured in 60 Hz updates.
// All scenarios start from the public title state. No position or level is injected.
(function(root){
'use strict';
const route=[
 {frames:114,right:[[0,114]],jump:[[24,111]]},
 {frames:195,right:[[0,195]],jump:[[27,70],[91,170]]},
 {frames:225,right:[[0,225]],jump:[[14,83],[99,139],[158,220]]}
];
const rest={frames:87}, start={command:'start'}, reset={command:'restart'};
const full=[start,route[0],rest,route[1],rest,route[2]];
const pos=(s)=>({stage:s.level+1,x:+s.x.toFixed(2),y:+s.y.toFixed(2),roof:s.roof,kites:s.count});
const inside=(list,f)=>!!list?.some(([a,b])=>f>=a&&f<b);
function simulate(segments){
  const s=Rain.create(), log=[],events=[];
  let frame=0;
  for(const a of segments){
    if(a.command){
      Rain.step(s,{[a.command]:true});
      events.push({frame,event:a.command,...pos(s)});log.push({...s});continue
    }
    for(let i=0;i<a.frames;i++){
      const input={left:inside(a.left,i),right:inside(a.right,i),jump:inside(a.jump,i)};
      const previousRoof=s.roof;
      Rain.step(s,input);frame++;
      if(s.event==='kite'&&previousRoof===-1)events.push({frame,event:'land',...pos(s)});
      if(s.event)events.push({frame,event:s.event,...pos(s)});
      log.push({...s});
    }
  }
  return {s,log,events,frame}
}
const cases=[
 ['R1','长按借风，取得第一只风筝',[start,route[0]],
 {launchX:257.8,landing:1,landingY:330,kites:1,wind:true,gainAtLeast210:true},
 ({s,log,events})=>({launchX:events.find(e=>e.event==='jump')?.x,landing:events.find(e=>e.event==='land')?.roof,landingY:s.y,kites:s.count,wind:log.some(p=>p.wind),gainAtLeast210:540-Math.min(...log.map(p=>p.y))>=210})],
 ['R2','轻点短跳，落回低台',[start,{frames:38,right:[[0,38]],jump:[[24,25]]}],
 {launchX:257.8,landing:0,landingY:540,kites:0,wind:false,shortArc:true,falls:0},
 ({s,log,events})=>({launchX:events.find(e=>e.event==='jump')?.x,landing:events.find(e=>e.event==='land')?.roof,landingY:s.y,kites:s.count,wind:log.some(p=>p.wind),shortArc:Math.min(...log.map(p=>p.y))>510&&Math.min(...log.map(p=>p.y))<540,falls:s.falls})],
 ['R3','完整通关后重新开始',[...full,reset],
 {before:'won',collected:3,mode:'play',stage:1,x:150,y:540,roof:0,kites:0,falls:0,elapsed:0,clean:true},
 ({s,log})=>({before:log.at(-2).mode,collected:log.at(-2).count,mode:s.mode,...pos(s),falls:s.falls,elapsed:s.elapsed,clean:JSON.stringify({...s,event:''})===JSON.stringify(Rain.create('play'))})],
 ['R4','连续三关，收齐结算',full,
 {mode:'won',kites:3,sequence:'1,2,3',falls:0,rides:2},
 ({s,events})=>({mode:s.mode,kites:s.count,sequence:events.filter(e=>e.event==='kite').map(e=>e.kites).join(','),falls:s.falls,rides:events.filter(e=>e.event==='land'&&((e.stage===2&&e.roof===1)||(e.stage===3&&e.roof===2))).length})],
 ['R5','落水回到最近的固定屋檐',[...full.slice(0,-1),{frames:97,right:[[0,97]],jump:[[14,83]]},{frames:115,left:[[0,59]]}],
 {stage:3,x:482.8,y:373,roof:1,kites:2,falls:1},
 ({s})=>({...pos(s),falls:s.falls})],
 ['R6','空中暂停 90 帧再继续',[start,{frames:36,right:[[0,36]],jump:[[24,36]]},{command:'pause'},{frames:90},{command:'pause'},{frames:1,jump:[[0,1]]}],
 {frozen:true,mode:'play',elapsed:37,rising:true},
 ({s,log})=>({frozen:log[37].mode==='paused'&&JSON.stringify(log[37])===JSON.stringify(log[127]),mode:s.mode,elapsed:s.elapsed,rising:s.vy<0})],
 ['R7','移动平台随行，无输入时不滑落',[start,route[0],rest,{frames:70,right:[[0,70]],jump:[[27,70]]},{frames:82}],
 {stage:2,roof:1,carried:true,kites:1},
 ({s,log})=>({stage:s.level+1,roof:s.roof,carried:Math.abs(s.x-log.at(-73).x)>35&&Math.abs((s.x-Rain.roofs(s)[1].x)-(log.at(-73).x-Rain.roofs(log.at(-73))[1].x))<.01,kites:s.count})]
];
function run(){
  return cases.map(([id,name,input,expected,read])=>{
    const sim=simulate(input),actual=read(sim),pass=Object.keys(expected).every(k=>actual[k]===expected[k]);
    const landings=sim.events.filter(e=>e.event==='land');
    const minY=+Math.min(...sim.log.map(p=>p.y)).toFixed(2);
    return {id,name,pass,expected,actual,input,frames:sim.frame,minimumFootY:minY,
      riseFromSpawn:+(540-minY).toFixed(2),landings,events:sim.events,final:sim.s,
      screenshot:'evidence/'+id+'.png'};
  })
}
root.Replay={route,run,simulate};
})(globalThis);
