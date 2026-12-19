import {svg,text,arrow,line,box,circle,path,banner,grid} from './draw.mjs';

// A cell in a comparison can be emphasized independently of its row and column.
// The last line states what the learner should read off the drawing.
export function compare(title,widths,rows,foot,{color=(i,j)=>!j?'link':'quiet',fs=19,h=48}={}){
  const x=(800-widths.reduce((a,b)=>a+b,0))/2;
  const table=grid(rows,x,10,widths,h,(i,j)=>i?color(i,j):'input',fs);
  return panel(title,table,10+rows.length*h,foot);
}
export function panel(title,body,end,foot){
  return svg(title,body+(foot?banner(foot,end+35):''),end+(foot?68:12));
}
export function pipeline(title,rows,foot,{fs=18,h=64,nameWidth=0,widths}={}){
  const gap=36, count=rows[0].length-(nameWidth?1:0);
  const defaultWidth=(760-nameWidth-(count-1)*gap)/count;
  let s='';
  for(const [i,items] of rows.entries()){
    let x=20+nameWidth;
    const y=12+h/2+(h+13)*i;
    const cells=items.slice(nameWidth?1:0);
    if(nameWidth)s+=text(15+nameWidth/2,y,items[0],'input',fs,630);
    for(const [j,cell] of cells.entries()){
      const w=widths?.[j]||defaultWidth;
      const tone=['input','link','focus'][j===count-1?2:Math.min(j,1)];
      s+=box(x+w/2,y,w,h,cell,tone,fs);
      if(j<count-1)s+=arrow(x+w+5,y,x+w+gap-4,y,'quiet',2);
      x+=w+gap;
    }
  }
  return panel(title,s,rows.length*(h+13),foot);
}

// Coordinates for a numerical axis and a right-hand explanatory legend.
export function plot(title,{x,y,xt,yt,xlabel,ylabel,draw,legend,foot}){
  const px=a=>65+(a-x[0])/(x[1]-x[0])*377;
  const py=b=>260-(b-y[0])/(y[1]-y[0])*211;
  const pt=(a,b)=>[px(a),py(b)];
  const curve=(f,tone='focus',start=x[0],end=x[1],lw=3.4,dash=false)=>{
    const set=Array.from({length:121},(_,i)=>start+(end-start)*i/120);
    return path(set.map((t,i)=>(i?'L':'M')+px(t).toFixed(1)+' '+py(f(t)).toFixed(1)).join(''),tone,lw,false,dash);
  };
  let s=text(65,17,ylabel,'quiet',17,610,'start')+text(253,316,xlabel,'quiet',17,610);
  for(const [t,l] of yt.map(a=>Array.isArray(a)?a:[a,a])){
    s+=line(59,py(t),445,py(t),'quiet',.9,true)+text(52,py(t),l,'quiet',16,550,'end');
  }
  for(const [t,l] of xt.map(a=>Array.isArray(a)?a:[a,a])){
    s+=line(px(t),256,px(t),265,'quiet',1.4)+text(px(t),281,l,'quiet',16);
  }
  s+=arrow(65,260,464,260)+arrow(65,260,65,33);
  const mark=(a,b,t='focus',r=5)=>circle(...pt(a,b),r,t,2,true);
  s+=draw({px,py,pt,curve,mark});
  const step=Math.min(123,288/legend.length);
  for(const [j,[tone,...label]] of legend.entries()){
    s+=box(633,166+(j-(legend.length-1)/2)*step,293,step-13,label,tone,18);
  }
  return panel(title,s,332,foot);
}
export const dot=(x,y,tone='focus',r=5)=>circle(x,y,r,tone,1.5,true);
export const plus=(x,y,t='input',r=8)=>line(x-r,y,x+r,y,t,3)+line(x,y-r,x,y+r,t,3);
export const cross=(x,y,t='trial',r=8)=>line(x-r,y-r,x+r,y+r,t,3)+line(x-r,y+r,x+r,y-r,t,3);
export function doubleArrow(x,y,u,v,tone='focus'){
  return arrow(x,y,u,v,tone,1.65)+arrow(u,v,x,y,tone,1.65);
}
