// Decorative artwork runs only while its chapter is visible.
(() => {
  const TAU = Math.PI * 2;
  function scene(selector, paint) {
    const host = document.querySelector(selector);
    if (!host) return;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    canvas.className = 'sx-atmosphere';
    host.append(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w, h, visible = false, last = -1;
    const clock = {time:0};
    function dot(x,y,r,color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x,y,r,0,TAU);
      ctx.fill();
    }
    function draw() {
      const frame = Math.floor(clock.time * (w<768 ? 18 : 30));
      if (frame === last || !w || !h) return;
      last = frame;
      ctx.clearRect(0,0,w,h);
      ctx.save();
      paint(ctx,w,h,clock.time,dot);
      ctx.restore();
    }
    const loop = gsap.to(clock,{time:120,duration:120,repeat:-1,paused:true,ease:'none',onUpdate:draw});
    function sync(){loop.paused(!visible || document.hidden || !w || !h)}
    new ResizeObserver(()=>{
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const ratio = Math.min(1.4,devicePixelRatio,1600/Math.max(w,h,1));
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      last = -1;
      draw();
      sync();
    }).observe(canvas);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(host);
    document.addEventListener('visibilitychange',sync);
  }

  // Six light trails fan out, then converge as the services come together.
  const cap = document.querySelector('#capabilities');
  const phase = {service:0,final:0};
  gsap.timeline({scrollTrigger:{trigger:cap,start:'top top',end:'bottom bottom',scrub:.3}})
    .to(phase,{service:1,duration:.07},.07)
    .to(phase,{final:1,duration:.07},.93);
  scene('.sxv42-world',(c,w,h,t,dot)=>{
    const mid = phase.service*(1-phase.final);
    const finish = phase.final;
    for (let side of [-1,1]) {
      c.save();
      c.translate(side===1?0:w,0);
      c.scale(side,1);
      const tint = side===1?'128,175,255':'222,142,255';
      for(let i=0;i<6;i++){
        const spread = i/5-.5;
        const start = (.52+spread*.65+Math.sin(t*.52+i*.34)*.045)*h;
        const end = h*(.53+spread*(.32-.30*finish)+.28*finish+.045*Math.cos(t*.63+i*.26));
        const length = w*(.31+.20*finish+.23*mid);
        const y = u => start+(end-start)*u*u*(3-2*u)+Math.sin(u*Math.PI)*h*(spread*.21+.07*Math.sin(t*.63+side+i*.3)-.24*mid);
        const line=c.createLinearGradient(0,0,length,0);
        line.addColorStop(0,'rgba('+tint+',.04)');
        line.addColorStop(.38,'rgba('+tint+',.32)');
        line.addColorStop(1,'rgba('+tint+',0)');
        c.globalAlpha = 1-mid*.66;
        c.strokeStyle=line;
        c.lineWidth=1;
        c.beginPath();
        for(let j=0;j<=48;j++)c.lineTo(j/48*length,y(j/48));
        c.stroke();
        const u=(t/6+i*.382+side*.09+1)%1;
        const x=u*length;
        c.globalAlpha*=Math.sin(u*Math.PI);
        c.shadowBlur=10;
        c.shadowColor='rgb('+tint+')';
        dot(x,y(u),2,'#f4e4ff');
        c.shadowBlur=0;
      }
      c.restore();
    }
    // Rising columns around the active mockup.
    for(let i=0;i<46;i++){
      const x=w*(.39+i*.0136);
      const top=h*(.7-i*.007+.068*Math.sin(i*.42+t)+.045*Math.cos(i*.84-t));
      c.globalAlpha=mid*(.45+.55*Math.sin(i*.17+t*.8)**2);
      const g=c.createLinearGradient(0,top,0,h*.87);
      g.addColorStop(0,'#9d88ff49');g.addColorStop(1,'#8977ff00');
      c.fillStyle=g;c.fillRect(x,top,2,h*.87-top);
      dot(x+1,top,1.55,'#cfbaffac');
    }
  });

  // Message packets moving towards the assistant.
  scene('#sphonix-cms',(c,w,h,t,dot)=>{
    for(let i=0;i<9;i++){
      const u=(t/10+i*.367)%1;
      const x=w*((i%2?1.02:.43)+(i%2?-.26:.24)*u);
      const y=h*(.19+(i%5)*.135+Math.sin(t*.63+i)*.042);
      const size=w<768?24:34+i%3*7;
      c.globalAlpha=Math.sin(u*Math.PI)*.65;
      c.strokeStyle=i%2?'#8bfbe687':'#b799ff9a';
      c.fillStyle='#9796fa14';
      c.beginPath();c.roundRect(x,y,size,size*.56,[size*.24,size*.24,size*.24,2]);c.fill();c.stroke();
      for(let k=1;k<4;k++)dot(x+k*size/4,y+size*.28,1.4,i%2?'#86ecdf':'#ccb8ff');
    }
  });

  // A grid of points lights up in sequence behind the approach artwork.
  scene('#manifesto',(c,w,h,t,dot)=>{
    const center = (t/6)%1;
    for(let i=0;i<26;i++)for(let j=0;j<14;j++){
      const x=i/26, y=j/14;
      const pulse=Math.exp(-90*(x*.68+y*.32-center)**2);
      c.globalAlpha=Math.sin(y*Math.PI)*Math.sin(x*Math.PI)*(.16+.64*pulse);
      dot(w*(.005+x*.51),h*(.31+y*.68),1+pulse,'#bdabff');
    }
  });

  // An equalizer responds to the selected diagnostic question.
  const diagnostic=document.querySelector('#growth-diagnostic');
  const signal={strength:1};
  diagnostic.addEventListener('toggle',e=>{
    if(e.target.open)gsap.fromTo(signal,{strength:2.1},{strength:1,duration:1.2,overwrite:true});
  },true);
  scene('#growth-diagnostic',(c,w,h,t,dot)=>{
    const count=w<768?52:98;
    for(let i=0;i<count;i++){
      const u=i/count;
      const v=Math.sin(u*16-t*1.57)*.42+Math.cos(u*29+t*2.094)*.23+Math.sin(u*46+t)*.18;
      const a=Math.sin(Math.PI*u);
      const x=w*u*.48, y=h*.9;
      const height=h*(.006+.069*Math.abs(v)*a*signal.strength);
      c.globalAlpha=a*.47;
      c.fillStyle='#9574ee';c.fillRect(x,y-height,1.4,height*2);
      dot(x,y-height,1.1,'#eccfff');
    }
  });
})();
