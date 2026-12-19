import {arrow,box,svg,banner} from './draw.mjs';
import {figure} from './render.mjs';

// Redraw the exact directory edges, with no inferred edge for file3.
const levels=[
  [['/',410]],
  [['dir1',72],['dir2',287],['dir3',600],['file1',736]],
  [['file2',72],['dir4',220],['dir5',397],['dir6',600]],
  [['dir7',80],['dir8',220],['dir9',356],['file4',476],['dir10',649]],
  [['file5',66],['dir11',210],['dir12',385],['dir13',562],['dir14',675]],
  [['file6',156],['file7',267],['file8',385],['file9',612],['file10',729]]
];
const parents={
  '/':['dir1','dir2','dir3','file1'],dir1:['file2'],dir2:['dir4','dir5'],dir3:['dir6'],
  dir4:['dir7','dir8'],dir5:['dir9','file4'],dir6:['dir10'],dir8:['file5','dir11','dir12'],
  dir10:['dir13','dir14'],dir11:['file6','file7'],dir12:['file8'],dir14:['file9','file10']
};
export function directoryTree(){
  const xy=new Map(levels.flatMap((row,i)=>row.map(([name,x])=>[name,[x,34+91*i]])));
  let links='',blocks='';
  for(const [name,[x,y]] of xy){
    const isFile=name.startsWith('file');
    blocks+=box(x,y,96,42,name,isFile?'quiet':'input',18);
    for(const child of parents[name]||[]){
      const [tx,ty]=xy.get(child);
      links+=arrow(x,y+22,tx,ty-23,'link',1.65);
    }
  }
  const title='SFS · Direct children of each directory';
  const summary=Object.entries(parents).map(([p,xs])=>p+' contains '+xs.join(', ')).join('. ');
  return figure(title,svg(summary,links+blocks+banner('The allocation list names file3, but no edge to it is shown.',552),588),
    '<p>按题图重绘。图中 fil6 按文件名表写作 file6。列表另有 file3，图中没给它所在的目录，所以没有另添边。</p>');
}
