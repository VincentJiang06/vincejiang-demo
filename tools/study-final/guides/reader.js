(() => {
  'use strict';
  const $ = (s, el=document)=>el.querySelector(s);
  const all = (s, el=document)=>Array.from(el.querySelectorAll(s));
  const id = key=>document.getElementById(key);
  const data=JSON.parse(id('bookData').textContent);
  const root=document.documentElement, bar=id('topbar');
  const prefix='csci'+data.code+':guide:v2:';
  const get=(k,def)=>{try{return JSON.parse(localStorage.getItem(prefix+k))??def}catch{return def}};
  const put=(k,v)=>{try{localStorage.setItem(prefix+k,JSON.stringify(v))}catch{toast('当前浏览器未允许保存，记录在本页有效')}};
  const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const link=(key,text,active=false)=>`<a href="#${safe(key)}"${active?' aria-current="page"':''}>${safe(text)}</a>`;
  const chapters=all('.chapter'), cards=all('.card'), byID=new Map(cards.map(q=>[q.id,q]));
  const special=id('special'), modehead=id('modehead'), sheet=id('sheet'), catalog=id('catalog'), box=id('detailBox');
  const modes={learn:'逐讲学习',digest:'只看总结',finals:'历年 Final',bank:'专项练习',exam:'限时卷',saved:'我的收藏',selection:'按筛选练习',rapid:'考前 1 小时'};
  const labels={new:'未记录',solo:'独立完成',cue:'借助提示',redo:'需要重做'};
  const original=new Map(cards.map(q=>{
    const slot=document.createComment(q.id);
    q.before(slot);
    return [q,slot];
  }));
  // Preserve existing OS stars and display choices when opening the same
  // exercise under the full guide for the first time.
  const oldSetting=(key,fallback)=>{
    if(data.code==='3150')try{return JSON.parse(localStorage.getItem(key))??fallback}catch{}
    return fallback;
  };
  const saved=get('stars',oldSetting('csci3150-26t1-exercises-v1',[])), stars=new Set(Array.isArray(saved)?saved.filter(k=>byID.has(k)):[]);
  const outcomes=new Map(Object.entries(get('outcomes',{})).filter(([key,v])=>byID.has(key)&&Object.hasOwn(labels,v)));
  const kind=q=>q.dataset.kind, desc=q=>q.dataset.label;
  const homeTitle=document.title;
  const narrowUI=matchMedia('(max-width:915px)');
  function moveUpButton(){
    const up=id('up');
    if(narrowUI.matches)$('.menubtn',bar).after(up);
    else id('toast').before(up);
  }
  moveUpButton();
  narrowUI.addEventListener('change',moveUpButton);
  let mode='init',lec=data.first,group='',visible=[],current=0,toastTimer,activePaper='',timer=null;
  const papers=Object.keys(data.papers).filter(k=>data.papers[k].kind!=='sample');
  const exams={...data.papers,...data.mocks};
  // Preserve the active drill in this tab only. Browser-wide saved questions
  // and self-assessments have a separate lifetime in localStorage.
  const loadSession=(key,def)=>{try{return JSON.parse(sessionStorage.getItem(prefix+key))??def}catch{return def}};
  const saveSession=(key,v)=>{try{sessionStorage.setItem(prefix+key,JSON.stringify(v))}catch{}};
  const timers=new Map();
  const saveTime=()=>{
    if(timer)saveSession('exam:'+activePaper,{ms:timeLeft(timer),started:timer.started,done:timer.done});
  };
  const filters=all('#filters select');
  const storedFilters=loadSession('filters',{});
  for(const el of filters){
    const v=storedFilters[el.dataset.by];
    if(v&&Array.from(el.options).some(o=>o.value===v))el.value=v;
  }
  const drill=loadSession('drill',[]);
  let selection=Array.isArray(drill)?drill.filter(k=>byID.has(k)):[];
  const byOrder=(a,b)=>+a.dataset.order-b.dataset.order;
  const searchText=e=>e.textContent.replace(/\s+/g,' ').trim();
  const dialog=el=>{if(!el.open)el.showModal()};
  const close=()=>{const modal=$('dialog[open]');if(modal)modal.close()};
  function toast(message){
    id('toast').textContent=message;id('toast').hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>id('toast').hidden=true,2400);
  }
  function place(el,focus=false){
    if(!el)return;
    if(el.tagName==='DETAILS')el.open=true;
    for(let p=el.parentElement;p;p=p.parentElement) if(p.tagName==='DETAILS')p.open=true;
    if(focus) el.focus({preventScroll:true});
    const y=el.getBoundingClientRect().top+scrollY-bar.offsetHeight-15;
    scrollTo({top:Math.max(0,y),behavior:'instant'});
  }
  function keepReadingAt(fn){
    const edge=bar.offsetHeight+12;
    const el=document.elementFromPoint(Math.floor(innerWidth*.52),edge);
    const anchor=el?.closest('p,.vector,summary,.qHeader,.stepTabs,.notetop,.chapter .cut,.card,.note');
    const y=anchor?.getBoundingClientRect().top;
    fn();
    if(anchor?.getClientRects().length) scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:'instant'});
  }
  function setLanguage(value){
    if(!['zh','bi','en'].includes(value))value='bi';
    root.dataset.sol=value;id('lan17').value=value;
    for(const b of all('[data-language]'))b.setAttribute('aria-pressed',String(value===b.dataset.language));
  }
  function compact(v){
    root.classList.toggle('compact17',v);
    for(const b of all('.mini17')){
      b.setAttribute('aria-pressed',String(v));b.textContent=v?'详细阅读':'精简阅读';
    }
  }
  function record(q){
    const marked=stars.has(q.id), status=outcomes.get(q.id)||'new', mark=$('.mark',q);
    mark.setAttribute('aria-pressed',String(marked));
    mark.setAttribute('aria-label',(marked?'取消收藏 ':'收藏 ')+desc(q));
    $('span',mark).textContent=marked?'已收藏':'收藏';
    id('nstar').textContent=stars.size;
    all('[data-result]',q).forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.result===status)));
    const row=$('.logRow[data-key="'+q.id+'"]');
    $('b',row).textContent=(marked?'★ ':'')+labels[status];row.dataset.done=status;
  }
  const paperPoints=cards.filter(q=>kind(q)==='past');
  const countPoints=items=>items.reduce((s,q)=>s+Number(q.dataset.score),0);
  function profile(){
    const key=id('byPaper').value, qs=paperPoints.filter(q=>!key||q.dataset.series===key);
    const total=countPoints(qs), editions=new Set(qs.map(q=>q.dataset.series)).size;
    const unit=data.code==='3150'?'组':'题';
    id('profileInfo').textContent=(key?data.papers[key].name:editions+' 份试卷')+'　·　'+qs.length+' '+unit+'　·　收录 '+total+' 分';
    id('distribution').innerHTML=chapters.map(ch=>{
      const selected=qs.filter(q=>q.dataset.lec===ch.dataset.lec);
      if(!selected.length)return '';
      const score=countPoints(selected), share=100*score/total;
      const refs=selected.map(q=>link(q.id,desc(q))).join('');
      return `<details class="distributionLine">
        <summary><span><b>${ch.id}</b>${safe(lectureName(ch.dataset.lec))}</span>
          <span class="weight"><i style="width:${share}%"></i></span>
          <span>${score} 分 · ${share.toFixed(1)}%</span></summary>
        <nav>${link(ch.id,'回到这一讲 ↗')}${refs}</nav></details>`;
    }).join('');
  }
  function filter(){
    const active=filters.filter(s=>s.value);
    saveSession('filters',Object.fromEntries(active.map(s=>[s.dataset.by,s.value])));
    let count=0,work=0,redo=0;
    for(const row of all('.logRow')){
      const q=byID.get(row.dataset.key);
      const matches=active.every(s=>{
        const k=s.dataset.by;
        if(k==='done')return s.value==='star'?stars.has(q.id):row.dataset.done===s.value;
        if(k==='series'&&s.value==='AI')return kind(q)==='practice';
        return q.dataset[k]===s.value;
      });
      row.hidden=!matches;
      if(matches){count++;if(outcomes.has(q.id))work++;if(outcomes.get(q.id)==='redo')redo++}
    }
    id('practiceFiltered').disabled=!count;
    id('filterCount').textContent=`${count} / ${cards.length} 题　已记录 ${work}　重做 ${redo}`;
  }
  function stage(q,n,move=false,batch=false){
    const step=Math.max(1,Math.min(4,n));
    q.dataset.stepnow=step;
    for(const el of all('[data-layer]',q))el.hidden=+el.dataset.layer>step;
    for(const b of all('[data-reveal]',q)){
      b.setAttribute('aria-pressed',String(+b.dataset.reveal===step));
      b.classList.toggle('done',+b.dataset.reveal<step);
      if(+b.dataset.reveal===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
    }
    $('.nextStep',q).hidden=step===4;
    $('.nextStep span',q).textContent=['','展开中文翻译','查看提示','查看图解与作答',''][step];
    for(const b of all('.nextActions .toQuestion,.restartOne',q))b.hidden=step===1;
    if(move)place(step===1?q:$('[data-layer="'+step+'"]',q),step!==1);
    if(!batch)reflect();
  }
  function reflect(){
    const update=(b,qs,name)=>{
      if(!b)return;
      const expanded=qs.length>0 && qs.every(q=>q.dataset.stepnow==='4');
      b.textContent=(expanded?'收起':'展开')+name;b.setAttribute('aria-expanded',String(expanded));
    };
    update(id('reveal'),visible,'解析');
    if(mode==='learn')for(const sec of all('.practice,.past',id('L'+lec))) update($('.fold',sec),all('.card',sec),'本组解析');
  }
  function fold(qs){
    const close=qs.every(q=>q.dataset.stepnow==='4');
    for(const q of qs)stage(q,close?1:4,false,true);
    reflect();
  }
  function scene(d,i){
    const frames=all(':scope > .frames > .scene',d);
    i=Math.max(0,Math.min(i,frames.length-1));
    d.dataset.sceneNow=i;
    frames.forEach((f,k)=>f.hidden=k!==i);
    all(':scope > .steps [data-scene]',d).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
    const select=$('.stepPick',d);
    if(select)select.value=i;
    all('[data-move]',d).forEach(b=>b.disabled=+b.dataset.move<0?!i:i===frames.length-1);
  }
  function timeLeft(t){
    return Math.max(0,t.ms-(t.start?Date.now()-t.start:0));
  }
  function pause(){
    if(!timer?.start)return;
    timer.ms=timeLeft(timer);timer.start=0;saveTime();
  }
  function paint(){
    if(!timer||mode!=='exam')return;
    const secs=Math.ceil(timeLeft(timer)/1000);
    if(!secs&&!timer.done){pause();timer.done=true;toast('时间到，已开放对照解析');examUI()}
    const time=[Math.floor(secs/60),secs%60].map(n=>String(n).padStart(2,'0')).join(':');
    id('clock').textContent=timer.done?'已交卷':(timer.start?'剩余 ':timer.started?'继续 ':'开始计时 ')+time;
    id('timerMini').textContent=timer.done?'已交卷':(timer.start?'Ⅱ ':'▷ ')+time;
    id('pause').hidden=!timer.start;
  }
  function questionLabel(q,label=desc(q)){
    $('.qIndex>b',q).textContent=label;
    q.setAttribute('aria-label',label);
  }
  function examUI(){
    saveTime();
    document.body.classList.toggle('sealed',!timer.done);
    if(exams[group].ids)visible.forEach((q,i)=>{
      questionLabel(q,'Q'+(i+1)+(timer.done?' · '+desc(q):''));
    });
    id('finish').hidden=timer.done;
    id('clock').disabled=timer.done;
    id('reveal').hidden=!timer.done;
    paint();
  }
  function start(){
    if(!timer||timer.done)return;
    if(!timer.start){timer.started=true;timer.start=Date.now()}
    paint();
  }
  function chooseExam(key,reset=false){
    if(!timers.has(key)||reset){
      const max=exams[key].minutes*60000;
      const past=reset?null:loadSession('exam:'+key,null);
      const keep=past&&Number.isFinite(past.ms)&&past.ms>=0&&past.ms<=max;
      timers.set(key,{ms:keep?past.ms:max,start:0,started:!!(keep&&past.started),done:!!(keep&&past.done)});
    }
    timer=timers.get(key);
    for(const [i,q] of visible.entries()){
      stage(q,1,false,true);
      const number=$('.paper18 .partLabel h4',q);
      number.dataset.original||=number.textContent;
      if(exams[key].ids)number.textContent=number.dataset.original.replace(/^.*?(?=\s*\(\d+\s+points?\))/,'Question '+(i+1));
    }
    reflect();
    examUI();
  }
  const lectureName=k=>$('.cut h1',id('L'+k)).textContent;
  function updateTOC(){
    for(const a of all('.toclink')){
      const k=a.dataset.lec;
      const target=mode==='digest'?'digest-L'+k:mode==='bank'?'bank-L'+k:'L'+k;
      a.href='#'+target;
      const active=(mode==='learn'&&lec===k)||(['digest','bank'].includes(mode)&&group==='L'+k);
      a.classList.toggle('active',active);
      if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    }
    for(const a of all('aside .analysisLink,aside .tcEntry,#sheet .analysisLink,#sheet .tcEntry')){
      const selected=a.hash==='#'+mode;
      a.classList.toggle('active',selected);
      if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    }
    const toc=$('aside .toclink.active'), rail=$('aside');
    if(toc&&rail&&rail.offsetWidth){
      const box=toc.getBoundingClientRect(),area=rail.getBoundingClientRect();
      if(box.top<area.top||box.bottom>area.bottom-2)rail.scrollTop+=box.top-area.top-rail.clientHeight*.45;
    }
    const ch=id('L'+lec);
    $('#here b').textContent='L'+lec+' · '+lectureName(lec);
    $('#here div').innerHTML=link('mind'+lec,'图解')+link($('.note',ch).id,'要点')+(+ch.dataset.final?link('f'+lec,'真题'):'')+link('p'+lec,'专项');
  }
  function getList(m,k){
    const spec=exams[k];
    if(m==='rapid')return data.rapid.map(s=>byID.get(s));
    if(m==='selection')return selection.map(k=>byID.get(k));
    if(m==='saved')return cards.filter(q=>stars.has(q.id));
    if(m==='exam'&&spec?.ids)return spec.ids.map(s=>byID.get(s));
    if(m==='exam'&&spec?.kind==='sample')return cards.filter(q=>q.dataset.series===k).sort(byOrder);
    if(m==='bank')return cards.filter(q=>kind(q)!=='past'&&(!k||q.dataset.series===k||k==='L'+q.dataset.lec));
    if(m==='finals'||m==='exam')return cards.filter(q=>kind(q)==='past'&&(!k||k===q.dataset.series||k==='L'+q.dataset.lec||(k==='core'&&data.core.includes(q.dataset.lec)))).sort(byOrder);
    return [];
  }
  function questionRoute(q){
    return ['exam','finals','bank','saved','selection','rapid'].includes(mode)&&visible.includes(q)
      ? mode+'-'+(group?group+'-':'')+q.id
      : q.id;
  }
  function showMode(){
    const k=group;
    const exam=mode==='exam',final=mode==='finals',bank=mode==='bank',digest=mode==='digest';
    let options='',message='';
    const choice=(g,title)=>link(mode+(g?'-'+g:''),title,g===k);
    const lectures=chapters.map(ch=>choice(ch.id,ch.id)).join('');
    if(final||exam){
      if(final) options+=choice('','全部')+(data.core?choice('core','本届范围'):'');
      for(const name of (exam?Object.keys(exams):papers))options+=choice(name,exams[name].name);
      const p=exams[k];
      message=p?p.info:data.scope;
      if(final){
        const groupSelect=chapters.filter(ch=>+ch.dataset.final).map(ch=>`<option value="${ch.id}"${ch.id===k?' selected':''}>${ch.id} · ${safe(lectureName(ch.dataset.lec))}</option>`);
        options+='<label>按讲次<select id="pickFinal"><option value="">全部讲次</option>'+groupSelect.join('')+'</select></label>';
      }
      if(exam) message+='　限时模式只显示英文题面，交卷后开放解析。';
    } else if(bank||digest){
      options+=choice('','全部');
      if(bank)for(const [name,p] of Object.entries(data.papers))if(p.kind==='sample')options+=choice(name,p.name);
      options+=lectures;
      if(bank){
        const samples=visible.filter(q=>kind(q)==='sample').length;
        const source=samples?`本组有 ${visible.length-samples} 道 AI 自编专项和 ${samples} 道课程样题。样题学期未核实，单独列出。`:'AI 自编题按讲次整理。';
        message=data.papers[k]?.info||source+'先看英文题面，卡住时再展开提示。';
      }else message='按讲次回顾结论与适用条件。点击讲次或要点标题可以回到完整推导。';
    } else if(mode==='selection')message='按作答记录中的筛选结果练习。还可以返回记录，单独选出需要重做的题。';
    else if(mode==='saved')message='在题面右上角点星标即可收藏。取消收藏只移除星标，保留作答记录。';
    else message='前 55 分钟只写关键判断，不必抄完答案。卡住时点提示，标记要重做的题。最后 5 分钟用清单查漏。';
    const points=countPoints(visible);
    const groups=data.code==='3150'&&(final||(exam&&!exams[k].ids));
    id('modecap').textContent='CSCI'+data.code+'　/　'+(digest?'知识点':visible.length+(groups?' 组':' 题'))+((exam||final)&&points?'　·　'+points+' 分':'');
    id('viewtitle').textContent=modes[mode]+((final||exam||bank)&&exams[k]?' · '+exams[k].name:'');
    if((bank||final||digest)&&id(k)?.matches('.chapter'))id('viewtitle').textContent+=' · '+k+' '+lectureName(k.slice(1));
    id('explain').textContent=message;
    id('chooser').innerHTML=options+link('analysis-matrix','作答记录 ↗');
    id('quiztools').hidden=!exam;
    id('reveal').hidden=digest||!visible.length;
    id('questionJump').innerHTML=digest?'':visible.length?visible.map((q,i)=>link(questionRoute(q),exam&&exams[k].ids?'Q'+(i+1):desc(q))).join(''):'<p>当前没有题目。'+link('finals','去看历年题')+'</p>';
    id('questionJump').hidden=mode==='rapid';
    if(exam)chooseExam(k);
  }
  function render(m,k=''){
    const enterSaved=m==='saved'&&mode!=='saved';
    pause(); timer=null;
    // Keep exactly one DOM instance per question, including when changing
    // from one paper to another. This preserves marks without duplicate IDs.
    for(const q of [...special.children]){
      const number=$('.paper18 .partLabel h4',q);
      if(number.dataset.original){
        number.textContent=number.dataset.original;
        questionLabel(q);
      }
      original.get(q).after(q);
    }
    mode=m;group=k;
    if(m==='learn')lec=k;
    if(m==='exam')activePaper=k;
    document.body.className=m;
    all('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===m);b.setAttribute('aria-pressed',String(b.dataset.mode===m))});
    id('hourRoute').hidden=m!=='rapid';
    id('rapid-check').hidden=m!=='rapid';
    id('analysis').hidden=m!=='analysis';
    if(m==='analysis'){filter();profile()}
    for(const el of all('.guideTopic'))el.hidden=el.id!==m;
    const learning=m==='learn'||m==='digest';
    id('chapters').hidden=!learning;
    for(const ch of chapters)ch.hidden=!learning||(m==='learn'?ch.dataset.lec!==k:!!k&&k!==ch.id);
    modehead.hidden=m==='learn'||!modes[m];
    special.hidden=learning||modehead.hidden;
    visible=m==='learn'?all('.card',id('L'+lec)):getList(m,k);
    if(!special.hidden)special.append(...visible);
    if(m==='rapid'||m==='selection'||enterSaved)for(const q of visible)stage(q,1,false,true);
    if(!modehead.hidden)showMode();
    $('.pager4').hidden=!['exam','bank','finals','rapid','saved','selection'].includes(m)||!visible.length;
    document.body.classList.toggle('withControls',!$('.pager4').hidden);
    const heading=m==='learn'?'L'+lec+' · '+lectureName(lec):m==='analysis'?'专项与 Final 对照':modes[m]?id('viewtitle').textContent:$('h1',id(m))?.textContent;
    document.title=heading?heading+' · '+homeTitle:homeTitle;
    updateTOC();reflect();current=0;sync();
  }


  // Keep English word boundaries. For example, "margin is" must not match "Gini".
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/([a-z])\s+(?=[a-z])/g,'$1|').replace(/[\s\-–—._·/]+/g,'');
  const index=[];
  function add(el,key,title,tag,filter,haystack){
    index.push({el,key,title,tag,filter,text:norm([title,key,tag,haystack,data.tutorials[key]].join(' '))});
  }
  for(const [key,paper] of Object.entries(data.mocks)){
    add(id('exam-'+key),'exam-'+key,paper.name+' · '+paper.ids.length+' 题，'+paper.minutes+' 分钟','AI 自编 · 限时卷','practice',key+' 模拟卷'+key.slice(-1));
  }
  for(const ch of chapters){
    for(const note of all('.note',ch)){
      const title=searchText($('h3',note)).replace(/^\d\d/,'');
      add(note,note.id,title,ch.id+' · '+lectureName(ch.dataset.lec),'note',data.terms[ch.dataset.lec]+' '+all(':scope > :not(.moreSteps)',note).map(searchText).join(' '));
      for(const item of all('[data-deep]',note))add(item,item.id,item.dataset.deep,ch.id+' · '+title,'note',searchText(item));
    }
    for(const lab of all('.lab4[id],.extraUnit details[id]:not([id^=pairs])',ch))add(lab,lab.id,searchText($('summary',lab)),ch.id+(lab.matches('.lab4')?' · 动手试算':' · 例题与速查'),'note',searchText(lab));
    for(const q of all('.card',ch)){
      const type=kind(q)==='past'?'past':'practice';
      const part=q.dataset.series, info=data.papers[part];
      const tag=desc(q).match(/(?:Q|[I]+[–-])(\d+[a-z]?)/i)?.[1];
      const aliases=info?[info.name,info.name.slice(0,4),tag?'Q'+tag+' 第'+tag+'题':'',part].join(' '):'AI 自编 专项';
      add(q,q.id,$('.titleZH',q).textContent,desc(q),type,aliases+' L'+q.dataset.lec+' '+q.dataset.type+' '+searchText($('.titleEN',q))+' '+searchText($('.paper18',q))+' '+searchText($('.translated',q))+' '+searchText($('.complete',q)));
    }
  }
  for(const el of all('.guideTopic')){
    const title=$('h1',el).textContent;
    add(el,el.id,title,'专题','note',searchText(el));
    for(const sub of all('.topic[id]',el))add(sub,sub.id,searchText($('h3',sub)),title,'note',searchText(sub));
  }
  let category='all',chapterOnly='';
  function search(){
    const query=id('search').value.normalize('NFKC').trim().replace(/^(?:ai\s*)?(?:模拟卷?|mock)\s*([ab])$/i,'exam-Mock$1');
    const terms=query.split(/\s+/).map(norm);
    const hits=index.filter(x=>(!chapterOnly||(x.el.dataset.lec||x.el.closest('.chapter')?.dataset.lec)===chapterOnly)&&(category==='all'||category===x.filter||(category==='star'&&stars.has(x.key)))&&terms.every(t=>x.text.includes(t)));
    if(query){
      const exact=norm(query),rank=x=>norm(x.key)===exact?0:(norm(data.tutorials[x.key]||'').includes(exact)||norm(x.title).includes(exact))?1:2;
      hits.sort((a,b)=>rank(a)-rank(b));
    }
    all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(category===b.dataset.filter)));
    id('status').textContent=(chapterOnly?'L'+chapterOnly+' · ':'')+hits.length+' 项';
    id('results').innerHTML=hits.map(x=>`<a href="#${x.key}" class="hit4"><small>${safe(x.tag)}</small><span>${safe(x.title)}</span></a>`).join('')||'<p>未找到结果。请换用讲次、题号或较短的词。</p>';
    id('results').scrollTop=0;
  }
  function find(chapter=''){
    if(document.body.classList.contains('sealed')){toast('交卷后可搜索讲解');return}
    chapterOnly=chapter;category='all';id('search').value='';
    search();dialog(catalog);id('search').focus();
  }
  function showDialog(title,html,canZoom=false){
    id('detailTitle').textContent=title;
    const content=$('.detailView',box);
    content.innerHTML=html;
    // Inline SVGs use local markers, clip paths and glyph references. Give
    // each cloned subtree its own names instead of breaking those links.
    const rename=new Map();
    for(const el of all('[id]',content)){
      const next='zoomCopy-'+rename.size;
      rename.set(el.id,next);el.id=next;
    }
    if(rename.size)for(const el of all('*',content)){
      for(const {name,value} of Array.from(el.attributes)){
        let v=value.replace(/url\(#([^)]+)\)/g,(s,k)=>rename.has(k)?'url(#'+rename.get(k)+')':s);
        if(['href','xlink:href'].includes(name)&&v.startsWith('#')&&rename.has(v.slice(1)))v='#'+rename.get(v.slice(1));
        if(['aria-labelledby','aria-describedby','aria-controls','for'].includes(name))v=v.split(' ').map(k=>rename.get(k)||k).join(' ');
        if(value!==v)el.setAttribute(name,v);
      }
    }
    if(!canZoom)all('button',content).forEach(el=>el.remove());
    box.classList.remove('fullSize');
    id('enlarge').textContent='再放大';id('enlarge').hidden=!canZoom;
    $('.detailNav',box).hidden=!canZoom;
    dialog(box);$('.detailView',box).scrollTop=0;$('.detailView',box).scrollLeft=0;
  }
  // Keep the original scale for dense labels, with an in-place overview.
  // A schematic already fitting its column gets no scrolling instruction.
  const charts=new ResizeObserver(entries=>{
    for(const {target:art} of entries){
      if(!art.clientWidth||art.classList.contains('fitArt'))continue;
      const wide=art.scrollWidth>art.clientWidth+3;
      let bar=art.nextElementSibling;
      if(!bar?.matches('.artControls'))bar=null;
      if(!wide){if(bar)bar.hidden=true;art.removeAttribute('tabindex');continue}
      if(!bar){
        bar=document.createElement('div');bar.className='artControls';
        bar.innerHTML='<span>左右滑动看图 ↔</span><button type="button" aria-pressed="false">整图</button>';
        art.after(bar);
        $('button',bar).onclick=e=>{
          e.stopPropagation();
          const fit=art.classList.toggle('fitArt');
          art.scrollLeft=0;
          e.currentTarget.textContent=fit?'原大':'整图';
          e.currentTarget.setAttribute('aria-pressed',String(fit));
          $('span',bar).textContent=fit?'已适应屏宽':'左右滑动看图 ↔';
          if(fit)art.removeAttribute('tabindex');else art.tabIndex=0;
        };
      }
      bar.hidden=false;art.tabIndex=0;
    }
  });
  for(const art of all('.art:has(>svg)'))charts.observe(art);
  let pictures=[],pic=0;
  function enlarge(fig,delta=0){
    if(fig){
      const section=fig.closest('.demo,.card,.note,.guideTopic,.lab4,.workedCase')||fig;
      pictures=all('figure.vector',section).filter(v=>!v.closest('[data-layer][hidden]'));
      if(!pictures.includes(fig))pictures=[fig];
      pic=pictures.indexOf(fig);
    }
    pic=Math.min(pictures.length-1,Math.max(0,pic+delta));
    const copy=pictures[pic].cloneNode(true);
    all('button',copy).forEach(b=>b.remove());
    all('.artControls',copy).forEach(el=>el.remove());
    copy.removeAttribute('id');
    const explain=pictures[pic].nextElementSibling;
    showDialog('图解　'+(pic+1)+' / '+pictures.length,copy.outerHTML+(explain?.matches('.explain')?explain.outerHTML:''),true);
    all('[data-skip]',box).forEach(b=>b.disabled=+b.dataset.skip===1?pic===pictures.length-1:!pic);
  }
  function locate(key){
    if(Object.hasOwn(data.old||{},key))key=data.old[key];
    if(key==='rapid-check'){
      if(mode!=='rapid')render('rapid');
      return id('rapid-check');
    }
    if(/^analysis-(match|papers|matrix|profile)$/.test(key)){
      render('analysis');
      return id(key.slice(9));
    }
    // The same item can be read in a chapter, a complete paper, a mock or
    // a filtered drill. Reloading a question must not discard that context.
    const scoped=key.match(/^(exam|bank|finals|rapid|selection|saved)-(.+)$/);
    if(scoped){
      const [,m,rest]=scoped;
      const at=rest.indexOf('-');
      const k=at<0||byID.has(rest)?'':rest.slice(0,at);
      const q=byID.get(k?rest.slice(at+1):rest);
      if(q){
        const valid=m==='exam'?Object.hasOwn(exams,k):!k||Object.hasOwn(exams,k)||id(k)?.matches('.chapter')||(k==='core'&&data.core);
        if(valid&&getList(m,k).includes(q)){
          if(mode!==m||group!==k)render(m,k);
          return q;
        }
        render('learn',q.dataset.lec);
        return q;
      }
    }
    const split=key.match(/^(learn|analysis|digest|saved|selection|bank|finals|exam|rapid)(?:-(.*))?$/);
    if(split){
      const [,m,k='']=split;
      if(m==='learn')return render(m,lec);
      if(m==='exam')return render(m,Object.hasOwn(exams,k)?k:activePaper||papers[0]);
      if(m==='digest'||m==='bank'||m==='finals')return render(m,(id(k)?.matches('.chapter')||Object.hasOwn(exams,k)||(k==='core'&&data.core))?k:'');
      return render(m);
    }
    if(['matrix','match','papers','profile'].includes(key)){render('analysis');return id(key)}
    const el=id(key);
    if(!el){
      const fallback=/^[Ll](\d\d)/.exec(key);
      return render('learn',fallback&&id('L'+fallback[1])?fallback[1]:data.first);
    }
    const section=el.closest('.guideTopic');
    if(section){if(mode!==section.id)render(section.id);return el}
    const q=el.closest('.card');
    if(q){
      if(!visible.includes(q)||mode==='digest')render('learn',q.dataset.lec);
      const layer=el.closest('[data-layer]');
      if(layer&&!document.body.classList.contains('sealed'))stage(q,+layer.dataset.layer);
      return el.getClientRects().length?el:q;
    }
    const ch=el.closest('.chapter');
    if(ch){
      if(mode!=='learn'||lec!==ch.dataset.lec)render('learn',ch.dataset.lec);
      if(ch===el)return;
      if(el.closest('.note,.deep17,.demo,.lab4,.moreSteps,.walk,.referenceFold'))compact(false);
      return el;
    }
    render('learn',data.first);
  }
  let landing=0;
  const cancelLanding=()=>landing++;
  for(const event of ['pointerdown','wheel','keydown','touchstart'])addEventListener(event,cancelLanding,{passive:true});
  function route(raw,save=true){
    const token=++landing;
    close();
    const key=byID.has(raw)?questionRoute(byID.get(raw)):raw||'L'+data.first;
    if(save && location.hash.slice(1)!==key){
      history.replaceState({y:scrollY},'');
      history.pushState(null,'','#'+encodeURIComponent(key));
    }
    const target=locate(key);
    if(target){
      place(target);
      // A mobile browser may finish loading math fonts and sizing the SVG
      // controls after the first layout. Keep a deep link at the top unless
      // the reader has already moved or interacted with the page.
      const align=()=>{
        if(landing===token&&target.getClientRects().length&&!$('dialog[open]'))place(target);
      };
      document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(align)));
    }else scrollTo({top:0,behavior:'instant'});
    sync();
  }
  function sync(){
    const y=scrollY;
    id('meter').style.width=(100*y/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';
    id('up').hidden=y<500;
    if(!$('.pager4').hidden){
      const hit=visible.findIndex(q=>q.getBoundingClientRect().bottom>bar.offsetHeight+20);
      current=hit===-1?visible.length-1:hit;
      if(!timer)id('timerMini').textContent=(current+1)+' / '+visible.length;
      if(mode==='rapid'){
        const last=current===visible.length-1;
        const checking=last&&id('rapid-check').getBoundingClientRect().top<=bar.offsetHeight+28;
        const controls=all('[data-turn]');
        controls[1].textContent=last?'核对 →':'下题 →';
        controls[1].disabled=checking;
        id('timerMini').textContent=checking?'最后 5 分钟':$('small',all('#hourRoute a')[current]).textContent;
        controls[0].disabled=!current;
        return;
      }
      $('[data-turn="1"]').textContent='下题 →';
      all('[data-turn]').forEach(b=>b.disabled=+b.dataset.turn<0?!current:current===visible.length-1);
    }
  }
  function turn(delta){
    if(mode==='rapid'&&delta===1&&current===visible.length-1)return route('rapid-check');
    if(mode==='rapid'&&delta===-1&&id('rapid-check').getBoundingClientRect().top<=bar.offsetHeight+28)return route(questionRoute(visible.at(-1)));
    if(visible[current+delta])route(questionRoute(visible[current+delta]));
  }
  function refresh(ch){
    if(!ch)return;
    const panels=all('.note .walk',ch);
    const opened=panels.every(x=>x.open);
    const button=$('.showall',ch);
    button.setAttribute('aria-expanded',String(opened));
    button.textContent=(opened?'收起':'展开')+'本讲推导 · '+panels.length;
  }
  document.addEventListener('click',e=>{
    const t=e.target;
    const a=t.closest('a[href^="#"]');
    if(a&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey){
      e.preventDefault();
      if(document.body.classList.contains('sealed')&&a.closest('#questionJump')===null&&byID.has(a.hash.slice(1)))return;
      route(decodeURIComponent(a.hash.slice(1)));return;
    }
    const b=t.closest('button');
    if(!b){
      const fig=t.closest('.vector');
      if(fig&&!fig.closest('dialog')&&!t.closest('a,select,input,label,.artControls')&&!getSelection()?.toString())enlarge(fig);
      if(t.matches('dialog')){const r=t.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)t.close()}
      return;
    }
    const q=b.closest('.card'),ch=b.closest('.chapter'),d=b.closest('.demo'),v=b.dataset;
    if(b.closest('.quickTest')){
      const test=b.closest('.quickTest'),item=b.closest('.choiceItem');
      if(item){
        const ok=item.dataset.answer===v.answerChoice, why=$('.checkLine',item);
        for(const op of all('button',item))op.setAttribute('aria-pressed',String(op===b));
        why.classList.toggle('wrong',!ok);
        $('strong',why).textContent=(ok?'正确。':'再看条件。')+'答案为 '+(item.dataset.answer==='1'?'True':'False')+'。';
        why.hidden=false;
      }else{
        for(const op of all('[data-answer-choice]',test))op.setAttribute('aria-pressed','false');
        for(const why of all('.checkLine',test))why.hidden=true;
        place(test);
      }
      const count=all('.choiceItem',test).length,done=all('.checkLine:not([hidden])',test);
      $('output',test).textContent='已答 '+done.length+' / '+count+'　答对 '+done.filter(w=>!w.classList.contains('wrong')).length;
    }
    else if('close' in v)close();
    else if(v.mode)route(v.mode==='learn'?'L'+lec:v.mode);
    else if(b.matches('.menubtn'))dialog(sheet);
    else if(b.matches('.look'))find();
    else if(b.matches('.openmethod'))find(ch.dataset.lec);
    else if(b.matches('.mini17')){compact(!root.classList.contains('compact17'));put('compact',root.classList.contains('compact17'))}
    else if(b.matches('.showall')){compact(false);const open=b.getAttribute('aria-expanded')!=='true';for(const p of all('.note .walk',ch))p.open=open;refresh(ch)}
    else if(b.matches('.mark')){
      if(stars.has(q.id))stars.delete(q.id);else stars.add(q.id);
      put('stars',[...stars]);record(q);
      if(mode==='saved'&&!stars.has(q.id)){history.replaceState(null,'','#saved');render(mode);toast('已取消收藏')}
    } else if(v.result){
      if(outcomes.get(q.id)===v.result)outcomes.delete(q.id);else outcomes.set(q.id,v.result);
      record(q);put('outcomes',Object.fromEntries(outcomes));toast(labels[outcomes.get(q.id)||'new']);
    } else if(v.language){const y=b.getBoundingClientRect().top;setLanguage(v.language);put('language',v.language);scrollBy(0,b.getBoundingClientRect().top-y)}
    else if(v.reveal)stage(q,+v.reveal,true);
    else if(b.matches('.peek'))showDialog(desc(q),$('.paper18',q).innerHTML);
    else if(b.matches('.nextStep'))stage(q,+q.dataset.stepnow+1,true);
    else if(b.matches('.restartOne'))stage(q,1,true);
    else if(b.matches('.toQuestion'))place(q);
    else if(b.matches('.fold'))fold(all('.card',b.closest('section')));
    else if(b.matches('.see17'))enlarge(b.closest('.vector'));
    else if(v.scene!==undefined)scene(d,+v.scene);
    else if(v.move)scene(d,+(d.dataset.sceneNow||0)+Number(v.move));
    else if(v.filter){category=v.filter;chapterOnly='';search()}
    else if(v.skip)enlarge(null,+v.skip);
    else if(v.turn)turn(+v.turn);
    else switch(b.id){
      case 'entry20':route('rapid');break;
      case 'practiceFiltered':
        selection=all('.logRow:not([hidden])').map(r=>r.dataset.key);
        saveSession('drill',selection);route('selection');break;
      case 'resetFilter':for(const s of all('#filters select'))s.value='';filter();break;
      case 'zoom':keepReadingAt(()=>{const large=root.classList.toggle('large');b.setAttribute('aria-pressed',String(large));put('large',large)});break;
      case 'up':scrollTo({top:0,behavior:'instant'});break;
      case 'about':dialog(id('help'));break;
      case 'reveal':fold(visible);break;
      case 'enlarge':b.textContent=box.classList.toggle('fullSize')?'适合窗口':'再放大';break;
      case 'clock':start();break;
      case 'pause':pause();paint();break;
      case 'timerMini':if(timer){timer.start?pause():start();paint()}else place(modehead);break;
      case 'reset':chooseExam(group,true);break;
      case 'finish':pause();timer.done=true;examUI();toast('已交卷，点题目下方的步骤核对作答');break;
    }
  });
  document.addEventListener('change',e=>{
    const t=e.target;
    if(t.matches('.stepPick'))scene(t.closest('.demo'),+t.value);
    if(t.matches('#filters select'))filter();
    if(t.id==='byPaper')profile();
    if(t.id==='pickFinal')route(t.value?'finals-'+t.value:'finals');
    if(t.id==='lan17')keepReadingAt(()=>{setLanguage(t.value);put('language',t.value)});
  });
  id('search').oninput=search;
  id('search').onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return;
    e.preventDefault();
    $('#results a')?.click();
  };
  document.addEventListener('toggle',e=>{if(e.target.matches('.walk'))refresh(e.target.closest('.chapter'))},true);
  document.addEventListener('keydown',e=>{
    const editing=e.target.closest('input,textarea,select,[contenteditable=true]');
    if(e.defaultPrevented||e.isComposing||editing||e.altKey)return;
    if(!$('dialog[open]')&&(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))){e.preventDefault();find();return}
    if(e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    const diff=e.key==='ArrowLeft'?-1:1;
    const d=e.target.closest('.demo');
    if(box.open&&!$('.detailNav',box).hidden){e.preventDefault();enlarge(null,diff)}
    else if(!$('dialog[open]')&&d){e.preventDefault();scene(d,+(d.dataset.sceneNow||0)+diff)}
    else if(!$('dialog[open]')&&!$('.pager4').hidden&&!e.target.closest('pre,.gridtable,.art,.katex-display')){e.preventDefault();turn(diff)}
  });
  let frame;
  addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})},{passive:true});
  addEventListener('resize',sync);
  for(const tool of all('.clothing')){
    const axes=all('select',tool),table=$('table',tool);
    const rows=Array.from(table.tBodies[0].rows);
    const redraw=()=>{
      const [i,j]=axes.map(e=>e.selectedIndex);
      const cell=rows[i].cells[j+1],hits=Number(cell.textContent);
      const condition=(n,amount)=>axes[n].selectedOptions[0].textContent+' 中占 '+hits+' / '+amount+' = '+(100*hits/amount).toFixed(2)+'%';
      $('output',tool).textContent='在真实 '+condition(0,rows[i].cells[11].textContent)+'。在预测 '+condition(1,table.tFoot.rows[0].cells[j+1].textContent)+'。';
      for(const row of table.rows)for(const td of row.cells){
        td.classList.toggle('selectedAxis',row===rows[i]||td.cellIndex===j+1);
        $('button',td)?.setAttribute('aria-pressed',String(td===cell));
      }
    };
    const bringIntoView=()=>{
      const cell=$('[aria-pressed=true]',table).parentElement, frame=table.parentElement;
      if(!frame.clientWidth)return;
      const {x,y,height,width}=frame.getBoundingClientRect(), pin=rows[0].cells[0].offsetWidth;
      const box=cell.getBoundingClientRect(),top=table.tHead.offsetHeight;
      if(box.left<x+pin||box.right>x+width)frame.scrollLeft+=box.x-x+(box.width-width-pin)/2;
      if(box.top<y+top||box.bottom>y+height)frame.scrollTop+=box.y-y+(box.height-height-top)/2;
    };
    new ResizeObserver(bringIntoView).observe(table.parentElement);
    tool.addEventListener('change',()=>{redraw();bringIntoView()});
    tool.addEventListener('click',e=>{
      const b=e.target.closest('[data-cell]');
      if(!b)return;
      b.dataset.cell.split(',').forEach((v,i)=>axes[i].selectedIndex=+v);
      redraw();bringIntoView();
    });
    redraw();
  }
  const hash=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}};
  history.scrollRestoration='manual';
  addEventListener('popstate',e=>{
    route(hash(),false);
    if(Number.isFinite(e.state?.y)){cancelLanding();scrollTo({top:e.state.y,behavior:'instant'})}
  });
  addEventListener('pagehide',pause);
  setInterval(paint,500);
  setLanguage(get('language',oldSetting('cs-sol17','bi')));
  compact(!!get('compact',false));
  if(get('large',oldSetting('cs-font',false))){root.classList.add('large');id('zoom').setAttribute('aria-pressed','true')}
  cards.forEach(record);
  for(const n of all('.note'))if($('.notetop h3',n)){
    const title=$('.notetop h3',n),a=document.createElement('a');
    a.href='#'+n.id;
    while(title.firstChild)a.append(title.firstChild);
    title.append(a);
  }
  route(hash(),false);
  root.dataset.ready='true';
})();
