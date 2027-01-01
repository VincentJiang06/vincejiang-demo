import {FeedbackState} from './feedback-state.mjs';
import {safeArtwork, fillInline, fillKicker, rumorClass} from './media.mjs';
// 标题等短字段仍用 textContent；正文经本地 renderer 装配，外部 URL 仅允许 HTTPS。
const MARK='/groks.svg';
let catalog;
const feedback=new FeedbackState();
let activeFilter='all';
let search='';
let timer;
const $=s=>document.querySelector(s);
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function link(text,href,cls){const a=el('a',cls,text);a.href=href;return a;}
function safeURL(value){try{const u=new URL(value);return u.protocol==='https:'?u.href:null;}catch{return null;}}
function toast(s){const node=$('#toast');node.textContent=s;node.classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>node.classList.remove('visible'),4000);}
const KIND={
 models:{label:'模型动态',unit:'条',index:'01',sub:'模型与评测简报。保留来源，事实以所链原文为准。'},
 cuhk:{label:'CUHK info',unit:'条',index:'03',sub:'港中大沙田本部，工程学院与计算机科学与工程学系。'},
 suanming:{label:'算命大师',unit:'则',index:'02',sub:'每日一则面向读者的文字。不是预测，也不构成投资、医疗或法律建议。'},
 hn:{label:'每日精读',unit:'篇',index:'',sub:'十个阅读入口，保留证据、争议与判断。'},
 music:{label:'每周歌单',unit:'首',index:'',sub:'以华语为主，也给陌生的声音留一个位置。'}
};
const BOARD=['models','suanming','cuhk'];
function published(){return catalog.editions.filter(e=>KIND[e.kind]);}
function latest(kind){return published().filter(e=>e.kind===kind).sort((a,b)=>b.date.localeCompare(a.date))[0];}
function rich(tag,cls,text,highlight){const n=el(tag,cls);fillInline(n,text,{highlight:!!highlight});return n;}
function heading(title,sub){const wrap=el('header','page-head');wrap.append(el('h1','',title));if(sub)wrap.append(rich('p','dek',sub,false));return wrap;}
function dateLink(edition){const a=link('',`#edition/${edition.id}`,'desk-date');const time=el('time','',edition.date);time.dateTime=edition.date;a.append(time);a.setAttribute('aria-label',`${edition.date} 的全文`);return a;}
function editionList(editions){
 const ul=el('ul','edition-list');
 for(const e of editions){
  const meta=KIND[e.kind];const li=el('li');const a=link('',`#edition/${e.id}`,'edition-link');
  a.append(el('time','edition-date',e.date),el('span','edition-kind',meta.label),el('span','edition-title',e.title),el('span','edition-count',`${e.items.length} ${meta.unit}`));
  a.querySelector('time').dateTime=e.date;li.append(a);ul.append(li);
 }
 return ul;
}
function emptyArchive(kind){
 const box=el('div','desk-empty');const img=el('img');img.src=MARK;img.width=45;img.height=45;img.alt='groks. 标记';
 const text=el('div');
 text.append(el('h2','',kind==='music'?'下一首好歌，还在路上。':'新的书签，还在整理。'),el('p','',kind==='music'?'正式歌单会出现在这里。每周日香港时间 19:00 左右，计划更新。':'正式精读会出现在这里。每日香港时间 10:00，计划更新。'));
 text.append(link('先看看内容会长什么样 →',`#edition/sample-${kind}`,'quiet-link'));
 box.append(img,text);return box;
}
function emptyDesk(){const box=el('div','desk-empty');box.append(el('h2','','还没有公开期次'),el('p','','这一栏会在有审校后的内容时更新。'));return box;}
function privacy(){
 const box=el('div','reading');
 box.append(heading('关于与隐私','groks. 公开三则简报，并保留往期精读与歌单。'));
 for(const [h,t] of [
  ['内容与来源','模型动态保留日期与来源。港中大资讯写明汇总日期，并在各条里保留原发布日期。算命大师只留下面向读者的文字，不附外部链接。往期精读与歌单仍可在归档阅读。这里不发布个人完整音乐库、原始听歌记录、账户信息或内部笔记。'],
  ['匿名反馈','点击反馈后，本浏览器会保存一个仅本站使用、90 天有效的随机匿名 Cookie，用来避免同一浏览器重复计票。点赞和点踩互斥，爱心可以单独选择，再点一次可撤回。它不验证身份，也不能阻止清理 Cookie 或换设备重复投票。'],
  ['存储与防刷','服务器保存随机浏览器标识、条目编号、选择和最后更新时间，不存姓名、邮箱、原始 IP 或自由文本。网络地址仅用于内存中的短时限流。Cloudflare 和现有服务器访问日志仍按基础设施原有策略处理。公开接口只提供条目汇总，不公开浏览器标识或个人投票明细。'],
  ['反馈如何被看见','反馈提交成功后立即持久化并更新计数；可见页面约每 30 秒刷新一次公共计数。它不会自动唤醒助手。后续整理时可读取累计反馈，但匿名热度不会被当成你的个人偏好。'],
  ['不想保留反馈？','重新打开对应条目，点击已选反馈即可撤回。清理 Cookie 只移除浏览器识别，不能撤回此前服务器上的匿名选择。本站不做跨站身份关联。']
 ]) box.append(el('h2','',h),el('p','prose',t));
 return box;
}
const iconPaths={up:'M7 21H3V10h4m0 0 5-7c1-1 3 0 2.5 2L14 9h5a2 2 0 0 1 2 2l-1 7a3 3 0 0 1-3 3H7V10Z',down:'M7 3H3v11h4m0 0 5 7c1 1 3 0 2.5-2L14 15h5a2 2 0 0 0 2-2l-1-7a3 3 0 0 0-3-3H7v11Z',heart:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z'};
function reactionGroup(item){
 const row=el('div','reactions feedback-control');row.setAttribute('role','group');row.setAttribute('aria-label',`对“${item.title}”的反馈`);
 for(const [type,label] of [['up','喜欢'],['down','不合适'],['heart','珍藏']]){
  const b=el('button','reaction');b.type='button';b.dataset.item=item.id;b.dataset.reaction=type;b.title=label;b.setAttribute('aria-label',`${label}：${item.title}`);b.setAttribute('aria-pressed','false');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',iconPaths[type]);svg.append(path);b.append(svg,el('span','count','—'));
  b.addEventListener('click',async()=>{
   const request=feedback.begin(item.id,type);if(!request)return;paint();
   try{const r=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(12000)});if(!r.ok)throw new Error(r.status===429?'稍微慢一点，过一会儿再试。':'暂时没有记上，请稍后重试。');feedback.complete(item.id,await r.json());toast(request.value?'已保存。':'已撤回。');}
   catch(e){feedback.rollback(item.id);toast((e instanceof TypeError||e.name==='TimeoutError')?'连接中断，未确认保存，请重试。':e.message);}finally{paint();}
  });
  row.append(b);
 }
 return row;
}
function paint(){document.querySelectorAll('.reaction').forEach(b=>{
 const data=feedback.data.items[b.dataset.item], count=b.querySelector('.count'), next=data?String(data.counts[b.dataset.reaction]||0):'—', pressed=String(!!data?.mine?.[b.dataset.reaction]);
 if(count.textContent!==next){count.textContent=next;count.classList.remove('count-changed');void count.offsetWidth;count.classList.add('count-changed');}
 if(b.getAttribute('aria-pressed')!==pressed){b.classList.remove('reaction-changed');void b.offsetWidth;b.classList.add('reaction-changed');}
 b.setAttribute('aria-pressed',pressed);const pending=feedback.pending.has(b.dataset.item);b.disabled=pending||!data;b.setAttribute('aria-busy',String(pending));
});}
async function refresh(){const token=feedback.readToken();try{const r=await fetch('/api/feedback',{cache:'no-store'});if(!r.ok)throw Error();if(feedback.applySnapshot(await r.json(),token))paint();}catch{if(!Object.keys(feedback.data.items).length){paint();toast('暂时无法读取反馈计数，请稍后重试。');}}}
function sourceLinks(item){const sources=el('div','sources');let n=0;for(const source of item.sources||[]){const url=safeURL(source.url);if(!url)continue;const a=link(source.label+' ↗',url);a.target='_blank';a.rel='noopener noreferrer';sources.append(a);n++;}return n?sources:null;}
function proseBlocks(parent, blocks, highlight){const prose=el('div','prose');for(const block of blocks){if(block.heading)prose.append(el('h3','',block.heading));prose.append(rich('p','',block.text,highlight));}parent.append(prose);}
function takeaway(item){if(!item.takeaway)return null;const note=el('p','takeaway');note.append(el('span','takeaway-label','判断'));note.append(rich('span','',item.takeaway,false));return note;}
function trackCard(item,i){
 const card=el('article','record-card');card.id=item.id;const details=el('details','record-details'), summary=el('summary','record-front');
 const art=el('span','record-art');art.setAttribute('aria-hidden','true');const vinyl=el('span','vinyl');vinyl.append(el('span','vinyl-label','g.'));const sleeve=el('span','record-sleeve');const fallback=el('span','cover-fallback',item.artist?.slice(0,2)||'♫');sleeve.append(fallback);
 const src=safeArtwork(item.artwork);if(src){const img=el('img');img.src=src;img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>img.remove(),{once:true});sleeve.append(img);}art.append(vinyl,sleeve);
 const copy=el('span','record-copy');copy.append(el('span','record-number',`${String(i+1).padStart(2,'0')} / ${item.category==='本期重点'?'精选':'SIDE B'}`),el('span','record-title',item.title),el('span','record-artist',item.artist||''),el('span','record-open','＋ 曲目笔记'));summary.append(art,copy);details.append(summary);
 const notes=el('div','record-notes');notes.append(el('p','track-album',`${item.album||''} · ${item.releaseDate||''}`));for(const block of item.body){if(block.heading)notes.append(el('h3','',block.heading));notes.append(rich('p','',block.text,false));}const judged=takeaway(item);if(judged)notes.append(judged);details.append(notes);card.append(details);
 const controls=el('div','record-controls'), source=item.sources[0];if(source&&safeURL(source.url)){const a=link('Apple Music ↗',source.url,'listen-link');a.target='_blank';a.rel='noopener noreferrer';controls.append(a);}controls.append(reactionGroup(item));card.append(controls);return card;
}
function piece(item,i,mode,highlight){
 const article=el('article',(mode==='lead'?'lead-piece':mode==='brief'?'brief':'piece')+rumorClass(item.category));article.id=item.id;
 if(item.category){const kick=el('p','kicker');fillKicker(kick,item.category);article.append(kick);}
 else if(mode==='piece')article.append(el('p','kicker',String(i+1).padStart(2,'0')));
 article.append(el(mode==='piece'?'h2':'h3','',item.title));
 if(item.artist)article.append(el('p','byline',`${item.artist} · ${item.album||''}`));
 if(item.releaseDate)article.append(el('p','edition-meta',`发行 ${item.releaseDate}${item.durationMs?' · '+Math.floor(item.durationMs/60000)+':'+String(Math.floor(item.durationMs/1000)%60).padStart(2,'0'):''}`));
 proseBlocks(article,item.body,highlight);const judged=takeaway(item);if(judged)article.append(judged);const sources=sourceLinks(item);if(sources)article.append(sources);article.append(reactionGroup(item));return article;
}
function letter(item, headingTag){
 const article=el('article','letter'+(headingTag?' letter-structured':''));article.id=item.id;
 if(headingTag)article.append(el(headingTag,'letter-label',item.title));
 const listed=headingTag&&item.body.length>1&&item.body.every(block=>!block.heading);
 if(listed){const ul=el('ul','letter-points');for(const block of item.body)ul.append(rich('li','',block.text,false));article.append(ul);}
 else{for(const block of item.body){if(block.heading)article.append(el('h3','',block.heading));article.append(rich('p','',block.text,false));}}
 article.append(reactionGroup(item));return article;
}
function deskHead(kind, edition, page){
 const meta=KIND[kind];const head=el('header','desk-head');const title=el(page?'h1':'h2');title.id='heading-'+kind;
 const index=el('span','desk-index',meta.index);index.setAttribute('aria-hidden','true');title.append(index,document.createTextNode(meta.label));head.append(title);
 if(edition)head.append(dateLink(edition));return head;
}
function modelInfoLink(){return link('打开完整模型动态档案 →','/model-info','quiet-link model-info-link');}
function modelsDesk(edition, page){
 const section=el('section','desk desk-models');if(!page)section.id='board-models';section.setAttribute('aria-labelledby','heading-models');section.append(deskHead('models',edition,page));
 section.append(modelInfoLink());
 if(!edition){section.append(emptyDesk());return section;}
 section.append(rich('p','dek',edition.intro,true));
 edition.items.forEach((item,i)=>section.append(piece(item,i,i===0?'lead':'brief',true)));
 if(edition.note)section.append(rich('p','boundary',edition.note,true));
 return section;
}
function suanmingCard(item,i){
 const li=el('li','gazette-item letter-card');li.id=item.id;
 const top=el('div','gazette-top');top.append(el('span','gazette-no',String(i+1).padStart(2,'0')),el('h3','',item.title));li.append(top);
 const listed=item.body.length>1&&item.body.every(block=>!block.heading);
 if(listed){const ul=el('ul','letter-points');for(const block of item.body)ul.append(rich('li','',block.text,false));li.append(ul);}
 else{for(const block of item.body){if(block.heading)li.append(el('h3','',block.heading));li.append(rich('p','letter-copy',block.text,false));}}
 li.append(reactionGroup(item));return li;
}
function suanmingDesk(edition, page){
 const section=el('section','desk desk-suanming');if(!page)section.id='board-suanming';section.setAttribute('aria-labelledby','heading-suanming');section.append(deskHead('suanming',edition,page));
 if(!edition){section.append(emptyDesk());return section;}
 const multi=edition.items.length>1;
 const repeated=edition.items.some(item=>item.body.some(block=>block.text.includes(edition.intro)));
 if(multi&&!repeated)section.append(rich('p','dek',edition.intro,false));
 if(!page){
  const list=el('ol','gazette letters');
  edition.items.forEach((item,i)=>list.append(suanmingCard(item,i)));
  section.append(list);
 }else{
  const headingTag=multi?'h2':'';
  edition.items.forEach(item=>section.append(letter(item,headingTag)));
 }
 const older=published().filter(e=>e.kind==='suanming'&&e.id!==edition.id).sort((a,b)=>b.date.localeCompare(a.date))[0];
 if(!page&&older){const a=link(older.date,`#edition/${older.id}`,'quiet-link');a.setAttribute('aria-label',`另一则 ${older.date}`);section.append(a);}
 return section;
}
function cuhkDesk(edition, page){
 const section=el('section','desk desk-cuhk');if(!page)section.id='board-cuhk';section.setAttribute('aria-labelledby','heading-cuhk');section.append(deskHead('cuhk',edition,page));
 if(!edition){section.append(emptyDesk());return section;}
 section.append(rich('p','dek',edition.intro,false));
 const list=el('ol','gazette');
 edition.items.forEach((item,i)=>{
  const li=el('li','gazette-item');li.id=item.id;const top=el('div','gazette-top');top.append(el('span','gazette-no',String(i+1).padStart(2,'0')),el('h3','',item.title));li.append(top);
  if(item.category){const kick=el('p','kicker');fillKicker(kick,item.category);li.append(kick);}
  proseBlocks(li,item.body,false);const sources=sourceLinks(item);if(sources)li.append(sources);li.append(reactionGroup(item));list.append(li);
 });
 section.append(list);if(edition.note)section.append(rich('p','boundary',edition.note,false));return section;
}
function desk(kind, edition, page){if(kind==='models')return modelsDesk(edition,page);if(kind==='suanming')return suanmingDesk(edition,page);return cuhkDesk(edition,page);}
function archiveStrip(){
 const p=el('p','archive-strip');p.append(document.createTextNode('往期精读与歌单仍在归档'));
 const hn=latest('hn'), music=latest('music');
 if(hn){p.append(document.createTextNode(' · '));p.append(link(`${hn.date} 精读`,`#edition/${hn.id}`));}
 if(music){p.append(document.createTextNode(' · '));p.append(link(`${music.date} 歌单`,`#edition/${music.id}`));}
 p.append(document.createTextNode(' · '));p.append(link('全部归档','#archive'));return p;
}
function homeModels(edition){
 const section=el('section','desk desk-models');section.id='board-models';section.setAttribute('aria-labelledby','heading-models');section.append(deskHead('models',edition,false));
 const rest=el('div','model-rest');
 section.append(modelInfoLink());
 if(!edition){section.append(emptyDesk());return {lead:section,rest};}
 section.append(rich('p','dek',edition.intro,true),piece(edition.items[0],0,'lead',true));
 edition.items.slice(1).forEach((item,i)=>rest.append(piece(item,i+1,'brief',true)));
 if(edition.note)rest.append(rich('p','boundary',edition.note,true));
 return {lead:section,rest};
}
function homeView(){
 const outer=el('div','issue');const dates=BOARD.map(kind=>latest(kind)?.date).filter(Boolean).sort();const issueDate=dates[dates.length-1]||'';
 const head=el('header','issue-head');head.append(el('p','eyebrow','公开简报 · 香港'));
 const h1=el('h1','issue-date');if(issueDate){const time=el('time','',issueDate);time.dateTime=issueDate;h1.append(time);}else h1.textContent='groks.';
 head.append(h1,el('p','dek','模型动态、港中大资讯，与一则算命大师。往期精读和歌单在归档。'));
 const jump=el('nav','issue-jump');jump.setAttribute('aria-label','本期栏目');
 for(const kind of BOARD){
  const a=link(KIND[kind].label,`#board-${kind}`);
  a.addEventListener('click',ev=>{const target=document.getElementById('board-'+kind);if(!target)return;ev.preventDefault();target.scrollIntoView();history.replaceState(null,'','#board-'+kind);});
  jump.append(a);
 }
 head.append(jump);outer.append(head);
 const models=homeModels(latest('models'));
 outer.append(models.lead,models.rest,suanmingDesk(latest('suanming'),false),cuhkDesk(latest('cuhk'),false),archiveStrip());return outer;
}
function readEdition(e){
 const meta=KIND[e.kind];const wrap=el('div',`reading reading-${e.kind}`);
 wrap.append(link('← '+meta.label,`#${e.kind}`,'quiet-link'),el('p','eyebrow',e.sample?'版式示例':`${e.date} · ${meta.label}`));
 const h1=el('h1','',e.title);wrap.append(h1);
 const repeated=e.kind==='suanming'&&e.items.some(item=>item.body.some(block=>block.text.includes(e.intro)));
 if(!repeated)wrap.append(rich('p','dek',e.intro,e.kind==='models'));
 if(e.note)wrap.append(rich('p','boundary',e.note,e.kind==='models'));
 if(e.sample)wrap.append(el('div','sample-banner','版式示例 · 以下不是实际新闻或选曲，反馈仅用于示例。'));
 if(e.items.length>1&&e.kind!=='music'){
  const toc=el('nav','toc');toc.setAttribute('aria-label','本期目录');const ol=el('ol');
  e.items.forEach(item=>{const li=el('li');const a=link(item.title,`#${item.id}`);a.addEventListener('click',ev=>{ev.preventDefault();document.getElementById(item.id)?.scrollIntoView({behavior:'smooth',block:'start'});});li.append(a);ol.append(li);});
  toc.append(ol);wrap.append(toc);
 }
 e.items.forEach((item,i)=>{
  if(e.kind==='music'){wrap.append(trackCard(item,i));return;}
  if(e.kind==='suanming'){wrap.append(letter(item,e.items.length>1?'h2':''));return;}
  wrap.append(piece(item,i,'piece',e.kind==='models'));
 });
 return wrap;
}
function columnView(kind){
 const meta=KIND[kind];const entries=published().filter(e=>e.kind===kind).sort((a,b)=>b.date.localeCompare(a.date));const wrap=el('div','column-page');
 if(!entries.length){wrap.append(heading(meta.label,meta.sub),BOARD.includes(kind)?emptyDesk():emptyArchive(kind));return wrap;}
 if(!BOARD.includes(kind)){wrap.append(heading(meta.label,meta.sub),editionList(entries));return wrap;}
 wrap.append(desk(kind,entries[0],true));
 if(entries.length>1){const older=el('section','older');older.append(el('h2','','更早'),editionList(entries.slice(1)));wrap.append(older);}
 return wrap;
}
function render(){
 if(!catalog)return;
 const raw=location.hash.slice(1)||'home';
 const boardJump=raw.startsWith('board-')&&BOARD.includes(raw.slice(6))?raw.slice(6):'';
 const path=boardJump?'home':raw;
 const view=$('#view');view.replaceChildren();
 let current=path;
 if(path.startsWith('edition/')){
  const found=[...catalog.editions,...catalog.examples].find(x=>x.id===path.slice(8));
  const e=found&&KIND[found.kind]?found:null;
  view.append(e?readEdition(e):heading('这页还没有找到','可以从归档重新打开。'));
  document.title=e?`${e.title} · groks.`:'找不到这一页 · groks.';
  current=e?e.kind:'';
 }else if(path==='home'){
  view.append(homeView());document.title='groks.';
  if(boardJump)requestAnimationFrame(()=>document.getElementById('board-'+boardJump)?.scrollIntoView());
  current='';
 }else if(path==='privacy'){view.append(privacy());document.title='关于与隐私 · groks.';}
 else if(path==='archive'){
  view.append(heading('归档','三则简报、每日精读和每周歌单都留在这里。'));
  const input=el('input','search');input.type='search';input.placeholder='搜索标题或正文';input.setAttribute('aria-label','搜索归档');input.value=search;
  const filters=el('div','filters');const results=el('div');
  const update=()=>{const entries=published().filter(e=>(activeFilter==='all'||e.kind===activeFilter)&&JSON.stringify(e).toLowerCase().includes(search.toLowerCase()));results.replaceChildren(entries.length?editionList(entries):el('p','dek','没有找到这一页，换个词试试。'));};
  input.addEventListener('input',()=>{search=input.value;update();});
  for(const [key,label] of [['all','全部'],['models','模型动态'],['cuhk','CUHK info'],['suanming','算命大师'],['hn','每日精读'],['music','每周歌单']]){
   const b=el('button','filter',label);b.type='button';b.setAttribute('aria-pressed',String(activeFilter===key));
   b.addEventListener('click',()=>{activeFilter=key;filters.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update();});
   filters.append(b);
  }
  view.append(input,filters,results);update();document.title='归档 · groks.';
 }else if(KIND[path]){view.append(columnView(path));document.title=`${KIND[path].label} · groks.`;}
 else{view.append(heading('这页还没有找到','可以从首页或归档重新打开。'));document.title='找不到这一页 · groks.';current='';}
 document.querySelectorAll('[data-nav]').forEach(a=>{a.removeAttribute('aria-current');if(current&&current===a.dataset.nav)a.setAttribute('aria-current','page');});
 paint();refresh();
}
window.addEventListener('hashchange',()=>{render();if(!location.hash.startsWith('#board-'))window.scrollTo(0,0);});
fetch('/content/index.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{catalog=data;render();}).catch(()=>{$('#view').replaceChildren(heading('这一期暂时没有打开','请刷新页面重试。内容仍会留在这里。'));});
setInterval(()=>{if(!document.hidden)refresh();},30000);
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();const content=document.getElementById('content');content.focus();content.scrollIntoView();});
