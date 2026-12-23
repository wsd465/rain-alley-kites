// Optional end-to-end audit. Run with Node and Playwright installed separately.
// Use a disposable output directory. No network access is needed for the games.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
require('./replay.js');
const out=path.resolve(process.argv[2]||'qa-output');
fs.mkdirSync(out,{recursive:true});
const url=name=>pathToFileURL(path.join(__dirname,'..',name,'index.html')).href;
const write=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2));
async function verify(channel){
  const b=await chromium.launch({channel,headless:true});
  try{
    const p=await b.newPage({viewport:{width:1280,height:720},offline:true});
    const errors=[],remote=[],log={browser:channel,version:b.version(),utc:new Date().toISOString(),offline:true,stages:[]};
    p.on('pageerror',e=>{errors.push(String(e));console.error(e)});
    p.on('request',q=>{if(/^https?:/.test(q.url()))remote.push(q.url())});
    const shot=async name=>{if(channel==='chrome')await p.screenshot({path:path.join(out,name+'.png')})};
    // Override only the animation clock. Use the same keyboard events and UI as a player.
    await p.addInitScript(()=>{
      let callback,now=10;
      window.requestAnimationFrame=fn=>(callback=fn,1);
      window.advance=(n=0)=>{
        if(!n)callback(now);
        while(n>0){const count=Math.min(5,n);now+=count*1000/60;callback(now);n-=count}
      }
    });
    const advance=n=>p.evaluate(n=>window.advance(n),n);
    const state=async()=>JSON.parse(await p.locator('#game').getAttribute('data-state'));
    const kb=p.keyboard;
    await p.goto(url('reference'));await advance(0);assert.equal((await state()).mode,'title');await shot('00-title');
    await kb.press('Enter');await advance(1);assert.equal((await state()).mode,'play');
    await kb.press('m');await kb.press('m');await kb.press('p');await advance(15);
    assert.equal((await state()).mode,'paused');assert.equal((await state()).elapsed,1);
    await kb.press('p');await advance(1);assert.equal((await state()).elapsed,2);
    await kb.press('r');await advance(0);
    await kb.down('ArrowRight');await advance(24);await kb.down('Space');await advance(1);
    await kb.up('Space');await advance(13);await kb.up('ArrowRight');log.short=await state();
    assert.equal(log.short.roof,0);assert.equal(log.short.count,0);assert.equal(log.short.y,540);
    await kb.press('r');await advance(0);
    for(let i=0;i<3;i++){
      const a=Replay.route[i];
      assert.equal((await state()).level,i);await shot('0'+(i+1)+'-stage');
      await kb.down('ArrowRight');let n=0;
      for(const [from,to] of a.jump){
        await advance(from-n);await kb.down('Space');
        if(!i){await advance(26);await shot('04-lift');await advance(to-from-26)}
        else await advance(to-from);
        await kb.up('Space');n=to;
      }
      await advance(a.frames-n);await kb.up('ArrowRight');
      const s=await state();log.stages.push(s);
      assert.equal(s.count,i+1);assert.equal(s.falls,0);
      if(i<2){assert.equal(s.mode,'clear');await advance(87)}
      else assert.equal(s.mode,'won');
    }
    await shot('05-won');
    await p.mouse.click(640,494);await advance(0);log.reset=await state();
    assert.equal(log.reset.mode,'play');assert.equal(log.reset.count,0);assert.equal(log.reset.elapsed,0);assert.equal(log.reset.x,150);
    await kb.down('ArrowRight');await advance(105);await kb.up('ArrowRight');assert.equal((await state()).falls,1);
    await kb.down('ArrowLeft');await advance(10);await kb.up('ArrowLeft');assert.ok((await state()).vx<0);
    await p.goto(url('starter'));await advance(0);await shot('06-starter');
    await kb.down('ArrowRight');await advance(10);await kb.up('ArrowRight');await kb.press('Space');await advance(8);
    log.starter=JSON.parse(await p.locator('canvas').getAttribute('data-position'));
    assert.ok(log.starter.x>150&&log.starter.y<540);
    // The test page has no animation loop. Restore a fresh page's native clock for layout and downloads.
    const q=await b.newPage({viewport:{width:1440,height:1000},offline:true});
    q.on('pageerror',e=>errors.push(String(e)));
    q.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())});
    await q.goto(url('tests'));await q.locator('#run').click();
    await q.locator('#R2 button').click();
    await q.waitForFunction(()=>document.querySelector('dialog span').textContent.endsWith('39 / 39'));
    await q.locator('dialog button').click();assert.equal(await q.locator('dialog').isVisible(),false);
    await q.locator('#run').click();assert.equal(await q.locator('article').count(),7);
    const download=q.waitForEvent('download');await q.locator('#save').click();
    const savePath=path.join(out,channel+'-tests.json');await (await download).saveAs(savePath);
    const results=JSON.parse(fs.readFileSync(savePath,'utf8'));assert.equal(results.total,7);assert.equal(results.passed,7);
    if(channel==='chrome'){
      await q.screenshot({path:path.join(out,'07-tests.png'),fullPage:true});
      for(const {id} of results.results){
        const data=await q.locator('#'+id+' canvas').evaluate(el=>el.toDataURL().split(',')[1]);
        fs.writeFileSync(path.join(out,id+'.png'),Buffer.from(data,'base64'))
      }
    }
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
    log.pageErrors=errors;log.remoteRequests=remote;log.checksPassed=results.passed;
    write(channel+'-play.json',log);
    console.log(channel,b.version(),'offline 7/7, keyboard 3/3, restart, fall, pause, starter and evidence OK');
  }finally{await b.close()}
}
(async()=>{for(const channel of ['chrome','msedge'])await verify(channel)})().catch(e=>{console.error(e);process.exitCode=1});
