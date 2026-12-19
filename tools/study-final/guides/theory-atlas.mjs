// Short worked examples for notes and self-tests. Coordinates are measured
// in the SVG's own space, so a zoomed figure keeps every label with its mark.
import {md} from './content.mjs';
import {figure} from './render.mjs';
import {arrow,banner,box,grid,line,node,path,row,svg,text} from './draw.mjs';
import {cykTable} from './theory-models.mjs';

export function emit(kind){
  return (title,art,caption='')=>figure(title,art,caption?md(caption):'',kind);
}

export function plot(title,body,end,summary,tone='focus'){
  return svg(title,body+banner(summary,end+37,tone),end+69);
}

export function matrix(data,widths,summary,select,fs=18,h=40){
  const shade=(i,j)=>!i?'input':select?.(i,j,data[i][j])||(!j?'link':'quiet');
  const x=(800-widths.reduce((n,w)=>n+w,0))/2;
  return plot(data[0].join(' · '),grid(data,x,10,widths,h,shade,fs),10+h*data.length,summary);
}

// The active head is a pointer, not a replacement for the cell contents.
export function tapes(lines,summary,topLabels){
  const n=Math.max(...lines.map(([,v])=>v.length));
  const w=Math.min(82,535/n),mid=490,left=mid-(n-1)*w/2;
  let s='';
  if(topLabels)topLabels.forEach((t,k)=>s+=text(left+w*k,21,t,'quiet',16));
  let y=topLabels?37:8;
  for(const [label,v,head,colors=[],state=''] of lines){
    const center=y+(head>=0?49:29);
    s+=text(194,center,label,'input',18,630,'end');
    s+=row([...v.padEnd(n,'□')],center,Array.from({length:n},(_,i)=>i===head?'trial':colors[i]||'quiet'),w,45,mid,21);
    if(head>=0){
      const x=left+head*w;
      s+=arrow(x,center-47,x,center-24,'trial',2.5);
      if(state)s+=text(x+16,center-36,state,'trial',17,640,'start');
    }
    y=center+31;
  }
  return plot('纸带或串中发生变化的位置',s,y,summary);
}

export function towers(steps,summary){
  const width=735/steps.length,level=Math.max(...steps.map(([,v])=>v.length)),y=24+level*39;
  let s='';
  steps.forEach(([prefix,stack,caption,tone='input'],i)=>{
    const x=400+width*(i-(steps.length-1)/2),w=Math.min(width*.77,113);
    s+=path(`M${x-w/2} 11 V${y} H${x+w/2} V11`,'quiet',2);
    [...stack].reverse().forEach((v,k)=>{
      s+=box(x,y-22-k*39,w-8,35,v,k===stack.length-1?tone:'quiet',19);
    });
    s+=text(x,y+25,prefix,tone,18,630)+text(x,y+55,caption,'quiet',17);
  });
  return plot('每一列画出该时刻的完整栈，栈顶朝上',s,y+74,summary);
}

// Each entry is [x,y,label,tone,parentIndex]. Draw edges first so that their
// endpoints are covered by the circles, including edges with steep slopes.
export function tree(points,r=20,fs=18){
  let edges='',nodes='';
  for(const [x,y,v,tone,p] of points){
    if(p!=null)edges+=line(points[p][0],points[p][1],x,y,tone||'quiet',1.8);
    nodes+=node(x,y,v,tone||'input',false,r,fs);
  }
  return edges+nodes;
}

export function splitFormula(left,right,term='S'){
  return tree([[396,37,term,'input'],[225,106,left[0],'link',0],[567,106,right[0],'focus',0],
    [225,176,left[1],'link',1],[567,176,right[1],'focus',2]]);
}

export function tableCYK(word,g,count=false,summary){
  const rows=cykTable(word,g);
  const w=Math.min(168,729/word.length);
  let body='';
  for(const [len,cells] of rows.entries()){
    const y=36+(word.length-1-len)*48;
    cells.forEach((cell,i)=>{
      const x=400+(i-(cells.length-1)/2)*w;
      const content=count?Object.values(cell).map(v=>v.count).join(', '):Object.keys(cell).join(', ');
      body+=box(x,y,w-7,41,content||'∅',!content?'stop':cells.length===1?'focus':len?'link':'input',19);
      if(!len)body+=text(x,y+43,(i+1)+' · '+word[i],'quiet',18);
    });
  }
  return plot('各格从下到上按子串长度排列',body,word.length*48+44,summary);
}

export function strips(lines,summary){
  let body='';
  for(const [j,[name,groups]] of lines.entries()){
    const y=35+56*j;
    body+=text(168,y,name,'input',18,610,'end');
    const width=585/groups.reduce((acc,[,n])=>acc+n,0);
    let x=186;
    for(const [label,n,tone='quiet'] of groups){
      body+=box(x+n*width/2,y,n*width-5,44,label,tone,19,tone==='focus'?2.3:1.5);
      x+=n*width;
    }
  }
  return plot('分段比较',body,lines.length*56+11,summary);
}

export function blocks(inputs,summary){
  return strips(inputs.map(([label,words,tones])=>[label,words.map((w,i)=>[w,w.length,tones[i]])]),summary);
}

export function squareGraph(points,edges,tones=[]){
  let s='';
  for(const [i,j,tone='input',dash=false] of edges)s+=line(...points[i].slice(0,2),...points[j].slice(0,2),tone,2.8,dash);
  points.forEach(([x,y,label],i)=>s+=node(x,y,label,tones[i]||'input',false,21,18));
  return s;
}

export function gap(n,d,max,summary){
  const x=i=>82+i*636/max;
  const item=(i,t,label)=>line(x(i),66,x(i),90,t,3)+text(x(i),117,n+i,t,18,680)+text(x(i),34,label,t,18,620);
  let s=line(x(0),78,x(max),78,'quiet',2);
  for(let i=1;i<max;i++)s+=line(x(i),72,x(i),84,'quiet',1.4);
  s+=item(0,'input','原长')+item(max,'input','下个合法长度');
  s+=line(x(1),78,x(d),78,'stop',7)+text((x(1)+x(d))/2,34,'多泵一份','stop',18,610);
  for(let i=1;i<=d;i++)s+=text(x(i),117,n+i,'stop',18);
  return plot('长度轴上的合法点与被泵出的区间',s,147,summary);
}
