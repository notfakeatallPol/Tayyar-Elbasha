/* No network or browser dependencies. Sample inputs are confined to these tests. */
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const read = name => readFileSync(path.join(__dirname, '..', name), 'utf8');

const origin='https://example.goatcounter.com';
const source = readFileSync('src/visits.js','utf8').replaceAll('__GOATCOUNTER__','example');
const html=readFileSync('dist/index.html','utf8');
const report=JSON.parse(readFileSync('report.json','utf8'));
const tracker=readFileSync('dist/'+report.tracker,'utf8');
if(report.counter){
 assert.equal(tracker.split('https://gc.zgo.at/count.js').length,2);
 assert(tracker.includes('https://'+report.counter+'.goatcounter.com/count'));
 assert(tracker.includes('data-goatcounter')&&tracker.includes('.async='));
}else assert(!/goatcounter|zgo\.at/.test(tracker));
assert(!tracker.includes('goatcounter-settings'));
assert(!html.includes('gc.zgo.at'));assert(html.includes(report.tracker));
assert.doesNotMatch(source, /localStorage|sessionStorage|goatcounter\.count\s*\(/);
assert.match(html, /id="visits"[^>]*hidden/);
const next = () => new Promise(resolve => setImmediate(resolve));

function run(fetcher, online = true) {
  const badge = {hidden:true, classList:{toggle(){}}}, number = {textContent:''};
  const events = {}, calls = [], timers = new Set(), navigator = {onLine:online};
  function fetch(url, options) {calls.push({url, options});return fetcher(options.signal)}
  const window = {AbortController, fetch, addEventListener:(name, fn)=>events[name]=fn};
  vm.runInNewContext(source, {
    window, navigator, fetch, AbortController,
    document:{getElementById:id=>({'visits':badge,'visit-count':number})[id]},
    setTimeout:fn=>{timers.add(fn);return fn},clearTimeout:fn=>timers.delete(fn)
  });
  return {badge,number,events,navigator,calls,timers};
}

const response = count => ({ok:true,json:async()=>({count})});
(async()=>{
  for(const [raw,expected] of [
    ['0','٠'],[0,'٠'],['9,876,543','٩٬٨٧٦٬٥٤٣'],['1\u202f024','١٬٠٢٤'],
    ['1.234','١٬٢٣٤'],['10000000000000001','١٠٬٠٠٠٬٠٠٠٬٠٠٠٬٠٠٠٬٠٠١']
  ]) {
    const v=run(()=>response(raw));
    assert(v.badge.hidden);
    await next();
    assert.equal(v.calls.length,1);
    assert.equal(v.calls[0].url,origin+'/counter/TOTAL.json');
    assert.equal(v.calls[0].options.credentials,'omit');
    assert.equal(v.badge.hidden,false);
    assert.equal(v.number.textContent,expected);
    assert.equal(v.timers.size,0);
  }
  for(const fail of [
    async()=>{throw Error('network')},()=>({ok:false,status:403}),()=>({ok:false,status:503}),
    ()=>({ok:true,json:async()=>{throw Error('invalid JSON')}}),
    ...[undefined,null,-1,1.2,true,{},'','not a count','-9','12,34','<img>'].map(n=>()=>response(n))
  ]){
    const v=run(fail);
    await next();
    assert(v.badge.hidden);
    assert.equal(v.number.textContent,'');
    assert.equal(v.timers.size,0);
  }
  const offline=run(()=>response(0),false);
  assert(offline.badge.hidden);
  assert.equal(offline.calls.length,0);
  offline.navigator.onLine=true;
  await offline.events.online();
  assert(!offline.badge.hidden);
  offline.events.offline();
  assert(offline.badge.hidden);
  const slow=run(signal=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('timeout')))));
  for(const timer of slow.timers)timer();
  await next();
  assert(slow.badge.hidden&&slow.calls[0].options.signal.aborted);
  assert.equal(slow.timers.size,0);
  let complete;
  const race=run(()=>new Promise(resolve=>complete=resolve));
  race.events.offline();complete(response(0));await next();
  assert(race.badge.hidden);
  console.log('Passed tracker markup, Arabic formatting, invalid responses, offline, reconnect, timeout and cancellation checks.');
})().catch(err=>{console.error(err);process.exitCode=1});
