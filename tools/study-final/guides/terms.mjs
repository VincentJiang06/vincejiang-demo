import {readFileSync} from 'node:fs';

// Preserve public tutorial numbers as searchable synonyms of the new
// destinations. Avoid carrying file names, versions, dates or paths.
const redirects=JSON.parse(readFileSync(new URL('../../study-redirects.json',import.meta.url),'utf8'));
export const tutorials={3130:{},3150:{},3160:{},3230:{}};
for(const [name,route] of Object.entries(redirects)){
  const match=/^CSCI(\d+)\/(T\d\d[^/]+)\.md$/.exec(name);
  if(!match)continue;
  const [,code,title]=match;
  const key=route.split('#')[1];
  const alias=title.replace(/-(?:\d{8}|2026T1)$/,'').replaceAll('-',' ');
  tutorials[code][key]=[tutorials[code][key],alias].filter(Boolean).join(' ');
}

// The chapter title is usually Chinese. Include its English name and common
// abbreviations so a term from an English question can find its derivation.
export const terms = {
  3130:{
    '00':'Theory of Computation models',
    '01':'proof sets formal languages',
    '02':'finite automata automaton 有限自动机 DFA NFA',
    '03':'regular expressions regex regular grammar 正则表达式',
    '04':'regular languages closure regularity pumping lemma 正则语言 泵引理',
    '05':'CFG context free grammar 文法 语法树 derivation',
    '06':'CFG grammar transformation Chomsky Greibach normal form CNF GNF CYK 范式',
    '07':'PDA pushdown automaton 下推自动机',
    '08':'CFL context free languages pumping lemma closure 非上下文无关 泵引理 闭包',
    '09':'TM Turing machine 图灵机',
    '10':'Turing machines countability 可数性',
    '11':'decidable recognizable recursively enumerable 可判定性',
    '12':'halting problem undecidability 不可判定性',
    '14':'complexity polynomial time reduction NP 完全性'
  },
  3150:{
    '00':'OS operating systems 操作系统',
    '01':'instructions CPU resource sharing 资源共享',
    '02':'process system calls 进程',
    '03':'memory pointers 指针',
    '04':'file directory 文件目录',
    '05':'file system 文件系统',
    '06':'devices drivers IO 输入输出',
    '07':'process limited direct execution LDE 受限直接执行',
    '08':'CPU scheduling FCFS SJF STCF MLFQ round robin stride 调度',
    '09':'virtual address space relocation 虚拟地址',
    '10':'segmentation paging memory management 内存管理',
    '11':'TLB address translation page table 页表',
    '12':'swap page replacement 页面置换',
    '13':'threads pthread 线程',
    '14':'locks condition variables synchronization 同步',
    '15':'semaphore concurrency bugs 并发'
  },
  3160:{
    '00A':'RAM random access machine 计算模型',
    '00B':'worst case randomized algorithms 随机算法',
    '01':'recursion recurrence 递归',
    '02':'divide and conquer 分治',
    '03':'activity selection greedy algorithm exchange argument 贪心',
    '04':'MST minimum spanning tree 最小生成树',
    '05':'Huffman coding 哈夫曼 霍夫曼',
    '06':'DP dynamic programming 动态规划',
    '07':'DP rod cutting 钢条切割',
    '08':'DP dynamic programming 动态规划',
    '09':'DP LCS longest common subsequence 最长公共子序列',
    '10':'DP optimal binary search tree OBST BST 最优二叉搜索树',
    '11':'DFS depth first search 深度优先搜索',
    '12':'SCC strongly connected components 强连通分量',
    '13':'Dijkstra shortest paths 最短路',
    '14':'Bellman Ford SSSP 最短路',
    '15':'Johnson APSP all pairs shortest paths 最短路',
    '16':'maximum flow minimum cut max flow min cut 网络流',
    '17':'approximation vertex cover MAX 3SAT NP complete NP hard clique reduction 近似算法 团 归约',
    '18':'metric TSP traveling salesman travelling salesman 旅行商',
    '19':'set cover hitting set 集合覆盖 击中集',
    '20':'k center farthest first 最远点优先'
  },
  3230:{
    '01':'machine learning model evaluation 模型评估',
    '02':'linear regression projection 线性回归',
    '03':'logistic regression gradient descent 逻辑回归',
    '04':'SVM support vector machine 支持向量机',
    '05':'clustering K-means hierarchical DBSCAN 聚类',
    '06':'neural networks 神经网络',
    '07':'CNN convolutional neural networks 卷积神经网络',
    '08':'Transformer attention 注意力',
    '09':'uninformed blind search DFS BFS UCS 无信息搜索',
    '10':'heuristic informed search A* admissible consistent 启发式搜索',
    '11':'medical imaging 医学影像',
    '12':'HCI human computer interaction 人机交互',
    '13':'robotics planning control 机器人'
  }
};
