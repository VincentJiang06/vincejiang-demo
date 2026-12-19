import assert from 'node:assert/strict';
import {esc} from '../../study.mjs';
import {read,md} from './content.mjs';
import {figure} from './render.mjs';
import {arrow,banner,box,line,svg,text} from './draw.mjs';

const drawings={
  wait(){
    const title='四次等待，第二次取走暂停事件，第三次才回收孩子';
    const cols=[
      ['仍在运行','WNOHANG','返回 0','暂无状态','quiet'],
      ['已经暂停','WUNTRACED','返回 412','暂停信号','input'],
      ['正常退出','options = 0','返回 412','退出码 7','focus'],
      ['已经回收','WNOHANG','返回 −1','ECHILD','quiet']
    ];
    const body=cols.map(([state,opt,ret,meaning,tone],i)=>{
      const x=106+196*i;
      return box(x,39,154,46,state,tone,18)+(i?arrow(x-116,39,x-80,39):'')+
        text(x,87,opt,tone,16)+arrow(x,105,x,128,tone)+box(x,170,154,74,[ret,meaning],tone,18);
    }).join('');
    return figure(title,svg(title,body+banner('只有 waitpid 返回孩子的 PID 时，才去读本次写入的状态',247),282));
  },
  mapping(){
    const title='同样新增两页，堆边界连续向上移动，独立映射可在远处开始';
    const body=text(208,26,'旧边界 0x504000','input')+text(469,26,'新边界 0x506000','focus')+
      arrow(208,43,208,68,'input')+arrow(469,43,469,68,'focus')+
      box(113,105,187,66,'原有堆区','quiet')+
      box(273,105,128,66,'+4096 B','focus')+box(404,105,128,66,'+4096 B','focus')+
      line(499,117,510,92,'quiet')+line(510,117,521,92,'quiet')+
      box(597,105,126,66,'4096 B','link')+box(722,105,120,66,'再用 1904 B','link',17)+
      text(660,26,'映射起点 0x760000','link')+arrow(633,43,536,68,'link')+
      text(339,168,'增量 8192 B','focus')+text(657,168,'独立请求 6000 B','link')+
      banner('sbrk 成功时返回旧边界，mmap 成功时返回映射起点',224);
    return figure(title,svg(title,body,260));
  },
  dir(){
    const title='两个目录项沿着同一对设备号与 inode 号找到同一个对象';
    const body=box(111,59,176,73,['a.log','记录 32 B'],'input',18)+box(111,156,176,73,['b.log','另一条记录'],'input',18)+
      arrow(201,59,291,95,'input')+arrow(201,156,291,120,'input')+
      box(389,107,184,84,['设备 3','inode 47'],'focus',20)+
      arrow(486,108,557,108,'focus')+
      box(669,107,215,111,['内容 6145 B','占用 16 × 512 B','= 8192 B'],'link',19)+
      banner('列名字有两行，统计不同文件的占用只记一份 8192 B',237);
    return figure(title,svg(title,body,273));
  },
  trace(){
    const title='7 已指向 B，A 的映射仍然有效';
    const body=text(160,27,'操作','quiet')+text(416,27,'内核保留的关系','quiet')+text(675,27,'实际读取','quiet')+
      box(148,95,246,78,['访问虚拟地址','0x70012c'],'input',18)+
      box(412,95,194,78,['A 的映射','4096 + 300'],'input',18)+
      box(675,95,208,78,['文件 A','字节 4396'],'focus',18)+
      box(148,195,246,78,['再次顺序读取','read(7, …)'],'link',18)+
      box(412,195,194,78,['B 的打开记录','当前偏移 96'],'link',18)+
      box(675,195,208,78,['文件 B','字节 96 起'],'focus',18)+
      arrow(274,95,312,95,'input')+arrow(512,95,568,95,'input')+
      arrow(274,195,312,195,'link')+arrow(512,195,568,195,'link')+
      banner('close 释放描述符槽位，munmap 解除指定的地址映射',275);
    return figure(title,svg(title,body,312));
  }
};

export function addOsExamples(c){
  const keys=new Set();
  for(const block of read('os-examples.md').trim().split(/^## /m).slice(1)){
    const [head,...lines]=block.trim().split('\n');
    const [lec,num,key,title]=head.split(' | ');
    const ch=c.chapters.find(ch=>ch.lec===lec);
    const note=ch?.notes.find(n=>n.id==='n'+lec+'-'+num);
    const id='os-'+key;
    const parts=lines.join('\n').split(/^@diagram$/m);
    assert(note&&title&&Object.hasOwn(drawings,key)&&!keys.has(key)&&parts.length===2,head);
    keys.add(key);
    note.proof+=`<p class="caseNext"><a href="#${id}">${esc(title)} ↘</a></p>`;
    ch.extra=(ch.extra||'')+`<div class="extraUnit"><details class="referenceFold" id="${id}">
      <summary>接口推演 · ${esc(title)}</summary>
      <div class="prose">${md(parts[0])}</div>${drawings[key]()}<div class="prose">${md(parts[1])}
      <p class="caseNote"><a href="#${note.id}">↑ ${esc(note.name)}</a></p></div>
    </details></div>`;
  }
  assert.equal(keys.size,Object.keys(drawings).length);
}
