(function(){
  var root=document.documentElement;
  // theme toggle
  var btn=document.querySelector('.theme');
  function isDark(){var t=root.getAttribute('data-theme');if(t)return t==='dark';return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches}
  if(btn){btn.addEventListener('click',function(){var n=isDark()?'light':'dark';root.setAttribute('data-theme',n);try{localStorage.setItem('theme',n)}catch(e){}})}
  // needle sweeps from where it was on the previous page
  var needle=document.querySelector('.needle');
  if(needle){
    var prev=null;try{prev=sessionStorage.getItem('needle')}catch(e){}
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var tgt=needle.getAttribute('data-pos');
    if(prev&&!reduce&&prev!==tgt){
      needle.style.transition='none';needle.style.left=prev;needle.getBoundingClientRect();
      needle.style.transition='';requestAnimationFrame(function(){needle.style.left=tgt});
    }
    try{sessionStorage.setItem('needle',tgt)}catch(e){}
  }
  // home page tuner
  var cv=document.getElementById('scope');
  if(!cv)return;
  var L=291.4e-6,Q=3.883,FS=819e3,CT=129.6;
  var slider=document.getElementById('cap'),oC=document.getElementById('oC'),oF=document.getElementById('oF'),oA=document.getElementById('oA'),stat=document.getElementById('stat'),snap=document.getElementById('snap');
  var ctx=cv.getContext('2d'),W=0,H=0,dpr=1,t0=performance.now(),reduce2=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var disp=parseFloat(slider.value);
  function resp(c){var f0=1/(2*Math.PI*Math.sqrt(L*c*1e-12));var x=FS/f0-f0/FS;return{f0:f0,a:1/Math.sqrt(1+Q*Q*x*x)}}
  function size(){dpr=window.devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
  function readout(){
    var c=parseFloat(slider.value),r=resp(c);
    oC.textContent=c.toFixed(1)+' pF';oF.textContent=(r.f0/1e3).toFixed(0)+' kHz';oA.textContent=Math.round(r.a*100)+' %';
    var d=Math.abs(r.f0-FS)/1e3;
    stat.textContent=d<14?'On station. The tank rings at the carrier, the detector opens, the 1 kHz tone comes through.':(r.a<0.3?'Far off. The tank barely responds, so the diode never opens: its dead zone swallows the signal.':'Off to one side. The station is there but weak; the detector passes only the tallest peaks.');
  }
  function draw(now){
    var t=(now-t0)/1000,c=parseFloat(slider.value);disp+= (c-disp)*0.25;
    var r=resp(disp),A=r.a;
    var cs=getComputedStyle(cv);
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#0b0907';ctx.fillRect(0,0,W,H);
    // graticule
    ctx.strokeStyle='rgba(245,189,95,.10)';ctx.lineWidth=1;ctx.beginPath();
    for(var gx=0;gx<=W;gx+=W/10){ctx.moveTo(gx,0);ctx.lineTo(gx,H)}
    for(var gy=0;gy<=H;gy+=H/6){ctx.moveTo(0,gy);ctx.lineTo(W,gy)}
    ctx.stroke();
    var yc=H*0.27,amp=H*0.155,N=Math.max(34,W/17),pad=0;
    ctx.fillStyle='#b99b70';ctx.font='600 12px "IBM Plex Sans",sans-serif';
    ctx.fillText('TP1  the tank: a station at 819 kHz',14,18);
    ctx.fillText('TP3  the detector: the sound',14,H*0.56+4);
    // TP1 carrier
    ctx.beginPath();
    for(var x=0;x<=W;x+=1){var u=x/W,env=1+0.6*Math.sin(2*Math.PI*1.4*u-t*1.3);var y=yc-A*env*amp*Math.sin(2*Math.PI*N*u-t*16);x?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    ctx.strokeStyle='#ffc86b';ctx.lineWidth=1.4;ctx.stroke();
    // envelope guides
    ctx.setLineDash([4,5]);ctx.strokeStyle='rgba(255,200,107,.35)';ctx.lineWidth=1;
    for(var s=-1;s<=1;s+=2){ctx.beginPath();for(var x2=0;x2<=W;x2+=4){var u2=x2/W,e2=1+0.6*Math.sin(2*Math.PI*1.4*u2-t*1.3),y2=yc+s*A*e2*amp;x2?ctx.lineTo(x2,y2):ctx.moveTo(x2,y2)}ctx.stroke()}
    ctx.setLineDash([]);
    // TP3
    var base=H*0.93,span=H*0.33;
    ctx.strokeStyle='rgba(255,90,60,.25)';ctx.setLineDash([2,4]);ctx.beginPath();ctx.moveTo(0,base);ctx.lineTo(W,base);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.moveTo(0,base);
    for(var x3=0;x3<=W;x3+=2){var u3=x3/W,e3=1+0.6*Math.sin(2*Math.PI*1.4*u3-t*1.3),d=Math.max(0,A*e3-0.4)*0.85;ctx.lineTo(x3,base-d*span)}
    ctx.lineTo(W,base);ctx.closePath();ctx.fillStyle='rgba(255,90,60,.18)';ctx.fill();
    ctx.beginPath();
    for(var x4=0;x4<=W;x4+=2){var u4=x4/W,e4=1+0.6*Math.sin(2*Math.PI*1.4*u4-t*1.3),d4=Math.max(0,A*e4-0.4)*0.85;x4?ctx.lineTo(x4,base-d4*span):ctx.moveTo(x4,base-d4*span)}
    ctx.strokeStyle='#ff6a4d';ctx.lineWidth=2;ctx.stroke();
    if(!reduce2)requestAnimationFrame(draw)
  }
  function start(){size();readout();if(reduce2){t0=0;draw(0)}else requestAnimationFrame(draw)}
  slider.addEventListener('input',function(){readout();if(reduce2){disp=parseFloat(slider.value);draw(0)}});
  snap.addEventListener('click',function(){slider.value=CT;readout();if(reduce2){disp=CT;draw(0)}});
  if(window.ResizeObserver)new ResizeObserver(function(){size();if(reduce2)draw(0)}).observe(cv);else window.addEventListener('resize',size);
  start();
})();
