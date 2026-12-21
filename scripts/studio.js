(() => {
 const section=document.getElementById('capabilities');
 const items=[...section.querySelectorAll('article[data-cap]')];
 const menu=document.createElement('div');
 menu.className='service-picker';
 menu.setAttribute('role','group');
 menu.setAttribute('aria-label','Choose a service');
 section.querySelector('.sxv42-intro').after(menu);
 const mobile=matchMedia('(max-width:767px)');
 const labels=['Paid media','SEO','Social','Web','AI','Creative'];
 function select(index){
   items.forEach((item,i)=>{
     item.hidden=mobile.matches && i!==index;
     menu.children[i].setAttribute('aria-pressed',String(index===i));
   });
   window.ScrollTrigger?.refresh();
 }
 items.forEach((item,i)=>{
   const button=document.createElement('button');
   button.type='button';
   button.textContent=labels[i];
   item.id='service-panel-'+i;
   button.setAttribute('aria-controls',item.id);
   button.onclick=()=>select(i);
   menu.append(button);
 });
 mobile.addEventListener('change',()=>select(0));
 select(0);
 const diagnostic=document.querySelector('#growth-diagnostic');
 const link=diagnostic.querySelector('a');
 function update(){
   const selected=diagnostic.querySelector('details[open] summary');
   link.href='/growth-diagnostic/'+(selected?'?challenge='+encodeURIComponent(selected.textContent.trim()):'');
 }
 diagnostic.addEventListener('toggle',update,true);
 update();
})();