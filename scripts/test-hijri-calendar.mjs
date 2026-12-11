import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { HIJRI_MONTHS, dayMarks, dateKey, monthDate } from '../lib/hijri-calendar.ts';

assert.equal(HIJRI_MONTHS.length,12);
assert.equal(HIJRI_MONTHS.reduce((n,m)=>n+m.days,0),355);
for(const m of HIJRI_MONTHS){
  assert.ok(m.days===29||m.days===30);
  assert.equal(m.offset,(monthDate(m.number,1).getUTCDay()+6)%7);
  if(m.number<12) assert.equal(dateKey(monthDate(m.number,m.days+1)),HIJRI_MONTHS[m.number].start);
}
assert.equal(dateKey(monthDate(7,27)),'2027-01-05');
assert.equal(dateKey(monthDate(9,1)),'2027-02-08');
assert.equal(dateKey(monthDate(10,1)),'2027-03-10');
assert.equal(dateKey(monthDate(12,9)),'2027-05-16');
assert.equal(dateKey(monthDate(12,10)),'2027-05-17');
for(const [m,d] of [[10,1],[12,10],[12,11],[12,12],[12,13]]){
  assert.deepEqual(dayMarks(m,d).map(x=>x.kind),['forbidden']);
}
for(let d=1;d<=30;d++)assert.ok(!dayMarks(9,d).some(x=>x.kind==='fast'||x.kind==='bidh'));
for(const d of [14,15,16])assert.ok(dayMarks(12,d).some(x=>x.kind==='bidh'));
assert.ok(dayMarks(1,9).some(x=>x.title==='Puasa Tasu’a'));
assert.ok(dayMarks(1,10).some(x=>x.title==='Puasa Asyura'));
assert.ok(dayMarks(12,8).some(x=>x.title==='Puasa Tarwiyah'));
assert.ok(dayMarks(12,9).some(x=>x.title==='Puasa Arafah'));
assert.ok(dayMarks(7,15).some(x=>x.title==='Puasa Kamis'));
assert.ok(dayMarks(7,15).some(x=>x.kind==='bidh'));
console.log('PASS Indonesian date boundaries, 12 months, fasting overlaps, Ramadan and forbidden days');

if(!process.argv.includes('--browser'))process.exit(0);
const targets=await(await fetch('http://127.0.0.1:9223/json/list')).json();
const target=targets.find(t=>t.type==='page');assert.ok(target);
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
const pending=new Map(),errors=[];let id=0;
const send=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;pending.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));});
ws.addEventListener('message',({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p?.reject(Error(m.error.message));else p?.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error'){const message=m.params.args.map(x=>x.value||x.description||'').join(' ');if(/hydrat|didn't match|unstable value|outside of Suspense/i.test(message))errors.push(message);}});
const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(expression){for(let i=0;i<200;i++){if(await evaluate(`!!(${expression})`))return;await pause(150);}throw Error('Timeout: '+expression);}
try{
  await send('Page.enable');await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:'http://localhost:3000/jadwal-salat/kalender'});
  await wait("document.querySelectorAll('.hc-month').length===12");
  await wait("document.querySelector('[aria-current=date]')");
  await evaluate('document.fonts.ready');
  assert.equal(await evaluate("document.querySelectorAll('.hc-day').length"),355);
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.hc-year-grid')).gridTemplateColumns.split(' ').length"),3);
  assert.equal(await evaluate("document.querySelectorAll('main').length"),1);
  const today=await evaluate("document.querySelector('[aria-current=date]').getAttribute('aria-label')");
  console.log('PASS Today in Jakarta:',today);
  await evaluate("document.querySelector('#hijri-month-12 .hc-day[aria-label^=\"13 \"]').click()");
  await wait("document.querySelector('.hc-event-detail h3')?.textContent==='Hari Tasyrik'");
  assert.equal(await evaluate("document.querySelectorAll('.hc-event-detail').length"),1);
  await evaluate("document.querySelector('#hijri-month-12 .hc-day[aria-label^=\"16 \"]').click()");
  await wait("document.querySelector('.hc-event-detail h3')?.textContent==='Puasa Ayyamul Bidh'");
  await evaluate("document.querySelector('#hijri-month-10 .hc-day[aria-label^=\"1 \"]').click()");
  await wait("document.querySelector('.hc-event-detail h3')?.textContent==='Idulfitri'");
  await evaluate("document.querySelector('#hijri-month-10 .hc-day[aria-label^=\"2 \"]').click()");
  await wait("document.querySelector('.hc-date-detail').textContent.includes('Pilih enam hari')");
  await evaluate("document.querySelector('#hijri-month-9 .hc-day[aria-label^=\"17 \"]').click()");
  await wait("document.querySelectorAll('.hc-event-detail').length===2");
  console.log('PASS Clicked dates show sourced details; forbidden days and Syawal guidance are distinct');
  for(const width of [320,375,390,768,1440]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:width>600?1100:844,deviceScaleFactor:1,mobile:width<600});
    await pause(250);
    const measure=await evaluate("({viewport:innerWidth,body:document.body.scrollWidth,root:document.documentElement.scrollWidth,columns:getComputedStyle(document.querySelector('.hc-year-grid')).gridTemplateColumns.split(' ').length,days:[...document.querySelectorAll('.hc-day')].every(x=>x.getBoundingClientRect().width>=24)})");
    assert.ok(measure.body<=width&&measure.root<=width,JSON.stringify({width,...measure}));
    assert.equal(measure.columns,width<=600?1:width<=980?2:3);
    assert.ok(measure.days);
    if(width===390||width===1440){
      await evaluate('window.scrollTo({top:0,behavior:"instant"})');await pause(300);
      const shot=await send('Page.captureScreenshot',{format:'png'});
      writeFileSync(`.test-tools/hijri-${width}.png`,Buffer.from(shot.data,'base64'));
    }
    console.log(`PASS ${width}px: responsive grid, no horizontal page overflow`);
  }
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await evaluate("(()=>{const el=document.querySelector('.hc-tools select');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(el,'7');el.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await wait("document.querySelector('#hijri-month-7').classList.contains('is-selected-month')");
  await pause(900);assert.ok(await evaluate("Math.abs(document.querySelector('#hijri-month-7').getBoundingClientRect().top-24)<5"));
  await evaluate("document.querySelector('.hc-tools button').click()");await pause(900);
  assert.ok(await evaluate("document.querySelector('[aria-current=date]').getAttribute('aria-pressed')==='true'"));
  await evaluate("document.querySelector('[aria-label=\"Hari besar berikutnya\"]').click()");await pause(700);
  assert.ok(await evaluate("document.querySelector('.hc-holiday-rail').scrollLeft>0"));
  console.log('PASS Month selection, Today shortcut, and independent holiday rail');
  assert.deepEqual(errors,[]);console.log('PASS No runtime, hydration or blocking-route errors');
}finally{ws.close();}
