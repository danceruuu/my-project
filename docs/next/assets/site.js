(()=>{'use strict';
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(selector,root=document)=>root.querySelector(selector),$$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const loader=$('#loader'),loadbar=$('.load-line i'),loadpercent=$('#load-percent');
const finish=()=>{if(loadbar)loadbar.style.transform='scaleX(1)';if(loadpercent)loadpercent.textContent='100%';setTimeout(()=>loader?.classList.add('out'),300)};
if(loader&&!reduce){const started=performance.now();let done=false;const update=()=>{if(done)return;const p=Math.min(92,Math.round((performance.now()-started)/11));if(loadbar)loadbar.style.transform='scaleX('+(p/100)+')';if(loadpercent)loadpercent.textContent=p+'%';if(p<92)requestAnimationFrame(update)};requestAnimationFrame(update);addEventListener('load',()=>{done=true;finish()},{once:true});setTimeout(()=>{if(!done){done=true;finish()}},1700)}else loader?.remove();
const button=$('#menu-button');const closeMenu=()=>{document.body.classList.remove('menu-open');button?.setAttribute('aria-expanded','false');if(button)button.textContent='☰'};
button?.addEventListener('click',()=>{const open=document.body.classList.toggle('menu-open');button.setAttribute('aria-expanded',String(open));button.textContent=open?'✕':'☰'});
$$('#mobile-nav a').forEach(a=>a.addEventListener('click',closeMenu));addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
const progress=$('#progress'),bands=$$('.moving-text'),parallax=$$('[data-parallax]'),nav=$('#site-header');let scheduled=false;
function frame(){const max=document.documentElement.scrollHeight-innerHeight;const sy=scrollY;progress?.style.setProperty('transform','scaleX('+(max<=0?0:Math.min(1,Math.max(0,sy/max)))+')');bands.forEach((el,i)=>{if(!reduce)el.style.transform='translate3d('+(i%2?1:-1)*sy*.07+'px,0,0)'});scheduled=false}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(frame)}},{passive:true});addEventListener('resize',frame,{passive:true});frame();
if(!reduce&&'IntersectionObserver' in window){const o=new IntersectionObserver((entries)=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -28px 0px'});$$('.reveal,.word-reveal').forEach(el=>o.observe(el))}else $$('.reveal,.word-reveal').forEach(x=>x.classList.add('in'));
const hasPointer=matchMedia('(hover:hover) and (pointer:fine)').matches;
if(!reduce&&hasPointer){
const cursor=$('#cursor'),dot=$('#cursor-dot');let tx=-120,ty=-120,cx=-120,cy=-120,ready=false;
addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;ready=true;cursor&&(cursor.style.opacity='1');dot&&(dot.style.opacity='1')},{passive:true});
document.addEventListener('pointerleave',()=>{ready=false;if(cursor)cursor.style.opacity='0';if(dot)dot.style.opacity='0'});
function tick(){cx+=(tx-cx)*.19;cy+=(ty-cy)*.19;if(cursor)cursor.style.transform='translate3d('+cx+'px,'+cy+'px,0)';if(dot)dot.style.transform='translate3d('+tx+'px,'+ty+'px,0)';requestAnimationFrame(tick)}requestAnimationFrame(tick);
$$('a,button,.photo,.release-card').forEach(el=>{el.addEventListener('mouseenter',()=>cursor?.classList.add('active'));el.addEventListener('mouseleave',()=>cursor?.classList.remove('active'))});
$$('[data-tilt]').forEach(el=>{let raf=0;const base=Number(el.dataset.baseRotation||0);el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{el.style.transform='perspective(900px) rotate('+base+'deg) rotateY('+(x*9).toFixed(2)+'deg) rotateX('+(-y*9).toFixed(2)+'deg) translate3d('+(x*8).toFixed(1)+'px,'+(y*8).toFixed(1)+'px,0)'})});el.addEventListener('pointerleave',()=>{cancelAnimationFrame(raf);el.style.transform=''})});
parallax.forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--px',(x*20).toFixed(1)+'px');el.style.setProperty('--py',(y*16).toFixed(1)+'px')});el.addEventListener('pointerleave',()=>{el.style.removeProperty('--px');el.style.removeProperty('--py')})});
}
$$('a[href^="./"],a[href^="../"],a[href^="/"]').forEach(a=>{if(a.hash||a.target==='_blank')return;a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0||reduce)return;e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=a.href,260)})});
const carousel=$('[data-drag-scroll]');if(carousel){let down=false,x0=0,left0=0;carousel.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;down=true;x0=e.clientX;left0=carousel.scrollLeft});carousel.addEventListener('pointermove',e=>{if(down)carousel.scrollLeft=left0-(e.clientX-x0)});['pointerup','pointercancel','pointerleave'].forEach(t=>carousel.addEventListener(t,()=>down=false))}
if(document.body.classList.contains('catalog-page')){
const all=window.GHUKASI_TRACKS||[],grid=$('#catalog-grid'),search=$('#track-search'),filters=$$('.filter[data-kind]'),count=$('#track-count'),more=$('#load-more'),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let kind='all',limit=24;
const makeTrack=(t,i)=>{
 const cover=t.image?'<img src="'+escape(t.image)+'" loading="lazy" alt="GHUKASI — '+escape(t.name)+'">':'<div class="faux-cover"><small>GHUKASI / 2026</small><strong>'+escape(t.name)+'</strong><span>ELECTRONIC SOUND</span></div>';
 const source=(t.url||'').includes('amazon')?'AMAZON MUSIC':'APPLE MUSIC';
 return '<article class="release-card compact-card" data-track-title="'+escape(t.name)+'"><div class="release-art">'+cover+'<button type="button" class="preview-button" data-track="'+escape(t.name)+'" data-url="'+escape(t.url)+'" aria-label="Предпрослушать '+escape(t.name)+'">···</button><div class="clip-progress"><i></i></div><div class="clip-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div><div class="release-card-meta"><strong title="'+escape(t.name)+'">'+escape(t.name)+'</strong><small>'+(t.new?'НОВИНКА':t.album?'DREAMS':'SINGLE')+' / '+escape(t.year)+'</small></div><div class="release-links"><span>GHUKASI</span><a href="'+escape(t.url)+'" target="_blank" rel="noopener noreferrer">'+source+' ↗</a></div></article>';
};
function redraw(){const q=(search?.value||'').trim().toLocaleLowerCase(),m=all.filter(t=>(kind==='all'||(kind==='album'?t.album:!t.album))&&(!q||t.name.toLocaleLowerCase().includes(q)));grid.innerHTML=m.slice(0,limit).map(makeTrack).join('');count.textContent='Показано '+Math.min(limit,m.length)+' из '+m.length+' треков';more.hidden=limit>=m.length;window.GHUKASI_PLAYER?.scan?.()}
search?.addEventListener('input',()=>{limit=24;redraw()});filters.forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.kind;limit=24;filters.forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))});redraw()}));more?.addEventListener('click',()=>{limit+=24;redraw()});redraw();
}
})();