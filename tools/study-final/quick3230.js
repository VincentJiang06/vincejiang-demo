(()=>{
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const units=all('.unit'), links=all('nav a'), search=$('#find'), jump=$('#jump');
  const modes=all('[data-mode]');
  const norm=s=>s.toLowerCase().replace(/[\s·\-–]/gu,'').replaceAll('＊','*').replaceAll('∗','*');
  const index=units.map(unit=>({
    unit, title:norm(unit.id+' '+unit.querySelector('header').textContent),
    topics:[...unit.querySelectorAll('.topic')].map(el=>({
      el, heading:norm(el.querySelector('h3').textContent),
      overview:norm((el.querySelector('ul')||el).textContent),
      methods:[...el.querySelectorAll('.method')].map(panel=>({panel,text:norm(panel.textContent)}))
    }))
  }));
  let active;
  function sync(){
    const visible=units.filter(u=>!u.hidden);
    const now=(visible.filter(u=>u.getBoundingClientRect().top<=140).pop()||visible[0])?.id||'top';
    if(now===active)return;
    active=now;
    for(const link of links){
      if(link.hash==='#'+now)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    jump.value=now;
  }
  function filter(toTop=true){
    const q=norm(search.value).replace(/^l([1-9])$/,'l0$1');
    const view=document.body.dataset.view;
    let count=0;
    for(const {unit,title,topics} of index){
      let shown=0;
      for(const {el,heading,overview,methods} of topics){
        const match=title.includes(q)||heading.includes(q);
        const showOverview=view!=='steps'||unit.id==='cost'||unit.classList.contains('study-extra');
        let hasMethod=false;
        for(const {panel,text} of methods){
          const hit=text.includes(q);
          panel.hidden=!(match||hit);
          panel.open=view!=='quick'||Boolean(q&&hit);
          if(!panel.hidden)hasMethod=true;
        }
        el.hidden=!(hasMethod||(showOverview&&(match||overview.includes(q))));
        if(!el.hidden)shown++;
      }
      unit.hidden=shown===0;
      count+=shown;
    }
    $('#status').hidden=!q;
    $('#status span').textContent=count?'找到 '+count+' 个主题':'没有匹配的主题，试试其他关键词。';
    if(toTop)window.scrollTo(0,0);
    sync();
  }
  function setMode(mode,initial=false){
    if(!modes.some(button=>button.dataset.mode===mode))mode='quick';
    document.body.dataset.view=mode;
    for(const button of modes)button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
    if(!initial){
      const url=new URL(location.href);
      if(mode==='quick')url.searchParams.delete('view');
      else url.searchParams.set('view',mode);
      url.hash='';
      history.replaceState(null,'',url);
    }
    filter(!initial);
  }
  function reset(){if(search.value){search.value='';filter();}}
  search.addEventListener('input',()=>filter());
  for(const button of modes)button.onclick=()=>setMode(button.dataset.mode);
  $('#clear').onclick=()=>{reset();search.focus()};
  for(const button of all('[data-save]')){
    button.hidden=false;
    button.onclick=()=>{
      const svg=button.closest('figure').querySelector('.net-wide').cloneNode(true);
      svg.removeAttribute('class');
      const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));
      const a=document.createElement('a');
      a.href=url; a.download='CSCI3230-'+button.dataset.save.toUpperCase()+'.svg';
      a.click(); setTimeout(()=>URL.revokeObjectURL(url),60000);
    };
  }
  $('#print').onclick=()=>window.print();
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&document.activeElement!==search){
      e.preventDefault();search.focus();search.select();
    }
    if(e.key==='Escape'){reset();search.blur()}
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a && (!a.closest('.topic') || document.getElementById(a.hash.slice(1))?.closest('[hidden]')))reset();
  });
  jump.onchange=()=>{
    const id=jump.value;
    reset();location.hash=id;document.getElementById(id).scrollIntoView();sync();
  };
  window.addEventListener('scroll',sync,{passive:true});
  window.addEventListener('pageshow',sync);
  window.addEventListener('hashchange',sync);
  setMode(new URL(location.href).searchParams.get('view'),true);
  const target=document.getElementById(location.hash.slice(1));
  if(target?.matches('.method'))target.open=true;
  if(target)target.scrollIntoView();
})();
