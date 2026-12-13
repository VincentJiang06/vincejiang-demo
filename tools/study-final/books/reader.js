(() => {
'use strict';
const $=q=>document.querySelector(q), all=(q,b=document)=>Array.from(b.querySelectorAll(q));
const byId=k=>document.getElementById(k), one=(s,e)=>e.querySelector(s);
const articles=all('article'), anchors=all('.index nav a'), selector=$('#unit'), bar=$('#bar');
const articleLinks=articles.map(a=>all('.local a',a));
const sub=$('#sub'), now=$('#now'), contents=$('#contents'), resume=$('#resume');
const token='csci%%CODE%%-last-topic';
try {
 const mark=byId(localStorage.getItem(token)||'');
 if(mark && mark.closest('article')){
   resume.href='#'+mark.id;
   resume.textContent='继续阅读 '+mark.closest('article').id;
   resume.hidden=false;
 }
} catch {}
const docTitle=document.title;
let size=18;
try { size=Math.min(24,Math.max(15,Number(localStorage.getItem('csci%%CODE%%-font'))||18)) } catch {}
function applySize(){
 document.documentElement.style.setProperty('--reading',size+'px');
}
applySize();
for(const b of all('[data-size]')) b.addEventListener('click',()=>{
 size=Math.min(24,Math.max(15,size+Number(b.dataset.size)));
 applySize();
 try{localStorage.setItem('csci%%CODE%%-font',String(size))}catch{}
});
function jump(id) {
 const target=byId(id);
 if(!target)return;
 if (decodeURIComponent(location.hash.substring(1))!==id) location.hash=id;
 else target.scrollIntoView();
}
let index=-2,heading='',links=[],blocks=[],mod=0,ready=false,selected='';
function bring(box,node){
 if(!node||!box.clientHeight)return;
 let d=node.getBoundingClientRect(), b=box.getBoundingClientRect();
 if(d.top<b.top+8 || d.bottom>b.bottom-8) box.scrollTop+=d.top-b.top-box.clientHeight/3;
}
let remembered,locked=false;
function holdPlace(){
 if(locked)return;
 const m=$('main').getBoundingClientRect();
 const y=bar.offsetHeight+31;
 const node=document.elementFromPoint(m.left+m.width/2,y)?.closest('tr,pre,h3,h4,h5,h6,p,li,.piece,article,.cover');
 if(!node||!node.closest('main'))return;
 const r=node.getBoundingClientRect();
 remembered={node,dy:r.top-bar.offsetHeight,start:scrollY<10};
}
function resizeReading(){
 locked=true;
 clearTimeout(rt);
 rt=setTimeout(()=>{
    adapt();
    if(remembered){
      if(remembered.start)scrollTo(0,0);
      else {
        const delta=remembered.node.getBoundingClientRect().top-bar.offsetHeight-remembered.dy;
        if(Math.abs(delta)>0.9)scrollBy(0,delta);
      }
    }
    locked=false;
    schedule();
 },75)
}
const update=()=>{
 mod=0;
 holdPlace();
 const top=bar.offsetHeight+42;
 let i=articles.length-1;
 while(i>=0 && articles[i].getBoundingClientRect().top>top)i--;
 const current=Math.max(0,i), a=articles[current], aid=a.id;
 if(index!==i){
   index=i;
   selector.value=i<0?'start':aid;
   document.title=i<0?docTitle:one('h2',a).textContent.replace(aid,aid+' · ')+' ｜ CSCI%%CODE%%';
   anchors.forEach((x,j)=>{x.classList.toggle('selected',i===j);if(i===j)x.setAttribute('aria-current','location');else x.removeAttribute('aria-current')});
   bring($('.index'),anchors[i]);
   now.textContent=aid+' · '+one('h2',a).textContent.slice(aid.length);
   links=articleLinks[current].map(x=>x.cloneNode(true));
   sub.replaceChildren(...links);
   blocks=links.map(l=>byId(l.getAttribute('href').slice(1)));
   heading='';$('.outline').scrollTop=0;
 }
 const rect=a.getBoundingClientRect();
 let pos=Math.max(0,Math.min(1,(top-rect.top)/Math.max(1,rect.height-innerHeight+top)));
 $('#track div').style.transform='scaleX('+pos+')';
 let b=blocks.length-1;
 while(b>=0 && blocks[b].getBoundingClientRect().top>top)b--;
 const hid=b>=0?blocks[b].id:aid;
 if(hid!==heading){
   heading=hid; links.forEach((l,j)=>l.classList.toggle('active',j===b));
   bring($('.outline'),links[b]);
   if(i>=0 && ready){try{localStorage.setItem(token,hid)}catch{}}
 }
};
const schedule=()=>{if(!mod)mod=requestAnimationFrame(update)};
selector.addEventListener('change',()=>jump(selector.value));
$('#print').onclick=()=>window.print();
$('#showtoc').onclick=()=>{
  const tmp=one('nav',contents);
  tmp.replaceChildren(...links.map(x=>x.cloneNode(true)));
  const first=document.createElement('a');
  first.href='#'+articles[Math.max(0,index)].id;first.textContent=now.textContent;tmp.prepend(first);
  contents.showModal();contents.scrollTop=0;
};
for(const el of all('dialog')){
  one('.dismiss',el).onclick=()=>el.close();
  el.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(a){e.preventDefault();el.close();jump(a.getAttribute('href').slice(1))}
    else if(e.target===el){const r=el.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}
  });
}
const dlg=$('#search'),input=one('input',dlg),count=$('#count'),results=$('#results');
function label(t){return t.textContent.trim().replace(/#$/,'').trim()}
let idx;
function makeIndex(){
 const arr=[];
 for(const a of articles) for(const p of all('.piece',a)){
   let item;
   const group=nowLabel(a)+' · '+label(one('h3',p));
   function add(id,head){
     item={id,head,work:'',group};
     arr.push(item);
   }
   add(p.id||a.id,group);
   for(const n of one('.prose',p).children){
     if(n.matches('h4,h5,h6')) add(n.id,nowLabel(a)+' · '+label(n));
     else {
       const clean=n.cloneNode(true);
       all('.katex-html,button,svg,.widget',clean).forEach(x=>x.remove());
       item.work+=' '+clean.textContent.replace(/\s+/g,' ').trim()
     }
   }
 }
 for(const x of arr){x.full=(x.head+' '+x.group+' '+x.work).toLowerCase()}
 return arr;
}
function nowLabel(a){return a.id+' '+label(one('h2',a)).slice(a.id.length)}
function search(){
 if(!idx)idx=makeIndex();
 const key=input.value.toLowerCase().trim(), terms=key.split(/\s+/);
 results.replaceChildren();dlg.scrollTop=0;
 if(!key){count.textContent='空格分隔多个关键词，例如 %%QUERY%%。回车打开首项。';return}
 const choices=idx.filter(x=>terms.every(w=>x.full.includes(w)));
 const weight=x=>terms.filter(w=>x.head.toLowerCase().includes(w)).length;
 choices.sort((a,b)=>weight(b)-weight(a));
 count.textContent=choices.length?'找到 '+choices.length+' 处相关内容':'没有匹配内容，请换一个关键词';
 const frag=document.createDocumentFragment();
 for(const x of choices){
   const a=document.createElement('a');a.href='#'+x.id;a.textContent=x.head;
   const snippet=document.createElement('small');
   const at=Math.max(0,...terms.map(w=>x.work.toLowerCase().indexOf(w)));
   const start=Math.max(0,at-22),end=start+94;
   snippet.textContent=(start?'…':'')+x.work.slice(start,end)+(end<x.work.length?'…':'');
   a.append(snippet);frag.append(a);
 }
 results.append(frag);
}
function openSearch(){dlg.showModal(); input.focus();input.select();search()}
all('.find').forEach(b=>b.onclick=openSearch);
input.addEventListener('input',search);
input.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Enter'){e.preventDefault();one('a',results)?.click()}
 if(e.key==='ArrowDown'){e.preventDefault();one('a',results)?.focus()}
});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.defaultPrevented||document.querySelector('dialog[open]')||e.target.matches('input,select,textarea'))return;
 if((e.key==='/'&&!e.metaKey&&!e.ctrlKey)||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){e.preventDefault();openSearch()}
});
const formulas=all('.katex').filter(x=>!x.closest('.display,.katex-display'));
let rt=0;
function adapt(){
 formulas.forEach(x=>x.classList.remove('overformula'));
 const tooLong=formulas.filter(x=>x.getBoundingClientRect().width>x.closest('p,li,th,td,.prose').clientWidth-4);
 tooLong.forEach(x=>x.classList.add('overformula'));
 schedule();
}
addEventListener('resize',resizeReading);
all('[data-size]').forEach(x=>x.addEventListener('click',resizeReading));
addEventListener('scroll',schedule,{passive:true});
addEventListener('hashchange',()=>{ remembered=undefined; schedule(); });
update();
document.fonts.ready.then(()=>{
 adapt();
 const start=location.hash.slice(1);
 if(start){
   try{byId(decodeURIComponent(start))?.scrollIntoView()}catch{}
 }
 ready=true; heading='';update();
});
})();
