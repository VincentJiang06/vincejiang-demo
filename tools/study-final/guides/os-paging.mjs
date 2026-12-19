import assert from 'node:assert/strict';
import {md} from './content.mjs';
import {demo} from './render.mjs';
import {svg,text,box,row,arrow,banner,frame,board} from './draw.mjs';

// A number is a valid PFN, including zero. null is the only empty entry.
// The two sets of tables in each question are intentionally independent.
const x=null;
const repeat={
  addresses:[15,345,550,673],
  read:{root:[101,102,103,x],101:[104,x,105,x],102:[106,x,x,x],103:[x,x,107,108],
    104:[70,82,20,89,40,29,83,50],105:[54,49,81,x,x,x,22,x],106:[x,12,93,68,x,x,x,90],
    107:[74,x,x,13,71,x,x,72],108:[x,42,84,86,1,35,27,88]},
  write:{root:[x,x,104,101],101:[107,102,103,x],104:[x,105,x,106]},
  segments:[[840,848,0],[920,952,8],[608,632,40],[760,800,64]],
  check:[663,x,x,569]};
const versions=[
  {id:'F23b-6',title:'让地址 760 的下一页换根槽',...repeat},
  {id:'F23a-6',title:'同一张叶表分两段填写',addresses:[206,421,461,630],
    read:{root:[x,101,102,103],101:[x,x,x,104],102:[x,105,106,x],103:[x,x,x,x],
      104:[35,80,x,1,x,x,x,57],105:[12,x,x,x,51,86,0,44],106:[9,x,x,13,x,x,90,x]},
    write:{root:[104,x,101,106],101:[103,x,x,102],104:[105,x,x,x],106:[107,x,x,x]},
    segments:[[712,752,0],[528,536,40],[16,32,48],[760,776,64]],check:[x,x,645,6]},
  {id:'F22a-5',title:'二级有八格时重新划分地址',addresses:[289,832,902,1374],
    read:{root:[x,101,x,102],101:[x,x,103,x,x,104,105,x],102:[x,x,x,x,x,x,106,x],
      103:[54,x,56,52,x,x,x,67],104:[5,39,9,x,99,x,x,92],105:[60,x,x,68,31,30,x,46],106:[44,27,79,x,62,x,71,32]},
    write:{root:[x,101,104,106],101:[x,x,x,x,x,102,103,x],104:[105,x,x,x,x,x,x,x],106:[109,x,x,x,x,107,108,x]},
    segments:[[880,920,0],[1056,1064,40],[1904,1944,48],[1592,1600,88]],check:[x,40,486,x]},
  {id:'F21b-5',title:'两个二级表的空槽',...repeat},
  {id:'F21a-5',title:'根表只有最后一个有效入口',addresses:[522,922,930,949],
    read:{root:[x,x,x,101],101:[x,102,103,104],102:[62,x,x,95,24,78,55,87],
      103:[36,x,47,x,52,x,69,x],104:[x,9,21,26,x,x,41,x]},
    write:{root:[105,103,x,101],101:[x,102,x,x],103:[x,108,104,x],105:[x,x,106,107]},
    segments:[[848,864,0],[424,448,16],[176,216,40],[376,416,80]],check:[x,x,418,557]}
];

const line=xs=>'|'+xs.join('|')+'|';
const sep=n=>line(Array(n).fill('---'));
const show=x=>x??'–';
const listed=xs=>xs.map(show).join(', ');
function prompt(tables){
  return ['|Table|PFNs, starting at slot 0|','|---|---|',line(['Root',listed(tables.root)]),
    ...Object.entries(tables).filter(([k])=>k!=='root').map(([k,slots])=>line([k,listed(slots)]))].join('\n');
}

function translate(addr,tables,width){
  const a=Math.floor(addr/(64*width)),b=Math.floor(addr/64)%width,c=(addr>>3)&7,d=addr&7;
  const indices=[a,b,c],path=[];
  let current='root';
  for(const i of indices){
    const target=tables[current][i];
    assert(target!==undefined);
    path.push([current,i,target]);
    current=target;
    if(current===null)break;
  }
  return {addr,a,b,c,d,path,target:current,pa:current===null?null:8*current+d};
}

function fill(width,top,segments){
  const tables={...top},used=[];
  for(const table of top.root.filter(z=>z!==null)){
    for(const leaf of top[table])if(leaf!==null)tables[leaf]=Array(8).fill(null);
  }
  for(const [start,end,p] of segments){
    assert(!(start%8||end%8||p%8));
    for(let addr=start;addr<end;addr+=8){
      const f=translate(addr,tables,width);
      assert(f.path.length===3&&f.target===null,'inconsistent page table');
      const [leaf,slot]=f.path[2];
      tables[leaf][slot]=(p+addr-start)/8;
      used.push({vpn:addr/8,pfn:tables[leaf][slot],leaf,slot,a:f.a,b:f.b});
    }
  }
  for(let v=0;v<width*256;v++){
    const part=segments.find(([start,end])=>start<=v&&v<end);
    assert.equal(translate(v,tables,width).pa,part?part[2]+v-part[0]:null);
  }
  const leaves=Object.entries(tables).filter(([k])=>!(k in top));
  return {used,leaves};
}

function walk(t,tables){
  const {addr,a,b,c,d,pa,path,target}=t;
  let art=row(['根槽 '+a,'二级槽 '+b,'叶槽 '+c,'偏移 '+d],39,['input','input','input','trial'],165,43,400,18);
  for(const [i,[k,index,pfn]] of path.entries()){
    const y=119+79*i;
    const slots=tables[k];
    art+=text(122,y,k==='root'?'根表':'表 '+k,'input',18,600,'end');
    art+=row(slots.map(show),y,slots.map((_,j)=>j!==index?'quiet':pfn===null?'trial':'focus'),76,43,455,18);
    const at=455+(index-(slots.length-1)/2)*76;
    art+=arrow(at,y-49,at,y-24,'link');
  }
  const end=pa===null?'第 '+path.length+' 级遇到空槽，地址 '+addr+' 无映射。':'帧 '+target+' 的起点加偏移 '+d+'，即 '+target+' × 8 + '+d+' = '+pa+'。';
  return svg('翻译虚址 '+addr,art+banner(end,119+79*(path.length-1)+71),119+79*(path.length-1)+103);
}
function question(v){
  const {id,addresses,read,write,segments,title}=v;
  const [series,num]=id.split('-'),width=read[read.root.find(n=>n!==null)].length;
  const bits=Math.log2(width),size=256*width;
  const queries=addresses.map(a=>translate(a,read,width));
  assert.deepEqual(queries.map(t=>t.pa),v.check,id+' independent PA check');
  const {used,leaves}=fill(width,write,segments);
  const mappings=segments.map(([a,b,c])=>'['+a+','+b+') → ['+c+','+(c+b-a)+')').join(', ');
  const ask=md(`A three-level translation scheme has 8-byte pages and 4, ${width}, 8 entries per table at levels 1, 2 and 3 respectively. Slot numbers start at 0. Entries give decimal physical frame numbers (PFNs). A dash is unmapped.
**Part 1.** Give the size of the virtual address space, bits per address and the widths of the three indices and offset.
**Part 2.** For each address in ${addresses.join(', ')}, decide whether it maps. Give physical byte addresses where applicable. Use these tables.
${prompt(read)}
**Part 3.** Discard those tables. The new root and second-level tables are as follows.
${prompt(write)}
Complete all leaf tables for the following virtual → physical byte ranges. Endpoints on the right are excluded. Leave unused slots empty.
${mappings}.`);
  const zh=md(`每页 8 B，三级页表每张依次有 4、${width}、8 个表项。上表按槽 0 起从左到右列出帧号，Root 表示根，横线为空。
先算虚拟地址空间、地址总位数和四个字段的宽度。再用第一套表翻译 ${addresses.join('、')}，写出物理字节地址或说明映射失败。
最后换用第二套表，将 ${mappings} 这些左闭右开区间按顺序映射，写出所有三级表，空槽也要标明。`);
  const good=queries.find(t=>t.pa!==null),bad=queries.find(t=>t.pa===null);
  const zhTable=(en)=>[line(en?['VA','Fields','Walk','PA']:['虚址','根、二级、叶、偏移','逐级读出的帧号','物理地址']),sep(4),
    ...queries.map(t=>line([t.addr,[t.a,t.b,t.c,t.d].join(', '),t.path.map(([,i,n])=>'['+i+'] '+show(n)).join(' → '),
      t.pa===null?(en?'unmapped':'第 '+t.path.length+' 级空'):t.target+' × 8 + '+t.d+' = '+t.pa]))].join('\n');
  const filled=[line(['PFN',0,1,2,3,4,5,6,7]),sep(9),...leaves.map(([k,slots])=>line([k,...slots.map(show)]))].join('\n');
  const segmentTable=[line(['虚拟字节','虚页号','目标页框','按顺序填入的叶表']),sep(4),
    ...segments.map(([s,e,p])=>{
      const list=used.filter(u=>s<=u.vpn*8&&u.vpn*8<e);
      return line(['['+s+','+e+')',list.map(u=>u.vpn).join(', '),list.map(u=>u.pfn).join(', '),
        [...new Set(list.map(u=>u.leaf))].join(' → ')]);
    })].join('\n');
  const i=used.findIndex((u,j)=>j&&u.vpn===used[j-1].vpn+1&&u.leaf!==used[j-1].leaf);
  assert(i>0,id);
  const l=used[i-1],r=used[i];
  const span=width*8;
  const explain='虚页 '+l.vpn+' = '+l.a+' × '+span+' + '+l.b+' × 8 + '+l.slot+'，经根槽 '+l.a+'、二级槽 '+l.b+' 到表 '+l.leaf+' 的最后一格，填 '+l.pfn+'。下一页要从表 '+r.leaf+' 的槽 0 开始。';
  const repeated=series==='F23b'||series==='F21b'?
    '这套输入与 '+(series==='F23b'?'2021T2 Q5':'2023T2 Q6')+' 相同。':
    series==='F23a'?'表 102 的槽 6 要留空。第一段止于 752，第四段起于 760，中间正好空出一页。':'';
  const solution=md(`**1　每层可选的槽数决定对应位数。** 从根到叶，一共能选 $4\\times${width}\\times8=${size/8}$ 个虚页。每页 8 B，虚拟空间是 ${size} B，地址 ${8+bits} 位。根用 2 位，二级用 ${bits} 位，叶用 3 位，低 3 位表示页内的 8 个字节。
**2　每次都用当前表找下一张。** 一格二级项管 $8\\times8=64$ B，一格根项管 $${width}\\times64=${64*width}$ B。先看虚址 ${good.addr}，可以写成 $${good.a}\\times${width*64}+${good.b}\\times64+${good.c}\\times8+${good.d}$。前三个系数是槽号，最后是要保留的偏移。查出的前两层是表所在的帧，最后一次才得到存数据的帧。
${zhTable(false)}
地址 ${bad.addr} 在第 ${bad.path.length} 级已经遇到无效项。哪怕还能从地址中拆出后面的数字，也没有可用的映射。
**3　清掉上一问的表。** 把各段起止字节除以 8，得到同样左闭右开的页号范围。对应每个虚页，填入目标物理页框号。虚页号除以 ${span} 得根槽，余数再除以 8，商和余数分别是二级槽与叶槽。
${segmentTable}
${explain} ${repeated}
${filled}
共填入 ${used.length} 个有效项，对应 ${used.length*8} B。帧 0 承载第一段的开头，不能用 0 当作空项。最后一列的位置是槽 7。`);
  const english=md(`**Part 1.** The address space is 4 × ${width} × 8 × 8 = ${size} bytes. The ${8+bits}-bit address has fields (2, ${bits}, 3, 3).
**Part 2.** The first and second indices cover ${width*64} and 64 bytes per slot, respectively. Keep the low three bits as the offset. The trace gives [slot] PFN at each level.
${zhTable(true)}
**Part 3.** Use the new root. Divide each half-open range by eight to obtain pages. For VPN v, divide by ${span} for the root index. Divide the remainder by eight for the second index and leaf slot. VPNs ${l.vpn} and ${r.vpn} cross from leaf ${l.leaf} slot 7 to leaf ${r.leaf} slot 0.
${filled}
There are ${used.length} mapped pages, including frame zero.`);
  const border=board(title,['虚页','根槽','二级槽','叶表','叶槽','填入帧号'],
    [l,r].map(u=>[u.vpn,u.a,u.b,u.leaf,u.slot,u.pfn]),1,[118,105,127,122,112,140],'叶槽 7 之后要重查上层。区间的右端字节不分配。');
  const graph=demo({title:'从一次翻译到反向填表',frames:[
    frame('命中 '+good.addr,walk(good,read),'箭头指向当前表所选的槽。先把表框当作下一张表的名字，最后一行得到的数据帧号才能用来乘页长。'),
    frame('中止 '+bad.addr,walk(bad,read),'横线不保存有效帧号。遇到空槽就停止，不得把剩余位拿到另一张表继续查。'),
    frame('反向换表',border,explain)
  ]},'paging-'+id);
  return {id,series,num,points:series==='F22a'?25:20,lec:'11',title,en:'Three-level paging starting with address '+addresses[0],
    type:'多级页表',link:'11',ref:'q11-08',difficulty:3,ask,zh,solution,english,graph,
    hint:md('一张叶表含 8 个虚页，先算出它覆盖的字节数。反填时把每段的右端点排除，尤其注意页框 0 和空槽的区别。'),
    hintEn:md('Trace the selected slots in order. For the new tables divide both endpoints by eight and keep the right endpoint exclusive.')};
}

export const historicalPaging=()=>versions.map(question);
