/* GHUKASI NEXT preview-only: play official iTunes audio excerpts when available. No invented or third-party song audio. */
(()=>{'use strict';
const ARTIST_ID='1852157042';
const buttons=()=>[...document.querySelectorAll('.preview-button')];
const norm=s=>String(s||'').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
let resolved=false,found=[],nowCard=null,nowButton=null,nowTrack='',nowUrl='';
const audio=new Audio();audio.preload='none';audio.volume=.9;
const dock=document.createElement('div');dock.id='music-player';dock.setAttribute('role','region');dock.setAttribute('aria-label','Проигрыватель GHUKASI');dock.innerHTML='<img id="mp-cover" alt="Обложка трека GHUKASI"><div class="mp-info"><strong id="mp-song">GHUKASI</strong><small id="mp-sub">Официальное предпрослушивание · Apple Music</small><input id="mp-seek" class="mp-seek" type="range" min="0" max="1000" value="0" aria-label="Позиция воспроизведения"></div><span id="mp-time" class="mp-clock">0:00 / 0:30</span><button id="mp-toggle" type="button" aria-label="Пауза">❚❚</button><button id="mp-close" class="mp-close" type="button" aria-label="Закрыть плеер">✕</button>';
document.body.appendChild(dock);
const cover=dock.querySelector('#mp-cover'),song=dock.querySelector('#mp-song'),sub=dock.querySelector('#mp-sub'),seek=dock.querySelector('#mp-seek'),clock=dock.querySelector('#mp-time'),toggle=dock.querySelector('#mp-toggle');
const fmt=v=>{const n=Math.max(0,Math.floor(v||0));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
function getMatch(btn){
 const title=btn?.dataset.track||'';
 const url=btn?.dataset.url||'';
 const id=url.match(/[?&]i=(\d+)/)?.[1];
 if(id){const exact=found.find(t=>String(t.trackId)===id);if(exact)return exact}
 return found.find(t=>norm(t.trackName)===norm(title)&&norm(t.artistName)==='ghukasi');
}
function scan(){buttons().forEach(b=>{
 const t=getMatch(b);
 if(t?.previewUrl&&/^https:\/\//.test(t.previewUrl)){
 b.dataset.preview=t.previewUrl;b.textContent='▶';b.title='Слушать 30-секундное официальное превью';b.setAttribute('aria-label','Слушать '+b.dataset.track);
 b.classList.remove('is-unavailable');
 }else if(resolved){delete b.dataset.preview;b.textContent='↗';b.title='Превью недоступно: открыть релиз в музыкальном сервисе';b.setAttribute('aria-label','Открыть релиз '+b.dataset.track);b.classList.add('is-unavailable')}
 else {b.textContent='···';b.title='Проверяем наличие официального превью'}
 });}
function clearActive(){if(nowCard){nowCard.classList.remove('is-playing');nowCard.querySelector('.clip-progress i')?.style.setProperty('transform','scaleX(0)')};if(nowButton){nowButton.classList.remove('is-playing');nowButton.textContent='▶'}nowCard=null;nowButton=null;}
function pause(){audio.pause();toggle.textContent='▶';toggle.setAttribute('aria-label','Продолжить');if(nowCard)nowCard.classList.remove('is-playing');if(nowButton){nowButton.classList.remove('is-playing');nowButton.textContent='▶'}}
function close(){pause();audio.removeAttribute('src');audio.load();dock.classList.remove('show');clearActive();}
function start(btn){
 const preview=btn.dataset.preview;
 if(!preview){
 if(!resolved){btn.textContent='…';btn.title='Проверяем превью. Нажмите ещё раз после загрузки';return}
 const href=btn.dataset.url;if(href&&/^https:\/\//.test(href))window.open(href,'_blank','noopener,noreferrer');return;
 }
 if(nowButton===btn&&!audio.paused){pause();return}
 if(nowButton===btn&&audio.paused&&audio.src){audio.play().catch(()=>{sub.textContent='Предпрослушивание недоступно';pause()});return}
 audio.pause();clearActive();
 nowCard=btn.closest('.compact-card');nowButton=btn;nowTrack=btn.dataset.track||'GHUKASI';nowUrl=btn.dataset.url||'';
 song.textContent=nowTrack;sub.textContent='GHUKASI · официальное превью Apple Music';
 const img=nowCard?.querySelector('.release-art img');cover.src=img?.src||'https://ghukasi.github.io/assets/ghukasi-portrait.jpg';
 seek.value='0';clock.textContent='0:00 / 0:30';dock.classList.add('show');
 audio.src=preview;audio.currentTime=0;audio.load();
 btn.textContent='❚❚';btn.classList.add('is-playing');nowCard?.classList.add('is-playing');toggle.textContent='❚❚';
 const attempt=audio.play();if(attempt&&typeof attempt.catch==='function')attempt.catch(()=>{sub.textContent='Не удалось запустить превью. Используйте ссылку на релиз.';pause()});
}
document.addEventListener('click',e=>{const btn=e.target.closest('.preview-button');if(btn){e.preventDefault();start(btn)}});
audio.addEventListener('timeupdate',()=>{
 const d=Number.isFinite(audio.duration)?audio.duration:30,p=d?Math.max(0,Math.min(1,audio.currentTime/d)):0;
 seek.value=String(Math.round(p*1000));clock.textContent=fmt(audio.currentTime)+' / '+fmt(d);
 if(nowCard)nowCard.querySelector('.clip-progress i')?.style.setProperty('transform','scaleX('+p+')');
});
audio.addEventListener('ended',()=>{if(nowButton)nowButton.textContent='▶';if(nowCard)nowCard.classList.remove('is-playing');toggle.textContent='▶'});
audio.addEventListener('error',()=>{sub.textContent='Это превью сейчас недоступно';pause()});
toggle.addEventListener('click',()=>{if(!audio.src)return;if(audio.paused){audio.play().then(()=>{toggle.textContent='❚❚';nowCard?.classList.add('is-playing');if(nowButton){nowButton.textContent='❚❚';nowButton.classList.add('is-playing')}}).catch(()=>sub.textContent='Ошибка воспроизведения')}else pause()});
dock.querySelector('#mp-close').addEventListener('click',close);
seek.addEventListener('input',()=>{if(Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=audio.duration*Number(seek.value)/1000});
window.GHUKASI_PLAYER={scan};
function loaded(payload){if(resolved)return;found=(payload?.results||[]).filter(t=>t.kind==='song'&&norm(t.artistName)==='ghukasi'&&t.previewUrl&&/^https:\/\//.test(t.previewUrl));resolved=true;scan();}
window.__GHUKASI_ITUNES_PREVIEWS=loaded;
const script=document.createElement('script');
script.src='https://itunes.apple.com/lookup?id='+ARTIST_ID+'&entity=song&limit=200&country=us&callback=__GHUKASI_ITUNES_PREVIEWS';
script.async=true;script.onerror=()=>{if(!resolved){resolved=true;scan()}};document.head.appendChild(script);
setTimeout(()=>{if(!resolved){resolved=true;scan()}},10000);scan();
})();