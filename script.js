'use strict';
const $=id=>document.getElementById(id), cfg=window.TRUE_CONFIG||{}, video=$('video');
const ytMode=cfg.source!=='local';
const tracks=(Array.isArray(cfg.tracks)?cfg.tracks:[]).filter(t=>t&&(ytMode?/^[\w-]{11}$/.test(t.youtubeId||''):typeof t.file==='string'&&t.file.trim()));
let current=0, shuffle=false, repeat=false, player=null, ready=false, failed=false, playing=false, requested=false, muted=false, volume=Math.max(0,Math.min(1,Number.isFinite(cfg.volume)?cfg.volume:.3));
const clock=s=>Number.isFinite(s)&&s>=0?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:'0:00';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function setProgress(p){p=clamp(Math.round(p),0,100);$('progress').style.width=p+'%';$('percent').textContent=p+'%';$('progressShell').setAttribute('aria-valuenow',p);$('tip').textContent=p===100?'Finishing connection...':p>50?'Streaming game assets...':'Preparing your city experience...';}
$('tip').textContent='Waiting for FiveM connection progress...';
window.addEventListener('message',e=>{if(e.data&&e.data.eventName==='loadProgress'&&Number.isFinite(e.data.loadFraction))setProgress(e.data.loadFraction*100);});
if(cfg.poster)$('backdrop').style.backgroundImage=`url(${JSON.stringify(cfg.poster)})`;
function openLink(url){if(typeof window.invokeNative==='function')window.invokeNative('openUrl',url);else window.open(url,'_blank','noopener,noreferrer');}
for(const id of ['discord','tebex']){const b=$(id);let valid=false;try{valid=new URL(cfg[id]).protocol==='https:';}catch{}b.disabled=!valid;if(valid)b.onclick=()=>openLink(cfg[id]);else $(id+'Text').textContent='Link coming soon';}
function notice(text){$('mediaNotice').textContent=text;$('mediaNotice').hidden=!text;}
function state(text,isPlaying=false){playing=isPlaying;$('musicState').textContent=text;$('toggle').textContent=playing?'Ⅱ':'▶';$('artPlay').textContent=playing?'Ⅱ':'▶';$('toggle').setAttribute('aria-label',playing?'Pause':'Play');}
function updateVolume(){ $('volume').value=volume;$('volumeText').textContent=muted?'Muted':Math.round(volume*100)+'%';$('mute').textContent=muted?'◖×':'◖))';if(ytMode&&ready){player.setVolume(volume*100);muted?player.mute():player.unMute();}else if(!ytMode){video.volume=volume;video.muted=muted;}}
$('volume').oninput=e=>{volume=Number(e.target.value);muted=false;updateVolume();};$('mute').onclick=()=>{muted=!muted;updateVolume();};updateVolume();
function syncTime(){let t=0,d=0;if(ytMode&&ready){try{t=player.getCurrentTime();d=player.getDuration();}catch{}}else if(!ytMode){t=video.currentTime;d=video.duration;}$('elapsed').textContent=clock(t);$('duration').textContent=clock(d);$('seek').value=Number.isFinite(d)&&d>0?100*t/d:0;}
function renderList(){ $('trackCount').textContent=`${tracks.length} track${tracks.length===1?'':'s'}`;if(!tracks.length)return;$('playlist').replaceChildren();$('trackSelect').replaceChildren();tracks.forEach((t,i)=>{const o=document.createElement('option');o.value=i;o.textContent=t.title||`Track ${i+1}`;$('trackSelect').append(o);const r=document.createElement('button');r.className='track-row';r.type='button';const cover=document.createElement('span');cover.className='cover';if(ytMode)cover.style.backgroundImage=`url(https://i.ytimg.com/vi/${t.youtubeId}/mqdefault.jpg)`;else if(t.artwork)cover.style.backgroundImage=`url(${JSON.stringify(t.artwork)})`;const names=document.createElement('span');names.className='track-names';const title=document.createElement('b');title.textContent=o.textContent;const artist=document.createElement('small');artist.textContent=t.artist||'Unknown artist';names.append(title,artist);r.append(cover,names);r.onclick=()=>load(i,true);$('playlist').append(r);});}
function meta(){const t=tracks[current];if(ytMode){$('art').style.backgroundImage=`url(https://i.ytimg.com/vi/${t.youtubeId}/mqdefault.jpg)`;$('art').style.backgroundSize='cover';}$('song').textContent=t.title||`Track ${current+1}`;$('artist').textContent=t.artist||'Unknown artist';$('trackSelect').value=current;document.querySelectorAll('.track-row').forEach((r,i)=>r.classList.toggle('active',i===current));$('elapsed').textContent='0:00';$('duration').textContent='0:00';$('seek').value=0;}
function load(i,autoplay=true){if(!tracks.length)return;current=(i+tracks.length)%tracks.length;requested=autoplay;failed=false;notice('');meta();state('LOADING');const t=tracks[current];if(ytMode){if(ready){autoplay?player.loadVideoById(t.youtubeId):player.cueVideoById(t.youtubeId);}else if(!player){state('CONNECTING');}}else{video.src=t.file;video.loop=repeat;video.style.visibility='hidden';if(t.artwork){$('art').style.backgroundImage=`url(${JSON.stringify(t.artwork)})`;$('art').style.backgroundSize='cover';}else{$('art').style.backgroundImage="url('logo.png')";$('art').style.backgroundSize='70%';}if(autoplay)video.play().catch(()=>state('PRESS PLAY'));}}
function next(){if(shuffle&&tracks.length>1)load(current+1+Math.floor(Math.random()*(tracks.length-1)));else load(current+1);}
function ended(){if(repeat)load(current);else next();}
function unavailable(text){failed=true;state('UNAVAILABLE');notice(text);}
function toggle(){if(!tracks.length)return;if(ytMode){if(!ready){notice('YouTube is not ready. You can use Watch on YouTube instead.');return;}if(failed){load(current);return;}if(playing)player.pauseVideo();else player.playVideo();}else{if(failed){load(current);return;}if(video.paused)video.play().catch(()=>state('PRESS PLAY'));else video.pause();}}

function reveal(start, showStage=true){
 const intro=$('intro'), stage=$('cinemaStage');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const hold=reduced?0:clamp(Number(cfg.introHoldMs)||1500,0,10000);
 const sink=reduced?0:clamp(Number(cfg.introSinkMs)||1000,0,3000);
 const finish=()=>{intro.hidden=true;stage.hidden=!showStage;document.body.classList.add('revealed');start();};
 intro.style.setProperty('--sink-ms',sink+'ms');
 if(reduced){finish();return;}
 setTimeout(()=>{intro.classList.add('sinking');setTimeout(finish,sink);},hold);
}

renderList();
if(tracks.length){$('toggle').onclick=$('artPlay').onclick=toggle;$('prev').onclick=()=>load(current-1);$('next').onclick=next;$('shuffle').onclick=()=>{shuffle=!shuffle;$('shuffle').classList.toggle('active',shuffle);$('shuffle').setAttribute('aria-pressed',shuffle);};$('repeat').onclick=()=>{repeat=!repeat;if(!ytMode)video.loop=repeat;$('repeat').classList.toggle('active',repeat);$('repeat').setAttribute('aria-pressed',repeat);};$('seek').oninput=e=>{const f=Number(e.target.value)/100;if(ytMode&&ready){const d=player.getDuration();if(d>0)player.seekTo(d*f,true);}else if(!ytMode&&Number.isFinite(video.duration))video.currentTime=video.duration*f;};$('trackSelect').onchange=e=>load(Number(e.target.value));setInterval(syncTime,350);
if(ytMode){
 $('watchExternal').hidden=false;$('watchExternal').onclick=()=>openLink('https://www.youtube.com/watch?v='+tracks[current].youtubeId);
 document.body.classList.add('youtube-mode');
 function startCinema(){const mount=document.createElement('iframe');mount.id='ytPlayer';mount.title='Official YouTube music video';mount.referrerPolicy='strict-origin-when-cross-origin';mount.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';mount.allowFullscreen=true;const params=new URLSearchParams({enablejsapi:'1',origin:location.origin,controls:'1',playsinline:'1',rel:'0',autoplay:'0'});mount.src='https://www.youtube.com/embed/'+tracks[current].youtubeId+'?'+params.toString();$('videoMount').append(mount);
 load(current,cfg.autoplay!==false);
 window.onYouTubeIframeAPIReady=()=>{player=new YT.Player('ytPlayer',{events:{onReady:()=>{ready=true;updateVolume();load(current,requested);},onStateChange:e=>{if(e.data===1){failed=false;notice('');state('NOW PLAYING',true);}else if(e.data===2)state('PAUSED');else if(e.data===0)ended();else if(e.data===3)state('BUFFERING');else if(e.data===5)state('PRESS PLAY');},onAutoplayBlocked:()=>{state('PRESS PLAY');notice('Press play to start the music.');},onError:e=>unavailable('YouTube playback unavailable (error '+e.data+'). Try another track or Watch on YouTube.')}});};
 const api=document.createElement('script');api.src='https://www.youtube.com/iframe_api';api.onerror=()=>unavailable('YouTube could not connect.');document.head.append(api);setTimeout(()=>{if(!ready)unavailable('YouTube could not initialize in this loading screen.');},12000);}
 meta();state('INTRO');reveal(startCinema);
}else{document.body.classList.add('local-mode');video.addEventListener('playing',()=>{video.style.visibility='visible';state('NOW PLAYING',true);});video.addEventListener('pause',()=>state('PAUSED'));video.addEventListener('ended',ended);video.addEventListener('error',()=>{video.style.visibility='hidden';unavailable('Check your licensed video file or format.');});meta();state('INTRO');reveal(()=>load(0,cfg.autoplay!==false),false);}
}else{for(const id of ['seek','shuffle','prev','toggle','next','repeat','artPlay','trackSelect','volume','mute'])$(id).disabled=true;}
