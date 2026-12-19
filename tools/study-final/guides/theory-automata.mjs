// An edge is both an SVG label and the source of a runnable transition.
// All stack strings use top-first order. Lambda consumes no input.
const straight=(from,to,label,bend=0,options={})=>({from,to,label,bend,...options});
const stay=(q,label,below=false,options={})=>straight(q,q,label,below?1:-1,options);
const strip=(names,left=96,right=704,y=126)=>names.map((name,i)=>[name,left+(right-left)*i/Math.max(1,names.length-1),y]);
const epsilon='λ';
const keep='λ';
const unchanged='λ,Z/Z';

// With no stack test the stack is untouched. For example, "a" on a finite
// control NPDA stands for a,Z/Z, and "λ" on a phase edge preserves any top.
function expandRule(at,label,tops){
  const [ch,rhs]=label.split(',');
  if(!ch||(!rhs&&label.includes(',')))throw Error('invalid symbol '+label);
  if(!rhs)return [[ch,'','',at]];
  const [top,replacement]=rhs.split('/');
  if(top==='U')return [...tops].map(u=>[ch,u,replacement.replaceAll('U',u),at]);
  if(top==='x')return [...'01'].map(x=>[x,x,replacement,at]);
  if(ch==='x')return [...'01'].flatMap(x=>expandRule(at,label.replaceAll('x',x),tops));
  if(top.length!==1||!replacement)throw Error('invalid rule '+label);
  return [[ch,top,replacement,at]];
}
export function compileMachine(spec){
  const {nodes,edges,accept,alphabet='ab',init='',blank='',tops='ZX',empty=false}=spec;
  const states=nodes.map(([name])=>name),rules={};
  for(const name of states)rules[name]=[];
  const checked=(from,to)=>{if(!states.includes(from)||!states.includes(to))throw Error('Missing machine state '+from+' → '+to)};
  for(const name of accept)checked(name,name);
  edges.forEach(({from,to,label,ops},i)=>{
    checked(from,to);
    for(const op of (ops||label).split(' ')){
      for(const [c,top,value,e] of expandRule(i,op,tops)){
        if(c!==epsilon&&!alphabet.includes(c)&&c!==blank)throw Error('Invalid alphabet for '+label);
        rules[from].push([to,c===epsilon?'':c,top,value===epsilon?'':value,e]);
      }
    }
  });
  return {states,start:states[0],init,accept,rules,blank,empty};
}

// Explore all distinct instantaneous descriptions by breadth first search.
// For the machines below every epsilon expansion either changes phase or
// leads, after finitely many variable replacements, to a terminal on top.
export function traceMachine(machine,word){
  const {start,init,rules,accept,blank,empty}=machine;
  const input=word+blank;
  const seed={state:start,index:0,stack:init,via:-1,before:-1,move:'开始'};
  const queue=[seed],seen=new Set([start+' 0 '+init]);
  let end=0,ok=false;
  for(let i=0;i<queue.length;i++){
    const row=queue[i],{state,index,stack}=row;
    if(index===input.length&&(empty?!stack:accept.includes(state))){
      ok=true;end=i;break;
    }
    if(index>queue[end].index||index===queue[end].index&&stack.length<queue[end].stack.length)end=i;
    for(const [to,c,top,value,edge] of rules[state]){
      if((c&&input[index]!==c)||(top&&stack[0]!==top))continue;
      const next=index+(c?1:0);
      const rest=top?value+stack.slice(1):stack;
      const key=to+' '+next+' '+rest;
      if(seen.has(key))continue;
      seen.add(key);
      const label=c||'λ';
      const move=label+(top?', '+top+' / '+(value||'λ'):blank?' / R':'');
      queue.push({state:to,index:next,stack:rest,via:edge,before:i,move});
    }
  }
  const path=[];
  for(let i=end;i!==-1;i=queue[i].before)path.push(queue[i]);
  return {ok,path:path.reverse(),input,visited:seen.size};
}

const arc=straight;
const npda={init:'Z',note:'字母边读走一个字符，始终保留栈底 Z。双圈表示终态，还要检查输入是否耗尽。'};
const push={init:'Z',note:'标记“输入，原顶／新串”只替换栈顶。λ 表示空串。单独的 λ 表示不读输入，保持栈不变。'};
const tm={blank:'B',note:'每条边都写回原字符并右移一格。B 是自动补上的右侧空白，缺边即拒绝。'};
function strictA([start,add,sub,dead,first]){
  return {...push,accept:[add,sub],nodes:strip([start,add,sub,dead]),height:270,tops:first+'X',examples:['aab','aabb','aaba','a',''],
    note:'用 '+first+' 标出第一枚 a，普通 a 压 X。U 可以是 '+first+' 或 X。弹出 '+first+' 时恰好相等，必须离开双圈态。',
    edges:[arc(start,add,'a,Z/'+first+'Z'),stay(add,'a,U/XU'),arc(add,sub,'b,X/λ'),
      stay(sub,'b,X/λ'),arc(sub,dead,'b,'+first+'/λ'),arc(add,dead,'b,'+first+'/λ',156)]};
}
function blocks([start,pending,dead],a,b){
  return {accept:[start],nodes:strip([start,pending,dead],145,650),
    note:'双圈代表完整块之间的边界，读完所有字符后才能判断是否接受。进入 D 就无法修复。',
    examples:[a+b+b,a+a,a,b,''],edges:[stay(start,b),arc(start,pending,a),arc(pending,start,b,-94),
      arc(pending,dead,a),stay(dead,'a b')]};
}
const phases={...push,accept:['F'],nodes:strip(['P','Q','R','T','F'],83,719,130),height:229,
  note:'U 表示 X 或 Z。前两态每读一枚就压 X，后两态遇 X 就弹，见底就保留 Z。单独的 λ 允许不读输入、原栈换段。',
  edges:[stay('P','a,U/XU'),arc('P','Q',keep),stay('Q','b,U/XU'),arc('Q','R',keep),
    stay('R','a,X/λ a,Z/Z'),arc('R','T',keep),stay('T','b,X/λ b,Z/Z'),arc('T','F',unchanged)]};
export const automata={
  'F25-2a':{...npda,title:'(a) 记住 aaa 以后继续追踪后缀',accept:['F'],nodes:strip(['q₀','q₁','q₂','A','F','B'],72,730,107),height:304,
    examples:['aaab','aaabb','aaabab','aab',''],
    edges:[stay('q₀','b'),arc('q₀','q₁','a'),arc('q₁','q₂','a'),arc('q₁','q₀','b',-76,{labelAt:[151,182]}),arc('q₂','q₀','b',-224),
      arc('q₂','A','a'),stay('A','a'),arc('A','F','b'),arc('F','A','a',-76,{labelAt:[546,182]}),arc('F','B','b'),stay('B','b'),arc('B','A','a',-224)]},
  'F25-2b':{...npda,title:'(b) 每读三个 b 恰好回到起点',accept:['r₁','r₂'],nodes:strip(['r₀','r₁','r₂'],157,643),height:280,
    examples:['abb','abbb','aaa','b',''],edges:[stay('r₀','a'),stay('r₁','a'),stay('r₂','a'),
      arc('r₀','r₁','b'),arc('r₁','r₂','b'),arc('r₂','r₀','b',-157)]},
  'F25-4':{...phases,title:'四个阶段，三次猜测分界',examples:['aababb','abbb','aabbab','']},
  'F25-5':{...tm,title:'只有 q₂ 读空白时能接受',accept:['F'],nodes:strip(['q₀','q₁','q₂','q₃','F'],86,718,143),
    examples:['abba','abb','ab','abbaba',''],edges:[arc('q₀','q₁','a'),arc('q₁','q₂','b'),arc('q₂','q₃','b'),
      arc('q₃','q₂','a',-97),arc('q₂','F','B',-167)]},
  'F24-1a':{...push,title:'(1) 一枚 a 换三份欠额',alphabet:'abc',accept:['F'],nodes:strip(['P','Q','F'],145,667),height:194,
    examples:['abbb','aabbb','aabbbbbb',''],note:'U 表示 Z 或 X。原顶 U 也要放回去，这样每次才会净增三个 X。λ 换段后只能读 b。',
    edges:[stay('P','a,U/XXXU'),arc('P','Q',keep),stay('Q','b,X/λ'),arc('Q','F',unchanged)]},
  'F24-1b':{...push,title:'(2) 第一个多出的 b 必须单独读',alphabet:'abc',accept:['F'],nodes:strip(['P','Q','R','T','F'],82,719),height:194,
    examples:['abbbcc','ab','bc','bbc',''],note:'U 表示 Z 或 X。只有读 b 且栈顶为 Z 时，才能从 Q 进 R。此时已经保证至少有一个 b 留给 c。',
    edges:[stay('P','a,U/XU'),arc('P','Q',keep),stay('Q','b,X/λ'),arc('Q','R','b,Z/YZ'),stay('R','b,Y/YY'),
      arc('R','T','c,Y/λ'),stay('T','c,Y/λ'),arc('T','F',unchanged)]},
  'F24-2':{...push,title:'用空移替换变量，用输入弹出终结符',accept:['F'],nodes:strip(['I','P','F'],133,667,148),height:215,
    examples:['abbb','abb','aabb','ab',''],note:'P 中变量按题给六条规则逐条替换，不读输入。顶为 a 或 b 就必须消费相同字符。试 abbb，留意两次 B 换成 A 时输入位置不变。',
    edges:[arc('I','P','λ,Z/SZ'),stay('P','λ,V/右部 a,a/λ　b,b/λ',false,{ops:'λ,S/aABB λ,S/aAA λ,A/aBB λ,A/b λ,B/bBB λ,B/A a,a/λ b,b/λ'}),arc('P','F',unchanged)]},
  'F24-3':{...push,title:'只有栈底再收到一个 b 才进入终态',accept:['F'],nodes:strip(['P','Q','F'],142,658),height:283,
    examples:['aabbb','aabb','b','aba',''],note:'U 表示 Z 或 X。观察 aabb 和 aabbb 的最后一步。只露出 Z 时状态仍是 Q，还差一次读 b 的操作。',
    edges:[stay('P','a,U/XU'),arc('P','Q','b,X/λ'),stay('Q','b,X/λ'),arc('Q','F','b,Z/Z'),arc('P','F','b,Z/Z',176),stay('F','b,Z/Z')]},
  'F24-5':{...phases,title:'有一种分段成功就足够',examples:['aabb','aabbab','aaaa','ba','']},
  'F24-6':{...tm,title:'先经过三个 a，才允许走自环',accept:['F'],nodes:strip(['q₀','q₁','q₂','q₃','q₄','F'],79,719),height:281,
    examples:['aaa','aa','aaaba','aaaabb',''],edges:[arc('q₀','q₁','a'),arc('q₁','q₂','a'),arc('q₂','q₃','a'),
      stay('q₃','a'),arc('q₃','q₄','b'),stay('q₄','b'),arc('q₃','F','B',164),arc('q₄','F','B')]},
  'F23-2':{...push,title:'保留原顶以后，还要多放两枚 X',accept:['F'],nodes:strip(['P','Q','F'],145,667),height:194,
    examples:['aabbbb','ab','abb','abba',''],note:'U 表示 Z 或 X。切换到 Q 的 λ 边保持原栈，读不到 b 就不能再消去 X。空串可以连走两条 λ 边。',
    edges:[stay('P','a,U/XXU'),arc('P','Q',keep),stay('Q','b,X/λ'),arc('Q','F',unchanged)]},
  'F23-3':{...push,title:'两条 a,A 边都要保留',accept:['F'],nodes:strip(['I','P','F'],133,667,155),height:222,
    examples:['aaa','aaaaaa','aa',''],note:'读 a 且栈顶为 A 时，既可换成 S，也可弹掉 A。试 aaa 和 aaaaaa，观察两条接受路径在哪一步做了不同的选择。',
    edges:[arc('I','P','λ,Z/SZ'),stay('P','a,S/AA　a,A/S b,A/S　a,A/λ',false,{ops:'a,S/AA a,A/S b,A/S a,A/λ'}),arc('P','F',unchanged)]},
  'F23-5':{...strictA(['I','P','Q','E','A']),title:'弹掉最底下一枚 A 时立刻失去余量'},
  'F22-1':{title:'最长后缀只用三态',accept:['F'],nodes:strip(['I','B','F'],152,648),height:315,
    note:'F 读 b 仍可作为下一个 ba 的起点。试 baba，再比较 baa 的最后一步。',
    examples:['ba','baba','baa','b',''],edges:[stay('I','a'),arc('I','B','b'),stay('B','b'),arc('B','F','a'),arc('F','B','b',-92),arc('F','I','a',-244)]},
  'F22-3':{...push,title:'栈中只记当前剩余的那种字母',accept:['F'],nodes:strip(['P','F'],240,601,166),height:242,
    examples:['bab','ab','abba','baaa',''],note:'+A 或 +B 表示压入，−A 或 −B 表示弹出。若顶是异种字母就抵消，否则压入自己的记号。U 只取 A 或 B。',
    edges:[stay('P','a　遇B则−B，否则+A b　遇A则−A，否则+B',false,{ops:'a,B/λ a,Z/AZ a,A/AA b,A/λ b,Z/BZ b,B/BB'}),
      arc('P','F','λ,U/U',0,{ops:'λ,A/A λ,B/B'})]},
  'F21-1':{title:'下一位是奇数位，还是偶数位',accept:['E'],nodes:strip(['E','O','D'],144,655,135),height:267,
    note:'E 已经读完偶数位，下一位只能是 b。O 已经读完奇数位，下一位 a 和 b 都行。D 表示某个奇数位已读到 a。',
    examples:['ba','b','aa','bbba',''],edges:[arc('E','O','b'),arc('O','E','a,b',-110,{ops:'a b'}),arc('E','D','a',-149),stay('D','a b')]},
  'F21-2':{...blocks(['S','A','D'],'a','b'),title:'每读一个 a，下一位必须是 b'},
  'F21-3':{...push,title:'先清 X，再用多出的 b 积存 Y',alphabet:'abc',accept:['C'],nodes:strip(['P','B','C'],143,650,146),height:216,
    examples:['aabbbbc','abbcc','ab','bc',''],note:'U 表示 Z 或 X，V 表示 Z 或 Y。进入 C 时不能欠 X，但输入用完时可以有剩余的 Y。',
    edges:[stay('P','a,U/XU'),arc('P','B',keep),stay('B','b,X/λ b,V/YV',false,{ops:'b,X/λ b,Z/YZ b,Y/YY'}),
      arc('B','C','λ,V/V',0,{ops:'λ,Z/Z λ,Y/Y'}),stay('C','c,Y/λ')]},
  'Sp02-3':{title:'只保留可达状态，再把 A 与 B 合成一态',alphabet:'01',accept:['C'],nodes:strip(['AB','C'],238,562),height:261,
    examples:['1','0','0101','110',''],note:'AB 代表原来的 A、B 这一等价类。两态读 1 都到 C，读 0 都回到 AB。',
    edges:[stay('AB','0'),arc('AB','C','1'),arc('C','AB','0',-124),stay('C','1')]},
  'Sp02-4':{title:'在末尾的三位开始时离开自环',alphabet:'01',accept:['q₃'],nodes:strip(['q₀','q₁','q₂','q₃']),height:198,
    examples:['1100','110','10100','11',''],note:'初态的两条 1 边同时合法。一条尝试把这一位定为倒数第三位，另一条继续等。只有恰好再读两位的分支才接受。',
    edges:[stay('q₀','0,1',false,{ops:'0 1'}),arc('q₀','q₁','1'),arc('q₁','q₂','0,1',0,{ops:'0 1'}),arc('q₂','q₃','0,1',0,{ops:'0 1'})]},
  'Sp04-1':{title:'条件只有一个为真时停在双圈',alphabet:'01',accept:['10','01'],height:384,
    nodes:[['00',173,95],['10',625,95],['01',173,274],['11',625,274]],examples:['10','1001','0','1',''],
    note:'状态名左位记 1 的个数是否为奇数，右位记末字符是否为 0。图中两个斜向的 1 边只交叉，不在中间连接。',
    edges:[arc('00','10','1',-89,{labelAt:[399,19]}),arc('10','00','1',-48,{labelAt:[399,93]}),
      arc('00','01','0',0,{labelAt:[142,184]}),arc('10','11','0',0,{labelAt:[655,184]}),
      arc('01','10','1',0,{labelAt:[279,202]}),arc('11','00','1',0,{labelAt:[522,202]}),stay('01','0',true),stay('11','0',true)]},
  'Sp08-7':{...push,title:'用栈记净差，用三个余数态记 a 的数量',accept:['f'],height:447,
    nodes:[['r₀',124,193],['r₁',400,123],['r₂',676,193],['f',400,270]],examples:['ab','baab','aaaabbbb','aaaabb',''],
    note:'a 使余数加一，栈上遇 B 就弹，否则压 A。b 的自环不改余数，遇 A 就弹，否则压 B。只有余数 1 且栈顶为 Z 时能进入终态。',
    edges:['r₀','r₁','r₂'].flatMap((q,i)=>[
      stay(q,'b／抵消或压B',false,{ops:'b,A/λ b,B/BB b,Z/BZ'}),
      arc(q,['r₁','r₂','r₀'][i],'a / 抵消或压 A',i===2?-371:0,{ops:'a,B/λ a,A/AA a,Z/AZ',labelAt:[[256,116],[544,116],[400,420]][i]})
    ]).concat(arc('r₁','f','λ,Z/Z',0,{labelAt:[449,194]}))},
  'Sp08-9':{title:'反例筛子 · 这台 DFA 接受所有不以 01 结尾的串',alphabet:'01',accept:['s','u'],nodes:strip(['s','u','v'],127,674),height:314,
    examples:['01','001','010','1',''],note:'这里单独运行取补后的过滤器。s 没有匹配后缀，u 刚见末尾 0，v 刚见末尾 01。还得与原文法相交，才知道是否真有反例。',
    edges:[stay('s','1'),arc('s','u','0'),stay('u','0'),arc('u','v','1'),arc('v','u','0',-92),arc('v','s','1',-253)]},

  'Sp02-1':{title:'第四态合并所有超过两枚的尾段',accept:['2'],nodes:strip(['0','1','2','3'],85,715,124),height:388,
    note:'读 b 会把任何长度的连续 a 清零。试 aaabaa，第三次 a 已经过长，b 后又能重新累计。',
    examples:['aa','aaa','aaabaa',''],edges:[stay('0','b'),arc('0','1','a'),arc('1','2','a'),arc('2','3','a'),stay('3','a'),
      arc('1','0','b',-84),arc('2','0','b',-208),arc('3','0','b',-363)]},
  'Sp03-5':{...blocks(['E','P','D'],'b','a'),title:'上一个 b 是否已经配好 a'},
  'Sp07-1':{...push,title:'栈顶替换与输入消耗要分开读',accept:['f'],nodes:strip(['p','q','r','f'],90,715,98),height:166,examples:['ab','a','b',''],
    note:'第二条 λ 边把 X 换成 YX，输入并没有动。第三条边读掉 b 并弹走 Y，终态的栈里还留着 XZ。',
    edges:[arc('p','q','a,Z/XZ'),arc('q','r','λ,X/YX'),arc('r','f','b,Y/λ')]},
  'Sp07-2':{...push,title:'把最后一份欠额标成 D',accept:['f'],nodes:strip(['s','p','r','f'],90,715),height:204,
    examples:['aabbbb','aabbb','aabbbbb','abab',''],edges:[arc('s','p','a,Z/XDZ'),stay('p','a,X/XXX'),
      arc('p','r','b,X/λ'),stay('r','b,X/λ'),arc('r','f','b,D/λ')]},
  'Sp07-3':{...push,title:'一次读 b，必须做两次减一',accept:['e'],nodes:[['e',118,131],['n',118,353],['u',389,242],['t',670,242]],height:486,
    examples:['baabaa','aab','ba','abb',''],note:'只在 e、n 读新输入。+1 弹 B 或压 A，−1 弹 A 或压 B。u 补做第二次减法，t 检查栈顶。U 取 A 或 B。',
    edges:['e','n'].flatMap((q,k)=>[
      arc(q,'t','a / +1',k?151:-151,{ops:'a,A/AA a,B/λ a,Z/AZ',labelAt:k?[390,353]:[390,131]}),
      arc(q,'u','b / −1',0,{ops:'b,A/λ b,B/BB b,Z/BZ',labelAt:k?[226,336]:[226,148]})]).concat([
      arc('u','t','λ / −1',0,{ops:'λ,A/λ λ,B/BB λ,Z/BZ'}),arc('t','e','λ,Z/Z',296,{labelAt:[419,61]}),
      arc('t','n','λ,U/U',-296,{ops:'λ,A/A λ,B/B',labelAt:[419,423]})])},
  'Sp07-4':{...push,title:'见到分隔符后才切换到弹栈态',alphabet:'01#',accept:['f'],nodes:strip(['p','r','f'],154,645),height:194,
    examples:['01#10','01#01','#','0110'],tops:'01Z',note:'x 是 0 或 1，U 是 0、1 或 Z。分隔符 # 保留栈顶。每次匹配都要求当前输入和当前栈顶相同。',
    edges:[stay('p','x,U/xU',false,{ops:'0,U/0U 1,U/1U'}),arc('p','r','#,U/U'),stay('r','x,x/λ'),arc('r','f',unchanged)]},
  'Sp07-5':{...push,title:'中心位必须读掉，不能压栈',alphabet:'01',accept:['f'],nodes:strip(['p','r','f'],154,645),height:194,
    examples:['010','0110','0','01010',''],tops:'01Z',note:'x 是 0 或 1，U 是 0、1 或 Z。p 可以把 x 压入，也可以把它当作中心位消耗掉。后一条边保留原栈。',
    edges:[stay('p','x,U/xU',false,{ops:'0,U/0U 1,U/1U'}),arc('p','r','x,U/U',0,{ops:'0,U/U 1,U/U'}),stay('r','x,x/λ'),arc('r','f',unchanged)]},
  'Sp07-6':{init:'S',empty:true,title:'一态空栈机怎样完成最左推导',alphabet:'abc',accept:[],nodes:[['p',400,158]],height:230,
    examples:['aabcc','b','aabc','abc',''],note:'初始只有 S，没有底符。这里按空栈接受，读完输入后栈中不应再有 S 或 B。',
    edges:[stay('p','a,S/SB　b,S/λ c,B/λ',false,{ops:'a,S/SB b,S/λ c,B/λ'})]},
  'Sp07-7':{init:'Z',empty:true,title:'清掉 X 后，原来的 Z 会重新露出',alphabet:'abc',accept:[],nodes:strip(['p','q'],225,575),height:194,
    examples:['abc','ab','abbc',''],note:'按空栈接受。清 X 的边必须从 p 走到 q，下一步才有机会用 c 清掉 Z。注意两个自环的栈顶要求。',
    edges:[stay('p','a,Z/XZ'),arc('p','q','b,X/λ'),stay('q','c,Z/λ')]},
  'Sp07-9':{...strictA(['s','p','r','d','D']),title:'用 D 标记第一枚未配对的 a'},
  'Sp09-2':{...tm,title:'尾部的 1 封顶到两枚',alphabet:'01',accept:['f'],nodes:strip(['q₀','q₁','q₂','f'],93,710),height:321,
    examples:['111','110','011','11',''],edges:[stay('q₀','0'),arc('q₀','q₁','1'),arc('q₁','q₂','1'),stay('q₂','1'),
      arc('q₁','q₀','0',-99),arc('q₂','q₀','0',-244),arc('q₂','f','B')]}
};
