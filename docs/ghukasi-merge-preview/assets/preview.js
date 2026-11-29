/* GHUKASI parallel preview only — never loaded on the official site. */
(()=>{'use strict';
const one=(q,r=document)=>r.querySelector(q),many=(q,r=document)=>Array.from(r.querySelectorAll(q));
document.documentElement.classList.add('gh-preview-ready');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
const marker=document.createElement('div');marker.className='gh-preview-label';marker.textContent='GHUKASI · ТЕСТОВАЯ ВЕРСИЯ';document.body.append(marker);

// Floating return-to-top button on this preview only (home, artist, catalog, DREAMS).
const ghTop=document.createElement('button');
ghTop.className='gh-back-to-top';
ghTop.type='button';
ghTop.setAttribute('aria-label','Наверх / Back to top');
ghTop.setAttribute('title','Наверх / Back to top');
ghTop.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 14 7-7 7 7"/><path d="M12 7v13"/></svg>';
ghTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduce?'auto':'smooth'}));
document.body.append(ghTop);

// DJ Grizli-inspired equalizer motion, built solely for the GHUKASI preview.
// Different speeds/heights make the neon bars feel alive even before the user starts a preview.
const ghEq=document.getElementById('gh-hero-eq-bars');
const ghEqRoot=document.querySelector('.gh-hero-equalizer');
if(ghEq&&ghEqRoot){
 const count=window.innerWidth<620?54:window.innerWidth<1024?72:94;
 let seed=20261129;
 const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const fragment=document.createDocumentFragment();
 for(let i=0;i<count;i++){
  const bar=document.createElement('i');
  const wave=.46+.54*Math.abs(Math.sin(i*.31)+.33*Math.sin(i*.83));
  const height=Math.round(14+Math.min(1,wave)*(24+random()*58));
  bar.className='gh-eq-bar';
  bar.style.setProperty('--bar-height',height+'px');
  bar.style.setProperty('--bar-speed',(.47+random()*1.26).toFixed(2)+'s');
  bar.style.setProperty('--bar-delay',(-random()*2.9).toFixed(2)+'s');
  fragment.append(bar);
 }
 ghEq.append(fragment);
}

// Smooth artist portrait movement without changing the heading or the page structure.
if(!reduce&&fine){
 // GHUKASI reference motion: the photo moves ONLY on real pointer movement.
 // No time-based breathing, no scroll parallax, no autonomous animation loop.
 const portrait=one('.hero-cover.gh-portrait');
 const hero=one('.hero');
 if(portrait&&hero){
  const neutral='translate3d('+(window.innerWidth<=650?8:14)+'px,0,0) rotate(-5deg)';
  portrait.style.transform=neutral;
  hero.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch')return;
   const rect=hero.getBoundingClientRect();
   if(!rect.width||!rect.height)return;
   const x=Math.max(-1,Math.min(1,((e.clientX-rect.left)/rect.width-.5)*2));
   const y=Math.max(-1,Math.min(1,((e.clientY-rect.top)/rect.height-.5)*2));
   portrait.style.transform='translate3d('+((window.innerWidth<=650?8:14)+x*22).toFixed(1)+'px,'+(y*16).toFixed(1)+'px,0) rotate(-5deg)';
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{portrait.style.transform=neutral});
 }
 const ring=document.createElement('span'),dot=document.createElement('span');ring.id='gh-cursor-ring';dot.id='gh-cursor-dot';ring.setAttribute('aria-hidden','true');dot.setAttribute('aria-hidden','true');document.body.append(ring,dot);document.documentElement.classList.add('gh-custom-cursor');
 let mx=-150,my=-150,cx=-150,cy=-150,visible=false;
 addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;ring.style.opacity='1';dot.style.opacity='1';visible=true},{passive:true});
 document.addEventListener('pointerleave',()=>{visible=false;ring.style.opacity='0';dot.style.opacity='0'});
 const tick=()=>{cx+=(mx-cx)*.2;cy+=(my-cy)*.2;ring.style.transform='translate3d('+cx+'px,'+cy+'px,0)';dot.style.transform='translate3d('+mx+'px,'+my+'px,0)';requestAnimationFrame(tick)};requestAnimationFrame(tick);
 document.addEventListener('pointerover',e=>ring.classList.toggle('gh-hover',!!e.target.closest('a,button,.hero-cover,.about-duo img')));
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('a,button,.hero-cover,.about-duo img'))ring.classList.remove('gh-hover')});
}
// Preview playback: official iTunes promotional excerpts where available; full music belongs to the streaming service.
const normalize=s=>String(s||'').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const previews=new Map();const activeRequests=new Set();const allButtons=new Set();
const audio=new Audio();audio.preload='none';audio.volume=.88;
if(ghEqRoot){audio.addEventListener('play',()=>ghEqRoot.classList.add('is-playing'));for(const eventName of ['pause','ended','error'])audio.addEventListener(eventName,()=>ghEqRoot.classList.remove('is-playing'));}

const dock=document.createElement('div');dock.id='gh-music-dock';dock.setAttribute('role','region');dock.setAttribute('aria-label','Плеер GHUKASI');dock.innerHTML='<img alt="Обложка GHUKASI" id="gh-dock-cover"><div class="gh-dock-text"><strong id="gh-dock-title">GHUKASI</strong><small>Превью courtesy of iTunes · <a id="gh-dock-apple" href="https://music.apple.com/us/artist/ghukasi/1852157042" target="_blank" rel="noopener noreferrer" style="color:#d8ff54;text-decoration:underline">Apple Music ↗</a></small><input id="gh-dock-seek" type="range" min="0" max="1000" value="0" aria-label="Позиция в аудио"></div><span id="gh-dock-clock" class="gh-time">0:00 / 0:30</span><button id="gh-dock-toggle" type="button" aria-label="Пауза">❚❚</button><button class="gh-close" id="gh-dock-close" aria-label="Закрыть" type="button">✕</button>';
document.body.append(dock);
const seek=one('#gh-dock-seek'),toggle=one('#gh-dock-toggle'),clock=one('#gh-dock-clock');
let current=null;
const minsec=v=>{const t=Math.floor(Math.max(0,v||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function clearActive(){if(current){current.button.classList.remove('gh-playing');current.button.textContent=current.item?'▶':'↗';current.wrap.classList.remove('gh-playing');current.wrap.querySelector('.gh-play-progress i')?.style.setProperty('transform','scaleX(0)')}current=null}
function stop(){audio.pause();audio.removeAttribute('src');audio.load();clearActive();dock.classList.remove('show')}
function accepted(t){return t&&t.kind==='song'&&normalize(t.artistName)==='ghukasi'&&typeof t.previewUrl==='string'&&t.previewUrl.startsWith('https://')}
function ingest(obj){for(const t of obj?.results||[]){if(!accepted(t))continue;const key=normalize(t.trackName);if(key&&!previews.has(key))previews.set(key,t);if(t.collectionName&&normalize(t.collectionName)==='dreams'&&!previews.has('dreams'))previews.set('dreams',t)}refresh()}
function getItem(title){const key=normalize(title);if(key==='dreams')return previews.get('midnightpulse')||previews.get('dreams');return previews.get(key)}
function refresh(){for(const b of allButtons){if(!b.isConnected)continue;const t=getItem(b.dataset.title);if(t){b.classList.add('gh-ready');b.textContent=(current?.button===b&&!audio.paused)?'❚❚':'▶';b.title='Слушать официальное аудиопревью'}else if(!activeRequests.size){b.classList.remove('gh-ready');b.textContent='↗';b.title='Открыть трек в музыкальном сервисе'}}}
function jsonp(url,callback){return new Promise(resolve=>{let done=false;const cb='ghitunes'+Date.now()+Math.round(Math.random()*100000);const script=document.createElement('script');const finish=v=>{if(done)return;done=true;delete window[cb];script.remove();resolve(v||null)};window[cb]=data=>finish(data);script.src=url+'&callback='+cb;script.onerror=()=>finish(null);document.head.appendChild(script);setTimeout(()=>finish(null),10000)})}
async function initial(){activeRequests.add('initial');const a=await Promise.allSettled([jsonp('https://itunes.apple.com/lookup?id=1852157042&entity=song&limit=200&country=us'),jsonp('https://itunes.apple.com/search?term=GHUKASI&media=music&entity=song&limit=200&country=us')]);a.forEach(x=>{if(x.status==='fulfilled')ingest(x.value)});activeRequests.delete('initial');refresh()}
function fallbackUrl(button){return button.dataset.url||'https://music.apple.com/us/artist/ghukasi/1852157042'}
function cardInfo(button){const wrap=button.closest('.gh-release-wrap,.gh-track-wrap,.gh-song-wrap');const image=wrap?.querySelector('img')?.src;return {wrap,image:image||'https://ghukasi.github.io/assets/ghukasi-beach-photo.jpg'}}
async function clickPlay(button){
 const title=button.dataset.title||'GHUKASI';const playing=(current?.button===button&&!audio.paused);if(playing){audio.pause();toggle.textContent='▶';button.textContent='▶';button.classList.remove('gh-playing');current.wrap.classList.remove('gh-playing');return}
 let item=getItem(title);
 if(!item&&activeRequests.has('initial')){button.textContent='…';await firstCatalogRequest;item=getItem(title)}
 if(!item&&!activeRequests.has(title)){activeRequests.add(title);
 const obj=await jsonp('https://itunes.apple.com/search?term='+encodeURIComponent('GHUKASI '+(normalize(title)==='dreams'?'Midnight Pulse':title))+'&entity=song&media=music&country=us&limit=30');
 activeRequests.delete(title);ingest(obj);item=getItem(title)}
 if(!item){const u=fallbackUrl(button);if(u.startsWith('https://'))window.open(u,'_blank','noopener,noreferrer');return}
 audio.pause();clearActive();
 const info=cardInfo(button);current={button,wrap:info.wrap,item};
 button.classList.add('gh-playing');info.wrap.classList.add('gh-playing');button.textContent='❚❚';
 one('#gh-dock-title').textContent=title==='DREAMS'?'DREAMS — '+item.trackName:title;
 one('#gh-dock-cover').src=info.image;
 one('#gh-dock-apple').href=item.trackViewUrl||fallbackUrl(button);
 one('#gh-dock-clock').textContent='0:00 / 0:30';seek.value='0';dock.classList.add('show');toggle.textContent='❚❚';
 audio.src=item.previewUrl;audio.currentTime=0;audio.load();
 audio.play().catch(()=>{button.textContent='▶';toggle.textContent='▶';info.wrap.classList.remove('gh-playing')});
}
function install(el,kind){
 if(!el||el.closest('.gh-release-wrap,.gh-track-wrap,.gh-song-wrap'))return;
 const title=el.querySelector('strong')?.textContent?.trim()||el.dataset.title||'GHUKASI';
 if(!title)return;
 const wrap=document.createElement('div');wrap.className=kind==='release'?'gh-release-wrap':kind==='song'?'gh-song-wrap':'gh-track-wrap';
 el.parentNode.insertBefore(wrap,el);wrap.append(el);
 const button=document.createElement('button');button.type='button';button.className='gh-preview-play';button.dataset.title=title;button.dataset.url=el.href||'';button.textContent='···';button.title='Поиск официального аудиопревью';button.setAttribute('aria-label','Прослушать '+title);
 const bar=document.createElement('div');bar.className='gh-play-progress';bar.innerHTML='<i></i>';wrap.append(button,bar);allButtons.add(button);button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();clickPlay(button)});
}
function scan(){many('.release-equal-grid > a.release-tile').forEach(x=>install(x,'release'));many('#trackgrid > a.track').forEach(x=>install(x,'track'));many('#all-tracks > a.song').forEach(x=>install(x,'song'));refresh()}
scan();const firstCatalogRequest=initial();
const lists=[one('#trackgrid'),one('#all-tracks')].filter(Boolean);
for(const list of lists){const o=new MutationObserver(()=>{if(window.__ghUpdateScheduled)return;window.__ghUpdateScheduled=true;requestAnimationFrame(()=>{window.__ghUpdateScheduled=false;scan()})});o.observe(list,{childList:true})}
audio.addEventListener('timeupdate',()=>{if(!current)return;const dur=Number.isFinite(audio.duration)?audio.duration:30;const r=dur?Math.max(0,Math.min(1,audio.currentTime/dur)):0;seek.value=String(Math.floor(r*1000));clock.textContent=minsec(audio.currentTime)+' / '+minsec(dur);current.wrap.querySelector('.gh-play-progress i')?.style.setProperty('transform','scaleX('+r+')')});
audio.addEventListener('ended',()=>{if(current){current.button.textContent='▶';current.button.classList.remove('gh-playing');current.wrap.classList.remove('gh-playing')}toggle.textContent='▶'});
audio.addEventListener('error',()=>{if(current){current.button.textContent='▶';current.wrap.classList.remove('gh-playing')}toggle.textContent='▶'});
toggle.addEventListener('click',()=>{if(!current)return;if(audio.paused){audio.play().then(()=>{toggle.textContent='❚❚';current.button.textContent='❚❚';current.wrap.classList.add('gh-playing')}).catch(()=>{})}else{audio.pause();toggle.textContent='▶';current.button.textContent='▶';current.wrap.classList.remove('gh-playing')}});
seek.addEventListener('input',()=>{if(Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=audio.duration*Number(seek.value)/1000});
one('#gh-dock-close').addEventListener('click',stop);

/* Smooth scroll transitions inspired by DJ artist sites; no DOM reordering or text changes. */
if(!reduce&&'IntersectionObserver' in window){
 const selector=[
  '.watch-card .watch-copy h2','.watch-card .watch-copy p','.watch-card .visual',
  '.gh-merged-head h2','.gh-merged-head .gh-merged-world','.gh-merged-intro',
  '.gh-catalog-shell .controls','.statement .small','.statement .desc',
  '.about-copy h2','.about-copy .name','.about-copy .copy',
  '.footer-top .section-tag','.footer-top h2','.footer .gh-footer-ru',
  '.footer .gh-footer-other','.footer .linkset','.footer-giant'
 ].join(',');
 const revealElements=many(selector).filter(el=>!el.classList.contains('gh-scroll-enter'));
 const cards=many('.gh-catalog-shell .gh-track-wrap');
 const targets=[...revealElements,...cards];
 targets.forEach((el,i)=>{
  el.classList.add('gh-scroll-enter');
  if(cards.includes(el))el.style.setProperty('--gh-delay',((i%6)*58)+'ms');
 });
 document.documentElement.classList.add('gh-scroll-motion');
 const entryObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting){
    entry.target.classList.add('gh-in');
   }else if(entry.boundingClientRect.top > window.innerHeight * .76){
    // Reset ONLY after scrolling back above this element; reveals replay on the next downward scroll.
    // Leave elements visible when they exit through the top to prevent flashing on the way down.
    entry.target.classList.remove('gh-in');
   }
  }
 },{threshold:.055,rootMargin:'0px 0px -54px 0px'});
 targets.forEach(el=>entryObserver.observe(el));
}

/* Keep the footer heading lime-accented after GHUKASI language switching. */
const ghFooterTitleAccent=document.querySelector('.gh-social-footer h2');
if(ghFooterTitleAccent){
 const refreshLimeTitle=()=>{
  if(ghFooterTitleAccent.querySelector('em'))return;
  const separator=ghFooterTitleAccent.querySelector('br');
  if(!separator)return;
  const following=[];
  for(let node=separator.nextSibling;node;node=node.nextSibling)following.push(node);
  if(!following.length)return;
  const accent=document.createElement('em');separator.after(accent);
  following.forEach(node=>accent.append(node));
 };
 const titleObserver=new MutationObserver(refreshLimeTitle);
 titleObserver.observe(ghFooterTitleAccent,{childList:true});
 refreshLimeTitle();
}
})();
