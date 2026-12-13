import {readFileSync} from 'node:fs';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import katex from 'katex';
import {esc} from '../../../study.mjs';

const read = name => readFileSync(new URL(name,import.meta.url),'utf8');
const bookmarks = JSON.parse(read('bookmarks.json'));
const groups = {L00:'课程导读',L02:'系统调用',L05:'存储与设备',L07:'CPU 虚拟化',L09:'内存虚拟化',L13:'并发'};
const md = new MarkdownIt('commonmark',{
  html:false,
  highlight(code,language) {
    const lang = {c:'c',sh:'bash',asm:'x86asm'}[language];
    return lang ? hljs.highlight(code,{language:lang,ignoreIllegals:true}).value : '';
  }
}).enable('table');

// Keep dollar signs in code unchanged. Parse math before Markdown splits table cells.
const mathOrCode = /(^[ \t]*(?:`{3}|~~~)[^\n]*\n.*?^[ \t]*(?:`{3}|~~~)[ \t]*$|``[^`\n]+?``|`[^`\n]*`)|(?<!\\)\$\$(.+?)\$\$|(?<!\\)\$([^\n$]+?)\$/gms;
function renderBody(source,heading) {
  const math = [];
  const text = source.replace(mathOrCode,(match,code,display,inline)=>{
    if(code) return match;
    const html = katex.renderToString((display??inline).trim(),{
      displayMode:!!display, throwOnError:true, trust:false, strict:'ignore'
    });
    return 'OSMath'+(math.push({html,display})-1)+'End';
  });
  return md.render(text)
    .replace(/<h([3-5])>(.*?)<\/h\1>/g,(_,level,title)=>heading(Number(level)+1,title))
    .replaceAll('<table>', '<div class="scroll" tabindex="0" role="region" aria-label="数据表"><table>')
    .replaceAll('</table>', '</table></div>')
    .replaceAll('<pre>', '<pre tabindex="0">')
    .replace(/<p>OSMath(\d+)End<\/p>/g,(block,i)=>math[i].display ? '<div class="display" tabindex="0">'+math[i].html+'</div>' : block)
    .replace(/OSMath(\d+)End/g,(_,i)=>math[i].html)
    .replace(/<p>:::(counter|blocks)<\/p>/g,(_,widget)=>read(widget+'.html'));
}

const link = (id,label,cls='')=>'<a class="'+cls+'" href="#'+id+'">'+esc(label)+'</a>';
export function osReader({courses,home,path,theme,meta,appearance,mathStyle,pdf}) {
  const ids = new Set();
  function jumps(id) {
    if(ids.has(id)) throw Error('Duplicate OS section '+id);
    ids.add(id);
    return (bookmarks[id]||[]).map(alias=>'<span class="jump" id="'+alias+'"></span>').join('');
  }
  function chapter({id,title,source}) {
    const toc=[];
    const parts=source.split(/\n(?=## L\d\d(?:-P\d+)? )/);
    const body=parts.map((part,i)=>{
      const [,key,short,question]=part.match(/^## (L\d\d(?:-P\d+)?) (.+?) ｜ (.+)$/m)||[];
      const multi=parts.length>1;
      if(key!==(multi?id+'-P'+(i+1):id)) throw Error('Unexpected OS part order '+id+' '+key);
      const label=multi?'<div class="overline"><span>第 '+(i+1)+' 篇</span> '+esc(short)+'</div>':'';
      const aliases=multi?jumps(key):'';
      if(multi) toc.push(link(key,short,'partlink'));
      const content=renderBody(part.slice(part.indexOf('\n')+1),(level,html)=>{
        const text=md.utils.unescapeAll(html.replace(/<[^>]+>/g,'')).trim();
        const slug=text.replace(/[^\p{L}\p{N}_]+/gu,'-').replace(/^-|-$/g,'').replace(/^_+|_+$/g,'').slice(0,45);
        let target=key+'-'+slug;
        if(ids.has(target)) target+='-续';
        if(level===4) toc.push(link(target,text));
        return '<h'+level+' id="'+target+'">'+jumps(target)+html+
          '<a class="anchor" aria-label="本节链接" href="#'+target+'">#</a></h'+level+'>';
      });
      return '<section class="piece"'+(multi?' id="'+key+'"':'')+' data-piece="'+key+'">'+aliases+label+
        '<h3>'+esc(question)+'</h3><div class="prose">'+content+'</div></section>';
    }).join('');
    return '<article id="'+id+'">'+jumps(id)+'<div class="linehead"><h2><span>'+id+'</span>'+esc(title)+'</h2>'+
      '<div class="sources"><a href="'+path('papers')+'#'+id+'">按讲真题</a><a href="'+path('handbook')+'#'+id+'">速查手册</a></div></div>'+
      '<details class="local"><summary>本讲目录</summary><nav>'+toc.join('')+'</nav></details>'+body+'</article>';
  }
  const values = {
    THEME:theme, META:meta, APPEARANCE:appearance, MATH:mathStyle, STYLE:read('reader.css'),
    HOME:home, LEARN:path('learn'), PAPERS:path('papers'), HANDBOOK:path('handbook'), PDF:pdf,
    NAV:courses.map(({id,title})=>(groups[id]?'<div class="group">'+groups[id]+'</div>':'')+
      '<a href="#'+id+'"><b>'+id+'</b>'+esc(title)+'</a>').join(''),
    UNITS:courses.map(({id,title})=>'<option value="'+id+'">'+id+'　'+esc(title)+'</option>').join(''),
    CHAPTERS:courses.map(chapter).join(''),
    ACTIONS:read('reader.js')+'\n'+read('examples.js')
  };
  for(const id of Object.keys(bookmarks)) if(!ids.has(id)) throw Error('Unmapped OS bookmark '+id);
  return read('reader.html').replace(/%%([A-Z]+)%%/g,(_,slot)=>{
    if(!(slot in values)) throw Error('Unknown OS slot '+slot);
    return values[slot];
  });
}
