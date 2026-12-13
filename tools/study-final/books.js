(()=>{
 const q=s=>document.querySelector(s), links=[...document.querySelectorAll('aside nav a')];
 const chapters=[...document.querySelectorAll('article')], unit=q('#unit'), input=q('input'), out=q('#results');
 unit.onchange=()=>{location.hash=unit.value;input.value='';input.oninput()};
 q('.actions button').onclick=()=>window.print();
 function current(){
   const index=chapters.findLastIndex(el=>el.getBoundingClientRect().top<148);
   unit.value=chapters[index]?.id||'start';
   links.forEach((a,i)=>a.classList.toggle('selected',i===index));
 }
 let queued=false;
 window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{current();queued=false})}},{passive:true});
 current();
 const sections=[...document.querySelectorAll('article h2, article h3')].map(h=>{
   let text=h.textContent;
   for(let s=h.nextElementSibling;s&&!s.matches('h2,h3');s=s.nextElementSibling) if(!s.classList.contains('outline'))text+=' '+s.textContent;
   const id=h.closest('article').id;
   return {title:id+' · '+h.textContent,id:h.id||id,text:(id+' '+text).toLowerCase()};
 });
 input.oninput=()=>{
   const term=input.value.trim().toLowerCase();
   out.replaceChildren();out.hidden=!term;
   q('aside nav').hidden=!!term;
   if(!term)return;
   const terms=term.split(/\s+/);
   const matches=sections.filter(s=>terms.every(t=>s.text.includes(t)));
   const inTitle=s=>terms.every(t=>s.title.toLowerCase().includes(t));
   matches.sort((a,b)=>Number(inTitle(b))-Number(inTitle(a)));
   for(const item of matches){
     const a=document.createElement('a');a.href='#'+item.id;a.textContent=item.title;out.append(a);
   }
   if(!out.childElementCount)out.textContent='本册没有匹配的内容';
 };
 input.onkeydown=e=>{if(e.key==='Enter')out.querySelector('a')?.click();if(e.key==='Escape'){input.value='';input.oninput()}};
 out.onclick=()=>{input.value='';input.oninput()};
})();
