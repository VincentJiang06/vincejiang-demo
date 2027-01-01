// Dots 客户端共用：封面校验，以及正文行内格式（Markdown、链接与扫描高亮）。
export function safeArtwork(value){
  if(typeof value!=='string')return null;
  return /^https:\/\/is1-ssl\.mzstatic\.com\/image\/thumb\/[A-Za-z0-9_./-]+\/320x320bb\.jpg$/.test(value)&&!value.includes('/../')?value:null;
}

const ESC={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
export const escInline=value=>String(value??'').replace(/[&<>"']/g,ch=>ESC[ch]);

const CREDIBILITY=[
  ['中低 / 间接证据','cred-mid'],
  ['待核实 / 社区目击','cred-check'],
  ['低可信 / 传闻','cred-low']
];
const TOKEN=/`([^`]+)`|\*\*([^*]+)\*\*|==([^=]+)==|\[([^\]]+)\]\((https:\/\/[^)\s]+)\)|(https:\/\/[^\s<>"'（）()\[\]，。；、]+)|(^|[^\w*])\*([^*\n]+)\*(?!\*)|(^|[^A-Za-z0-9_])_([^_\n]+)_(?![A-Za-z0-9_])/g;

export function isRumorCategory(category){
  return /未证实/.test(String(category||''));
}

export function rumorClass(category){
  return isRumorCategory(category)?' rumor':'';
}

function trimUrl(raw){
  const url=String(raw||'').replace(/[.,;:!?]+$/,'');
  return {url,trail:String(raw||'').slice(url.length)};
}

export function urlLabel(url){
  try{
    const parsed=new URL(url);
    if(parsed.protocol!=='https:')return url;
    const host=parsed.hostname.replace(/^www\./,'');
    const parts=parsed.pathname.split('/').filter(Boolean);
    if(host==='x.com'||host==='twitter.com')return parts[1]==='status'?'帖文':(parts[0]?'@'+parts[0]:host);
    if(host==='huggingface.co'&&parts.length>=2)return parts.slice(0,2).join('/');
    if(host==='github.com'&&parts.length>=2)return parts.slice(0,2).join('/');
    if(!parts.length)return host;
    const path='/'+parts.join('/');
    return path.length>36?host:host+path;
  }catch{
    return url;
  }
}

function safeHref(url){
  try{
    const parsed=new URL(url);
    return parsed.protocol==='https:'?parsed.href:null;
  }catch{
    return null;
  }
}

function linkHtml(url,label){
  const href=safeHref(url);
  if(!href)return escInline(label||url);
  return `<a class="inline-source" href="${escInline(href)}" rel="noopener noreferrer" target="_blank">${escInline(label)}</a>`;
}

function mapText(html,fn){
  const parts=String(html||'').split(/(<[^>]+>)/g);
  let skip=0;
  return parts.map(part=>{
    if(part.startsWith('<')){
      if(/^<(code|a|mark|span)\b/i.test(part)&&!/\/>$/.test(part))skip++;
      else if(/^<\/(code|a|mark|span)>/i.test(part))skip=Math.max(0,skip-1);
      return part;
    }
    return skip?part:fn(part);
  }).join('');
}

function highlightText(escaped,highlight){
  if(!highlight||!escaped)return escaped;
  let html=escaped;
  for(const [label,cls] of CREDIBILITY){
    html=mapText(html,text=>text.replaceAll(label,`<span class="cred ${cls}">${label}</span>`));
  }
  html=mapText(html,text=>text.replaceAll('未获官方证实','<em class="disclaimer">未获官方证实</em>'));
  html=mapText(html,text=>text.replace(/(^|[^A-Za-z0-9])(MIT|Apache 2\.0|Apache-2\.0)(?![A-Za-z0-9])/g,'$1<span class="pill pill-license">$2</span>'));
  html=mapText(html,text=>text.replace(/Intelligence Index(?:\s*为)?\s*\d+(?:\.\d+)?/g,match=>`<mark class="metric">${match}</mark>`));
  html=mapText(html,text=>text.replace(/\d{1,3}(?:,\d{3})*(?:\.\d+)?\s*%/g,match=>`<mark class="metric">${match}</mark>`));
  html=mapText(html,text=>text.replace(/\d+(?:\.\d+)?\s*倍/g,match=>`<mark class="metric">${match}</mark>`));
  html=mapText(html,text=>text.replace(/(?<![-A-Za-z0-9.])\d+(?:\.\d+)?[BT]B?\b/g,match=>`<mark class="metric">${match}</mark>`));
  html=mapText(html,text=>text.replace(/\b(Self-Spec|Speech-to-Text|AA-WER)\b/g,'<em class="term">$1</em>'));
  html=mapText(html,text=>text.replace(/(^|[^@\w])([a-z][a-z0-9]*(?:[-/][a-z0-9.]+)+)\b/g,'$1<code>$2</code>'));
  html=mapText(html,text=>text.replace(/\b[A-Z][A-Za-z0-9]*(?:[-.][A-Za-z0-9]+)+\b/g,match=>match.length>=6&&/\d/.test(match)&&!/^(Self-Spec|Speech-to-Text)$/.test(match)?`<strong class="model-name">${match}</strong>`:match));
  return html;
}

function renderPlain(text,highlight){
  return highlightText(escInline(text),highlight);
}

function renderLead(html,highlight){
  if(!highlight)return html;
  const credAt=html.search(/<span class="cred\b/);
  if(credAt<2||credAt>180)return html;
  const lead=html.slice(0,credAt).replace(/(?:<span class="cred-keep">)?[（(\s｜|，,]*$/,'');
  if(lead.replace(/<[^>]+>/g,'').length>80)return html;
  if(lead.length<2)return html;
  if(/<(?:code|a|mark|em)\b/.test(lead))return html;
  if(/<strong(?! class="model-name")/.test(lead))return html;
  if(/^<strong class="item-lead">/.test(html))return html;
  return `<strong class="item-lead">${lead}</strong>${html.slice(lead.length)}`;
}

function keepCredParens(html,highlight){
  if(!highlight)return html;
  return html
    .replace(/（(<span class="cred\b[^"]*">[^<]*<\/span>)(）?)/g,'<span class="cred-keep">（$1$2</span>')
    .replace(/(<span class="cred\b[^"]*">[^<]*<\/span>)）(?!<\/span>)/g,'<span class="cred-keep">$1）</span>')
    .replace(/｜\s*(<span class="cred-keep">[\s\S]*?<\/span>|<span class="cred\b[^"]*">[^<]*<\/span>)/g,'<span class="cred-keep">｜ $1</span>');
}

export function renderInline(value,options={}){
  const highlight=!!options.highlight;
  const text=String(value??'');
  const token=new RegExp(TOKEN.source,'g');
  let html='';
  let last=0;
  let match;
  while((match=token.exec(text))){
    html+=renderPlain(text.slice(last,match.index),highlight);
    if(match[1]!=null){
      html+=`<code>${escInline(match[1])}</code>`;
    }else if(match[2]!=null){
      html+=`<strong>${renderInline(match[2],{...options,nested:true})}</strong>`;
    }else if(match[3]!=null){
      html+=`<mark>${renderInline(match[3],{...options,highlight:false,nested:true})}</mark>`;
    }else if(match[4]!=null){
      html+=linkHtml(match[5],match[4]);
    }else if(match[6]!=null){
      const {url,trail}=trimUrl(match[6]);
      html+=linkHtml(url,urlLabel(url))+escInline(trail);
    }else if(match[8]!=null){
      html+=escInline(match[7])+`<em>${renderInline(match[8],{...options,nested:true})}</em>`;
    }else if(match[10]!=null){
      html+=escInline(match[9])+`<em>${renderInline(match[10],{...options,nested:true})}</em>`;
    }
    last=match.index+match[0].length;
  }
  html+=renderPlain(text.slice(last),highlight);
  html=html.replace(/\*\*/g,'').replace(/\]\(https:[^)]*\)/g,'');
  html=renderLead(html,highlight);
  return options.nested?html:keepCredParens(html,highlight);
}

export function plainInline(value){
  return String(value??'')
    .replace(/`([^`]+)`/g,'$1')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g,'$1')
    .replace(/==([^=]+)==/g,'$1')
    .replace(/\*\*([^*]+)\*\*/g,'$1')
    .replace(/(^|[^\w*])\*([^*\n]+)\*(?!\*)/g,'$1$2')
    .replace(/(^|[^A-Za-z0-9_])_([^_\n]+)_(?![A-Za-z0-9_])/g,'$1$2')
    .replace(/\s+/g,' ')
    .trim();
}

function pillClass(part){
  if(/未证实/.test(part))return ' pill-rumor';
  if(/开放权重|开源/.test(part))return ' pill-open';
  if(/闭源/.test(part))return ' pill-closed';
  if(/评测|榜单/.test(part))return ' pill-eval';
  return '';
}

export function renderKicker(category){
  const text=String(category||'').trim();
  if(!text)return '';
  const rumor=isRumorCategory(text);
  const parts=text.split(/\s*·\s*/).filter(Boolean);
  return `<p class="kicker${rumor?' kicker-rumor':''}">${parts.map(part=>`<span class="pill${pillClass(part)}">${escInline(part)}</span>`).join('')}</p>`;
}

export function fillInline(node,value,options={}){
  if(!node)return node;
  const template=node.ownerDocument.createElement('template');
  template.innerHTML=renderInline(value,options);
  node.replaceChildren(template.content);
  return node;
}

export function fillKicker(node,category){
  if(!node)return node;
  const template=node.ownerDocument.createElement('template');
  template.innerHTML=renderKicker(category).replace(/^<p class="kicker[^"]*">/,'').replace(/<\/p>$/,'');
  node.classList.toggle('kicker-rumor',isRumorCategory(category));
  node.replaceChildren(template.content);
  return node;
}
