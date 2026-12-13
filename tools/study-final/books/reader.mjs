import {readFileSync} from 'node:fs';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import katex from 'katex';
import {esc} from '../../study.mjs';

const read = name => readFileSync(new URL(name,import.meta.url),'utf8');
const osGroups = {L00:'课程导读',L02:'系统调用',L05:'存储与设备',L07:'CPU 虚拟化',L09:'内存虚拟化',L13:'并发'};
const md = new MarkdownIt('commonmark',{
  html:false,
  highlight(code,language) {
    const lang = {c:'c',sh:'bash',asm:'x86asm'}[language];
    return lang ? hljs.highlight(code,{language:lang,ignoreIllegals:true}).value : '';
  }
}).enable('table');

// Keep dollar signs in code unchanged. Parse math before Markdown splits table cells.
const mathOrCode = /(^[ \t]*(?:`{3}|~~~)[^\n]*\n.*?^[ \t]*(?:`{3}|~~~)[ \t]*$|``[^`\n]+?``|`[^`\n]*`)|(?<!\\)\$\$(.+?)\$\$|(?<!\\)\$([^\n$]+?)\$/gms;
function renderBody(source,asset,heading) {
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
    .replace(/<p>:::(counter|blocks|binary|lcs|centers)<\/p>/g,(_,widget)=>asset(widget+'.html'))
    .replaceAll('<p>:::answer</p>', '<details class="quiz"><summary>核对自测答案</summary>')
    .replaceAll('<p>:::end</p>', '</details>');
}

const link = (id,label,cls='')=>'<a class="'+cls+'" href="#'+id+'">'+esc(label)+'</a>';
const algorithmGroups = {L00A:'计算与分析',L01:'递归与分治',L03:'贪心算法',L06:'动态规划',L11:'图算法',L17:'近似算法'};
export function lectureReader({code,offline,subject,special,courses,home,path,theme,meta,appearance,mathStyle,pdf}) {
  const os=code==='3150', groups=os?osGroups:algorithmGroups;
  const asset=name=>read(code+'/'+name);
  const map=JSON.parse(asset('bookmarks.json'));
  const bookmarks=os?map:map[offline?'local':'web'];
  const extra=suffix=>os?'':'<a href="'+path('special')+'">专项精解'+suffix+'</a>';
  const ids = new Set();
  function jumps(id) {
    if(ids.has(id)) throw Error('Duplicate reader section '+id);
    ids.add(id);
    return (bookmarks[id]||[]).map(alias=>'<span class="jump" id="'+alias+'"></span>').join('');
  }
  function chapter({id,title,source}) {
    const toc=[];
    const parts=source.split(/\n(?=## L\d\d[AB]?(?:-P\d+)? )/);
    const body=parts.map((part,i)=>{
      const [,key,short,question]=part.match(/^## (L\d\d[AB]?(?:-P\d+)?) (.+?) ｜ (.+)$/m)||[];
      const multi=parts.length>1;
      if(key!==(multi?id+'-P'+(i+1):id)) throw Error('Unexpected reader part order '+id+' '+key);
      const label=multi?'<div class="overline"><span>第 '+(i+1)+' 篇</span> '+esc(short)+'</div>':'';
      const aliases=multi?jumps(key):'';
      if(multi) toc.push(link(key,short,'partlink'));
      const content=renderBody(part.slice(part.indexOf('\n')+1),asset,(level,html)=>{
        const text=md.utils.unescapeAll(html.replace(/<[^>]+>/g,'')).trim();
        if(/OSMath\d+End/.test(text)) throw Error('Use plain text for heading links in '+key);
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
    const exercises=special.has(id)?'<a href="'+path('special')+'#'+id+'">专项精解</a>':'';
    return '<article id="'+id+'">'+jumps(id)+'<div class="linehead"><h2><span>'+id+'</span>'+esc(title)+'</h2>'+
      '<div class="sources"><a href="'+path('papers')+'#'+id+'">按讲真题</a>'+exercises+'<a href="'+path('handbook')+'#'+id+'">速查手册</a></div></div>'+
      '<details class="local"><summary>本讲目录</summary><nav>'+toc.join('')+'</nav></details>'+body+'</article>';
  }
  const slots = {
    CODE:code, SUBJECT:subject, ART:asset('cover.svg').trim(),
    ENGLISH:os?'OPERATING SYSTEMS':'DESIGN AND ANALYSIS OF ALGORITHMS',
    LEAD:os?'从终端里的一条命令，追到内核里的每一步。':
      '二分查找凭什么能丢掉半张表？最短路绕个弯，怎么反而更近？从一次选择开始，推到整个算法为什么成立。<br>L15 为 Johnson 选读，本册 L16–L20 对应课程网站第 15–19 讲。',
    COUNT:os?'16 讲 · 27 篇':'22 讲 · 10 道自测', TOTAL:courses.length,
    START:os?'L01':'L00A', BEGIN:os?'从课程概览开始':'从计算模型开始',
    EXTRA:extra(''), MORE:extra(' →'), QUERY:os?'L08 时间片':'L09 子序列',
    THEME:theme, META:meta, APPEARANCE:appearance, MATH:mathStyle, STYLE:read('reader.css')+(os?'':asset('examples.css')),
    HOME:home, LEARN:path('learn'), PAPERS:path('papers'), HANDBOOK:path('handbook'), PDF:pdf,
    NAV:courses.map(({id,title})=>(groups[id]?'<div class="group">'+groups[id]+'</div>':'')+
      '<a href="#'+id+'"><b>'+id+'</b>'+esc(title)+'</a>').join(''),
    UNITS:courses.map(({id,title})=>'<option value="'+id+'">'+id+'　'+esc(title)+'</option>').join(''),
    CHAPTERS:courses.map(chapter).join(''),
  };
  slots.ACTIONS=fill('reader.js')+'\n'+asset('examples.js');
  for(const id of Object.keys(bookmarks)) if(!ids.has(id)) throw Error('Unmapped reader bookmark '+id);
  function fill(name) {
    return read(name).replace(/%%([A-Z]+)%%/g,(_,slot)=>{
      if(!(slot in slots)) throw Error('Unknown reader slot '+slot);
      return slots[slot];
    });
  }
  return fill('reader.html');
}
