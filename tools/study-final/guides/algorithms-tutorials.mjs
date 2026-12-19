import assert from 'node:assert/strict';
import {read,md} from './content.mjs';
import {box,node,line,arrow,path,text,svg} from './draw.mjs';

function edge([x,y],[u,v],label,tx,ty,tone='input',directed=false){
  const len=Math.hypot(u-x,v-y),dx=(u-x)*19/len,dy=(v-y)*19/len;
  return (directed?arrow:line)(x+dx,y+dy,u-dx,v-dy,tone,2.4)+text(tx,ty,label,tone,16,660);
}
const points=(vertices,labels,tones=[])=>vertices.map(([x,y],i)=>node(x,y,labels[i],tones[i]||'input',false,18,17)).join('');
const examples={
  '04'(){
    const p=[[52,47],[175,47],[175,146],[304,146]];
    return edge(p[0],p[1],1,113,32,'focus')+edge(p[1],p[2],2,190,99,'focus')+
      edge(p[0],p[2],3,101,112,'trial')+edge(p[2],p[3],4,239,130,'focus')+
      edge(p[1],p[3],5,254,90,'quiet')+points(p,'ABCD')+text(180,191,'AC 闭环，CD 才能接到 D','focus',16);
  },
  '08'(){
    return ['(AB) C','A (BC)'].map((name,i)=>{
      const tone=i?'quiet':'focus',x=92+176*i;
      return box(x,29,145,36,name,tone,17)+arrow(x,47,x,76,tone)+
        box(x,95,145,36,i?'BC   30 × 60':'AB   10 × 5',tone,17)+arrow(x,114,x,138,tone)+
        box(x,168,151,56,i?['9 000 + 18 000','= 27 000']:['1 500 + 3 000','= 4 500'],tone,16);
    }).join('');
  },
  '14'(){
    const p=[[33,56],[118,56],[240,56],[182,151],[313,151]];
    return edge(p[0],p[1],0,74,38,'quiet',true)+edge(p[1],p[2],2,178,37,'trial',true)+
      edge(p[2],p[3],'−5',234,112,'trial',true)+edge(p[3],p[1],1,129,113,'trial',true)+
      edge(p[3],p[4],4,252,134,'input',true)+points(p,'sabct',['quiet','trial','trial','trial','input'])+
      text(180,193,'t 在环外，环权 2 − 5 + 1 = −2','trial',16);
  },
  '15'(){
    const p=[[47,138],[180,40],[313,138]];
    return edge(p[0],p[2],8,180,119,'quiet',true)+edge(p[0],p[1],4,96,71,'focus',true)+
      edge(p[1],p[2],'−1',262,70,'focus',true)+points(p,'abc')+
      text(180,181,'允许经 b 中转后，8 更新为 3','focus',16);
  },
  '17'(){
    const cols=[['x','y','z'],['¬x','y','w'],['¬y','z','w']];
    const p=cols.map((_,i)=>[50+i*130,i===0?44:110]);
    return edge(p[0],p[1],'',0,0,'focus')+edge(p[1],p[2],'',0,0,'focus')+
      path('M64 31 C124 -8 244 -8 304 90','focus',2.4)+
      cols.map((col,i)=>col.map((label,j)=>node(p[i][0],44+j*66,label,(i===0?j===0:j===1)?'focus':'quiet',false,18,17)).join('')).join('');
  }
};
export function tutorial(lec){
  if(!Object.hasOwn(examples,lec))return '';
  const text=read('algorithms-tutorials.md').trim().split(/^# /m).slice(1).find(c=>c.startsWith(lec+' | '));
  const [top,detail]=text.split(/^### /m);
  const [head,...body]=top.split('\n'), [why,...explain]=detail.split('\n');
  const title=head.split(' | ')[1];
  assert(title&&why&&explain.length);
  const caption=lec==='17'?'每列一个点，只画选中三点之间的边':'用一组数验算';
  const chart=svg(title,examples[lec](),210,360,300);
  return `<details class="referenceFold" id="tutorial${lec}"><summary>辅导延伸 · ${title}</summary>
    <div class="prose">${md(body[0])}
    <figure class="vector tutFig"><figcaption><b>${caption}</b><button class="see17" type="button" aria-label="放大图解">放大</button></figcaption>
    <div class="svgwrap" style="--readwidth:298px;--readshort:260px;--minlabel:300px;--maxsmall:495px">${chart}</div></figure>
    ${md(body.slice(1).join('\n'))}
    <details class="caseWork"><summary>${why}</summary>${md(explain.join('\n'))}</details></div></details>`;
}
