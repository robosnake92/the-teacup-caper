// Exercise the actual controller, markup and event callbacks without a browser.
// There is no layout, focus simulation or native hit-testing in this harness.
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

function app(storage=new Map()) {
  const handlers={}, reader={}, game={
    innerHTML:'',
    addEventListener:(name,fn)=>handlers[name]=fn,
    querySelector:()=>({focus(){}}), querySelectorAll:()=>[],
  };
  const context=vm.createContext({
    document:{
      getElementById:id=>id==='game'?game:reader,
      addEventListener:(name,fn)=>handlers[name]=fn,
    },
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    matchMedia:()=>({matches:true}),
  });
  const read=name=>fs.readFileSync(path.join(__dirname,'../docs/',name),'utf8');
  for (const entry of read('index.html').matchAll(/<script defer src="([^"]+)"/g))
    vm.runInContext(read(entry[1]),context,{filename:entry[1]});
  const send = key=>{
    if (key.startsWith('#')) {
      const value=key.slice(1);
      const kind=/^\d+$/.test(value)?'cell':'do';
      const element=game.innerHTML.match(new RegExp(`<[^>]+data-${kind}="${value}"[^>]*>`));
      assert.ok(element && !/ disabled/.test(element[0]),'Unreachable '+key);
      handlers.click({target:{closest:()=>({dataset:{[kind]:value}})}});
    } else handlers.keydown({key,preventDefault(){},target:{tagName:'BODY'}});
  };
  return {send, html:()=>game.innerHTML, live:()=>reader.textContent};
}
module.exports=app;
if (require.main===module) {
  const ui=app();
  for (const a of process.argv.slice(2)) ui.send(a);
  const html=ui.html();
  const board=html.match(/<svg viewBox="0 0 732 532"[\s\S]*?<\/svg>/);
  if(board) process.stdout.write(board[0]);
  console.error(html.replace(/<svg[\s\S]*?<\/svg>/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());
}
