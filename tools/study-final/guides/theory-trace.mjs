import {esc} from '../../study.mjs';
import {read,md} from './content.mjs';
import {figure} from './render.mjs';
import {arrow,curve,loop,node,svg,text} from './draw.mjs';
import {automata,compileMachine,traceMachine} from './theory-automata.mjs';

// Keep the marked state and last edge in the SVG itself. This also carries
// the current position to the reader's independent zoom view.
function route(spec,edge){
  const {from,to,label,bend,labelAt}=edge,lines=label.split(' ');
  const [,x,y]=spec.nodes.find(([q])=>q===from);
  const [,a,b]=spec.nodes.find(([q])=>q===to);
  if(from===to){
    if(label==='a b')return loop(x,y,'a, b','quiet',bend>0);
    if(lines.length===1)return loop(x,y,label,'quiet',bend>0);
    return loop(x,y,lines.at(-1),'quiet',bend>0)+text(x,y-104,lines[0],'quiet',18);
  }
  const dx=a-x,dy=b-y,d=Math.hypot(dx,dy);
  const mx=(x+a)/2-dy*bend/d,my=(y+b)/2+dx*bend/d;
  const point=(cx,cy)=>{
    const scale=29/Math.hypot(mx-cx,my-cy);
    return [cx+(mx-cx)*scale,cy+(my-cy)*scale];
  };
  const [sx,sy]=point(x,y),[tx,ty]=point(a,b);
  const midX=(sx+tx+2*mx)/4,midY=(sy+ty+2*my)/4;
  const [lx,ly]=labelAt||[midX,midY+(my>y?22:-22)];
  return (bend?curve(sx,sy,mx,my,tx,ty):arrow(sx,sy,tx,ty))+text(lx,ly,label,'quiet',19,640);
}

function diagram(spec,key){
  const [,x,y]=spec.nodes[0];
  let body=arrow(x-66,y,x-29,y,'input');
  spec.edges.forEach((edge,i)=>{
    body+=`<g data-hop="${i}">${route(spec,edge)}</g>`;
  });
  for(const [name,x,y] of spec.nodes){
    const accepted=spec.accept.includes(name);
    body+=`<g data-state="${esc(name)}">${node(x,y,name,accepted?'focus':'input',accepted)}</g>`;
  }
  const image=svg(spec.title,body,spec.height||244,800,540);
  const alphabet=spec.alphabet||'ab';
  const examples=spec.examples.map(w=>`<button type="button" data-try="${esc(w)}">${esc(w||'λ')}</button>`).join('');
  return `<section data-machine="${key}" class="machineRun">${figure(spec.title,image,md(spec.note),'machineMap')}
   <form class="tryWord" aria-label="${esc(spec.title)}">
    <label><span>试一条输入　${[...alphabet].join(' / ')}，留空为 λ</span>
      <input pattern="[${alphabet}]{0,12}" maxlength="12" value="${spec.examples[0]}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
    <button type="submit">运行</button><span class="sampleWords">${examples}</span>
   </form>
   <div class="runBar">
     <button type="button" data-count="-1" aria-label="后退一次转移">‹ 上一步</button>
     <div class="runIndex"></div>
     <button type="button" data-count="1" aria-label="前进一步转移">下一步 ›</button>
     <button type="button" data-end>到结尾</button>
   </div>
   <div class="runCells" role="status"></div>
   <details class="runSteps"><summary>完整轨迹</summary><div class="gridtable" tabindex="0"></div></details>
  </section>`;
}
export function addRuns(c){
  const machines={};
  for(const [key,spec] of Object.entries(automata)){
    const q=c.qs.find(q=>q.id===key.replace(/(\d)[ab]$/,'$1'));
    if(!q)throw Error('No machine question '+key);
    q.graph=(q.graph||'')+diagram(spec,key);
    machines[key]=compileMachine(spec);
  }
  c.style=(c.style||'')+read('theory.css');
  c.script+=`;\n(()=>{const machines=${JSON.stringify(machines)};\n${traceMachine.toString()}\n${read('theory-trace.js')}\n})();`;
}
