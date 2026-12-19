import {svg,box,text,line,arrow} from './draw.mjs';

// Keep physical tape order. Compare equal-coloured cells in opposite directions.
function twoTapes(){
  const title='abba 分割之后，两条带分别从哪头开始读';
  const left=194,right=274;
  const tape=(y,word,palette)=>[...'□'+word+'□'].map((value,i)=>
    box(left+(i-1)*80,y,75,51,value,palette[i-1]||'quiet',24)).join('');
  const pic=text(45,80,'带 1','input',20)+text(45,205,'带 2','input',20)+
    tape(80,'ab',['input','focus'])+tape(205,'ba',['focus','input'])+
    text(105,24,'右移','quiet',19)+arrow(left,24,right,24,'quiet',2.4)+
    text(105,261,'左移','quiet',19)+arrow(right,261,left,261,'quiet',2.4)+
    line(left,108,right,177,'input',3)+
    line(right,108,244,134,'focus',3)+line(224,151,left,177,'focus',3)+
    text(473,65,'第 1 对','input',20)+box(473,101,96,42,'a = a','input',21)+
    text(473,179,'第 2 对','focus',20)+box(473,215,96,42,'b = b','focus',21)+
    box(270,313,512,45,'若同时从左向右，第一对就会错比成 a 和 b。','trial',19);
  return [title,svg(title,pic,348,540,280)];
}

function reverseWord(){
  const title='110 的第三位在带上最靠右，却是结果的第一位';
  const word='110', x=i=>157+i*65;
  let pic=text(65,24,'格号','quiet',19);
  for(let i=0;i<6;i++)pic+=text(x(i),24,i-3,'quiet',19);
  pic+=line((x(2)+x(3))/2,43,(x(2)+x(3))/2,301,'quiet',1.6,true);
  for(let k=0;k<=word.length+1;k++){
    const clean=k>word.length, n=Math.min(k,word.length);
    const out=[...word.slice(0,n)].reverse().join('');
    const tape='□'.repeat(word.length-n)+out+
      (clean?'□□□':'z'.repeat(k)+word.slice(k).replaceAll('1','y').replaceAll('0','x'));
    const y=72+51*k;
    pic+=text(65,y,clean?'清理后':k?'写入 '+word[k-1]:'编码后','quiet',20);
    for(const [i,v] of [...tape].entries()){
      const tone='01'.includes(v)?'focus':'xy'.includes(v)?'input':'quiet';
      pic+=box(x(i),y,59,43,v,tone,22);
    }
  }
  pic+=arrow(x(0),342,x(0),302,'focus',2.8)+text(322,327,'停机时，读头回到最左侧的 0','focus',19);
  return [title,svg(title,pic,355,540,280)];
}

export function theoryWorkshopArt(key){
  if(key==='t07-2')return twoTapes();
  if(key==='t07-3')return reverseWord();
}
