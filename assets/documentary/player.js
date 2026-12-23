// Keep the original media available. Alternate narrations use the same timeline.
(() => {
 if(new URLSearchParams(location.search).has('originalFilms'))return;
 const inserts={
 "phillip": [
  [
   20.25,
   26.26,
   "inserts/phillip-doc20.mp4"
  ],
  [
   46,
   58,
   "diagram.mp4"
  ]
 ],
 "beck-line": [
  [
   12,
   21,
   "inserts/beck-line-12.mp4"
  ],
  [
   80,
   92,
   "inserts/beck-line-80.mp4"
  ],
  [
   115,
   124,
   "inserts/beck-line-115.mp4"
  ],
  [
   144,
   155,
   "inserts/beck-line-144.mp4"
  ],
  [
   163,
   173,
   "inserts/beck-line-163.mp4"
  ]
 ],
 "coppersmith-animated": [
  [
   8,
   17,
   "inserts/coppersmith-animated-8.mp4"
  ]
 ],
 "tovar-line": [
  [
   71,
   81,
   "inserts/tovar-line-71.mp4"
  ],
  [
   121,
   131,
   "inserts/tovar-line-121.mp4"
  ],
  [
   169,
   179,
   "inserts/tovar-line-169.mp4"
  ]
 ],
 "duarte-line": [
  [
   115,
   129,
   "inserts/duarte-line-115.mp4"
  ],
  [
   249,
   263,
   "inserts/duarte-line-249.mp4"
  ]
 ],
 "franc-line": [
  [
   40,
   50,
   "inserts/franc-line-40.mp4"
  ],
  [
   61,
   71,
   "inserts/franc-line-61.mp4"
  ],
  [
   163,
   175,
   "inserts/franc-line-163.mp4"
  ],
  [
   204,
   214,
   "inserts/franc-line-204.mp4"
  ]
 ],
 "before": [
  [
   13,
   23,
   "inserts/before-13.mp4"
  ]
 ],
 "parish": [
  [
   33,
   44,
   "inserts/parish-33.mp4"
  ]
 ],
 "ruby": [
  [
   12,
   23,
   "inserts/ruby-12.mp4"
  ]
 ],
 "draft": [
  [
   29,
   40,
   "inserts/draft-29.mp4"
  ]
 ],
 "ball": [
  [
   7.65,
   19.15,
   "inserts/ball-doc7.mp4"
  ],
  [
   19,
   30.92,
   "inserts/ball-19.mp4"
  ],
  [
   30.6,
   39.42,
   "inserts/ball-doc30.mp4"
  ]
 ],
 "brewer": [
  [
   9,
   21,
   "inserts/brewer-9.mp4"
  ]
 ],
 "givens": [
  [
   19,
   30,
   "inserts/givens-19.mp4"
  ]
 ],
 "ohio": [
  [
   15.27,
   22.65,
   "inserts/ohio-doc15.mp4"
  ],
  [
   33,
   44,
   "inserts/ohio-33.mp4"
  ]
 ],
 "daughdrill": [
  [
   38,
   48,
   "inserts/daughdrill-38.mp4"
  ]
 ],
 "tovar-road": [
  [
   5,
   12,
   "inserts/tovar-road-5.mp4"
  ]
 ],
 "crossing-map-1881": [
  [
   11,
   19,
   "inserts/crossing-map-1881-11.mp4"
  ]
 ]
};
 const base='assets/documentary/';
 const grid=document.querySelector('#films .film-grid');
 if(!grid)return;
 const credits=document.createElement('details');
 credits.innerHTML='<summary>Music credits · Créditos musicales</summary><p>Original arrangements for Our Family Tree · Arreglos originales para la colección.</p><p>Adapted piano samples · Muestras de piano adaptadas — <a href="https://github.com/Tonejs/audio/tree/master/salamander">Salamander Grand Piano V2, Alexander Holm</a> (<a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>). Orchestral samples · Muestras orquestales — <a href="https://github.com/sgossner/VSCO-2-CE">VSCO 2 Community Edition, Versilian Studios</a> (CC0).</p>';
 grid.after(credits);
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
  const meta=v.closest('article').querySelector('.film-meta');
  if(meta)for(const node of meta.childNodes)if(node.nodeType===3)node.textContent=node.textContent.replace(/· Music ·/g,'· EN / ES ·');
  const saved=[...v.querySelectorAll('track')].map(t=>t.cloneNode(true));
  const original=()=>select.value==='original';
  let sequence=0,overlay;
  const cues=inserts[key]||[];
  let active=null;
  if(cues.length){
   overlay=document.createElement('video');
   overlay.className='historical-detail';
   overlay.setAttribute('aria-hidden','true');
   overlay.muted=true;
   overlay.playsInline=true;
   overlay.preload='auto';
   overlay.style.cssText='position:absolute;object-fit:contain;pointer-events:none;z-index:1;background:#0b1b2b;display:none;mask-image:linear-gradient(black 83%,transparent 99%)';
   const card=v.closest('article');
   card.style.position='relative';
   card.append(overlay);
   const size=()=>Object.assign(overlay.style,{left:v.offsetLeft+'px',top:v.offsetTop+'px',width:v.offsetWidth+'px',height:v.offsetHeight+'px'});
   new ResizeObserver(size).observe(v);
   overlay.addEventListener('loadeddata',diagram);
   v.addEventListener('timeupdate',size);
  }
  function diagram(){
   if(!overlay)return;
   const pos=v.currentTime;
   const cue=!original()&&cues.find(([start,end])=>pos>=start-1.5&&pos<end);
   if(cue&&active!==cue){
    active=cue;
    overlay.src=base+cue[2];
   }
   if(!cue||pos<cue[0]||overlay.readyState<2){
    overlay.style.display='none';
    overlay.pause();
    return;
   }
   const offset=pos-cue[0];
   if(Math.abs(overlay.currentTime-offset)>.24)overlay.currentTime=offset;
   overlay.playbackRate=v.playbackRate;
   overlay.style.display='block';
   overlay.style.opacity=String(Math.max(0,Math.min(1,offset/.36,(cue[1]-pos)/.4)));
   if(!v.paused&&!v.seeking&&overlay.paused)overlay.play().catch(()=>{overlay.style.display='none';});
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
   if(overlay&&overlay.style.display==='block'){
    const captionsOn=[...v.textTracks].some(t=>t.mode==='showing');
    overlay.style.maskImage=captionsOn?'linear-gradient(black 75%, transparent 87%)':'linear-gradient(black 84%,transparent 99%)';
   }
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
  // Native play can precede the first decoded frame. Keep the score locked
  // to the transport when playback resumes from a buffered or paused state.
  v.addEventListener('play',start);
  v.addEventListener('playing',start);
  for(const event of ['pause','waiting','seeking','ended'])v.addEventListener(event,pause);
  v.addEventListener('seeked',()=>{sync(true);start();});
  v.addEventListener('timeupdate',()=>{if(!v.seeking)sync(false);});
  v.addEventListener('ratechange',()=>sync(true));
  change();
 }
})();
