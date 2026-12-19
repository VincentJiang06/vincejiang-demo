import {md,read} from './content.mjs';

// These are the three manipulable examples from the former lecture reader.
// Keep each next to the animation using the same input, with a direct link
// back to the worked solution. The controls are outside the exam card list.
const labs={
  '00B':{
    file:'binary',id:'binary-lab',title:'换一个目标，逐次读二分查找的中点',
    intro:String.raw`闭区间 $[l,r]$ 包括两个端点。中点 $m=l+\lfloor(r-l)/2\rfloor$ 取靠左的整数，格子上方标着下标。若 $M[m]$ 比目标小，下一轮的左端就是 $m+1$。中点已经比较过，可以和左半边一起排除。`,
    after:'先找 35，再改查 36。两次读到的数完全相同，为什么一次成功、一次失败？再试 88，看看第 16 格要到第几轮才会被读到。',
    check:'前三次都读到 38、17、28，范围缩到第 7 格。第四次读到 35，第一种查询命中，第二种的左端变成 8，越过右端 7。查 88 则依次读到 38、68、72、83、88，要五轮。'
  },
  '09':{
    file:'lcs',id:'lcs-lab',title:'遇到两个同样好的前驱，能恢复出几条 LCS',
    intro:String.raw`行串为 ABCBDAB，列串为 BDCABA。格子 $D[i,j]$ 记录前 $i$ 个行字符和前 $j$ 个列字符的最长公共子序列长度。虚线框是可走的前驱。末字符相同时可取这个字符并向左上走，长度减一。末字符不同时，只能向保持当前长度的方向走。`,
    after:'从右下角出发。先向上试一次，再重来改走左侧。每次取到的字符都补在答案左端。',
    check:'第一步向上可以得到 BCBA。第一步向左，继续比较同分的前驱，可以得到 BCAB 或 BDAB。三条解的长度都是 4。重复访问同一个格子时，其最优长度始终相同。'
  },
  '20':{
    file:'centers',id:'center-lab',title:'改变第一个站点，最远点优先还会选同一组吗',
    intro:String.raw`点名沿用本讲重绘图，$c_1,c_2,c_3$ 是固定标签，换了首站也不会改名。设已选站集合为 $C$。每个点 $p$ 先找离自己最近的站，得到 $D[p]=\min_{c\in C}\lVert p-c\rVert_2$。再取所有行的最大值，得到覆盖半径。下一站设在使这个值最大的点。`,
    after:'以 c₁ 为首站，逐次加到三站。看 p₂ 的最近距离变了吗？保留三站，改从 A 出发，再比两个半径。数值按图中相对坐标计算，显示到小数点后两位。',
    check:'从 c₁ 出发，半径依次约为 183.50、67.02、49.48。p₂ 一直离 c₁ 最近，最后才成为决定半径的点。加站只增加可选对象，所以固定首站的半径不会上升。换首站后，两组中心没有包含关系，半径可能变大，也可能变小。'
  }
};

export function algorithmLab(lec){
  const lab=labs[lec];
  if(!lab)return '';
  const {file,id,title,intro,after,check}=lab;
  const widget=read('../books/3160/'+file+'.html').replace('id="'+id+'"','');
  return `<details class="referenceFold algoLab" id="${id}"><summary>动手试算 · ${title}</summary>
    <div class="prose">${md(intro)}${widget}${md(after)}
    <details class="caseWork"><summary>核对结果与原因</summary>${md(check)}</details>
    <p><a href="#mind${lec}">回到本讲的分步图解 ↑</a></p></div></details>`;
}
