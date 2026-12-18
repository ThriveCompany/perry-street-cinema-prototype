(() => {
  'use strict';
  const root = document.getElementById('root');
  if(!root)return;
  const ambient=document.createElement('div');
  ambient.id='film-focus-ambient';
  ambient.setAttribute('aria-hidden','true');
  root.before(ambient);
  const dwellMs=700;
  // Every film has distinct locally stored promotional artwork and a short story premise.
  const films = {
    amateur: ['amateur-focus.webp','#3b627c','#151f31','#8ab7d0','68% 50%'],
    fantasticfour: ['fantasticfour-still.jpg','#347684','#152633','#9fd2d8','50% 50%'],
    moana2: ['moana2-still.jpg','#377c87','#30202d','#a5d7cf','50% 50%'],
    lilo: ['lilo-still.jpg','#315f8c','#252032','#91c4ed','35% 50%'],
    insideout2: ['insideout2-still.jpg','#764599','#28203f','#d6a1e8','58% 50%'],
    dune: ['dune-2026-still.jpg','#aa713a','#39251a','#e9bb80','50% 45%'],
    doomsday: ['doomsday-2026-still.jpg','#756121','#292616','#d7c28a','50% 50%'],
    hexed: ['hexed-focus.webp','#59518d','#27213b','#c0abe9','52% 50%'],
    focker: ['focker-focus.webp','#887259','#302523','#e0c8a7','63% 50%'],
    hungergames: ['hungergames-focus.webp','#76613b','#29271f','#d9c599','50% 50%'],
    violentnight: ['violentnight-focus.webp','#973e42','#351e24','#e3a0a0','65% 50%'],
    littlemonsters: ['littlemonsters-focus.webp','#587d36','#263124','#bad597','38% 50%'],
    spiderman: ['spiderman-focus.webp','#99454c','#2d253e','#e3a1b2','49% 50%']
  };
  const premises = {
  "amateur": "A CIA codebreaker hunts his wife’s killers using ingenuity instead of combat training.",
  "fantasticfour": "Four heroes must keep their family together as a cosmic threat approaches Earth.",
  "moana2": "An ancestral call sends Moana and Maui beyond familiar waters on a dangerous voyage.",
  "lilo": "A lonely Hawaiian girl befriends an escaped alien who turns her world upside down.",
  "insideout2": "Riley becomes a teenager, and Anxiety upends the world inside her mind.",
  "dune": "Paul Atreides must face the consequences of the empire he fought to build.",
  "doomsday": "Heroes from different realities unite as a new threat endangers the multiverse.",
  "hexed": "A teenager’s hidden magic sends her and her mother into a secret witch realm.",
  "focker": "A former FBI negotiator becomes Greg Focker’s prospective daughter-in-law, and family tensions rise.",
  "hungergames": "Young Haymitch enters the arena in a Hunger Games with twice the usual tributes.",
  "violentnight": "Santa and Mrs Claus fight back when criminals seize a Christmas shopping mall.",
  "littlemonsters": "Finnick loses his invisibility, putting his secret world at risk of discovery.",
  "spiderman": "Forgotten by everyone he loves, Peter Parker faces a threat he cannot yet understand."
};
  const fallback = [null,'#42576d','#191f2b','#a5bcd2'];
  const assetBase = '/perry-street-cinema-prototype/assets/movies/';
  const focusIcon = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4"/><circle cx="10" cy="10" r="2.3"/></svg>';
  const closeIcon = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 5 10 10M15 5 5 15"/></svg>';
  let active = null, pending = null, dwell = null, observer = null;
  let mousePoint = null;
  // Hybrid laptops can report touch as their primary pointer even while a
  // physical mouse or trackpad is in use. Trust the actual pointer event.
  const isHoverInput = e => e.buttons===0 &&
    (e.pointerType==='mouse'||e.pointerType==='pen'||e.type.startsWith('mouse'));
  const cardFor = target => target instanceof Element ? target.closest('.movie-card') : null;
  const details = card => {
    const title = card.querySelector('h3');
    const poster = card.querySelector('.movie-poster-link .poster-button');
    const img = poster?.querySelector('img');
    if(!title || !img) return null;
    const id=title.id.replace('card-title-','');
    return {id,title:title.textContent,poster,img,palette:films[id] || fallback,premise:premises[id]||''};
  };
  function cancelDwell(){
    clearTimeout(dwell);dwell=null;pending=null;
  }
  function changeButton(card,on){
    const button=card.querySelector('.focus-trigger');
    if(!button)return;
    button.innerHTML=on?closeIcon:focusIcon;
    button.setAttribute('aria-label',(on?'Close cinematic focus for ':'Focus on ')+card.querySelector('h3').textContent);
    button.setAttribute('aria-pressed',String(on));
    button.title=on?'Close focus':'Cinematic focus';
    const premise=card.querySelector('.focus-premise');
    if(premise){premise.hidden=!on;button.setAttribute('aria-controls',premise.id);button.setAttribute('aria-expanded',String(on));}
  }
  function close(){
    cancelDwell();
    observer?.disconnect();observer=null;
    if(active){
      active.card.classList.remove('focus-active');
      active.card.closest('.movie-grid')?.classList.remove('focus-engaged');
      changeButton(active.card,false);
      active=null;
    }
    document.body.classList.remove('cinematic-focus');
  }
  function prepareArtwork(card){
    const data=details(card);
    if(!data||!data.palette[0]||data.poster.querySelector('.focus-artwork'))return;
    const image=document.createElement('img');
    image.className='focus-artwork';
    image.alt='';
    image.setAttribute('aria-hidden','true');
    image.decoding='async';
    image.style.objectPosition=data.palette[4]||'center';
    image.addEventListener('load',()=>image.classList.add('artwork-ready'),{once:true});
    image.src=assetBase+data.palette[0];
    data.poster.append(image);
    if(image.complete&&image.naturalWidth)image.classList.add('artwork-ready');
  }
  function begin(card,manual){
    const data=details(card);
    if(!data||!card.isConnected)return;
    if(active?.card===card){if(manual)close();return;}
    close();
    prepareArtwork(card);
    const [,light,dark,edge]=data.palette;
    const box=card.getBoundingClientRect();
    ambient.style.setProperty('--focus-light',light);
    ambient.style.setProperty('--focus-dark',dark);
    ambient.style.setProperty('--focus-x',Math.round((box.left+box.width/2)/innerWidth*100)+'%');
    card.style.setProperty('--focus-edge',edge);
    card.style.setProperty('--focus-halo',light+'80');
    active={card,manual};
    card.classList.add('focus-active');
    card.closest('.movie-grid')?.classList.add('focus-engaged');
    changeButton(card,true);
    document.body.classList.add('cinematic-focus');
    observer=new IntersectionObserver(entries=>{
      if(active?.card===card&&entries.some(entry=>!entry.isIntersecting))close();
    });
    observer.observe(card);
  }
  function startDwell(card,e){
    if(!isHoverInput(e))return;
    mousePoint={x:e.clientX,y:e.clientY};
    if(!details(card)||active?.card===card||pending===card)return;
    if(active)close();
    cancelDwell();
    pending=card;
    prepareArtwork(card);
    dwell=setTimeout(()=>{
      const target=pending;
      pending=null;dwell=null;
      // Hit-test the last actual pointer position instead of depending on the
      // browser's :hover or input-capability media queries.
      const hit=mousePoint&&cardFor(document.elementFromPoint(mousePoint.x,mousePoint.y));
      if(target===card&&card.isConnected&&hit===card&&!document.hidden)begin(card,false);
    },dwellMs);
  }
  function sync(){
    if(active&&!active.card.isConnected)close();
    if(pending&&!pending.isConnected)cancelDwell();
    root.querySelectorAll('.movie-card').forEach(card=>{
      if(!details(card)){
        card.querySelector('.focus-trigger')?.remove();
        card.querySelector('.focus-artwork')?.remove();
        card.querySelector('.focus-premise')?.remove();
        delete card.dataset.focusReady;
        return;
      }
      const data=details(card);
      if(data.premise&&!card.querySelector('.focus-premise')){
        const p=document.createElement('p');
        p.className='focus-premise';
        p.id='focus-premise-'+data.id;
        p.hidden=active?.card!==card;
        p.textContent=data.premise;
        card.querySelector('.card-meta')?.after(p);
      }
      if(!card.querySelector('.focus-trigger')){
        card.dataset.focusReady='true';
        const b=document.createElement('button');
        b.type='button';b.className='focus-trigger';
        card.append(b);changeButton(card,active?.card===card);
      }
    });
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('.focus-trigger');if(!button)return;
    e.preventDefault();begin(button.closest('.movie-card'),true);
  });
  const pointerEvents='PointerEvent' in window;
  root.addEventListener(pointerEvents?'pointerover':'mouseover',e=>{
    if(!isHoverInput(e))return;
    const card=cardFor(e.target);
    if(card&&!card.contains(e.relatedTarget))startDwell(card,e);
  });
  root.addEventListener(pointerEvents?'pointerout':'mouseout',e=>{
    if(!isHoverInput(e))return;
    const card=cardFor(e.target);
    if(!card||card.contains(e.relatedTarget))return;
    if(pending===card)cancelDwell();
    if(active?.card===card&&!active.manual)close();
  });
  document.addEventListener(pointerEvents?'pointermove':'mousemove',e=>{
    if(!isHoverInput(e))return;
    mousePoint={x:e.clientX,y:e.clientY};
    const card=cardFor(e.target);
    if(active&&card!==active.card&&(!active.manual||card))close();
    if(pending&&pending!==card)cancelDwell();
    if(card&&!active&&!pending)startDwell(card,e);
  },{passive:true});
  if(pointerEvents)document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')cancelDwell();
  },{passive:true});
  // Scrolling cancels a hover, and does not re-arm it until the pointer moves.
  window.addEventListener('scroll',()=>{cancelDwell();if(active&&!active.manual)close();},{passive:true,capture:true});
  window.addEventListener('resize',()=>{cancelDwell();if(active&&!active.manual)close();});
  window.addEventListener('hashchange',()=>{close();queueMicrotask(sync);});
  window.addEventListener('blur',()=>{cancelDwell();if(active&&!active.manual)close();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  new MutationObserver(sync).observe(root,{childList:true,subtree:true});
  root.classList.add('focus-enabled');
  sync();
})();
