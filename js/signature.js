(function(){
  var INK=[31,63,155],START=15800,DURATION=4000,SOFT=.018;
  var cv=document.getElementById('signature');
  if(!cv)return;
  var ctx=cv.getContext('2d');
  async function load(src){
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  }
  Promise.all([load('images/signature-ink.png'),load('images/signature-time.png')]).then(function(im){
    var w=im[0].naturalWidth,h=im[0].naturalHeight;
    cv.width=w;cv.height=h;
    var o=document.createElement('canvas');o.width=w;o.height=h;
    var oc=o.getContext('2d',{willReadFrequently:true});
    oc.drawImage(im[0],0,0);var a=oc.getImageData(0,0,w,h).data;
    oc.clearRect(0,0,w,h);oc.drawImage(im[1],0,0);var t=oc.getImageData(0,0,w,h).data;
    var n=w*h,alpha=new Uint8Array(n),T=new Float32Array(n);
    for(var i=0;i<n;i++){alpha[i]=a[i*4];T[i]=(t[i*4]*256+t[i*4+1])/65535}
    var frame=ctx.createImageData(w,h),d=frame.data;
    for(var j=0;j<n;j++){d[j*4]=INK[0];d[j*4+1]=INK[1];d[j*4+2]=INK[2]}
    let progress = 0, timer, frameId;
    function draw(p){
      progress = p;
      var lim=p*(1+SOFT);
      for(var k=0;k<n;k++){
        var al=alpha[k];
        if(!al){d[k*4+3]=0;continue}
        var r=(lim-T[k])/SOFT;
        d[k*4+3]=r<=0?0:r>=1?al:al*r;
      }
      ctx.putImageData(frame,0,0);
    }
    function finish() {
      clearTimeout(timer);
      cancelAnimationFrame(frameId);
      if (progress < 1) draw(1);
      document.dispatchEvent(new Event('signature-finished'));
    }

    function animate(start, duration, easing) {
      function tick() {
        const elapsed = Math.max(0, (performance.now() - start) / duration);
        if (elapsed >= 1) {
          finish();
          return;
        }
        draw(easing(elapsed));
        frameId = requestAnimationFrame(tick);
      }
      tick();
    }

    document.addEventListener('intro-start', event => {
      const start = event.detail + START;
      timer = setTimeout(() => {
        animate(start, DURATION, t => .5 - .5 * Math.cos(Math.PI * t));
      }, Math.max(0, start - performance.now()));
    }, { once: true });

    document.addEventListener('intro-skip', event => {
      clearTimeout(timer);
      cancelAnimationFrame(frameId);
      const from = progress;
      animate(performance.now(), event.detail, t => 1 - (1 - from) * (1 - t) ** 2);
    }, { once: true });

    document.addEventListener('signature-finish', finish, { once: true });
    document.dispatchEvent(new Event('signature-ready'));
  }).catch(error => console.error('Signature could not load.', error));
})();
