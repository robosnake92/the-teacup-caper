/* The renderer is pure so tests and artwork reviews see the same board as the player. */
(() => {
  'use strict';
  const col = i => i % 7, row = i => Math.floor(i / 7);
  const at = i => `translate(${col(i)*100+16} ${row(i)*100+16})`;
  const name = i => 'ABCDEFG'[col(i)] + (1 + row(i));
  const move = {up:-7, left:-1, down:7, right:1, wait:0};
  function target(s, a) { return a.startsWith('toss:') ? Number(a.slice(5)) : s.cat + move[a] }
  function options(s, aiming) {
    return new Map(Caper.actions(s).filter(a => a.startsWith('toss:') === aiming).map(a => [target(s,a),a]));
  }
  const defs = Object.entries(Pieces).map(([k,v])=>`<g id="piece-${k}">${v}</g>`).join('');
  const art = (k,scale=1) => `<use xlink:href="#piece-${k}" transform="translate(${50*(1-scale)} ${50*(1-scale)}) scale(${scale})"/>`;
  const diamond = '<path d="M50 40L60 50 50 60 40 50Z" fill="#d8ebff" stroke="#96baff" stroke-width="2"/>';
  const lines = (i,j) => `M${col(i)*100+66} ${row(i)*100+66}L${col(j)*100+66} ${row(j)*100+66}`;
  const tile = (id,fill) => `<g transform="${at(id)}"><rect width="99" height="99" x=".5" y=".5" rx="5" fill="${fill}" stroke="#172445"/>
    <path d="M5 86V6H86M94 14V94H14" stroke="#d6e7ff" stroke-opacity=".16" stroke-width="1.2" fill="none"/>
    <path d="M0 8L8 0H0ZM99 91L91 99H99Z" fill="#afc8ff" opacity=".38"/></g>`;
  function board(s, {aiming=false, hint, aim, previous}={}) {
    const level = Caper.levels[s.level], actions = options(s, aiming);
    const forecast = Caper.forecast(s,aiming && actions.has(aim) ? actions.get(aim) : 'wait');
    const all = Array.from({length:35},(_,i)=>i);
    const floor = s.cup ? ['#305369','#2a455e'] : ['#3c5086','#344777'];
    const paths = level.paths.map(p=>p.map((id,n)=>lines(id,p[(n+1)%p.length])).join('')).join('');
    const cells = [], pieces = [], hits = [], arrows = [];
    const add = (i, item, scale, from) => {
      const transition = from != null && i !== from ? ` data-slide="${(col(from)-col(i))*100},${(row(from)-row(i))*100}"` : '';
      pieces.push(`<g transform="${at(i)}"><g${transition}>${art(item,scale)}</g></g>`);
    };
    for (const i of all) {
      const action = actions.get(i), occupied = s.dogs.includes(i), danger = forecast.includes(i) || occupied;
      const label = level.walls.includes(i) ? 'display' : i===s.cat ? 'cat' :
        occupied ? 'guard' : i===level.exit ? 'door' : i===level.cup && !s.cup ? 'cup' :
        i===level.gem && !s.gem ? 'ruby' : s.coin===i ? 'watch' : 'floor';
      let mark = '';
      if (danger) {
        mark += '<rect x="3" y="3" width="94" height="94" rx="8" fill="#813f58" fill-opacity=".87" stroke="#ff878d" stroke-width="2.4"/>';
        if (!occupied) mark += '<path d="M38 38L62 62M62 38L38 62" stroke="#ffb6bc" stroke-width="6.5" stroke-linecap="round"/>';
      } else if (action && action !== 'wait') {
        mark += `<rect x="5" y="5" width="90" height="90" rx="8" fill="#b9d3ff" fill-opacity=".1" stroke="#aacfff" stroke-width="${aiming ? 4 : 2.2}" ${aiming?'stroke-dasharray="10 4"':''}/>`;
        if (label === 'floor') mark += aiming ? art('coin',.58) : diamond;
      }
      if ((hint && action===hint) || (aiming && aim===i)) {
        mark += '<rect x="7" y="7" width="86" height="86" rx="6" fill="#57ead0" fill-opacity=".3" stroke="#94ffca" stroke-width="5"/>';
      }
      if (label==='display') add(i, ['vase','plant','bust'][(i+s.level)%3],1.04);
      if (i===level.exit) add(i,'exit',i === s.cat ? .9 : 1);
      if (i===level.cup && !s.cup) add(i,'cup',.98);
      if (i===level.gem && !s.gem) add(i,'gem',.84);
      if (i===s.coin) add(i,'coin',.76,previous?.coin==='ready'?previous.cat:undefined);
      cells.push(`<g transform="${at(i)}">${mark}</g>`);
      const desc = [name(i),label,danger?'danger':'',action?.startsWith('toss:')?'toss here':action].filter(Boolean).join(' ');
      hits.push(`<rect class="hit${action?' active':''}" width="100" height="100" fill="transparent" transform="${at(i)}" data-cell="${i}" role="${action?'button':'img'}" aria-label="${desc}"><title>${desc}</title></rect>`);
    }
    s.dogs.forEach((id,k)=>{
      add(id,'dog',.96,previous?.dogs[k]);
      const next = forecast[k];
      if (next===id) {
        arrows.push(`<g transform="${at(id)}"><circle cx="81" cy="21" r="16" fill="#dce5ff"/><path d="M77 14V28M85 14V28" stroke="#1c305a" stroke-width="5"/></g>`);
      } else {
        const angle = {1:0,'-1':180,7:90,'-7':270}[next-id];
        arrows.push(`<g transform="${at(id)}"><g transform="rotate(${angle} 50 50)"><path d="M90 41H102V32L125 50 102 68V59H90Z" stroke="#832f4d" stroke-width="3" fill="#ffc6cc"/></g></g>`);
      }
    });
    add(s.cat, 'cat',1.02,previous?.cat);
    return `<svg viewBox="0 0 732 532" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="floor" role="group" aria-label="Museum floor">
      <defs>${defs}</defs>
      <rect x="1" y="1" width="730" height="530" rx="16" fill="#202c54" stroke="#adbded" stroke-width="2"/>
      <rect x="7" y="7" width="718" height="518" rx="11" fill="#142242" stroke="#6a81bc" stroke-width="2"/>
      ${all.map(i=>tile(i,level.walls.includes(i)?'#243465':floor[i%2])).join('')}
      <path d="${paths}" stroke="#c7ceff" stroke-opacity=".36" stroke-linecap="round" stroke-width="4" stroke-dasharray="1 12" fill="none"/>
      ${cells.join('')}${pieces.join('')}${arrows.join('')}${hits.join('')}
    </svg>`;
  }
  globalThis.Floor = {board, options, name, target};
})();
