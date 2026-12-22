// Load the remastered stream when its player is visible. Keep the original
// MP4 for browsers without Media Source Extensions or native HLS.
(function(){
 const streamers = document.querySelectorAll("video[data-stream]");
 let library;
 function loadLibrary(){
  if(window.Hls) return Promise.resolve();
  return library ||= new Promise((resolve,reject)=>{const script=document.createElement("script"); script.src="assets/remastered/hls.min.js"; script.onload=resolve; script.onerror=reject;document.head.append(script);});
 }
 async function initialize(v){
  if(v.dataset.loaded) return;
  v.dataset.loaded = "1";
  const original = v.getAttribute("src");
  const originalTrack = v.querySelector("track");
  const src = v.dataset.stream;
  if(v.canPlayType("application/vnd.apple.mpegurl")){
   v.src = src; return;
  }
  try { await loadLibrary(); } catch(e) {}
  if(window.Hls && Hls.isSupported()){
   const hls = new Hls({maxBufferLength:16,backBufferLength:20});
   hls.loadSource(src);
   hls.attachMedia(v);
   hls.on(Hls.Events.ERROR, (_e, data) => {
    if(!data.fatal) return;
    hls.destroy();
    v.src = original;
    if(originalTrack && originalTrack.dataset.original) originalTrack.src = originalTrack.dataset.original;
    v.closest("article").querySelector(".stream-note").textContent = "The remastered stream could not load. Playing the original edition.";
   });
  } else {
   if(originalTrack && originalTrack.dataset.original) originalTrack.src = originalTrack.dataset.original;
   v.closest("article").querySelector(".stream-note").textContent = "Original edition (streaming is unavailable in this browser).";
  }
 }
 if("IntersectionObserver" in window){
  const observer = new IntersectionObserver(entries => entries.forEach(e => {
   if(e.isIntersecting){initialize(e.target);observer.unobserve(e.target);}
  }));
  streamers.forEach(v => observer.observe(v));
 } else streamers.forEach(initialize);
})();
