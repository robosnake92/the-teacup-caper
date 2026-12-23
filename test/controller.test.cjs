'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const app = require('./controller.cjs');
const C = require('../docs/rules.js');
const delta = {up:-7,down:7,left:-1,right:1,wait:0};

for (const input of ['pointer', 'keys']) test(input+' callbacks complete all 12 galleries with 36 stars',()=>{
  const ui=app();
  ui.send(input==='pointer'?'#play':'Enter');
  for (let i=0; i<C.levels.length; ++i) {
    let state = C.start(i);
    assert.match(ui.html(),new RegExp('data-room="'+i+'" data-turn="0"'));
    for (const a of C.solve(state,true)) {
      const toss=a.startsWith('toss:');
      const to=toss?Number(a.slice(5)):state.cat+delta[a];
      if (input==='pointer') {
        if (toss) ui.send('#watch');
        assert.match(ui.html(),new RegExp('data-cell="'+to+'" role="button"'));
        ui.send('#'+to);
      } else if (toss) {
        ui.send('t');
        const diff=to-state.cat;
        const key=Math.abs(diff)>3?diff<0?'ArrowUp':'ArrowDown':diff<0?'ArrowLeft':'ArrowRight';
        for(let tries=0; tries<3; ++tries) {
          if(ui.html().includes('Time turned back!')) assert.fail('aim mode lost');
          const groups=[...ui.html().matchAll(/<g transform="translate\((\d+) (\d+)\)">((?:(?!<\/g>)[\s\S])*)<\/g>/g)];
          if(groups.some(g=>(g[1]-16)+(g[2]-16)*7===100*to && g[3].includes('#94ffca'))) break;
          ui.send(key);
        }
        ui.send('Enter');
      } else ui.send(a==='wait'?' ':'Arrow'+a[0].toUpperCase()+a.slice(1));
      state=C.step(state,a);
      assert.ok(ui.html().includes(`data-turn="${state.turn}" data-status="${state.status}"`),i+' '+a+' turn '+state.turn);
      assert.ok(ui.live().includes('ABCDEFG'[state.cat%7]+(1+Math.floor(state.cat/7))));
    }
    assert.ok(ui.html().includes('3 of 3 stars'));
    if (i+1<C.levels.length) ui.send('#next');
  }
  assert.match(ui.html(),/36 of 36 stars/);
  ui.send('#collection');
  assert.match(ui.html(),/The galleries/);
  ui.send('#room-0');
  assert.match(ui.html(),/data-room="0" data-turn="0"/);
});

test('preference and progress resume, recovery from a collision, help and restart',()=>{
  const store=new Map();
  let ui=app(store);
  ui.send('#audio'); ui.send('#help');
  assert.match(ui.html(),/role="dialog"/);
  ui.send('Escape'); ui.send('#play');
  ui.send('ArrowRight'); ui.send('ArrowRight');
  ui=app(store);
  assert.match(ui.html(),/Enable sound/);
  ui.send('#play');
  assert.match(ui.html(),/data-turn="2"/);
  for(let n=0;n<3;n++) ui.send('#wait');
  ui.send('ArrowRight');
  assert.match(ui.html(),/Caught!/);
  ui.send('#undo'); assert.match(ui.html(),/data-turn="5" data-status="playing"/);
  ui.send('#restart'); ui.send('#hint');
  assert.match(ui.html(),/Move up onto the mint square/);
  ui.send('#map'); assert.match(ui.html(),/data-do="room-1" class="room" disabled/);
  ui.send('#back'); assert.match(ui.html(),/data-turn="0"/);
});

test('broken or unavailable storage does not prevent play',()=>{
  const broken = app({get:()=>'{oops',set(){throw Error('Storage full')}});
  broken.send('#play'); broken.send('#7');
  assert.match(broken.html(),/only in this tab/);
  assert.match(broken.html(),/data-turn="1"/);
  const invalid = app({get:()=>'{"index":11,"route":["toss:27"],"stars":[400]}'});
  invalid.send('Enter');
  assert.match(invalid.html(),/data-room="0" data-turn="0"/);
});
