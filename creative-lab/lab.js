(() => {
  'use strict';
  const root = document.getElementById('root');
  const toolbar = document.getElementById('lab-toolbar');
  const explanation = document.getElementById('lab-explanation');
  const modes = {
    baseline: 'The current cinema experience is the comparison baseline.',
    living: 'Pause over supported artwork for three seconds, or tap Preview. The film still appears inside the existing card.',
    scene: 'Pause over The Amateur or Fantastic Four for three seconds, or tap Preview. Try the official studio scene with the booking controls undisturbed.'
  };
  const artwork = {
    'amateur-poster': ['amateur-still', '#ac897055', 'bjkxuW3a0gU', '20th Century Studios · Go Towards The Stairwell'],
    'fantasticfour-poster': ['fantasticfour-still', '#7ebdbb55', 'f_aIzGIbSXM', 'Marvel Entertainment · Sunday Dinner'],
    'dune-2026-poster': ['dune-2026-still', '#c1844b55'],
    'doomsday-2026-poster': ['doomsday-2026-still', '#7294b955'],
    'doomsday-poster-v2': ['doomsday-2026-still', '#7294b955'],
    'doomsday-poster': ['doomsday-2026-still', '#7294b955'],
    'moana2-poster': ['moana2-still', '#36a6bc55'],
    'insideout2-poster': ['insideout2-still', '#9e6aac55'],
    'lilo-poster': ['lilo-still', '#56a4bb55']
  };
  const mediaBase = '/perry-street-cinema-prototype/assets/movies/';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)');
  let mode = new URLSearchParams(location.search).get('mode');
  if (!Object.hasOwn(modes, mode)) mode = 'baseline';
  let dwell = null, pendingClose = null, active = null, pointerCard = null;
  let startPoint = null, player = null, playerTimer = null, bufferTimer = null, loader = null, serial = 0;
  const panel = document.createElement('section');
  panel.className = 'lab-scene-panel';
  panel.hidden = true;
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-label','Official film scene preview');
  panel.innerHTML = '<div class="lab-scene-head"><div><strong></strong><small></small></div><button type="button" class="lab-scene-close" aria-label="Close scene preview">×</button></div><div class="lab-scene-media"></div><div class="lab-scene-footer"><span></span><a target="_blank" rel="noopener noreferrer">Watch official clip ↗</a></div>';
  const backdrop = document.createElement('div');
  backdrop.className = 'lab-scene-backdrop'; backdrop.hidden = true;
  document.body.append(backdrop, panel);
  const stage = panel.querySelector('.lab-scene-media');
  const closeButton = panel.querySelector('button');
  const dataFor = card => {
    const img = card.querySelector('.movie-poster-link .poster-button > img');
    const key = img?.getAttribute('src')?.split('/').pop()?.replace(/\.jpg(?:\?.*)?$/, '');
    const data = artwork[key];
    return data && (mode === 'living' || (mode === 'scene' && data[2])) ? data : null;
  };
  const cancelDwell = () => {clearTimeout(dwell); dwell = null; pointerCard = null; startPoint = null;};
  function close(restoreFocus = false) {
    clearTimeout(pendingClose); clearTimeout(playerTimer); clearTimeout(bufferTimer); ++serial;
    if (player) {try {player.destroy();} catch {} player = null;}
    stage.replaceChildren();
    panel.hidden = backdrop.hidden = true;
    root.inert = toolbar.inert = false;
    panel.classList.remove('lab-manual');
    if (active) {
      const a = active;
      a.card.classList.remove('lab-living-active');
      a.card.querySelector('.lab-artwork')?.remove();
      a.card.querySelector('.lab-preview-trigger')?.setAttribute('aria-pressed','false');
      active = null;
      if (restoreFocus && a.manual && a.trigger?.isConnected) a.trigger.focus({preventScroll:true});
    }
  }
  function loadPlayer() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (loader) return loader;
    loader = new Promise((resolve,reject) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {previous?.(); resolve(window.YT);};
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = reject;
      document.head.append(script);
      setTimeout(() => reject(new Error('YouTube player API unavailable')),10000);
    });
    return loader;
  }
  function scenePosition(card) {
    const r = card.querySelector('.movie-poster-link').getBoundingClientRect();
    const bar = getComputedStyle(toolbar).position === 'sticky' ? toolbar.getBoundingClientRect().bottom : 0;
    const top = Math.max(r.top,bar+12,12);
    let bottom = Math.min(r.bottom,innerHeight-12);
    if (innerWidth < 1101) return null; // use the explicit preview on compact layouts
    const row = [...root.querySelectorAll('.movie-card')].filter(c => Math.abs(c.getBoundingClientRect().top-card.getBoundingClientRect().top)<12);
    for (const c of row) {
      const actions = c.querySelector('.movie-card-actions');
      if (actions) bottom = Math.min(bottom,actions.getBoundingClientRect().top-8);
    }
    const width = Math.min(480,Math.floor((bottom-top-112)*16/9));
    if (width < 356) return null; // at least 200px of visible player height
    const left = Math.max(12,Math.min(innerWidth-width-12,r.left));
    return {top,left,width};
  }
  function show(card, manual, trigger = null) {
    const data = dataFor(card);
    if (!card.isConnected || !data || mode === 'baseline') return;
    if (active?.card === card && manual) {close(true); return;}
    const position = mode === 'scene' && !manual ? scenePosition(card) : null;
    if (mode === 'scene' && !manual && !position) return;
    close();
    active = {card, manual, trigger};
    card.querySelector('.lab-preview-trigger')?.setAttribute('aria-pressed','true');
    if (mode === 'living') {
      const img = document.createElement('img');
      img.className = 'lab-artwork'; img.alt = ''; img.decoding = 'async';
      img.addEventListener('load', () => {
        if (active?.card === card && img.isConnected) {
          requestAnimationFrame(() => img.classList.add('is-visible'));
          card.classList.add('lab-living-active');
        }
      }, {once:true});
      img.addEventListener('error', () => {if (active?.card === card) close();}, {once:true});
      card.style.setProperty('--lab-glow', data[1]);
      card.querySelector('.movie-poster-link .poster-button').append(img);
      img.src = mediaBase+data[0]+'.jpg';
      return;
    }
    const ticket = serial;
    panel.querySelector('strong').textContent = card.querySelector('h3').textContent;
    panel.querySelector('small').textContent = data[3];
    panel.querySelector('.lab-scene-footer span').textContent = manual ? 'Press play to watch the scene.' : 'Muted preview · pauses after 12 seconds';
    panel.querySelector('a').href = 'https://www.youtube.com/watch?v='+data[2];
    panel.classList.toggle('lab-manual',manual);
    panel.setAttribute('aria-modal',String(manual));
    if (manual) {panel.style.top='';panel.style.left='';panel.style.width=''; backdrop.hidden=false;root.inert=toolbar.inert=true;}
    else {panel.style.top=position.top+'px';panel.style.left=position.left+'px';panel.style.width=position.width+'px';}
    panel.hidden = false;
    const iframe = document.createElement('iframe');
    iframe.title = 'Official scene from '+card.querySelector('h3').textContent;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    iframe.src = 'https://www.youtube-nocookie.com/embed/'+data[2]+'?enablejsapi=1&playsinline=1&rel=0&origin='+encodeURIComponent(location.origin);
    stage.append(iframe);
    if (manual) closeButton.focus({preventScroll:true});
    else {
      bufferTimer=setTimeout(() => {if(ticket===serial && active && !active.previewStarted) panel.querySelector('.lab-scene-footer span').textContent='Playback is still loading · use the official clip link';},8000);
      loadPlayer().then(YT => {
      if (ticket !== serial || !iframe.isConnected || !active) return;
      player = new YT.Player(iframe, {events:{
        onReady: e => {
          if (ticket!==serial || !active || document.hidden) return;
          e.target.mute();
          e.target.playVideo();
        },
        onStateChange: e => {
          if (ticket!==serial || !active) return;
          if (e.data === YT.PlayerState.PLAYING && !active.previewStarted) {
            active.previewStarted=true;clearTimeout(bufferTimer);
            playerTimer=setTimeout(() => {if (ticket===serial) {player?.pauseVideo();panel.querySelector('.lab-scene-footer span').textContent='Preview paused · play to continue';}},12000);
          }
        },
        onError: () => {if(ticket===serial) panel.querySelector('.lab-scene-footer span').textContent='This player is unavailable. Open the official clip.';}
      }});
    }).catch(() => {
      if(ticket===serial) panel.querySelector('.lab-scene-footer span').textContent='Press play to watch the scene.';
    });
    }
  }
  function start(card,e) {
    cancelDwell();
    if (!finePointer.matches || motion.matches || e.pointerType !== 'mouse' || !dataFor(card) || active?.manual) return;
    pointerCard=card;startPoint=[e.clientX,e.clientY];
    dwell=setTimeout(() => {
      dwell=null;
      if (pointerCard===card && card.isConnected && !document.hidden) show(card,false);
    },3000);
  }
  function scheduleClose() {
    clearTimeout(pendingClose);
    pendingClose=setTimeout(() => {if(active && !active.manual && !panel.matches(':hover') && !active.card.querySelector('.movie-poster-link')?.matches(':hover')) close();},180);
  }
  function sync() {
    if(active && !active.card.isConnected) close();
    root.querySelectorAll('.movie-card').forEach(card => {
      const data=dataFor(card), link=card.querySelector('.movie-poster-link');
      if (!data || !link) {
        card.querySelector('.lab-preview-trigger')?.remove();
        delete card.dataset.labReady;
        return;
      }
      if (!card.querySelector('.lab-preview-trigger')) {
        card.dataset.labReady='true';
        const button=document.createElement('button');
        button.type='button';button.className='lab-preview-trigger';
        button.textContent=mode==='scene'?'▶ Preview':'◉ Preview';
        button.setAttribute('aria-label','Preview '+card.querySelector('h3').textContent);
        button.setAttribute('aria-pressed','false');
        card.append(button);
      }
    });
  }
  function setMode(next) {
    cancelDwell();close();mode=next;
    root.querySelectorAll('.lab-preview-trigger').forEach(el=>el.remove());
    root.querySelectorAll('[data-lab-ready]').forEach(el=>delete el.dataset.labReady);
    root.classList.toggle('lab-interactive',mode!=='baseline');
    toolbar.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    explanation.textContent=modes[mode];
    const u=new URL(location.href);u.searchParams.set('mode',mode);history.replaceState(null,'',u);
    sync();
  }
  toolbar.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b)setMode(b.dataset.mode);});
  document.getElementById('lab-jump').addEventListener('click',()=>{
    const card=[...root.querySelectorAll('.movie-card')].find(c=>c.querySelector('h3')?.textContent==='The Amateur');
    const target=card || document.getElementById('movies');
    if(target) {const y=target.getBoundingClientRect().top+scrollY-(getComputedStyle(toolbar).position==='sticky'?toolbar.offsetHeight:0)-24;scrollTo({top:y,behavior:'instant'});}
    else location.hash='';
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('.lab-preview-trigger');if(!b)return;
    cancelDwell();show(b.closest('.movie-card'),true,b);
  });
  root.addEventListener('pointerover',e=>{
    const link=e.target.closest('.movie-poster-link');
    if(!link||link.contains(e.relatedTarget)) return;
    clearTimeout(pendingClose);start(link.closest('.movie-card'),e);
  });
  root.addEventListener('pointermove',e=>{
    if(dwell && startPoint && Math.hypot(e.clientX-startPoint[0],e.clientY-startPoint[1])>12) start(pointerCard,e);
  });
  root.addEventListener('pointerout',e=>{
    const link=e.target.closest('.movie-poster-link');
    if(!link||link.contains(e.relatedTarget))return;
    cancelDwell();if(active && !active.manual) scheduleClose();
  });
  document.addEventListener('pointermove', e => {
    if (!active || active.manual || mode !== 'scene') return;
    const link=active.card.querySelector('.movie-poster-link');
    if (!link?.contains(e.target) && !panel.contains(e.target)) {cancelDwell();close();}
  },{capture:true,passive:true});
  panel.addEventListener('pointerenter',()=>clearTimeout(pendingClose));
  panel.addEventListener('pointerleave',scheduleClose);
  closeButton.addEventListener('click',()=>{cancelDwell();close(true);});
  backdrop.addEventListener('click',()=>close(true));
  window.addEventListener('scroll',()=>{cancelDwell();if(active&&!active.manual)close();},{passive:true,capture:true});
  window.addEventListener('resize',()=>{cancelDwell();if(active&&!active.manual)close();});
  window.addEventListener('hashchange',()=>{cancelDwell();close();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelDwell();close();}});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){cancelDwell();close(true);}
    if(e.key==='Tab' && active?.manual && mode==='scene'){
      const targets=[...panel.querySelectorAll('button,iframe,a')];
      if(e.shiftKey && document.activeElement===targets[0]){e.preventDefault();targets.at(-1).focus();}
      else if(!e.shiftKey && document.activeElement===targets.at(-1)){e.preventDefault();targets[0].focus();}
    }
  });
  motion.addEventListener('change',()=>{cancelDwell();if(active&&!active.manual)close();});
  new MutationObserver(sync).observe(root,{childList:true,subtree:true});
  setMode(mode);
})();
