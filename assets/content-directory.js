(() => {
  const root=document.querySelector('.directory');
  if(!root) return;
  const input=root.querySelector('#dir-query');
  const clear=root.querySelector('#dir-clear');
  const status=root.querySelector('.dir-status');
  const nav=[...root.querySelectorAll('[data-topic]')];
  const norm=s=>s.normalize('NFKC').toLowerCase().trim();
  const sections=[...root.querySelectorAll('[data-section]')].map(el=>{
    const name=el.querySelector('h2').textContent;
    const groups=[...el.querySelectorAll('.dir-group')].map(group=>({
      el:group,rows:[...group.querySelectorAll('.dir-row')].map(row=>({
        el:row,text:norm([name,group.dataset.group,row.textContent,row.dataset.terms].join(' '))
      }))
    }));
    return {el,id:el.dataset.section,groups};
  });
  let topic='', editing=false, expanded=null;
  function apply(){
    const tokens=norm(input.value).split(/\s+/).filter(Boolean);
    const search=tokens.length>0;
    if(search && !expanded) expanded=new Set([...root.querySelectorAll('details[open]')]);
    let count=0;
    for(const section of sections){
      const selected=!topic || topic===section.id;
      let sectionCount=0;
      for(const group of section.groups){
        let groupCount=0;
        for(const row of group.rows){
          const matched=selected && tokens.every(word=>row.text.includes(word));
          row.el.hidden=!matched;
          if(matched) groupCount++;
        }
        group.el.hidden=!groupCount;
        if(group.el.tagName==='DETAILS'){
          if(search) group.el.open=groupCount>0;
          else if(expanded) group.el.open=expanded.has(group.el);
        }
        sectionCount+=groupCount;
      }
      section.el.hidden=!sectionCount;count+=sectionCount;
    }
    if(!search) expanded=null;
    for(const link of nav){
      if(link.dataset.topic===topic) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
    status.textContent='显示 '+count+' 项';
    root.querySelector('.dir-empty').hidden=count!==0;
    clear.hidden=!input.value;
  }
  function readURL(){
    const u=new URL(location.href);
    input.value=u.searchParams.get('q') || '';
    const id=u.hash.replace(/^#topic-/,'');
    topic=sections.some(s=>s.id===id)?id:'';
    editing=false;apply();
  }
  function saveURL(replace){
    const u=new URL(location.href);
    if(input.value.trim()) u.searchParams.set('q',input.value.trim());
    else u.searchParams.delete('q');
    u.hash=topic?'topic-'+topic:'';
    if(u.href!==location.href) history[replace?'replaceState':'pushState'](null,'',u);
  }
  nav.forEach(link=>link.addEventListener('click',e=>{
    if(e.button!==0 || e.ctrlKey||e.metaKey||e.altKey||e.shiftKey) return;
    e.preventDefault();topic=link.dataset.topic;editing=false;saveURL(false);apply();
    const results=root.querySelector('.dir-results');
    if(results.getBoundingClientRect().top<0) results.scrollIntoView({block:'start'});
  }));
  input.addEventListener('input',()=>{saveURL(editing);editing=true;apply();});
  input.addEventListener('blur',()=>{editing=false;});
  function reset(){input.value='';editing=false;saveURL(false);apply();input.focus();}
  clear.addEventListener('click',reset);
  input.addEventListener('keydown',e=>{if(e.key==='Escape' && input.value){e.preventDefault();reset();}});
  window.addEventListener('popstate',readURL);
  window.addEventListener('hashchange',readURL);
  root.querySelector('.dir-tools').hidden=false;
  readURL();
})();
