for(const player of document.querySelectorAll('[data-od-player]')){
  const shell=player.closest('[data-od-shell]');
  const button=player.querySelector('[data-od-activate]');
  const note=player.querySelector('[data-od-player-note]');
  const backup=player.closest('.od-watch')?.querySelector('[data-od-video-link]');
  const source=new URL(player.dataset.embed);
  if(!shell || !button || !note || source.origin!=='https://open.spotify.com' ||
     !/^\/embed\/episode\/[A-Za-z0-9]{22}\/video$/.test(source.pathname)) continue;
  // Spotify paints a ~616 px video canvas even inside much narrower frames.
  // Only instantiate its frame when the actual container can show the full width.
  const minWidth=640;
  let frame;
  function fit(){
    const wide=shell.clientWidth>=minWidth;
    if(!wide && frame){
      const inFrame=document.activeElement===frame;
      player.replaceChildren(note,button);
      frame=undefined;
      if(inFrame) backup?.focus();
    }
    player.hidden=!wide;
  }
  fit();
  if(typeof ResizeObserver==='function') new ResizeObserver(fit).observe(shell);
  else window.addEventListener('resize',fit,{passive:true});
  button.addEventListener('click',()=>{
    if(shell.clientWidth<minWidth || frame) return;
    frame=document.createElement('iframe');
    frame.title=player.dataset.title;
    frame.src=source.href;
    frame.allow='encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    player.replaceChildren(frame);
    frame.focus();
  });
}
