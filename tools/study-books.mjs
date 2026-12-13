import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import MarkdownIt from 'markdown-it';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import {BASE,esc} from './study.mjs';
import {appearanceControl,appearanceStyle} from './study-appearance.mjs';
import {osReader} from './study-final/books/3150/reader.mjs';
import {metadata} from './seo.mjs';

const read = name=>readFileSync(new URL(name,import.meta.url),'utf8');
const theme = read('../templates/study-theme.js');
const css = read('./study-final/books.css');
const script = read('./study-final/books.js');
const md = new MarkdownIt({html:false,typographer:false});
md.use(texmath,{engine:katex,delimiters:'dollars'});
for(const type of Object.keys(md.renderer.rules).filter(x=>x.startsWith('math_'))){
  md.renderer.rules[type]=(tokens,i)=>katex.renderToString(tokens[i].content,{
    displayMode:/block|double/.test(type),throwOnError:true,strict:'error',trust:false
  });
}
const render = s => md.render(s).replaceAll('<table>','<div class="scroll"><table>').replaceAll('</table>','</table></div>');

// Only empty navigation anchors survive. All other source HTML stays escaped by MarkdownIt.
md.inline.ruler.before('html_inline','lesson_anchor',(state,silent)=>{
  if(state.src[state.pos]!=='<')return false;
  const match=/^<a name="(L\d\d[AB]?(?:-P\d+)?-(?:\d+|(?:r-)?a\d+))"><\/a>/.exec(state.src.slice(state.pos));
  if(!match)return false;
  if(!silent)state.push('lesson_anchor','',0).content=match[1];
  state.pos+=match[0].length;
  return true;
});
md.renderer.rules.lesson_anchor=(tokens,i)=>'<a class="jump" id="'+tokens[i].content+'"></a>';

function renderLecture(lecture,source){
  const outline=[], sections=new Set();
  let current=lecture, n=0, parts=0;
  const text=source.replace(/^(> .*?) *\n(?=> )/gm,'$1  \n');
  const html=render(text)
    .replace(/<h([23])>(.*?)<\/h\1>/g,(_,level,content)=>{
      const title=content.replace(/<a class="jump" id="[^"]+"><\/a>/g,'');
      const part=title.match(/^(L\d\d[AB]?-P(\d+)) /);
      const page=title.match(/（p\.(\d+)(?:[–-]\d+)?）/);
      if(part){
        current=part[1];
        if(current!==lecture+'-P'+(++parts))throw Error('Out-of-order part: '+current);
      }
      const id=part?current:page?lecture+'-p'+page[1]:current+'-section'+(++n);
      if(sections.has(id)) throw Error('Repeated reading section: '+id);
      sections.add(id);
      const cls=part?'part':level==='2'?'major':'';
      if(part||page)outline.push('<a href="#'+id+'">'+title.split('【')[0]+'</a>');
      return '<h3 id="'+id+'"'+(cls?' class="'+cls+'"':'')+'>'+content+'</h3>';
    })
    .replace(/<blockquote>\n<p>(?=[^<]*?[^<])/g,'<blockquote class="meta">\n<p>')
    .replace(/<p><strong>题面<\/strong>/g,'<p class="source"><strong>题面</strong>')
    .replace(/<p><strong>解答<\/strong>([\s\S]*?)<\/p>/g,'<details class="quiz"><summary>核对自测答案</summary><p>$1</p></details>')
    .replaceAll('<div class="scroll">','<div class="scroll" tabindex="0">');
  const span=source.match(/^## 本讲核心考点$/gm)?.length;
  if(!outline.length||span!==Math.max(1,parts))throw Error('Missing lecture sections: '+lecture);
  return '<details class="outline"><summary>本讲目录</summary><div>'+outline.join('')+'</div></details>'+html;
}


const dist = './node_modules/katex/dist/';
const fontCss = () => read(dist+'katex.min.css').replace(/src:url\(fonts\/(.+?\.woff2)\)[^;}]+/g,(_,f)=>
  'src:url(data:font/woff2;base64,'+readFileSync(new URL(dist+'fonts/'+f,import.meta.url)).toString('base64')+') format("woff2")');
const labels = {learn:'精讲',papers:'真题',special:'专项',handbook:'手册'};
const files = {learn:'逐讲精讲',papers:'按讲真题',special:'专项精解',handbook:'速查手册'};
const split = text=>text.trim().split(/\n(?=## L\d\d[AB]?(?:\s|[.·、｜]))/);
const first = s=>s.split('\n')[0].replace(/^#+\s*/,'');
const lesson = s=>s.match(/L\d\d[AB]?/)?.[0];
const routes = {'3150':BASE+'final/csci3150/','3160':BASE+'CSCI3160/final/'};
export function makeBooks(code,offline=false){
  const root=fileURLToPath(new URL('./study-final/books/'+code+'/',import.meta.url));
  const names=readdirSync(root).filter(x=>x.endsWith('.md')).sort();
  const get=name=>readFileSync(join(root,name),'utf8').trim();
  const isOS=code==='3150',subject=isOS?'操作系统':'算法设计与分析';
  const kinds=isOS?['learn','papers','handbook']:Object.keys(labels);
  const path=k=>offline?files[k]+'.html':routes[code]+(k==='learn'?'':k+'/');
  const link=(k,id='')=>path(k)+(id?'#'+id:'');
  const courses=names.filter(f=>/^L\d/.test(f)).map(f=>{
    const source=get(f),id=lesson(f);
    return {id,title:first(source).split(id).pop().trim(),source:source.slice(source.indexOf('\n')).trim()};
  });
  const chapters={learn:new Map(courses.map(c=>[c.id,c.source])),special:new Map()};
  const intros={learn:isOS?'':'沿原题推演算法和证明。每讲目录可按页码跳转，L11–L20 附有可展开答案的自测题。L15 是 Johnson 选读，本册 L16–L20 对应官网第 15–19 讲。',special:'按知识点归类，同一张练习单可以出现在不同讲。题号沿用教师的 Special Exercises，解法为独立推导。Sp11 是选读。'};
  for(const k of ['papers','handbook']){
    const [summary,...parts]=split(get(files[k]+'.md'));
    intros[k]=summary.replace(/^# .*\n?/,'');
    chapters[k]=new Map(parts.map(s=>[lesson(first(s)),s.slice(s.indexOf('\n')).trim()]));
    if(parts.length!==courses.length||courses.some(c=>!chapters[k].get(c.id)))throw Error(k+' missing units '+parts.map(first));
  }
  let exercises=0;
  for(const f of names.filter(x=>x.startsWith('专项-Sp'))){
    const [intro,...questions]=split(get(f));
    const context=intro.trim().split('\n\n').slice(2).join('\n\n');
    const seen=new Set();
    const set=f.split('-')[1];

    for(const q of questions){
      const id=lesson(first(q));
      if(!chapters.learn.has(id))throw Error(first(q));
      const title=first(q).replace(/^L\d\d[AB]?\s*·\s*/,'');
      const n=Number(title.match(/^Q(\d+)/)[1]);
      const page=(set==='Sp10'&&n===6)||(set==='Sp10b'&&n>=4)?'2':set==='Sp12'&&n===5?'1–2':'1';
      const body='原题 p.'+page+(set==='Sp11'?' · 选读':'')+'\n\n'+q.slice(q.indexOf('\n')).trim();
      const setup=!seen.has(id)&&context?'\n\n'+context:'';
      seen.add(id);
      chapters.special.set(id, (chapters.special.get(id)||'')+setup+'\n\n### '+set+' · '+title+'\n\n'+body);
      exercises++;
    }
  }
  if(courses.length!==(isOS?16:22)||exercises!==(isOS?0:73))throw Error('Incomplete edition '+code+' '+courses.length+' '+exercises);
  const mathStyle=offline?'<style>'+fontCss()+'</style>':'<link rel="stylesheet" href="'+BASE+'katex/katex.min.css">';
  const appearance=offline?'<style>'+read('../templates/study-appearance.css').split('/* The books')[0].split('@media screen {')[0]+'</style>':appearanceStyle;
  const views={};
  for(const kind of kinds){
    const title=kind==='special'?'Special Exercises':kind==='handbook'?'考前 Handbook':kind==='papers'?'按讲真题':subject+'逐讲精讲';
    const subset=courses.filter(c=>chapters[kind].has(c.id));
    const description=isOS && kind==='learn'
      ? 'CSCI3150 操作系统逐讲精讲。用 16 讲、27 篇讲清进程、文件、调度、虚拟内存与并发，跟着交互算例推演线程切换与文件读取。'
      : 'CSCI'+code+' · '+subject+' · '+title+'，按讲次查找知识点、推导与实例。';
    const pdf=offline?'PDF/速查手册.pdf':'/assets/study/csci'+code+'-review.pdf';
    const meta=offline?'':metadata({title:subject+' · '+title,description,url:'https://vincejiang.com'+path(kind),image:'https://vincejiang.com/assets/og.png'});
    const home=offline?'逐讲精讲.html':BASE+'CSCI'+code+'/';
    if(isOS && kind==='learn'){
      views.learn=osReader({courses,home,path,theme,meta,appearance,mathStyle,pdf});
      continue;
    }
    const nav=kinds.map(k=>'<a href="'+path(k)+'"'+(k===kind?' aria-current="page"':'')+'>'+labels[k]+'</a>').join('');
    const table=subset.map(c=>'<a href="#'+c.id+'"><b>'+c.id+'</b><span>'+esc(c.title)+'</span></a>').join('');
    const list=subset.map(({id,title})=>{
      const other=kinds.filter(k=>k!==kind&&chapters[k].has(id)).map(k=>'<a href="'+link(k,id)+'">'+labels[k]+' ↗</a>').join('');
      const body=chapters[kind].get(id);
      let n=0;
      const html=kind==='learn'?renderLecture(id,body):render(body).replace(/<h3>/g,()=>'<h3 id="'+id+'-'+(++n)+'">');
      return '<article id="'+id+'"><div class="related"><b>'+id+'</b>'+other+'</div><h2>'+esc(title)+'</h2>'+html+'<a class="back" href="#start">回到目录 ↑</a></article>';
    }).join('');
    const count=kind==='special'?'15 份 · 73 题':kind==='papers'?subset.length+' 讲 · '+(subset.length*2)+' 个练习入口':subset.length+' 讲';
    views[kind]='<!doctype html><html lang="zh-CN" data-book="'+kind+'"><head><meta charset="utf-8"><script>'+theme+'</script><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+' · CSCI'+code+'</title>'+meta+mathStyle+appearance+'<style>'+css+'</style></head><body id="start">'+
      '<header><div><a class="brand" href="'+home+'">CSCI'+code+'</a><nav>'+nav+'</nav>'+appearanceControl+'</div></header>'+
      '<div class="layout"><aside><label for="unit">跳到讲次</label><select id="unit"><option value="start">目录</option>'+subset.map(c=>'<option value="'+c.id+'">'+c.id+' '+esc(c.title)+'</option>').join('')+'</select>'+
      '<input type="search" placeholder="搜索本册正文" aria-label="搜索本册正文"><nav aria-label="讲次">'+table+'</nav><div id="results" hidden></div></aside>'+
      '<main><div class="lead"><small>CSCI'+code+'　/　'+subject+'　/　'+count+'</small><h1>'+title+'</h1>'+render(intros[kind])+
      '<div class="actions"><a href="#'+subset[0].id+'">从 '+subset[0].id+' 开始 ↓</a><a href="'+pdf+'" download>手册 PDF</a><button type="button">打印本册</button></div></div>'+list+'</main></div><script>'+script+'</script></body></html>\n';
  }
  return {views,courses};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const {views}=makeBooks(process.argv[2],true);
  for(const [kind,html] of Object.entries(views))writeFileSync(join(process.argv[3],files[kind]+'.html'),html);
}
