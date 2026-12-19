import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import MarkdownIt from 'markdown-it';
import katex from 'katex';
import {esc} from '../../study.mjs';

export const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
export const pad = i => String(i).padStart(2, '0');
const parser = new MarkdownIt({html:false, typographer:false});
parser.renderer.rules.table_open = () => '<div class="gridtable" tabindex="0"><table>';
parser.renderer.rules.table_close = () => '</table></div>';

// Tokenize formulas before Markdown so that absolute values, subscripts and
// stars cannot split table cells or start italic spans. Never accept raw HTML.
export function md(text) {
  const expressions = [];
  const body = text.trim().replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (_,block,inline)=>{
    const source = (block || inline).trim();
    const rendered = katex.renderToString(source,{displayMode:!!block,throwOnError:true,strict:'error',trust:false,output:'html'});
    expressions.push(rendered.replace('class="katex"',`class="katex" role="math" aria-label="${esc(source)}"`));
    return '⟦'+expressions.length+'⟧';
  });
  assert(!body.includes('$'),'Unmatched math delimiter in '+text.slice(0,160));
  // Each non-table source line is a paragraph. Preserve fenced code literally.
  let fence = false;
  const lines = body.split('\n').map(line=>{
    if(/^~~~/.test(line)) fence = !fence;
    if(fence || /^\||^ ?[-*] |^\d+\. /.test(line)) return line;
    return '\n'+line+'\n';
  });
  assert(!fence,'Unclosed code example');
  return parser.render(lines.join('\n')).replace(/⟦(\d+)⟧/g,(_,i)=>expressions[i-1]).trim();
}

export function questions(path) {
  return read(path).trim().split(/^## /m).slice(1).map(block=>{
    const [head,...rest]=block.trim().split('\n');
    const [id,lec,type,difficulty,points,title,en,ref,link]=head.split(/\s*\|\s*/);
    const [series,num] = id.split('-');
    const fields={ask:[],zh:[],hint:[],hintEn:[],trace:[],solution:[],english:[]};
    const keys={中:'zh',提:'hint',Hint:'hintEn',图:'trace',解:'solution',EN:'english'};
    let field='ask';
    for(const line of rest){
      const m=line.match(/^(中|提|Hint|图|解|EN) (.*)$/);
      if(m) field=keys[m[1]];
      fields[field].push(m?m[2]:line);
    }
    const q={id,lec,type,difficulty:+difficulty,points:+points,title,en,series,num,ref,link};
    assert(/^\d\d[AB]?$/.test(lec) && en && type && num && title && [1,2,3].includes(q.difficulty) && q.points>=0,head);
    for (const [key,lines] of Object.entries(fields)){
      assert(lines.join('').trim(),`${id} lacks ${key}`);
      if(key==='trace'){q.trace=lines.filter(Boolean);continue}
      try {q[key]=md(lines.join('\n'))} catch(e){throw Error(id+' '+key+': '+e.message)}
    }
    return q;
  });
}

export function lessons(file,extra=()=>[]) {
  return read(file).trim().split(/^# /m).slice(1).map(chapter=>{
    const [lead,...notes]=chapter.trim().split(/^## /m);
    const [head,...intro]=lead.trim().split('\n');
    const [lec,title,group]=head.split(/\s*\|\s*/);
    assert(lec && title && group && intro.length && notes.length,head);
    return {lec,title,group,intro:md(intro.join('\n')),notes:notes.map((part,i)=>{
      const [section,...lines]=part.trim().split('\n');
      const [name,source='']=section.split(/\s*\|\s*/);
      const [body,proof]=lines.join('\n').split(/^### /m);
      const [gist,...more]=body.trim().split('\n');
      const [caption,...explain]=proof?.trim().split('\n')||[];
      const refs=extra(lec,source);
      assert(gist && (refs.length || explain.length),section);
      return {name,gist:md(gist),more:md(more.join('\n')),caption,
        proof:md(explain.join('\n'))+refs.join(''),id:`n${lec}-${pad(i+1)}`};
    })};
  });
}
