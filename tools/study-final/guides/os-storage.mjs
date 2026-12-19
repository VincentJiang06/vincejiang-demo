import assert from 'node:assert/strict';
import {md} from './content.mjs';
import {demo} from './render.mjs';
import {svg,row,arrow,text,banner,frame} from './draw.mjs';

const common=[[20,113],[45,216],[235,178],[412,150],[533,240],[748,118],[815,386],[358,633],[5,512]];
const repeated={size:40,
  inode:[9,13,27,105],single:[44,48,54,65,69,71,76,81,83,94],children:[114,201],
  left:[125,136,137,138,144,147,161,175,184,200],right:[211,213,249,258,265,275,281,293,296,297],
  requests:common};
const source=[
  {id:'F23b-5',...repeated,points:10,title:'同一文件的九段读取与二级入口'},
  {id:'F23a-5',size:32,points:15,title:'从偏移 450 起跨两张叶表',
    inode:[8,14,16,60],single:[18,19,20,23,30,33,39,44],children:[80,150],
    left:[82,85,89,93,94,99,105,120],right:[151,155,159,160,163,167,168,180],
    requests:[[15,130],[50,203],[152,127],[362,193],[210,257],[450,133],[499,260],[217,500],[3,630]]},
  {id:'F22b-5',size:32,points:20,title:'位图、最少文件数和四组磁盘读取',
    inode:[6,15,162,350],single:[165,166,167,185,201,248,249,251],children:[383,506],
    left:[387,388,390,402,403,450,478,479],right:[510,511,512,530,541,542,580,599],
    requests:[[10,50],[60,100],[300,300],[400,200]]},
  {id:'F22a-4',size:40,points:20,title:'用首尾字节检验索引表给的示例',
    inode:[4,13,21,105],single:[42,53,67,72,73,75,76,83,86,97],children:[114,210],
    left:[133,147,149,155,163,166,176,186,194,195],right:[227,238,243,255,256,260,261,270,278,293],
    requests:common},
  {id:'F21b-4',...repeated,points:20,title:'第 21 到 22 号逻辑块为什么换表'},
  {id:'F21a-4',size:40,points:20,title:'先减去直接区与一级区，再求槽号',
    inode:[7,12,29,106],single:[31,39,42,48,50,54,71,79,81,86],children:[120,210],
    left:[122,128,130,144,159,170,176,188,194,198],right:[221,233,238,242,248,259,266,273,288,298],
    requests:common}
];
const format=(a)=>a.join(', ');
const line=(xs)=>'|'+xs.join('|')+'|';
const interval=(a,b)=>a===b?String(a):a+'–'+b;
function inventory({id,inode,single,children,left,right}){
  const [, ,s,r]=inode;
  const childRoot=id==='F22b-5'?[...children,0,0,0,0,0,0]:children;
  return [
    '|Object|Entries from slot 0|','|---|---|',
    line(['Direct pointers',format(inode.slice(0,2))]),line(['Single, double roots',s+', '+r]),
    ...[[s,single],[r,childRoot],[children[0],left],[children[1],right]].map(([k,slots])=>line(['Block '+k,format(slots)]))
  ].join('\n');
}
function picture(item,block){
  const {single,children,left,right,inode}=item;
  const base=2+single.length,d=block-base,i=Math.floor(d/single.length),j=d%single.length;
  const leaf=i?right:left,cols=single.length;
  const title='逻辑块 '+block;
  const cell=610/cols;
  const x=k=>476+(k-(cols-1)/2)*cell;
  const x0=x(0)-cell/2;
  const line=(xs,y,pick)=>row(xs,y,xs.map((_,k)=>k===pick?'focus':'quiet'),cell,44,476,18);
  const root=[...children,...Array(cols-2).fill(item.id==='F22b-5'?'0':'…')];
  const idx=Array.from({length:cols},(_,k)=>text(x(k),20,k,'quiet',15,540)).join('');
  const diagram=idx+text(x0-14,20,'槽号','quiet',16,590,'end')+
    text(x0-14,60,'表 '+inode[3],'input',18,620,'end')+line(root,60,i)+
    arrow(x(i),84,x(i),108,'link')+
    text(x0-14,165,'表 '+children[i],'input',18,620,'end')+line(leaf,165,j)+
    text(476,123,'进入 '+children[i]+' 号块，再按余数 '+j+' 选槽','link',17,620)+
    banner(block+' − '+base+' = '+d+' = '+i+' × '+cols+' + '+j+'，得到正文盘块 '+leaf[j],231);
  return svg(title,diagram,265);
}

const layoutPrompt=`The SSFS layout starts at 0 KiB with the superblock, then the inode bitmap at 4 KiB, data bitmap at 8 KiB and inode table at 12 KiB, followed by the data region. Each bit tracks one allocation. Assume the tracked items are available and ignore fixed directory space.
(a–d) [2 points each] State the purpose of the superblock, maximum file length, maximum number of files and the maximum and minimum file counts possible with a full data region. For the last part start empty and count index blocks in the data region.`;
const layoutCN=`超级块、inode 位图、数据位图、inode 表分别从 0、4、8、12 KiB 开始，最后才是数据区。每位登记一个对象，按位图允许的最大区域规模计算，忽略固定目录空间。
(a–d) 每问 2 分。说明超级块的作用，求单个文件的长度上限、文件数上限、数据区占满时的最多与最少文件数。最后一问从空文件系统出发，索引块也从数据区分配。`;
const fullAnswer=`**(c) 一个文件要有一个 inode。** 每张位图占 $4\\times1024$ B，每字节 8 位，共 $4\\times1024\\times8=32\\,768$ 位。inode 位图能登记 32 768 个文件，数据位图另管 32 768 个数据区块。这两个上限相同，含义不同。
**(d) 先求能达到的上界。** 让每个文件恰用一个直接块。32 768 个文件把数据区用尽，也正好用完 inode 名额，所以最多是 32 768。
反过来，要用尽可能少的文件，就让一个文件尽量多占块。每个满文件有 74 个正文块和 $1+1+8=10$ 个索引块。第一张表属于一级入口，第二张是二级根，下面还有 8 张叶表。总数 84 包括了正文和这些索引。因此若用 $f$ 个文件占满，需要 $84f\\ge32768$，即 $f\\ge391$。
这个下界确实能做到。390 个满文件用 $390\\times84=32760$ 块。最后一个文件占 7 个正文块，头 2 个由直接指针给出，另 5 个通过一张一级表取得，恰好把余下的 8 块用完。`;
const extraEN=`(c) Each bitmap contains 4096 × 8 = 32,768 bits. The inode limit is 32,768 files. (d) One directly addressed block per file realizes the maximum of 32,768. A full file uses 74 data and 10 pointer blocks, at most 84 allocations. 390 such files use 32,760 blocks. A last file with seven data blocks and one pointer block consumes the remaining eight, so the minimum is 391.`;

function storage(item){
  const {id,size,inode,single,left,right,children,requests,title,points}=item;
  const [series,num]=id.split('-'),layout=series==='F22b';
  const n=size/4,base=2+n,split=base+n,total=base+n*n;
  assert([single,left,right].every(a=>a.length===n));
  const blocks=[...inode.slice(0,2),...single,...left,...right];
  const examples=series==='F22a'?
    'The printed examples give both direct blocks for (2,25) and (10,56). Check the first example against the block size before using it.':
    'For example, '+(size===40?'(2,25)':layout?'(0,10)':'(10,10)')+' reads '+inode[0]+', and '+(size===40?'(10,56)':'(10,40)')+' reads '+format(inode.slice(0,2))+'.';
  const task=layout?'Final part [12 points], printed as (a) again.':series.startsWith('F21')||series==='F23b'?'(2)':'(b)';
  const readList=requests.map(pair=>'('+pair.join(',')+')').join(', ');
  const ask=md(`SSFS uses ${size}-byte blocks and 4-byte pointers. Each inode has two direct, one single-indirect and one double-indirect pointer. The following table shows the index blocks needed for the requests in slot order, with block numbers in decimal.
${inventory(item)}
${layout?layoutPrompt:(task==='(2)'?'(1)':'(a)')+' Find the maximum file size.'}
${task} For each read_t request below give the sequence of disk block numbers containing the requested bytes. Omit all index blocks. Pairs are (offset, count) in bytes. ${examples}
${readList}.`);
  const zh=md(`每块 ${size} B，每指针 4 B。上表先列两个直接盘块，再依次给出一级与二级间接入口指向的索引块。其余每行从槽 0 起列出对应盘块内的指针，均为十进制。只给出回答本题需要的表项。
${layout?layoutCN:'求这个 inode 能表示的最大文件正文长度。'}
按前述各组（偏移，长度）依次列出实际读取正文的盘块编号。单位为字节，排除索引块。${layout?'最后一问 12 分，原卷重复标作 (a)。':''}${series==='F22a'?'题例把 (2,25) 和 (10,56) 都写成 4、13，需对照块长。':''}`);
  const reads=requests.map(([o,count],k)=>{
    const last=o+count-1,firstBlock=Math.floor(o/size),lastBlock=Math.floor(last/size);
    const body=blocks.slice(firstBlock,lastBlock+1);
    assert.equal(body.length,lastBlock-firstBlock+1,id+' '+k);
    return {k:k+1,o,count,last,firstBlock,lastBlock,body};
  });
  const chosen=reads.find(r=>r.firstBlock<split&&r.lastBlock>=split);
  const {k,o,count,last,firstBlock,lastBlock}=chosen;
  const visual=[
    frame('左表的末格',picture(item,split-1),'逻辑块 '+(split-1)+' 位于二级区，先减去前 '+base+' 块。区内编号 '+(n-1)+' 落在第 0 张叶表的最后一格。'),
    frame('右表的首格',picture(item,split),'下一块的区内编号是 '+n+'。外层槽号从 0 改为 1，叶表也从 '+children[0]+' 换成 '+children[1]+'。重新从槽 0 读取，不能假设盘块连续。')
  ];
  const readTable=(en)=>[line(en?['No.','Bytes','Logical','File data blocks']:['组','含首尾字节','逻辑块','正文盘块']),line(['---','---','---','---']),
    ...reads.map(r=>line([r.k,interval(r.o,r.last),interval(r.firstBlock,r.lastBlock),format(r.body)]))].join('\n');
  const warning=series==='F22a'?'**先核对示范。** 从 2 读取 25 B，最后一字节是 26，还在 40 B 的第一块内，所以只读 4。示例给的第二个盘块 13 不应出现。另一行从 10 到 65，才需要读 4、13。':'';
  const cross=['F21b','F23b'].includes(series)?'这组请求与 '+(series==='F21b'?'2023T2 Q5':'2021T2 Q4')+' 的 inode 和九组读取完全一致，分值和卷别各自保留。':'';
  const solution=md(`${layout?'**(a)** 超级块保存文件系统的总体参数、各区域的地址与大小，系统挂载后才能定位位图和 inode 表。':''}
**从入口容量算正文长度。** 每张索引表有 $m=${size}/4=${n}$ 格。一级表每格给一个正文块，二级根的每格指向一张这样的表，所以能找到 $m^2$ 个正文块。再加两个直接块，共 $2+m+m^2=${total}$ 个，最大长度 $${total}\\times${size}=${total*size}$ B。示意表中只列了部分子表，求上限时要数全部可用槽。
${layout?fullAnswer:''}
${warning}
**从字节找到盘块。** 请求从偏移 $o$ 起，长度 $c>0$，右端字节是 $o+c-1$。首尾分别整除 ${size} 取商，就得到两端的逻辑块。0、1 走直接入口，2 至 ${base-1} 走表 ${inode[2]}。从逻辑块 ${base} 起先扣掉前面的 ${base} 块，再除以 ${n}。商在二级根 ${inode[3]} 中选叶表，余数在那张表里选正文块。
以第 ${k} 组为例，字节 ${o} 至 ${o}+${count}−1=${last} 对应逻辑块 ${firstBlock} 至 ${lastBlock}。其中 ${split-1} 号逻辑块走 ${inode[3]}[0] → ${children[0]}[${n-1}] → ${left.at(-1)}，${split} 号改走 ${inode[3]}[1] → ${children[1]}[0] → ${right[0]}。索引只告诉我们去哪里读，最终只列出存放正文的块。
${readTable(false)}
**反向核对第 ${k} 组。** 首块跳过 ${o%size} B，贡献 ${size-o%size} B，中间有 ${lastBlock-firstBlock-1} 个完整块，末块取前 ${last%size+1} B。加起来 $${size-o%size}+${lastBlock-firstBlock-1}\\times${size}+${last%size+1}=${count}$ B。${cross}`);
  const english=md(`${layout?'(a) The superblock locates the file-system regions and stores their global parameters. (b) ':''}An index block holds ${n} pointers. The capacity is (2 + ${n} + ${n}²) × ${size} = ${total*size} bytes.
${layout?extraEN:''}
${warning?'For (2,25) the last byte is 26, within block 4. The second block in the printed first example is inconsistent with 40-byte blocks.':''}
Divide the first and last included byte numbers by ${size}, rounding down. For logical block b ≥ ${base}, divide b−${base} by ${n}. The quotient selects the leaf via block ${inode[3]}, and the remainder selects a data pointer there. In read ${k}, blocks ${split-1} and ${split} map via different leaves to ${left.at(-1)} and ${right[0]}.
${readTable(true)}`);
  return {id,series,num,points,lec:'05',title,en:'Double-indirect SSFS with a '+size+'-byte block and root '+inode[3],
    type:'索引与读取',link:'9',ref:'q05-06',difficulty:3,ask,zh,solution,english,
    hint:md('在纸上标出三个区域各自从逻辑块几开始。检查末字节是在本块末尾，还是已经跨到下一块。'),
    hintEn:md('Separate capacity from the pointers shown for this file. Use the last included byte of each request before tracing its path.'),
    graph:demo({title:'让二级索引进位 · 第 '+k+' 组',frames:visual},'index-'+id)};
}

export const historicalStorage=()=>source.map(storage);
