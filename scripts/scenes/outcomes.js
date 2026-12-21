
(function(){
  var root=document.querySelector(".sxrv8"); if(!root||root.dataset.ready==="1")return; root.dataset.ready="1";
  var poster=root.querySelector(".sxrv8-poster"), button=root.querySelector(".sxrv8-reveal");
  var locked=false, targetR=0, currentR=0, px=70, py=50, tx=70, ty=50;
  function setPos(e){var r=poster.getBoundingClientRect();tx=((e.clientX-r.left)/r.width)*100;ty=((e.clientY-r.top)/r.height)*100;targetR=locked?Math.max(r.width,r.height):Math.min(250,r.width*.28);poster.classList.add("is-live")}
  function enter(){if(window.innerWidth>767){poster.classList.add("is-live");targetR=locked?1200:220}}
  function leave(){if(!locked){targetR=0;poster.classList.remove("is-live")}}
  function toggle(){if(window.innerWidth<=767)return;locked=!locked;targetR=locked?Math.max(poster.clientWidth,poster.clientHeight)*1.25:220;poster.classList.add("is-live");button.textContent=locked?"CLICK TO HIDE":"HOLD / CLICK TO REVEAL"}
  poster.addEventListener("pointermove",setPos,{passive:true});poster.addEventListener("pointerenter",enter);poster.addEventListener("pointerleave",leave);poster.addEventListener("click",toggle);button.addEventListener("click",function(e){e.stopPropagation();toggle()});
  function frame(){requestAnimationFrame(frame);px+=(tx-px)*.12;py+=(ty-py)*.12;currentR+=(targetR-currentR)*.12;poster.style.setProperty("--x",px+"%");poster.style.setProperty("--y",py+"%");poster.style.setProperty("--r",currentR+"px")}
  frame();
})();
