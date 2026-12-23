(() => {
  'use strict';
  const root = document.getElementById('game');
  const reader = document.getElementById('reader');
  const {levels, start, actions, step, solve} = Caper;
  const key = 'teacup-caper-1';
  const num = n => String(n).padStart(2,'0');
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)) } catch {}
  let muted = saved?.muted === true;
  const stars = levels.map((_,i) => [1,2,3].includes(saved?.stars?.[i]) ? saved.stars[i] : 0);
  const completed = () => stars.filter(Boolean).length;
  const score = () => stars.reduce((a,b)=>a+b,0);
  let scene = 'title', back = 'title', index = 0, history = [], route = [], state;
  let help = false, aiming = false, hint, aim, note = '', persistent = true;
  const unlocked = i => Number.isInteger(i) && !!levels[i] && (i===0 || !!stars[i-1]);
  if (unlocked(saved?.index)) index = saved.index;
  state = start(index);
  if (Array.isArray(saved?.route)) {
    for (const a of saved.route) {
      if (!actions(state).includes(a)) break;
      const next = step(state,a);
      if (next.status !== 'playing') break;
      history.push(state); route.push(a); state = next;
    }
  }
  Score.setMuted(muted);
  const save = () => {
    const won = state.status==='won';
    const resume = won ? Math.min(index+1,levels.length-1) : index;
    try {
      localStorage.setItem(key, JSON.stringify({stars,index:resume,muted,route:won?[]:route}));
    } catch { persistent = false; }
  };
  const icon = (name, cls='') => `<svg viewBox="0 0 100 100" aria-hidden="true" class="art ${cls}">${Pieces[name]}</svg>`;
  const btn = (id,label,cls='',disabled=false) => `<button data-do="${id}" class="${cls}"${disabled?' disabled':''}>${label}</button>`;
  const rating = points => `<span class="stars" aria-label="${points} of 3 stars"><b>${'★'.repeat(points)}</b>${'☆'.repeat(3-points)}</span>`;
  const sound = () => btn('audio',`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 9H6L12 4V20L6 15H2Z"/><path d="${muted?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14'}" stroke="currentColor" stroke-width="2" fill="none"/></svg><span class="sr">${muted?'Enable sound':'Mute sound'}</span>`,'round');
  function title() {
    const done = completed()===levels.length;
    return `<section class="title">
      <div class="cover"></div>
      <div class="music">${sound()}</div>
      <div class="marquee">
        <h1><img src="assets/title.svg" alt="The Teacup Caper"></h1>
        <p>Steal the cup. Turn back time.</p>
        ${btn('play',done?'Revisit the museum':state.turn || completed()?'Continue heist':'Begin heist','primary begin')}
        <nav>${btn('map','Galleries','link')}<i>·</i>${btn('help','How to play','link')}</nav>
      </div>
    </section>`;
  }
  function map() {
    return `<section class="catalog">
      <div class="row">${btn('back','‹ &nbsp; Back','link')}<span class="accent">★ &nbsp;${score()} / ${levels.length*3}</span>${sound()}</div>
      <h2>The galleries</h2>
      <div class="rooms">${levels.map((r,i)=>btn('room-'+i, `<small>${num(i+1)}</small><b>${unlocked(i)?r.name:'Locked'}</b>${rating(stars[i])}`, 'room', !unlocked(i))).join('')}</div>
      <p>One star for escaping, one for the ruby, one for bringing both treasures out at par.</p>
    </section>`;
  }
  function guide() {
    return `<section class="veil"><article class="guide" role="dialog" aria-modal="true" aria-label="How to play">
      <h2>How to play</h2>
      <p>${icon('cat')}<span>Tap a outlined square or use <b>arrow keys / WASD</b> to move. Tap the cat or press <b>Space</b> to wait.</span></p>
      <p>${icon('dog')}<span>Dogs step when you do. Both red squares are unsafe. The arrow points to the dog's next step.</span></p>
      <p>${icon('cup')}<span>Steal the cup, then escape through the green door. Once you take it, every patrol runs <b>backwards</b>.</span></p>
      <p>${icon('coin')}<span>From gallery 5, toss the watch up to three squares in a straight line. Dogs on the four neighboring tiles freeze. Step on it to get it back.</span></p>
      <p>${icon('gem')}<span>The ruby is optional. For three stars, grab it and escape at par. Undo as often as you like.</span></p>
      <small>Z undo · R restart · H hint · M sound · T aim, arrows select, Enter toss</small>
      ${btn('help','Got it','primary')}
    </article></section>`;
  }
  function result() {
    const lost = state.status==='caught', last=index===levels.length-1;
    const perfect = state.gem && state.turn<=levels[index].par;
    return `<section class="veil result"><article role="dialog" aria-modal="true">
      ${icon(lost?'dog':last?'cat':'cup','portrait')}
      <small>${levels[index].name}</small>
      <h2>${lost?'Caught!':last?'Midnight tea':perfect?'Flawless heist!':'Clean getaway!'}</h2>
      ${lost?'<p>You crossed a guard’s path.<br>Watch the red squares before you move.</p>':
        `${rating(perfect?3:state.gem?2:1)}
        <p>${state.turn} turns · Par ${levels[index].par} · ${state.gem?'Ruby secured':'Ruby left behind'}</p>
        ${last?`<p>The clock strikes twelve, the guards walk backwards, and the tea is still warm.</p><b class="accent">${score()} of ${levels.length*3} stars</b>`:''}`}
      ${lost?btn('undo','Undo move','primary'):btn(last?'collection':'next',last?'View collection':'Next gallery','primary')}
      ${btn('restart',lost?'Restart gallery':'Try again','link')}
    </article></section>`;
  }
  function game(previous) {
    const l = levels[index];
    const tip = note || (aiming?'Choose a watch target. Dogs touching its sides will freeze.':state.cup?
      'Patrols reversed. Reach the green door.':l.tip);
    return `<section class="stage ${state.cup?'rewind':''}" data-room="${index}" data-turn="${state.turn}" data-status="${state.status}">
      <header><div>${btn('map','☰ <span>Galleries</span>','link')}</div>
        <div class="name"><small>Gallery ${num(index+1)} / ${num(levels.length)}</small><h2>${l.name}</h2></div>
        <div>${btn('help','?','round')}${sound()}</div></header>
      <div class="playfield">
        <div class="board">${Floor.board(state, {aiming,hint,aim,previous})}</div>
        <aside>
          <div class="meter"><div><small>Turns</small><strong>${num(state.turn)}</strong></div><div><small>Par</small><strong>${num(l.par)}</strong></div><div><small>Best</small>${rating(stars[index])}</div></div>
          <div class="mission"><span class="${state.cup?'have':''}">${icon('cup')}${state.cup?'Stolen':'Steal'}</span>
            <span class="${state.gem?'have':''}">${icon('gem')}${state.gem?'Taken':'Bonus'}</span>
            <span class="${state.cup?'go':''}">${icon('exit')}Escape</span></div>
          <div class="tips"><p class="tip">${tip}</p>
            <p class="key"><b>◆</b> Move &nbsp; <em>✕</em> Danger &nbsp; ${state.cup?'↶ Reversed':'→ Patrol'}</p></div>
          <div class="tools">
            ${btn('wait','Wait','primary')}
            ${l.coin?btn('watch',aiming?'Cancel':state.coin==='ready'?'Toss watch':'Placed','watch',state.coin!=='ready'):''}
            ${btn('undo','Undo','',!history.length)}
            ${btn('hint','Hint')}
            ${btn('restart','Restart')}
          </div>
          <div class="fine">${persistent?'Tap outlined tiles or use arrow keys.':'Progress saves only in this tab.'}</div>
        </aside>
      </div>
    </section>${state.status==='playing'?'':result()}`;
  }
  function draw(previous) {
    const oldFocus = document.activeElement?.dataset?.do;
    const content = scene==='title'?title():scene==='map'?map():game(previous);
    const dialog = help || (scene==='game' && state.status!=='playing');
    root.innerHTML = (help?`<div inert>${content}</div>${guide()}`:content);
    if (dialog && !help) root.querySelector('.stage').inert=true;
    const focus = dialog?root.querySelector('.veil .primary'):oldFocus && root.querySelector(`[data-do="${oldFocus}"]`);
    if (focus && !focus.disabled) focus.focus({preventScroll:true});
    if (previous && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const el of root.querySelectorAll('[data-slide]')) {
        const [x,y] = el.dataset.slide.split(',');
        el.animate?.([{transform:`translate(${x}px,${y}px)`},{transform:'translate(0,0)'}],
          {duration:155,easing:'cubic-bezier(.2,.8,.4,1)'});
      }
    }
    reader.textContent = scene==='game'?`${levels[index].name}, ${Floor.name(state.cat)}, turn ${state.turn}. ${note || state.status}`:'';
    Score.carrying(scene==='game' && state.cup);
  }
  function clear() { aiming=false; hint=aim=undefined; note=''; }
  function enter(i) {
    if (!unlocked(i)) return;
    index=i; state=start(i); history=[]; route=[]; scene='game'; clear(); save();
    Score.play('start'); draw();
  }
  function act(action) {
    const before = state;
    const next = step(state,action);
    if (next===state) { note='Choose a neighboring outlined square, or wait.'; draw(); return }
    clear(); history.push(state); route.push(action); state=next;
    let cue = action==='wait'?'wait':'step';
    if (action.startsWith('toss:')) { cue='toss'; note='Step on the watch to retrieve it.'; }
    if (state.coin==='ready' && before.coin!=='ready') { cue='coin'; note='Watch recovered.'; }
    if (state.gem && !before.gem) { cue='gem'; note='Ruby secured. '+(state.cup?'Head for the door.':'Find the cup.'); }
    if (state.cup && !before.cup) { cue='cup'; note='Time turned back! Dogs now retrace their steps.'; }
    if (state.cat===levels[index].exit && !state.cup) note='You still need the cup.';
    if (state.status==='caught') cue='caught';
    if (state.status==='won') {
      stars[index]=Math.max(stars[index], state.gem?(state.turn<=levels[index].par?3:2):1);
      cue=index===levels.length-1?'finale':'win';
    }
    Score.play(cue); save(); draw(before);
  }
  function command(id) {
    if (id==='audio') {
      muted=!muted; Score.setMuted(muted); save(); draw(); return;
    }
    if (id==='help') { help=!help; draw(); return; }
    if (help) return;
    if (id.startsWith('room-')) {
      const n=Number(id.slice(5));
      if (n===index && state.status==='playing') { scene='game'; draw(); return; }
      return enter(n);
    }
    if (id==='play') {
      if (completed()===levels.length && !state.turn) { back='title'; scene='map'; }
      else { scene='game'; Score.play('start'); }
    } else if (id==='map' || id==='collection') {
      back=id==='collection'?'title':scene; scene='map'; clear();
      if (id==='collection') { state=start(index); history=[]; route=[]; }
    } else if (id==='back') { scene=back; }
    else if (id==='home') { scene='title'; }
    else if (id==='next') return enter(index+1);
    else if (id==='restart') return enter(index);
    else if (id==='undo' && history.length) {
      const previous=state; state=history.pop(); route.pop(); clear(); save(); Score.play('undo'); draw(previous); return;
    } else if (id==='wait') return act('wait');
    else if (id==='watch' && state.coin==='ready') {
      const was=aiming; clear();
      const targets=[...Floor.options(state,true).keys()];
      if (!was && targets.length) { aiming=true; aim=targets[0]; }
      else if (!was) note='No clear landing. Move first.';
    } else if (id==='hint') {
      clear();
      const best=solve(state,true) || solve(state);
      if (best?.length) {
        hint=best[0];
        if (hint.startsWith('toss:')) {
          aiming=true; aim=Floor.target(state,hint); note='Toss the watch onto the mint square.';
        } else note=hint==='wait'?'Wait here for one turn.':`Move ${hint} onto the mint square.`;
      } else note='No escape from here. Undo a turn or restart.';
      Score.play('hint');
    }
    draw();
  }
  root.addEventListener('click', e=>{
    const el=e.target.closest('[data-do],[data-cell]');
    if (!el) return;
    Score.unlock();
    if (el.dataset.do) return command(el.dataset.do);
    if (help || state.status!=='playing') return;
    const id=Number(el.dataset.cell), a=Floor.options(state,aiming).get(id);
    if (a) act(a);
    else { note=aiming?'Tap a dashed target, or cancel.':'Tap an adjacent outlined square to move.'; draw(); }
  });
  const keys={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',s:'down',a:'left',d:'right'};
  document.addEventListener('keydown',e=>{
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const k=e.key.toLowerCase();
    if (k==='tab') return;
    Score.unlock();
    if (k==='m') return command('audio');
    if (help) { if (k==='escape' || k==='?') command('help'); return; }
    if (k==='enter' && e.target.tagName==='BUTTON' && !aiming) return;
    if (scene==='title') { if (k==='enter') command('play'); return; }
    if (scene==='map') { if (k==='escape') command('back'); return; }
    if (e.repeat) { e.preventDefault(); return; }
    if (state.status!=='playing') {
      if (k==='z' && state.status==='caught') command('undo');
      if (k==='r') command('restart');
      return;
    }
    if (k==='escape') return command(aiming?'watch':'map');
    if (k in keys || k===' ' || k==='enter') e.preventDefault();
    if (aiming && k in keys) {
      const direction = {up:-7,down:7,left:-1,right:1}[keys[k]];
      const choices=[...Floor.options(state,true).keys()].filter(i=>[1,2,3].includes((i-state.cat)/direction));
      if (choices.length) { aim=choices[(choices.indexOf(aim)+1)%choices.length]; note='Enter to toss. Repeat a direction to aim farther.'; draw(); }
      return;
    }
    if (aiming && k==='enter') return act('toss:'+aim);
    if (k in keys) return act(keys[k]);
    const id=({' ':'wait',z:'undo',t:'watch',r:'restart',h:'hint','?':'help'})[k];
    if (id) command(id);
  });
  draw();
})();
