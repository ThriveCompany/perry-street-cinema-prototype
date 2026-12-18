(() => {
  'use strict';
  const root = document.getElementById('root');
  const toolbar = document.getElementById('lab-toolbar');
  const ambient = document.getElementById('lab-ambient');
  const explanation = document.getElementById('lab-explanation');
  const modes = {
    baseline: 'The approved cinema experience is the comparison baseline.',
    focus: 'Hover over The Amateur or Fantastic Four for three seconds, or tap the red play icon.'
  };
  const films = {
    'amateur-poster': {
      video:'bjkxuW3a0gU',alternate:'https://apps.showtimes.com/widget/showtimes/embed/27755/',still:'amateur-still.jpg',
      light:'#355872',dark:'#151e31',edge:'#83b4d2',halo:'#478fcc70'
    },
    'fantasticfour-poster': {
      video:'f_aIzGIbSXM',alternate:'https://apps.showtimes.com/widget/showtimes/embed/28061/',still:'fantasticfour-still.jpg',
      light:'#377c82',dark:'#302530',edge:'#b8d8ca',halo:'#58b6b070'
    }
  };
  const assetBase='/perry-street-cinema-prototype/assets/movies/';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const playIcon='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.7a.8.8 0 0 0-1.2.7v13.2a.8.8 0 0 0 1.2.7l11.2-6.6a.8.8 0 0 0 0-1.4Z"/></svg>';
  const stopIcon='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4h12v12H4z"/></svg>';
  let mode=new URLSearchParams(location.search).get('mode');
  if(!Object.hasOwn(modes,mode)) mode='focus'; // old review links select the latest video experiment
  let active=null,pending=null,dwell=null,loader=null,serial=0,player=null,capTimer=null,loadTimer=null,mountTimer=null,observer=null;
  const infoFor=card=>{
    const img=card?.querySelector('.movie-poster-link .poster-button > img');
    return films[img?.getAttribute('src')?.split('/').pop()?.replace(/\.jpg(?:\?.*)?$/,'')];
  };
  const cancelDwell=()=>{clearTimeout(dwell);dwell=null;pending=null;};
  const changeButton=(card,on)=>{
    const button=card.querySelector('.focus-trigger');
    if(!button)return;
    const title=card.querySelector('h3')?.textContent;
    button.innerHTML=on?stopIcon:playIcon;
    button.setAttribute('aria-label',(on?'Stop scene from ':'Play scene from ')+title);
    button.setAttribute('aria-pressed',String(on));
    button.title=on?'Close scene':'Play scene';
  };
  function close(){
    cancelDwell();++serial;
    clearTimeout(capTimer);clearTimeout(loadTimer);clearTimeout(mountTimer);
    observer?.disconnect();observer=null;
    if(player){try{player.destroy();}catch{}player=null;}
    if(active){
      active.stage.remove();
      active.card.classList.remove('focus-active','focus-compact');
      active.card.closest('.movie-grid')?.classList.remove('focus-engaged');
      changeButton(active.card,false);
      active=null;
    }
    document.body.classList.remove('cinematic-focus');
  }
  function loadPlayer(){
    if(window.YT?.Player)return Promise.resolve(window.YT);
    if(loader)return loader;
    loader=new Promise((resolve,reject)=>{
      const prior=window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady=()=>{if(typeof prior==='function')prior();resolve(window.YT);};
      const script=document.createElement('script');
      script.src='https://www.youtube.com/iframe_api';
      script.onerror=()=>reject(new Error('Player unavailable'));
      document.head.append(script);
      setTimeout(()=>reject(new Error('Player API timeout')),10000);
    });
    return loader;
  }
  function setStatus(text){if(active)active.status.textContent=text;}
  function mountAlternate(ticket,data,manual){
    if(ticket!==serial||!active||!active.card.isConnected||active.alternate)return;
    active.alternate=true;clearTimeout(loadTimer);clearTimeout(capTimer);
    if(player){try{player.destroy();}catch{}player=null;}
    active.media.replaceChildren();
    const frame=document.createElement('iframe');
    frame.title='Film scene from '+active.card.querySelector('h3').textContent+' (Showtimes player)';
    frame.src=data.alternate;
    frame.allow=manual?'autoplay; fullscreen; picture-in-picture':"autoplay 'none'; fullscreen; picture-in-picture";
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    setStatus('Loading scene');
    const credit=document.createElement('a');
    credit.href='https://www.showtimes.com/movie-trailers/';
    credit.target='_blank';credit.rel='noopener noreferrer';credit.textContent='Showtimes.com';
    active.stage.querySelector('.focus-stage-footer').prepend(credit);
    frame.addEventListener('load',()=>{if(ticket===serial&&frame.isConnected){frame.classList.add('focus-player-ready');clearTimeout(loadTimer);setStatus('');}},{once:true});
    active.media.append(frame);
    loadTimer=setTimeout(()=>{if(ticket===serial&&frame.isConnected){frame.classList.add('focus-player-ready');setStatus('Tap play if needed');}},8000);
  }
  function mountVideo(ticket,data,manual){
    if(ticket!==serial||!active||!active.card.isConnected)return;
    if(manual){mountAlternate(ticket,data,true);return;}
    const iframe=document.createElement('iframe');
    iframe.title='Official scene from '+active.card.querySelector('h3').textContent;
    iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.referrerPolicy='strict-origin-when-cross-origin';
    iframe.allowFullscreen=true;
    // Hover must never start unmuted audio: the API mutes before requesting playback.
    iframe.src='https://www.youtube-nocookie.com/embed/'+data.video+'?autoplay=0&mute=1&playsinline=1&enablejsapi=1&rel=0&origin='+encodeURIComponent(location.origin);
    iframe.addEventListener('load',()=>{if(ticket===serial)iframe.classList.add('focus-player-ready');},{once:true});
    active.media.append(iframe);
    loadTimer=setTimeout(()=>{if(ticket===serial&&active&&!active.started)mountAlternate(ticket,data,false);},6000);
    loadPlayer().then(YT=>{
      if(ticket!==serial||!iframe.isConnected||!active||active.alternate)return;
      player=new YT.Player(iframe,{events:{
        onReady:e=>{
          if(ticket!==serial||!active||active.alternate)return;
          iframe.classList.add('focus-player-ready');
          e.target.mute();
          e.target.playVideo();
        },
        onAutoplayBlocked:()=>{if(ticket===serial&&!active?.alternate)mountAlternate(ticket,data,false);},
        onStateChange:e=>{
          if(ticket!==serial||!active||active.alternate)return;
          if(e.data===YT.PlayerState.PLAYING){
            iframe.classList.add('focus-player-ready');
            if(!active.started){
              active.started=true;clearTimeout(loadTimer);setStatus('');
              if(!manual)capTimer=setTimeout(()=>{if(ticket===serial){player?.pauseVideo();setStatus('Play to continue');}},12000);
            }
          }
        },
        onError:()=>{if(ticket===serial&&!active?.alternate)mountAlternate(ticket,data,false);}
      }});
    }).catch(()=>{if(ticket===serial&&active&&!active.started&&!active.alternate)mountAlternate(ticket,data,false);});
  }
  function begin(card,manual){
    const data=infoFor(card);
    if(mode!=='focus'||!data||!card.isConnected)return;
    if(active?.card===card){if(manual)close();return;}
    close();
    const poster=card.querySelector('.movie-poster-link');
    const title=card.querySelector('.movie-card-copy h3');
    const box=card.getBoundingClientRect();
    // On a compact desktop there may be too little space above the booking row for
    // YouTube's minimum visible height; let the card extend in-flow in that case.
    if(innerWidth>=1101&&title&&title.getBoundingClientRect().top-box.top<286)card.classList.add('focus-compact');
    const stage=document.createElement('section');
    stage.className='focus-stage';
    stage.setAttribute('aria-label','Film scene');
    const media=document.createElement('div');media.className='focus-media';media.style.backgroundImage='url('+assetBase+data.still+')';
    const footer=document.createElement('div');footer.className='focus-stage-footer';
    const status=document.createElement('span');status.textContent='Loading scene';status.setAttribute('aria-live','polite');
    const source=document.createElement('a');source.textContent='Official clip ↗';source.href='https://www.youtube.com/watch?v='+data.video;source.target='_blank';source.rel='noopener noreferrer';
    footer.append(status,source);stage.append(media,footer);
    // A real child of the movie card, after its artwork, before the existing information.
    poster.after(stage);
    active={card,stage,media,status,manual,started:false};
    const ticket=serial;
    ambient.style.setProperty('--focus-light',data.light);
    ambient.style.setProperty('--focus-dark',data.dark);
    ambient.style.setProperty('--focus-x',Math.round((box.left+box.width/2)/innerWidth*100)+'%');
    card.style.setProperty('--focus-edge',data.edge);
    card.style.setProperty('--focus-halo',data.halo);
    card.classList.add('focus-active');
    card.closest('.movie-grid')?.classList.add('focus-engaged');
    changeButton(card,true);
    document.body.classList.add('cinematic-focus');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(ticket===serial)stage.classList.add('focus-entered');}));
    // Tap starts the player inside the same user action. Hover waits until the card
    // transition is underway, and only runs while its entire media region is visible.
    if(manual){
      mountVideo(ticket,data,true);
      if(innerWidth<=1100)requestAnimationFrame(()=>{if(ticket===serial&&media.getBoundingClientRect().bottom>innerHeight-20)media.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});});
    }else mountTimer=setTimeout(()=>mountVideo(ticket,data,false),220);
    observer=new IntersectionObserver(entries=>{
      if(ticket!==serial)return;
      if(entries.some(el=>!el.isIntersecting))close();
    },{threshold:0});
    observer.observe(card);
  }
  function eligible(card){
    if(!card||!infoFor(card))return false;
    // Keep the video in sight at activation. Deliberate mouse interaction is
    // available on any pointer-equipped screen, but compact cards use explicit play.
    const box=card.getBoundingClientRect();
    const top=getComputedStyle(toolbar).position==='sticky'?toolbar.getBoundingClientRect().bottom:0;
    const title=card.querySelector('.movie-card-copy h3')?.getBoundingClientRect();
    const mediaTop=box.top+54, mediaBottom=mediaTop+200;
    const visible=Math.min(mediaBottom,innerHeight-12)-Math.max(mediaTop,top);
    return innerWidth>=1101&&title&&title.top-box.top>=286&&visible>=155;
  }
  function startDwell(card,e){
    cancelDwell();
    if(mode!=='focus'||!fine.matches||reduced.matches||e.pointerType!=='mouse'||active?.manual||!eligible(card))return;
    pending={card,x:e.clientX,y:e.clientY};
    dwell=setTimeout(()=>{const p=pending;pending=null;dwell=null;if(p&&p.card===card&&eligible(card)&&!document.hidden)begin(card,false);},3000);
  }
  function sync(){
    if(active&&!active.card.isConnected)close();
    root.querySelectorAll('.movie-card').forEach(card=>{
      if(mode!=='focus'||!infoFor(card)){
        card.querySelector('.focus-trigger')?.remove();delete card.dataset.focusReady;return;
      }
      if(!card.querySelector('.focus-trigger')){
        card.dataset.focusReady='true';
        const b=document.createElement('button');
        b.type='button';b.className='focus-trigger';
        card.append(b);changeButton(card,false);
      }
    });
  }
  function setMode(next){
    close();mode=next;root.classList.toggle('focus-enabled',mode==='focus');
    toolbar.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    explanation.textContent=modes[mode];
    const u=new URL(location.href);u.searchParams.set('mode',mode);history.replaceState(null,'',u);
    sync();
  }
  toolbar.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b)setMode(b.dataset.mode);});
  document.getElementById('lab-jump').addEventListener('click',()=>{
    const target=[...root.querySelectorAll('.movie-card')].find(c=>c.querySelector('h3')?.textContent==='The Amateur')||document.getElementById('movies');
    if(!target){location.hash='';return;}
    if(active)close();
    const top=target.getBoundingClientRect().top+scrollY-(getComputedStyle(toolbar).position==='sticky'?toolbar.offsetHeight:0)-32;
    scrollTo({top,behavior:'instant'});
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('.focus-trigger');if(!b)return;
    e.preventDefault();begin(b.closest('.movie-card'),true);
  });
  root.addEventListener('pointerover',e=>{
    const card=e.target.closest('.movie-card');
    if(!card||card.contains(e.relatedTarget)||e.target.closest('.focus-trigger,.movie-card-actions'))return;
    if(active?.card!==card)startDwell(card,e);
  });
  document.addEventListener('pointermove',e=>{
    const card=e.target.closest?.('.movie-card');
    if(active&&!active.manual&&card!==active.card){close();}
    if(pending){
      if(card!==pending.card||e.target.closest('.movie-card-actions,.focus-trigger'))cancelDwell();
      else if(Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>12)startDwell(card,e);
    }else if(!active&&card&&!e.target.closest('.movie-card-actions,.focus-trigger'))startDwell(card,e);
  },{capture:true,passive:true});
  root.addEventListener('pointerout',e=>{
    const card=e.target.closest('.movie-card');
    if(!card||card.contains(e.relatedTarget))return;
    // Entering an embedded iframe can report a null relatedTarget. The document
    // pointermove fallback handles the first real movement outside the card.
    if(e.relatedTarget){if(pending?.card===card)cancelDwell();if(active?.card===card&&!active.manual)close();}
  });
  window.addEventListener('scroll',()=>{cancelDwell();if(active&&!active.manual)close();},{passive:true,capture:true});
  window.addEventListener('resize',()=>{cancelDwell();if(active&&!active.manual)close();});
  window.addEventListener('hashchange',close);
  window.addEventListener('blur',()=>{cancelDwell();if(active&&!active.manual&&!active.stage.contains(document.activeElement))close();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  reduced.addEventListener('change',()=>{cancelDwell();if(active&&!active.manual)close();});
  new MutationObserver(sync).observe(root,{childList:true,subtree:true});
  setMode(mode);
})();
