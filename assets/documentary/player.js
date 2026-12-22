// Keep the original media available. Alternate narrations use the same timeline.
(() => {
 if(new URLSearchParams(location.search).has('originalFilms'))return;
 const base='assets/documentary/';
 for(const v of document.querySelectorAll('#films .film-card video')){
  const key=v.getAttribute('src').split('/').pop().replace(/\.mp4$/,'');
  const audio=new Audio();
  audio.preload='none';
  const box=document.createElement('div');
  const select=document.createElement('select');
  select.setAttribute('aria-label','Narration / Narración — '+v.getAttribute('aria-label'));
  select.style.cssText='font:inherit;max-width:100%;padding:.6em;border-radius:.5em;color:#fff;background:#10263a';
  select.add(new Option('English · David','en'));
  select.add(new Option('Español · Elian','es'));
  select.add(new Option('Original','original'));
  const status=document.createElement('span');
  status.setAttribute('role','status');
  const mute=document.createElement('button');
  mute.type='button';
  mute.textContent='Mute / Silenciar';
  mute.onclick=()=>{
   audio.muted=!audio.muted;
   mute.textContent=audio.muted?'Listen / Escuchar':'Mute / Silenciar';
  };
  const legacy=document.createElement('a');
  legacy.href='?originalFilms=1#films';
  legacy.textContent='Original streams';
  box.append(select,' ',mute,' ',status,' ',legacy);
  v.after(box);
  // HLS variants have different timing. Use the MP4 timeline for all editions.
  v.removeAttribute('data-stream');
  const note=v.closest('article').querySelector('.stream-note');
  if(note)note.textContent='Documentary audio · English / Español';
  const saved=[...v.querySelectorAll('track')].map(t=>t.cloneNode(true));
  const original=()=>select.value==='original';
  let sequence=0,overlay;
  if(key==='phillip'){
   overlay=document.createElement('video');
   overlay.src=base+'diagram.mp4';
   overlay.muted=true; overlay.playsInline=true;overlay.preload='none';
   overlay.style.cssText='position:absolute;object-fit:contain;pointer-events:none;z-index:1;background:#0b1b2b;display:none';
   const card=v.closest('article');
   card.style.position='relative';card.append(overlay);
   const size=()=>Object.assign(overlay.style,{left:v.offsetLeft+'px',top:v.offsetTop+'px',width:v.offsetWidth+'px',height:v.offsetHeight+'px'});
   new ResizeObserver(size).observe(v);
   v.addEventListener('timeupdate',size);
  }
  function diagram(){
   if(!overlay)return;
   const visible=!original()&&v.currentTime>=46&&v.currentTime<58;
   overlay.style.display=visible?'block':'none';
   if(!visible){overlay.pause();return;}
   if(Math.abs(overlay.currentTime-v.currentTime+46)>.2)overlay.currentTime=v.currentTime-46;
   overlay.playbackRate=v.playbackRate;
   if(!v.paused&&overlay.paused)overlay.play().catch(()=>{});
  }
  function pause(){audio.pause();if(overlay)overlay.pause();}
  function fallback(){
   if(original())return;
   select.value='original';change();
   status.textContent=' Original audio restored. Press play to resume.';
  }
  function sync(force){
   diagram();
   if(original())return;
   if(force||Math.abs(v.currentTime-audio.currentTime)>.2)audio.currentTime=v.currentTime;
   audio.playbackRate=v.playbackRate;
  }
  function start(){
   if(original()||v.paused)return;
   const id=sequence;
   sync(true);
   audio.play().catch(e=>{if(id===sequence&&e.name!=='AbortError')fallback();});
  }
  function change(){
   sequence++;pause();status.textContent='';
   const cc=[...v.textTracks].some(t=>t.mode==='showing');
   v.querySelectorAll('track').forEach(t=>t.remove());
   mute.hidden=original();
   v.muted=!original();
   if(original())saved.forEach(t=>v.append(t.cloneNode(true)));
   else{
    audio.src=base+key+'.'+select.value+'.m4a';
    const track=document.createElement('track');
    track.kind='captions';track.srclang=select.value;track.label=select.selectedOptions[0].text;
    track.src=base+key+'.'+select.value+'.vtt';v.append(track);
   }
   if(cc&&v.textTracks.length)v.textTracks[0].mode='showing';
   diagram();if(!v.paused)start();
  }
  select.onchange=change;
  audio.onerror=fallback;
  v.addEventListener('volumechange',()=>{audio.volume=v.volume;if(!original()&&!v.muted)v.muted=true;});
  v.addEventListener('play',start);
  v.addEventListener('playing',start);
  for(const event of ['pause','waiting','seeking','ended'])v.addEventListener(event,pause);
  v.addEventListener('seeked',()=>{sync(true);start();});
  v.addEventListener('timeupdate',()=>{if(!v.seeking)sync(false);});
  v.addEventListener('ratechange',()=>sync(true));
  change();
 }
})();
