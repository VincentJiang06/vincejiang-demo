(()=>{
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const units=all('.unit'), links=all('nav a'), search=$('#find'), jump=$('#jump');
  const norm=s=>s.toLowerCase().replace(/[\s·\-–]/gu,'').replaceAll('＊','*').replaceAll('∗','*');
  const index=units.map(unit=>({
    unit, title:norm(unit.id+' '+unit.querySelector('header').textContent),
    topics:[...unit.querySelectorAll('.topic')].map(t=>[t,norm(t.textContent)])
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
  function filter(){
    const q=norm(search.value).replace(/^l([1-9])$/,'l0$1');
    let count=0;
    for(const {unit,title,topics} of index){
      let shown=0;
      for(const [topic,content] of topics){
        topic.hidden=!(title.includes(q)||content.includes(q));
        if(!topic.hidden)shown++;
      }
      unit.hidden=shown===0;
      count+=shown;
    }
    $('#status').hidden=!q;
    $('#status span').textContent=count?'找到 '+count+' 个主题':'没有匹配的主题，试试缩写或中文名。';
    window.scrollTo(0,0);
    sync();
  }
  function reset(){if(search.value){search.value='';filter();}}
  search.addEventListener('input',filter);
  $('#clear').onclick=()=>{reset();search.focus()};
  $('#print').onclick=()=>window.print();
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&document.activeElement!==search){
      e.preventDefault();search.focus();search.select();
    }
    if(e.key==='Escape'){reset();search.blur()}
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a && !a.closest('.topic'))reset();
  });
  jump.onchange=()=>{
    const id=jump.value;
    reset();location.hash=id;document.getElementById(id).scrollIntoView();sync();
  };
  window.addEventListener('scroll',sync,{passive:true});
  window.addEventListener('pageshow',sync);
  window.addEventListener('hashchange',sync);
  sync();
})();
