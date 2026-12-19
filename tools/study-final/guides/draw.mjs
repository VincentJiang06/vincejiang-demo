// Static SVG exports share one semantic color palette with the reader.
// Arrows are polygons, so zooming and cloning never needs document-wide IDs.
import {esc} from '../../study.mjs';
import {md} from './content.mjs';

export const W=800;
export const col=(tone,part='ink')=>`var(--s-fig-${tone}-${part})`;
export const stroke=tone=>col(tone,'line');
export const fill=tone=>col(tone,'fill');
const num=x=>Math.round(x*10)/10;
export function svg(title,body,h=300,w=W,min=580){
  return `<svg role="img" viewBox="0 0 ${w} ${h}" aria-label="${esc(title)}" style="--diagram-width:${min}px" xmlns="http://www.w3.org/2000/svg"><title>${esc(title)}</title>${body}</svg>`;
}
export function text(x,y,v,tone='quiet',size=19,weight=570,anchor='middle'){
  return `<text x="${num(x)}" y="${num(y+size*.35)}" text-anchor="${anchor}" fill="${col(tone)}" font-size="${size}" font-weight="${weight}">${esc(v)}</text>`;
}
export function rectangle(x,y,w,h,tone='input',r=3,lw=1.45){
  return `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="${r}" fill="${fill(tone)}" stroke="${stroke(tone)}" stroke-width="${lw}"/>`;
}
export function box(cx,cy,w,h,v,tone='input',size=20,lw=1.45){
  const lines=Array.isArray(v)?v:[v];
  return rectangle(cx-w/2,cy-h/2,w,h,tone,3,lw)+lines.map((s,i)=>text(cx,cy+(i-(lines.length-1)/2)*size*1.4,s,tone,size,i?540:630)).join('');
}
export const banner=(s,y,tone='focus',w=W)=>box(w/2,y,w-42,44,s,tone,18,1);
export function circle(x,y,r,tone='input',lw=2,solid=false){
  return `<circle cx="${num(x)}" cy="${num(y)}" r="${r}" fill="${solid?stroke(tone):fill(tone)}" stroke="${stroke(tone)}" stroke-width="${lw}"/>`;
}
export function node(x,y,v,tone='input',accept=false,r=27,fs=21){
  return circle(x,y,r,tone,tone==='focus'?3:2)+(accept?circle(x,y,r-5,tone,1.8):'')+text(x,y,v,tone,fs,650);
}
export function line(x,y,a,b,tone='quiet',lw=2,dash=false){
  return `<path d="M${num(x)} ${num(y)}L${num(a)} ${num(b)}" stroke="${stroke(tone)}" stroke-width="${lw}"${dash?' stroke-dasharray="5 6"':''} fill="none"/>`;
}
export function head(x,y,a,b,tone='quiet',length=11){
  const angle=Math.atan2(b-y,a-x)*180/Math.PI;
  return `<path transform="translate(${num(a)},${num(b)}) rotate(${num(angle)})" d="M0 0L-${length} -${length/2}V${length/2}Z" fill="${stroke(tone)}"/>`;
}
export function arrow(x,y,a,b,tone='quiet',lw=2,dash=false){
  return line(x,y,a,b,tone,lw,dash)+head(x,y,a,b,tone);
}
export function curve(x,y,m,n,a,b,tone='quiet',lw=2){
  return `<path d="M${x} ${y}Q${m} ${n} ${a} ${b}" stroke="${stroke(tone)}" stroke-width="${lw}" fill="none"/>`+head(m,n,a,b,tone);
}
export function loop(x,y,label,tone='quiet',under=false){
  const sign=under?1:-1,base=y+sign*21,far=y+sign*71;
  return `<path d="M${x-16} ${base}C${x-57} ${far} ${x+57} ${far} ${x+16} ${base}" fill="none" stroke="${stroke(tone)}" stroke-width="2"/>`+
    head(x+57,far,x+16,base,tone)+text(x,y+sign*78,label,tone,18,600);
}
export function path(d,tone='input',lw=2,area=false,dash=false) {
  return `<path d="${d}" stroke="${stroke(tone)}" stroke-width="${lw}" fill="${area?fill(tone):'none'}"${dash?' stroke-dasharray="5 6"':''}/>`;
}
export function row(xs,y,sel=[],w=66,h=46,cx=400,fs=20){
  return xs.map((v,i)=>box(cx+(i-(xs.length-1)/2)*w,y,w-4,h,v,sel[i]||'quiet',fs,sel[i]==='focus'?2.6:1.25)).join('');
}
export function grid(items,x,y,widths,h=41,shade=(i,j)=>i===0?'input':'quiet',size=18){
  let body='';
  for(let i=0;i<items.length;i++){
    let left=x;
    for(let j=0;j<widths.length;j++){
      const w=widths[j];
      body+=box(left+w/2,y+h*(i+.5),w-4,h-4,items[i][j],shade(i,j),size);
      left+=w;
    }
  }
  return body;
}
export function board(title,cols,rows,index,widths,summary,options={}){
  const h=options.h||42;
  const table=grid([cols,...rows],(800-widths.reduce((a,b)=>a+b,0))/2,9,widths,h,
    (i,j)=>!i?'input':i===index+1?(options.tone||'focus'):i<=index&&j===0?'link':'quiet',options.fs||18);
  const end=9+h*(rows.length+1);
  return svg(title,table+banner(summary,end+38,options.tone||'focus'),end+68);
}
export const frame=(name,art,why)=>({name,art,why:md(why)});
export function attach(chapters,specs){
  for(const c of chapters){
    const spec=specs[c.lec];
    if(!spec)throw Error('Missing demonstration for L'+c.lec);
    const [title,focus,frames]=spec;
    c.demo={title,focus,frames};
  }
}
export const glyph=d=>`<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
export const symbols={
  theory:glyph('M4 20h7m-4-4 4 4-4 4M23 20a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM18 14Q21 3 31 8l-4 2m4-2-2-4M23 20h5m-3-3 3 3-3 3M38 20a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM37 27Q30 37 17 29m0 0 5-1m-5 1 1 5'),
  ai:glyph('M7 9 20 6 33 20 20 34 7 31M7 9l13 11L7 31M20 20l13 0M7 9l13 25M7 31 20 6M4 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0M4 31a3 3 0 1 0 6 0 3 3 0 1 0-6 0M17 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M17 20a3 3 0 1 0 6 0 3 3 0 1 0-6 0M17 34a3 3 0 1 0 6 0 3 3 0 1 0-6 0M30 20a3 3 0 1 0 6 0 3 3 0 1 0-6 0'),
  os:glyph('M7 7h26v26H7zM14 14h12v12H14zM12 2v5m8-5v5m8-5v5M12 33v5m8-5v5m8-5v5M2 12h5m-5 8h5m-5 8h5M33 12h5m-5 8h5m-5 8h5')
};
